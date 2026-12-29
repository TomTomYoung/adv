import {siteStats} from './flame.js';
import {mealStats} from './fire-battle.js';
import {expeditionFieldPlan,applyExpeditionField} from './expedition-field.js';
import {EXPEDITION_FIELD_APIS} from './expedition-field-apis.js';
import {purchasedGrants} from './expedition.js';
import {effectiveSkill,recordSkillUse,skillLevel} from './skill-levels.js';
import {scoutingPlan,applyScouting} from './scouting.js';
import {SCOUT_APIS} from './scout-apis.js';
import {statusStats,removeStatus,statusAbilityReason} from './status-effects.js';
import {dungeonEquipmentStats,dungeonFieldPlan,dungeonAction,dungeonActorStats,dungeonGrants,dungeonAbilityReason,dungeonBuffs,dungeonFloodLevel} from './dungeons.js';
import {dungeonInterior} from './world.js';
import {unequipGear} from './equipment.js';
import {fireSkillPlan,kindlePortable} from './systems/fire-network.js';
import {buffStats} from './buffs.js';
import {classLevel} from './skill-progression.js';
import {learnedSkillGrants,skillUseRestriction,learnAfterAction} from './skill-learning.js';
export const STAT_KEYS=['hp','mp','str','vit','agi','int'];
export const FIELD_APIS=new Set(['map.reveal','inventory.convert','fire.kindling','wall.break','archive.unlock','party.heal','voxel.traverse','water.traverse','party.dry',...SCOUT_APIS,...EXPEDITION_FIELD_APIS]);
export const SKILL_EFFECTS=new Set(['damage','heal','guard','status','cleanse','drain_mp','restore_mp','buff','cover','analyze','repel','stun','lay_to_rest','set_trap','disarm_trap','trigger_trap','medicine','purge_undead','frontline_remove','frontline_knockback']);
const owns=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj??{},key);
export const actorJob=(data,state,id)=>data.jobs?.[state.actors[id]?.job]??null;
export const passives=(data,state,id)=>actorJob(data,state,id)?.passives??{};
export function actorStats(data,state,id,battle=true){
  const actor=state.actors[id],def=data.actors[id];
  if(!actor||!def)throw new Error(`不明な隊員: ${id}`);
  const stats={...def.stats};
  if(data.jobs){
    const job=actorJob(data,state,id);if(!job)throw new Error(`不明な職業: ${actor.job}`);
    for(const key of STAT_KEYS){
      let growth=0;
      for(const [history,count] of Object.entries(actor.growthHistory??{})){
        const rate=history==='legacy'?data.jobProfile.legacyGrowth:data.jobs[history]?.growth;
        if(!rate)throw new Error(`不明な成長履歴: ${history}`);
        growth+=(rate[key]??0)*count;
      }
      // Round once, after summing fractional growth across jobs.
      stats[key]+=(Math.floor(growth+1e-9)+(job.stats[key]??0));
    }
  }else for(const [key,rate] of Object.entries(data.system.growth))stats[key]=(stats[key]??0)+rate*(actor.level-1);
  for(const [slot,item] of Object.entries(actor.equipment))for(const [key,amount] of Object.entries(dungeonEquipmentStats(data,state,item,id,slot)))stats[key]=(stats[key]??0)+amount;
  for(const key of STAT_KEYS)stats[key]=Math.max(key==='hp'?1:0,Math.floor(stats[key]));
  const environmental=statusStats(data,state,actor,dungeonActorStats(data,state,id,stats));
  siteStats(state,id,environmental);
  return battle?mealStats(state,buffStats(data,dungeonBuffs(data,state),`actor:${id}`,environmental)):environmental;
}
export function initializeJob(data,actor){
  actor.job=data.actors[actor.id].initialJob;actor.growthHistory={};
  if(data.jobProfile?.classProgression)actor.classBattles={};
}
export function canEquip(data,state,id,itemId,jobId=state.actors[id]?.job){
  const item=data.items[itemId];if(!item?.slot)return false;
  if(!data.jobs)return true;
  return Boolean(data.jobs[jobId]?.equipment[item.slot]?.includes(item.equipmentType));
}
export function jobChangePlan(data,state,id,jobId){
  if(state.mode!=='town'||dungeonInterior(data,state)||state.waiting||state.battle)return {ok:false,reason:'転職は町の会話・戦闘が終わってから行えます。'};
  if(!owns(data.actors,id)||!state.actors[id]||!owns(data.jobs,jobId))return {ok:false,reason:'人物または職業がありません。'};
  const actor=state.actors[id];if(actor.job===jobId)return {ok:false,reason:'現在の職業です。'};
  const inventory={...state.inventory},equipment={...actor.equipment},returned=[];
  for(const [slot,item] of Object.entries(equipment))if(!canEquip(data,state,id,item,jobId)){
    const count=(inventory[item]??0)+1;if(count>data.system.maxStack)return {ok:false,reason:`${data.items[item].name}の袋が満杯です。先に空きを作ってください。`};
    inventory[item]=count;delete equipment[slot];returned.push(item);
  }
  const candidate={...state,actors:{...state.actors,[id]:{...actor,job:jobId,equipment}}};
  return {ok:true,inventory,equipment,returned,stats:actorStats(data,candidate,id,false)};
}
export function changeJob(engine,id,jobId){
  const plan=jobChangePlan(engine.data,engine.state,id,jobId);if(!plan.ok){engine.notify(plan.reason);return false;}
  const actor=engine.state.actors[id];for(const slot of Object.keys(actor.equipment))if(!plan.equipment[slot])unequipGear(engine.state,id,slot);actor.job=jobId;actor.equipment=plan.equipment;engine.state.inventory=plan.inventory;
  actor.hp=Math.min(actor.hp,plan.stats.hp);actor.mp=Math.min(actor.mp,plan.stats.mp);
  engine.notify(`${engine.data.actors[id].name}は${engine.data.jobs[jobId].name}に転職しました。${plan.returned.length?'適合しない装備は袋に戻しました。':''}`);
  return true;
}
export function baseGrantsFor(data,state,id){
  const job=actorJob(data,state,id);if(!job)return [];
  const common=data.jobProfile.commonSkills.map(skill=>({skill,level:1,api:'battle.skill',target:data.skills[skill].target,maxTargets:1,lifetime:'equipped'}));
  const personal = data.jobProfile.personalSkills?.[id] ?? {};
  const grants = Object.entries(personal).map(([skill,level]) => {
    const jobGrant = job.grants.find(grant => grant.skill === skill);
    // Personal powers retain their own person-level acquisition. A matching
    // job grant must not silently add the class's separate training gate.
    if (jobGrant) {const {classLevel:unused,legacyActorLevel:old,commandGroup:group,...rest}=jobGrant;return {...rest,level};}
    const spec = data.skills[skill] ?? data.fieldAbilities[skill];
    return {skill,level,api:spec.api ?? 'battle.skill',target:spec.target,maxTargets:spec.maxTargets ?? 1,lifetime:'equipped'};
  });
  // A class may unlock a shared art before its personal acquisition level.
  // Once the personal route is available it owns the single displayed entry.
  const classGrants=job.grants.filter(grant=>!Object.hasOwn(personal,grant.skill)||state.actors[id].level<personal[grant.skill]);
  return [...common,...grants,...classGrants,...purchasedGrants(data,state,id),...learnedSkillGrants(data,state,id)];
}
export const grantsFor=(data,state,id)=>dungeonGrants(data,state,id,baseGrantsFor(data,state,id));
export function grantAvailable(data,state,id,grant){
  const actor=state.actors[id];
  if(!actor||actor.level<grant.level)return false;
  if(grant.classLevel!==undefined&&classLevel(data,state,id)<grant.classLevel&&!actor.legacyJobSkills?.[actor.job]?.includes(grant.skill))return false;
  const skill=data.skills[grant.skill]??data.fieldAbilities[grant.skill];
  return Boolean(skill)&&!skillUseRestriction(data,state,id,skill);
}
export function knownSkills(data,state,id){
  if(!data.jobs)return [...data.actors[id].skills];
  return [...new Set(grantsFor(data,state,id).filter(g=>g.api==='battle.skill'&&grantAvailable(data,state,id,g)).map(g=>g.skill))];
}
export function permission(data,state,id,skill,api){
  if(dungeonAbilityReason(data,state,skill,api))return null;
  const spec=api==='battle.skill'?data.skills[skill]:data.fieldAbilities[skill];
  return grantsFor(data,state,id).find(g=>g.skill===skill&&g.api===api&&g.target===spec?.target&&g.lifetime==='equipped'&&grantAvailable(data,state,id,g))??null;
}
export function costProblem(data,state,id,spec){
  const a=state.actors[id];if(!a||a.hp<=0)return '倒れている仲間は使用できません。';
  const restriction=skillUseRestriction(data,state,id,spec);if(restriction)return restriction;
  if(!Number.isInteger(spec.mp)||spec.mp<0||!Number.isInteger(spec.hp??0)||(spec.hp??0)<0)return '消費定義が不正です。';
  if(a.mp<spec.mp)return `MPが${spec.mp}必要です。`;
  if(a.hp<=(spec.hp??0))return `HPが${spec.hp}より多く必要です。`;
  if(spec.weaponTypes&&!spec.weaponTypes.includes(data.items[a.equipment.weapon]?.equipmentType))return '対応する種類の武器を装備してください。';
  if(spec.equippedItem&&!Object.values(a.equipment).includes(spec.equippedItem))return `${data.items[spec.equippedItem]?.name??spec.equippedItem}の装備が必要です。`;
  for(const [item,count] of Object.entries(spec.materials??{})){
    if(!owns(data.items,item)||!Number.isInteger(count)||count<1)return '材料定義が不正です。';
    if((state.inventory[item]??0)<count)return `${data.items[item].name}が${count}個必要です。`;
  }
  return '';
}
export function payCost(engine,id,spec){
  // Call only after permission, all targets, equipment and output capacity passed.
  const a=engine.state.actors[id];a.mp-=spec.mp;a.hp-=spec.hp??0;
  for(const [item,count] of Object.entries(spec.materials??{}))engine.state.inventory[item]-=count;
}
export function partyEffect(data,state,key,neutral=1,mode='min'){
  const values=state.members.filter(id=>state.actors[id].hp>0).map(id=>passives(data,state,id)[key]).filter(v=>v!==undefined);
  return (mode==='min'?Math.min:Math.max)(neutral,...values);
}
export const purchasePrice=(data,state,price)=>Math.ceil(price*(1-partyEffect(data,state,'shopDiscount',0,'max')));
export function fieldActionPlan(data,state,id,abilityId,target){
  const ability=effectiveSkill(data,state,id,abilityId);
  const restriction=dungeonAbilityReason(data,state,abilityId,ability?.api);if(restriction)return {ok:false,reason:restriction};
  if(!ability||!FIELD_APIS.has(ability.api)||!permission(data,state,id,abilityId,ability.api))return {ok:false,reason:'この探索特技は習得していません。'};
  if(state.waiting||state.battle||!ability.modes.includes(state.mode)||!state.members.includes(id))return {ok:false,reason:'この場所・状態では使用できません。'};
  const reason=statusAbilityReason(data,state,state.actors[id],abilityId,true)||costProblem(data,state,id,ability);if(reason)return {ok:false,reason};
  if(ability.api==='party.dry'&&dungeonFloodLevel(data,state)>0)return {ok:false,reason:'水没していない場所で炎を使ってください。'};
  if(ability.api==='map.reveal'&&(!state.location||!Number.isInteger(ability.radius)||ability.radius<1||ability.radius>8))return {ok:false,reason:'測量できる場所ではありません。'};
  if(ability.api==='fire.kindling'){const plan=fireSkillPlan(data,state,id,abilityId);if(!plan.ok)return plan;
    if(state.personalLights){const lamps=state.personalLights.filter(l=>state.members.includes(l.owner)),l=target===undefined&&lamps.length===1?lamps[0]:lamps.find(l=>l.id===target);
      if(!l||!l.fuel||state.actors[l.owner].statuses.includes('wet'))return {ok:false,reason:'燃料のある乾いた灯具を選んでください。'};
    }}
  if(['wall.break','archive.unlock','voxel.traverse','water.traverse'].includes(ability.api))return {...dungeonFieldPlan(data,state,id,abilityId),ability};
  const scouting=SCOUT_APIS.includes(ability.api)?scoutingPlan(data,state,id,ability,target):{};if(scouting.ok===false)return scouting;
  const expedition=EXPEDITION_FIELD_APIS.includes(ability.api)?expeditionFieldPlan(data,state,ability,target):{};if(expedition.ok===false)return expedition;
  const inventory={...state.inventory};
  for(const [item,count] of Object.entries(ability.materials??{}))inventory[item]-=count;
  for(const [item,count] of Object.entries(ability.output??{})){
    if(!owns(data.items,item)||!Number.isInteger(count)||count<1)return {ok:false,reason:'出力定義が不正です。'};
    inventory[item]=(inventory[item]??0)+count;
    if(inventory[item]>data.system.maxStack)return {ok:false,reason:`${data.items[item].name}の袋が満杯です。`};
  }
  return {ok:true,ability,inventory,usedLevel:skillLevel(state,id,abilityId),...scouting,...expedition};
}
export function fieldAction(engine,id,abilityId,target){
  const plan=fieldActionPlan(engine.data,engine.state,id,abilityId,target);if(!plan.ok){engine.notify(plan.reason);return false;}
  const recordAction=()=>{recordSkillUse(engine,id,abilityId,{skill:plan.ability});learnAfterAction(engine,id,abilityId);};
  if(plan.dungeonIntent){const changed=dungeonAction(engine,plan.dungeonIntent);if(changed)recordAction();return changed;}
  payCost(engine,id,plan.ability);engine.state.inventory=plan.inventory;
  if(plan.ability.api==='map.reveal')engine.reveal(plan.ability.radius);
  if(plan.ability.api==='fire.kindling'&&!kindlePortable(engine.data,engine.state,plan.ability.effect,engine,target)){recordAction();return true;}
  if(plan.ability.api==='party.dry')for(const member of engine.state.members)removeStatus(engine.state.actors[member],'wet');
  if(plan.ability.api==='party.heal')for(const member of engine.state.members){const a=engine.state.actors[member];if(a.hp>0)a.hp=Math.min(engine.stats(member).hp,a.hp+plan.ability.amount);}
  if(EXPEDITION_FIELD_APIS.includes(plan.ability.api))applyExpeditionField(engine,plan.ability,plan);
  recordAction();
  if(SCOUT_APIS.includes(plan.ability.api))applyScouting(engine,id,plan.ability,plan);
  engine.eventCue(plan.ability.cue);engine.notify(`${engine.data.actors[id].name}は${plan.ability.name}を使いました。`);return true;
}
