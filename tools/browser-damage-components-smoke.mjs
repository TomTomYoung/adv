import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?
  process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const root=path.resolve(import.meta.dirname,'..');
const output=process.env.ADV_BROWSER_OUTPUT??'/tmp/adv-damage-components-browser';
await fs.mkdir(output,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  try{
    const url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=path.resolve(root,'.'+(url==='/'?'/index.html':url));
    if(!file.startsWith(root+path.sep))throw Error('Invalid path');
    res.setHeader('Content-Type',types[path.extname(file)]??'application/octet-stream');
    res.end(await fs.readFile(file));
  }catch{res.statusCode=404;res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
const errors=[],report={guide:[],combat:[]};
try{
  browser=await chromium.launch({executablePath:process.env.ADV_BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox']});
  const page=await browser.newPage(),base=`http://127.0.0.1:${server.address().port}`;
  page.on('pageerror',error=>errors.push(error.message));
  for(const width of [1440,390]){
    await page.setViewportSize({width,height:900});
    for(const [id,name,composition] of [
      ['fire','灯火の術','魔力40%＋炎60%'],
      ['firestorm','炎嵐','魔力20%＋炎80%'],
      ['flameblade','灯火の魔法剣','物理60%＋炎40%'],
      ['water_edge','ウォーターエッジ','物理60%＋水40%']
    ]){
      await page.goto(base+'/doc/battle/BATTLE_RULESETS.html?id='+id);
      const table=page.getByRole('table',{name:name+'の全パラメータ'});
      await table.waitFor();
      assert.ok((await table.innerText()).includes(composition),`${width}: ${id} composition`);
      const bounds=await table.evaluate(element=>({right:element.getBoundingClientRect().right,width:innerWidth}));
      assert.ok(bounds.right<=bounds.width+1,`${width}: ${id} responsive table`);
      report.guide.push({width,id,composition});
    }
    await page.screenshot({path:path.join(output,`damage-guide-${width}.png`),fullPage:true});
  }
  await page.goto(base+'/battle-engine-playtest.html?trial=frontline');
  await page.waitForFunction(()=>window.battlePlaytest?.engine.state.battle?.mode==='frontline');
  report.combat=await page.evaluate(async()=>{
    const {GameEngine}=await import('./src/core/engine.js');
    const {applySkill}=await import('./src/core/battle.js');
    const {applyStatus,hasActiveStatus}=await import('./src/core/status-effects.js');
    const original=window.battlePlaytest.engine.data,rows=[];
    for(const mode of ['classic','frontline']){
      const definition={...structuredClone(Object.values(original.enemies)[0]),id:'damage_probe',name:'属性検証対象',
        habits:[],resist:{},stats:{hp:10000,mp:0,str:10,vit:0,agi:1,int:10}};
      delete definition.monsterKit;delete definition.classSkill;
      const data={...original,enemies:{...original.enemies,damage_probe:definition},encounters:{...original.encounters,
        damage_probe:{id:'damage_probe',text:'属性検証',enemies:['damage_probe']}}};
      const engine=new GameEngine(data,62);
      while(engine.state.waiting?.type==='text')engine.dispatch({type:'advance'});
      engine.startBattle('damage_probe',{}, {battleMode:mode,manualTurns:true});
      const source=engine.state.actors.ada,target=engine.state.battle.enemies[0];
      const cast=(components,{resist={},formula,ward=false,vit=0}={})=>{
        target.hp=10000;target.resist=resist;target.stats.vit=vit;target.statuses=[];
        delete target.statusLevels;delete target.statusDurations;
        if(ward)applyStatus(data,engine.state,target,'water_ward');
        const effect={type:'damage',powerType:'magic',components,
          ...(formula?{formula}:{amount:100})};
        const damage=applySkill(engine,source,target,{name:'属性検証',target:'enemy',effects:[effect]},null,false,null,false);
        return {damage,ward:hasActiveStatus(data,engine.state,target,'water_ward')};
      };
      const manaHeavy=[{element:'magic',weight:.8},{element:'fire',weight:.2}];
      const fireHeavy=[{element:'magic',weight:.2},{element:'fire',weight:.8}];
      const ordinary=[{element:'magic',weight:.4},{element:'fire',weight:.6}];
      rows.push({mode,
        fireImmuneManaHeavy:cast(manaHeavy,{resist:{fire:0}}).damage,
        fireImmuneFireHeavy:cast(fireHeavy,{resist:{fire:0}}).damage,
        magicHalfManaHeavy:cast(manaHeavy,{resist:{magic:.5}}).damage,
        magicHalfFireHeavy:cast(fireHeavy,{resist:{magic:.5}}).damage,
        allImmune:cast(ordinary,{resist:{magic:0,fire:0}}).damage,
        ward:cast(ordinary,{ward:true}),
        magicLowVit:cast(ordinary,{formula:'fire',vit:0}).damage,
        magicHighVit:cast(ordinary,{formula:'fire',vit:200}).damage});
    }
    return rows;
  });
  for(const row of report.combat){
    assert.equal(row.fireImmuneManaHeavy,80,row.mode);
    assert.equal(row.fireImmuneFireHeavy,20,row.mode);
    assert.equal(row.magicHalfManaHeavy,60,row.mode);
    assert.equal(row.magicHalfFireHeavy,90,row.mode);
    assert.equal(row.allImmune,0,row.mode);
    assert.deepEqual(row.ward,{damage:40,ward:false},row.mode);
    assert.equal(row.magicLowVit,row.magicHighVit,row.mode);
  }
  assert.deepEqual(errors,[],'browser runtime errors');
  await fs.writeFile(path.join(output,'results.json'),JSON.stringify(report,null,2)+'\n');
  console.log(`DAMAGE BROWSER OK: ${report.guide.length} guide layouts, ${report.combat.length} combat modes, 0 runtime errors`);
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
