import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {migrateDamageComponents} from '../tools/damage-component-migration.mjs';
import {buildBattleGrid} from '../tools/build-battle-grid.mjs';

const read=async file=>JSON.parse(await fs.readFile(new URL('../'+file,import.meta.url),'utf8'));
const [skills,formulas,jobs,buffs,statuses,dungeons]=await Promise.all([
  read('data/skills.json'),read('data/formulas.json'),read('config/jobs.json'),
  read('data/buffs.json'),read('data/statuses.json'),read('config/dungeon-content.json')
]);
const elements=new Set(['physical','magic','fire','ice','lightning','water','light','earth','wind','dark']);
const profile=effect=>({components:effect.components,powerType:effect.powerType});
function damageEffects(value,prefix=''){
  if(!value||typeof value!=='object')return [];
  const own=value.type==='damage'?[[prefix,value]]:[];
  return [...own,...Object.entries(value).flatMap(([key,child])=>damageEffects(child,prefix?`${prefix}.${key}`:key))];
}

test('all authored damage effects, including skill levels, have complete independent components',()=>{
  const effects=damageEffects(skills);
  assert.ok(effects.length>300);
  assert.ok(effects.some(([location])=>location.includes('.levels.')));
  for(const [location,effect] of [...effects,...damageEffects(jobs.skills,'config.skills')]){
    assert.ok(Array.isArray(effect.components)&&effect.components.length>0,location);
    assert.ok(['physical','magic'].includes(effect.powerType),location);
    let total=0;
    const seen=new Set();
    for(const component of effect.components){
      assert.ok(elements.has(component.element),location);
      assert.ok(Number.isFinite(component.weight)&&component.weight>0,location);
      assert.ok(!seen.has(component.element),location);
      seen.add(component.element);total+=component.weight;
    }
    assert.ok(Math.abs(total-1)<1e-9,location);
  }
});

test('job authoring and generated skills retain identical damage profiles at every level',()=>{
  for(const [id,skill] of Object.entries(jobs.skills)){
    const generated=new Map(damageEffects(skills[id]));
    for(const [location,effect] of damageEffects(skill)){
      assert.deepEqual(profile(generated.get(location)),profile(effect),`${id}.${location}`);
    }
  }
  for(const id of ['exp_magic80','exp_magic75']){
    assert.deepEqual(buffs[id],jobs.buffs[id]);
    assert.equal(Object.keys(buffs[id].resist).length,9);
    assert.equal(buffs[id].resist.magic,buffs[id].resist.fire);
    assert.equal(buffs[id].resist.wind,buffs[id].resist.fire);
    assert.equal(buffs[id].resist.physical,undefined);
  }
  assert.deepEqual(statuses.water_infusion,dungeons.statuses.water_infusion);
  assert.deepEqual(statuses.water_ward,dungeons.statuses.water_ward);
});

test('weapon, spell, and natural damage use distinct profiles without coupling powerType to attributes',()=>{
  const expected={
    attack:{components:[{element:'physical',weight:1}],powerType:'physical'},
    fire:{components:[{element:'magic',weight:.4},{element:'fire',weight:.6}],powerType:'magic'},
    flameblade:{components:[{element:'physical',weight:.6},{element:'fire',weight:.4}],powerType:'magic'},
    watergate_spellblade:{components:[{element:'physical',weight:.6},{element:'water',weight:.4}],powerType:'magic'},
    weapon_sword_cut:{components:[{element:'physical',weight:1}],powerType:'physical'},
    spark_sword_flash:{components:[{element:'physical',weight:1}],powerType:'physical'},
    water_edge:{components:[{element:'physical',weight:.6},{element:'water',weight:.4}],powerType:'physical'},
    water_bash:{components:[{element:'physical',weight:.6},{element:'water',weight:.4}],powerType:'physical'},
    torch_play:{components:[{element:'fire',weight:1}],powerType:'magic'},
    class_skill_alchemist_spark:{components:[{element:'fire',weight:1}],powerType:'magic'},
    class_magic_spellblade_twin:{components:[{element:'physical',weight:.6},{element:'fire',weight:.4}],powerType:'magic'},
    firestorm:{components:[{element:'magic',weight:.2},{element:'fire',weight:.8}],powerType:'magic'},
    class_magic_pyromancer_crown:{components:[{element:'magic',weight:.2},{element:'fire',weight:.8}],powerType:'magic'},
    class_magic_cryomancer_winter:{components:[{element:'magic',weight:.2},{element:'ice',weight:.8}],powerType:'magic'},
    class_magic_scholar_thesis:{components:[{element:'magic',weight:.8},{element:'light',weight:.2}],powerType:'magic'}
  };
  for(const [id,value] of Object.entries(expected))assert.deepEqual(profile(skills[id].effects[0]),value,id);
  assert.equal(jobs.jobs.spellblade.passives.magicPower,1.04);
});

test('mixed-element skills keep their separately authored effects and level formulas',()=>{
  const pair=skills.class_magic_mage_pair.effects.filter(effect=>effect.type==='damage');
  assert.equal(pair.length,2);
  assert.deepEqual(pair.map(effect=>effect.components),[
    [{element:'magic',weight:.4},{element:'fire',weight:.6}],
    [{element:'magic',weight:.4},{element:'ice',weight:.6}]
  ]);
  assert.deepEqual(pair.map(effect=>effect.formula),['class_spark','class_spark']);
  assert.equal(skills.exp_chain_flame.levels[3].effects[0].formula,'exp_chain_flame_3');
  assert.deepEqual(skills.exp_chain_flame.levels[3].effects[0].components,skills.exp_chain_flame.effects[0].components);
});

test('legacy migration is idempotent and preserves explicitly authored components and power type',()=>{
  const authored={
    fire:{effects:[{type:'damage',formula:'fire',element:'fire',components:[{element:'magic',weight:.9},{element:'water',weight:.1}],powerType:'physical'}]},
    water_edge:{effects:[{type:'damage',formula:'physical',element:'water'}],levels:{2:{effects:[{type:'damage',formula:'heavy',element:'water'}]}}},
    pure_magic:{effects:[{type:'damage',amount:10,element:'magic'}]}
  };
  const explicit=structuredClone(authored.fire);
  migrateDamageComponents(authored,formulas);
  assert.deepEqual(authored.fire,explicit);
  assert.deepEqual(profile(authored.water_edge.effects[0]),profile(skills.water_edge.effects[0]));
  assert.deepEqual(authored.water_edge.levels[2].effects[0].components,skills.water_edge.effects[0].components);
  assert.deepEqual(authored.pure_magic.effects[0].components,[{element:'magic',weight:1}]);
  assert.equal(authored.pure_magic.effects[0].powerType,'magic');
  const first=structuredClone(authored);
  migrateDamageComponents(authored,formulas);
  assert.deepEqual(authored,first);
  assert.deepEqual(migrateDamageComponents(structuredClone(skills),formulas),skills);
});

test('battle-grid generation upgrades legacy effects and preserves custom components on regeneration',async()=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'adv-damage-build-'));
  try{
    await fs.mkdir(path.join(root,'config'));await fs.mkdir(path.join(root,'data'));
    const legacy=structuredClone({attack:skills.attack,fire:skills.fire,water_edge:skills.water_edge});
    for(const skill of Object.values(legacy))for(const [,effect] of damageEffects(skill)){delete effect.components;delete effect.powerType;}
    legacy.fire.effects[0].components=[{element:'magic',weight:.7},{element:'fire',weight:.3}];
    legacy.fire.effects[0].powerType='magic';
    const write=(file,value)=>fs.writeFile(path.join(root,file),JSON.stringify(value));
    await Promise.all([write('config/jobs.json',jobs),write('data/skills.json',legacy),write('data/game.json',{}),write('data/formulas.json',formulas)]);
    await buildBattleGrid(root);
    const first=JSON.parse(await fs.readFile(path.join(root,'data/skills.json'),'utf8'));
    assert.deepEqual(profile(first.attack.effects[0]),profile(skills.attack.effects[0]));
    assert.deepEqual(profile(first.water_edge.effects[0]),profile(skills.water_edge.effects[0]));
    assert.deepEqual(first.fire.effects[0].components,legacy.fire.effects[0].components);
    await buildBattleGrid(root);
    const second=JSON.parse(await fs.readFile(path.join(root,'data/skills.json'),'utf8'));
    assert.deepEqual(second,first);
  }finally{
    await fs.rm(root,{recursive:true,force:true});
  }
});
