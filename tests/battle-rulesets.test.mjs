import test from 'node:test';
import assert from 'node:assert/strict';
import {data,newGame} from './helpers.mjs';
import {equipGear} from '../src/core/equipment.js';
import {battleModes} from '../src/core/battle-modes.js';
import {battleSkillPlan,battleItemPlan} from '../src/core/battle.js';
import {battleRuleEntries} from '../src/application/battle-rulesets.js';
import {createTesterEngine,testerPreset} from '../src/application/battle-tester-model.js';

test('the adventure uses the saved player choice even for a scripted encounter with a different mode',()=>{
 assert.deepEqual(battleModes(data),['classic','frontline']);
 const g=newGame(123,structuredClone(data)),id='wild_pair_1';
 assert.equal(g.state.battleModePreference,'classic');
 assert.ok(g.dispatch({type:'battle.mode.set',mode:'frontline'}));
 g.data.encounters[id].battleMode='classic';
 g.data.scripts.rule_trial={commands:[{op:'battle.start',encounter:id,battleMode:'classic',on_win:[],on_lose:[],on_escape:[]}]};
 g.run('rule_trial');assert.equal(g.state.battle.mode,'frontline');
 const field=structuredClone(g.state.battle);
 assert.ok(g.dispatch({type:'battle.mode.set',mode:'classic'}));assert.deepEqual(g.state.battle,field);
 const save=g.save();g.load(save);assert.equal(g.state.battleModePreference,'classic');assert.deepEqual(g.state.battle,field);
});

test('the same learned sweep and spell select different real targets, while a potion heals the same ally',()=>{
 for(const mode of ['classic','frontline']){
  const c=testerPreset(data,'cross');c.mode=mode;
  const g=createTesterEngine(data,c),actor=g.state.actors.ada;
  const job=g.data.jobs[actor.job];job.grants.push(...['thundercloud','spear_sweep'].map(skill=>({skill,level:1,api:'battle.skill',target:'all_enemies',maxTargets:8,lifetime:'equipped'})));
  job.equipment.weapon.push('spear');g.give('spear',1);equipGear(g.state,'ada','weapon','spear');
  g.state.inventory.spear--;actor.equipment.weapon='spear';
  const target=mode==='frontline'?'enemy:enemy_1':'enemy_1';
  for(const [skill,expected] of [['spear_sweep',['enemy_2','enemy_1','enemy_3']],['thundercloud',['enemy_0','enemy_1','enemy_4']]]){
   const checkpoint=g.save();
   const plan=battleSkillPlan(g,'ada',skill,target);assert.ok(plan.ok,plan.reason);
   assert.deepEqual(plan.targets.map(u=>u.instance),mode==='frontline'?expected:g.state.battle.enemies.map(e=>e.instance));
   const hp=g.state.battle.enemies.map(e=>e.hp);
   assert.ok(g.dispatch({type:'battle',action:'skill',skill,target}));
   assert.deepEqual(g.state.battle.enemies.filter((e,i)=>e.hp<hp[i]).map(e=>e.instance).sort(),plan.targets.map(e=>e.instance).sort());
   if(mode==='frontline'){
    const hits=g.state.battle.frontline.events.filter(e=>e.type==='hit'&&e.skill===skill);
    assert.equal(hits.length,expected.length);
    assert.ok(hits.every(e=>e.factor===(skill==='spear_sweep'?1.2:1.25)));
   }
   g.load(checkpoint);
  }
  const victim=g.state.actors.nio;victim.hp-=60;const before=victim.hp;
  g.state.inventory.potion=2;const ally=mode==='frontline'?'actor:nio':'nio';
  assert.ok(battleItemPlan(g,'ada','potion',ally).ok);
  assert.ok(g.dispatch({type:'battle',action:'item',item:'potion',target:ally}));
  assert.equal(victim.hp,before+45);assert.equal(g.state.inventory.potion,1);
 }
});

test('every species, item, battle skill and encounter is searchable under its shared ID',()=>{
 const rows=battleRuleEntries(data);
 for(const [db,kinds] of [[data.enemies,['enemy']],[data.items,['item']],[data.skills,['skill','magic']],[data.encounters,['encounter']]]){
  const ids=new Set(rows.filter(e=>kinds.includes(e.category)).map(e=>e.id));
  for(const key of Object.keys(db))assert.ok(ids.has(key),key);
 }
 assert.ok(rows.every(row=>row.classic&&row.frontline));
 const piperGroup=rows.find(e=>e.id.startsWith('band')&&e.detail.includes('ゴブリン笛吹き')&&e.detail.includes('疫病ネズミ'));
 assert.match(piperGroup.frontline,/後衛：[^／]*ゴブリン笛吹き/);assert.match(piperGroup.frontline,/前衛：[^／]*ネズミ/);
 assert.match(rows.find(e=>e.id==='move').name,/フロントライン専用/);
});
