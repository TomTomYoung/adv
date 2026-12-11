import {impactEffectApplies} from '../battle-accent.js';
import {FEIGNED_BONE_IMAGE,feigning} from './feigned-death.js';
import {clone} from './expression.js';
import {defaultPresentation} from '../presentation-presets.js';
let nextSession=0;
export const freshFeedback=()=>({session:++nextSession,revision:0,events:[],clock:0});
export function beginFeedback(engine){engine.feedback.revision++;engine.feedback.events=[];engine.feedback.clock=0;}
export function describeTarget(engine,key='scene'){
  if(typeof key!=='string')return clone(key);
  const [kind,id]=key.split(':');
  if(kind==='actor'){const a=engine.data.actors[id];return {key,image:a?.portrait,label:a?.name,material:a?.impactMaterial??'flesh'};}
  if(kind==='enemy'){
    const enemy=engine.state.battle?.enemies.find(e=>e.instance===id);
    const definition=engine.data.enemies[enemy?.id],image=definition?.sprite??enemy?.sprite;
    return {key,image:enemy&&feigning(enemy)?FEIGNED_BONE_IMAGE:image,label:enemy?.name,material:definition?.impactMaterial??defaultPresentation.materialSprites[image]??'flesh'};
  }
  return {key};
}
export function emitFeedback(engine,{effects=[],sound=null,targets=['scene'],source,at=engine.feedback.clock,gain=1,phase,action,attackStart,castStart,timeline}){
  const f=engine.feedback;
  if(f.events.length>=64){
    // Additional trap sounds and monster tells must never displace a resolved strike.
    if(phase==='trap')return;
    const optional=f.events.findLastIndex(event=>event.phase==='habit'||event.phase==='trap');
    if(optional<0)throw Error('一度の演出数が多すぎます');
    f.events.splice(optional,1);
  }
  f.events.push({effects:[...effects],sound,targets:targets.map(t=>describeTarget(engine,t)),...(source?{source:describeTarget(engine,source)}:{}),...(phase?{phase}:{}),...(timeline?{timeline}:{}),...(attackStart?{attackStart:true}:{}),...(castStart?{castStart:true}:{}),...(action?{action}:{}),at:Math.min(5000,Math.max(0,at)),gain});
}
// Battle results are already resolved. This schedules presentation only; no waits or RNG.
export function playBattleCue(engine,id,source,targets,attacking=false,action,hitIndex=0,casting=false,skipSkillSound=false){
  const parries=targets.filter(t=>t.parried);
  const cue=engine.data.presentation?.cues[id];
  if(!cue){
    if(parries.length)emitFeedback(engine,{phase:'reaction',sound:'se_skill_parry_contact',targets:parries});
    return;
  }
  const start=engine.feedback.clock,travel=cue.battle?.impact??0;
  const ally=source.key.startsWith('actor:');
  const lead=attacking && cue.battle?.anticipation ? engine.data.presentation.attackLead?.[ally?'ally':'enemy']??0 : 0;
  const impact=start+Math.max(travel,lead),motion=impact-travel;
  if(cue.battle?.anticipation){
    const effects=[ally?(cue.battle.actorAnticipation??'actor_strike'):cue.battle.anticipation];
    const repeatCast=casting&&hitIndex>0;
    if(!repeatCast)emitFeedback(engine,{effects:motion>start?[]:effects,targets:[source],source:targets[0],at:start,phase:'windup',action,attackStart:attacking,castStart:casting});
    if(motion>start||repeatCast)emitFeedback(engine,{effects,targets:[source],source:targets[0],at:motion,phase:'anticipation'});
  }
  if(cue.battle?.projectile)emitFeedback(engine,{effects:[cue.battle.projectile],source,targets,at:motion,phase:'flight'});
  const missed=targets.length>0&&targets.every(t=>t.missed),guarded=targets.length>0&&targets.every(t=>t.guarded&&!t.partialBlock&&!(t.healing>0));
  const timeline=hitIndex>0?(cue.battle?.repeatTimeline??cue.battle?.timeline):cue.battle?.timeline;
  const landed=!attacking||targets.some(t=>t.damage>0);
  const zero=attacking&&targets.length>0&&targets.every(t=>t.blockedElements?.length&&!t.damage);
  // Suppress elemental impact art and its sound only when that element failed on every target.
  const effects=cue.effects.filter(fx=>targets.some(t=>impactEffectApplies(fx,t)));
  const sound=!skipSkillSound&&effects.length===cue.effects.length?cue.sound:null;
  const wards=targets.filter(t=>t.wardAbsorbed);
  const wardOnly=wards.length>0&&targets.every(t=>t.wardAbsorbed||t.missed);
  const parryOnly=parries.length>0&&targets.every(t=>t.parried||t.missed);
  const impactSound=missed?null:wardOnly?'se_skill_ward_absorb':parryOnly?'se_skill_parry_contact':guarded?'se_guard':zero?null:sound;
  emitFeedback(engine,{timeline:!missed&&landed&&!guarded?timeline:null,effects:missed||zero?[]:effects,sound:impactSound,source,targets,at:impact,phase:'impact',action});
  if(parries.length&&!parryOnly)emitFeedback(engine,{phase:'reaction',sound:'se_skill_parry_contact',targets:parries,at:impact});
  if(wards.length&&!wardOnly)emitFeedback(engine,{phase:'reaction',sound:'se_skill_ward_absorb',targets:wards,at:impact});
  const fallenBones=[],defeated=[];
  for(const target of targets.filter(t=>t.defeated)){
    // The lifecycle also reports poison/trap collapses. Align a direct kill with the strike.
    const pending=engine.feedback.events.findIndex(e=>e.sound==='se_skill_bone_collapse'&&!e.effects.length&&e.targets.some(t=>t.key===target.key));
    if(pending<0)defeated.push(target);
    else {engine.feedback.events.splice(pending,1);fallenBones.push(target);}
  }
  if(fallenBones.length)emitFeedback(engine,{effects:['fade_out'],sound:'se_skill_bone_collapse',targets:fallenBones,at:impact+160,phase:'defeat'});
  if(defeated.length)emitFeedback(engine,{effects:['fade_out'],sound:'se_enemy_fall',gain:.55,targets:defeated,at:impact+160,phase:'defeat'});
  // Borrow from the recovery for the longer call. Leave the hit a short beat of its own.
  const gap=cue.gap??0,recovery=Math.max(Math.min(90,gap),gap-(motion-start));
  engine.feedback.clock=Math.min(5000,impact+Math.max(recovery,defeated.length||fallenBones.length?420:0));
  return Boolean(sound&&impactSound===sound);
}
// Standalone tells share the action clock. Hit reactions are attached to the actual strike instead.
export function showBattleTell(engine,timeline,source,targets=[source],action){
  if(!targets.length||!engine.feedback||engine.feedback.events.length>=64)return;
  emitFeedback(engine,{phase:'habit',timeline,source,targets,action});
  engine.feedback.clock=Math.min(5000,engine.feedback.clock+150);
}
export function playCue(engine,id,targets){
  const cue=engine.data.presentation?.cues[id];if(!cue)return;
  emitFeedback(engine,{effects:cue.effects,sound:cue.sound,targets:targets??[cue.target==='target'?'scene':cue.target]});
  engine.feedback.clock=Math.min(5000,engine.feedback.clock+(cue.gap??0));
}
export function setScreenLayer(engine,command){
  const layers=engine.state.presentation.layers??={};
  if(command.op==='screen.clear'){delete layers[command.layer];return;}
  if(!Object.hasOwn(layers,command.layer)&&Object.keys(layers).length>=4)throw Error('画面レイヤーは最大4個です');
  layers[command.layer]={color:command.color,opacity:command.opacity,shade:command.shade??false};
}
