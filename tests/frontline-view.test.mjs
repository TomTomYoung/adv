import test from 'node:test';
import assert from 'node:assert/strict';
import {installDOM} from './view-dom.mjs';
import {frontlineTestData as data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {projectGame} from '../src/application/projection.js';
import {GameView} from '../src/view/view.js';
import {SceneView} from '../src/view/scene-view.js';
import {layoutFrontlineSprites} from '../src/view/battle-frontline.js';
for(const View of [GameView,SceneView])test(`${View.name}: depth-first formation, no default grid, cancel before choosing and act on target`,()=>{
 const dom=installDOM();try{
 const g=new GameEngine(structuredClone(data));drain(g);const root=document.createElement('div');document.body.append(root);const v=new View(root,intent=>{const ok=g.dispatch(intent);v.render(projectGame(g));return ok;},{status(){},soundEnabled:()=>false,effectsMode:()=> 'off',menu(){},help(){}});
 const click=key=>{const el=[...root.querySelectorAll('[data-focus]')].find(e=>e.dataset.focus===key);assert.ok(el,key);assert.ok(!el.disabled,key);el.click();};
 v.tab='party';v.render(projectGame(g));const grid=structuredClone(g.state.partyFormation);click('front-formation:open');
 const names=()=>[...root.querySelectorAll('.formation-preview .frontline-member')].map(card=>card.dataset.unit);
 assert.deepEqual(names(),g.state.members.map(id=>'actor:'+id));
 click('front-formation:actor:nio');click('front-formation:order:up');assert.equal(names()[0],'actor:nio');
 click('front-formation:order:down');click('front-formation:actor:ada');click('front-formation:ada:1');
 assert.equal(root.querySelector('.formation-preview [data-unit="actor:ada"]').dataset.depth,1);assert.equal(g.state.partyFrontlineFormation.ada.depth,1);assert.deepEqual(g.state.partyFormation,grid);v.cancel();assert.equal(v.frontlineFormationOpen,false);
 g.startBattle('wild_pair_1',{win:[],lose:[],escape:[]},{battleMode:'frontline'});v.tab='location';v.render(projectGame(g));assert.equal(root.querySelectorAll('.battle-grid-cell').length,0);assert.equal(root.querySelectorAll('.frontline-stage').length,1);const before=g.save();
 click('skill:guard');
 const key='front:choice:actor:'+projectGame(g).battle.actorId;
 assert.equal(root.querySelector('[data-focus="front:confirm"]'),null);
 v.cancel();
 assert.equal(g.save(),before);
 click('skill:guard');
 const target=[...root.querySelectorAll('[data-focus]')].find(el=>el.dataset.focus===key);
 click(key);
 const after=g.save();
 assert.notEqual(after,before);
 target.click();
 assert.equal(g.save(),after);

 const recipient=projectGame(g).battle.actorId;
 g.state.inventory.potion=2;
 g.state.actors[recipient].hp-=5;
 v.render(projectGame(g));
 click('battle-menu:items');click('battle-item:potion');
 click('battle:back');assert.equal(g.state.inventory.potion,2);
 click('battle-item:potion');click('front:choice:actor:'+recipient);
 assert.equal(g.state.inventory.potion,1);
 v.destroy?.();
 }finally{dom.restore();}
});
test('silhouette layout overlaps actual cropped bounds and preserves scale/aspect at desktop and phone widths',()=>{
 const entries=Array.from({length:5},(_,i)=>({id:'e'+i,depth:0,lane:i,bounds:{width:400,height:300}}));
 for(const width of [1200,390,320]){const layout=layoutFrontlineSprites(entries,width,400);for(let i=0;i<5;i++){const a=layout[i];assert.ok(a.left>=0&&a.left+a.width<=width);assert.ok(Math.abs(a.width/a.height-4/3)<1e-9);if(i){const b=layout[i-1],overlap=b.left+b.width-a.left;assert.ok(Math.abs(overlap/a.width-.33)<1e-9);}}}
 const ranks=layoutFrontlineSprites([0,1,2].map(depth=>({id:'e'+depth,depth,lane:2,bounds:{width:200,height:300}})),1200,400);assert.equal(ranks[1].height/ranks[0].height,.85);assert.ok(Math.abs(ranks[2].height/ranks[0].height-.7)<1e-9);assert.ok(ranks[0].z>ranks[1].z&&ranks[1].z>ranks[2].z);
});

for(const View of [GameView,SceneView])test(`${View.name}: party cards show both ranks and movement and revival match their positions`,async()=>{
 const {testerPreset,createTesterEngine}=await import('../src/application/battle-tester-model.js');
 const dom=installDOM();try{
  const g=createTesterEngine(data,testerPreset(data,'revive_expand'),{manualTurns:false}),root=document.createElement('div');document.body.append(root);
  const v=new View(root,intent=>{const ok=g.dispatch(intent);v.render(projectGame(g));return ok;},{status(){},soundEnabled:()=>false,effectsMode:()=> 'off',menu(){},help(){}});v.tab='location';v.render(projectGame(g));
  const el=key=>[...root.querySelectorAll('[data-focus]')].find(e=>e.dataset.focus===key),click=key=>{assert.ok(el(key),key);assert.ok(!el(key).disabled,key);el(key).click();};
  const cards=[...root.querySelectorAll('.frontline-member')];assert.equal(cards.length,6);assert.match(cards[5].textContent,/後衛.*HP.*MP.*戦闘不能/);
  const ids=g.state.members,reviveGroup=v.model.battle.commandGroups.find(group=>group.skills.includes('lab_revive')).id;click('battle-menu:'+reviveGroup);click('skill:lab_revive');assert.equal(el('front:choice:actor:'+ids[5]).disabled,false);const before=g.save();click('front:choice:actor:'+ids[1]);assert.notEqual(g.save(),before);assert.equal(g.state.battle.frontline.rows,2);
  click('battle:move');
  const current=el('front:choice:depth:0');assert.equal(current.disabled,true);
  const beforeMove=g.save();current.click();assert.equal(g.save(),beforeMove);
  assert.equal(el('front:choice:depth:2'),undefined);click('front:choice:depth:1');assert.equal(g.state.battle.frontline.rows,2);assert.equal(projectGame(g).battle.frontline.units.find(u=>u.id==='actor:'+ids[5]).state,'down');
  assert.equal(root.querySelectorAll('.frontline-member').length,6);v.destroy?.();
 }finally{dom.restore();}
});
for(const View of [GameView,SceneView])test(`${View.name}: enemy HP cards follow ranks, retained bodies and explicit removal`,async()=>{
 const {testerPreset,createTesterEngine}=await import('../src/application/battle-tester-model.js');
 const dom=installDOM();try{
  const g=createTesterEngine(data,testerPreset(data,'zombies'),{manualTurns:false}),root=document.createElement('div');document.body.append(root);
  const v=new View(root,intent=>{const ok=g.dispatch(intent);v.render(projectGame(g));return ok;},{status(){},soundEnabled:()=>false,effectsMode:()=> 'off',menu(){},help(){}});v.tab='location';v.render(projectGame(g));
  const click=key=>{const e=[...root.querySelectorAll('[data-focus]')].find(e=>e.dataset.focus===key);assert.ok(e&&!e.disabled,key);e.click();};
  assert.equal(root.querySelectorAll('.frontline-down').length,1);
  assert.equal(root.querySelector('.battle-panel .battle-enemy-vitals'),null);
  const stage=root.querySelector('.frontline-stage');
  assert.equal(stage.querySelectorAll('.battle-vitals-card').length,3);
  for(const e of v.model.battle.enemies){
   const unit='enemy:'+e.id,depth=v.model.battle.frontline.positions[unit].depth;
   const card=stage.querySelector(`.frontline-rank[data-depth="${depth}"] .battle-vitals-card[data-unit="${unit}"]`);
   assert.ok(card,unit+' in rank '+depth);
   assert.ok(card.textContent.includes(e.name));
   const hp=card.querySelector(`[data-battle-vitals="${unit}"][data-vitals-kind="text"]`);
   assert.equal(hp.textContent,`HP ${e.hp}/${e.maxHp}`);
   assert.ok(card.querySelector(`[data-battle-vitals="${unit}"][data-vitals-kind="meter"]`));
  }
  const removeGroup=v.model.battle.commandGroups.find(group=>group.skills.includes('lab_remove')).id;
  click('battle-menu:'+removeGroup);click('skill:lab_remove');click('front:choice:enemy:enemy_0');
  assert.equal(root.querySelectorAll('.frontline-down').length,0);
  assert.equal(root.querySelector('.battle-vitals-card[data-unit="enemy:enemy_0"]'),null);
  assert.equal(root.querySelectorAll('.frontline-stage .battle-vitals-card').length,2);
  v.destroy?.();
 }finally{dom.restore();}
});
