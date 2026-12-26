// Real Core and both renderers: readable resistances and separate item/equipment stores.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?`${process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES}/playwright`:'playwright');
const root=path.resolve(import.meta.dirname,'..'),output=process.env.ADV_BROWSER_OUTPUT??'/tmp/adv-profile-shops-browser';
await fs.mkdir(output,{recursive:true});
const shell='<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="src/view/style.css"><link rel="stylesheet" href="src/view/scene-style.css"><div id="app"></div></html>';
const types={'.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{try{
  const url=decodeURI(req.url.split('?')[0]);
  if(url==='/'){res.setHeader('content-type','text/html');res.end(shell);return;}
  const file=path.join(root,url);res.setHeader('content-type',types[path.extname(file)]??'application/octet-stream');res.end(await fs.readFile(file));
}catch{res.statusCode=404;res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;const errors=[],checks=[];
try{
  browser=await chromium.launch({headless:true,executablePath:process.env.ADV_BROWSER_EXECUTABLE,args:['--no-sandbox']});
  const page=await browser.newPage();page.setDefaultTimeout(10000);
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{if(response.status()>=400&&!response.url().endsWith('favicon.ico'))errors.push(`${response.status()} ${response.url()}`);});
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.evaluate(async()=>{
    const {loadContent}=await import('/src/core/loader.js'),{GameEngine}=await import('/src/core/engine.js'),{projectGame}=await import('/src/application/projection.js'),{replaceView}=await import('/src/view/view-layout.js'),{handleGameKey}=await import('/src/view/keyboard.js'),{applyTheme,THEME_DEFAULT}=await import('/src/view/theme.js'),{applyStatus}=await import('/src/core/status-effects.js'),{heldCount}=await import('/src/core/inventory.js');
    applyTheme(THEME_DEFAULT);const data=await loadContent();let g,view;
    // Only these in-memory fixtures have intrinsic resistances. No player save is loaded.
    data.actors.ada.resist={magic:0,fire:.5,ice:2};data.actors.ada.statusImmune=['poison'];
    const ui={status(){},menu(){},help(){},soundEnabled:()=>false,effectsMode:()=> 'off'};
    const render=()=>view.render(projectGame(g));
    const dispatch=intent=>{const ok=g.dispatch(intent);render();return ok;};
    const settleStory=()=>{for(let n=0;g.state.waiting?.type==='text'&&n<100;n++)g.dispatch({type:'advance'});if(g.state.waiting)throw new Error('Fixture blocked by narrative');};
    window.h={
      get g(){return g;},get view(){return view;},render,
      start(layout,context='location'){
        view?.destroy();g=new GameEngine(data,83);settleStory();g.state.gold=10000;
        if(context==='party'){
          if(!g.dispatch({type:'travel',dungeon:'kagaribi'}))throw new Error('Cannot enter Kagaribi');
          settleStory();
          if(!applyStatus(g.data,g.state,g.state.actors.ada,'wet',{steps:3},2))throw new Error('Cannot prepare wet resistance fixture');
        }
        view=replaceView(null,layout,document.querySelector('#app'),dispatch,ui);
        if(context==='town'){view.tab='profile';view.profileActor='ada';view.profilePage='overview';}
        else if(context==='party'){view.tab='party';view.partySelection={party:'ada'};view.partyPages={party:'overview'};}
        const before=g.save();render();return before===g.save();
      },
      assets(){return JSON.stringify({gold:g.state.gold,inventory:g.state.inventory,carried:g.state.carried,gear:g.state.gear,actors:g.state.actors,expedition:g.state.expedition});},
      item(id){const item=projectGame(g).shop.find(item=>item.id===id);return {price:item.price,gold:g.state.gold,total:g.state.inventory[id]??0,held:heldCount(g.data,g.state,id,'ada'),equipment:JSON.stringify(g.state.actors.ada.equipment)};}
    };
    document.addEventListener('keydown',event=>handleGameKey(event,{view,model:view.model,dispatch}));
  });
  const settle=()=>page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(image=>image.decode().catch(()=>{})));await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
  const clickLocation=async name=>{
    for(let n=0;n<50&&await page.evaluate(()=>h.view.canChoose?.()===false);n++)await page.keyboard.press('Enter');
    const button=page.getByRole('button',{name,exact:true});await button.scrollIntoViewIfNeeded();await button.click();await settle();
  };
  const noOverflow=async(selector,label)=>{
    const geometry=await page.locator(selector).evaluate(element=>({document:document.documentElement.scrollWidth,viewport:innerWidth,client:element.clientWidth,scroll:element.scrollWidth}));
    assert.ok(geometry.document<=geometry.viewport+1,`${label}: horizontal page overflow`);
    assert.ok(geometry.scroll<=geometry.client+1,`${label}: horizontal panel overflow`);
  };
  const elements=['physical','magic','fire','ice','lightning','water','light','earth','wind','dark'];
  for(const layout of ['scene','classic'])for(const width of [1440,390]){
    await page.setViewportSize({width,height:width===390?844:1000});
    for(const context of ['town','party']){
      const name=`${layout}-${context}-${width}`;
      assert.equal(await page.evaluate(({layout,context})=>h.start(layout,context),{layout,context}),true,`${name}: rendering changed the save`);
      await settle();
      const profile=page.locator(`.character-profile[data-profile="${context}"][data-actor="ada"]`),resistances=profile.locator('.profile-resistances');
      assert.equal(await resistances.getAttribute('aria-label'),'アダの耐性');
      assert.deepEqual(await resistances.locator('[data-element]').evaluateAll(rows=>rows.map(row=>row.dataset.element)),elements);
      const value=element=>resistances.locator(`[data-element="${element}"] .profile-resistance-value`).innerText();
      assert.equal(await value('magic'),'0倍（無効）');assert.equal(await value('fire'),'0.5倍（半減）');assert.equal(await value('physical'),'1倍（等倍）');
      assert.equal(await value('ice'),`${context==='party'?3:2}倍（弱点）`);
      assert.equal(await value('lightning'),context==='party'?'1.5倍（弱点）':'1倍（等倍）');
      assert.equal(await resistances.locator('.profile-status-immunities').innerText(),'毒');
      assert.match(await resistances.locator('.profile-resistance-general').innerText(),/職業の被ダメージ補正/);
      if(context==='party')assert.match(await resistances.locator('[data-element="lightning"] .profile-resistance-sources').innerText(),/濡れ/);
      const last=resistances.locator('[data-element="dark"]');await last.scrollIntoViewIfNeeded();await settle();
      const visible=await last.evaluate(row=>{const r=row.getBoundingClientRect(),p=row.closest('.profile-content').getBoundingClientRect();return r.top>=Math.max(0,p.top)-1&&r.bottom<=Math.min(innerHeight,p.bottom)+1;});
      assert.equal(visible,true,`${name}: final resistance is not readable after scrolling`);
      await noOverflow(`.character-profile[data-profile="${context}"] .profile-content`,name);
      assert.equal(await page.evaluate(()=>{const before=h.g.save();h.render();return before===h.g.save();}),true,`${name}: repeated inspection changed the save`);
      await resistances.locator('[data-element="magic"]').scrollIntoViewIfNeeded();await settle();
      await page.screenshot({path:path.join(output,`${name}-resistances.png`)});
      checks.push({name,kind:'resistances',elements:10,wet:context==='party',saveUnchanged:true});
    }
    const name=`${layout}-shops-${width}`;
    await page.evaluate(layout=>h.start(layout),layout);await settle();
    const home=await page.evaluate(()=>h.g.state.townLocation);
    for(const [label,item,other,equipment] of [['道具屋','potion','iron_sword',false],['武器・防具屋','iron_sword','potion',true]]){
      await clickLocation(label);
      assert.equal(await page.evaluate(()=>h.g.state.townLocation),equipment?'hikarigaeri_equipment_shop':'hikarigaeri_shop');
      await clickLocation(`${label}を見る`);
      assert.equal(await page.locator('.shop-heading h2').innerText(),label);
      const stock=await page.evaluate(()=>h.view.model.shop.map(item=>({id:item.id,equipment:Boolean(item.slot)})));
      assert.ok(stock.length>0&&stock.every(row=>row.equipment===equipment),`${name}/${label}: stock crosses store categories`);
      assert.equal(await page.locator('.shop-products button').count(),stock.length);
      assert.equal(await page.locator(`[data-focus="shop:item:${other}"]`).count(),0);
      await page.locator(`[data-focus="shop:item:${item}"]`).click();
      const before=await page.evaluate(item=>h.item(item),item);
      await page.locator('.shop-character-cards [data-focus="inventory:target:ada"]').click();
      assert.deepEqual(await page.evaluate(item=>h.item(item),item),before);
      await page.locator('.shop-buy').click();
      const after=await page.evaluate(item=>h.item(item),item);
      assert.equal(after.gold,before.gold-before.price);assert.equal(after.total,before.total+1);assert.equal(after.held,before.held+1);assert.equal(after.equipment,before.equipment,'buying should not replace equipped gear');
      const rejected=await page.evaluate(item=>{const before=h.assets(),accepted=h.g.dispatch({type:'buy',item,actor:'ada'});const unchanged=before===h.assets();h.render();return {accepted,unchanged};},other);
      assert.deepEqual(rejected,{accepted:false,unchanged:true},`${name}/${label}: another store's goods were purchased or changed resources`);
      await noOverflow('.shop-panel',`${name}/${label}`);await settle();
      await page.screenshot({path:path.join(output,`${name}-${equipment?'equipment':'goods'}.png`)});
      await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>h.view.tab),'location');
      await clickLocation('灯帰り・篝火広場へ戻る');assert.equal(await page.evaluate(()=>h.g.state.townLocation),home);
      checks.push({name,kind:equipment?'equipment':'goods',stock:stock.length,purchase:true,crossStoreRejected:true,returnedHome:true});
    }
  }
  assert.deepEqual(errors,[]);
  await fs.writeFile(path.join(output,'results.json'),JSON.stringify({passed:true,checks,errors},null,2)+'\n');
  console.log(`PROFILE/SHOPS BROWSER OK: ${checks.filter(check=>check.kind==='resistances').length} profile layouts, ${checks.filter(check=>check.kind!=='resistances').length} shop purchases, 0 runtime errors`);
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
