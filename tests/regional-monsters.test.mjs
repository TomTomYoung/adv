import test from 'node:test';
import assert from 'node:assert/strict';
import {data,drain,setClassLevelForTest} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {activeActor,applySkill,battleAction,battleSkillPlan,endBattle,instinctCast} from '../src/core/battle.js';
import {bestiaryTurn} from '../src/core/bestiary-combat.js';
import {applyStatus,applyStatusClock,statusLevel,tickStatuses,removeStatus} from '../src/core/status-effects.js';
import {applyGuard} from '../src/core/battle-turns.js';
import {unitKey} from '../src/core/buffs.js';

function game(mode,...ids){
  const d={...data,encounters:{...data.encounters,regional_trial:{enemies:ids,escape:true,text:'習性の試験'}}};
  const g=new GameEngine(d,614);drain(g);if(ids.includes('saw_mantis'))g.award(0,6000,g.state.members);
  if(ids.includes('watchbox_mimic')){g.give('iron_sword',1);assert.ok(g.dispatch({type:'equip',actor:'ada',item:'iron_sword'}));}
  g.startBattle('regional_trial',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true,naturalPreemptive:false});
  g.random=()=>.4;return g;
}
const turn=(g,e)=>bestiaryTurn(g,e,(...args)=>instinctCast(g,...args));
const actors=g=>g.state.members.map(id=>g.state.actors[id]);
function hit(g,source,target,id='attack',element='physical',amount=2){
  return applySkill(g,source,target,{...g.data.skills[id],effects:[{type:'damage',element,amount}]},id,!!source.instance,null,false);
}
function saved(g){const v=g.save();g.load(v);assert.equal(g.save(),v);}
function finishRound(g){
  const b=g.state.battle,a=actors(g)[0];b.turnQueue=[unitKey(a)];b.turnIndex=0;
  assert.equal(activeActor(g),a.id);assert.ok(battleAction(g,{action:'skill',skill:'guard',target:g.state.battle.mode==='frontline'?unitKey(a):a.id}));
}
for(const mode of ['classic','frontline']){
  test(mode+' 斥候が煙幕を張り、魔術師が風払いを通常の行動欄から使える',()=>{
    const g=game(mode,'saw_mantis','stone_beetle'),b=g.state.battle,[e]=b.enemies;
    const scout=g.state.actors.nio,mage=g.state.actors.il;
    setClassLevelForTest(g,'nio',3);
    const key=u=>mode==='frontline'?unitKey(u):u.instance??u.id;
    b.turnQueue=[unitKey(scout),unitKey(mage),unitKey(e)];b.turnIndex=0;
    const mp=scout.mp;assert.ok(battleAction(g,{action:'skill',skill:'throw_smoke',target:key(scout)}));
    assert.equal(scout.mp,mp-4);assert.ok(scout.statuses.includes('smokescreen'));
    const hp=scout.hp;hit(g,e,scout);assert.equal(scout.hp,hp);
    assert.ok(hit(g,e,mage)>0);
    applyStatus(g.data,g.state,e,'smokescreen');const prior=mage.mp;
    assert.ok(battleAction(g,{action:'skill',skill:'gust_spell',target:key(e)}));
    assert.equal(mage.mp,prior-3);assert.ok(!e.statuses.includes('smokescreen'));assert.ok(scout.statuses.includes('smokescreen'));
    saved(g);
  });
  test(mode+' 不完全燃焼、煙幕の受け手、風払いとくらやみを独立させる',()=>{
    const g=game(mode,'kagaribi_oil_rat','stone_beetle'),[rat,other]=g.state.battle.enemies,[a,defender]=actors(g);
    applyGuard(g.state.battle,defender);const hp=a.hp,guardHp=defender.hp;
    hit(g,a,rat,'fire','fire');assert.equal(hp-a.hp,8);assert.ok(guardHp-defender.hp<8);
    assert.ok(a.statuses.includes('poison'));assert.ok(!defender.statuses.includes('poison'));
    assert.ok(actors(g).every(u=>u.statuses.includes('blindness')));assert.ok(rat.statuses.includes('smokescreen'));assert.ok(!rat.statuses.includes('oiled'));
    const before=rat.hp;hit(g,a,rat);assert.equal(rat.hp,before);
    assert.ok(hit(g,a,other)>0);assert.ok(hit(g,rat,a)>0);saved(g);
    const [r]=g.state.battle.enemies,blinded=actors(g)[0];g.random=()=>.9;
    assert.equal(applySkill(g,blinded,r,g.data.skills.gust_spell,'gust_spell'),0);
    assert.ok(!r.statuses.includes('smokescreen'));assert.ok(blinded.statuses.includes('blindness'));
    const fresh=game(mode,'kagaribi_oil_rat');const dead=fresh.state.battle.enemies[0];dead.hp=1;
    hit(fresh,actors(fresh)[0],dead,'fire','fire');assert.equal(dead.hp,0);assert.ok(actors(fresh).every(u=>u.statuses.includes('blindness')));
  });
  test(mode+' 油移動、芯の連鎖と切断、封蝋、3巡で一度だけ油自爆',()=>{
    const g=game(mode,'kagaribi_oil_rat','kagaribi_oil_wax','stone_beetle'),[r,w]=g.state.battle.enemies,[a]=actors(g);
    hit(g,a,r);assert.ok(a.statuses.includes('oiled'));turn(g,r);assert.ok(r.statuses.includes('oiled'));
    turn(g,w);assert.equal(w.instinct.wick,unitKey(r));
    hit(g,a,w,'fire','fire');assert.ok(r.statuses.includes('smokescreen'));assert.equal(w.instinct.wick,undefined);
    turn(g,w);const user=g.state.actors[w.instinct.waxBag],b=g.state.battle;
    g.state.inventory.potion=1;b.turnQueue=[unitKey(user),unitKey(w)];b.turnIndex=0;
    assert.ok(battleAction(g,{action:'item',item:'potion',target:mode==='frontline'?unitKey(user):user.id}));
    assert.equal(g.state.inventory.potion,1);assert.equal(w.instinct.waxBag,undefined);
    finishRound(g);assert.equal(w.instinct.fuse,2);saved(g);finishRound(g);
    const wax=g.state.battle.enemies[1];assert.equal(wax.instinct.fuse,1);finishRound(g);
    assert.equal(wax.hp,0);assert.ok(actors(g).some(u=>u.statuses.includes('oiled')));
    const safe=game(mode,'kagaribi_oil_wax','stone_beetle');safe.state.battle.enemies[0].hp=0;
    for(let i=0;i<3;i++)finishRound(safe);assert.ok(actors(safe).every(u=>!u.statuses.includes('oiled')));
  });
  test(mode+' 引き鋸、仲間の打撃、合わせ挽き、3段階目の残り巡も更新',()=>{
    const g=game(mode,'saw_mantis','saw_mantis'),[one,two]=g.state.battle.enemies;
    turn(g,one);let u=g.state.actors[one.instinct.caught];assert.equal(statusLevel(u,'bleeding'),1);
    const helper=actors(g).find(a=>a!==u);hit(g,helper,one,'power');assert.equal(one.instinct.caught,undefined);
    turn(g,one);u=g.state.actors[one.instinct.caught];turn(g,two);assert.equal(one.instinct.caught,undefined);assert.equal(statusLevel(u,'bleeding'),3);
    tickStatuses(g.data,g.state,u,'turns');assert.equal(u.statusDurations.bleeding.turns,1);
    applyStatus(g.data,g.state,u,'bleeding');assert.equal(u.statusDurations.bleeding.turns,2);assert.equal(statusLevel(u,'bleeding'),3);
    const {hp}=applyStatusClock(g.data,g.state,u,'bleeding','turns',{hp:120});assert.equal(hp,11);
    saved(g);const loaded=g.state.actors[u.id];assert.equal(loaded.statusDurations.bleeding.turns,2);
    applyGuard(g.state.battle,loaded);finishRound(g);assert.equal(statusLevel(loaded,'bleeding'),2);
    finishRound(g);assert.ok(!loaded.statuses.includes('bleeding'));
  });
  test(mode+' すれ違い斬り、飛び道具の反撃、追い噛みは巡に一度',()=>{
    const g=game(mode,'jackknife','footstep_stalker','stone_beetle'),[knife,stalker,bug]=g.state.battle.enemies;
    turn(g,knife);let a=g.state.actors[knife.instinct.knifeAim];
    const old=knife.hp;const b=g.state.battle;b.turnQueue=[unitKey(a),unitKey(knife)];b.turnIndex=0;
    assert.ok(battleAction(g,{action:'skill',skill:'attack',target:mode==='frontline'?unitKey(knife):knife.instance}));assert.equal(knife.hp,old);
    turn(g,knife);assert.ok(knife.instinct.folded);hit(g,a,knife,'bomb_rock_throw','fire');assert.equal(knife.instinct.shooter,a.id);turn(g,knife);assert.equal(knife.instinct.shooter,undefined);
    hit(g,a,stalker);assert.equal(stalker.instinct.trail,a.id);a.hp=g.stats(a.id).hp;const hp=a.hp;
    hit(g,a,bug);assert.ok(a.hp<hp);const after=a.hp;hit(g,a,bug);assert.equal(a.hp,after);saved(g);
  });
  test(mode+' 擬態箱の拘束と報酬、金庫の盗金・返金・逃走',()=>{
    const g=game(mode,'watchbox_mimic','vault_mouse','stone_beetle'),[box,mouse]=g.state.battle.enemies,[a,c]=actors(g);turn(g,box);
    hit(g,a,box);assert.equal(box.instinct.grip,a.id);assert.ok(!battleSkillPlan(g,a.id,'attack',mode==='classic'?box.instance:unitKey(box)).ok);
    hit(g,c,box,'power');assert.equal(box.instinct.grip,undefined);
    applyGuard(g.state.battle,a);hit(g,box,a);const n=g.state.inventory.potion??0;hit(g,c,box);hit(g,c,box);assert.equal(g.state.inventory.potion,n+1);
    const gold=g.state.gold;turn(g,mouse);assert.equal(g.state.gold,gold-10);turn(g,mouse);hit(g,c,mouse,'lightning','lightning');
    assert.equal(g.state.gold,gold);assert.equal(mouse.instinct.flee,undefined);mouse.hp=10;turn(g,mouse);assert.ok(mouse.instinct.cheek);saved(g);
    const escape=game(mode,'vault_mouse','stone_beetle'),m=escape.state.battle.enemies[0];turn(escape,m);turn(escape,m);turn(escape,m);assert.ok(m.instinct.ran);saved(escape);endBattle(escape,'win');
    assert.equal(escape.state.records.kills.vault_mouse??0,0);saved(escape);
  });
  test(mode+' 松明の持ち主、消えた松明、さらい上げの救出と解毒',()=>{
    const g=game(mode,'kagaribi_torch_thief','valley_drake'),[rat,drake]=g.state.battle.enemies,[a,c]=actors(g);
    hit(g,a,rat);assert.equal(rat.instinct.torchHolder,a.id);applyStatus(g.data,g.state,drake,'oiled');hit(g,a,drake);assert.ok(drake.statuses.includes('ablaze'));assert.equal(rat.instinct.torchHolder,undefined);
    turn(g,drake);assert.ok(drake.instinct.airborne);hit(g,c,drake,'bomb_rock_throw','physical');assert.equal(drake.instinct.airborne,undefined);
    applyStatus(g.data,g.state,a,'poison');turn(g,drake);assert.equal(drake.instinct.poisonAim,a.id);removeStatus(a,'poison');turn(g,drake);assert.ok(actors(g).every(u=>!u.statuses.includes('poison')));
    const wet=game(mode,'kagaribi_torch_thief'),thief=wet.state.battle.enemies[0];thief.hp=20;hit(wet,actors(wet)[0],thief,'fire','fire');assert.ok(thief.instinct.torchFlee);hit(wet,actors(wet)[0],thief,'water_bash','water');
    assert.equal(thief.instinct.torchFlee,undefined);endBattle(wet,'win');drain(wet);assert.equal(wet.state.inventory.doused_torch_stub,1);assert.equal(wet.state.inventory.kagaribi_torch_stub??0,0);
  });
  test(mode+' 門返し、灰殻の湿りと積み直し、熾火の譲渡、剪定と蜜蝋の手当',()=>{
    const g=game(mode,'last_fort_guard','kagaribi_cinder_golem','kagaribi_kiln_golem','garden_great_pruner','garden_nectar_bee'),[gate,ash,kiln,pruner,bee]=g.state.battle.enemies,[a,c]=actors(g);
    hit(g,a,gate);applyGuard(g.state.battle,a);turn(g,gate);assert.equal(gate.instinct.rush,a.id);turn(g,gate);assert.ok(g.state.battle.stuns[unitKey(gate)]);
    hit(g,a,ash,'fire','water');hit(g,a,ash,'power');assert.ok(!a.statuses.includes('blindness'));hit(g,a,ash,'power');hit(g,a,ash,'power');assert.equal(ash.instinct.ash,0);turn(g,ash);assert.equal(ash.instinct.ash,3);
    hit(g,c,kiln,'fire','fire');hit(g,c,kiln,'fire','fire');turn(g,kiln);assert.equal(kiln.instinct.coals,1);assert.ok(kiln.instinct.ember);hit(g,c,kiln,'power');assert.equal(kiln.instinct.coals,0);
    const positive=Object.keys(g.data.buffs).find(k=>Object.values(g.data.buffs[k].stats??{}).some(x=>x>1));
    applySkill(g,c,a,{name:'一時強化',target:'ally',effects:[{type:'buff',buff:positive}]},'rune_armor');
    assert.equal(pruner.instinct.pruneTarget,a.id);turn(g,pruner);assert.ok(pruner.instinct.jam);assert.ok(!g.state.battle.buffs.some(x=>x.id===positive));turn(g,bee);assert.equal(pruner.instinct.jam,undefined);
    saved(g);
  });
}
