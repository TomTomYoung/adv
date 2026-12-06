import test from 'node:test';
import assert from 'node:assert/strict';
import {data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {applySkill,battleAction,instinctCast} from '../src/core/battle.js';
import {bestiaryTurn,bestiaryLabels} from '../src/core/bestiary-combat.js';
import {applyGuard,applyStun} from '../src/core/battle-turns.js';
import {applyStatus} from '../src/core/status-effects.js';
import {unitKey} from '../src/core/buffs.js';

function game(mode,...ids){
  const d={...data,encounters:{...data.encounters,counterplay_trial:{enemies:ids,escape:true,text:'習性の試験'}}};
  const g=new GameEngine(d,614);drain(g);
  if(ids.includes('guard_7')){g.give('iron_sword',1);assert.ok(g.dispatch({type:'equip',actor:'ada',item:'iron_sword'}));}
  g.startBattle('counterplay_trial',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true,naturalPreemptive:false});
  g.random=()=>.4;return g;
}
const turn=(g,e)=>bestiaryTurn(g,e,(...args)=>instinctCast(g,...args));
const actors=g=>g.state.members.map(id=>g.state.actors[id]);
function hit(g,source,target,id='attack',element='physical',amount=2){
  return applySkill(g,source,target,{...g.data.skills[id],effects:[{type:'damage',element,amount}]},id,!!source.instance,null,false);
}
function saved(g){
  const before=g.save();g.load(before);assert.equal(g.save(),before);
}
function use(g,a,id,target){
  const b=g.state.battle;b.turnQueue=[unitKey(a),unitKey(b.enemies[0])];b.turnIndex=0;
  const key=b.mode==='frontline'?unitKey(target):target.instance??target.id;
  assert.ok(battleAction(g,{action:'skill',skill:id,target:key}));
}
function finishRound(g){
  const b=g.state.battle,a=actors(g)[0];b.turnQueue=[unitKey(a)];b.turnIndex=0;
  assert.ok(battleAction(g,{action:'skill',skill:'guard',target:b.mode==='frontline'?unitKey(a):a.id}));
}
for(const mode of ['classic','frontline']){
  test(mode+' 煤玉は打撃で跳ね返り、水で流れ、放置すると弱った隊員に当たる',()=>{
    const g=game(mode,'kagaribi_chimney_rat'),[e]=g.state.battle.enemies,[a,n]=actors(g);
    turn(g,e);hit(g,a,e,'power');assert.ok(e.statuses.includes('blindness'));assert.ok(!e.instinct.sootBall);
    turn(g,e);hit(g,a,e,'fire','water');assert.ok(!e.instinct.sootBall);
    n.hp=4;turn(g,e);g.random=()=>0;turn(g,e);assert.ok(n.hp===0||n.statuses.includes('blindness'));
  });
  test(mode+' 篝火5階で灯蛾が芯に寄り、灯芯は2巡で一度だけ燃え尽きる',()=>{
    const id='kagaribi_wick_moth';
    assert.ok(data.maps.kagaribi_f2.encounterPool.some(x=>x.encounter===id&&x.weight===10));
    const g=game(mode,...data.encounters[id].enemies),[wax,moth]=g.state.battle.enemies,[a]=actors(g);
    hit(g,a,wax,'fire','fire');assert.equal(wax.instinct.burnTurns,2);
    const before=wax.hp;turn(g,moth);assert.ok(wax.hp<before);
    assert.equal(turn(g,wax),true);finishRound(g);assert.equal(wax.instinct.burnTurns,1);saved(g);
    const restored=g.state.battle.enemies[0];finishRound(g);assert.ok(!restored.instinct.burnTurns);
    assert.ok(restored.instinct.wickSpent);
  });
  test(mode+' 混合属性は通った成分に応じて灯芯と煤玉に作用する',()=>{
    const g=game(mode,'kagaribi_chimney_rat','kagaribi_wax_slime'),[rat,wax]=g.state.battle.enemies,[actor]=actors(g);
    const cast=(target,element)=>{
      const parts=[{element:'magic',weight:.4},{element,weight:.6}];
      const skill={...g.data.skills.fire,effects:[{type:'damage',amount:4,powerType:'magic',components:parts}]};
      applySkill(g,actor,target,skill,'fire',false,null,false);
    };
    applyStatus(g.data,g.state,wax,'water_ward');
    const hp=wax.hp;cast(wax,'fire');
    assert.ok(wax.hp<hp);assert.ok(!wax.instinct?.wickSpent);
    cast(wax,'fire');assert.equal(wax.instinct.burnTurns,2);
    turn(g,rat);cast(rat,'ice');assert.ok(rat.instinct.sootBall);
    cast(rat,'water');assert.ok(!rat.instinct.sootBall);
  });
  test(mode+' 書庫の栞はスタンで落ち、予告された返し頁は防御で軽減できる',()=>{
    const g=game(mode,'guard_5','guard_5_elite'),[beast,boss]=g.state.battle.enemies,[a]=actors(g);
    g.random=()=>.9;turn(g,beast);assert.equal(beast.instinct.bookmark.key,unitKey(boss));
    const hp=boss.hp;hit(g,a,boss);assert.ok(boss.hp<hp);turn(g,beast);assert.equal(boss.hp,hp);
    turn(g,beast);applyStun(g,beast,{});assert.ok(!beast.instinct.bookmark);
    hit(g,a,beast,'attack','physical',8);turn(g,boss);const loss=boss.instinct.openPage.damage;
    assert.ok(bestiaryLabels(g,boss).some(x=>x.includes(String(loss))));saved(g);
    const victim=g.state.actors[a.id];const before=victim.hp;applyGuard(g.state.battle,victim,2);
    turn(g,g.state.battle.enemies[1]);assert.equal(before-victim.hp,Math.floor(loss*.25));
  });
  test(mode+' 引き潮の錨鎖は大波をしのぎ、斬撃で外すと保護も消える',()=>{
    const g=game(mode,'guard_7','guard_7_elite'),[beast,boss]=g.state.battle.enemies;
    turn(g,boss);turn(g,beast);
    const target=g.state.actors[beast.instinct.moored],other=actors(g).find(a=>a!==target);
    assert.ok(bestiaryLabels(g,target).includes('錨鎖・大波から保護'));
    const hp=target.hp,before=other.hp;turn(g,boss);assert.equal(target.hp,hp);assert.ok(other.hp<before);
    hit(g,g.state.actors.ada,beast);assert.ok(!beast.instinct.moored);assert.ok(!bestiaryLabels(g,target).includes('錨鎖・大波から保護'));
    turn(g,boss);saved(g);assert.ok(g.state.battle.enemies[1].instinct.ebb);
  });
  test(mode+' 月輪払いで傷追いを共有し、標的を回復すると群れの追撃が空振りする',()=>{
    const g=game(mode,'moon_wolf','moon_wolf'),[one,two]=g.state.battle.enemies,team=actors(g);
    const before=team.map(a=>a.hp);instinctCast(g,one,team,'moon_sweep','月輪払い');
    const losses=team.map((a,i)=>a.hp>0?before[i]-a.hp:0);
    const target=team[losses.indexOf(Math.max(...losses))];
    assert.equal(one.instinct.woundAim,target.id);assert.equal(two.instinct.woundAim,target.id);
    applySkill(g,target,target,{...data.skills.heal,effects:[{type:'heal',amount:2}]},'heal');
    assert.ok(one.instinct.lostScent&&two.instinct.lostScent);const hp=target.hp;
    turn(g,one);turn(g,two);assert.equal(target.hp,hp);assert.ok(!two.instinct.lostScent);
  });
  test(mode+' 活字の針は技を記録し、繰り返しと技の変更と書庫シミを区別する',()=>{
    const g=game(mode,'type_porcupine','book_silverfish'),[p]=g.state.battle.enemies,[a]=actors(g);
    use(g,a,'guard',a);hit(g,p,a,'type_needles');assert.equal(p.instinct.printed[a.id],'guard');
    assert.ok(bestiaryLabels(g,a).some(s=>s.includes(data.skills.guard.name)));saved(g);
    const actor=g.state.actors[a.id],[porcupine,silverfish]=g.state.battle.enemies;
    use(g,actor,'guard',actor);assert.ok(actor.statuses.includes('bleeding'));assert.ok(!porcupine.instinct.printed[actor.id]);
    hit(g,porcupine,actor,'type_needles');turn(g,silverfish);assert.ok(!porcupine.instinct.printed[actor.id]);
    hit(g,porcupine,actor,'type_needles');use(g,actor,'attack',porcupine);assert.ok(!porcupine.instinct.printed[actor.id]);
  });
  test(mode+' ビーバーの堰は1本で崩すと安全、2本で流すと攻撃した側で水の行き先が変わる',()=>{
    const g=game(mode,'waterwheel_beaver','stone_beetle'),[beaver]=g.state.battle.enemies,[a]=actors(g);
    turn(g,beaver);const hp=beaver.hp;hit(g,a,beaver);assert.equal(beaver.hp,hp);assert.ok(!beaver.instinct.damLogs);
    assert.equal(turn(g,beaver),false);turn(g,beaver);turn(g,beaver);hit(g,a,beaver);
    assert.ok(beaver.statuses.includes('wet'));assert.ok(!a.statuses.includes('wet'));
    turn(g,beaver);turn(g,beaver);turn(g,beaver);turn(g,beaver);assert.ok(a.statuses.includes('wet'));
  });
  test(mode+' 虹彩チョウの照準を引き受け、苔虫の転倒からの起き方を選べる',()=>{
    const g=game(mode,'iris_butterfly','moss_beetle'),[butterfly,beetle]=g.state.battle.enemies;
    turn(g,butterfly);const actor=actors(g).find(u=>u.id!==butterfly.instinct.beamAim);
    hit(g,actor,butterfly);assert.equal(butterfly.instinct.beamAim,actor.id);
    const hp=actor.hp;turn(g,butterfly);assert.ok(actor.hp<hp);
    hit(g,actor,beetle,'power');assert.ok(beetle.instinct.overturned);assert.equal(turn(g,beetle),true);
    hit(g,actor,beetle,'power');hit(g,actor,beetle);assert.ok(!beetle.instinct.overturned);assert.equal(turn(g,beetle),false);
  });
}
