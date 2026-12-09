import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,data,gridTestData,frontlineTestData,classicTestData,drain} from './helpers.mjs';
import {partyLamps,publishLamps,waterOnLamps,burnLamps,lowLamps,refillLamps} from '../src/core/personal-lights.js';
import {instinctCast} from '../src/core/battle.js';
import {updateBattleLight,enemyLampAction} from '../src/core/battle-light.js';
import {fireContext} from '../src/core/systems/fire-network.js';
import {projectGame} from '../src/application/projection.js';
import {validateSave} from '../src/core/save.js';

const resume=g=>{const save=g.save();assert.deepEqual(validateSave(JSON.parse(save),g.data),[]);g.load(save);};
function giveLamp(g,actor,item='hand_lantern'){
  g.give(item,1);assert.ok(g.dispatch({type:'inventory.transfer',item,from:'shared',to:actor}));
  return partyLamps(g.state).filter(l=>l.owner===actor).at(-1);
}
function field(g,map='kagaribi_f2'){
  g.teleport(map,1,1);drain(g);
  const ctx=fireContext(g.data,g.state);
  if(ctx)for(const f of Object.values(ctx.persistent.fixtures))Object.assign(f,{lit:false,fuel:0,effect:null});
}
const controls={win:[],lose:[],escape:[]};
function battle(g){
  const id=Object.keys(g.data.encounters).find(id=>g.data.encounters[id].enemies.length===1&&!g.data.encounters[id].progression&&g.data.enemies[g.data.encounters[id].enemies[0]].stats.mp>0&&id!=='kuragari_hunt');
  g.startBattle(id,controls,{manualTurns:true});return g.state.battle;
}
test('Ada owns the only initial torch. Bought or transferred lamps keep separate fuel and stay with their owners',()=>{
  const g=newGame();assert.deepEqual(g.state.personalLights.map(l=>[l.owner,l.item]),[['ada','hand_torch']]);
  const second=giveLamp(g,'nio');field(g);const a=partyLamps(g.state)[0];a.fuel=10;second.fuel=21;
  assert.ok(g.dispatch({type:'lamp',actor:'ada',method:'flint',lamp:second.id}));assert.equal(g.state.inventory.flint,1);
  burnLamps(g);assert.deepEqual([a.fuel,second.fuel,lowLamps(g.state)],[9,20,false]);
  second.fuel=10;burnLamps(g);assert.ok(lowLamps(g.state));assert.equal(projectGame(g).dungeon.lowFuel,true);
  g.state.members.reverse();resume(g);assert.equal(g.state.personalLights.find(l=>l.id===1).owner,'ada');
  refillLamps(g.data,g.state);assert.ok(partyLamps(g.state).every(l=>l.fuel===90));
});
test('an extinguished lamp retains fuel; wet holder and wet operator are rejected until dry',()=>{
  const g=newGame();field(g);const l=partyLamps(g.state)[0];
  g.random=()=>.30;waterOnLamps(g,'ada');assert.ok(l.lit);
  g.random=()=>.299;waterOnLamps(g,'ada');assert.ok(!l.lit);assert.equal(l.fuel,90);
  const intent={type:'item',item:'flint',source:'shared',actor:'nio',lamp:l.id};
  for(const id of ['ada','nio']){g.state.actors[id].statuses.push('wet');assert.equal(g.dispatch(intent),false);g.state.actors[id].statuses=[];}
  assert.ok(g.dispatch(intent));assert.equal(g.state.inventory.flint,1);
  g.state.actors.nio.job='scout';assert.ok(g.dispatch({type:'lamp',actor:'nio',method:'guard',lamp:l.id}));
  waterOnLamps(g,'ada');assert.ok(l.lit);waterOnLamps(g,'ada');assert.equal(l.lit,false);
  assert.ok(g.dispatch({type:'lamp',actor:'nio',method:'kindle',lamp:l.id}));assert.equal(l.fuel,90);
});
for(const [mode,content] of [['classic',classicTestData],['grid',gridTestData],['frontline',frontlineTestData]])test(`${mode}: losing the last flame heals and doubles ordinary foes once, admits a kuragari, and relighting clamps HP/MP`,()=>{
  const g=newGame(42,content);g.state.battleModePreference=mode;field(g);const b=battle(g),e=b.enemies[0],base={...e.stats};e.hp=1;e.mp=0;
  const l=partyLamps(g.state)[0];l.lit=false;publishLamps(g.data,g.state);updateBattleLight(g);
  assert.equal(b.mode,mode);assert.deepEqual(e.stats,Object.fromEntries(Object.entries(base).map(([k,v])=>[k,v*2])));
  assert.equal(e.hp,e.stats.hp);assert.equal(e.mp,e.stats.mp);
  const shade=b.enemies.find(u=>u.id==='kuragari');assert.ok(shade);assert.deepEqual(shade.stats,data.enemies.kuragari.stats);
  e.hp=1;updateBattleLight(g);assert.equal(e.hp,1);assert.equal(b.enemies.filter(u=>u.id==='kuragari').length,1);
  resume(g);const live=g.state.battle,actor=projectGame(g).battle.actorId;assert.ok(actor);
  const flint=projectGame(g).battle.items.find(i=>i.id==='flint');assert.equal(flint.lamps[0].id,l.id);
  assert.ok(g.dispatch({type:'battle',action:'item',item:'flint',lamp:l.id}));
  assert.deepEqual(live.enemies[0].stats,base);assert.equal(live.enemies[0].hp,1);assert.equal(live.enemies[0].mp,base.mp);assert.equal(g.state.inventory.flint,1);assert.equal(partyLamps(g.state)[0].fuel,90);resume(g);
});
test('field fire prevents doubling; oil theft and magical darkness use the same light transition',()=>{
  const g=newGame();g.teleport('kagaribi_f1',1,1);const l=partyLamps(g.state)[0];l.lit=false;l.fuel=9;publishLamps(g.data,g.state);
  const b=battle(g);assert.ok(!b.unlit);b.round=2;
  assert.ok(enemyLampAction(g,{id:'slime_5_oil',name:'油玉'}));assert.equal(l.fuel,0);assert.ok(!b.unlit);
  b.round=3;assert.ok(enemyLampAction(g,{id:'slime_25_pot',name:'闇鍋'}));assert.equal(b.unlit,true);assert.equal(projectGame(g).dungeon.lighting.current,0);
});
test('old saved fuel belongs to Ada even when Nio is first',()=>{
  const g=newGame();const save=JSON.parse(g.save());delete save.state.personalLights;delete save.state.inventory.hand_torch;delete save.state.inventory.flint;
  save.state.members.reverse();save.state.light=17;g.load(JSON.stringify(save));assert.deepEqual(partyLamps(g.state).map(l=>[l.owner,l.fuel]),[['ada',17]]);
});

test('water hits extinguish the targeted lamp in an ordinary dungeon and entering another dark fight doubles its enemies',()=>{
  const g=newGame();field(g,'region_10_f2');const first=battle(g),enemy=first.enemies[0],base={...enemy.stats};
  const lamp=partyLamps(g.state)[0];g.random=()=>0;
  instinctCast(g,enemy,g.state.actors.ada,'water_tail','水の尾');
  assert.equal(lamp.lit,false);assert.equal(lamp.fuel,lamp.capacity);
  assert.ok(first.unlit);assert.equal(enemy.stats.hp,base.hp*2);assert.ok(!first.enemies.some(u=>u.id==='kuragari'));
  g.finishBattle('escape');drain(g);
  const next=battle(g);assert.ok(next.unlit);assert.equal(next.enemies[0].hp,base.hp*2);
  assert.ok(!next.enemies.some(u=>u.id==='kuragari'));
});
