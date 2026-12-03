import test from 'node:test';
import assert from 'node:assert/strict';
import {data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {applySkill,enemyStats,endBattle,stepBattle} from '../src/core/battle.js';
import {groundPieceLabels,monsterEquipmentLabels} from '../src/core/monster-equipment.js';
import {floorEncounterGroups} from '../src/core/encounter-groups.js';
import {reviveBones} from '../src/core/feigned-death.js';
import {projectGame} from '../src/application/projection.js';
import {GameView} from '../src/view/view.js';
import {installDOM} from './view-dom.mjs';
import {unitKey} from '../src/core/buffs.js';

function game(mode,ids,weapon) {
  const d={...data,encounters:{...data.encounters,armory_trial:{enemies:ids,escape:true,text:'装備戦'}}};
  const g=new GameEngine(d,495);drain(g);
  if (weapon) {
    g.give(weapon,1);
    assert.ok(g.dispatch({type:'equip',actor:'ada',item:weapon}));
    const copy=g.state.gear.equipped.ada.weapon;
    Object.assign(g.state.gear.items[copy],{salt:2,wax:true});
  }
  g.startBattle('armory_trial',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true,naturalPreemptive:false});
  g.random=()=>.5;
  return g;
}
function enemyTurn(g,index) {
  const b=g.state.battle;
  b.acted=[];b.turnQueue=[unitKey(b.enemies[index]),unitKey(g.state.actors.ada)];b.turnIndex=0;
  assert.ok(stepBattle(g));
}
function hit(g,enemy,element,id='attack',amount=2) {
  const skill={...data.skills[id],effects:[{type:'damage',element,amount}]};
  return applySkill(g,g.state.actors.ada,enemy,skill,id,false,null,false);
}
function reload(g) {
  const prior=g.save();
  g.load(prior);
  assert.equal(g.save(),prior);
  return g.state.battle.enemies;
}
for (const mode of ['classic','frontline']) {
  test(mode+' 鉄の大剣は水で錆び、炎で落ち、その巡は拾えない',()=>{
    const g=game(mode,['kagaribi_ash_guard','scabbard_hermit','stone_beetle']);
    let [guard,crab,bug]=g.state.battle.enemies;
    assert.equal(bug.monsterKit,undefined);
    const weak=Math.floor(guard.stats.str/2);
    assert.equal(enemyStats(g,guard).str,weak+16);
    hit(g,guard,'water');assert.equal(enemyStats(g,guard).str,weak+8);
    hit(g,guard,'fire');assert.equal(enemyStats(g,guard).str,weak);
    assert.match(groundPieceLabels(g)[0],/赤熱/);
    enemyTurn(g,1);assert.equal(crab.guard,true);
    [guard,crab]=reload(g);g.state.battle.round++;
    enemyTurn(g,1);assert.equal(guard.monsterKit.piece.at,crab.instance);
    assert.equal(enemyStats(g,crab).str,crab.stats.str+8);
    assert.deepEqual(groundPieceLabels(g),[]);
    const ada=g.state.actors.ada,hp=ada.hp;enemyTurn(g,1);
    assert.ok(ada.hp<hp);assert.match(g.state.battle.log.join(' '),/抜刀返し/);
    hit(g,crab,'water');assert.equal(guard.monsterKit.piece.at,'spent');
    assert.equal(enemyStats(g,crab).str,crab.stats.str);
    reload(g);
  });
  test(mode+' 骨盾は水や炎に強く、打撃で壊れる。仮死・復活で再装備しない',()=>{
    const g=game(mode,['kagaribi_ossuary_remnant','stone_beetle']);
    const [e]=g.state.battle.enemies;
    hit(g,e,'fire','fire');hit(g,e,'water','fire');
    assert.equal(enemyStats(g,e).vit,e.stats.vit+18);
    hit(g,e,'physical','power');assert.equal(enemyStats(g,e).vit,e.stats.vit);
    assert.equal(e.monsterKit.piece.at,'spent');hit(g,e,'physical','attack',1000);
    assert.equal(e.hp,0);const [down]=reload(g);assert.ok(reviveBones(g,down));
    assert.equal(enemyStats(g,down).vit,down.stats.vit);
  });
  test(mode+' ジャックナイフの武器化は共演時だけで、本体の撃破で装備も消える',()=>{
    const solo=game(mode,['jackknife']);enemyTurn(solo,0);assert.equal(solo.state.battle.enemies[0].monsterKit.piece,undefined);
    const g=game(mode,['jackknife','scabbard_hermit']);
    enemyTurn(g,0);assert.deepEqual(groundPieceLabels(g),['燕刃']);
    enemyTurn(g,1);
    const [bird,crab]=reload(g);assert.equal(bird.monsterKit.piece.at,crab.instance);
    assert.ok(monsterEquipmentLabels(g,bird).includes('燕刃に変身中'));
    const hp=g.state.actors.ada.hp;enemyTurn(g,0);assert.equal(g.state.actors.ada.hp,hp);
    hit(g,bird,'physical','attack',1000);
    assert.equal(bird.monsterKit.piece.at,'spent');assert.deepEqual(groundPieceLabels(g),[]);
    assert.deepEqual(monsterEquipmentLabels(g,crab),['空の鞘']);
    const other=game(mode,['jackknife','scabbard_hermit']);
    enemyTurn(other,0);enemyTurn(other,1);
    const [living,holder]=other.state.battle.enemies;
    hit(other,holder,'physical','attack',1000);enemyTurn(other,0);
    assert.equal(living.monsterKit.piece.at,'spent');assert.deepEqual(groundPieceLabels(other),[]);
    assert.ok(living.instinct?.knifeAim);
  });
  test(mode+' 夜盗は対象の装備個体だけを奪い、保存復帰と奪還で複製しない',()=>{
    const g=game(mode,['goblin_15_thief','stone_beetle'],'iron_sword');
    const s=g.state,copy=s.gear.equipped.ada.weapon,before=g.stats('ada').str;
    const count=Object.keys(s.gear.items).length,stock=s.inventory.iron_sword;
    enemyTurn(g,0);
    assert.equal(s.actors.ada.equipment.weapon,undefined);
    assert.ok(g.stats('ada').str<before);assert.equal(s.inventory.iron_sword,stock);
    const [thief]=reload(g);
    assert.equal(thief.monsterKit.piece.copy,copy);
    hit(g,thief,'physical','stun_break');
    assert.equal(g.state.gear.equipped.ada.weapon,copy);
    assert.equal(g.state.actors.ada.equipment.weapon,'iron_sword');
    assert.deepEqual(g.state.gear.items[copy],{item:'iron_sword',salt:2,wax:true});
    enemyTurn(g,0);assert.equal(g.state.gear.equipped.ada.weapon,copy);
    assert.equal(Object.keys(g.state.gear.items).length,count);reload(g);
    const ignored=game(mode,['goblin_15_thief'],'exp_t1_sword');enemyTurn(ignored,0);
    assert.equal(ignored.state.actors.ada.equipment.weapon,'exp_t1_sword');
  });
  test(mode+' 工兵は実在する傷薬を1個だけ使い、探索隊の所持数に触れない',()=>{
    const g=game(mode,['goblin_10_engineer','stone_beetle']);
    let [engineer,patient]=g.state.battle.enemies;
    const stock=g.state.inventory.potion;
    enemyTurn(g,0);assert.equal(engineer.monsterKit.items.potion,1);
    patient.hp=1;enemyTurn(g,0);
    assert.equal(patient.hp,Math.min(46,patient.stats.hp));assert.equal(engineer.monsterKit.items.potion,0);
    [engineer,patient]=reload(g);patient.hp=1;enemyTurn(g,0);
    assert.equal(patient.hp,1);assert.equal(g.state.inventory.potion,stock);
  });
}
test('勝利・逃走・全滅・撃退・中断のすべてで盗品を一度だけ回収する',()=>{
  for (const result of ['win','escape','lose','repel','interrupted']) {
    const g=game('classic',['goblin_15_thief'],'iron_sword');
    const copy=g.state.gear.equipped.ada.weapon;
    enemyTurn(g,0);endBattle(g,result);
    assert.equal(g.state.gear.equipped.ada.weapon,copy,result);
    assert.equal(g.state.actors.ada.equipment.weapon,'iron_sword',result);
  }
});
test('旧戦闘セーブは装備を後付けせず再開し、不正な装備の所在は拒否する',()=>{
  const g=game('classic',['kagaribi_ash_guard','stone_beetle']);
  const saved=JSON.parse(g.save()),guard=saved.state.battle.enemies[0];
  guard.monsterKit.piece.at='enemy_1';
  assert.throws(()=>g.load(JSON.stringify(saved)));
  delete guard.monsterKit;g.load(JSON.stringify(saved));
  const e=g.state.battle.enemies[0];
  assert.equal(e.monsterKit,undefined);assert.equal(enemyStats(g,e).str,e.stats.str);
});
test('千変8階は変身する組、9階は番兵の剣を拾う組が両方式の実抽選に入る',()=>{
  for (const [floor,group] of [[8,'scabbard_blade'],[9,'scabbard_guard']]) {
    const d={...data,enemies:{...data.enemies},encounters:{...data.encounters}};
    const pool=floorEncounterGroups(d,{id:'field',dungeon:'shifting_labyrinth',floor,recommendedLevel:floor});
    for (const list of [pool.encounterPool,pool.frontlineEncounterPool]) assert.ok(list.some(e=>e.encounter.endsWith(group)&&e.weight===4));
  }
});
test('両戦闘方式の行動画面に装備名と落ちた武器を表示する',()=>{
  const dom=installDOM();
  try {
    for (const mode of ['classic','frontline']) {
      const g=game(mode,['kagaribi_ash_guard','scabbard_hermit','goblin_10_engineer']);
      const view=Object.assign(Object.create(GameView.prototype),{scene(){},act(){}});
      const render=()=>{dom.root.replaceChildren();view.battle(dom.root,projectGame(g));return dom.root.querySelector('.battle-log').textContent;};
      assert.match(render(),/赤錆の番兵　番兵大剣（鉄）/);
      assert.match(render(),/ゴブリン工兵　傷薬×1/);
      hit(g,g.state.battle.enemies[0],'fire','fire');
      assert.match(render(),/地面の装備　番兵大剣（赤熱）/);
    }
  } finally {dom.restore();}
});
