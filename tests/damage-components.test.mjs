import test from 'node:test';
import assert from 'node:assert/strict';
import {gridTestData as data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {applySkill} from '../src/core/battle.js';
import {applyGuard} from '../src/core/battle-turns.js';
import {applyStatus} from '../src/core/status-effects.js';
import {addBuff} from '../src/core/buffs.js';
import {setBattleTrap} from '../src/core/battle-traps.js';
import {DAMAGE_ELEMENTS,damageComponents,damagePowerType,damageFormulaContext,damageRawComponents,infuseDamageEffect,roundDamage} from '../src/core/damage-components.js';

function game(mode='classic',targetId='component_dummy'){
  const d=structuredClone(data);
  for(const job of Object.values(d.jobs))job.passives={};
  d.system.criticalRate=0;
  d.enemies.component_dummy={...d.enemies.stone_beetle,id:'component_dummy',name:'試験対象',stats:{hp:2000,mp:100,str:100,vit:80,int:100,agi:5},resist:{},rewards:{gold:0,xp:0},ai:[{priority:0,skill:'guard',target:'self'}]};
  d.encounters.component_trial={id:'component_trial',enemies:['component_dummy',targetId],escape:true,text:'成分試験'};
  const g=new GameEngine(d,82);drain(g);
  g.startBattle('component_trial',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true,naturalPreemptive:false});
  g.random=()=>.99;
  const [source,target]=g.state.battle.enemies;
  target.resist={};
  return {g,d,source,target,actor:g.state.actors.ada};
}
function hit(g,source,target,effect,{id=null,series=null,accuracy=false,projectile=false,feedback={},effects}={}){
  return applySkill(g,source,target,{name:'成分攻撃',target:'enemy',projectile,effects:effects??[effect]},id,Boolean(source.instance),null,accuracy,series,1,feedback);
}
const split=(amount,components,powerType='physical')=>({type:'damage',amount,components:components.map(([element,weight])=>({element,weight})),powerType});

test('component helpers keep the formula context intact and normalize legacy, duplicate, and reordered shares',()=>{
  assert.equal(DAMAGE_ELEMENTS.length,10);
  assert.deepEqual(damageComponents({type:'damage',element:'water'}),[{element:'water',weight:1}]);
  const effect=split(1,[['fire',.4],['physical',.3],['physical',.3]]);
  assert.deepEqual(damageComponents(effect),[{element:'physical',weight:.6},{element:'fire',weight:.4}]);
  assert.deepEqual(damageComponents({...effect,element:'water'}),damageComponents(effect));
  assert.deepEqual(damageComponents({type:'damage',element:'fire',components:null}),[]);
  assert.equal(damagePowerType({...effect,powerType:'magic'}),'magic');
  const context={source:{stats:{str:100}},target:{hp:80,stats:{vit:80,int:9}}};
  assert.equal(damageFormulaContext(context,'physical'),context);
  const magic=damageFormulaContext(context,'magic');
  assert.equal(magic.target.stats.vit,0);assert.equal(magic.target.stats.int,9);assert.equal(context.target.stats.vit,80);
  const parts=damageRawComponents({...effect,formula:'physical'},context,(_id,ctx)=>ctx.source.stats.str-ctx.target.stats.vit/2);
  assert.equal(parts.reduce((sum,part)=>sum+part.raw,0),76);
  assert.equal(roundDamage(.2),1);assert.equal(roundDamage(0),0);
});

test('infusion converts 40% of only the physical share without changing powerType',()=>{
  const base=split(100,[['physical',.6],['water',.4]]),next=infuseDamageEffect(base,'water');
  assert.deepEqual(damageComponents(next),[{element:'physical',weight:.36},{element:'water',weight:.64}]);
  assert.equal(damagePowerType(next),'physical');
  assert.deepEqual(damageComponents(base),[{element:'physical',weight:.6},{element:'water',weight:.4}]);
});

for(const mode of ['classic','grid','frontline']){
  test(mode+' applies VIT only to physical and each resistance only to its own share',()=>{
    const {g,source,target}=game(mode);
    target.resist={physical:.5,fire:.25,magic:0};
    const effect={...split(0,[['physical',.6],['fire',.4]]),formula:'physical'};
    assert.equal(hit(g,source,target,effect),28); // (100 - 80/2) * .6 * .5 + 100 * .4 * .25
    assert.equal(hit(g,source,target,split(100,[['magic',.4],['fire',.6]],'magic')),15);
    assert.equal(hit(g,source,target,split(100,[['fire',1]],'magic')),25);
  });
  test(mode+' sums before rounding, gives one minimum, and preserves zero immunity',()=>{
    const {g,source,target}=game(mode);
    const effect=split(1,[['physical',.5],['magic',.5]]);
    target.resist={physical:.5,magic:.5};
    assert.equal(hit(g,source,target,effect),1);
    target.resist={physical:0,magic:0};
    const hp=target.hp;
    assert.equal(hit(g,source,target,effect),0);assert.equal(target.hp,hp);
    assert.equal(hit(g,source,target,{...effect,amount:0}),0);
    target.resist={};
    const fractional=split(3,[['physical',.4],['magic',.3],['fire',.3]]);
    assert.equal(hit(g,source,target,fractional),3);
    assert.equal(hit(g,source,target,{...fractional,components:[...fractional.components].reverse()}),3);
  });
  test(mode+' attack-side power and critical are applied once independently of elements',()=>{
    const {g,d,actor,target}=game(mode);
    d.jobs[actor.job].passives={physicalPower:2,magicPower:3};
    const effect=split(10,[['physical',.5],['magic',.5]]);
    assert.equal(hit(g,actor,target,effect),20);
    assert.equal(hit(g,actor,target,{...effect,powerType:'magic'}),30);
    applyStatus(d,g.state,actor,'guaranteed_critical');
    assert.equal(hit(g,actor,target,effect,{accuracy:true}),40);
    applyGuard(g.state.battle,target,3);
    assert.equal(hit(g,actor,target,effect,{accuracy:true}),0);
  });
  test(mode+' water ward removes fire alone and one physical buff affects only the physical share',()=>{
    const {g,d,source,target}=game(mode);
    applyStatus(d,g.state,target,'water_ward');
    const effect=split(100,[['physical',.6],['fire',.4]]),feedback={};
    assert.equal(hit(g,source,target,effect,{feedback}),60);
    assert.ok(!target.statuses.includes('water_ward'));
    assert.deepEqual(feedback.components,[{element:'physical',damage:60}]);
    addBuff(g,'exp_parry80',target,target,'exp_parry_command');
    assert.equal(hit(g,source,target,effect),88);
    assert.equal(g.state.battle.buffs.length,0);
    assert.equal(hit(g,source,target,effect),100);
  });
  test(mode+' water infusion preserves existing water shares and uses the physical attack passive',()=>{
    const {g,d,actor,target}=game(mode);
    d.jobs[actor.job].passives={physicalPower:2,magicPower:3};target.resist={water:2};
    applyStatus(d,g.state,actor,'water_infusion');
    assert.equal(hit(g,actor,target,split(100,[['physical',.6],['water',.4]])),328);
  });
}

test('each explicit damage effect remains a hit, while duplicate shares do not consume extra physical buffs',()=>{
  const {g,source,target}=game();
  addBuff(g,'exp_parry80',target,target,'exp_parry_command');
  const effect=split(10,[['physical',.2],['physical',.3],['magic',.5]]);
  assert.equal(hit(g,source,target,effect,{effects:[effect,effect]}),19);
  assert.equal(g.state.battle.buffs.length,0);
});

test('one elemental bell blocks fire while one projectile net scales the complete surviving packet',()=>{
  const {g,source,actor}=game();
  actor.hp=1000;
  setBattleTrap(g,actor,actor,'trap_bell_fire');
  assert.equal(hit(g,source,actor,split(100,[['magic',.4],['fire',.6]],'magic')),40);
  assert.ok(!g.state.battle.traps?.length);
  setBattleTrap(g,actor,actor,'trap_net');
  assert.equal(hit(g,source,actor,split(100,[['physical',.4],['magic',.3],['fire',.3]]),{projectile:true}),25);
  assert.ok(!g.state.battle.traps?.length);
  assert.equal(g.state.battle.stuns['enemy:'+source.instance],1);
});

test('projectile ward absorbs one complete mixed hit and an already immune fire share does not consume water ward',()=>{
  const {g,d,source,target}=game();
  applyStatus(d,g.state,target,'aegis_ward');
  addBuff(g,'exp_parry80',target,target,'exp_parry_command');
  const effect=split(100,[['physical',.4],['magic',.3],['fire',.3]]);
  assert.equal(hit(g,source,target,effect,{projectile:true}),0);
  assert.ok(!target.statuses.includes('aegis_ward'));
  assert.equal(g.state.battle.buffs.length,1);
  target.resist={fire:0};
  applyStatus(d,g.state,target,'water_ward');
  assert.equal(hit(g,source,target,effect),62);
  assert.ok(target.statuses.includes('water_ward'));
});

test('simultaneous fire and water keep one equipment reaction with stable precedence',()=>{
  for(const components of [[['fire',.5],['water',.5]],[['water',.5],['fire',.5]]]){
    const {g,source,target}=game('classic','kagaribi_ash_guard');
    hit(g,source,target,split(2,components,'magic'));
    assert.equal(target.monsterKit.piece.at,'floor');
    assert.equal(target.monsterKit.piece.wear??0,0);
    assert.equal(g.state.battle.log.filter(line=>line.includes('赤熱')).length,1);
  }
});

test('contact reflection and stone discharge happen once for one mixed hit',()=>{
  const {g,actor,target}=game('classic','glass_beetle');
  const before=actor.hp;
  hit(g,actor,target,split(4,[['physical',.4],['magic',.3],['water',.3]]),{id:'pierce'});
  assert.equal(before-actor.hp,Math.ceil(target.stats.str/2));
  const stone=game('classic','stone_eater');
  hit(stone.g,stone.actor,stone.target,split(4,[['physical',.4],['magic',.3],['water',.3]]),{id:'power'});
  assert.equal(stone.target.instinct.stones,1);
});

test('changing only powerType cannot bypass contact reflection',()=>{
  const results=[];
  for(const powerType of ['physical','magic']){
    const {g,actor,target}=game('classic','glass_beetle'),before=actor.hp;
    const damage=hit(g,actor,target,split(4,[['physical',.4],['magic',.3],['water',.3]],powerType),{id:'pierce'});
    results.push({damage,reflection:before-actor.hp});
    assert.equal(before-actor.hp,Math.ceil(target.stats.str/2));
  }
  assert.deepEqual(results[0],results[1]);
});

test('normal-attack range reduction is unchanged by powerType while its passive multiplier changes',()=>{
  for(const [powerType,multiplier] of [['physical',2],['magic',3]]){
    const {g,d,actor,target}=game('frontline');
    actor.equipment.weapon='iron_sword';
    g.state.battle.frontline.positions['actor:ada']={depth:0,lane:0};
    g.state.battle.frontline.positions['enemy:'+target.instance]={depth:1,lane:0};
    const effect=split(100,[['physical',.4],['magic',.3],['water',.3]],powerType);
    assert.equal(hit(g,actor,target,effect,{id:'attack'}),75);
    d.jobs[actor.job].passives={physicalPower:2,magicPower:3};
    assert.equal(hit(g,actor,target,effect,{id:'attack'}),75*multiplier);
  }
});

test('blocked fire does not cause a fire-specific fatal habit while the physical share still lands',()=>{
  const {g,d,source,target}=game('classic','kagaribi_ember_moth');
  applyStatus(d,g.state,target,'water_ward');
  const hp=target.hp;
  assert.equal(hit(g,source,target,split(2,[['physical',.5],['fire',.5]])),1);
  assert.equal(target.hp,hp-1);
});

test('a final-based series caches one unrounded packet and never revives an immune component',()=>{
  const {g,source,target}=game();
  target.resist={physical:.5,magic:.25};
  const effect=split(11,[['physical',.6],['magic',.4]]),finalBase={};
  const series=factor=>({basis:'final',factor,finalBase});
  assert.equal(hit(g,source,target,effect,{series:series(1)}),4);
  assert.equal(hit(g,source,target,effect,{series:series(.75)}),3);
  target.resist={physical:0,magic:0};
  assert.equal(hit(g,source,target,effect,{series:series(1)}),0);
  assert.equal(Object.keys(finalBase).length,1);
});

test('a final-based mixed series checks oil for each hit without caching the first fire vulnerability',()=>{
  const {g,d,source,target}=game();
  applyStatus(d,g.state,target,'oiled');
  const effect=split(100,[['magic',.4],['fire',.6]],'magic'),series={basis:'final',factor:1,finalBase:{}};
  assert.equal(hit(g,source,target,effect,{series}),160);
  assert.ok(!target.statuses.includes('oiled'));
  assert.equal(hit(g,source,target,effect,{series}),100);
});

test('lightning conduction uses only its share of actual HP loss',()=>{
  const {g,source,actor,target:moth}=game('classic','iron_moth'),attacker=g.state.actors.nio;
  actor.hp=1000;
  (moth.instinct??={}).dust=['actor:ada','enemy:'+source.instance];
  const hp=source.hp;
  assert.equal(hit(g,attacker,actor,split(100,[['magic',.6],['lightning',.4]],'magic')),100);
  assert.equal(hp-source.hp,40);
  assert.equal(moth.instinct.dust,undefined);
});
