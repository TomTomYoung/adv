import {siteOf,transferChoices} from '../core/fire-sites.js';
import {lampSpec} from '../core/rare-lamps.js';
import {actionsFor} from '../core/oil-actions.js';
import {oils,oil} from '../core/oil-catalog.js';
import {flameTitle,oilTitle} from '../core/flame.js';
import {SHARED_BAG,heldCount,holderName} from '../core/inventory.js';
import {fieldItemUser} from '../core/status-effects.js';
import {dungeonEffectActive} from '../core/dungeons.js';
import {battleSkillPlan} from '../core/battle.js';
import {fireRun,lampItemName,partyLamps,lampJobs,lampLine,lampActionReason,hasFlint} from '../core/personal-lights.js';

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

// Selecting an oil or confirming a skill must address the same physical lamp.
// Keep every usable source and caster separate until that choice is made.
function lampOils(lamp,target,reserve,bottles){
  const missing=lamp.capacity-lamp.fuel;
  if(!missing)return [];
  const oils=[];
  if(reserve){
    const refuel=target?.actions.find(a=>a.intent.action==='refuel');
    oils.push({key:'reserve',label:'予備油',stock:reserve+'単位',amount:Math.min(missing,reserve),
      intent:refuel?.intent??{type:'expedition.action',action:'refill',lamp:lamp.id},
      reason:refuel&&!refuel.enabled?refuel.reason||'この灯具には補給できません。':''});
  }
  for(const source of bottles){
    oils.push({key:source.id,label:'予備灯油',stock:source.name+'　'+source.count+'瓶',amount:missing,reason:source.reason,
      intent:{type:'item',item:'torch',source:source.id,actor:lamp.owner,lamp:lamp.id}});
  }
  return oils;
}

function fieldActions(data,s,lamp,target,effects,ember){
  const plan=(actor,method)=>({intent:{type:'lamp',actor,lamp:lamp.id,method},reason:lampActionReason(data,s,actor,lamp,method)});
  const agents=[lamp.owner,...s.members.filter(id=>id!==lamp.owner)];
  const flints=agents.filter(id=>hasFlint(s,id)).map(id=>plan(id,'flint'));
  const toggle=lamp.lit?plan(lamp.owner,'extinguish'):
    flints.find(a=>!a.reason)??flints[0]??{reason:'火打石がありません。'};
  const skills=[],embers=[];
  function skill(actor,key,label,mp,description,action){
    skills.push({key:'skill:'+key+':'+actor,label,actor:holderName(data,actor),mp,description,...action});
  }
  for(const id of agents){
    const job=s.actors[id].job;
    if(!lampJobs[job])continue;
    const guards=job==='lantern_keeper'?2:1;
    const guard=plan(id,'guard');
    if(lamp.guard>=guards)guard.reason='すでに同じ回数以上の消火を防げます。';
    skill(id,'guard',guards===2?'護灯':'火覆い',0,'点灯中の灯具を守り、消火を'+guards+'回防ぎます。燃料の消費は続きます。',guard);
    skill(id,'kindle',lampJobs[job],0,'火打石を使わずに、普通の火を灯します。燃料は補充されません。',plan(id,'kindle'));
  }
  for(const action of target?.actions??[]){
    const {intent,enabled,reason}=action;
    if(intent.action==='skill'){
      const ability=data.fieldAbilities[intent.ability];
      const effect=effects?.[ability.effect];
      skill(intent.actor,ability.id,ability.name,ability.mp,'この灯具に「'+(effect?.name??ability.name)+'」を灯します。'+(effect?.description??ability.description),
        {intent,reason:enabled?'':reason||'今は使えません。'});
    }else if(intent.action==='collect'||intent.action==='transplant'){
      const description=intent.action==='collect'
        ?'この火から種火を採ります。'+(ember?'今の種火「'+ember+'」は失われます。':'灯具の火は消えません。')
        :ember?'種火「'+ember+'」を使って、この灯具に火を灯します。':'消灯した灯具に種火を移します。';
      embers.push({key:intent.action,label:action.label,description,intent,reason:enabled?'':reason||'今は使えません。'});
    }
  }
  return {toggle,skills,embers};
}

export function fieldLamps({data,state:s},fire){
  const exploring=s.mode==='dungeon';
  if(!s.personalLights||(!exploring&&s.mode!=='town'))return null;
  const carriers=[...s.members,SHARED_BAG].map(id=>({id,name:holderName(data,id)}));
  const bottles=carriers.map(p=>({...p,count:heldCount(data,s,'torch',p.id)})).filter(p=>p.count>0);
  for(const bottle of bottles){
    const user=fieldItemUser(data,s,bottle.id);
    bottle.reason=!user.ok?user.reason:!dungeonEffectActive(data,s,'item','torch')?'ここでは予備灯油を使えません。':'';
  }
  const special=[];
  for(const o of oils)if(s.inventory[o.id])for(const c of carriers){
    const count=heldCount(data,s,o.id,c.id);if(count<=0)continue;
    const user=fieldItemUser(data,s,c.id);
    special.push({o,c,count,reason:!user.ok?user.reason:!dungeonEffectActive(data,s,'item',o.id)?'ここでは使えません。':''});
  }
  const reserve=exploring&&s.expedition?.managed?s.expedition.reserve:0;
  const available=fire?[fire.portable,...fire.fixtures].filter(t=>t.id==='portable'):[];
  const effects=fireRun(data,s)?.spec.effects;
  const rows=s.personalLights.filter(l=>carriers.some(p=>p.id===l.owner)).map(l=>{
    const shared=l.owner===SHARED_BAG;
    const target=available.find(t=>t.actions.some(a=>a.intent.lamp===l.id));
    const rare=lampSpec(l.item),origin=lampSpec(l.flame?.origin)??siteOf(l.flame?.origin);
    return {intrinsic:rare?.effect,id:l.id,name:lampItemName(s,l),owner:l.owner,shared,lit:l.lit,fuel:l.fuel,capacity:l.capacity,guard:l.guard??0,
      effect:l.lit?[origin?.name??target?.effect??'普通の火',flameTitle(l)].filter(Boolean).join(' ＋ '):null,
      description:l.lit?[origin?.effect??effects?.[l.effect]?.description,oil(l.flame?.oil)?.effect].filter(Boolean).join('　'):null,nextOil:oilTitle(l),
      oils:shared?[]:[...lampOils(l,target,reserve,bottles),...special.map(({o,c,count,reason})=>({
        key:o.id+':'+c.id,label:o.name,stock:c.name+'　'+count+'瓶',description:o.effect,amount:l.capacity-l.fuel,
        reason:reason||(l.oil===o.n&&l.fuel===l.capacity?'同じ油で満タンです。':''),
        intent:{type:'firecraft',key:'pour',source:c.id,lamp:l.id,item:o.id,n:o.n}
      }))],
      ...(!shared&&exploring?fieldActions(data,s,l,target,effects,fire?.ember):{skills:[],embers:[]}),
      recipients:carriers.filter(p=>p.id!==l.owner).map(p=>({
        label:p.id===SHARED_BAG?'袋にしまう'+(l.lit?'（消灯）':''):p.name,
        intent:{type:'inventory.transfer',item:l.item,from:l.owner,to:p.id,lamp:l.id}
      }))};
  });
  for(const row of rows)if(!row.shared&&exploring)row.embers.unshift(...transferChoices(data,s,s.personalLights.find(v=>v.id===row.id)).map(({apply,...c})=>c));
  const workshop=actionsFor(data,s).map(({apply,...row})=>row);
  return {rows,carriers,reserve,workshop,bottles:bottles.reduce((sum,p)=>sum+p.count,0),ember:fire?.ember??siteOf(s.firecraft?.ember?.flame.origin)?.name??lampSpec(s.firecraft?.ember?.flame.origin)?.name??oil(s.firecraft?.ember?.flame.oil)?.name??(s.firecraft?.ember?'普通の火':null)};
}
