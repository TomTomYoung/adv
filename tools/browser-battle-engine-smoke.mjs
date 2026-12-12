import assert from 'node:assert/strict';
import {readFrontlineFixture} from './frontline-test-fixture.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const root=path.resolve(import.meta.dirname,'..'),output=process.env.ADV_BROWSER_OUTPUT??'/tmp/adv-battle-engine-browser';await fs.mkdir(output,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
let useFrontlineFixture=false;
const server=http.createServer(async(req,res)=>{try{const url=decodeURI(req.url.split('?')[0]);if(url==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="src/view/style.css"><link rel="stylesheet" href="src/view/scene-style.css"><div id="app"></div></html>');return;}const file=path.resolve(root,'.'+url);if(!file.startsWith(root+path.sep))throw Error('path');res.setHeader('Content-Type',types[path.extname(file)]??'application/octet-stream');res.end(useFrontlineFixture?await readFrontlineFixture(root,file):await fs.readFile(file));}catch{res.statusCode=404;res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const errors=[];
try{
 browser=await chromium.launch({executablePath:process.env.ADV_BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox']});const base=`http://127.0.0.1:${server.address().port}`;

 const {battle:rules}=JSON.parse(await fs.readFile(path.join(root,'data/game.json'),'utf8'));
 const released=['classic',...(rules.gridEnabled?['grid']:[]),...(rules.frontlineEnabled?['frontline']:[])];
 const shipped=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
 await shipped.goto(base+'/index.html');
 await shipped.getByRole('button',{name:'記録',exact:true}).click();
 await shipped.locator('#scenario-edition-current').waitFor();
 const menu=shipped.locator('select[aria-label="戦闘方式"]');
 assert.equal(await menu.count(),Number(released.length>1));
 if(released.length>1)assert.deepEqual(await menu.locator('option').evaluateAll(opts=>opts.map(o=>o.value)),released);
 if(rules.frontlineEnabled){
  const chooseMode=async value=>{
   await shipped.locator('[data-focus="select:戦闘方式"]').click();
   await shipped.locator('.button-picker button[data-value="'+value+'"]').click();
  };
  await chooseMode('frontline');
  await shipped.reload();
  await shipped.getByRole('button',{name:'記録',exact:true}).click();
  assert.equal(await menu.inputValue(),'frontline');
  await chooseMode('classic');
  const guide=await browser.newPage();
  await guide.goto(await shipped.getByRole('link',{name:'技能・道具・敵編成の方式別一覧'}).evaluate(a=>a.href));
  await guide.locator('#results .entry').first().waitFor();
  await guide.fill('#query','thundercloud');
  const table=guide.getByRole('table',{name:'雷雲の全パラメータ'});
  assert.deepEqual(await table.getByRole('row',{name:'消費MP 9 9',exact:true}).locator('td').allTextContents(),['9','9']);
  const coefficient=table.locator('tr').filter({has:guide.getByRole('rowheader',{name:'基礎式に入れる使用者の知力の係数',exact:true})});
  assert.deepEqual(await coefficient.locator('td').allTextContents(),['1倍','1.25倍']);
  await guide.setViewportSize({width:320,height:640});
  assert.ok(await table.evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
  const cost=table.getByRole('button',{name:'使用条件・消費',exact:true});
  const mp=table.getByRole('row',{name:'消費MP 9 9',exact:true});
  const hideShared=guide.getByRole('checkbox',{name:'両方式で共通のパラメータを非表示'});
  assert.equal(await hideShared.isChecked(),false);
  await cost.click();
  assert.equal(await cost.getAttribute('aria-expanded'),'false');
  assert.equal(await mp.isVisible(),false);
  assert.equal(await coefficient.isVisible(),true);
  await hideShared.check();
  assert.equal(await cost.isVisible(),false);
  assert.equal(await coefficient.isVisible(),true);
  assert.ok(await table.locator('tr:visible').evaluateAll(rows=>rows.every(row=>{
   const values=row.querySelectorAll('td');return values.length===0||values[0].textContent!==values[1].textContent;
  })));
  await hideShared.uncheck();
  assert.equal(await cost.getAttribute('aria-expanded'),'false');
  await cost.focus();await guide.keyboard.press('Enter');assert.equal(await mp.isVisible(),true);
  await guide.locator('summary').first().click();assert.equal(await table.isVisible(),false);
  await guide.locator('summary').first().click();assert.equal(await table.isVisible(),true);
  await guide.selectOption('#edition','e1');await guide.locator('.entry').first().waitFor();
  await guide.selectOption('#kind','encounter');await guide.fill('#query','ゴブリン笛吹き');
  assert.match(await guide.locator('.entry').first().getByRole('row',{name:/初期配置・後衛/}).innerText(),/ゴブリン笛吹き/);
  await hideShared.check();
  await guide.selectOption('#kind','field-skill');await guide.fill('#query','survey');
  const survey=guide.locator('.entry').filter({has:guide.locator('summary strong',{hasText:'周辺測量'})});
  await survey.getByText('すべてのパラメータが両方式で共通です。',{exact:true}).waitFor();
  assert.equal(await survey.getByRole('table').isVisible(),false);
  await hideShared.uncheck();assert.equal(await survey.getByRole('table').isVisible(),true);
  await guide.goto(base+'/doc/battle/BATTLE_RULESETS.html?id=trap_barb');
  const needles=guide.getByRole('table',{name:'返し針の全パラメータ'});await needles.waitFor();
  assert.deepEqual(await needles.getByRole('row',{name:'針1本の毒付与率 25% 25%',exact:true}).locator('td').allTextContents(),['25%','25%']);
  await guide.close();
 }
 await shipped.goto(base+'/quest-party-playtest.html?battleMode=frontline');
 await shipped.waitForFunction(()=>document.querySelector('#battle-mode')?.options.length);
 assert.equal(await shipped.locator('#battle-mode').inputValue(),rules.frontlineEnabled?'frontline':'classic');
 await shipped.goto(base+'/battle-tester.html');
 await shipped.waitForFunction(()=>window.battleTester?.engineSync.loaded>0);
 assert.deepEqual(await shipped.locator('#mode option').evaluateAll(opts=>opts.map(o=>o.value)),released);
 const expected=rules.frontlineEnabled?'frontline':'classic';
 assert.equal(await shipped.evaluate(()=>battleTester.engine.state.battle.mode),expected);
 const live=shipped.frames().find(f=>f.url().includes('battle-engine-playtest.html'));
 assert.equal(await live.evaluate(()=>battlePlaytest.engine.state.battle.mode),expected);
 assert.equal(await shipped.locator('#move').isVisible(),Boolean(rules.frontlineEnabled));
 await shipped.goto(base+'/battle-engine-playtest.html?trial=frontline');
 await shipped.waitForFunction(()=>window.battlePlaytest?.engine.state.battle?.mode==='frontline');
 const battleStart=await shipped.evaluate(()=>battlePlaytest.engine.save());
 const settings=shipped.locator('#playtest-controls summary');
 await settings.click();
 await shipped.selectOption('#effects','off');
 await settings.click();
 for(const [width,height] of [[1440,900],[1030,660],[390,844],[320,640],[720,400]]){
  await shipped.setViewportSize({width,height});
  for(const layout of ['normal','scene']){
   await settings.click();await shipped.selectOption('#layout',layout);await settings.click();
   await shipped.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const cards=await shipped.locator('.frontline-member').evaluateAll(nodes=>nodes.map(n=>{
    const r=n.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,depth:n.dataset.depth,face:n.querySelector('img')?.naturalWidth};
   }));
   assert.deepEqual(cards.map(c=>c.depth),['0','0','1','1']);
   assert.ok(cards.every((c,i)=>c.face>0&&(!i||c.x>=cards[i-1].x+cards[i-1].w-1)));
   assert.ok(Math.abs(cards[2].y-cards[0].y-cards[0].h/2)<1);
   if(layout==='scene'){
    const dock=await shipped.locator('.scene-dock').boundingBox();
    assert.ok(cards.every(c=>c.y+c.h<=dock.y+1&&c.x>=0&&c.x+c.w<=width));
    assert.equal(await shipped.locator('.scene-hud .scene-party').count(),0);
   }
   const box=await shipped.locator('.battle-actions').evaluate(list=>{
    const rect=selector=>document.querySelector(selector)?.getBoundingClientRect();
    const area=list.getBoundingClientRect(),commands=rect('.battle-commands'),log=rect('.battle-log');
    const panel=rect('.battle-panel'),stage=rect('.scene-stage'),dock=rect('.scene-dock');
    const actions=[...list.querySelectorAll('button')];
    const buttons=actions.map(b=>b.getBoundingClientRect());
    return {commandsWidth:commands.width,panelWidth:panel.width,split:(commands.left-log.left)/(commands.right-log.left),
     dockTop:stage&&(dock.top-stage.top)/stage.height,commands:actions.map(b=>b.dataset.focus),
     fit:buttons.every(b=>b.top>=area.top-1&&b.bottom<=area.bottom+1&&b.left>=area.left&&b.right<=area.right&&b.height>=44),
     onScreen:buttons.every(b=>b.top>=0&&b.bottom<=innerHeight+1),field:document.querySelector('.frontline-stage').clientHeight};
   });
   const groups=await shipped.evaluate(()=>battlePlaytest.model.battle.commandGroups.map(group=>'battle-menu:'+group.id));
   assert.deepEqual(box.commands,['skill:attack','skill:guard',...groups,'battle-menu:items','battle:move','battle:escape'],
    `${layout} ${width}: opening actions include the current actor's command groups`);
   assert.ok(box.fit,`${layout} ${width}: every opening action fits in the command list`);
   if(width>height){
    assert.ok(Math.abs(box.split-.60)<.03,`${layout} ${width}: expected command panel at 60%, got ${box.split}`);
    if(layout==='scene'&&height>=640)assert.ok(box.dockTop>=.65&&box.dockTop<=.73,`dock starts at ${box.dockTop} of scene`);
   }else{
    assert.ok(box.commandsWidth>=box.panelWidth*.85,`${layout} ${width}: full-width commands on portrait screens`);
   }
   if(layout==='scene'){
    assert.ok(box.field>=60,`visible enemies at ${width}`);
    if(height>=640)assert.ok(box.onScreen,`opening actions on screen at ${width}`);
   }
  }
 }
 await shipped.setViewportSize({width:390,height:844});

 await shipped.locator('[data-focus="skill:attack"]').tap();
 await shipped.locator('[data-focus^="front:choice:enemy:"]:enabled').first().tap();
 assert.notEqual(await shipped.evaluate(()=>battlePlaytest.engine.save()),battleStart);
 await shipped.click('#restart');
 assert.equal(await shipped.evaluate(()=>battlePlaytest.engine.save()),battleStart);
 // Keep two actual feigned skeletons visible as their rank rotates, including on touch screens.
 const verifyPiles=async expectedDepth=>{
  const result=await shipped.evaluate(async()=>{
   const {spritePixels}=await import('./src/view/battle-frontline.js');
   const {engine}=battlePlaytest,art=await spritePixels(engine.data.assets.images.monster_skeleton_feigned);
   const stage=document.querySelector('.frontline-stage');await stage.ready;
   return [...stage.querySelectorAll('.frontline-sprite')].map(canvas=>{
    const card=[...stage.querySelectorAll('.battle-vitals-card')].find(card=>card.dataset.unit===canvas.dataset.unit);
    const rank=card.closest('.frontline-rank'),spriteBounds=canvas.getBoundingClientRect(),rankBounds=rank.getBoundingClientRect();
    return {key:canvas.dataset.unit,depth:Number(canvas.dataset.depth),label:canvas.getAttribute('aria-label'),
     cardDepth:Number(rank.dataset.depth),aligned:Math.abs(spriteBounds.bottom-rankBounds.bottom)<2&&rankBounds.right<=spriteBounds.left+1,
     boneSize:canvas.width===art.width&&canvas.height===art.height,width:spriteBounds.width,height:spriteBounds.height};
   });
  });
  assert.equal(result.length,3);
  for(const id of ['enemy:enemy_0','enemy:enemy_1']){
   const pile=result.find(s=>s.key===id);
   assert.equal(pile.boneSize,true);assert.match(pile.label,/仮死/);assert.equal(pile.depth,expectedDepth);assert.equal(pile.cardDepth,expectedDepth);assert.ok(pile.aligned,'card and bone pile share a visible row');
   assert.ok(pile.width>pile.height*1.5&&pile.height>5);
  }
 };
 await shipped.evaluate(async()=>{
  const {markFeignedDeaths}=await import('./src/core/feigned-death.js');
  const {engine,render}=battlePlaytest;
  const [sword,shield]=engine.state.battle.enemies;
  sword.hp=0;shield.hp=0;markFeignedDeaths(engine);render();
 });
 await verifyPiles(0);
 await shipped.evaluate(async()=>{
  const {prepareFrontlineRound}=await import('./src/core/battle-frontline.js');
  const {engine,render}=battlePlaytest;engine.state.battle.round++;
  prepareFrontlineRound(engine);render();
 });
 await verifyPiles(1);
 await shipped.close();
 useFrontlineFixture=true;
 for(const width of [1280,390,320]){
  const page=await browser.newPage({viewport:{width,height:900}});page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/battle-tester.html');
  const synced=()=>page.waitForFunction(()=>{const s=window.battleTester?.engineSync;return s?.ready&&s.loaded===s.request&&s.loaded>0;});await synced();
  const frame=page.frames().find(f=>f.url().includes('battle-engine-playtest.html'));
  // Embedded playtests intentionally hide their toolbar. Configure the fixture
  // directly; this suite checks layout/state, while browser-effects-smoke checks timing.
  await frame.evaluate(()=>{const select=document.querySelector('#effects');select.value='off';select.dispatchEvent(new Event('change',{bubbles:true}));});
  await frame.waitForFunction(()=>window.battlePlaytest?.engine.state.battle);
  assert.equal(await frame.evaluate(()=>battlePlaytest.engine.state.battle.manualTurns),undefined);
  assert.equal(await page.evaluate(()=>battleTester.engine.state.battle.manualTurns),true);
  const initial=await frame.evaluate(()=>battlePlaytest.engine.save()),diagnostic=await page.evaluate(()=>battleTester.engine.save());
  for(const mode of ['detail','play','both']){
   await page.click(`button[data-lab-mode="${mode}"]`);
   assert.equal(await page.locator('#engine-panel').isVisible(),mode!=='detail');
   assert.equal(await page.locator('#battle-display').isVisible(),mode!=='play');
   assert.equal(await frame.evaluate(()=>battlePlaytest.engine.save()),initial);
  }
  for(const layout of ['normal','scene']){
   await page.selectOption('#engine-layout',layout);await frame.waitForFunction(l=>battlePlaytest.layout===l,layout);
   assert.equal(await frame.evaluate(()=>battlePlaytest.engine.save()),initial);
   const group=await frame.evaluate(()=>battlePlaytest.model.battle.commandGroups.find(group=>group.skills.includes('lab_strike')).id);
   await frame.locator(`[data-focus="battle-menu:${group}"]`).click();await frame.locator('[data-focus="skill:lab_strike"]').click();
   const target=frame.locator('[data-focus="front:choice:enemy:enemy_0"]');
   await frame.locator('[data-focus="battle:back"]').focus();
   await target.focus();
   const preview=await frame.evaluate(()=>({
    focus:document.activeElement.dataset.focus,
    targets:[...document.querySelectorAll('.frontline-sprite.affected')].map(sprite=>sprite.dataset.unit)
   }));
   assert.equal(preview.focus,'front:choice:enemy:enemy_0');
   assert.ok(preview.targets.includes('enemy:enemy_0'),`${layout} ${width}: ${JSON.stringify(preview)}`);
   assert.equal(await frame.locator('[data-focus="front:confirm"]').count(),0);
   assert.equal(await frame.evaluate(()=>battlePlaytest.engine.save()),initial);
   await page.keyboard.press('Escape');assert.equal(await frame.evaluate(()=>battlePlaytest.engine.save()),initial);
   assert.equal(await frame.locator(':focus').getAttribute('data-focus'),'skill:lab_strike');
   await frame.waitForFunction(()=>document.querySelector('.frontline-stage')?.dataset.ready==='true');
   assert.equal(await frame.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   await page.locator('#engine-frame').screenshot({path:path.join(output,`${layout}-${width}.png`)});
  }
  // Two player commands then the production queue automatically executes enemies.
  for(let i=0;i<2;i++){
   if(!await frame.locator('[data-focus="skill:lab_strike"]').count()){const group=await frame.evaluate(()=>battlePlaytest.model.battle.commandGroups.find(group=>group.skills.includes('lab_strike')).id);await frame.locator(`[data-focus="battle-menu:${group}"]`).click();}
   await frame.locator('[data-focus="skill:lab_strike"]').click();await frame.locator('[data-focus="front:choice:enemy:enemy_0"]').press('Enter');
  }
  assert.equal(await frame.evaluate(()=>battlePlaytest.engine.state.battle.round),2);
  assert.deepEqual(await frame.evaluate(()=>battlePlaytest.engine.state.battle.frontline.positions),JSON.parse(initial).state.battle.frontline.positions);
  assert.equal(await frame.evaluate(()=>battlePlaytest.engine.state.battle.frontline.events.filter(e=>e.type==='move'||e.type==='advance').length),0);
  await frame.waitForFunction(()=>document.querySelector('.frontline-stage')?.dataset.ready==='true');
  assert.deepEqual(await frame.locator('.frontline-sprite').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.depth))),[0,0,1,2]);
  await page.locator('#engine-frame').screenshot({path:path.join(output,`hold-ranks-${width}.png`)});
  assert.equal(await page.evaluate(()=>battleTester.engine.save()),diagnostic);
  assert.equal(await frame.evaluate(()=>battlePlaytest.engine.state.battle.frontline.events.some(e=>e.type==='hit'&&e.target.startsWith('actor:'))),true);
  await page.click('#engine-load');await synced();assert.equal(await frame.evaluate(()=>battlePlaytest.engine.save()),initial);
  // Load the latest form, without requiring the diagnostic Start button.
  await page.selectOption('#preset','cross');await page.click('#apply-preset');await page.fill('#seed','5678');await page.selectOption('#preemptive','enemies');await page.click('#engine-load');await synced();
  assert.equal(await frame.evaluate(()=>battlePlaytest.config.seed),5678);assert.equal(await frame.evaluate(()=>battlePlaytest.config.profile.area.shape),'cross4');
  assert.equal(await frame.evaluate(()=>battlePlaytest.engine.state.battle.enemies.length),6);assert.equal(await frame.evaluate(()=>battlePlaytest.engine.state.battle.preemptive),undefined);
  assert.equal(await page.evaluate(()=>battleTester.engine.save()),diagnostic);
  // Invalid input must preserve the running trial; messages from other sources are ignored.
  const running=await frame.evaluate(()=>battlePlaytest.engine.save());await page.fill('#seed','1.5');await page.click('#engine-load');
  assert.ok((await page.locator('#engine-status').innerText()).includes('不正'));assert.equal(await frame.evaluate(()=>battlePlaytest.engine.save()),running);
  await frame.evaluate(()=>window.postMessage({type:'adv:battle-tester:load',config:{}},location.origin));
  await page.fill('#seed','5678');await page.selectOption('#preemptive','');
  const hasGrid=await page.evaluate(()=>battleTester.engine.data.game.battle.gridEnabled===true);
  const testModes=hasGrid?['classic','grid']:['frontline','classic'];
  assert.equal(await page.locator('#mode option[value="grid"]').count(),Number(hasGrid));
  for(const mode of testModes){await page.selectOption('#mode',mode);await page.click('#engine-load');await synced();assert.equal(await frame.evaluate(()=>battlePlaytest.engine.state.battle.mode),mode);}
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  // Reloading the iframe repeats the ready handshake and restores the last loaded case.
  await frame.goto(frame.url());await frame.waitForFunction(mode=>window.battlePlaytest?.config.mode===mode,testModes.at(-1));
  assert.equal(await frame.evaluate(()=>battlePlaytest.config.seed),5678);
  await page.close();
 }
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/battle-engine-playtest.html');await page.waitForFunction(()=>window.battlePlaytest?.engine.state.battle);
 assert.equal(await page.locator('#restart').isVisible(),true);const initial=await page.evaluate(()=>battlePlaytest.engine.save());await page.click('#restart');assert.equal(await page.evaluate(()=>battlePlaytest.engine.save()),initial);
 await page.close();assert.deepEqual(errors,[]);
 console.log('BATTLE ENGINE BROWSER VALID: real embedded/standalone views, handshake, latest config, auto turns, preemption, cancel, reset, state isolation and PC/mobile widths');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
