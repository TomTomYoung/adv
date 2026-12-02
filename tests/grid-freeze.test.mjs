import test from 'node:test';
import assert from 'node:assert/strict';
import {data,gridTestData,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {validateSave} from '../src/core/save.js';
import {battleModes} from '../src/core/battle-modes.js';
import {projectGame} from '../src/application/projection.js';
import {testerPreset,createTesterEngine,createSkeletonTrial} from '../src/application/battle-tester-model.js';

const done={win:[],lose:[],escape:[]};
function game(rules,encounter={}){
  const d={...data,game:{...data.game,battle:rules},encounters:{...data.encounters,
    wild_pair_1:{...data.encounters.wild_pair_1,...encounter}}};
  const g=new GameEngine(d,31);drain(g);return g;
}
function start(g,options={}){
  g.startBattle('wild_pair_1',done,{naturalPreemptive:false,manualTurns:true,...options});
  return g.state.battle;
}

test('凍結中は作品・希望・遭遇・イベントのGrid指定でClassicに入り、Frontlineの指定は有効',()=>{
  const rules={...data.game.battle,gridEnabled:false,frontlineEnabled:true};
  const g=game(rules);
  assert.deepEqual(battleModes(g.data),['classic','frontline']);
  assert.equal(g.dispatch({type:'battle.mode.set',mode:'grid'}),false);
  assert.equal(g.dispatch({type:'party.formation.set',actor:'ada',x:0,y:1}),false);
  assert.equal(projectGame(g).formation,null);
  assert.ok(projectGame(g).frontlineFormation);
  for(const [defaultMode,pref,encounter,explicit,expected] of [
    ['grid','auto',undefined,undefined,'classic'],['frontline','grid',undefined,undefined,'classic'],
    ['frontline','frontline','grid',undefined,'frontline'],['classic','frontline','frontline','grid','classic'],
    ['grid','grid','grid','frontline','frontline'],['classic','frontline',undefined,undefined,'frontline']
  ]){
    const next=game({...rules,defaultMode},{battleMode:encounter});
    next.state.battleModePreference=pref;const b=start(next,{battleMode:explicit});
    assert.equal(b.mode,expected);assert.equal(b.grid,undefined);
  }
});

test('旧Grid戦闘は元の形式を検証してから同じ手番・罠・乱数のClassicで再開し、再読込で二重に変換しない',()=>{
  const encounter={enemies:['skeleton_25_headsman']};
  const original=game(gridTestData.game.battle,encounter);
  original.state.battleModePreference='grid';const b=start(original);
  const actor=original.state.members[0],key='actor:'+actor,mark=b.grid.positions[key];
  b.enemies[0].tactics={...b.enemies[0].tactics,mark:{actor,place:mark.x+','+mark.y}};
  b.traps=[{owner:key,target:key,skill:'trap_barb',needles:[2,1]}];
  const source=original.save(),frozen=game({...data.game.battle,gridEnabled:false},encounter);
  frozen.load(source);
  const s=frozen.state,continued=s.battle;
  assert.equal(continued.mode,'classic');assert.equal(continued.grid,undefined);
  assert.deepEqual(continued.turnQueue,b.turnQueue);assert.equal(continued.turnIndex,b.turnIndex);
  assert.deepEqual(continued.traps,b.traps);assert.deepEqual(s.actors,original.state.actors);
  assert.deepEqual(s.partyFormation,original.state.partyFormation);assert.equal(s.rng,original.state.rng);
  assert.equal(continued.familyField.depths[key],mark.y-3);
  assert.equal(continued.enemies[0].tactics.mark.place,String(mark.y-3));
  assert.equal(projectGame(frozen).battleModePreference,'classic');
  const saved=frozen.save();assert.deepEqual(validateSave(JSON.parse(saved),frozen.data),[]);
  frozen.load(saved);assert.equal(frozen.save(),saved);
  const corrupt=JSON.parse(source);delete corrupt.state.battle.grid.positions[key];
  assert.throws(()=>frozen.load(JSON.stringify(corrupt)));assert.equal(frozen.save(),saved);
  const enabled=game(gridTestData.game.battle,encounter);enabled.load(source);assert.equal(enabled.save(),source);
});

test('テスターのGridケースは凍結中は拒否し、設定を戻すと同じ入力が動く',()=>{
  const c=testerPreset(data);c.mode='grid';
  const disabled={...data,game:{...data.game,battle:{...data.game.battle,gridEnabled:false}}};
  assert.throws(()=>createTesterEngine(disabled,c),/Grid戦闘は凍結中/);
  assert.throws(()=>createSkeletonTrial(disabled,'grid'),/Grid戦闘は凍結中/);
  assert.equal(createTesterEngine(gridTestData,c).state.battle.mode,'grid');
  assert.equal(createSkeletonTrial(gridTestData,'grid').state.battle.mode,'grid');
});
