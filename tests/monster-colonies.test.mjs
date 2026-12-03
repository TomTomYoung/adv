import test from 'node:test';
import assert from 'node:assert/strict';
import {data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {stepBattle} from '../src/core/battle.js';
import {unitKey} from '../src/core/buffs.js';
import {monsterInCategory} from '../src/application/monster-catalog.js';
import {drumStats} from '../src/core/monster-workshop.js';
import {callMonsterAlly,reinforcementRoster} from '../src/core/battle-reinforcements.js';

function game(mode,ids) {
  const encounters={...data.encounters,colony_trial:{enemies:ids,escape:true,text:'巣の戦闘'}};
  const g=new GameEngine({...data,encounters},495);
  drain(g);
  g.startBattle('colony_trial',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true,naturalPreemptive:false});
  g.random=()=>0.5;
  return g;
}
function turn(g,index) {
  const b=g.state.battle;
  b.acted=[];
  b.turnQueue=[unitKey(b.enemies[index]),unitKey(g.state.actors.ada)];
  b.turnIndex=0;
  assert.ok(stepBattle(g));
}
function reload(g) {
  const saved=g.save();
  g.load(saved);
  assert.equal(g.save(),saved);
  return g.state.battle.enemies;
}

for(const mode of ['classic','frontline']){
  test(mode+' 鍛冶屋が武器を呼び、打ち直した個体だけが奥義を使える',()=>{
    const g=game(mode,['orc_10_smith']);
    turn(g,0);
    assert.equal(reload(g)[1].id,'armament_blood_bokken');
    turn(g,0);
    assert.equal(g.state.battle.enemies[1].forgedBy,'enemy_0');
    turn(g,1);
    assert.equal(g.state.battle.enemies[1].forgeRound,1);
    turn(g,0);
    assert.equal(reload(g).length,2);
  });
  test(mode+' 武具を落とした個体は打ち直した奥義を使えない',()=>{
    const g=game(mode,['orc_10_smith','armed_spiral_bee']);
    turn(g,0);
    const bee=g.state.battle.enemies[1];
    assert.equal(bee.forgedBy,'enemy_0');
    bee.monsterKit.piece.at='floor';
    turn(g,1);
    assert.equal(bee.forgeRound,undefined);
  });
  test(mode+' 骨太鼓は全員の6能力を3段まで上げ、鍛冶と治療を止める',()=>{
    const g=game(mode,['orc_5_drummer','orc_10_smith','slime_5_honey']);
    const base={...g.state.battle.enemies[2].stats};
    for(let index=0;index<4;index++) turn(g,0);
    const units=reload(g), honey=units[2];
    assert.deepEqual(honey.stats,drumStats(base,3));
    assert.equal(honey.hp,base.hp);
    assert.equal(honey.drumStacks,3);
    assert.equal(units[0].drumStacks,undefined);
    turn(g,1);turn(g,2);
    assert.equal(g.state.battle.enemies.length,3);
    assert.equal(g.state.battle.reinforcements?.length??0,0);
  });
  test(mode+' はちみつが蜂を1体だけ呼び、熊が食べて回復する',()=>{
    const g=game(mode,['honey_bear','slime_5_honey']);
    turn(g,1);turn(g,1);
    const [bear,honey,bee]=reload(g);
    assert.equal(bee.id,'nectar_bee');
    assert.equal(g.state.battle.enemies.length,3);
    const low=Math.floor(bear.stats.hp/2)-1;
    bear.hp=low;
    turn(g,0);
    assert.equal(honey.hp,0);
    assert.equal(bear.hp,low+Math.ceil(bear.stats.hp/2));
    reload(g);
  });
  test(mode+' 蜂の女王が呼んだ返し針蜂も最初の一刺しで針を失う',()=>{
    const g=game(mode,['queen_bee']);
    turn(g,0);
    const bee=g.state.battle.enemies[1];
    assert.equal(bee.id,'barb_bee');
    turn(g,1);
    assert.equal(bee.barbSpent,true);
    assert.ok(g.state.members.some(id=>g.state.actors[id].statuses.includes('bleeding')));
    reload(g);
  });
  test(mode+' 蜜運び蜂が負傷者を選び、回収蟻は隊員の罠を外す',()=>{
    const g=game(mode,['nectar_bee','salvage_ant','door_ant']);
    const b=g.state.battle,patient=b.enemies[2];
    patient.hp=1;
    turn(g,0);
    assert.ok(patient.hp>1);
    b.traps=[{owner:'actor:nio',target:'actor:nio',skill:'trap_dummy',remaining:2}];
    turn(g,1);
    assert.equal(b.traps[0].remaining,1);
  });
  test(mode+' 女王の増援は満員なら待ち、不正な呼び主を復元しない',()=>{
    const ids=['queen_bee','stitch_bee','door_ant','honey_bear','soldier_ant'];
    const g=game(mode,ids);
    assert.equal(callMonsterAlly(g,g.state.battle.enemies[0]),false);
    assert.equal(reinforcementRoster({enemies:ids},[{kind:'ally_call',caller:'enemy_4',round:1}],1,data.enemies),null);
  });
}
test('蟻と蜂を各10種追加し、螺旋蜂は蜂と武器＋生き物の両ページに載る',()=>{
  const enemies=Object.values(data.enemies);
  for(const category of ['ant','bee']){
    const colony=enemies.filter(e=>e.ecology===category);
    assert.equal(colony.length,10);
    assert.equal(new Set(colony.map(e=>data.assets.images[e.sprite])).size,10);
    for(const e of colony)assert.ok(monsterInCategory(e,category));
  }
  for(const category of ['bee','weapon-creature'])assert.ok(monsterInCategory(data.enemies.armed_spiral_bee,category));
  assert.ok(monsterInCategory(data.enemies.jackknife,'weapon'));
  assert.ok(!monsterInCategory(data.enemies.armed_spiral_bee,'weapon'));
});

