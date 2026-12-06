import {DAMAGE_ELEMENTS} from '../core/damage-components.js';
import {buffResistance,unitKey} from '../core/buffs.js';
import {guardLevel,guardDamageRate} from '../core/battle-turns.js';
import {dungeonBuffs,dungeonEffectActive} from '../core/dungeons.js';
import {passives} from '../core/jobs.js';
import {activeStatuses} from '../core/status-effects.js';
import {wetResistance} from '../core/wet.js';
import {elementLabels} from './skill-effects.js';

// The profile reads the same active modifiers as damage resolution. One-hit
// defenses stay separate so inspecting a profile never consumes them.
export function projectActorResistances(engine,id){
  const {data:d,state:s}=engine,unit=s.actors[id],definition=d.actors[id],key=unitKey(unit);
  const battle=dungeonBuffs(d,s),statuses=activeStatuses(d,s,unit);
  const buffs=(battle?.buffs??[]).filter(entry=>entry.target===key&&entry.remaining>0);
  const elements=DAMAGE_ELEMENTS.map(element=>{
    const baseRate=unit.resist?.[element]??definition.resist?.[element]??1;
    const buffRate=buffResistance(d,battle,key,element);
    const wetRate=dungeonEffectActive(d,s,'status','wet')?wetResistance(d,unit,element):1;
    const fireStatuses=element==='fire'?statuses.filter(status=>status.fireDamageTaken!==undefined&&status.fireDamageTaken!==1):[];
    const statusRate=wetRate*fireStatuses.reduce((rate,status)=>rate*status.fireDamageTaken,1);
    const sources=[];
    if(baseRate!==1)sources.push({name:'固有耐性',rate:baseRate});
    if(buffRate!==1){
      const names=[...new Set(buffs.filter(entry=>d.buffs[entry.id].resist[element]===buffRate).map(entry=>d.buffs[entry.id].name))];
      sources.push({name:names.join('・'),rate:buffRate});
    }
    if(wetRate!==1)sources.push({name:d.statuses.wet.name,rate:wetRate});
    for(const status of fireStatuses)sources.push({name:status.name,rate:status.fireDamageTaken});
    return {id:element,name:elementLabels[element],baseRate,buffRate,statusRate,rate:baseRate*buffRate*statusRate,sources};
  });
  const conditional=[];
  const level=guardLevel(s.battle,unit);
  if(level)conditional.push({id:'guarded',name:`防御Lv${level}`,rate:guardDamageRate(d,level),description:'防御を崩されない攻撃に適用します。'});
  for(const status of statuses){
    if(['water_ward','aegis_ward'].includes(status.id)||status.evadesAttacks){
      conditional.push({id:status.id,name:status.name,description:status.description});
    }
  }
  const physicalRate=Math.min(1,...buffs.filter(entry=>d.buffs[entry.id].consume==='physical_hit').map(entry=>d.buffs[entry.id].physicalTaken??1));
  if(physicalRate<1)conditional.push({id:'physical_hit',name:'次の物理被弾',rate:physicalRate,description:'次の命中1回の物理成分に適用し、受け流しを消費します。他の属性成分には適用しません。'});
  if(s.battle?.familyField&&(s.battle.familyField.broken[key]??0)>=s.battle.round){
    conditional.push({id:'guard_broken',name:'防御崩し',rate:1.2,description:'守りを崩されている間に適用します。'});
  }
  return {
    elements,damageTaken:passives(d,s,id).damageTaken??1,
    statusImmunities:[...new Set(unit.statusImmune??definition.statusImmune??[])].map(status=>({id:status,name:d.statuses[status]?.name??status})),
    conditional
  };
}
