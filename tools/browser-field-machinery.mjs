// Run with ADV_BROWSER_EXECUTABLE or the Playwright Chromium installation.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {newGame,fight,drain} from '../tests/helpers.mjs';
import {q077Engine,chooseQ077} from './stigmata-wiring-art-fixtures.mjs';
import {ready,go as royalGo,start,choose} from '../tests/royal-helpers.mjs';
import {go} from '../tests/machine-helpers.mjs';

const root=path.resolve(import.meta.dirname,'..');
const require=createRequire(import.meta.url),{chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?`${process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES}/playwright`:'playwright');
const output=process.env.ADV_BROWSER_OUTPUT??'/tmp/adv-field-machinery';
await fs.mkdir(output,{recursive:true});
const fixtures=[];
const add=(g,key,kind,mode)=>fixtures.push({key,kind,mode,edition:g.state.scenarioEdition,save:g.save()});
const g=newGame(1789);
g.random=()=>.999999;g.dispatch({type:'travel',dungeon:'region_8'});
function at(id,action){
  const s=g.data.dungeons.region_8.systems.power;
  const d=[...s.controls,...s.devices].find(p=>p.id===id);
  g.teleport(d.map,d.x,d.y,'east');
  if(action)assert.ok(g.dispatch({type:'dungeon.action',system:'power',action,target:id}),g.state.notice);
}
at('circuit_1_1');add(g,'panel-off','switchboard','idle');
at('elevator_1');add(g,'lift-off','elevator','idle');
at('elevator_1','disconnect');add(g,'lift-cable','elevator','detached');
at('circuit_1_1','toggle');add(g,'panel-on','switchboard','running');
at('elevator_1','reconnect');add(g,'lift-on','elevator','running');
at('repair_1');add(g,'station-full','repair','running');
for(let i=1;i<=3;i++){at('repair_1','repair');add(g,'station-'+i,'repair',i===3?'spent':'running');}
at('circuit_1_1','toggle');at('door_1');add(g,'door-closed','door','idle');
at('guardian_1');add(g,'guardian-idle','guardian','idle');
at('circuit_1_0','toggle');assert.ok(g.state.battle);
g.award(0,100000);fight(g);drain(g);at('door_1');add(g,'door-open','door','running');
at('guardian_1');add(g,'guardian-down','guardian','defeated');
g.teleport('region_8_f1',1,1,'south');add(g,'passage');
const wall=q077Engine();
add(wall,'fault','wiring','fault');
for(const [id,key,mode] of [['cutpower','dark','outage'],['lamps','clinic'],['return','pending','outage'],['finish','fixed','fixed']]){
  chooseQ077(wall,id);add(wall,key,mode?'wiring':undefined,mode);
}
const fenced=q077Engine();chooseQ077(fenced,'fence');chooseQ077(fenced,'finish');
go(fenced,fenced.data.quests.q077.story.worldPlaces.entry);add(fenced,'fenced','wiring','fenced');
const scraped=q077Engine();chooseQ077(scraped,'scrape');add(scraped,'scraped','wiring','scraped');

const sea=ready();
royalGo(sea,{kind:'dungeon',dungeon:'region_7',map:'region_7_f1',x:1,y:2});
add(sea,'sunken','float','submerged');
assert.ok(sea.dispatch({type:'dungeon.action',system:'air',action:'raise',target:'float_1_0'}));drain(sea);
add(sea,'raised','float','raised');
royalGo(sea,{kind:'dungeon',dungeon:'region_7',map:'region_7_f1',x:2,y:2});
add(sea,'opened');
const quest=()=>{const h=ready();h.state.vars.region_7=3;start(h,'q070');return h;};
const valves=quest();let returns=0;
add(valves,'control','valves','entry');
for(const id of ['divide','evacuate','escort','back','outer','back','store','back','core']){
  choose(valves,'q070',id);
  if(id==='evacuate')add(valves,'harbor');
  if(['outer','store','core'].includes(id))add(valves,id,'valves',id);
  if(id==='back')add(valves,'return-'+returns++,'valves','entry');
}
const relic=quest();choose(relic,'q070','salvage');add(relic,'relic','valves','salvage');

const shell='<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="src/view/style.css"><link rel="stylesheet" href="src/view/scene-style.css"><div id="app"></div></html>';
const types={'.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost').pathname;
    if(url==='/'){res.setHeader('content-type','text/html');res.end(shell);return;}
    if(url==='/fixtures.json'){res.setHeader('content-type','application/json');res.end(JSON.stringify(fixtures));return;}
    if(!/^\/(src|data|assets)\//.test(url)){res.writeHead(404).end();return;}
    const file=path.join(root,url);
    res.setHeader('content-type',types[path.extname(file)]??'application/octet-stream');
    res.end(await fs.readFile(file));
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const errors=[],checks=[];let browser;
try{
  browser=await chromium.launch({headless:true,executablePath:process.env.ADV_BROWSER_EXECUTABLE,args:['--no-sandbox']});
  const page=await browser.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.url());});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.evaluate(async()=>{
    const {loadContent}=await import('/src/core/loader.js'),{GameEngine}=await import('/src/core/engine.js');
    const {projectGame}=await import('/src/application/projection.js'),{replaceView}=await import('/src/view/view-layout.js');
    const {applyTheme,THEME_DEFAULT}=await import('/src/view/theme.js');applyTheme(THEME_DEFAULT);
    const data=Object.fromEntries(await Promise.all(['e1','e2'].map(async edition=>[edition,await loadContent(undefined,{edition})])));
    const saves=await fetch('/fixtures.json').then(r=>r.json());let view;
    window.show=({i,layout})=>{
      view?.destroy();
      const f=saves[i],game=new GameEngine(data[f.edition]);game.load(f.save);
      view=replaceView(null,layout,document.querySelector('#app'),()=>{},{status(){},menu(){},help(){},soundEnabled:()=>false,effectsMode:()=> 'off'});
      view.render(projectGame(game));
      if(game.save()!==f.save)throw Error('save changed at '+f.key);
    };
  });
  for(const layout of ['scene','classic'])for(const [width,height] of [[1440,390],[390,844],[320,568],[844,390],[1280,720]]){
    await page.setViewportSize({width,height});
    const hashes=new Map();
    for(const [i,f] of fixtures.entries()){
      await page.evaluate(p=>window.show(p),{i,layout});
      if(layout==='classic'&&f.kind)await page.locator('.dungeon-scene').evaluate(el=>el.scrollIntoView({block:'center'}));
      const result=await page.evaluate(async()=>{
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const el=document.querySelector('.field-machine'),width=document.documentElement.scrollWidth;
        if(!el)return {width};
        const canvas=el.querySelector('canvas'),caption=el.querySelector('figcaption');
        const rect=canvas.getBoundingClientRect(),label=caption.getBoundingClientRect();
        const stage=el.closest('.dungeon-scene').getBoundingClientRect();
        const top=document.querySelector('.scene-party')?.getBoundingClientRect().bottom??stage.top;
        const bottom=document.querySelector('.scene-dock')?.getBoundingClientRect().top??stage.bottom;
        const pixels=canvas.getContext('2d').getImageData(0,0,160,120).data;
        let hash=0,colored=0;
        for(const p of pixels){hash=(Math.imul(31,hash)+p)>>>0;if(p)colored++;}
        const covered=[...document.querySelectorAll('.scene-actor.name-only,.scene-notice')].some(node=>{
          const b=node.getBoundingClientRect();
          return [rect,label].some(a=>a.top<b.bottom-1&&a.bottom>b.top+1&&a.left<b.right-1&&a.right>b.left+1);
        });
        return {kind:el.dataset.machine,mode:el.dataset.state,width,hash,colored,
          label:caption.textContent,alt:el.getAttribute('aria-label'),height:rect.height,
          clipped:covered||rect.top<top-1||label.bottom>bottom+1||label.left<0||label.right>innerWidth+1};
      });
      const id=[layout,width,f.key].join('-');checks.push({id,...result});
      assert.equal(result.kind,f.kind,id);assert.equal(result.mode,f.mode,id);
      assert.ok(result.width<=width+1,id);
      if(!f.kind)continue;
      assert.ok(result.colored>1000&&result.alt.includes(result.label),id);
      assert.ok(result.height>=32&&!result.clipped,id+' '+JSON.stringify(result));
      if(width===390||width===1440)await page.screenshot({path:path.join(output,id+'.png')});
      if(f.key!=='pending'){
        assert.ok(!hashes.has(result.hash),id+' matches '+hashes.get(result.hash));hashes.set(result.hash,f.key);
      }
    }
  }
  assert.deepEqual([...new Set(errors)],[]);
  console.log(checks.length+' checks passed');
}finally{
  await fs.writeFile(path.join(output,'measurements.json'),JSON.stringify({checks,errors}));
  await browser?.close();server.close();
}
