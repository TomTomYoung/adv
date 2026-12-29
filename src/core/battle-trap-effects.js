import {lampCost} from './rare-lamps.js';
import {eraseScent} from './monster-counterplay.js';
import {unitKey} from './buffs.js';
import {battleAlive} from './frontline-lifecycle.js';
import {feigning} from './feigned-death.js';
import {stunned} from './battle-turns.js';
import {applyStatus,hasActiveStatus,removeStatus,statusControl,rollActionStatus,wakeOnDamage} from './status-effects.js';
import {abilityCategory} from './ability-category.js';
import {traps,unit,units,name,hostile,trigger,remove,armChime} from './battle-trap-state.js';

const maxHp=(engine,u)=>u.instance?u.stats.hp:engine.stats(u.id).hp;
const living=(engine,t,opposed)=>units(engine.state).filter(u=>hostile(t,u)===opposed&&battleAlive(engine.state,u));
const find=(engine,kind,predicate)=>traps(engine.state).find(t=>t.skill==='trap_'+kind&&predicate(t));

export function advancedTrapLabel(engine,t) {
  const {state:s}=engine;
  const parts=[];
  if(t.skill==='trap_barb'){
    const needles=t.needles??[3];
    parts.push((t.owner.startsWith('enemy:')?'敵側':'味方側')+'・針'+needles.length+'本・各針の残り'+needles.join('・')+'回');
  }
  if(t.skill==='trap_pendulum')parts.push((t.towardEnemy?'敵':'味方')+'向き・あと'+t.remaining+'回');
  if(t.skill==='trap_dummy')parts.push('残り'+t.remaining+'基');
  if(t.skill==='trap_beacon')parts.push('残弾'+t.remaining);
  if(t.reserve)parts.push('蓄え'+t.reserve+'HP');
  if(t.charged)parts.push('次の魔法を肩代わり');
  if(t.previous)parts.push('前の標的 '+name(engine,unit(s,t.previous)));
  if(t.guards?.length)parts.push('かばった者 '+t.guards.map(k=>name(engine,unit(s,k))).join('・'));
  if(t.partner)parts.push('分体 '+name(engine,unit(s,t.partner))+'・残り'+t.remaining+'回');
  if(t.expires!==undefined)parts.push('残り'+(t.expires-s.battle.round+1)+'巡');
  return parts.length?'／'+parts.join('、'):'';
}
export function swingPendulum(engine,source,guard) {
  const t=find(engine,'pendulum',t=>t.towardEnemy===Boolean(source.instance));
  if(!t)return false;
  engine.state.battle.log.push(name(engine,source)+(guard?'は防御して振り子を押し返した。':'の最初の一打は振り子で空振りした。'));
  advancePendulum(engine,t);
  return true;
}
export function advancePendulum(engine,t){
  t.towardEnemy=!t.towardEnemy;
  trigger(engine,t,--t.remaining===0);
}
export function turnFork(engine,source) {
  const t=find(engine,'fork',t=>hostile(t,source));
  if(!t)return false;
  trigger(engine,t);
  return true;
}
export function bindSplit(engine,parent,child) {
  for(const t of traps(engine.state))if(t.skill==='trap_ring' && !t.partner && t.target===unitKey(parent)){
    t.partner=unitKey(child);t.remaining=2;
    engine.state.battle.log.push('留め輪が'+name(engine,parent)+'と'+name(engine,child)+'をつないだ。');
  }
}
export function passHealing(engine,source,target,amount,max,single=true) {
  const s=engine.state,actual=Math.min(max-target.hp,amount);
  if(!s.battle||target.hp<=0||Boolean(source.instance)!==Boolean(target.instance))return actual;
  const gutter=source!==target && actual>0 && find(engine,'gutter',t=>t.target===unitKey(target));
  let stolen=0;
  if(gutter){
    stolen=Math.floor(actual*.75);
    const ally=living(engine,gutter,false).sort((a,b)=>a.hp/maxHp(engine,a)-b.hp/maxHp(engine,b))[0];
    trigger(engine,gutter);
    if(ally){const gain=Math.min(stolen,maxHp(engine,ally)-ally.hp);ally.hp+=gain;if(gain>0)eraseScent(engine,ally);s.battle.log.push(name(engine,ally)+'に横樋から'+gain+'HP。');}
  }
  if(single && amount>actual){
    for(const t of traps(s))if(t.skill==='trap_cup'&&!t.reserve&&!hostile(t,target)){
      t.reserve=Math.min(60,Math.floor((amount-actual)*1.5));
      s.battle.log.push('受け皿に'+t.reserve+'HPを蓄えた。');
    }
  }
  return actual-stolen;
}
export function protectedDamage(engine,source,target,damage,action){
  if(!damage||!action||Boolean(source.instance)===Boolean(target.instance))return damage;
  if(action.saved?.has(target))return 0;
  if(damage<target.hp||target.hp<=0)return damage;
  const t=find(engine,'lifeline',t=>t.target===unitKey(target));
  if(!t||engine.state.battle.cocoonSaved?.includes(t.target))return damage;
  trigger(engine,t);
  (engine.state.battle.cocoonSaved??=[]).push(t.target);
  (action.saved??=new Set()).add(target);
  return target.hp-1;
}
export function afterIncomingHit(engine,source,target,loss){
  if(!loss||target.hp<=0||Boolean(source.instance)===Boolean(target.instance)||target.hp>maxHp(engine,target)*.35)return;
  const t=find(engine,'cup',t=>t.reserve&&!hostile(t,target));
  if(t){const gain=Math.min(t.reserve,maxHp(engine,target)-target.hp);trigger(engine,t);target.hp+=gain;if(gain>0)eraseScent(engine,target);engine.state.battle.log.push(name(engine,target)+'は受け皿で'+gain+'HP回復した。');}
}
export function finishHitEffects(engine,action) {
  for(const u of action.saved??[]){
    if(!battleAlive(engine.state,u))continue;
    const gain=Math.min(45,maxHp(engine,u)-u.hp);u.hp+=gain;if(gain>0)eraseScent(engine,u);
    engine.state.battle.log.push(name(engine,u)+'は繭で'+gain+'HP回復した。');
  }
  if(action.wash){
    for(const u of units(engine.state)){removeStatus(u,'oiled');removeStatus(u,'ablaze');}
    engine.state.battle.log.push('水の鈴が割れ、両陣営の油と火だるまが洗い流された。');
  }
}
export function forgetReturnTarget(engine,source) {
  for(const t of traps(engine.state))if(t.skill==='trap_return'&&t.target===unitKey(source))delete t.previous;
}
export function afterMarkedAttack(engine,source,targets,results,contact,strike) {
  const s=engine.state, victim=targets[0], single=contact&&targets.length===1&&Boolean(source.instance)!==Boolean(victim.instance);
  for(const t of [...traps(s)]){
    if(t.skill==='trap_return' && t.target===unitKey(source)){
      if(!single){delete t.previous;continue;}
      const last=t.previous;t.previous=unitKey(victim);
      if(!last||last===t.previous)continue;
      const responder=unit(s,last);trigger(engine,t);
      returnStrike(engine,responder,source,strike);
    }
    if(t.skill==='trap_ring' && t.partner && single && !hostile(t,source)){
      const key=unitKey(victim);
      if(key!==t.partner && key!==t.target)continue;
      const loss=results.filter(r=>r.key===key).reduce((sum,r)=>sum+(r.linkedLoss??0),0);
      if(!loss)continue;
      const other=unit(s,key===t.target?t.partner:t.target), damage=Math.floor(loss*.6);
      if(battleAlive(s,other)){other.hp=Math.max(0,other.hp-damage);if(damage)wakeOnDamage(engine,other);s.battle.log.push(name(engine,other)+'に留め輪で'+damage+'。');}
      trigger(engine,t,--t.remaining===0||!battleAlive(s,victim)||!battleAlive(s,other));
    }
  }
}
export function returnStrike(engine,responder,target,strike){
  const s=engine.state;
  if(battleAlive(s,responder)&&battleAlive(s,target)&&!stunned(s.battle,responder)&&!statusControl(engine.data,s,responder)&&!rollActionStatus(engine,responder,'actionFailureChance'))strike(responder,target,'attack',1);
}
export function settleMarkedTarget(engine,t,target){
  const s=engine.state;
  if(t.skill==='trap_legacy'&&!battleAlive(s,target)&&!feigning(target)){
    trigger(engine,t);
    if(!hasActiveStatus(engine.data,s,target,'poison'))return;
    spreadLegacyPoison(engine,t);
  }
  if(['trap_gutter','trap_return','trap_chime','trap_lifeline'].includes(t.skill)&&!battleAlive(s,target))remove(s,t);
}
export function spreadLegacyPoison(engine,t){
  let count=0;
  for(const u of living(engine,t,true).filter(u=>unitKey(u)!==t.target).sort((a,b)=>b.hp-a.hp)){
    if(!u.statuses.includes('poison')&&applyStatus(engine.data,engine.state,u,'poison',{turns:1},2)){
      engine.state.battle.log.push(name(engine,u)+'に毒継ぎ札の毒Lv2。');
      if(++count===2)break;
    }
  }
}
export function trapSpellCost(engine,source,id,skill,commit=false) {
  skill=lampCost(engine.state,source,id,skill,commit);
  if(!skill.mp || !engine.state.battle || abilityCategory(id)!=='magic')return skill;
  let cost=skill.mp;
  for(const t of traps(engine.state)){
    if(!t.charged)continue;
    const limit=t.skill==='trap_chime'&&t.target===unitKey(source)?12:t.skill==='trap_bell_lightning'?6:0;
    if(!limit)continue;
    cost=Math.max(0,cost-limit);
    if(commit)trigger(engine,t);
    if(!cost)break;
  }
  return cost===skill.mp?skill:{...skill,mp:cost};
}
export function magicPaid(engine,source,id,spent) {
  if(spent>0 && !source.mp && abilityCategory(id)==='magic')armChime(engine.state,source);
}
export function aimBeacon(engine,source,target){
  for(const t of traps(engine.state))if(t.skill==='trap_beacon' && !hostile(t,source) && hostile(t,target))t.target=unitKey(target);
}
export function trapRoundEnd(engine,strike){
  const s=engine.state;
  for(const t of [...traps(s)]){
    if(!traps(s).includes(t))continue;
    const target=unit(s,t.target);
    if(t.skill==='trap_ring'&&(!battleAlive(s,target)||t.partner&&!battleAlive(s,unit(s,t.partner)))){remove(s,t);continue;}
    if(t.skill==='trap_beacon'&&battleAlive(s,target)&&battleAlive(s,unit(s,t.owner))){
      fireBeacon(engine,t,strike);
    }
    if(t.expires<=s.battle.round)remove(s,t);
  }
}

export function fireBeacon(engine,t,strike){
  trigger(engine,t,false);
  const s=engine.state,target=unit(s,t.target);
  if(battleAlive(s,target)){
    const resist=target.resist??engine.data.actors[target.id]?.resist??{};
    const weakness=s.battle.analyzed.includes(target.instance) && ['fire','ice','lightning','water','light','earth','wind','dark'].filter(e=>resist[e]>1).sort((a,b)=>resist[b]-resist[a])[0];
    strike(unit(s,t.owner),target,t.skill,.65,weakness||'physical');
  }else s.battle.log.push('灯台は標的を失い、空撃ちした。');
  if(--t.remaining===0)remove(s,t);
}
