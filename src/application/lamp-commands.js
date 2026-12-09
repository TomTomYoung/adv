import {battleSkillPlan} from '../core/battle.js';
import {partyLamps,lampJobs,lampLine,lampActionReason,hasFlint} from '../core/personal-lights.js';

export function battleLampCommands(engine,battle){
  const {data,state}=engine;
  const actor=battle.actorId,job=state.actors[actor]?.job;
  if(!actor||!state.personalLights||state.mode!=='dungeon')return;
  function entry(id,name,method){
    const lamps=partyLamps(state).map(l=>{
      const reason=lampActionReason(data,state,actor,l,method);
      return {id:l.id,label:`${data.actors[l.owner].name} ／ ${lampLine(l)}`,reason};
    });
    return {id,name,target:'lamp',lamps,enabled:lamps.some(l=>!l.reason),reason:lamps.some(l=>!l.reason)?'':(lamps[0]?.reason??'灯具がありません。'),commandGroup:job==='scout'?'scouting':'lamplight'};
  }
  const ward=battle.skills.find(e=>e.effects?.some(f=>f.type==='repel'));
  if(ward){
    ward.target='lamp';ward.lamps=partyLamps(state).map(l=>({id:l.id,label:data.actors[l.owner].name+' ／ '+lampLine(l),reason:battleSkillPlan(engine,actor,ward.id,l.id).reason??''}));
    ward.enabled=ward.lamps.some(l=>!l.reason);ward.reason=ward.enabled?'':ward.lamps[0]?.reason??'灯具がありません。';
  }
  if(hasFlint(state,actor))battle.items.push({...entry('flint','火打石','flint'),count:state.inventory.flint});
  if(lampJobs[job]){
    battle.skills.push(entry('lamp_kindle',lampJobs[job],'kindle'),entry('lamp_guard',job==='scout'?'火覆い（消火を1回防ぐ）':'護灯（消火を2回防ぐ）','guard'));
  }
}
