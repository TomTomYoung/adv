import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,fight,drain} from './helpers.mjs';
import {projectGame} from '../src/application/projection.js';
import {q077Engine,q077Routes,loadQ077,chooseQ077,departQ077,arriveQ077,q077AcceptedEngine} from '../tools/stigmata-wiring-art-fixtures.mjs';
import {go} from './machine-helpers.mjs';

function enter(){
  const g=newGame(1789);g.random=()=>.999999;
  assert.ok(g.dispatch({type:'travel',dungeon:'region_8'}));return g;
}
function at(g,id){
  const s=g.data.dungeons.region_8.systems.power;
  const d=[...s.controls,...s.devices].find(p=>p.id===id);
  g.teleport(d.map,d.x,d.y,'east');
}
function act(g,action,target){
  at(g,target);assert.ok(g.dispatch({type:'dungeon.action',system:'power',action,target}),g.state.notice);
}
const inspect=g=>projectGame(g).dungeon?.machine;
function check(g,kind,mode){
  const raw=g.save(),m=inspect(g);
  assert.equal(m?.kind,kind);assert.equal(m?.mode,mode);
  assert.equal(g.save(),raw);g.load(raw);assert.deepEqual(inspect(g),m);assert.equal(g.save(),raw);
  return m;
}

test('only the occupied machinery tile is shown, on both floors and in both editions',()=>{
  for(const g of [enter(),q077Engine()]){
    if(g.state.stories.q077)chooseQ077(g,'scrape');
    const s=g.data.dungeons.region_8.systems.power;
    for(const d of [...s.controls,...s.devices]){
      at(g,d.id);const m=check(g,d.kind??'switchboard','idle');
      assert.equal(m.name,d.name);assert.equal(m.live,false);
    }
    g.teleport('region_8_f1',1,1,'south');assert.equal(inspect(g),undefined);
  }
});

test('a disconnected elevator stays disconnected when its circuit is energized, reconnects with a part and turns off again',()=>{
  const g=enter();
  act(g,'disconnect','elevator_1');check(g,'elevator','detached');
  act(g,'toggle','circuit_1_1');check(g,'switchboard','running');
  const card=projectGame(g).dungeon.systems.find(s=>s.id==='power').cards[0];
  assert.match(card.text,/配線切断/);assert.match(card.text,/使用動力 1\/3/);
  at(g,'elevator_1');assert.equal(check(g,'elevator','detached').live,false);
  act(g,'reconnect','elevator_1');assert.equal(check(g,'elevator','running').live,true);
  act(g,'toggle','circuit_1_1');at(g,'elevator_1');check(g,'elevator','idle');
});

test('repairs share three charges across floors and an exhausted station still draws power',()=>{
  const g=enter();act(g,'toggle','circuit_1_1');
  at(g,'repair_1');assert.equal(check(g,'repair','running').remaining,3);
  act(g,'repair','repair_1');act(g,'toggle','circuit_1_1');
  act(g,'toggle','circuit_2_1');at(g,'repair_2');
  for(let n=2;n>0;n--){assert.equal(check(g,'repair','running').remaining,n);act(g,'repair','repair_2');}
  const m=check(g,'repair','spent');assert.equal(m.remaining,0);assert.ok(m.live);
  assert.equal(g.dispatch({type:'dungeon.action',system:'power',action:'repair',target:'repair_2'}),false);
  act(g,'toggle','circuit_2_1');at(g,'repair_2');assert.equal(check(g,'repair','idle').remaining,0);
});

test('the guardian disappears in battle, stays defeated afterwards and does not close the powered door',()=>{
  const g=enter();act(g,'toggle','circuit_1_0');
  assert.ok(g.state.battle);assert.equal(inspect(g),undefined);
  g.award(0,100000);fight(g);drain(g);at(g,'guardian_1');
  assert.equal(check(g,'guardian','defeated').live,true);
  at(g,'door_1');assert.equal(check(g,'door','running').label,'開放中');
  act(g,'disconnect','guardian_1');
  assert.equal(check(g,'guardian','detached').defeated,true);
  act(g,'toggle','circuit_1_0');at(g,'door_1');assert.equal(check(g,'door','idle').label,'閉鎖中');
});

test('q077 restores a live insulated line only after confirmation, including migrated saves',()=>{
  for(const legacy of [false,true]){
    const g=loadQ077(q077Engine({legacy}).save());
    check(g,'wiring','fault');chooseQ077(g,'cutpower');check(g,'wiring','outage');
    departQ077(g,'lamps');assert.equal(inspect(g),undefined);
    arriveQ077(g);assert.equal(inspect(g),undefined);
    chooseQ077(g,'return');const m=check(g,'wiring','outage');
    assert.equal(m.live,false);assert.match(m.label,/修理待ち/);
    chooseQ077(g,'finish');assert.equal(check(g,'wiring','fixed').live,true);
    g.teleport('region_8_f1',8,13,'north');assert.equal(inspect(g),undefined);
  }
});

test('q077 leaves the fault behind the fence or exposed after scraping and never decorates the old accepted route',()=>{
  for(const route of q077Routes.slice(1)){
    const g=q077Engine();
    for(const c of route.path){chooseQ077(g,c);if(g.state.stories.q077.scene==='detoured')assert.equal(inspect(g),undefined);}
    go(g,g.data.quests.q077.story.worldPlaces.entry);
    assert.equal(check(g,'wiring',route.outcome==='contract'?'scraped':'fenced').live,true);
  }
  const old=loadQ077(q077AcceptedEngine().save());assert.equal(inspect(old),undefined);
});
