import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {validateJobs,validateJobState,skillAcquisitionDefinitionErrors} from '../src/core/job-validation.js';
import {validateSchema} from '../config/shared/schema.js';
import {skillLearningSchema,skillPermissionProperties,skillProfileProperties} from '../config/shared/skill-schemas.js';
import {createValidator} from '../config/shared/validation.js';

const stats=()=>({hp:1,mp:1,str:1,vit:1,agi:1,int:1});
function content(){
  const strike={name:'試験技',mp:1,target:'enemy',effects:[{type:'damage',formula:'physical',element:'physical'}]};
  return {
    system:{maxLevel:100,maxStack:99},
    jobProfile:{commonSkills:['attack','guard'],legacyGrowth:stats(),equipmentTypes:{weapon:['sword'],armor:['light'],charm:['charm']},
      classProgression:{battleThresholds:[0,2,5]},commandGroups:{sword_arts:{name:'剣技',order:20}},personalCommands:{ada:{id:'personal_ada',name:'水技'}},personalSkills:{}},
    jobs:{warrior:{id:'warrior',name:'戦士',growth:stats(),stats:{},equipment:{weapon:['sword'],armor:['light'],charm:['charm']},passives:{},commandGroups:['sword_arts'],
      grants:[{skill:'rally',level:1,classLevel:2,legacyActorLevel:5,api:'battle.skill',target:'ally',maxTargets:1,lifetime:'equipped',commandGroup:'sword_arts'}]}},
    actors:{ada:{id:'ada',name:'アダ',initialJob:'warrior',skills:['attack','guard']}},
    items:{blade:{name:'剣',slot:'weapon',equipmentType:'sword'}},formulas:{physical:1},statuses:{},enemies:{},encounters:{},fieldAbilities:{},expedition:{products:{}},
    buffs:{brave:{id:'brave',name:'奮起',turns:3,stats:{str:1.1},resist:{}}},
    skills:{attack:{...strike,name:'攻撃',mp:0},guard:{name:'防御',mp:0,target:'self',effects:[{type:'guard'}]},
      rally:{name:'奮起',mp:1,target:'ally',effects:[{type:'buff',buff:'brave'}]},
      practice:{...strike,weaponTypes:['sword'],allowedJobs:['warrior'],allowedActors:['ada'],commandGroup:'sword_arts',learn:{mode:'practice',weaponType:'sword',uses:2}},
      spark:{...strike,weaponTypes:['sword'],commandGroup:'sword_arts',learn:{mode:'spark',weapon:'blade',uses:3,skills:['attack'],chance:.04}}}
  };
}
function state(){
  return {actors:{ada:{id:'ada',job:'warrior',level:1,growthHistory:{},hp:10,mp:10,equipment:{weapon:'blade'},classBattles:{warrior:2}}},members:['ada'],
    battle:{enemies:[],covers:[],analyzed:[],buffs:[{id:'brave',target:'actor:ada',sourceActor:'ada',sourceJob:'warrior',sourceSkill:'rally',remaining:3}]}};
}
const has=(errors,pattern)=>assert.ok(errors.some(e=>pattern.test(e)),JSON.stringify(errors));

test('runtime accepts independent acquisition, command and combined actor/job/weapon restrictions',()=>{
  const data=content();assert.deepEqual(validateJobs(data),[]);
  data.skills.practice.equippedItem='blade';assert.deepEqual(validateJobs(data),[]);
  delete data.jobProfile.classProgression;delete data.jobProfile.commandGroups;delete data.jobProfile.personalCommands;
  delete data.jobs.warrior.commandGroups;
  for(const grant of data.jobs.warrior.grants){delete grant.classLevel;delete grant.legacyActorLevel;delete grant.commandGroup;}
  for(const skill of Object.values(data.skills))delete skill.commandGroup;
  assert.deepEqual(validateJobs(data),[],'legacy definitions may omit the new profile fields');
});

test('class thresholds are exact nonnegative counts starting at zero and increasing strictly',()=>{
  for(const thresholds of [[],[1,2],[0,0],[0,3,2],[0,-1],[0,1.5],[0,1e9+1],null,'0,2']){
    const data=content();data.jobProfile.classProgression.battleThresholds=thresholds;
    has(validateJobs(data),/classProgression/);
  }
  for(const progression of [null,{},[],{battleThresholds:[0,2],experienceMultiplier:2}]){
    const data=content();data.jobProfile.classProgression=progression;
    has(validateJobs(data),/classProgression/);
  }
});

test('class grants use the configured threshold count and reject fake legacy or unknown grant fields',()=>{
  for(const patch of [{classLevel:0},{classLevel:4},{classLevel:1.5},{legacyActorLevel:0},{legacyActorLevel:101},{guaranteed:true}]){
    const data=content();Object.assign(data.jobs.warrior.grants[0],patch);assert.ok(validateJobs(data).length,JSON.stringify(patch));
  }
  const data=content();delete data.jobs.warrior.grants[0].classLevel;
  has(validateJobs(data),/旧人物Lv/);
});

test('runtime hooks reject malformed fixed-probability spark rules and deterministic fallbacks',()=>{
  for(const patch of [{chance:0},{chance:1},{chance:Infinity},{chance:NaN},{uses:0},{uses:1.5},{skills:[]},{skills:['attack','attack']},{skills:['missing']},{weaponType:'sword'},{pity:20},{guaranteedAt:50},{mode:'either'}]){
    const data=content();Object.assign(data.skills.spark.learn,patch);
    assert.ok(validateJobs(data).length,JSON.stringify(patch));
  }
  for(const patch of [{weapon:'missing'},{weaponType:'bow'},{chance:.2},{skills:['attack']}]){
    const data=content();Object.assign(data.skills.practice.learn,patch);
    assert.ok(validateJobs(data).length,JSON.stringify(patch));
  }
});

test('spark-only skills cannot also be acquired from a class, personal level, initial list, common grant or purchase',()=>{
  const mutations=[
    d=>d.jobs.warrior.grants.push({skill:'spark',level:1,classLevel:2,api:'battle.skill',target:'enemy',maxTargets:1,lifetime:'equipped'}),
    d=>d.jobProfile.personalSkills.ada={spark:5},
    d=>d.actors.ada.skills.push('spark'),
    d=>d.jobProfile.commonSkills.push('spark'),
    d=>d.expedition.products.spark={price:1}
  ];
  for(const mutate of mutations){const data=content();mutate(data);has(validateJobs(data),/閃き専用技能に確定習得経路/);}
});

test('the main content validator rejects bad command and permission references',()=>{
  const mutations=[
    d=>d.skills.practice.allowedJobs=['missing'],d=>d.skills.practice.allowedActors=['missing'],
    d=>d.skills.practice.allowedJobs=[],d=>d.skills.practice.allowedActors=['ada','ada'],
    d=>d.skills.practice.commandGroup='missing',d=>d.jobs.warrior.grants[0].commandGroup='missing',
    d=>d.jobs.warrior.commandGroups=['personal_ada'],d=>d.jobProfile.commandGroups.sword_arts.order=-1,
    d=>d.jobProfile.personalCommands.ada.id='sword_arts',d=>d.jobProfile.personalCommands.unknown={id:'personal_other',name:'固有'},
    d=>d.jobProfile.commandGroups.sword_arts.extra=true
  ];
  for(const mutate of mutations){const data=content();mutate(data);assert.ok(validateJobs(data).length);}
});

test('malformed metadata returns diagnostics rather than throwing during cross-reference validation',()=>{
  const mutations=[d=>d.jobs.warrior=null,d=>d.jobs.warrior.grants=null,d=>d.jobs.warrior.grants=[null],d=>d.skills.practice=null,d=>d.jobProfile.equipmentTypes={}];
  for(const mutate of mutations){const data=content();mutate(data);assert.doesNotThrow(()=>validateJobs(data));assert.ok(validateJobs(data).length);}
});

test('saved buff provenance uses class eligibility rather than the old character-level comparison',()=>{
  const data=content(),save=state();assert.deepEqual(validateJobState(data,save),[]);
  save.actors.ada.classBattles.warrior=0;save.actors.ada.level=100;save.actors.ada.growthHistory={warrior:99};
  has(validateJobState(data,save),/バフ期限・対象・付与元/);
  save.actors.ada.legacyJobSkills={warrior:['rally']};assert.deepEqual(validateJobState(data,save),[]);
  delete save.actors.ada.legacyJobSkills;data.jobProfile.personalSkills.ada={rally:5};
  assert.deepEqual(validateJobState(data,save),[],'personal-level permission remains valid independently of class level');
});

test('shared schemas distinguish the four valid practice/spark and weapon/type shapes',()=>{
  for(const mode of ['practice','spark'])for(const weapon of ['weaponType','weapon']){
    const value={mode,[weapon]:weapon==='weaponType'?'sword':'blade',uses:3,...(mode==='spark'?{skills:['attack'],chance:.04}:{})};
    assert.deepEqual(validateSchema(value,skillLearningSchema),[]);
    for(const patch of [{weaponType:'sword',weapon:'blade'},{uses:-1},{uses:1.2},{rescueAt:10}])assert.ok(validateSchema({...value,...patch},skillLearningSchema).length);
  }
  for(const chance of [0,1,-1,2])assert.ok(validateSchema({mode:'spark',weaponType:'sword',uses:3,skills:['attack'],chance},skillLearningSchema).length);
  const permissions={type:'object',properties:skillPermissionProperties,additionalProperties:false};
  assert.deepEqual(validateSchema({commandGroup:'sword_arts',allowedJobs:['warrior'],allowedActors:['ada']},permissions),[]);
  for(const value of [{commandGroup:'items'},{commandGroup:'constructor'},{allowedJobs:[]},{allowedActors:['ada','ada']}])assert.ok(validateSchema(value,permissions).length);
  const profile={type:'object',properties:skillProfileProperties,additionalProperties:false};
  assert.deepEqual(validateSchema({classProgression:{battleThresholds:[0,2,5]},commandGroups:{sword_arts:{name:'剣技'}},personalCommands:{ada:{id:'personal_ada',name:'水技'}}},profile),[]);
  assert.ok(validateSchema({commandGroups:{sword_arts:{name:' ',order:2}}},profile).length);
});

test('authoring validation applies the same cross references and spark-only exclusions to current source',async()=>{
  const cache=new Map(),read=async name=>{if(!cache.has(name))cache.set(name,JSON.parse(await fs.readFile(new URL('../'+name,import.meta.url),'utf8')));return cache.get(name);};
  const source=await read('config/jobs.json'),entry={family:'jobs',file:'jobs.json'},validate=createValidator(read);
  assert.deepEqual(await validate(entry,source),[]);
  const mutations=[
    d=>d.profile.classProgression.battleThresholds=[0,8,4],
    d=>d.jobs.warrior.grants[0].classLevel=d.profile.classProgression.battleThresholds.length+1,
    d=>d.skills.spark_sword_flash.learn.chance=1,
    d=>d.profile.personalSkills.ada.spark_sword_flash=1,
    d=>d.skills.watergate_spellblade.allowedJobs=['missing'],
    d=>d.skills.watergate_spellblade.commandGroup='missing'
  ];
  for(const mutate of mutations){const value=structuredClone(source);mutate(value);assert.ok((await validate(entry,value)).length);}
});

test('shared acquisition validation rejects the same class-level range without full game effect data',()=>{
  const data=content();assert.deepEqual(skillAcquisitionDefinitionErrors(data),[]);
  data.jobs.warrior.grants[0].classLevel=4;has(skillAcquisitionDefinitionErrors(data),/必要クラスLv/);
});
