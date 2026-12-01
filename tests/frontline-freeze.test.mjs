import test from 'node:test';
import assert from 'node:assert/strict';
import {data as productionData,drain,frontlineTestData} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {battleModes} from '../src/core/battle-modes.js';
import {battleAlive,removeFrontline} from '../src/core/frontline-lifecycle.js';
import {projectGame} from '../src/application/projection.js';
import {validateSave} from '../src/core/save.js';
import {recordDefeated} from '../src/core/records.js';
import {createSkeletonTrial,createTesterEngine,testerPreset} from '../src/application/battle-tester-model.js';

const data={...productionData,game:{...productionData.game,battle:{...productionData.game.battle,gridEnabled:false,frontlineEnabled:false}}};
const done={win:[],lose:[],escape:[]};
function game(content,encounter={},rules={}){
  const d={...content,game:{...content.game,battle:{...content.game.battle,...rules}},encounters:{
    ...content.encounters,wild_pair_1:{...content.encounters.wild_pair_1,...encounter}}};
  const g=new GameEngine(d,31);
  drain(g);
  return g;
}
function start(g,mode){
  g.startBattle('wild_pair_1',done,{battleMode:mode,naturalPreemptive:false,manualTurns:true});
  return g.state.battle;
}
test('公開版は全入口で従来式。二つの位置戦闘は独立に復帰する',()=>{
  assert.deepEqual(battleModes(data),['classic']);
  for(const [rules,enc,pref,event] of [
    [{defaultMode:'frontline'},{},'auto',undefined],[{}, {},'frontline',undefined],
    [{},{battleMode:'frontline'},'classic',undefined],[{},{battleMode:'classic'},'auto','frontline']
  ]){
    const g=game(data,enc,rules);
    assert.equal(g.dispatch({type:'battle.mode.set',mode:'frontline'}),false);
    assert.equal(g.dispatch({type:'party.frontline.set',actor:'ada',depth:1,lane:0}),false);
    assert.equal(projectGame(g).frontlineFormation,null);
    g.state.battleModePreference=pref;
    assert.equal(start(g,event).mode,'classic');
  }
  const g=game(frontlineTestData);
  assert.deepEqual(battleModes(g.data),['classic','frontline']);
  assert.ok(projectGame(g).frontlineFormation);
  assert.equal(start(g,'frontline').mode,'frontline');
  const grid=game(data,{}, {gridEnabled:true});
  assert.deepEqual(battleModes(grid.data),['classic','grid']);
  assert.equal(start(grid,'grid').mode,'grid');
});
test('テスターは従来式で開き、旧前中後衛ケースは再有効化するとそのまま使える',()=>{
  assert.equal(createTesterEngine(data,testerPreset(data)).state.battle.mode,'classic');
  assert.equal(createSkeletonTrial(data).state.battle.mode,'classic');
  const archived=testerPreset(frontlineTestData);
  assert.throws(()=>createTesterEngine(data,archived),/凍結中/);
  assert.throws(()=>createSkeletonTrial(data,'frontline'),/凍結中/);
  assert.equal(createTesterEngine(frontlineTestData,archived).state.battle.mode,'frontline');
});
test('旧前中後衛は現在の手番・罠・処刑印・離脱者のHPと撃破数を保って再開する',()=>{
  const encounter={enemies:['skeleton_25_headsman','skeleton_5_blades']};
  const original=game(frontlineTestData,encounter), b=start(original,'frontline');
  const actor=projectGame(original).battle.actorId??original.state.members[0];
  const departed=original.state.members.find(id=>id!==actor);
  const mark=b.frontline.positions['actor:'+actor];
  b.enemies[0].tactics={...b.enemies[0].tactics,mark:{actor,place:mark.lane+','+mark.depth}};
  b.traps=[{owner:'actor:'+actor,target:'actor:'+actor,skill:'trap_barb',needles:[2,1]}];
  removeFrontline(original,original.state.actors[departed]);
  removeFrontline(original,b.enemies[1]);
  recordDefeated(original);
  const raw=original.save(), frozen=game(data,encounter);
  frozen.load(raw);
  const s=frozen.state,classic=s.battle;
  assert.equal(classic.mode,'classic');
  assert.equal(classic.frontline,undefined);
  assert.deepEqual(classic.turnQueue,b.turnQueue);
  assert.equal(classic.turnIndex,b.turnIndex);
  assert.deepEqual(classic.traps,b.traps);
  assert.deepEqual(s.actors,original.state.actors);
  assert.deepEqual(s.records,original.state.records);
  assert.equal(s.rng,original.state.rng);
  assert.equal(classic.enemies[0].tactics.mark.place,String(mark.depth));
  assert.equal(classic.familyField.depths['actor:'+actor],mark.depth);
  assert.equal(battleAlive(s,s.actors[departed]),false);
  assert.equal(battleAlive(s,classic.enemies[1]),false);
  assert.equal(classic.enemies[1].hp,b.enemies[1].hp);
  assert.equal(projectGame(frozen).party.find(a=>a.id===departed).state,'removed');
  const saved=frozen.save();
  assert.deepEqual(validateSave(JSON.parse(saved),frozen.data),[]);
  frozen.load(saved);assert.equal(frozen.save(),saved);
  const invalid=JSON.parse(raw);delete invalid.state.battle.frontline.positions['actor:'+actor];
  assert.throws(()=>frozen.load(JSON.stringify(invalid)));
  assert.equal(frozen.save(),saved);
  const active=projectGame(frozen).battle.actorId;
  assert.ok(frozen.dispatch(active?{type:'battle',action:'skill',skill:'guard',target:active}:{type:'battle.step'}));
  frozen.load(frozen.save());
  const enabled=game(frontlineTestData,encounter);
  enabled.load(raw);assert.equal(enabled.save(),raw);
  enabled.load(saved);assert.equal(enabled.state.battle.mode,'classic');
});
test('参加済みの増援を重ねず、次の増援を従来式で迎える',()=>{
  const encounter={enemies:['skeleton_5_blades'],reinforcements:[
    {id:'first',enemy:'skeleton_5_buckler',round:2},{id:'second',enemy:'skeleton_5_ribbow',round:3}
  ]};
  function advanceTo(g,round){
    for(let n=0;g.state.battle.round<round&&n<60;n++){
      const actor=projectGame(g).battle.actorId;
      assert.ok(g.dispatch(actor?{type:'battle',action:'skill',skill:'guard',target:actor}:{type:'battle.step'}));
    }
    assert.equal(g.state.battle.round,round);
  }
  const original=game(frontlineTestData,encounter);start(original,'frontline');
  advanceTo(original,2);
  const frozen=game(data,encounter);frozen.load(original.save());
  assert.deepEqual(frozen.state.battle.reinforcements,original.state.battle.reinforcements);
  assert.equal(frozen.state.battle.enemies.length,2);
  advanceTo(frozen,3);
  assert.equal(frozen.state.battle.enemies.length,3);
  assert.equal(frozen.state.battle.reinforcements.length,2);
  assert.deepEqual(validateSave(JSON.parse(frozen.save()),frozen.data),[]);
});
