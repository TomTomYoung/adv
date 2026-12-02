import test from 'node:test';
import assert from 'node:assert/strict';
import {data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {activeActor,applySkill,battleAction,instinctCast,endBattle} from '../src/core/battle.js';
import {applyStun} from '../src/core/battle-turns.js';
import {disarmBattleTrap,induceBattleTrap} from '../src/core/battle-traps.js';
import {bestiaryTurn,collectLoans,rememberSpell,validBestiaryState} from '../src/core/bestiary-combat.js';
import {recordDefeated} from '../src/core/records.js';
import {xpThreshold} from '../src/core/progression.js';
import {unitKey} from '../src/core/buffs.js';
import {projectGame} from '../src/application/projection.js';

function game(mode,ids,prepare) {
  const d={...data,encounters:{...data.encounters,habits_trial:{enemies:ids,escape:true,text:'習性の試験'}}};
  const g=new GameEngine(d,123);drain(g);prepare?.(g);
  g.startBattle('habits_trial',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true,naturalPreemptive:false});
  g.random=()=>.5;return g;
}
const turn=(g,e)=>bestiaryTurn(g,e,(...args)=>instinctCast(g,...args));
function hit(g,source,target,id,damage=2,element='physical'){
  return applySkill(g,source,target,{...g.data.skills[id],name:'試験攻撃',effects:[{type:'damage',amount:damage,element}]},id,Boolean(source.instance),null,false);
}
function restore(g){
  const before=g.save();g.load(before);assert.equal(g.save(),before);
  assert.ok(validBestiaryState(g.data,g.state));
}
for(const mode of ['classic','frontline']){
  test(mode+' 石の残弾、丸呑み、スタンによる吐き落とし',()=>{
    const g=game(mode,['stone_eater','stone_beetle']),[e,bug]=g.state.battle.enemies;
    const a=g.state.actors.ada;
    const hp=bug.hp;hit(g,a,e,'power');assert.equal(e.instinct.stones,1);assert.ok(bug.hp<hp);
    turn(g,e);assert.equal(e.instinct.stones,0);turn(g,e);assert.equal(e.instinct.stones,2);
    bug.guard=true;turn(g,e);assert.equal(bug.swallowedBy,e.instance);
    restore(g);const [loaded,beetle]=g.state.battle.enemies,was=loaded.hp;
    assert.ok(applyStun(g,loaded,{}));assert.equal(beetle.swallowedBy,undefined);assert.ok(loaded.hp<was);
    beetle.guard=true;turn(g,loaded);turn(g,loaded);assert.equal(beetle.swallowedBy,undefined);
  });
  test(mode+' 吐石は飛び道具の結界で一度だけ防げる',()=>{
    const g=game(mode,['stone_eater']),e=g.state.battle.enemies[0];
    const a=g.state.actors[g.state.members[Math.floor(g.state.members.length/2)]];
    a.statuses.push('aegis_ward');const hp=a.hp;turn(g,e);assert.equal(a.hp,hp);
    assert.ok(!a.statuses.includes('aegis_ward'));turn(g,e);assert.ok(a.hp<hp);
  });
  test(mode+' ダミーを一度だけ食べ、返し針を一本だけ外し、鉄粉で雷を一度伝える',()=>{
    const g=game(mode,['iron_moth','battery_hermit']),b=g.state.battle,[m,h]=b.enemies;
    b.traps=[{owner:'actor:nio',target:'actor:nio',skill:'trap_barb',needles:[2,3]},{owner:'actor:nio',target:'actor:nio',skill:'trap_dummy',remaining:3}];
    m.hp-=20;turn(g,m);assert.equal(b.traps[1].remaining,2);assert.ok(m.instinct.knowsDummy);
    turn(g,m);assert.deepEqual(b.traps[0].needles,[2]);turn(g,m);assert.equal(b.traps.length,1);
    turn(g,m);const [who]=m.instinct.dust,actor=g.state.actors[who.slice(6)],old=actor.hp,hp=h.hp;
    hit(g,g.state.actors.ada,h,'lightning',12,'lightning');assert.equal(old-actor.hp,hp-h.hp);assert.equal(m.instinct.dust,undefined);
  });
  test(mode+' 貸借と服薬の横取り、完済と貸主撃破',()=>{
    const g=game(mode,['debt_golem']),e=g.state.battle.enemies[0],a=g.state.actors.il;
    a.mp=0;turn(g,e);assert.equal(e.instinct.debtor,'il');assert.equal(a.mp,6);
    restore(g);const lender=g.state.battle.enemies[0],actor=g.state.actors.il,old=actor.hp;
    collectLoans(g,actor);assert.equal(actor.mp,0);assert.equal(actor.hp,old-6);
    turn(g,lender);assert.ok(lender.instinct.claim);
    g.state.inventory.potion=1;lender.hp=2;
    const b=g.state.battle;b.turnQueue=['actor:ada','enemy:enemy_0'];b.turnIndex=0;
    assert.equal(activeActor(g),'ada');
    assert.ok(battleAction(g,{action:'item',item:'potion',target:mode==='classic'?'ada':'actor:ada'}));
    assert.equal(g.state.inventory.potion??0,0);assert.equal(lender.hp,47);assert.equal(lender.instinct.claim,undefined);
    lender.instinct.debtor='il';lender.hp=0;collectLoans(g,actor);assert.equal(actor.hp,old-6);
  });
  test(mode+' 仮死の骨を食べ、回復を受けた隊員に起き上がって反撃する',()=>{
    const g=game(mode,['carrion_ghoul','skeleton_5_buckler']),[e,bone]=g.state.battle.enemies;
    e.hp=28;bone.hp=0;recordDefeated(g);assert.ok(bone.reviveRound);turn(g,e);assert.ok(bone.sealed);assert.equal(e.hp,43);
    hit(g,g.state.actors.ada,e,'attack',22);assert.equal(e.instinct.rise,3);
    const a=g.state.actors.nio;a.hp=18;
    applySkill(g,g.state.actors.sera,a,{name:'回復',target:'ally',effects:[{type:'heal',amount:5}]},'heal',false,null,false);
    assert.equal(e.instinct.rise,undefined);assert.ok(a.hp<23);assert.ok(e.instinct.feigned);
  });
  test(mode+' 鏡は最後の回復術を本人に返し、単体と全体で分身の割れ方が変わる',()=>{
    const g=game(mode,['mirror_fang']),b=g.state.battle,[e,image]=b.enemies;
    assert.equal(image.mirrorOf,e.instance);restore(g);
    const [m,copy]=g.state.battle.enemies,a=g.state.actors.sera;
    turn(g,m);rememberSpell(g,g.state.actors.il,g.data.skills.fire,'fire');rememberSpell(g,a,g.data.skills.heal,'heal');a.hp=4;
    turn(g,m);assert.ok(a.hp>4);assert.equal(m.instinct.spell,undefined);
    const hp=a.hp;instinctCast(g,g.state.actors.ada,copy,'attack','通常攻撃');assert.equal(copy.hp,0);assert.equal(a.hp,hp);
    assert.equal(g.state.records.kills[m.id]??0,0);restore(g);
    const g2=game(mode,['mirror_fang']),b2=g2.state.battle,spell={...g2.data.skills.fire,target:'all_enemies',effects:[{type:'damage',amount:1,element:'fire'}]};
    // Exercise the ordinary player action and its actual selected targets.
    g2.data={...g2.data,skills:{...g2.data.skills,habits_sweep:spell},jobs:structuredClone(g2.data.jobs)};
    if(mode==='frontline')spell.frontlineTargeting={...spell.frontlineTargeting,area:{shape:'side_all'},maxAffected:8};
    const job=g2.data.jobs[g2.state.actors.ada.job];job.grants.push({skill:'habits_sweep',level:1,api:'battle.skill',target:'all_enemies',maxTargets:8,lifetime:'equipped'});
    b2.turnQueue=['actor:ada','enemy:enemy_0'];b2.turnIndex=0;
    const old=g2.state.actors.nio.hp;assert.ok(battleAction(g2,{action:'skill',skill:'habits_sweep',target:mode==='classic'?'enemy_0':'enemy:enemy_0'}));
    assert.equal(b2.enemies[1].hp,0);assert.ok(g2.state.actors.nio.hp<old);
    const gold=g2.state.gold,reward=b2.enemies[0].rewards;
    b2.enemies[0].hp=0;recordDefeated(g2);endBattle(g2,'win');
    assert.equal(g2.state.records.kills.mirror_fang,1);assert.equal(g2.state.gold-gold,reward.gold);
    assert.ok(g2.state.waiting.text.includes(reward.xp+'の経験値'));g2.load(g2.save());
    g2.random=()=>0;g2.dispatch({type:'advance'});assert.deepEqual(g2.state.battleResult.drops,[{item:'focus',count:1}]);
  });
  test(mode+' 群れで同じ相手を狙い、追撃先が防御すると飛びかかった狼がスタンする',()=>{
    const g=game(mode,['moor_wolf','moor_wolf']),[first,second]=g.state.battle.enemies,actor=g.state.actors.ada;
    hit(g,first,actor,'attack');assert.equal(second.instinct.prey,'ada');
    applySkill(g,actor,actor,g.data.skills.guard,'guard');turn(g,second);assert.equal(g.state.battle.stuns[unitKey(second)],1);
  });
  test(mode+' 荊は次の直接攻撃で刺さり、先に火を当てれば消える。雷は予告された尾針を反転させる',()=>{
    const g=game(mode,['thorn_stag','compass_magpie']),[stag,bird]=g.state.battle.enemies,actor=g.state.actors.ada;
    hit(g,actor,stag,'attack');assert.deepEqual(stag.instinct.thorns,[unitKey(actor)]);
    let hp=actor.hp;hit(g,actor,bird,'attack');assert.ok(actor.hp<hp);
    hit(g,actor,stag,'attack');hit(g,actor,stag,'fire',2,'fire');hp=actor.hp;hit(g,actor,bird,'attack');assert.equal(actor.hp,hp);
    turn(g,bird);hit(g,actor,bird,'lightning',2,'lightning');assert.equal(bird.instinct.reverse,true);
    hp=stag.hp;turn(g,bird);assert.ok(stag.hp<hp);
  });
  test(mode+' トーマの調合薬を奪うと解毒と副作用はどちらも泥人形が受ける',()=>{
    const g=game(mode,['debt_golem'],g=>{
      assert.ok(g.dispatch({type:'party',action:'join',actor:'toma'}));
      g.award(0,xpThreshold(g.data,3),['toma']);
    });
    const e=g.state.battle.enemies[0],b=g.state.battle,actor=g.state.actors.toma;
    const id='medicine_snakeleaf';
    e.statuses.push('poison');actor.statuses.push('poison');turn(g,e);
    b.turnQueue=['actor:toma','enemy:enemy_0'];b.turnIndex=0;
    assert.ok(battleAction(g,{action:'skill',skill:id,target:mode==='classic'?'toma':'actor:toma'}));
    assert.ok(actor.statuses.includes('poison'));assert.ok(!actor.statuses.includes('drug_weakness'));
    assert.ok(!e.statuses.includes('poison'));assert.ok(e.statuses.includes('drug_weakness'));
  });
  test(mode+' 電荷を打撃で敵へ流し、放電後の殻で味方の次の直接攻撃に雷を乗せる',()=>{
    const g=game(mode,['battery_hermit','iron_moth']),[h,m]=g.state.battle.enemies,a=g.state.actors.ada;
    for(let i=0;i<4;i++)applySkill(g,h,h,g.data.skills.guard,'guard',true);
    assert.equal(h.instinct.charge,3);const before=m.hp;hit(g,a,h,'power');assert.equal(h.instinct.charge,2);assert.ok(m.hp<before);
    // The enemy's real AI discharges on odd rounds.
    const b=g.state.battle;b.turnQueue=['enemy:enemy_0','actor:ada'];b.turnIndex=0;
    g.dispatch({type:'battle.step'});assert.ok(h.instinct.live);assert.equal(h.instinct.charge,0);
    hit(g,a,h,'power');assert.deepEqual(h.instinct.carriers,[unitKey(a)]);hit(g,a,m,'power',1);assert.deepEqual(h.instinct.carriers,[]);
  });
}

for(const mode of ['classic','frontline']){
  test(mode+' 鉄虫が防御中だけ単体の矢を引き受け、雷で守りを解く',()=>{
    const g=game(mode,['iron_beetle','kagaribi_soot_rat']),[iron,rat]=g.state.battle.enemies,a=g.state.actors.nio;
    a.equipment.weapon='bow';applySkill(g,iron,iron,g.data.skills.guard,'guard',true);
    const ironHp=iron.hp,ratHp=rat.hp;instinctCast(g,a,rat,'attack','弓');
    assert.ok(iron.hp<ironHp);assert.equal(rat.hp,ratHp);
    hit(g,a,iron,'lightning',1,'lightning');assert.equal(iron.guard,false);
    instinctCast(g,a,rat,'attack','弓');assert.ok(rat.hp<ratHp);
  });
  test(mode+' ガラス殻は斬ると手を傷め、打撃なら一度だけ魔物側に砕ける',()=>{
    const g=game(mode,['glass_beetle','stone_beetle']),[glass,other]=g.state.battle.enemies,a=g.state.actors.ada;
    const hp=a.hp,otherHp=other.hp;
    hit(g,a,glass,'pierce');assert.equal(hp-a.hp,Math.ceil(glass.stats.str/2));
    hit(g,a,glass,'power');assert.equal(otherHp-other.hp,glass.stats.str);restore(g);
    const [loaded,friend]=g.state.battle.enemies,old=friend.hp;hit(g,g.state.actors.ada,loaded,'power');assert.equal(friend.hp,old);
  });
  test(mode+' 地雷虫の抜け殻は本物の罠として解除・誘発でき、自分の攻撃でも踏む',()=>{
    const g=game(mode,['mine_beetle','stone_beetle']),s=g.state,b=s.battle,[mine]=b.enemies,a=s.actors.nio;
    assert.ok(turn(g,mine));assert.equal(b.traps[0].skill,'trap_treadle');
    disarmBattleTrap(g,a);assert.ok(!b.traps);
    turn(g,mine);const hp=mine.hp;assert.ok(induceBattleTrap(g,a,b.traps[0],()=>assert.fail('空撃ち'),()=>{}));assert.equal(mine.hp,hp);
    turn(g,mine);restore(g);const loaded=g.state.battle.enemies[0],old=loaded.hp;
    instinctCast(g,loaded,g.state.actors.ada,'attack','噛みつき');assert.ok(!g.state.battle.traps);assert.ok(loaded.hp<old);
  });
  test(mode+' 舞い雪で濡れた隊員を氷虫が狙い、濡れを一度消費してスタンさせる',()=>{
    const g=game(mode,['ice_beetle','snow_bug']),[ice,snow]=g.state.battle.enemies;
    turn(g,snow);const wet=g.state.members.map(id=>g.state.actors[id]).find(a=>a.statuses.includes('wet'));
    assert.ok(wet);assert.equal(wet.statusDurations.wet.turns,2);assert.ok(turn(g,ice));
    assert.ok(!wet.statuses.includes('wet'));assert.equal(g.state.battle.stuns[unitKey(wet)],1);
    hit(g,g.state.actors.il,snow,'fire',2,'fire');assert.ok(ice.statuses.includes('wet'));assert.ok(snow.instinct.melted);
    restore(g);assert.equal(turn(g,g.state.battle.enemies[1]),false);
  });
  test(mode+' 骨運びは打撃で中断し、再開後の早期復活は半分のHPで一度だけ起きる',()=>{
    const g=game(mode,['bone_beetle','skeleton_5_blades']),[bug,bones]=g.state.battle.enemies;
    bones.hp=0;recordDefeated(g);const scheduled=bones.reviveRound;
    turn(g,bug);hit(g,g.state.actors.ada,bug,'power');assert.equal(bug.instinct.carriedBone,undefined);assert.equal(bones.reviveRound,scheduled);
    turn(g,bug);restore(g);const [loaded,skeleton]=g.state.battle.enemies;turn(g,loaded);
    assert.equal(skeleton.hp,Math.ceil(skeleton.stats.hp/2));assert.equal(skeleton.reviveRound,undefined);assert.ok(!loaded.instinct.carriedBone);
  });
}
