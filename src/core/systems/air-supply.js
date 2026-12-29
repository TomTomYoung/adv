import {siteFire} from '../flame.js';
import {battleAlive} from '../frontline-lifecycle.js';
import {integer,closeTo} from './common.js';
import {exact,idList,pointsValid,cellsValid,patchValid,patchTile,patchCell,sameCell,action,markers,panel} from './environment.js';
const pockets=ctx=>[...ctx.spec.pockets,...ctx.spec.devices.filter(d=>ctx.persistent.raised.includes(d.id)).flatMap(d=>d.pockets)];
const submerged=ctx=>ctx.spec.water.some(p=>sameCell(p,ctx.state.location))&&!pockets(ctx).some(p=>sameCell(p,ctx.state.location));
function consume(ctx,n){
  if(!submerged(ctx)){ctx.run.air=ctx.spec.capacity;return;}
  ctx.run.air=Math.max(0,ctx.run.air-n);
  if(ctx.run.air===0){for(const id of ctx.state.members){const a=ctx.state.actors[id];if(battleAlive(ctx.state,a))a.hp=Math.max(0,a.hp-Math.max(1,Math.ceil(ctx.engine.stats(id).hp*ctx.spec.suffocation)));}ctx.engine.notify('空気が尽き、隊が窒息による損傷を受けました。空気の残る区画へ戻ってください。');}
  else if(ctx.run.air<=ctx.spec.warning)ctx.engine.notify(`残り空気 ${ctx.run.air}。補給地点への帰路を確保してください。`);
}
function plan(ctx,intent){
  const device=ctx.spec.devices.find(d=>d.id===intent.target);
  if(intent.action==='raise'&&device&&closeTo(ctx.state,device)&&!ctx.persistent.raised.includes(device.id))return {ok:true,device};
  if(intent.action==='refill'&&pockets(ctx).some(p=>sameCell(p,ctx.state.location)))return {ok:true};
  return {ok:false,reason:'未作動の浮上装置か、空気の残る部屋で操作してください。'};
}
const coords=points=>points.map(p=>`(${p.x},${p.y})`).join('・');
function project(ctx){
  const {devices,capacity,warning}=ctx.spec;
  const inWater=submerged(ctx),stations=pockets(ctx);
  const here=stations.some(p=>sameCell(p,ctx.state.location));
  const status=here?'補給地点':inWater?(ctx.run.air<=warning?'水中・残量注意':'水中'):'水上';
  const airStatus=`空気 ${ctx.run.air}/${capacity}　${status}`;
  const cards=devices.filter(d=>closeTo(ctx.state,d)).map(d=>{
    const raised=ctx.persistent.raised.includes(d.id);
    const sites=`補給地点 ${coords(d.pockets)} ／ 通路 ${coords(d.tiles)}`;
    return {
      name:d.name,text:(raised?'浮上済み。':'作動で開放。')+sites,
      machine:{kind:'float',name:d.name,mode:raised?'raised':'submerged',label:raised?'浮上済み・補給可':'未作動・水中'},
      actions:[action(ctx,plan,'浮上装置を動かす',{action:'raise',target:d.id})]
    };
  });
  return panel(ctx,ctx.spec.title??'沈没城の空気',airStatus+'。水中では移動・戦闘開始・戦闘ラウンドで消費します。',cards,{
    airStatus,actions:[action(ctx,plan,'空気を補給する',{action:'refill'})],
    markers:[...markers(ctx,stations,'息'),...markers(ctx,devices,'浮')]
  });
}
export const airSupply={createPersistent:()=>({raised:[]}),createRun:s=>({air:s.capacity}),plan,
  waterDepth:(ctx,map,x,y)=>ctx.spec.water.some(p=>sameCell(p,{map:map.id,x,y}))&&!pockets(ctx).some(p=>sameCell(p,{map:map.id,x,y}))?3:0,
  step(ctx){
    const v=ctx.movement&&submerged(ctx)&&siteFire(ctx.state,27);
    if(v){
      const f=v.flame;f.bubbles=((f.bubbles??0)+1)%4;
      if(!f.bubbles){consume(ctx,ctx.spec.perStep-1);return;}
    }
    consume(ctx,ctx.spec.perStep);
  },
  battleStart:ctx=>{if(submerged(ctx)&&ctx.state.firecraft?.sealed){delete ctx.state.firecraft.sealed;return;}consume(ctx,ctx.spec.perBattle);},battleRound:ctx=>consume(ctx,siteFire(ctx.state,18)?1:ctx.spec.perRound),
  danger(ctx){if(ctx.state.members.every(id=>ctx.state.actors[id].hp<=0)){ctx.engine.defeat();return true;}return false;},
  act(ctx,intent,p){if(p.device){ctx.persistent.raised.push(p.device.id);ctx.engine.reveal();ctx.engine.notify(`浮上完了。通路${coords(p.device.tiles)}を開放。`);}if(!submerged(ctx))ctx.run.air=ctx.spec.capacity;},
  tile:(ctx,map,x,y)=>patchTile(ctx.spec.devices.filter(d=>ctx.persistent.raised.includes(d.id)).flatMap(d=>d.tiles),map,x,y),
  cell:(ctx,map,x,y)=>patchCell(ctx.spec.devices.filter(d=>ctx.persistent.raised.includes(d.id)).flatMap(d=>d.tiles),map,x,y),
  project,
  validate(data,d,s){return !integer(s.capacity,1,1000)||!integer(s.warning,0,s.capacity)||['perStep','perBattle','perRound'].some(k=>!integer(s[k],1,s.capacity))||!Number.isFinite(s.suffocation)||s.suffocation<=0||s.suffocation>1||!cellsValid(data,d,s.water)||!pointsValid(data,d,s.pockets)||!Array.isArray(s.devices)||(s.devices.length>0&&!pointsValid(data,d,s.devices))||(s.title!==undefined&&(typeof s.title!=='string'||!s.title.trim()))||s.devices.some(v=>!pointsValid(data,d,v.pockets)||!patchValid(data,d,v.tiles)||v.tiles.some(p=>p.tile!=='.'))?['空気・水中区画・浮上装置が不正です']:[];},
  validateState:(s,p,r)=>!exact(p,['raised'])||!idList(p.raised,s.devices.map(d=>d.id))||r&&(!exact(r,['air'])||!integer(r.air,0,s.capacity))?['空気・浮上の保存が不正です']:[]
};
