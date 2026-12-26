import {SHARED_BAG,heldCount,holderName} from '../core/inventory.js';
import {fieldItemUser} from '../core/status-effects.js';
import {dungeonEffectActive} from '../core/dungeons.js';
import {battleSkillPlan} from '../core/battle.js';
import {lampItems,partyLamps,lampJobs,lampLine,lampActionReason,hasFlint} from '../core/personal-lights.js';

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

// Project a command for the particular lamp, including the actual owner of
// supplies. Dispatch revalidates every action after the player chooses it.
export function fieldLamps({data,state:s},fire){
  const exploring=s.mode==='dungeon';
  if(!s.personalLights||(!exploring&&s.mode!=='town'))return null;
  const holders=[SHARED_BAG,...s.members];
  const sources=holders.filter(id=>heldCount(data,s,'torch',id)>0);
  const bottle=sources.find(id=>fieldItemUser(data,s,id).ok);
  const bottleError=!sources.length?'予備灯油がありません。':!bottle?fieldItemUser(data,s,sources[0]).reason:
    !dungeonEffectActive(data,s,'item','torch')?'ここでは予備灯油を使えません。':'';
  const reserve=s.expedition?.managed?s.expedition.reserve:0;
  const carriers=holders.map(id=>({id,name:holderName(data,id)}));
  const available=fire?[fire.portable,...fire.fixtures].filter(t=>t.id==='portable'):[];
  const rows=s.personalLights.filter(l=>holders.includes(l.owner)).map(l=>{
    const shared=l.owner===SHARED_BAG;
    const target=available.find(t=>t.actions.some(a=>a.intent.lamp===l.id));
    const row={id:l.id,item:l.item,name:lampItems[l.item],owner:l.owner,holder:holderName(data,l.owner),
      shared,lit:l.lit,specialFlame:l.lit&&l.effect!=='ordinary',fuel:l.fuel,capacity:l.capacity,guard:l.guard??0,effect:l.lit?target?.effect:null,
      actions:[],special:[],recipients:carriers.filter(p=>p.id!==l.owner).map(p=>({
        label:p.id===SHARED_BAG?'袋にしまう'+(l.lit?'（消灯）':''):p.name,
        intent:{type:'inventory.transfer',item:l.item,from:l.owner,to:p.id,lamp:l.id}
      }))};
    if(shared)return row;
    const add=(key,label,intent,reason='',detail='')=>row.actions.push({key,label,intent,reason,detail});
    if(exploring){
      const agents=[l.owner,...s.members.filter(id=>id!==l.owner)];
      const plan=(actor,method)=>({intent:{type:'lamp',actor,lamp:l.id,method},reason:lampActionReason(data,s,actor,l,method)});
      const experts=agents.filter(id=>lampJobs[s.actors[id].job]);
      if(l.lit){
        const off=plan(l.owner,'extinguish');
        add('switch','消灯',off.intent,off.reason);
        const guards=experts.map(id=>({...plan(id,'guard'),uses:s.actors[id].job==='lantern_keeper'?2:1})).sort((a,b)=>b.uses-a.uses);
        const best=guards.find(a=>!a.reason)??guards[0];
        if(best&&best.uses>row.guard)add('guard',best.uses===2?'護灯':'火覆い',best.intent,best.reason,best.uses+'回');
      }else{
        const options=[...agents.filter(a=>hasFlint(s,a)).map(a=>plan(a,'flint')),...experts.map(a=>plan(a,'kindle'))];
        const ignite=options.find(a=>!a.reason)??options[0];
        const how=ignite?.intent.method==='kindle'?(s.actors[ignite.intent.actor].job==='scout'?'斥候':'灯番'):ignite?'火打石':'';
        add('switch','点灯',ignite?.intent,!l.fuel?'点灯するには給油してください。':(ignite?.reason??'火打石か、斥候・灯番が必要です。'),how);
      }
    }
    const missing=l.capacity-l.fuel;
    if(!missing)add('fuel','満タン',null);
    else if(exploring&&reserve>0){
      const refuel=target?.actions.find(a=>a.intent.action==='refuel');
      add('fuel','予備油',refuel?.intent??{type:'expedition.action',action:'refill',lamp:l.id},
        refuel&&!refuel.enabled?refuel.reason||'この灯具には補給できません。':'','＋'+Math.min(missing,reserve));
    }else{
      add('fuel','給油',{type:'item',item:'torch',source:bottle,actor:l.owner,lamp:l.id},bottleError,'1瓶');
    }
    row.special=(target?.actions??[]).filter(a=>a.enabled&&['collect','transplant','skill'].includes(a.intent.action));
    return row;
  });
  return {rows,reserve,bottles:sources.reduce((sum,key)=>sum+heldCount(data,s,'torch',key),0),ember:fire?.ember,
    burning:rows.filter(l=>l.lit&&!l.shared).length};
}
