import {lamps} from './rare-lamps.js';
import {consumeFuel,lightFire,trip,hasOil} from './flame.js';
import {statusActionReason} from './status-effects.js';
import {dungeonAbilityReason,dungeonEffectActive} from './dungeons.js';
import {attemptIgnition,ignitionReason} from './fire-hazards.js';
import {signalFieldChange} from './field-signals.js';

export const lampItems={hand_torch:'松明',hand_lantern:'行燈',hand_light:'ライト',...Object.fromEntries(lamps.map(a=>[a.id,a.name]))};
export const lampJobs={scout:'斥候の火起こし',lantern_keeper:'灯番の点火'};
export const isLampItem=id=>Object.hasOwn(lampItems,id);
export const partyLamps=state=>(state.personalLights??[]).filter(l=>state.members.includes(l.owner));
export const burningLamps=state=>partyLamps(state).filter(l=>l.lit&&l.fuel>0);
export const lowLamps=state=>!hasOil(state,18)&&burningLamps(state).length>0&&partyLamps(state).every(l=>l.fuel<10);
// Inside lamp management the selected character already identifies the owner.
export function lampItemName(state,lamp){
  const duplicate=state.personalLights.some(other=>other.id!==lamp.id&&other.owner===lamp.owner&&other.item===lamp.item);
  return lampItems[lamp.item]+(duplicate?' #'+lamp.id:'');
}
export const lampName=(data,l)=>`${data.actors[l.owner]?.name??'共通の袋'}の${lampItems[l.item]} #${l.id}`;
export const lampLine=l=>`${lampItems[l.item]} #${l.id}　${l.lit?'点灯':'消灯'}　燃料 ${l.fuel}/${l.capacity}`;
export function fireRun(data,state){
  const active=state.dungeons?.active,d=data.dungeons?.[active?.id];
  const pair=Object.entries(d?.systems??{}).find(([,s])=>s.use==='fire_network'&&s.enabled!==false);
  return pair&&active.systems[pair[0]]?{spec:pair[1],run:active.systems[pair[0]]}:null;
}
export function initLamps(data,state){
  if(state.personalLights||!data.items.hand_torch||!state.actors.ada)return;
  const old=fireRun(data,state)?.run.portable,capacity=data.system.lightCapacity;
  const fuel=old?.fuel??(state.mode==='town'&&state.expedition?.managed?state.expedition.lamp.fuel:state.light);
  state.personalLights=[{id:1,owner:'ada',item:'hand_torch',capacity,fuel,lit:fuel>0,effect:old?.effect??'ordinary'}];
  state.inventory.hand_torch=1;state.inventory.flint??=1;
}
export function addLampCopies(data,state,item,count){
  if(!state.personalLights||!isLampItem(item))return;
  for(let i=0;i<count;i++)state.personalLights.push({id:Math.max(0,...state.personalLights.map(l=>l.id))+1,item,owner:'shared',capacity:data.system.lightCapacity,fuel:data.system.lightCapacity,lit:false,effect:'ordinary'});
  if(count<0){
    const remove=state.personalLights.filter(l=>l.item===item).sort((a,b)=>Number(b.owner==='shared')-Number(a.owner==='shared')).slice(0,-count);
    state.personalLights=state.personalLights.filter(l=>!remove.includes(l));
  }
}
// Authored story transactions may replace the inventory without calling GameEngine.give.
export function settleLampStock(data,state){
  if(!state.personalLights)return;
  let changed=false;
  for(const item of Object.keys(lampItems)){
    const missing=(state.inventory[item]??0)-state.personalLights.filter(l=>l.item===item).length;
    if(missing){addLampCopies(data,state,item,missing);changed=true;}
  }
  if(changed)publishLamps(data,state);
}
export function publishLamps(data,state){
  if(!state.personalLights)return;
  const flames=burningLamps(state);
  state.light=Math.max(0,...flames.map(l=>l.fuel));
  const network=fireRun(data,state);
  if(network){
    const l=partyLamps(state)[0];
    Object.assign(network.run.portable,l?.lit?{lit:true,effect:network.spec.effects[l.effect]?l.effect:'ordinary',fuel:l.fuel}:{lit:false,effect:null,fuel:0});
  }
  if(state.expedition)state.expedition.lamp={fuel:state.light,effect:flames[0]?.effect??null};
}
export function refillLamps(data,state){
  for(const lamp of partyLamps(state))if(lamp.fuel<lamp.capacity){lamp.fuel=lamp.capacity;delete lamp.oil;}
  publishLamps(data,state);
}
export function burnLamps(engine){
  const {data,state}=engine,low=lowLamps(state);
  for(const l of burningLamps(state))if((l.fuel=Math.max(0,l.fuel-consumeFuel(l,state.location,trip(state).revisited,l.capacity)))===0){l.lit=false;engine.notify(`${lampName(data,l)}が燃料切れで消えました。`);}
  publishLamps(data,state);
  if(!low&&lowLamps(state))engine.notify('全員の灯具の燃料が残り10未満です。まもなく火が消えます。');
}
export function hasFlint(state,actor){
  const assigned=Object.values(state.carried??{}).reduce((n,items)=>n+(items.flint??0),0);
  return (state.carried?.[actor]?.flint??0)>0||(state.inventory.flint??0)>assigned;
}
export function lampActionReason(data,state,actor,lamp,method){
  const a=state.actors[actor];
  if(!a||!state.members.includes(actor)||a.hp<=0||!lamp||!state.members.includes(lamp.owner))return '行動者と灯具の持ち主を選んでください。';
  if(method!=='extinguish'){
    const restriction=statusActionReason(data,state,a,method==='flint'?'items':'skills')||(method==='flint'?!dungeonEffectActive(data,state,'item','flint')&&'この場所では火打石を使えません。':dungeonAbilityReason(data,state,method==='kindle'?'lamp_kindle':'lamp_guard',state.battle?'battle.skill':'fire.kindling'));
    if(restriction)return restriction;
  }
  if(method==='extinguish')return !state.battle&&lamp.lit&&actor===lamp.owner?'':'探索中の点灯した灯具を選んでください。';
  if(method==='guard')return lampJobs[a.job]&&lamp.lit?'':'点灯中の灯具と斥候または灯番を選んでください。';
  if(method==='flint'?!hasFlint(state,actor):method!=='kindle'||!lampJobs[a.job])return '火打石または職業の着火スキルが必要です。';
  if(lamp.lit)return 'すでに点灯しています。';
  if(!lamp.fuel)return '燃料を補給してください。';
  if(a.statuses.includes('wet')||state.actors[lamp.owner].statuses.includes('wet'))return '濡れを解除してから点灯してください。';
  return ignitionReason(data,state);
}
export function actOnLamp(engine,actor,id,method){
  const {data,state}=engine,lamp=partyLamps(state).find(l=>l.id===id);
  const reason=lampActionReason(data,state,actor,lamp,method);if(reason){engine.notify(reason);return false;}
  let text;
  if(method==='extinguish'){lamp.lit=false;delete lamp.guard;text='を消しました。';}
  else if(method==='guard'){lamp.guard=state.actors[actor].job==='lantern_keeper'?2:1;text=`を守りました（消火をあと${lamp.guard}回防止）。`;}
  else {
    if(!attemptIgnition(engine))return true;
    lamp.lit=true;lamp.effect='ordinary';lightFire(lamp,lamp.item);engine.eventCue('light');text=`に${method==='flint'?'火打石':lampJobs[state.actors[actor].job]}で点灯しました。`;
  }
  const msg=`${data.actors[actor].name}は${state.battle?lampName(data,lamp):lampItemName(state,lamp)}${text}`;
  publishLamps(data,state);signalFieldChange(data,state,'light');engine.notify(msg);state.battle?.log.push(msg);return true;
}
export function douseLamp(engine,lamp){
  if(!lamp.lit)return false;
  let msg;
  if(lamp.guard){lamp.guard--;msg=`${lampName(engine.data,lamp)}の火を守りました。`;}
  else if(lamp.flame?.oil===46&&!lamp.flame.relit&&lamp.fuel&&!ignitionReason(engine.data,engine.state)&&!engine.state.actors[lamp.owner].statuses.includes('wet')&&attemptIgnition(engine)){
    lamp.flame.relit=true;msg='二番火油で火が戻りました。';
  }
  else {lamp.lit=false;msg=`${lampName(engine.data,lamp)}の火が消えました。残燃料 ${lamp.fuel}。`;}
  engine.notify(msg);engine.state.battle?.log.push(msg);publishLamps(engine.data,engine.state);signalFieldChange(engine.data,engine.state,'light');return !lamp.lit;
}
export function waterOnLamps(engine,actor,drip=false){
  for(const l of burningLamps(engine.state).filter(l=>l.owner===actor))if(!(drip&&l.flame?.oil===15)&&engine.random()<(l.flame?.oil===5?.15:.3))douseLamp(engine,l);
}
export function personalLightErrors(data,state){
  const rows=state.personalLights;if(rows===undefined)return [];
  if(!Array.isArray(rows)||rows.some(l=>!l||!Number.isSafeInteger(l.id)||l.id<1||!isLampItem(l.item)||l.owner!=='shared'&&!Object.hasOwn(data.actors,l.owner)||l.capacity!==data.system.lightCapacity||!Number.isInteger(l.fuel)||l.fuel<0||l.fuel>l.capacity||typeof l.lit!=='boolean'||l.lit&&!l.fuel||typeof l.effect!=='string'||l.guard!==undefined&&![0,1,2].includes(l.guard))||new Set(rows.map(l=>l.id)).size!==rows.length)return ['個人灯具の保存状態が不正です'];
  return Object.keys(lampItems).some(id=>rows.filter(l=>l.item===id).length!==(state.inventory[id]??0))?['灯具の所持数が一致しません']:[];
}
