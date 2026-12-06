import test from 'node:test';
import assert from 'node:assert/strict';
import {data,newGame} from './helpers.mjs';
import {weaponProficiency,relatedWeaponType,recordWeaponUse,classBattleCount,classLevel,captureClassParticipants,recordClassBattle} from '../src/core/skill-progression.js';
import {recordSkillUse,advanceSkills,skillLevel,skillGrowthView,skillLevelDefinitionErrors} from '../src/core/skill-levels.js';
import {validateSave} from '../src/core/save.js';

const game=()=>newGame(42,structuredClone(data));
const snapshot=g=>({classParticipants:captureClassParticipants(g.data,g.state)});
const saveValid=g=>assert.deepEqual(validateSave(JSON.parse(g.save()),g.data),[]);

test('weapon proficiency is the raw relevant-action count and survives changing weapons',()=>{
  const g=game(),a=g.state.actors.ada;a.equipment.weapon='iron_sword';
  for(let i=0;i<105;i++)recordSkillUse(g,'ada','attack',{weapon:true});
  assert.equal(weaponProficiency(g.state,'ada','sword'),105);
  assert.equal(a.skillCounters.weapons.iron_sword,105);
  a.equipment.weapon='exp_t1_sword';recordSkillUse(g,'ada','attack',{weapon:true});
  assert.equal(weaponProficiency(g.state,'ada','sword'),106);
  assert.equal(a.skillCounters.weapons.exp_t1_sword,1);
  a.equipment.weapon='hand_axe';recordSkillUse(g,'ada','attack',{weapon:true});
  assert.equal(weaponProficiency(g.state,'ada','sword'),106);
  assert.equal(weaponProficiency(g.state,'ada','axe'),1);
  assert.equal(weaponProficiency(g.state,'nio','sword'),0);
  assert.equal(weaponProficiency(g.state,'ada','constructor'),0);
});

const uses=[
  ['iron_sword','attack','sword'],['hand_axe','power','axe'],['spear','attack','spear'],
  ['dagger','attack','dagger'],['gauntlets','attack','fist'],['bow','attack','bow'],
  ['staff','fire','staff'],['staff','heal','staff'],['staff','cleanse','staff'],
  ['staff','field_prayer','staff'],['staff','attack','staff'],['staff','guard',null],
  ['staff','inspire',null],['staff','scatter',null],['staff','fire_mix',null],
  ['medicine_kit','heal','tool'],['medicine_kit','cleanse','tool'],['medicine_kit','scatter','tool'],
  ['medicine_kit','fire_mix','tool'],['medicine_kit','prepare_ration','tool'],
  ['medicine_kit','attack','tool'],['medicine_kit','fire',null],
  ['lute','brave_song','instrument'],['lute','march_song','instrument'],['lute','inspire','instrument'],
  ['lute','heal',null],['lute','attack','instrument'],['iron_sword','heal',null],['iron_sword','fire',null],
  ['iron_sword','flameblade','sword'],['iron_sword','water_edge','sword'],['iron_sword','water_bash','sword'],['staff','water_edge',null]
];
test('each weapon family advances only for related actions, including magic, medicine and songs',()=>{
  const g=game(),a=g.state.actors.ada;
  for(const [item,skill,type] of uses){
    a.equipment.weapon=item;delete a.weaponTypeUses;delete a.skillCounters;
    assert.equal(relatedWeaponType(g.data,g.state,'ada',skill),type,`${item}/${skill}`);
    assert.equal(recordWeaponUse(g,'ada',skill),type,`${item}/${skill}`);
    assert.deepEqual(a.weaponTypeUses,type?{[type]:1}:undefined,`${item}/${skill}`);
    if(type)assert.equal(a.skillCounters.weapons[item],1);
  }
  delete a.equipment.weapon;delete a.weaponTypeUses;
  assert.equal(recordWeaponUse(g,'ada','attack',{weapon:true}),null);
  assert.equal(a.weaponTypeUses,undefined);
});

test('sword practice follows damage components even when the old element or formula disagrees',()=>{
  const g=game(),actor=g.state.actors.ada;
  actor.equipment.weapon='iron_sword';
  assert.equal(recordWeaponUse(g,'ada','class_skill_exorcist_stake'),'sword');
  const pureWater={effects:[{type:'damage',formula:'physical',element:'physical',powerType:'physical',
    components:[{element:'water',weight:1}]}]};
  assert.equal(recordWeaponUse(g,'ada','water_trial',{skill:pureWater}),null);
  assert.equal(weaponProficiency(g.state,'ada','sword'),1);
  assert.equal(actor.skillCounters.weapons.iron_sword,1);
});

test('item treatment uses a medicine kit once and never trains an unrelated equipped weapon',()=>{
  const g=game(),a=g.state.actors.ada;
  a.equipment.weapon='medicine_kit';
  recordWeaponUse(g,'ada','potion',{itemId:'potion',skill:g.data.skills.potion});
  assert.equal(weaponProficiency(g.state,'ada','tool'),1);
  assert.equal(a.skillCounters.weapons.medicine_kit,1);
  a.equipment.weapon='staff';recordWeaponUse(g,'ada','potion',{itemId:'potion'});
  assert.equal(weaponProficiency(g.state,'ada','staff'),0);
  a.equipment.weapon='iron_sword';recordWeaponUse(g,'ada','potion',{itemId:'potion'});
  assert.equal(weaponProficiency(g.state,'ada','sword'),0);
});

test('secondary reactions add neither skill uses nor weapon proficiency nor random growth trials',()=>{
  const g=game(),a=g.state.actors.ada;a.equipment.weapon='iron_sword';
  g.data.skills.guard.levelUp={2:{kind:'random',on:'skill',id:'attack',chance:1}};
  let rolls=0;g.random=()=>{rolls++;return 0;};
  const before=JSON.stringify(a);
  recordSkillUse(g,'ada','attack',{weapon:true,secondary:true});
  recordWeaponUse(g,'ada','attack',{weapon:true,secondary:true});
  assert.equal(JSON.stringify(a),before);assert.equal(rolls,0);
});

for(const mode of ['classic','frontline'])for(const multi of ['targets','hits'])test(`${mode}: a real multi-${multi} skill counts as one weapon use`,()=>{
  const g=game(),d=g.data,a=g.state.actors.ada;
  d.encounters.progression_trial={id:'progression_trial',text:'熟練試験',enemies:['kagaribi_oil_beetle','kagaribi_oil_beetle'],escape:true};
  const target=multi==='targets'?'all_enemies':'enemy',maxTargets=multi==='targets'?2:1;
  d.skills.progression_hits={...structuredClone(d.skills.attack),name:'連撃試験',mp:0,target,maxTargets,...(multi==='hits'?{hitCount:3}:{}),
    effects:[{type:'damage',element:'light',powerType:'magic',amount:2,components:[{element:'physical',weight:.6},{element:'light',weight:.4}]}],
    frontlineTargeting:{...structuredClone(d.skills.white_fang.frontlineTargeting),range:{min:0,max:5},area:{shape:multi==='targets'?'side_all':'single'}}};
  d.jobs.warrior.grants.push({skill:'progression_hits',level:1,api:'battle.skill',target,maxTargets,lifetime:'equipped'});
  a.equipment.weapon='iron_sword';
  g.startBattle('progression_trial',{}, {battleMode:mode,manualTurns:true});
  const b=g.state.battle;b.preemptive=null;b.turnQueue=['actor:ada',...b.enemies.map(e=>'enemy:'+e.instance)];b.turnIndex=0;
  const before=b.enemies.map(e=>e.hp);g.random=()=>0;
  assert.ok(g.dispatch({type:'battle',action:'skill',skill:'progression_hits',target:mode==='classic'?'enemy_0':'enemy:enemy_0'}),g.state.notice);
  assert.ok(b.enemies[0].hp<before[0]);
  if(multi==='targets')assert.ok(b.enemies[1].hp<before[1]);else assert.equal(b.enemies[1].hp,before[1]);
  assert.equal(a.skillProgress.progression_hits.uses,1);
  assert.equal(weaponProficiency(g.state,'ada','sword'),1);
  assert.equal(a.skillCounters.weapons.iron_sword,1);
});

test('unneeded field recovery gives no practice while actual recovery trains the staff once',()=>{
  const g=game(),a=g.state.actors.sera;a.equipment.weapon='staff';
  const mp=a.mp;
  assert.equal(g.dispatch({type:'field.skill',actor:'sera',skill:'heal',target:'ada'}),false);
  assert.equal(a.mp,mp);assert.equal(weaponProficiency(g.state,'sera','staff'),0);
  g.state.actors.ada.hp--;
  assert.ok(g.dispatch({type:'field.skill',actor:'sera',skill:'heal',target:'ada'}),g.state.notice);
  assert.equal(weaponProficiency(g.state,'sera','staff'),1);
  assert.equal(a.skillProgress.heal.uses,1);
});

test('class participants are captured from living starters and retain their starting job',()=>{
  const g=game(),s=g.state;s.actors.nio.hp=0;
  const b=snapshot(g),starters=b.classParticipants.map(p=>p.actor);
  assert.ok(starters.includes('ada'));assert.ok(!starters.includes('nio'));assert.ok(!starters.includes('ren'));
  s.actors.ada.job='mage';s.actors.ada.hp=0;s.actors.nio.hp=1;
  s.members=s.members.filter(id=>id!=='ada');
  assert.deepEqual(recordClassBattle(g,b,'win'),starters);
  assert.equal(classBattleCount(s,'ada','warrior'),1);
  assert.equal(classBattleCount(s,'ada','mage'),0);
  assert.equal(classBattleCount(s,'nio','scout'),0);
  assert.equal(classBattleCount(s,'ren'),0);
  assert.deepEqual(recordClassBattle(g,b,'win'),[]);
  assert.equal(classBattleCount(s,'ada','warrior'),1);
});

for(const result of ['win','escape','repel','lose','interrupted'])test(`class battle accounting: ${result}`,()=>{
  const g=game(),b=snapshot(g),expected=result==='interrupted'?0:1;
  recordClassBattle(g,b,result);
  for(const {actor,job} of b.classParticipants)assert.equal(classBattleCount(g.state,actor,job),expected);
  assert.equal(b.classBattleRecorded,expected?true:undefined);
});

for(const mode of ['classic','frontline'])test(`${mode}: start/end hooks persist the original roster and count every completed result once`,()=>{
  for(const result of ['win','escape','repel','lose','interrupted']){
    const g=game();g.state.actors.nio.hp=0;
    g.startBattle('kagaribi_oil_beetle_solo',{}, {battleMode:mode,manualTurns:true});
    assert.deepEqual(g.state.battle.classParticipants,captureClassParticipants(g.data,g.state));
    saveValid(g);g.load(g.save());
    const b=g.state.battle,participants=b.classParticipants;
    g.state.actors.ada.hp=0;
    if(result==='win')for(const enemy of b.enemies)enemy.hp=0;
    g.finishBattle(result,true);
    for(const {actor,job} of participants)assert.equal(classBattleCount(g.state,actor,job),result==='interrupted'?0:1,`${mode}/${result}/${actor}`);
    assert.equal(classBattleCount(g.state,'nio','scout'),0);
    assert.deepEqual(recordClassBattle(g,b,result),[]);
  }
});

for(const interrupted of [false,true])test(`a saved before-end event ${interrupted?'interrupts without class credit':'commits class credit only after completion'}`,()=>{
  const g=game();
  g.data.scripts.class_progress_event={commands:[{op:'battle.start',encounter:'kagaribi_oil_beetle_solo',
    events:[{id:'closing',triggers:['before_end'],commands:[{op:'say',text:'終結前の会話'},...(interrupted?[{op:'battle.end'}]:[])]}],
    on_win:[],on_lose:[],on_escape:[],on_interrupt:[]}]};
  g.run('class_progress_event');g.finishBattle('escape');
  assert.equal(g.state.waiting.type,'text');assert.equal(g.state.battle.pendingResult,'escape');
  assert.equal(classBattleCount(g.state,'ada','warrior'),0);
  saveValid(g);g.load(g.save());
  assert.ok(g.dispatch({type:'advance'}));assert.equal(g.state.battle,null);
  assert.equal(classBattleCount(g.state,'ada','warrior'),interrupted?0:1);
  saveValid(g);
});

test('class levels depend only on configured battle counts, with no EXP, character-level or action bonus',()=>{
  const g=game(),a=g.state.actors.ada;
  g.data.jobProfile.classProgression={battleThresholds:[0,2,5]};
  g.award(0,100000,['ada']);assert.ok(a.level>1);
  a.equipment.weapon='iron_sword';
  for(let i=0;i<30;i++)recordSkillUse(g,'ada','attack',{weapon:true});
  assert.equal(classLevel(g.data,g.state,'ada'),1);
  for(let n=1;n<=8;n++){
    const b=snapshot(g);b.round=999;b.enemyScale=5;b.enemies=[{level:100,xp:1000000}];
    recordClassBattle(g,b,'escape');
    assert.equal(classBattleCount(g.state,'ada'),n);
    assert.equal(classLevel(g.data,g.state,'ada'),n<2?1:n<5?2:3);
  }
  assert.equal(classLevel(g.data,g.state,'ada','mage'),1);
});

test('old in-flight battles without a start snapshot are not reconstructed from current survivors',()=>{
  const g=game(),before=JSON.stringify(g.state.actors);
  assert.deepEqual(recordClassBattle(g,{round:30},'win'),[]);
  assert.equal(JSON.stringify(g.state.actors),before);
});

test('new progression dictionaries round-trip, while absent legacy fields mean zero',()=>{
  const g=game(),a=g.state.actors.ada;
  a.weaponTypeUses={sword:73,staff:4};a.classBattles={warrior:9,mage:2};saveValid(g);
  g.load(g.save());assert.equal(weaponProficiency(g.state,'ada','sword'),73);
  assert.equal(classBattleCount(g.state,'ada','warrior'),9);
  const settled=g.save();g.load(settled);assert.equal(g.save(),settled);
  const old=JSON.parse(g.save());
  for(const actor of Object.values(old.state.actors)){delete actor.weaponTypeUses;delete actor.classBattles;}
  old.state.actors.ada.skillCounters={weapons:{iron_sword:99}};
  assert.deepEqual(validateSave(old,g.data),[]);g.load(JSON.stringify(old));
  assert.equal(weaponProficiency(g.state,'ada','sword'),0);
  assert.equal(classBattleCount(g.state,'ada','warrior'),0);
  assert.equal(classLevel(g.data,g.state,'ada','warrior'),1);
  assert.equal(g.state.actors.ada.skillCounters.weapons.iron_sword,99);
});

test('legacy permissions migrate independently of genuine class battle counts',()=>{
  const g=game(),d=g.data;
  d.jobProfile.classProgression={battleThresholds:[0,8,18,32,52,82,132,202,282,382]};
  const grant=d.jobs.warrior.grants.find(g=>g.skill==='power');
  Object.assign(grant,{level:1,classLevel:3,legacyActorLevel:5});
  g.award(0,d.system.xpBase*9*10,['ada']);
  assert.equal(classLevel(d,g.state,'ada'),1);
  assert.ok(!g.skills('ada').includes('power'));
  const old=JSON.parse(g.save());
  for(const a of Object.values(old.state.actors))delete a.classBattles;
  g.load(JSON.stringify(old));
  assert.ok(g.skills('ada').includes('power'));
  assert.equal(classBattleCount(g.state,'ada','warrior'),0);
  assert.equal(classLevel(d,g.state,'ada','warrior'),1);
  assert.ok(g.state.actors.ada.legacyJobSkills.warrior.includes('power'));
  saveValid(g);const saved=g.save();g.load(saved);assert.equal(g.save(),saved);
});

test('save validation rejects malformed, fractional, negative and unknown progression counters',()=>{
  const g=game(),base=JSON.parse(g.save());
  for(const [field,key] of [['weaponTypeUses','sword'],['classBattles','warrior']]){
    for(const value of [null,[],{unknown:1},{[key]:-1},{[key]:.5},{[key]:1e9+1},{[key]:'1'}]){
      const s=structuredClone(base);s.state.actors.ada[field]=value;
      assert.ok(validateSave(s,g.data).length,`${field}: ${JSON.stringify(value)}`);
    }
  }
  const wrongType=structuredClone(base);wrongType.state.actors.ada.weaponTypeUses={iron_sword:1};
  assert.ok(validateSave(wrongType,g.data).length);
});

test('battle start snapshots and exactly-once markers survive saving and reject invalid entries',()=>{
  const g=game();g.startBattle('kagaribi_oil_beetle_solo',{}, {battleMode:'classic',manualTurns:true});
  g.state.battle.classParticipants=captureClassParticipants(g.data,g.state);saveValid(g);
  const base=JSON.parse(g.save());
  for(const list of [null,{},[null],[{actor:'ada'}],[{actor:'missing',job:'warrior'}],[{actor:'ada',job:'missing'}],[{actor:'ada',job:'warrior',level:2}],[{actor:'ada',job:'warrior'},{actor:'ada',job:'mage'}]]){
    const s=structuredClone(base);s.state.battle.classParticipants=list;
    assert.ok(validateSave(s,g.data).length,JSON.stringify(list));
  }
  for(const marker of [false,1,'true',null,true]){
    const s=structuredClone(base);s.state.battle.classBattleRecorded=marker;
    assert.ok(validateSave(s,g.data).length,JSON.stringify(marker));
  }
  recordClassBattle(g,g.state.battle,'escape');saveValid(g);g.load(g.save());
  assert.deepEqual(recordClassBattle(g,g.state.battle,'escape'),[]);
  assert.equal(classBattleCount(g.state,'ada','warrior'),1);
});

for(const [condition,prepare,text] of [
  [{kind:'weapon_proficiency',weaponType:'sword',count:2},a=>{a.weaponTypeUses={sword:2};},/剣熟練 2\/2回/],
  [{kind:'class_level',job:'warrior',level:2},a=>{a.classBattles={warrior:8};},/クラスLv 2\/2/],
  [{kind:'class_battles',job:'warrior',count:3},a=>{a.classBattles={warrior:3};},/戦闘 3\/3回/]
])test(`new skill-growth condition ${condition.kind} validates, displays and composes`,()=>{
  const g=game(),spec=g.data.skills.guard;
  spec.levelUp={2:{all:[condition,{any:[{kind:'flag',flag:'approved'},{kind:'uses',count:100}]}]}};
  assert.deepEqual(skillLevelDefinitionErrors(g.data,'guard',spec),[]);
  prepare(g.state.actors.ada);assert.match(skillGrowthView(g.data,g.state,'ada','guard').growth,text);
  advanceSkills(g,'ada');assert.equal(skillLevel(g.state,'ada','guard'),1);
  g.state.flags.approved=true;advanceSkills(g,'ada');assert.equal(skillLevel(g.state,'ada','guard'),2);
  saveValid(g);
});

test('new growth definitions reject invalid type/job/count/level and extra keys',()=>{
  const g=game();
  for(const condition of [
    {kind:'weapon_proficiency',weaponType:'iron_sword',count:2},
    {kind:'weapon_proficiency',weaponType:'sword',count:1.5},
    {kind:'weapon_proficiency',weaponType:'sword',count:2,level:1},
    {kind:'class_level',job:'missing',level:2},{kind:'class_level',level:2},
    {kind:'class_level',job:'warrior',level:11},{kind:'class_level',job:'warrior',level:0},
    {kind:'class_battles',job:'warrior',count:-1},{kind:'class_battles',job:'missing',count:2}
  ])assert.ok(skillLevelDefinitionErrors(g.data,'guard',{...g.data.skills.guard,levelUp:{2:condition}}).length,JSON.stringify(condition));
});
