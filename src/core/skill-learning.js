import {isRecord} from './expression.js';
import {weaponProficiency} from './skill-progression.js';

const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o??{},k);
const integer=(n,min=0,max=1e9)=>Number.isInteger(n)&&n>=min&&n<=max;
const uniqueStrings=v=>Array.isArray(v)&&v.length>0&&new Set(v).size===v.length&&v.every(x=>typeof x==='string');

// Learning, command placement and permission are separate axes. A weapon art
// may therefore require both a particular job and a particular weapon.
export function skillUseRestriction(data,state,actorId,skill){
  const actor=state.actors[actorId];
  if(!actor)return '人物がありません。';
  if(skill.allowedActors&&!skill.allowedActors.includes(actorId))return 'この人物の固有技能ではありません。';
  if(skill.allowedJobs&&!skill.allowedJobs.includes(actor.job))return '対応するクラスに就いてください。';
  return '';
}

export function learnedSkillGrants(data,state,actorId){
  return (state.actors[actorId]?.learnedSkills??[]).flatMap(id=>{
    const skill=own(data.skills,id)?data.skills[id]:null;
    if(!skill?.learn||skillUseRestriction(data,state,actorId,skill))return [];
    return [{skill:id,level:1,api:'battle.skill',target:skill.target,
      maxTargets:skill.maxTargets??1,lifetime:'equipped',...(skill.commandGroup?{commandGroup:skill.commandGroup}:{})}];
  });
}

function practicedUses(state,actorId,learning){
  return learning.weapon
    ? state.actors[actorId]?.skillCounters?.weapons?.[learning.weapon]??0
    : weaponProficiency(state,actorId,learning.weaponType);
}

// Call only once after an actually committed player action. There is no pity
// counter, guaranteed roll, training purchase or deterministic fallback for a
// spark skill. Projection/save/load never calls this function.
export function learnAfterAction(engine,actorId,skillId,{itemId,secondary=false}={}){
  const {data,state}=engine,actor=state.actors[actorId];
  if(secondary||!actor||!state.members.includes(actorId))return [];
  const equipped=actor.equipment?.weapon,weaponType=data.items[equipped]?.equipmentType;
  const gained=[];
  for(const [id,spec] of Object.entries(data.skills)){
    const rule=spec.learn;
    if(!rule||actor.learnedSkills?.includes(id)||skillUseRestriction(data,state,actorId,spec))continue;
    if(rule.weapon&&rule.weapon!==equipped||rule.weaponType&&rule.weaponType!==weaponType)continue;
    if(spec.weaponTypes&&!spec.weaponTypes.includes(weaponType)||spec.equippedItem&&!Object.values(actor.equipment??{}).includes(spec.equippedItem))continue;
    if(practicedUses(state,actorId,rule)<rule.uses)continue;
    if(rule.mode==='spark'){
      if(!state.battle||itemId||!rule.skills.includes(skillId)||engine.random()>=rule.chance)continue;
    }
    (actor.learnedSkills??=[]).push(id);
    gained.push(id);
    const message=`${data.actors[actorId].name}は${spec.name}を${rule.mode==='spark'?'閃いた':'習得した'}！`;
    engine.log(message);
    if(state.battle)state.battle.log.push(message);
    else engine.notify(message);
  }
  return gained;
}

// Old saves did not record class battles. Preserve the permissions that the
// previous person-level table granted, while starting genuine battle counts at
// zero. Never invent battle history from character level or XP.
export function migrateLegacyClassSkills(data,state){
  if(!data.jobProfile?.classProgression||!isRecord(state?.actors))return false;
  let changed=false;
  for(const actor of Object.values(state.actors)){
    if(!isRecord(actor)||actor.classBattles!==undefined)continue;
    // Never replace an explicitly supplied value; the save validator must be
    // able to reject malformed compatibility permissions.
    if(actor.legacyJobSkills===undefined){
      const legacy={};
      for(const [jobId,job] of Object.entries(data.jobs??{})){
        const skills=job.grants.filter(g=>g.classLevel!==undefined&&g.legacyActorLevel!==undefined&&g.legacyActorLevel<=actor.level).map(g=>g.skill);
        if(skills.length)legacy[jobId]=[...new Set(skills)];
      }
      if(Object.keys(legacy).length)actor.legacyJobSkills=legacy;
    }
    actor.classBattles={};
    changed=true;
  }
  return changed;
}

export function skillLearningDefinitionErrors(data){
  const errors=[],fail=(id,text)=>errors.push(`${id}: ${text}`);
  for(const [id,skill] of Object.entries(data.skills??{})){
    for(const [field,definitions] of [['allowedJobs',data.jobs],['allowedActors',data.actors]]){
      if(skill[field]!==undefined&&(!uniqueStrings(skill[field])||skill[field].some(k=>!own(definitions,k))))fail(id,'使用資格の参照不正');
    }
    const rule=skill.learn;if(rule===undefined)continue;
    if(!isRecord(rule)||!['practice','spark'].includes(rule.mode)){
      fail(id,'習得方式不正');continue;
    }
    const allowed=rule.mode==='spark'?['mode','weaponType','weapon','uses','skills','chance']:['mode','weaponType','weapon','uses'];
    if(Object.keys(rule).some(k=>!allowed.includes(k))||!integer(rule.uses,1)||own(rule,'weapon')===own(rule,'weaponType'))fail(id,'習得条件不正');
    if(own(rule,'weapon')&&(!own(data.items,rule.weapon)||data.items[rule.weapon].slot!=='weapon'))fail(id,'習得武器の参照不正');
    if(own(rule,'weaponType')&&!data.jobProfile?.equipmentTypes?.weapon?.includes(rule.weaponType))fail(id,'習得武器種の参照不正');
    if(rule.mode==='spark'){
      if(!Number.isFinite(rule.chance)||rule.chance<=0||rule.chance>=1||!uniqueStrings(rule.skills)||rule.skills.some(k=>!own(data.skills,k)))fail(id,'閃きは実行契機と0より大きく1未満の固定確率が必要です');
      const granted=Object.values(data.jobs??{}).some(j=>j.grants.some(g=>g.skill===id))
        ||Object.values(data.jobProfile?.personalSkills??{}).some(s=>own(s,id))
        ||data.jobProfile?.commonSkills?.includes(id)
        ||Object.values(data.actors??{}).some(a=>a.skills?.includes(id));
      const sold=own(data.expedition?.products,id);
      if(granted||sold)fail(id,'閃き専用技能に確定習得経路を指定できません');
    }
  }
  return errors;
}

export function skillLearningStateErrors(data,state){
  const errors=[],fail=()=>errors.push('習得技能・旧版職業技能の保存状態不正');
  for(const actor of Object.values(state.actors??{})){
    if(!isRecord(actor))continue;
    if(actor.learnedSkills!==undefined&&(!Array.isArray(actor.learnedSkills)||new Set(actor.learnedSkills).size!==actor.learnedSkills.length||actor.learnedSkills.some(id=>!own(data.skills,id)||!data.skills[id].learn)))fail();
    if(actor.legacyJobSkills!==undefined){
      if(!isRecord(actor.legacyJobSkills)){fail();continue;}
      for(const [job,ids] of Object.entries(actor.legacyJobSkills)){
        if(!own(data.jobs,job)||!uniqueStrings(ids)||ids.some(id=>!data.jobs[job].grants.some(g=>g.skill===id&&g.classLevel!==undefined&&g.legacyActorLevel!==undefined&&g.legacyActorLevel<=actor.level)))fail();
      }
    }
  }
  return errors;
}
