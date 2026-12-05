import {abilityCategory} from './ability-category.js';
import {isRecord} from './expression.js';

// A command is a place in the menu. It is not the source of a skill or a
// permission to use it, and must never change its mechanical ability category.
export const BASIC_BATTLE_SKILLS=Object.freeze(['attack','guard']);
const basic=new Set(BASIC_BATTLE_SKILLS);
const defaults={magic:{name:'魔法',order:60},skills:{name:'技',order:70}};
const owns=(object,key)=>Object.hasOwn(object??{},key);
export function commandGroupDefinition(data,id,overrides={}){
  const personal=Object.values(data.jobProfile?.personalCommands??{}).find(command=>command.id===id);
  const value={...(defaults[id]??{}),...(data.jobProfile?.commandGroups?.[id]??{}),...(personal??{}),...overrides};
  return {id,name:value.name??id,order:Number.isFinite(value.order)?value.order:50};
}
export function skillCommand(data,state,actorId,skillId,{grant,field=false,skill}={}){
  if(basic.has(skillId)&&!field)return null;
  const profile=data.jobProfile??{},spec=skill??(field?data.fieldAbilities?.[skillId]:data.skills?.[skillId])??{};
  const explicit=grant?.commandGroup??spec.commandGroup;
  if(explicit)return commandGroupDefinition(data,explicit);
  if(owns(profile.personalSkills?.[actorId],skillId)){
    const personal=profile.personalCommands?.[actorId]??{id:`personal_${actorId}`,name:`${data.actors?.[actorId]?.name??actorId}の技`,order:80};
    return commandGroupDefinition(data,personal.id,personal);
  }
  if(abilityCategory(skillId,field)==='magic')return commandGroupDefinition(data,'magic');
  const job=data.jobs?.[state.actors?.[actorId]?.job],id=job?.commandGroups?.find(id=>id!=='magic')??'skills';
  return commandGroupDefinition(data,id);
}
export function skillCommandFields(data,state,actorId,skillId,options){
  const command=skillCommand(data,state,actorId,skillId,options);
  return {commandGroup:command?.id??null,commandName:command?.name??'',commandOrder:command?.order??0};
}
export function skillCommandGroups(data,state,actorId,skills){
  const groups=new Map();
  const add=(command,declared=false)=>{
    let group=groups.get(command.id);
    if(!group){group={...command,skills:[],available:false,declared};groups.set(command.id,group);}
    if(declared)group.declared=true;
    return group;
  };
  const job=data.jobs?.[state.actors?.[actorId]?.job];
  for(const id of job?.commandGroups??[])add(commandGroupDefinition(data,id),true);
  const personal=data.jobProfile?.personalCommands?.[actorId];
  if(personal)add(commandGroupDefinition(data,personal.id,personal),true);
  for(const skill of skills){
    if(basic.has(skill.id))continue;
    const command=skill.commandGroup?commandGroupDefinition(data,skill.commandGroup,{...(skill.commandName?{name:skill.commandName}:{}),...(Number.isFinite(skill.commandOrder)?{order:skill.commandOrder}:{})}):skillCommand(data,state,actorId,skill.id,{field:skill.field===true,skill});
    if(!command)continue;
    const group=add(command);
    if(!group.skills.includes(skill.id))group.skills.push(skill.id);
    if(skill.enabled!==false)group.available=true;
  }
  return [...groups.values()].sort((a,b)=>a.order-b.order);
}

export function skillCommandErrors(data){
  const errors=[],profile=data.jobProfile??{},fail=(path,message)=>errors.push(`skill commands ${path}: ${message}`);
  const reserved=new Set(['prototype','constructor','__proto__','attack','guard','items','escape','move','basic']);
  const validId=id=>typeof id==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(id)&&!reserved.has(id);
  const descriptor=(value,keys,path)=>{
    if(!isRecord(value)||Object.keys(value).some(key=>!keys.includes(key))||typeof value.name!=='string'||!value.name.trim()||value.order!==undefined&&(!Number.isInteger(value.order)||value.order<0||value.order>1e9))fail(path,'コマンド項の名称・順序・項目が不正です');
  };
  const global=new Set(Object.keys(defaults)),personalIds=new Set();
  if(profile.commandGroups!==undefined){
    if(!isRecord(profile.commandGroups))fail('profile.commandGroups','コマンド定義は辞書で指定してください');
    else for(const [id,value] of Object.entries(profile.commandGroups)){
      if(!validId(id))fail(`profile.commandGroups.${id}`,'コマンドIDが不正または予約済みです');
      descriptor(value,['name','order'],`profile.commandGroups.${id}`);global.add(id);
    }
  }
  if(profile.personalCommands!==undefined){
    if(!isRecord(profile.personalCommands))fail('profile.personalCommands','人物固有項は辞書で指定してください');
    else for(const [actor,value] of Object.entries(profile.personalCommands)){
      const at=`profile.personalCommands.${actor}`;
      if(!owns(data.actors,actor))fail(at,'人物の参照がありません');
      descriptor(value,['id','name','order'],at);
      if(!validId(value?.id)||global.has(value?.id)||personalIds.has(value?.id))fail(at,'人物固有項のIDが不正または重複しています');
      if(typeof value?.id==='string')personalIds.add(value.id);
    }
  }
  const references=new Set([...global,...personalIds]);
  const reference=(id,path)=>{if(!validId(id)||!references.has(id))fail(path,'コマンド項の参照がありません');};
  for(const [id,job] of Object.entries(data.jobs??{})){
    if(!isRecord(job)){fail(`jobs.${id}`,'職業定義が不正です');continue;}
    if(job.commandGroups!==undefined){
      const list=job.commandGroups;
      if(!Array.isArray(list)||!list.length||new Set(list).size!==list.length||list.some(group=>!validId(group)||!global.has(group)))fail(`jobs.${id}.commandGroups`,'現職のコマンド項が不正・重複・未定義です');
    }
    for(const [index,grant] of (Array.isArray(job.grants)?job.grants:[]).entries())if(grant?.commandGroup!==undefined)reference(grant.commandGroup,`jobs.${id}.grants[${index}]`);
  }
  for(const type of ['skills','fieldAbilities'])for(const [id,skill] of Object.entries(data[type]??{}))if(skill?.commandGroup!==undefined)reference(skill.commandGroup,`${type}.${id}`);
  return errors;
}
