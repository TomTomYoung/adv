import assert from 'node:assert/strict';
import {readFrontlineFixture} from './frontline-test-fixture.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const root=path.resolve(import.meta.dirname,'..'),output=process.env.ADV_BROWSER_OUTPUT??'/tmp/adv-frontline-browser';await fs.mkdir(output,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{try{const url=decodeURI(req.url.split('?')[0]);if(url==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="src/view/style.css"><link rel="stylesheet" href="src/view/scene-style.css"><div id="app"></div></html>');return;}const file=path.resolve(root,'.'+url);if(!file.startsWith(root+path.sep))throw Error('path');res.setHeader('Content-Type',types[path.extname(file)]??'application/octet-stream');res.end(await readFrontlineFixture(root,file));}catch{res.statusCode=404;res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const errors=[];
try{
 browser=await chromium.launch({executablePath:process.env.ADV_BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox']});const base=`http://127.0.0.1:${server.address().port}`;
 for(const width of [1280,390,320]){
  const page=await browser.newPage({viewport:{width,height:900}});page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/battle-tester.html');await page.waitForFunction(()=>window.battleTester?.engine?.state.battle);
  const preset=async value=>{await page.selectOption('#preset',value);await page.click('#apply-preset');await page.click('#start');await page.waitForFunction(()=>document.querySelector('.frontline-stage')?.dataset.ready==='true');};
  await preset('ranks');const positions=await page.evaluate(()=>structuredClone(battleTester.engine.state.battle.frontline.positions));
  for(let i=0;i<2;i++){await page.click('#round-step');assert.deepEqual(await page.evaluate(()=>battleTester.engine.state.battle.frontline.positions),positions);}
  assert.equal(await page.evaluate(()=>battleTester.engine.state.battle.frontline.events.filter(e=>e.type==='move'||e.type==='advance').length),0);
  await preset('crowd');assert.equal(await page.locator('.lab-diagnostics').count(),0);assert.equal(await page.locator('.frontline-sprite').count(),5);
  const overlap=await page.locator('.frontline-sprite').evaluateAll(cs=>cs.slice(1).map((b,i)=>{const a=cs[i],ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect(),ad=a.getContext('2d').getImageData(0,0,a.width,a.height).data,bd=b.getContext('2d').getImageData(0,0,b.width,b.height).data;let count=0;
   for(let y=Math.max(ra.top,rb.top);y<Math.min(ra.bottom,rb.bottom);y+=2)for(let x=Math.max(ra.left,rb.left);x<Math.min(ra.right,rb.right);x+=2){const aa=ad[(Math.floor((y-ra.top)/ra.height*a.height)*a.width+Math.floor((x-ra.left)/ra.width*a.width))*4+3],ba=bd[(Math.floor((y-rb.top)/rb.height*b.height)*b.width+Math.floor((x-rb.left)/rb.width*b.width))*4+3];if(aa>100&&ba>100)count++;}
   return {count,ratio:ra.width/ra.height,source:Number(a.dataset.sourceRatio),left:ra.left,right:rb.right};}));assert.ok(overlap.every(p=>p.count>0&&Math.abs(p.ratio-p.source)<.02&&p.left>=0&&p.right<=width),JSON.stringify(overlap));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await page.locator('#battle-display').screenshot({path:path.join(output,`crowd-${width}.png`)});
  await preset('widths');await page.locator('#battle-display').screenshot({path:path.join(output,`widths-${width}.png`)});
  await preset('interrupt');const before=await page.evaluate(()=>battleTester.engine.save());await page.selectOption('#shape','row');assert.equal(await page.evaluate(()=>battleTester.engine.save()),before);await page.selectOption('#target','enemy:enemy_0');assert.equal(await page.locator('#execute').isDisabled(),false);await page.click('#execute');assert.equal(await page.evaluate(()=>battleTester.engine.state.battle.frontline.events.filter(e=>e.type==='hit').length),1);assert.ok(await page.locator('#event-log').innerText().then(x=>x.includes('中断')));
  await page.click('#save');const saved=await page.evaluate(()=>battleTester.engine.save());await page.click('#step');await page.click('#load');assert.equal(await page.evaluate(()=>battleTester.engine.save()),saved);
  await preset('interrupt');await page.selectOption('#resolution','simultaneous');await page.click('#execute');assert.equal(await page.evaluate(()=>battleTester.engine.state.battle.frontline.events.filter(e=>e.type==='hit').length),3);
  await preset('rear_only');assert.equal(await page.evaluate(()=>battleTester.engine.state.battle.frontline.events.filter(e=>e.type==='advance').length),2);const state=await page.evaluate(()=>battleTester.engine.save());await page.click('#event-next');await page.click('#event-next');assert.equal(await page.evaluate(()=>battleTester.eventIndex),1);assert.equal(await page.evaluate(()=>battleTester.engine.save()),state);await page.locator('#battle-display').screenshot({path:path.join(output,`advance-step-${width}.png`)});
  await page.click('#event-latest');await page.selectOption('#move-depth','1');await page.click('#move');assert.equal(await page.evaluate(()=>battleTester.engine.state.battle.frontline.positions['actor:ada'].depth),1);await page.click('#round-step');assert.equal(await page.evaluate(()=>battleTester.engine.state.battle.frontline.positions['actor:ada'].depth),1);await page.check('#diagnostics');assert.equal(await page.locator('.lab-diagnostics span').count(),25);
  const hasGrid=await page.evaluate(()=>battleTester.engine.data.game.battle.gridEnabled===true);
  const testModes=hasGrid?['classic','grid']:['frontline','classic'];
  assert.equal(await page.locator('#mode option[value="grid"]').count(),Number(hasGrid));
  for(const mode of testModes){await page.selectOption('#mode',mode);await page.click('#start');assert.equal(await page.evaluate(()=>battleTester.engine.state.battle.mode),mode);await page.click('#step');}
  await page.close();
 }
 for(const layout of ['normal','scene'])for(const width of [1280,390]){
  const page=await browser.newPage({viewport:{width,height:856}});page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/');await page.evaluate(async layout=>{
   const {loadContent}=await import('./src/core/loader.js'),{createTesterEngine,testerPreset}=await import('./src/application/battle-tester-model.js'),{projectGame}=await import('./src/application/projection.js'),{GameView}=await import('./src/view/view.js'),{SceneView}=await import('./src/view/scene-view.js'),{handleGameKey}=await import('./src/view/keyboard.js'),{applyTheme,THEME_DEFAULT}=await import('./src/view/theme.js');
   applyTheme(THEME_DEFAULT);const d=await loadContent(),c=testerPreset(d,'crowd'),g=createTesterEngine(d,c);delete g.state.battle.manualTurns;const root=document.querySelector('#app');root.dataset.view=layout;let v;const dispatch=intent=>{const ok=g.dispatch(intent);v.render(projectGame(g));return ok;};v=new (layout==='scene'?SceneView:GameView)(root,dispatch,{status(){},soundEnabled:()=>false,effectsMode:()=> 'off',menu(){},help(){}});v.tab='location';v.render(projectGame(g));Object.assign(window,{g,v,projectGame});document.addEventListener('keydown',e=>handleGameKey(e,{view:v,model:v.model,dispatch}));
  },layout);await page.waitForFunction(()=>document.querySelector('.frontline-stage')?.dataset.ready==='true');assert.equal(await page.locator('.battle-grid-cell').count(),0);
  const row=page.locator('.frontline-rank[data-depth="0"] .frontline-rank-cards');
  assert.deepEqual(await row.locator('.battle-vitals-card').evaluateAll(cards=>cards.map(card=>card.dataset.unit)),
   Array.from({length:5},(_,i)=>'enemy:enemy_'+i));
  const saved=await page.evaluate(()=>g.save()),strike=page.locator('[data-focus="skill:lab_strike"]');
  if(!await strike.count()){
   const group=await page.evaluate(()=>v.model.battle.commandGroups.find(group=>group.skills.includes('lab_strike')).id);
   await page.locator(`[data-focus="battle-menu:${group}"]`).click();
  }
  await strike.click();
  await row.evaluate(strip=>{strip.scrollLeft=0;});
  await page.locator('[data-focus="front:choice:enemy:enemy_4"]').hover();
  const lastVisible=await row.locator('[data-unit="enemy:enemy_4"]').evaluate(card=>{
   const bounds=card.getBoundingClientRect(),strip=card.parentElement.getBoundingClientRect();
   return card.classList.contains('affected')&&bounds.width>0&&bounds.height>0&&bounds.left>=strip.left-1&&bounds.right<=strip.right+1;
  });
  assert.ok(lastVisible,`${layout} ${width}: targeting the fifth enemy reveals its HP card`);
  assert.equal(await page.evaluate(()=>g.save()),saved);await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>g.save()),saved);assert.equal(await page.locator(':focus').getAttribute('data-focus'),'skill:lab_strike');
  await page.waitForFunction(()=>document.querySelector('.frontline-stage')?.dataset.ready==='true');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await page.screenshot({path:path.join(output,`${layout}-${width}.png`)});
  if(layout==='scene'){const rects=await page.evaluate(()=>{const r=q=>{const x=document.querySelector(q).getBoundingClientRect();return {top:x.top,bottom:x.bottom};};return {sprites:r('.frontline-stage'),hud:r('.scene-hud'),dock:r('.scene-dock')};});assert.ok(rects.sprites.top>=rects.hud.bottom&&rects.sprites.bottom<=rects.dock.top,JSON.stringify(rects));}
  if(layout==='scene'&&width===1280){
   await page.evaluate(async()=>{
    const {createTesterEngine,testerPreset}=await import('./src/application/battle-tester-model.js');
    v.render(projectGame(createTesterEngine(g.data,testerPreset(g.data,'ranks'))));
   });
   await page.waitForFunction(()=>document.querySelector('.frontline-stage')?.dataset.ready==='true');
   for(const viewport of [{width:1440,height:390},{width:320,height:568}]){
    await page.setViewportSize(viewport);
    // The scene measures HUD and dock in a ResizeObserver and publishes both on the next frame.
    await page.waitForFunction(({width,height})=>{
     const scene=document.querySelector('.scene-stage');
     const measured=(name,selector)=>Number.parseFloat(scene.style.getPropertyValue(name))===scene.querySelector(selector).getBoundingClientRect().height;
     return innerWidth===width&&innerHeight===height
      &&measured('--scene-hud-height','.scene-hud')&&measured('--scene-dock-height','.scene-dock');
    },viewport);
    const field=await page.locator('.frontline-stage').evaluate(stage=>{
     const rect=stage.getBoundingClientRect(),ranks=[...stage.querySelectorAll('.frontline-rank')].map(rank=>rank.getBoundingClientRect());
     return {height:rect.height,count:ranks.length,visible:ranks.every((r,i)=>r.height>0&&r.top>=rect.top-1&&r.bottom<=rect.bottom+1
      &&(i===0||r.top>=ranks[i-1].bottom-1))};
    });
    assert.ok(field.height>=60&&field.count===3&&field.visible,`three distinct visible ranks at ${viewport.width}×${viewport.height}: ${JSON.stringify(field)}`);
   }
  }
  await page.close();
 }
 assert.deepEqual(errors,[]);console.log('FRONTLINE BROWSER VALID: PC/mobile, opaque silhouette overlap, real Core controls, interrupt, advancement replay, save/load and both game views');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
