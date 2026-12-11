import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {data,newGame} from './helpers.mjs';
import {createSkillSparkTrial} from '../src/application/battle-tester-model.js';
import {activeActor,battleSkillPlan} from '../src/core/battle.js';
import {classBattleCount,classLevel,weaponProficiency} from '../src/core/skill-progression.js';
import {learnAfterAction,skillLearningDefinitionErrors,skillLearningStateErrors} from '../src/core/skill-learning.js';
import {permission,costProblem} from '../src/core/jobs.js';
import {projectGame} from '../src/application/projection.js';
import {validateSave} from '../src/core/save.js';

function game(){
  const d=structuredClone(data);
  d.enemies.learning_dummy={...structuredClone(d.enemies.guard_1),id:'learning_dummy',name:'熟練試験の敵',
    stats:{...d.enemies.guard_1.stats,hp:100000,agi:0},ai:[{priority:1,skill:'guard',target:'self'}],rewards:{gold:0,xp:0}};
  d.encounters.learning_trial={id:'learning_trial',text:'熟練試験',enemies:['learning_dummy'],escape:true};
  return newGame(42,d);
}
function equip(g,actor,item){g.give(item,1);assert.ok(g.dispatch({type:'equip',actor,item}),g.state.notice);}
function battle(g,mode='classic'){
  g.startBattle('learning_trial',{}, {battleMode:mode,manualTurns:true,naturalPreemptive:false});g.random=()=>.5;
}
function turn(g,id){
  for(let n=0;n<40;n++){
    const current=activeActor(g);if(current===id)return;
    assert.ok(g.dispatch(current?{type:'battle',action:'skill',skill:'guard'}:{type:'battle.step'}),g.state.notice);
  }
  assert.fail('requested actor reaches a real turn');
}
function attack(g,id='ada',skill='attack'){
  turn(g,id);
  const target=g.state.battle.mode==='classic'?'enemy_0':'enemy:enemy_0';
  assert.ok(g.dispatch({type:'battle',action:'skill',skill,target}),g.state.notice);
}
function roundtrip(g){const text=g.save();assert.deepEqual(validateSave(JSON.parse(text),g.data),[]);g.load(text);assert.equal(g.save(),text);}

test('field medicine trains the actual medicine-kit user once, never the recipient',()=>{
  const g=game();assert.ok(g.dispatch({type:'job.change',actor:'ada',job:'apothecary'}));equip(g,'ada','medicine_kit');
  const a=g.state.actors.ada;a.weaponTypeUses={tool:9};g.state.actors.nio.hp=1;
  g.give('potion',1);assert.ok(g.dispatch({type:'inventory.transfer',item:'potion',from:'shared',to:'ada',count:1}));
  const count=g.state.inventory.potion;
  assert.ok(g.dispatch({type:'item',item:'potion',actor:'nio',source:'ada'}));
  assert.equal(g.state.inventory.potion,count-1);assert.ok(g.state.actors.nio.hp>1);
  assert.equal(weaponProficiency(g.state,'ada','tool'),10);assert.equal(weaponProficiency(g.state,'nio','tool'),0);
  assert.ok(g.skills('ada').includes('weapon_tool_split'));assert.equal(a.skillProgress?.potion,undefined);
  const before=structuredClone(a.weaponTypeUses);assert.equal(g.dispatch({type:'item',item:'potion',actor:'nio',source:'ada'}),false);
  assert.deepEqual(a.weaponTypeUses,before);roundtrip(g);
});

test('class and personal routes unlock the same skill independently and keep one command entry',()=>{
  const g=game(),a=g.state.actors.sera;a.classBattles.priest=g.data.jobProfile.classProgression.battleThresholds[7];
  assert.equal(a.level,1);assert.ok(g.skills('sera').includes('lay_to_rest'));
  assert.equal(permission(g.data,g.state,'sera','lay_to_rest','battle.skill').classLevel,8);
  const nio=g.state.actors.nio;nio.classBattles.scout=g.data.jobProfile.classProgression.battleThresholds[4];
  let fields=projectGame(g).roster.find(a=>a.id==='nio').fieldAbilities.filter(s=>s.id==='ambush');
  assert.equal(fields.length,1);assert.equal(fields[0].commandGroup,'scouting');
  g.award(0,g.data.system.xpBase*7*8,['sera']);
  assert.equal(permission(g.data,g.state,'sera','lay_to_rest','battle.skill').classLevel,undefined);
  assert.equal(g.skills('sera').filter(id=>id==='lay_to_rest').length,1);
  g.award(0,g.data.system.xpBase*3*4,['nio']);
  fields=projectGame(g).roster.find(a=>a.id==='nio').fieldAbilities.filter(s=>s.id==='ambush');
  assert.equal(fields.length,1);assert.equal(fields[0].commandGroup,'personal_nio');roundtrip(g);
});

for(const mode of ['classic','frontline'])test(`${mode}: the tenth real weapon action learns a new art for the next turn, including mid-battle load`,()=>{
  const g=game();equip(g,'ada','iron_sword');battle(g,mode);
  const startingMp=g.state.actors.ada.mp;
  for(let n=1;n<=9;n++){
    attack(g);assert.equal(weaponProficiency(g.state,'ada','sword'),n);
    assert.ok(!g.skills('ada').includes('weapon_sword_cut'));
  }
  roundtrip(g);attack(g);
  assert.equal(weaponProficiency(g.state,'ada','sword'),10);
  assert.ok(g.skills('ada').includes('weapon_sword_cut'));
  assert.equal(g.state.actors.ada.skillProgress.attack.uses,10);
  assert.equal(g.state.actors.ada.skillProgress.weapon_sword_cut,undefined);
  assert.equal(g.state.actors.ada.mp,startingMp);
  assert.ok(!g.state.battle.buffs.some(b=>b.id==='weapon_cut_guard'));
  attack(g,'ada','weapon_sword_cut');
  assert.equal(weaponProficiency(g.state,'ada','sword'),11);
  assert.equal(g.state.actors.ada.skillProgress.weapon_sword_cut.uses,1);
  assert.equal(g.state.actors.ada.learnedSkills.filter(id=>id==='weapon_sword_cut').length,1);
  roundtrip(g);
});

test('the shipped spark has three soft onsets and bends upward through the third note',()=>{
  const wav=readFileSync(new URL('../'+data.assets.audio.se_skill_spark,import.meta.url));
  const rate=wav.readUInt32LE(24), pcm=wav.indexOf('data',36)+8;
  // On the sustained note, positive zero crossings measure pitch over equal 40 ms windows.
  function windowAt(ms,lengthMs=40){
    const start=Math.round(rate*ms/1000), end=start+Math.round(rate*lengthMs/1000);
    let crossings=0,energy=0,previous=start ? wav.readInt16LE(pcm+2*(start-1)) : 0;
    for(let i=start;i<end;i++){
      const sample=wav.readInt16LE(pcm+2*i);
      if(previous<=0 && sample>0)crossings++;
      energy+=sample*sample;
      previous=sample;
    }
    return {crossings,energy};
  }
  for(const start of [0,87,178]){
    const attack=windowAt(start,5),body=windowAt(start+28,5);
    assert.ok(body.energy>0 && attack.energy<body.energy*.05,'note fades in before reaching its sustained level');
  }
  const onset=windowAt(202),middle=windowAt(360),ending=windowAt(520);
  assert.ok(middle.crossings>onset.crossings*1.12);
  assert.ok(ending.crossings>middle.crossings*1.12);
  assert.ok(ending.energy>onset.energy*.03,'rising tone remains audible');
  // At 570 ms the oscillator stops. Measure the room return well beyond its release.
  const earlyReturn=windowAt(645),lateReturn=windowAt(1060);
  assert.equal(wav.readUInt32LE(pcm-4)/2,Math.round(rate*1.53));
  assert.ok(earlyReturn.energy>ending.energy*.04,'room return is audible on its own');
  assert.ok(lateReturn.energy>ending.energy*.0005 && lateReturn.energy<earlyReturn.energy*.2,
    'reflections persist and decay after the oscillator has stopped');
});

const sparkCues=g=>g.feedback.events.filter(event=>event.sound==='se_skill_spark');
for(const mode of ['classic','grid','frontline']){
  test(`${mode}: the first spark uses the shipped Pepekoon recording before impact`,()=>{
    const g=game();
    g.data.game.battle.gridEnabled=true;
    equip(g,'ada','iron_sword');battle(g,mode);turn(g,'ada');
    assert.equal(g.state.battle.mode,mode);
    const actor=g.state.actors.ada;
    actor.weaponTypeUses={sword:14};actor.learnedSkills=['weapon_sword_cut'];g.random=()=>.02;
    attack(g);
    const events=projectGame(g).feedback.events;
    const cue=events.filter(event=>event.sound?.url==='assets/audio/skill-spark/v7/se_skill_spark.wav');
    assert.equal(cue.length,1);
    assert.ok(actor.learnedSkills.includes('spark_sword_flash'));
    assert.deepEqual(cue[0].targets.map(target=>target.key),['actor:ada']);
    assert.ok(events.some(event=>event.phase==='impact' && event.at>cue[0].at));
    attack(g);assert.equal(sparkCues(g).length,0);
  });
  test(`${mode}: first spark plays once before the original attack lands, including a multi-hit action`,()=>{
    const g=createSkillSparkTrial(data,mode,'b'),actor=g.state.actors.ada,mp=actor.mp;
    assert.equal(g.state.battle.mode,mode);
    g.data={...g.data,skills:{...g.data.skills,attack:{...g.data.skills.attack,hitCount:3}}};
    g.random=()=>.02;
    attack(g);
    assert.ok(actor.learnedSkills.includes('spark_sword_flash'));
    const cues=sparkCues(g);assert.equal(cues.length,1);
    assert.deepEqual(cues[0].targets.map(t=>t.key),['actor:ada']);
    const hits=g.feedback.events.filter(e=>e.phase==='impact'&&e.source?.key==='actor:ada');
    assert.equal(hits.length,3);assert.ok(hits.every(e=>e.at>cues[0].at));
    assert.equal(actor.mp,mp);assert.equal(actor.skillProgress.attack.uses,1);
    assert.equal(actor.skillProgress.spark_sword_flash,undefined);
    const projected=projectGame(g).feedback.events.find(e=>e.sound?.url?.endsWith('se_skill_spark_b.wav'));
    assert.equal(projected?.at,cues[0].at);
    roundtrip(g);assert.equal(sparkCues(g).length,0);
    attack(g);assert.equal(sparkCues(g).length,0);
  });
  test(`${mode}: practice, a failed spark and a rejected action have no spark cue`,()=>{
    const g=createSkillSparkTrial(data,mode,'e'),a=g.state.actors.ada;
    a.weaponTypeUses.sword=9;a.learnedSkills=[];g.random=()=>.5;
    assert.equal(g.dispatch({type:'battle',action:'skill',skill:'spark_sword_flash',target:'enemy_0'}),false);
    assert.equal(sparkCues(g).length,0);assert.equal(a.weaponTypeUses.sword,9);
    attack(g);assert.ok(a.learnedSkills.includes('weapon_sword_cut'));assert.equal(sparkCues(g).length,0);
    a.weaponTypeUses.sword=14;attack(g);assert.equal(a.weaponTypeUses.sword,15);
    assert.ok(!a.learnedSkills.includes('spark_sword_flash'));assert.equal(sparkCues(g).length,0);
  });
  test(`${mode}: each candidate reaches the same first-turn spark in the isolated audition`,()=>{
    const original=data.assets.audio.se_skill_spark;
    for(const id of ['a','b','c','d','e']){
      const g=createSkillSparkTrial(data,mode,id);
      attack(g);assert.equal(sparkCues(g).length,1);
      assert.ok(projectGame(g).feedback.events.some(e=>e.sound?.url?.endsWith('se_skill_spark_'+id+'.wav')));
    }
    assert.equal(data.assets.audio.se_skill_spark,original);
  });
}

test('multiple hits advance the weapon once and add only one eligible spark roll',()=>{
  const run=uses=>{
    const g=game();g.data.skills.attack.hitCount=3;equip(g,'ada','iron_sword');battle(g);turn(g,'ada');
    const a=g.state.actors.ada;a.weaponTypeUses={sword:uses};a.learnedSkills=['weapon_sword_cut'];
    let rolls=0;g.random=()=>{rolls++;return .5;};attack(g);
    assert.equal(weaponProficiency(g.state,'ada','sword'),uses+1);
    assert.equal(a.skillProgress.attack.uses,1);assert.ok(!a.learnedSkills.includes('spark_sword_flash'));
    return rolls;
  };
  assert.equal(run(14)-run(13),1);
});

test('a reflected spell records its original cast once and does not create another use',()=>{
  const g=game();g.data.encounters.learning_trial.enemies=['slime_15_mirror'];
  g.award(0,3600,['il']);equip(g,'il','staff');battle(g);turn(g,'il');
  const mirror=g.state.battle.enemies[0],a=g.state.actors.il;
  mirror.tactics.phase='mirror';const hp=a.hp,enemyHp=mirror.hp;
  attack(g,'il','fire');
  assert.ok(a.hp<hp);assert.equal(mirror.hp,enemyHp);
  assert.equal(a.skillProgress.fire.uses,1);assert.equal(weaponProficiency(g.state,'il','staff'),1);
  assert.ok(g.state.battle.log.some(text=>text.includes('鏡面に術が跳ね返った')));
});

test('a real frontline automatic counterattack does not train, learn or count a skill use',()=>{
  const g=game();g.data.enemies.learning_dummy.ai=[{priority:1,skill:'attack',target:'weakest'}];
  g.data.skills.attack.effects=[{type:'damage',element:'physical',amount:1}];
  g.data.encounters.learning_trial.frontlineReactions={'actor:ada':[{on:'onHit',skill:'attack',cancelRemaining:false}]};
  equip(g,'ada','iron_sword');battle(g,'frontline');
  const b=g.state.battle,a=g.state.actors.ada;a.hp=10;a.weaponTypeUses={sword:9};
  b.turnQueue=['enemy:enemy_0',...g.state.members.map(id=>'actor:'+id)];b.turnIndex=0;b.acted=[];
  const hp=a.hp,enemyHp=b.enemies[0].hp;
  assert.ok(g.dispatch({type:'battle.step'}),g.state.notice);
  assert.ok(a.hp<hp);assert.ok(b.enemies[0].hp<enemyHp);
  assert.equal(weaponProficiency(g.state,'ada','sword'),9);
  assert.equal(a.skillProgress?.attack,undefined);assert.ok(!a.learnedSkills?.includes('weapon_sword_cut'));
  assert.ok(b.frontline.events.some(e=>e.type==='reaction'&&e.unit==='actor:ada')||b.log.some(line=>line.includes('反応')));
});

test('spark trials require the threshold, trigger, equipped weapon and an ordinary battle action',()=>{
  const g=game();equip(g,'ada','iron_sword');battle(g);
  const a=g.state.actors.ada;a.learnedSkills=['weapon_sword_cut'];a.weaponTypeUses={sword:14};
  let rolls=0;g.random=()=>{rolls++;return .9;};
  learnAfterAction(g,'ada','attack');assert.equal(rolls,0);
  a.weaponTypeUses.sword=15;
  learnAfterAction(g,'ada','guard');learnAfterAction(g,'ada','attack',{secondary:true});learnAfterAction(g,'ada','attack',{itemId:'potion'});
  learnAfterAction(g,'ren','attack');assert.equal(rolls,0);
  a.equipment.weapon='hand_axe';learnAfterAction(g,'ada','attack');assert.equal(rolls,0);a.equipment.weapon='iron_sword';
  const b=g.state.battle;g.state.battle=null;learnAfterAction(g,'ada','attack');assert.equal(rolls,0);g.state.battle=b;
  learnAfterAction(g,'ada','attack');assert.equal(rolls,1);assert.ok(!a.learnedSkills.includes('spark_sword_flash'));
});

test('very high practice and repeated failed rolls never guarantee a spark; a success is committed once',()=>{
  const g=game();equip(g,'ada','iron_sword');battle(g);
  const a=g.state.actors.ada;a.learnedSkills=['weapon_sword_cut'];a.weaponTypeUses={sword:100000};
  let rolls=0,value=.99;g.random=()=>{rolls++;return value;};
  for(let n=0;n<250;n++){a.weaponTypeUses.sword++;assert.deepEqual(learnAfterAction(g,'ada','attack'),[]);}
  assert.equal(rolls,250);assert.ok(!a.learnedSkills.includes('spark_sword_flash'));
  value=.04;assert.deepEqual(learnAfterAction(g,'ada','attack'),[]);
  value=.039;assert.deepEqual(learnAfterAction(g,'ada','attack'),['spark_sword_flash']);
  assert.equal(rolls,252);
  for(let n=0;n<5;n++)assert.deepEqual(learnAfterAction(g,'ada','attack'),[]);
  assert.equal(rolls,252);assert.equal(a.learnedSkills.filter(id=>id==='spark_sword_flash').length,1);
  roundtrip(g);assert.ok(g.skills('ada').includes('spark_sword_flash'));
});

test('projection, skill menus, saving, loading and unrelated actions do not roll for a spark',()=>{
  const g=game();equip(g,'ada','iron_sword');battle(g);
  g.state.actors.ada.weaponTypeUses={sword:1000};g.state.actors.ada.learnedSkills=['weapon_sword_cut'];
  let rolls=0;g.random=()=>{rolls++;return 0;};
  for(let i=0;i<3;i++){projectGame(g);g.skills('ada');roundtrip(g);learnAfterAction(g,'ada','guard');}
  assert.equal(rolls,0);assert.ok(!g.skills('ada').includes('spark_sword_flash'));
  learnAfterAction(g,'ada','attack');assert.equal(rolls,1);assert.ok(g.skills('ada').includes('spark_sword_flash'));
});

test('a weapon-specific spellblade art requires its named weapon and class while preserving its learned history',()=>{
  const g=game(),a=g.state.actors.ada,id='watergate_spellblade';
  equip(g,'ada','exp_t2_sword');a.weaponTypeUses={sword:100};a.skillCounters={weapons:{exp_t2_sword:20}};a.learnedSkills=['weapon_sword_cut'];
  learnAfterAction(g,'ada','attack');assert.ok(!a.learnedSkills.includes(id),'wrong class');
  assert.ok(g.dispatch({type:'job.change',actor:'ada',job:'spellblade'}));
  a.skillCounters.weapons.exp_t2_sword=19;learnAfterAction(g,'ada','attack');assert.ok(!a.learnedSkills.includes(id),'named-weapon count is independent of total sword uses');
  a.skillCounters.weapons.exp_t2_sword=20;equip(g,'ada','iron_sword');learnAfterAction(g,'ada','attack');assert.ok(!a.learnedSkills.includes(id),'wrong sword');
  equip(g,'ada','exp_t2_sword');assert.deepEqual(learnAfterAction(g,'ada','attack'),[id]);
  assert.ok(permission(g.data,g.state,'ada',id,'battle.skill'));assert.equal(costProblem(g.data,g.state,'ada',g.data.skills[id]),'');
  equip(g,'ada','iron_sword');assert.ok(costProblem(g.data,g.state,'ada',g.data.skills[id]));
  assert.ok(g.dispatch({type:'job.change',actor:'ada',job:'warrior'}));assert.equal(permission(g.data,g.state,'ada',id,'battle.skill'),null);
  assert.ok(a.learnedSkills.includes(id));roundtrip(g);
  assert.ok(g.dispatch({type:'job.change',actor:'ada',job:'spellblade'}));equip(g,'ada','exp_t2_sword');
  assert.ok(g.skills('ada').includes(id));assert.equal(g.state.actors.ada.skillCounters.weapons.exp_t2_sword,20);
  assert.deepEqual(learnAfterAction(g,'ada','attack'),[]);
  g.data.enemies.learning_dummy.resist={physical:1,water:0};
  battle(g);turn(g,'ada');assert.ok(battleSkillPlan(g,'ada',id,'enemy_0').ok);
  const enemy=g.state.battle.enemies[0],hp=enemy.hp;
  attack(g,'ada',id);
  assert.ok(enemy.hp<hp,'water immunity leaves the physical share of the sword strike');
  assert.equal(g.state.actors.ada.skillCounters.weapons.exp_t2_sword,21);
  assert.equal(weaponProficiency(g.state,'ada','sword'),101);
  assert.ok(g.state.actors.ada.statuses.includes('water_infusion'));roundtrip(g);
});

test('personal learning and usage honor allowedActors even when another character can equip the same weapon',()=>{
  const g=game(),id='personal_practice';
  g.data.skills[id]={...structuredClone(g.data.skills.weapon_sword_cut),name:'個人の剣技',allowedActors:['ada'],learn:{mode:'practice',weaponType:'sword',uses:1}};
  assert.ok(g.dispatch({type:'job.change',actor:'nio',job:'warrior'}));
  for(const actor of ['ada','nio']){equip(g,actor,'iron_sword');g.state.actors[actor].weaponTypeUses={sword:1};}
  assert.deepEqual(learnAfterAction(g,'nio','attack'),[]);
  assert.deepEqual(learnAfterAction(g,'ada','attack'),[id]);assert.ok(g.skills('ada').includes(id));
  g.state.actors.nio.learnedSkills=[id];assert.equal(permission(g.data,g.state,'nio',id,'battle.skill'),null);
  assert.ok(!g.skills('nio').includes(id));
  delete g.state.actors.nio.learnedSkills;
  assert.ok(g.dispatch({type:'job.change',actor:'ada',job:'knight'}));assert.ok(g.skills('ada').includes(id));
  roundtrip(g);
});

test('ordinary learned weapon arts retain skill level and practice through job changes and equipment changes',()=>{
  const g=game();equip(g,'ada','iron_sword');const a=g.state.actors.ada;
  a.weaponTypeUses={sword:10};assert.deepEqual(learnAfterAction(g,'ada','attack'),['weapon_sword_cut']);
  a.skillProgress={weapon_sword_cut:{level:2,uses:20}};roundtrip(g);
  assert.ok(g.dispatch({type:'job.change',actor:'ada',job:'mage'}));
  assert.ok(g.skills('ada').includes('weapon_sword_cut'));
  assert.ok(costProblem(g.data,g.state,'ada',g.data.skills.weapon_sword_cut));
  assert.ok(g.dispatch({type:'job.change',actor:'ada',job:'knight'}));equip(g,'ada','exp_t1_sword');
  assert.equal(costProblem(g.data,g.state,'ada',g.data.skills.weapon_sword_cut),'');
  assert.equal(weaponProficiency(g.state,'ada','sword'),10);
  assert.deepEqual(g.state.actors.ada.skillProgress.weapon_sword_cut,{level:2,uses:20});roundtrip(g);
});

test('character XP alone cannot unlock rearguard; eight completed class battles do',()=>{
  const g=game();g.award(0,100000,['ada']);
  assert.ok(g.state.actors.ada.level>2);assert.equal(classLevel(g.data,g.state,'ada'),1);
  assert.ok(!g.skills('ada').includes('class_rearguard'));
  for(let n=1;n<=8;n++){
    battle(g);g.finishBattle('escape',true);
    assert.equal(classBattleCount(g.state,'ada','warrior'),n);
    assert.equal(g.skills('ada').includes('class_rearguard'),n===8);
  }
  assert.equal(classLevel(g.data,g.state,'ada'),2);roundtrip(g);
});

test('legacy class permissions retain shipped old grants but never add the newly authored rearguard',()=>{
  const g=game();g.award(0,3600,['ada']);
  const old=JSON.parse(g.save());for(const actor of Object.values(old.state.actors))delete actor.classBattles;
  g.load(JSON.stringify(old));
  assert.ok(g.state.actors.ada.legacyJobSkills.warrior.includes('battle_cry'));
  assert.ok(!g.state.actors.ada.legacyJobSkills.warrior.includes('class_rearguard'));
  assert.ok(!g.skills('ada').includes('class_rearguard'));
  assert.equal(classBattleCount(g.state,'ada','warrior'),0);assert.equal(classLevel(g.data,g.state,'ada'),1);roundtrip(g);
});

test('legacy migration does not repair explicitly malformed permissions and failed load preserves live state',()=>{
  const g=game();g.award(0,3600,['ada']);const base=JSON.parse(g.save());
  for(const value of [null,[],{warrior:[]},{warrior:['class_rearguard']},{unknown:['power']},{warrior:['power','power']}]){
    const old=structuredClone(base);delete old.state.actors.ada.classBattles;old.state.actors.ada.legacyJobSkills=value;
    const before=g.save();assert.throws(()=>g.load(JSON.stringify(old)),undefined,JSON.stringify(value));assert.equal(g.save(),before);
  }
});

test('learned skill saves reject duplicates, unknown skills and abilities without a learning definition',()=>{
  const g=game(),base=JSON.parse(g.save());
  for(const value of [null,{},['missing'],['guard'],['weapon_sword_cut','weapon_sword_cut']]){
    const bad=structuredClone(base);bad.state.actors.ada.learnedSkills=value;
    assert.ok(skillLearningStateErrors(g.data,bad.state).length);assert.ok(validateSave(bad,g.data).length);
    const before=g.save();assert.throws(()=>g.load(JSON.stringify(bad)));assert.equal(g.save(),before);
  }
});

test('spark definitions require a fixed non-certain chance and reject guaranteed, nested and pity conditions',()=>{
  assert.deepEqual(skillLearningDefinitionErrors(data),[]);
  const patches=[{chance:1},{chance:0},{chance:-.1},{chance:'0.04'},{chance:NaN},{pity:20},{guaranteedAt:200},
    {all:[{uses:100}]},{any:[{uses:100}]},{skills:[]},{skills:['missing']},{skills:['attack','attack']},
    {uses:0},{uses:1.5},{weapon:'iron_sword'},{weaponType:'unknown'}];
  for(const patch of patches){
    const d=structuredClone(data);Object.assign(d.skills.spark_sword_flash.learn,patch);
    assert.ok(skillLearningDefinitionErrors(d).length,JSON.stringify(patch));
  }
});

for(const source of ['job','personal','common','actor','shop'])test(`a spark skill cannot also have a guaranteed ${source} acquisition route`,()=>{
  const d=structuredClone(data),id='spark_sword_flash';
  if(source==='job')d.jobs.warrior.grants.push({...d.jobs.warrior.grants[0],skill:id});
  if(source==='personal')d.jobProfile.personalSkills.ada[id]=10;
  if(source==='common')d.jobProfile.commonSkills.push(id);
  if(source==='actor')(d.actors.ada.skills??=[]).push(id);
  if(source==='shop')d.expedition.products[id]={price:1};
  assert.ok(skillLearningDefinitionErrors(d).some(message=>message.includes('確定習得経路')));
});

test('learning definitions reject unknown or duplicate personal/class eligibility',()=>{
  for(const patch of [{allowedActors:[]},{allowedActors:['missing']},{allowedActors:['ada','ada']},{allowedJobs:[]},{allowedJobs:['missing']},{allowedJobs:['warrior','warrior']}]){
    const d=structuredClone(data);Object.assign(d.skills.weapon_sword_cut,patch);
    assert.ok(skillLearningDefinitionErrors(d).length,JSON.stringify(patch));
  }
});
