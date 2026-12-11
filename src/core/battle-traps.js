import {eraseScent} from './monster-counterplay.js';
import {TRAP_DURATION,trapSkillChoices} from './trap-skills.js';
import {unitKey} from './buffs.js';
import {battleAlive} from './frontline-lifecycle.js';
import {feigning,sealBones} from './feigned-death.js';
import {applyStun,clearGuard,guarded} from './battle-turns.js';
import {applyStatus,hasActiveStatus} from './status-effects.js';
import {hasMonsterHabit,MONSTER_HABITS} from './monster-habits.js';
import {abilityCategory} from './ability-category.js';

import {units,unit,name,enemySide,hostile,traps,spec,owned,remove,trapCue,trigger} from './battle-trap-state.js';
import {advancedTrapLabel,afterMarkedAttack,settleMarkedTarget,advancePendulum,fireBeacon,finishHitEffects,returnStrike,spreadLegacyPoison} from './battle-trap-effects.js';

export function disarmBattleTrap(engine, source) {
  const list=traps(engine.state);
  const enemyTraps=list.filter(t=>hostile(t,source));
  const side=enemyTraps.length?enemyTraps:list;
  const trap=side.find(t=>t.skill==='trap_dummy')??side[0];
  if(!trap)return;
  trapCue(engine,'se_skill_trap_disarm',trap.target);
  if(trap.skill==='trap_dummy'){
    if(--trap.remaining===0)remove(engine.state,trap);
    engine.state.battle.log.push(name(engine,source)+'はダミー罠を1基解除した。残り'+trap.remaining+'基。');
    return;
  }
  remove(engine.state,trap);
  engine.state.battle.log.push(name(engine,source)+'は'+name(engine,unit(engine.state,trap.owner))+'の'+engine.data.skills[trap.skill].name+'を解除した。');
}
export function trapKey(t) {return t.owner+'/'+t.skill;}
export function inducibleTraps(s) {return traps(s).filter(t=>t.skill!=='trap_dummy');}
export function trapLabel(engine,t){
  const s=engine.state;
  return name(engine,unit(s,t.owner))+'の'+engine.data.skills[t.skill].name+'（'+name(engine,unit(s,t.target))+advancedTrapLabel(engine,t)+'）';
}
export function battleTrapLabels(engine) {
  const s=engine.state;
  return traps(s).map(t=>trapLabel(engine,t));
}
export function placementProblem(engine,owner,skill,target=null) {
  const effect=skill.effects[0];
  if(effect?.type!=='set_trap')return '';
  const {state:s}=engine, kind=effect.trap, previous=owned(engine,owner);
  const list=traps(s), living=units(s).filter(u=>battleAlive(s,u));
  const same=u=>Boolean(owner.instance)===Boolean(u.instance);
  if(target && (skill.target==='enemy')===same(target))return 'この陣営には設置できません。';
  if(target && (kind==='coffin'?!feigning(target):!battleAlive(s,target)))return '設置対象の状態が合いません。';
  if(kind==='dummy' && list.some(t=>t.skill==='trap_dummy' && t.owner===unitKey(owner)))return '自分のダミー罠が残っています。';
  if(kind==='barb' && previous?.skill==='trap_barb' && previous.needles?.length>=3)return '返し針は3本までです。';
  if(kind==='pendulum' && list.some(t=>t.skill==='trap_pendulum'))return '振り子は戦場に1基までです。';
  if(kind==='beacon' && list.some(t=>t.skill==='trap_beacon'&&!hostile(t,owner)))return '灯台は各陣営1基までです。';
  if(kind==='legacy' && living.filter(u=>!same(u)).length<2)return '相手が2人以上必要です。';
  if(kind==='return' && living.filter(same).length<2)return '味方が2人以上必要です。';
  if(kind==='lifeline' && target && list.some(t=>t.skill==='trap_lifeline' && t.target===unitKey(target)))return 'この相手にはすでに繭が掛かっています。';
  if(kind==='lifeline' && target && s.battle.cocoonSaved?.includes(unitKey(target)))return 'この相手はすでに繭に救われています。';
  if(kind==='chime' && !owner.instance && s.gold<15)return '設置には15G必要です。';
  if(owner.instance && s.battle.trapExpenses?.[unitKey(owner)]?.includes(kind))return '持参した設置費用を使い切りました。';
  return '';
}
export function setBattleTrap(engine,owner,target,id) {
  placeTrap(engine,owner,target,id,false);
}
function placeTrap(engine,owner,target,id,prepared) {
  const s=engine.state, skill=engine.data.skills[id], effect=skill?.effects[0];
  if(effect?.type!=='set_trap'||!s.battle||!battleAlive(s,owner)||placementProblem(engine,owner,skill,target))return;
  const kind=effect.trap, previous=owned(engine,owner);
  if(kind==='dummy'){
    const remaining=3;
    (s.battle.traps??=[]).push({owner:unitKey(owner),target:unitKey(owner),skill:id,remaining,expires:s.battle.round+TRAP_DURATION.dummy-1});
    trapCue(engine,'se_skill_trap_set',unitKey(owner));
    s.battle.log.push(name(engine,owner)+'はダミー罠を'+remaining+'基仕掛けた。');
    return;
  }
  if(!prepared && previous?.prepared)return;
  if(!prepared && kind==='barb' && previous?.skill===id){
    (previous.needles??=[3]).push(3);
    trapCue(engine,'se_skill_trap_set',previous.target);
    s.battle.log.push(name(engine,owner)+'は返し針を重ねた。残り'+previous.needles.length+'本。');
    return;
  }
  if(previous && !prepared)remove(s,previous);
  if(owner.instance && (skill.materials||kind==='chime')){
    const expenses=s.battle.trapExpenses??={};
    (expenses[unitKey(owner)]??=[]).push(kind);
  }else if(kind==='chime')s.gold-=15;
  const t={owner:unitKey(owner),target:unitKey(target),skill:id};
  if(prepared){
    t.prepared=true;
    owner.mp-=skill.mp;
  }
  if(TRAP_DURATION[kind])t.expires=s.battle.round+TRAP_DURATION[kind]-1;
  if(kind==='barb')t.needles=[3];
  if(kind==='pendulum'){t.towardEnemy=!Boolean(owner.instance);t.remaining=3;}
  if(kind==='beacon')t.remaining=3;
  (s.battle.traps??=[]).push(t);
  trapCue(engine,'se_skill_trap_set',t.target);
  s.battle.log.push(name(engine,owner)+'は'+name(engine,target)+'に'+skill.name+'を仕掛けた。');
}
export function goblinTrap(engine,owner,allies,foes) {
  const previous=owned(engine,owner),d=engine.data;
  const level=d.enemies[owner.id].level??owner.levelBand??1;
  if(level>=d.jobProfile.personalSkills.nio.trigger_trap && owner.mp>=d.skills.trigger_trap.mp && goblinInductionTarget(engine,owner) && engine.random()<.4)return {id:'trigger_trap',target:owner};
  if(owner.mp>=d.skills.battle_disarm.mp && inducibleTraps(engine.state).some(t=>hostile(t,owner)) && engine.random()<.3)return {id:'battle_disarm',target:owner};
  if(previous){
    const dummy=engine.data.skills.trap_dummy;
    if(level>=d.jobProfile.personalSkills.nio.trap_dummy && owner.mp>=dummy.mp && !placementProblem(engine,owner,dummy) && engine.random()<.3)return {id:'trap_dummy',target:owner};
    if(previous.prepared)return null;
    if(previous.skill==='trap_barb' && !placementProblem(engine,owner,engine.data.skills.trap_barb) && engine.random()<.4)return {id:'trap_barb',target:owner};
    return null;
  }
  return chooseGoblinTrap(engine,owner,allies,foes);
}
export function goblinInductionTarget(engine,source){
  const s=engine.state,pool=inducibleTraps(s);
  return pool.find(t=>!hostile(t,source)&&t.skill==='trap_beacon'&&battleAlive(s,unit(s,t.target)))
    ??pool.find(t=>hostile(t,source)&&['trap_barb','trap_soot','trap_treadle','trap_snare','trap_net','trap_vise','trap_siphon'].includes(t.skill));
}
function chooseGoblinTrap(engine,owner,allies,foes,excludedKinds=[]) {
  const level=engine.data.enemies[owner.id].level??owner.levelBand??1;
  const pick=list=>list[Math.floor(engine.random()*list.length)];
  const choices=[];
  for(const id of trapSkillChoices(engine.data,level)){
    const skill=engine.data.skills[id],kind=skill.effects[0].trap;
    if(kind==='dummy'||excludedKinds.includes(kind)||owner.mp<skill.mp||placementProblem(engine,owner,skill))continue;
    if(kind==='fireline' && foes.filter(u=>hasActiveStatus(engine.data,engine.state,u,'oiled')).length<2)continue;
    if(kind==='ceiling' && foes.length<2)continue;
    let candidates=skill.target==='self'?[owner]:skill.target==='ally'?allies:foes;
    if(kind==='ring')candidates=candidates.filter(u=>engine.data.enemies[u.id]?.habits?.some(h=>['split_core','drop_division'].includes(h)));
    if(kind==='coffin')candidates=units(engine.state).filter(feigning);
    candidates=candidates.filter(u=>!placementProblem(engine,owner,skill,u));
    if(candidates.length)choices.push({id,kind,candidates});
  }
  if(!choices.length)return null;
  const kind=pick([...new Set(choices.map(v=>v.kind))]);
  const option=pick(choices.filter(v=>v.kind===kind));
  return {id:option.id,target:pick(option.candidates)};
}
export function prepareAmbushTraps(engine) {
  const s=engine.state,habit=MONSTER_HABITS.ambush_traps;
  const allies=s.battle.enemies.filter(u=>battleAlive(s,u));
  const foes=s.members.map(id=>s.actors[id]).filter(u=>battleAlive(s,u));
  if(!foes.length)return;
  for(const owner of allies){
    if(!hasMonsterHabit(engine.data,owner,'ambush_traps')||engine.random()>=habit.chance)continue;
    const kinds=[];
    for(let i=0;i<habit.count;i++){
      const choice=chooseGoblinTrap(engine,owner,allies,foes,kinds);
      if(!choice)break;
      const skill=engine.data.skills[choice.id];
      if(!kinds.length)s.battle.log.push(owner.name+'の伏せ罠！');
      placeTrap(engine,owner,choice.target,choice.id,true);
      kinds.push(skill.effects[0].trap);
    }
  }
}
function addTrapStun(engine, target, count) {
  if (applyStun(engine,target,{count,stack:'add'})) {
    engine.state.battle.log.push(name(engine,target)+'は'+count+'手分のスタンを受けた。');
  }
}
function maxHp(engine,target){return target.instance?target.stats.hp:engine.stats(target.id).hp;}
function maxMp(engine, target) {
  return target.instance ? target.stats.mp : engine.stats(target.id).mp;
}
function recoverTrapMp(engine, target, amount) {
  const restored=Math.min(amount,maxMp(engine,target)-target.mp);
  target.mp+=restored;
  if(restored>0)engine.state.battle.log.push(name(engine,target)+'のMPが'+restored+'回復した。');
}

export function snareAttack(engine,source,targets,contact) {
  const key=unitKey(source);let stopped=false;
  for(const t of traps(engine.state)){
    if(spec(engine,t).trap!=='snare'||!hostile(t,source))continue;
    const aimed=contact && targets.some(u=>unitKey(u)===t.target);
    if(!aimed){if(t.followers)t.followers=t.followers.filter(k=>k!==key);continue;}
    if(t.followers?.includes(key)){trigger(engine,t);addTrapStun(engine,source,1);stopped=true;}
    else (t.followers??=[]).push(key);
  }
  if(stopped)engine.state.battle.log.push(name(engine,source)+'は縄に足を取られ、攻撃できなかった。');
  return stopped;
}
export function bellBlocksDamage(engine,source,target,element,action) {
  if(!action || Boolean(source.instance)===Boolean(target.instance))return false;
  const key=(target.instance?'enemy:':'actor:')+element;
  if(action.bells?.has(key))return true;
  const bell=traps(engine.state).find(t=>hostile(t,source) && spec(engine,t).trap==='bell' && spec(engine,t).element===element && !t.charged);
  if(!bell)return false;
  if(element==='lightning'){
    trigger(engine,bell,false);
    bell.charged=true;bell.expires=engine.state.battle.round+1;
    engine.state.battle.log.push('雷の鈴が雷を受け止めた。次の魔法を敵味方どちらでも最大6MP肩代わりする。');
  }else{
    trigger(engine,bell);
    if(element==='water')action.wash=true;
  }
  (action.bells??=new Set()).add(key);
  return true;
}
export function trapDamageRate(engine,source,target,element,projectile,action) {
  if(element && bellBlocksDamage(engine,source,target,element,action))return 0;
  if(!projectile || !action || action.netUsed || Boolean(source.instance)===Boolean(target.instance))return 1;
  const net=traps(engine.state).find(t=>hostile(t,source) && spec(engine,t).trap==='net');
  if(!net)return 1;
  trigger(engine,net);
  action.netUsed=true;
  addTrapStun(engine,source,1);
  return .25;
}
export function afterTrapAction(engine,source,targets,results,id,skill,contact,strike,itemId) {
  const s=engine.state;
  afterMarkedAttack(engine,source,targets,results,contact,strike);
  for(const t of traps(s)){
    if(!traps(s).includes(t))continue;
    const kind=spec(engine,t).trap;
    if(kind==='treadle' && contact && results.some(r=>r.hit)){
      trigger(engine,t);
      if(battleAlive(s,source))strike(unit(s,t.owner),source,t.skill,2);
      continue;
    }
    if(!hostile(t,source))continue;
    if(kind==='siphon' && !itemId && skill.mp>0 && abilityCategory(id)==='magic'){
      trigger(engine,t);
      const loss=Math.min(source.mp,Math.max(8,skill.mp*2));
      source.mp-=loss;
      s.battle.log.push(name(engine,source)+'のMPが'+loss+'減った。');
      recoverTrapMp(engine,unit(s,t.owner),loss);
      continue;
    }
    if(!contact||!['barb','soot','ceiling'].includes(kind))continue;
    const hit=targets.find(u=>!hostile(t,u) && (kind==='barb'||unitKey(u)===t.target) &&
      results.some(r=>r.key===unitKey(u)&&(kind==='ceiling'||r.hit)));
    if(!hit)continue;
    const owner=unit(s,t.owner);
    if(kind==='barb'){
      releaseBarbs(engine,t,source,strike);
    }else if(kind==='soot'&&guarded(s.battle,hit)){
      trigger(engine,t);
      if(battleAlive(s,source))strike(owner,source,t.skill,1.5);
      if(applyStatus(engine.data,s,source,'blindness',undefined,2))s.battle.log.push(name(engine,source)+'の目に煤が入った。');
    }else if(kind==='ceiling'){
      if(t.round===s.battle.round && t.first!==unitKey(source)){
        trigger(engine,t);
        for(const u of [unit(s,t.first),source])if(battleAlive(s,u))strike(owner,u,t.skill,2.5);
      }else{t.first=unitKey(source);t.round=s.battle.round;}
    }
  }
}
function releaseBarbs(engine,t,source,strike){
  const s=engine.state,owner=unit(s,t.owner);
  const remaining=[];
  for(const uses of t.needles??[3]){
    if(battleAlive(s,source)){
      strike(owner,source,t.skill,.3);
      if(engine.random()<.25 && applyStatus(engine.data,s,source,'poison'))s.battle.log.push(name(engine,source)+'は返し針で毒を受けた。');
    }
    if(uses>1 && engine.random()>=.2)remaining.push(uses-1);
  }
  t.needles=remaining;
  trigger(engine,t,!remaining.length);
}
export function viseStopsCover(engine,cover) {
  if(!guarded(engine.state.battle,cover))return false;
  for(const t of traps(engine.state)){
    if(spec(engine,t).trap!=='vise'||!hostile(t,cover))continue;
    const key=unitKey(cover);
    if(!t.guards?.includes(key)){(t.guards??=[]).push(key);continue;}
    trigger(engine,t);clearGuard(engine.state.battle,cover);addTrapStun(engine,cover,3);return true;
  }
  return false;
}
export function spreadTrapFire(engine,burning,ignite) {
  const s=engine.state;
  const t=traps(s).find(t=>spec(engine,t).trap==='fireline'&&hostile(t,burning));
  if(!t)return;
  const others=units(s).filter(u=>u!==burning && hostile(t,u) && battleAlive(s,u) && hasActiveStatus(engine.data,s,u,'oiled'));
  if(!others.length)return;
  burnOilLine(engine,t,burning,others,ignite);
}
function burnOilLine(engine,t,burning,others,ignite) {
  const s=engine.state;
  trigger(engine,t);
  others.forEach(ignite);
  units(s).filter(u=>!hostile(t,u)&&battleAlive(s,u)&&hasActiveStatus(engine.data,s,u,'oiled')).forEach(ignite);
  for(const u of (burning?[burning,...others]:others)){
    if(battleAlive(s,u) && hasActiveStatus(engine.data,s,u,'ablaze'))addTrapStun(engine,u,1);
  }
}
export function settleTrapDeaths(engine,deferLinkedDamage=false) {
  const s=engine.state,b=s.battle;
  for(const t of traps(s)){
    const target=unit(s,t.target),kind=spec(engine,t).trap;
    if(!battleAlive(s,unit(s,t.owner)) || (kind==='coffin'&&!feigning(target))){
      remove(s,t);continue;
    }
    if(kind==='ring' && !deferLinkedDamage && (!battleAlive(s,target)||t.partner&&!battleAlive(s,unit(s,t.partner)))){
      remove(s,t);continue;
    }
    settleMarkedTarget(engine,t,target);
    if(kind==='coffin' && b.enemies.some(e=>e!==target && hostile(t,e) && e.hp===0 && !feigning(e) && !b.recordedKills?.includes(e.instance))){
      closeCoffin(engine,t);
    }
  }
}
function closeCoffin(engine,t){
  const s=engine.state;
  trigger(engine,t);
  for(const e of units(s))if(hostile(t,e)&&feigning(e))sealBones(engine,e);
  for(const ally of units(s))if(!hostile(t,ally)&&battleAlive(s,ally))recoverTrapMp(engine,ally,Math.ceil(maxMp(engine,ally)/4));
}
// A manual trigger has no incoming attack, spell payment or healing amount.
// Only stored targets and resources can supply the missing parts of an effect.
export function induceBattleTrap(engine,source,t,strike,ignite) {
  const s=engine.state;
  if(!inducibleTraps(s).includes(t))return false;
  const {trap:kind,element}=spec(engine,t),owner=unit(s,t.owner),target=unit(s,t.target);
  const log=message=>s.battle.log.push(message);
  log(name(engine,source)+'は'+name(engine,owner)+'の'+engine.data.skills[t.skill].name+'を誘発した。');
  switch(kind){
    case 'barb':
      log('返し針は誰にも当たらず、針ごとに1回分を消費した。');
      releaseBarbs(engine,t,null,strike);
      break;
    case 'ceiling':
      trigger(engine,t);
      if(t.round===s.battle.round && t.first && battleAlive(s,unit(s,t.first)))strike(owner,unit(s,t.first),t.skill,2.5);
      else log('吊り天井が落ちた。下には誰もいなかった。');
      break;
    case 'bell':
      if(element==='lightning' && !t.charged){
        trigger(engine,t,false);
        t.charged=true;t.expires=s.battle.round+1;
        log('雷の鈴に電気がたまった。次の魔法の消費MPを最大6肩代わりする。');
      }else{
        trigger(engine,t);
        if(element==='water')finishHitEffects(engine,{wash:true});
      }
      break;
    case 'fireline':
      burnOilLine(engine,t,null,units(s).filter(u=>hostile(t,u)&&battleAlive(s,u)&&hasActiveStatus(engine.data,s,u,'oiled')),ignite);
      break;
    case 'coffin': closeCoffin(engine,t);break;
    case 'legacy':
      trigger(engine,t);
      if(hasActiveStatus(engine.data,s,target,'poison'))spreadLegacyPoison(engine,t);
      else log('札の相手は毒を受けていないため、毒は広がらなかった。');
      break;
    case 'beacon': fireBeacon(engine,t,strike);break;
    case 'pendulum':
      advancePendulum(engine,t);
      log(t.remaining?'振り子が'+(t.towardEnemy?'敵':'味方')+'側へ向きを変えた。':'振り子が最後の一往復を終えて壊れた。');
      break;
    case 'chime':
      if(t.charged)trigger(engine,t);
      else{trigger(engine,t,false);t.charged=true;log('小鐘が鳴った。'+name(engine,target)+'が次に使う魔法の消費MPを最大12肩代わりする。');}
      break;
    case 'cup': {
      const ally=units(s).filter(u=>!hostile(t,u)&&battleAlive(s,u)).sort((a,b)=>a.hp/maxHp(engine,a)-b.hp/maxHp(engine,b))[0];
      trigger(engine,t);
      if(ally && t.reserve){const gain=Math.min(t.reserve,maxHp(engine,ally)-ally.hp);ally.hp+=gain;if(gain>0)eraseScent(engine,ally);log(name(engine,ally)+'は受け皿で'+gain+'HP回復した。');}
      else log('受け皿は空だった。');
      break;
    }
    case 'lifeline':
      trigger(engine,t);
      if(battleAlive(s,target)){
        (s.battle.cocoonSaved??=[]).push(t.target);
        finishHitEffects(engine,{saved:new Set([target])});
      }
      break;
    case 'return':
      trigger(engine,t);
      if(t.previous)returnStrike(engine,unit(s,t.previous),target,strike);
      else log('札に反撃者が記録されていない。');
      break;
    case 'ring':
      trigger(engine,t,!t.partner || --t.remaining===0);
      log('留め輪が鳴った。分けるダメージがなく、誰のHPも減らなかった。');
      break;
    case 'net': case 'siphon': case 'soot': case 'snare': case 'vise':
    case 'treadle': case 'fork': case 'gutter':
      trigger(engine,t);
      log(kind==='gutter'?'回復が起きていないため、横樋を流れるHPは0。':'空撃ちになり、誰にも当たらなかった。');
      break;
  }
  return true;
}
export function trapsValid(data,s) {
  const b=s.battle,list=b?.traps??[];
  if(!b)return true;
  if(!Array.isArray(s.battle.enemies)||!Array.isArray(s.members)||!s.actors||!s.battle.enemies.every(u=>u?.instance)||!s.members.every(id=>s.actors[id]))return false;
  if(!Array.isArray(list)||b.traps!==undefined&&!list.length||list.length>2*s.members.length+b.enemies.length*(1+MONSTER_HABITS.ambush_traps.count))return false;
  const keys=new Set(units(s).map(unitKey)),owners=new Set();
  const keyList=(v,side)=>v===undefined||Array.isArray(v)&&v.length<=keys.size&&new Set(v).size===v.length&&v.every(k=>keys.has(k)&&enemySide(k)===side);
  if(b.cocoonSaved!==undefined && (!Array.isArray(b.cocoonSaved)||new Set(b.cocoonSaved).size!==b.cocoonSaved.length||!b.cocoonSaved.every(k=>keys.has(k))))return false;
  if(b.trapExpenses!==undefined && (!b.trapExpenses||typeof b.trapExpenses!=='object'||Array.isArray(b.trapExpenses)||!Object.entries(b.trapExpenses).every(([k,paid])=>keys.has(k)&&enemySide(k)&&Array.isArray(paid)&&paid.length>0&&new Set(paid).size===paid.length&&paid.every(v=>['chime','lifeline','beacon'].includes(v)))))return false;
  const count=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const unique=new Set(),preparedKinds=new Map(),decoyOwners=new Set();
  return list.every(t=>{
    if(!t||!keys.has(t.owner)||!keys.has(t.target))return false;
    const effect=data.skills[t.skill]?.effects?.[0],kind=effect?.trap,foe=!enemySide(t.owner);
    if(kind==='dummy'){
      if(decoyOwners.has(t.owner)||t.owner!==t.target||!count(t.remaining,1,3)||!count(t.expires,b.round,b.round+TRAP_DURATION.dummy-1))return false;
      decoyOwners.add(t.owner);
      return Object.keys(t).every(k=>['owner','target','skill','remaining','expires'].includes(k));
    }
    if(owners.has(t.owner))return false;
    if(t.prepared!==undefined){
      const owner=unit(s,t.owner),kinds=preparedKinds.get(t.owner)??new Set();
      if(t.prepared!==true||!hasMonsterHabit(data,owner,'ambush_traps')||kinds.has(kind)||kinds.size>=MONSTER_HABITS.ambush_traps.count)return false;
      if(!trapSkillChoices(data,data.enemies[owner.id].level??owner.levelBand??1).includes(t.skill))return false;
      kinds.add(kind);
      preparedKinds.set(t.owner,kinds);
    }else{
      if(preparedKinds.has(t.owner))return false;
      owners.add(t.owner);
    }
    const additions={barb:['needles'],pendulum:['remaining','towardEnemy'],beacon:['remaining'],cup:['reserve'],ring:['remaining','partner'],return:['previous'],chime:['charged'],bell:['charged']};
    const extra=additions[kind]??[];
    const duration=TRAP_DURATION[kind]??(kind==='bell'&&t.charged?2:0);
    if(duration?!count(t.expires,b.round,b.round+duration-1):t.expires!==undefined)return false;
    if(t.needles!==undefined && (!Array.isArray(t.needles)||!count(t.needles.length,1,3)||!t.needles.every(n=>count(n,1,3))))return false;
    if(t.charged!==undefined && (t.charged!==true||kind==='bell'&&effect.element!=='lightning'))return false;
    if(kind==='pendulum' && (typeof t.towardEnemy!=='boolean'||!count(t.remaining,1,3)))return false;
    if(kind==='beacon' && !count(t.remaining,1,3))return false;
    if(kind==='pendulum'||kind==='beacon'){
      const tag=kind==='beacon'?kind+foe:kind;
      if(unique.has(tag))return false;
      unique.add(tag);
    }
    if(kind==='ring' && (t.partner!==undefined?(!keys.has(t.partner)||t.partner===t.target||enemySide(t.partner)!==foe||!count(t.remaining,1,2)):t.remaining!==undefined))return false;
    if(t.previous!==undefined&&(!keys.has(t.previous)||enemySide(t.previous)===foe))return false;
    if(t.reserve!==undefined&&!count(t.reserve,1,60))return false;
    return effect?.type==='set_trap' && Object.keys(t).every(k=>['owner','target','skill','prepared','guards','followers','first','round',...(duration?['expires']:[]),...extra].includes(k)) &&
      (enemySide(t.target)===foe)===(data.skills[t.skill].target==='enemy') &&
      (t.guards===undefined||kind==='vise'&&keyList(t.guards,foe)) &&
      (t.followers===undefined||kind==='snare'&&keyList(t.followers,foe)) &&
      (t.first===undefined&&t.round===undefined||kind==='ceiling'&&keys.has(t.first)&&enemySide(t.first)===foe&&Number.isInteger(t.round)&&t.round>=1&&t.round<=s.battle.round);
  });
}
