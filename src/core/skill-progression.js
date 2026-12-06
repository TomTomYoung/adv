import {effectHasElement} from './damage-components.js';
import {isRecord} from './expression.js';
import {abilityCategory} from './ability-category.js';

const owns=(o,k)=>typeof k==='string'&&Object.hasOwn(o??{},k);
const countValid=n=>Number.isInteger(n)&&n>=0&&n<=1e9;
const physicalWeapons=new Set(['sword','axe','spear','dagger','fist','bow']);
const songs=new Set(['inspire','brave_song','march_song']);
export const WEAPON_TYPE_NAMES={sword:'剣',axe:'斧',spear:'槍',dagger:'短剣',fist:'拳',bow:'弓',staff:'杖',tool:'薬箱・道具',instrument:'楽器'};
export const DEFAULT_CLASS_BATTLE_THRESHOLDS=Object.freeze([0,8,18,32,52,82,132,202,282,382]);
export const classBattleThresholds=data=>data.jobProfile?.classProgression?.battleThresholds??DEFAULT_CLASS_BATTLE_THRESHOLDS;
export const weaponProficiency=(state,actor,type)=>owns(state.actors?.[actor]?.weaponTypeUses,type)?state.actors[actor].weaponTypeUses[type]:0;
export function classBattleCount(state,actor,job=state.actors?.[actor]?.job){
  return owns(state.actors?.[actor]?.classBattles,job)?state.actors[actor].classBattles[job]:0;
}
export function classLevel(data,state,actor,job=state.actors?.[actor]?.job){
  const battles=classBattleCount(state,actor,job),thresholds=classBattleThresholds(data);
  let level=1;for(let i=1;i<thresholds.length;i++){if(battles<thresholds[i])break;level=i+1;}
  return level;
}

// A use is a completed player action, not a hit, a target, a reflection or an
// automatically triggered follow-up. Rejected commands (including unnecessary
// field recovery) do not count; committed battle recovery counts even at full HP.
export function relatedWeaponType(data,state,actor,id,{weapon=false,itemId,skill,secondary=false}={}){
  if(secondary)return null;
  const a=state.actors?.[actor],item=data.items?.[a?.equipment?.weapon],type=item?.equipmentType;
  if(item?.slot!=='weapon'||!data.jobProfile?.equipmentTypes?.weapon?.includes(type))return null;
  const spec=skill??data.skills?.[id]??data.fieldAbilities?.[id];if(!spec)return null;
  if(itemId)return type==='tool'?type:null;
  if(spec.equippedItem===a.equipment.weapon||spec.weaponTypes?.includes(type))return type;
  if(songs.has(id))return type==='instrument'?type:null;
  const effects=spec.effects??[],recovery=effects.some(e=>['heal','cleanse','restore_mp'].includes(e.type));
  if(id==='attack'&&effects.some(e=>e.type==='damage'))return type;
  if(physicalWeapons.has(type)&&(weapon||effects.some(e=>effectHasElement(e,'physical'))))return type;
  if(type==='tool'&&(recovery||spec.materials&&Object.keys(spec.materials).length||spec.api==='inventory.convert'||effects.some(e=>e.type==='medicine'||e.itemHealing)))return type;
  if(type==='staff'&&!spec.materials&&!effects.some(e=>e.itemHealing||e.type==='medicine')&&
     (recovery||abilityCategory(id,owns(data.fieldAbilities,id))==='magic'))return type;
  return null;
}
export function recordWeaponUse(engine,actor,id,options={}){
  if(options.secondary)return null;
  const a=engine.state.actors?.[actor];if(!a)return null;
  const type=relatedWeaponType(engine.data,engine.state,actor,id,options),weaponId=a.equipment?.weapon;
  // Preserve the old physical-action/item-ID counter while extending it to
  // meaningful staff, medicine-kit and instrument uses.
  if(weaponId&&(type||options.weapon===true)){
    const counts=(a.skillCounters??={}).weapons??={};counts[weaponId]=Math.min(1e9,(counts[weaponId]??0)+1);
  }
  if(type){const counts=a.weaponTypeUses??={};counts[type]=Math.min(1e9,(counts[type]??0)+1);}
  return type;
}

export function captureClassParticipants(data,state){
  return [...new Set(state.members??[])].filter(actor=>owns(data.actors,actor)&&state.actors?.[actor]?.hp>0&&owns(data.jobs,state.actors[actor].job))
    .map(actor=>({actor,job:state.actors[actor].job}));
}
function participantsValid(data,state,list){
  return Array.isArray(list)&&list.length<=(data.system?.maxParty??5)&&new Set(list.map(p=>p?.actor)).size===list.length&&list.every(p=>
    isRecord(p)&&Object.keys(p).length===2&&owns(p,'actor')&&owns(p,'job')&&owns(data.actors,p.actor)&&owns(state.actors,p.actor)&&owns(data.jobs,p.job));
}
export function recordClassBattle(engine,battle,result){
  if(!battle||battle.classBattleRecorded===true||!['win','escape','repel','lose'].includes(result))return [];
  // An old in-flight save has no reliable start roster. Do not reconstruct it
  // from survivors, current jobs, EXP, enemy level or the number of actions.
  if(battle.classParticipants===undefined)return [];
  if(!participantsValid(engine.data,engine.state,battle.classParticipants))throw Error('職業戦闘の参加記録が不正です');
  const recorded=[];
  for(const {actor,job} of battle.classParticipants){
    const a=engine.state.actors[actor],before=classLevel(engine.data,engine.state,actor,job),counts=a.classBattles??={};
    counts[job]=Math.min(1e9,(counts[job]??0)+1);recorded.push(actor);
    const after=classLevel(engine.data,engine.state,actor,job);
    if(after>before)engine.log(`${engine.data.actors[actor].name}の${engine.data.jobs[job].name}がクラスLv${after}になりました。`);
  }
  battle.classBattleRecorded=true;
  return recorded;
}

export function skillProgressionSaveErrors(data,state){
  const errors=[],types=data.jobProfile?.equipmentTypes?.weapon??[];
  for(const actor of Object.values(state.actors??{})){
    if(!isRecord(actor))continue; // The actor-state validator reports this.
    for(const [field,known] of [['weaponTypeUses',key=>types.includes(key)],['classBattles',key=>owns(data.jobs,key)]]){
      const counts=actor[field];if(counts===undefined)continue;
      if(!isRecord(counts)||Object.entries(counts).some(([key,n])=>!known(key)||!countValid(n)))errors.push(field==='weaponTypeUses'?'武器熟練の使用回数不正':'クラス戦闘回数不正');
    }
  }
  const b=state.battle;
  if(isRecord(b)){
    if(b.classParticipants!==undefined&&!participantsValid(data,state,b.classParticipants))errors.push('職業戦闘の参加記録不正');
    if(b.classBattleRecorded!==undefined&&(b.classBattleRecorded!==true||!participantsValid(data,state,b.classParticipants)||b.classParticipants.some(p=>classBattleCount(state,p.actor,p.job)<1)))errors.push('職業戦闘の加算記録不正');
  }
  return errors;
}
