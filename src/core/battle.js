import {missStar,breathe,choirHeal,beginFireBattle,fireEnemyStats,hitBonus,adjustParts,healingBonus,fireGuard,libraryUse} from './fire-battle.js';
import {recordVictory} from './oil-sources.js';
import {kit,current,siteFire} from './flame.js';
import {publishLamps} from './personal-lights.js';
import {storyOpposition} from './story-opposition.js';
import {updateBattleLight,enemyLampAction} from './battle-light.js';
import {partyLamps,lampActionReason,actOnLamp,waterOnLamps} from './personal-lights.js';
import {breakLogDam,counterplayHit,counterplayRoundEnd,eraseScent,imprintHit,printAction} from './monster-counterplay.js';
import {DAMAGE_ELEMENTS,damagePowerType,damageRawComponents,effectHasElement,infuseDamageEffect,roundDamage,damageHitPacket,hitHasElement} from './damage-components.js';
import {monsterEquipmentHit,monsterEquipmentStats,monsterEquipmentTurn,monsterWeaponType,recoverMonsterLoot} from './monster-equipment.js';
import {closedGate,fixedKnightTarget,followsAnchor,heavyKnightSkill,knightHit,prepareKnightAction} from './heavy-bee-knights.js';
import {unitWeaponType} from './monster-loadouts.js';
import {regionalRoundEnd,regionalStopBleeding,regionalHit,regionalGuardHit,regionalIntercept,regionalDeflect,regionalRestriction,breakWaxSeal,regionalBuff,takeEmber} from './regional-monsters.js';
import {beginBestiary, bestiaryTurn, bestiaryHit, ironIntercept, collectLoans, claimedMedicine, rememberSpell, afterBestiaryAttack, onPartyHealed} from './bestiary-combat.js';
import {bestiaryHabits} from './bestiary-habits.js';
import {afterIncomingHit,aimBeacon,finishHitEffects,forgetReturnTarget,magicPaid,passHealing,protectedDamage,swingPendulum,trapRoundEnd,trapSpellCost,turnFork} from './battle-trap-effects.js';
import {giveMedicine,chooseHerbalistMedicine} from './medicines.js';
import {bellBlocksDamage,disarmBattleTrap,afterTrapAction,placementProblem,goblinInductionTarget,inducibleTraps,induceBattleTrap,trapKey,prepareAmbushTraps,setBattleTrap,settleTrapDeaths,snareAttack,spreadTrapFire,trapDamageRate,viseStopsCover} from './battle-traps.js';
import {sootOnHit} from './soot-smoke.js';
import {oilBurnout,slimeAfterDamage,slimeDeflect,slimeHitType,slimeInitiative,slimeMoved,slimePower,slimeTurn} from './slime-actions.js';
import {settleSkeletonCrown,skeletonAfterDamage,skeletonGuardBroken,skeletonInterrupted,skeletonTurn} from './skeleton-actions.js';
import {feigning,finishOnly,reviveBones,sealBones} from './feigned-death.js';
import {abilityCategory} from './ability-category.js';
import {fatalHitHabit,hasMonsterHabit} from './monster-habits.js';
import {forgeTechnique,eatHoney,beatDrum,reforge} from './monster-workshop.js';
import {callMonsterAlly} from './battle-reinforcements.js';
import {familyTurn} from './monster-family-actions.js';
import {depth, familyAccuracy, familyAfterHit, familyAfterMove, familyIntercept, familyPower, syncFamilyBattle} from './monster-family-field.js';
import {EMBER_MOTH, hasWhistled, joinReinforcements, mothSummonPositions, summonMoths} from './battle-reinforcements.js';
import {cleanseCandidates, consumeWaterWard, hasActiveStatus, statusLevel} from './status-effects.js';
import {battleAlive,frontlinePresent,frontlineState,removeFrontline,knockbackFrontline,syncFrontlineDefeats} from './frontline-lifecycle.js';
import {isFrontline,frontPosition,frontlineUnits,frontlineMovePlan,moveFrontline,prepareFrontlineRound,traceFrontline,frontlineRevivePosition} from './battle-frontline.js';
import {frontlineTargetPlan,frontlineSelections,frontlineProfile,frontlineAttackFactor} from './frontline-targeting.js';
import {resolveFrontlineAttack} from './frontline-resolution.js';
const spatial=s=>isGrid(s)||isFrontline(s);
const targetPlan=(...args)=>(isFrontline(args[0].state)?frontlineTargetPlan:gridTargetPlan)(...args);
const targetSelections=(...args)=>(isFrontline(args[0].state)?frontlineSelections:gridSelections)(...args);
import {isGrid,gridStart,gridMovePlan,gridCells,position,distance,revivePosition} from './battle-grid.js';
import {gridTargetPlan,gridSelections,targetingProfile} from './battle-targeting.js';
import {effectiveSkill,recordSkillUse} from './skill-levels.js';
import {captureClassParticipants,recordClassBattle,recordWeaponUse} from './skill-progression.js';
import {learnAfterAction} from './skill-learning.js';
import {resolvePreemptive,applyStun,consumeStun,applyGuard,clearGuard,forgetTrapGuard,stunned,guardLevel,guardDamageRate} from './battle-turns.js';
import {medicineOnMagic,applyStatus,removeStatus,statusStats,tickStatuses,applyStatusClock,recoverStatuses,statusAbilityReason,statusActionReason,rollActionStatus,statusAccuracy,statusEffectAtLevel,activeStatuses,statusControl,clearBattleStatuses,wakeOnDamage,criticalChance,CRITICAL_DAMAGE_MULTIPLIER} from './status-effects.js';
import {ignitionReason} from './fire-hazards.js';
import {finishIncidentBattle} from './incidents.js';
import {beginBattleResult} from './battle-results.js';
import {wetResistance,wetAfterSkill,wetSkillBlocked} from './wet.js';
import {canRepel,kindlePortable} from './systems/fire-network.js';
import {dungeonBattleStart,dungeonBattleRound,dungeonBattleEnd,dungeonAbilityReason,dungeonEffectActive,dungeonBuffs,dungeonDamageScale} from './dungeons.js';
import {scaledEnemy,guardCycleLimit} from './enemy.js';
import {recordDefeated,recordResult} from './records.js';
import {skillDefinitionErrors} from './job-validation.js';
import {clone} from './expression.js';
import {pushBranch,pump} from './script.js';
import {passives,permission,costProblem,payCost} from './jobs.js';
import {buffAccuracy,unitKey,buffStats,buffResistance,addBuff,tickBuffs,actionBuffs,actionPower,consumePhysicalHitRate} from './buffs.js';
import {triggerBattleEvent} from './battle-events.js';
import {consumeFieldBattleSignals} from './field-signals.js';
import {describeTarget,emitFeedback,playBattleCue} from './feedback.js';
export function startBattle(engine,id,continuations,options={}){
  if(engine.state.battle||engine.state.battleResult)throw new Error('戦闘は重複して開始できません');
  const roles=storyOpposition(engine.data,continuations?.frame?.script,id);
  const base=engine.data.encounters[id];
  const encounter=base && roles ? {...base,text:roles.text} : base;
  if(!encounter)throw new Error(`不明な戦闘: ${id}`);
  const opening=options.intro??encounter.text;
  let enemyScale=options.enemyScale??1;
  if(encounter.progression){
    const {actors,members}=engine.state;
    const levels=members.filter(id=>actors[id].hp>0).map(id=>actors[id].level);
    if(levels.length){
      const partyLevel=Math.round(levels.reduce((a,b)=>a+b,0)/levels.length);
      const {dungeon,level}=encounter.progression;
      const {underlevelMultipliers,fullPressureLevel}=engine.data.encounterGroups.dungeons[dungeon].progression;
      const gap=Math.max(0,Math.min(level-partyLevel,underlevelMultipliers.length-1));
      enemyScale*=1+(underlevelMultipliers[gap]-1)*Math.min(1,level/fullPressureLevel);
    }
  }
  const layout=gridStart(engine.data,engine.state,encounter,options);
  consumeFieldBattleSignals(engine.data,engine.state);
  dungeonBattleStart(engine);
  engine.state.records.battles++;
  engine.state.battle={...layout,recordedKills:[],encounter:id,round:1,enemies:encounter.enemies.map((id,i)=>Object.assign(scaledEnemy(engine.data.enemies[id],i,enemyScale),roles?.foes[i])),acted:[],turnQueue:null,turnIndex:0,guards:[],buffs:[],covers:[],analyzed:[],continuations:clone(continuations),log:[opening],musicBefore:engine.state.presentation.music};
  if(isFrontline(engine.state))for(const key of encounter.frontlineDown??[]){const u=frontlineUnits(engine.state).find(u=>unitKey(u)===key);u.hp=0;}
  if(options.normal)engine.state.battle.normal=true;
  beginFireBattle(engine);
  engine.state.battle.classParticipants=captureClassParticipants(engine.data,engine.state);
  if(enemyScale!==1)engine.state.battle.enemyScale=enemyScale;
  // Battles saved before the pace change finish with their original reward.
  if(encounter.progression)engine.state.battle.pacedExperience=true;
  Object.assign(engine.state.battle,{firedEvents:[],event:null,pendingResult:null});
  if(options.manualTurns===true)engine.state.battle.manualTurns=true;
  if(encounter.reinforcements)engine.state.battle.reinforcements=[];
  syncFamilyBattle(engine);
  if(engine.state.battle.enemies.some(e=>e.habits?.some(h=>Object.hasOwn(bestiaryHabits,h)))){
    engine.state.battle.bestiary=true;
    beginBestiary(engine);
  }
  updateBattleLight(engine,true);
  resolvePreemptive(engine,encounter,options);
  if(engine.state.battle.preemptive?.side==='enemies')prepareAmbushTraps(engine);
  prepareFrontlineRound(engine,(u,on,attacker)=>frontlineReact(engine,u,on,attacker));
  engine.state.waiting={type:'battle'};engine.state.presentation.music='battle';engine.log(opening);engine.eventCue('encounter');
  if(engine.state.members.every(id=>!battleAlive(engine.state,engine.state.actors[id])))endBattle(engine,'lose');
  else if(!triggerBattleEvent(engine,'start'))continuePreemptive(engine);
}
export function activeActor(engine){
  const s=engine.state,b=s.battle;if(!b||b.event||b.preemptive?.side==='enemies')return null;
  if(b.preemptive?.side==='allies')return [...s.members].sort((a,c)=>engine.stats(c).agi-engine.stats(a).agi).find(id=>battleAlive(s,s.actors[id]))??null;
  const key=b.turnQueue?.[b.turnIndex],id=key?.startsWith('actor:')?key.slice(6):null;
  return id&&battleAlive(s,s.actors[id])?id:null;
}
export function enemyStats(engine,enemy) {
  const stats=buffStats(engine.data,dungeonBuffs(engine.data,engine.state),unitKey(enemy),statusStats(engine.data,engine.state,enemy,enemy.stats));
  if(enemy.tactics?.ribs)stats.vit=Math.max(0,stats.vit-2*enemy.tactics.ribs);
  if (enemy.classSkill==='family_ogre_5_rock' && enemy.tactics?.spent) stats.agi+=4;
  monsterEquipmentStats(engine,enemy,stats);fireEnemyStats(engine.state,enemy,stats);
  return stats;
}
export function endBattle(engine,result,skipEvents=false){
  const s=engine.state,b=s.battle,continuation=b.continuations;
  if(!skipEvents){b.pendingResult=result;if(triggerBattleEvent(engine,'before_end'))return;}
  recordVictory(engine,b,result);
  recordClassBattle(engine,b,result);
  recordResult(engine,result);
  recoverMonsterLoot(engine);
  dungeonBattleEnd(engine,b,result);
  for(const actor of Object.values(s.actors))clearBattleStatuses(engine.data,actor);
  s.presentation.music=b.musicBefore;s.battle=null;s.waiting=null;
  if(result!=='win')finishIncidentBattle(engine,false);
  if(result==='lose'){
    const rolledBack=engine.defeat();
    if(continuation.frame&&!rolledBack){pushBranch(engine,continuation.frame,continuation.index,[continuation.lose]);pump(engine);}
    return;
  }
  if(result!=='interrupted')engine.eventCue(result==='win'?'victory':'escape');
  if(result==='win'){
    beginBattleResult(engine,b);return;
  }else if(result==='repel')engine.notify('くらがりは火を恐れ、通路の奥へ逃げ去りました。携帯松明にくらがり除けの火が灯っています。');
  else if(result==='interrupted')engine.notify('戦闘が終了した。');
  else engine.notify('戦闘から離脱しました。依頼の決着はついていません。');
  if(continuation.frame)pushBranch(engine,continuation.frame,continuation.index,[result==='interrupted'?'on_interrupt':continuation[result==='repel'?'escape':result]]);
  pump(engine);
}
function effectsProblem(data,skill,s){const errors=skillDefinitionErrors(data,skill);if(errors.length)return errors.join(' / ');return !isFrontline(s)&&[...skill.effects,...(skill.selfEffects??[])].some(e=>e.type.startsWith('frontline_'))?'フロントライン専用の技能です。':'';}

export function battleSkillPlan(engine,actorId,skillId,targetId,options={}){
  const s=engine.state,b=s.battle,skill=Object.hasOwn(engine.data.skills,skillId??'')?effectiveSkill(engine.data,s,actorId,skillId):null;
  const fail=reason=>({ok:false,reason});
  if(!b||b.event||!s.members.includes(actorId)||!s.actors[actorId])return fail('戦闘の行動待ちではありません。');
  if(!skill)return fail('技能がありません。');
  if(b.bestiary&&skillId!=='guard'){const blocked=regionalRestriction(engine,s.actors[actorId],skill.effects.some(e=>effectHasElement(e,'physical')));if(blocked)return fail(blocked);}
  const restriction=dungeonAbilityReason(engine.data,s,skillId,'battle.skill');if(restriction)return fail(restriction);
  const grant=permission(engine.data,s,actorId,skillId,'battle.skill');
  if(!grant)return fail('この職業・レベルでは習得していません。');
  const reason=statusAbilityReason(engine.data,s,s.actors[actorId],skillId)||effectsProblem(engine.data,skill,s)||placementProblem(engine,s.actors[actorId],skill)||costProblem(engine.data,s,actorId,trapSpellCost(engine,s.actors[actorId],skillId,skill));if(reason)return fail(reason);
  if(skill.effects.some(e=>e.type==='trigger_trap')){
    const pool=inducibleTraps(s),actor=s.actors[actorId];
    if(!pool.length)return fail('誘発できる罠がありません。');
    const self=targetId==null||[actorId,unitKey(actor)].includes(targetId);
    const trap=self?pool[0]:pool.find(t=>trapKey(t)===targetId);
    return trap?{ok:true,skill,targets:[actor],trap}:fail('選んだ罠はもうありません。');
  }
  if(skill.effects.some(e=>e.type==='disarm_trap')&&!b.traps?.length)return fail('戦場に解除できる罠がありません。');
  if(skill.effects.some(e=>e.type==='repel')){
    if(!canRepel(engine.data,s,skill))return fail('この火で撃退できるのは、篝火の迷宮のくらがりです。');
    const lamps=partyLamps(s),lamp=lamps.find(l=>l.id===targetId)||(lamps.length===1?lamps[0]:null);
    const wetReason=ignitionReason(engine.data,s);if(wetReason)return fail(wetReason);
    if(s.personalLights&&(!lamp||!lamp.fuel||s.actors[lamp.owner].statuses.includes('wet')||s.actors[actorId].statuses.includes('wet')))return fail('燃料のある乾いた灯具を選んでください。');
    if(s.personalLights)return {ok:true,skill,targets:[s.actors[actorId]],lamp:lamp.id};
  }
  if(spatial(s)){
    if(!Number.isInteger(grant.maxTargets)||grant.maxTargets<1)return fail('対象数の許可が不正です。');
    const plan=targetPlan(engine,s.actors[actorId],skill,skillId,targetId,{limit:Math.min(grant.maxTargets,skill.maxTargets??grant.maxTargets),...options});
    const issue=plan.ok&&placementProblem(engine,s.actors[actorId],skill,plan.targets[0]);
    return issue?fail(issue):plan;
  }
  let targets;
  if(skill.target==='all_enemies')targets=b.enemies.filter(e=>battleAlive(s,e));
  else if(skill.target==='all_allies')targets=s.members.map(id=>s.actors[id]).filter(a=>battleAlive(s,a));
  else if(skill.target==='self')targets=[s.actors[actorId]];
  else if(skill.target==='ally')targets=s.members.includes(targetId)&&battleAlive(s,s.actors[targetId])?[s.actors[targetId]]:[];
  else if(skill.target==='enemy')targets=b.enemies.filter(e=>e.instance===targetId&&(feigning(e)||!finishOnly(skill)&&battleAlive(s,e)));
  else return fail('対象種別が未対応です。');
  if(skill.selection==='lowest_hp_ratio')targets.sort((a,c)=>a.hp/engine.stats(a.id).hp-c.hp/engine.stats(c.id).hp);
  if(!Number.isInteger(grant.maxTargets)||grant.maxTargets<1)return fail('対象数の許可が不正です。');
  if (skill.selection !== 'random_distinct') targets=targets.slice(0,Math.min(grant.maxTargets,skill.maxTargets??grant.maxTargets));
  if(!targets.length)return fail(finishOnly(skill)?'仮死の敵を選んでください。':'生存する対象を選んでください。');
  if(skill.effects.some(e=>e.type==='cover')&&targets.some(t=>t.id===actorId||t.instance))return fail('かばう相手は自分以外の味方です。');
  if(skill.effects.some(e=>e.type==='analyze')&&targets.some(t=>!t.instance))return fail('解析の対象は敵です。');
  if(skill.requiresAnalyzed&&targets.some(t=>!b.analyzed.includes(t.instance)))return fail('先にこの敵を魔物解析してください。');
  const issue=placementProblem(engine,s.actors[actorId],skill,targets[0]);
  return issue?fail(issue):{ok:true,skill,targets};
}
// A habit is a hit reaction, not a turn. The blast uses the dead monster's
// magic and normal damage mitigation, but spends no MP and ignores casting restrictions.
function resolveFatalHit(engine, source, monster, habit, habitImpacts) {
  const {state, data} = engine;
  const hp = monster.hp;
  monster.hp = 0;
  state.battle.log.push(`${monster.name}の習性「${habit.name}」が発動し、燃え尽きた。`);
  recordDefeated(engine,false,source);
  if (!habit.burstSkill) return hp;
  const living = state.members.map(id => state.actors[id]).filter(actor => battleAlive(state, actor));
  if (living.length) {
    const target = living[Math.floor(engine.random() * living.length)];
    const skill = data.skills[habit.burstSkill];
    const result = {...describeTarget(engine, unitKey(target)), hpBefore: target.hp};
    result.damage = applySkill(engine, monster, target, {...skill, name: habit.name}, null, true, null, false, null, 1, result);
    result.hpAfter = target.hp;
    result.defeated = target.hp === 0;
    const cue = data.presentation?.cues[data.presentation.bindings.skills[habit.burstSkill]];
    if (cue) {
      const impact = {effects: cue.effects, sound: cue.sound, source: describeTarget(engine, unitKey(monster)), targets: [result], phase: 'impact', action: habit.name};
      if (habitImpacts) habitImpacts.push(impact);
      else emitFeedback(engine, impact);
    }
  }
  return hp;
}
function igniteOil(engine,unit,spread=true) {
  const {data,state} = engine;
  if (!hasActiveStatus(data,state,unit,'oiled')) return;
  removeStatus(unit,'oiled');
  if (applyStatus(data,state,unit,'ablaze')) {
    state.battle.log.push(`${unit.name ?? data.actors[unit.id].name}の油に引火し、火だるまになった。`);
    if(spread && state.battle.traps)spreadTrapFire(engine,unit,other=>igniteOil(engine,other,false));
  }
}
function regionalResistance(data,target,element){
  if(target.instinct?.cheek&&element==='physical')return 1;
  return target.resist?.[element]??data.actors[target.id]?.resist?.[element]??1;
}
function regionalBurst(g,source,id){
  const skill=g.data.skills[id],battle=g.state.battle;
  battle.log.push(source.name+'の'+skill.name+'！');
  if(skill.selfEffects&&source.hp>0)applySkill(g,source,source,{...skill,effects:skill.selfEffects},id,true,null,false);
  const results=[];
  for(const actorId of g.state.members){
    const target=g.state.actors[actorId];if(!battleAlive(g.state,target))continue;
    const effects=id==='soot_combustion'&&guardLevel(battle,target)?skill.effects.filter(e=>e.status!=='poison'):skill.effects;
    const result={...describeTarget(g,unitKey(target)),hpBefore:target.hp};
    result.damage=applySkill(g,source,target,{...skill,effects},id,true,null,false,null,1,result);
    result.hpAfter=target.hp;result.defeated=target.hp===0;result.hit=!result.missed&&!result.blocked;results.push(result);
  }
  playBattleCue(g,g.data.presentation?.bindings?.skills[id],describeTarget(g,unitKey(source)),results,true,skill.name);
}
function isProjectile(data,source,skill,skillId) {
  if (skill.projectile) return true;
  if (skillId !== 'attack') return false;
  if (source.instance && source.classSkill === 'family_orc_10_cart' && source.tactics?.spent) return true;
  return ['bow','thrown'].includes(unitWeaponType(data,source));
}
export function applySkill(engine,source,target,skill,skillId,enemySource=false,itemId=null,checkAccuracy=true,series=null,physicalPower=1,feedback=null,habitImpacts=null,trapAction=null){
  // One-off effects (including a monster's death burst) resolve as their own action.
  const standalone=trapAction===null && engine.state.battle?.traps?.length;
  const action=standalone?{}:trapAction;
  const damage=applySkillEffects(engine,source,target,skill,skillId,enemySource,itemId,checkAccuracy,series,physicalPower,feedback,habitImpacts,action);
  if(standalone){finishHitEffects(engine,action);settleTrapDeaths(engine);}
  return damage;
}
function applySkillEffects(engine,source,target,skill,skillId,enemySource,itemId,checkAccuracy,series,physicalPower,feedback,habitImpacts,trapAction){
  let damageTotal=0,critical=null,wakeChecked=false;
  const b=engine.state.battle,s=engine.state;
  if(target.swallowedBy || isFrontline(s)&&!frontlinePresent(s,target))return 0;
  const protection=fireGuard(engine,source,target,skill,skillId);
  if(protection){
    if(feedback)feedback.blocked=true;
    if(protection==='reflect'){
      publishLamps(engine.data,s);
      const damage=applySkill(engine,source,source,skill,skillId,true,null,false);
      updateBattleLight(engine);return damage;
    }
    return 0;
  }
  const sourceStats=series?.snapshot?.sourceStats??(enemySource?enemyStats(engine,source):engine.stats(source.id));
  const targetStats=series?.snapshot?.targetStats??(target.instance?enemyStats(engine,target):engine.stats(target.id));
  const powers=enemySource?{}:passives(engine.data,s,source.id),targetName=target.name??engine.data.actors[target.id]?.name;
  if(skillId!==null&&!dungeonEffectActive(engine.data,s,'skill',skillId)){(b?.log??s.log).push(`${skill.name}の効果は境界に遮られました。`);return;}
  const placement=skill.effects.find(e=>e.type==='set_trap');
  if(placement){setBattleTrap(engine,source,target,skillId);return 0;}
  if(feigning(target)){
    if(skill.effects.some(e=>e.type==='lay_to_rest'||e.type==='purge_undead')){
      sealBones(engine,target);
      recordDefeated(engine,false,source);
    }else b.log.push(target.name+'は仮死で、'+skill.name+'は効かなかった。');
    return 0;
  }
  if(finishOnly(skill) || target.hp<=0 && skill.effects.at(-1)?.type==='medicine')return 0;
  if(target.hp<=0&&skill.effects.some(e=>e.type==='purge_undead')){
    if(isFrontline(s)&&target.instance&&engine.data.enemies[target.id]?.undead&&frontlineState(s,target)==='down'){removeFrontline(engine,target);b.log.push(`${target.name}の残骸を祓った。`);}
    return 0;
  }
  const offensive=skill.effects.some(e=>['damage','drain_mp','stun','frontline_remove','frontline_knockback'].includes(e.type)||e.type==='status'&&!statusEffectAtLevel(engine.data,e.status,e.level??1)?.beneficial||e.type==='buff'&&(engine.data.buffs[e.buff]?.blocksMovement||engine.data.buffs[e.buff]?.classicAccuracyPenalty>0||Object.values(engine.data.buffs[e.buff]?.stats??{}).some(n=>n<1)||Object.values(engine.data.buffs[e.buff]?.resist??{}).some(n=>n>1)));
  const concealment=offensive&&source!==target&&activeStatuses(engine.data,s,target).find(status=>status.evadesAttacks);
  if(concealment){
    if(abilityCategory(skillId)==='magic'&&skill.effects.some(e=>effectHasElement(e,concealment.dispelMagicElement))){
      removeStatus(target,concealment.id);b.log.push(targetName+'の煙幕が風で吹き払われた。');
    }else{
      missStar(s,source,target,skillId);
      if(feedback)feedback.missed=true;if(series)series.didHit=false;
      b.log.push(targetName+'は煙幕に隠れ、'+skill.name+'をかわした。');return 0;
    }
  }
  const accuracy=offensive&&checkAccuracy?(series?.snapshot?.accuracy??buffAccuracy(engine.data,s.battle,source,statusAccuracy(engine.data,s,source))):1;
  const chanceToHit=offensive&&checkAccuracy?Math.min(1,Math.max(0,familyAccuracy(engine,source,target,accuracy)+hitBonus(s,source,target))):accuracy;
  if(chanceToHit<1&&engine.random()>=chanceToHit){
    missStar(s,source,target,skillId);
    if(series)series.didHit=false;if(feedback)feedback.missed=true;(b?.log??s.log).push(`${source.name??engine.data.actors[source.id]?.name}の${skill.name}は${targetName}に当たらなかった。`);return 0;}
  if (offensive && hasActiveStatus(engine.data,s,target,'aegis_ward') && isProjectile(engine.data,source,skill,skillId)) {
    removeStatus(target,'aegis_ward');
    if (feedback) { feedback.guarded=true; feedback.blocked=true; feedback.wardAbsorbed=true; }
    b.log.push(`${targetName}の飛び道具の結界が${skill.name}を防いで消えた。`);
    return 0;
  }
  const projectile = isProjectile(engine.data,source,skill,skillId);
  if (b?.bestiary && offensive && regionalDeflect(engine,source,target,projectile)){if(feedback)feedback.blocked=true;if(series)series.didHit=false;return 0;}
  if (b?.familyField && slimeDeflect(engine,source,target,skill,skillId,projectile,
      () => applySkill(engine,target,source,skill,skillId,true,null,false))) {
    if (feedback) feedback.blocked=true;
    if (series) series.didHit=false;
    return 0;
  }
  if(b?.bestiary&&offensive&&breakLogDam(engine,source,target,skillId,feedback)){
    if(feedback)feedback.blocked=true;
    if(series)series.didHit=false;
    return 0;
  }
  let brokeGuard=false;
  for(const effect of skill.effects){
    if(effect.type==='trigger_trap'){
      induceBattleTrap(engine,source,trapAction?.selectedTrap,
        (owner,victim,id,power,element)=>trapStrike(engine,owner,victim,id,power,element),victim=>igniteOil(engine,victim,false));
      continue;
    }
    if(effect.type==='disarm_trap'){disarmBattleTrap(engine,source);continue;}
    if(effect.type==='medicine'){
      const hpBefore=target.hp;
      giveMedicine(engine,target,targetStats.hp,effect,skill,source);
      if(b?.bestiary&&target.hp>hpBefore)eraseScent(engine,target);
      if(effect.healRate&&b?.bestiary)onPartyHealed(engine,target,(...args)=>instinctCast(engine,...args));continue;
    }
    if(effect.type==='frontline_remove'){removeFrontline(engine,target);break;}
    if(effect.type==='frontline_knockback'){const loss=knockbackFrontline(engine,target,effect);damageTotal+=loss;if(loss){wakeOnDamage(engine,target);sootOnHit(engine,source,target);}recordDefeated(engine,false,source);continue;}
    if(effect.type==='stun'){
      if(effect.breakGuard && !guardLevel(b,target))continue;
      if(applyStun(engine,target,effect)){
        skeletonInterrupted(target);
        if(effect.breakGuard){
          clearGuard(b,target);
          skeletonGuardBroken(engine,target);
          brokeGuard=true;
          if(target.guardTurns)target.guardTurns=guardCycleLimit(target.ai)??target.guardTurns;
          b.log.push(`${targetName}の防御が崩れた。`);
        }
        b.log.push(`${targetName}はスタンした。`);
      }
      continue;
    }
    if(effect.type==='guard'){
      applyGuard(b,target,effect.level??1);
      if(!target.instance&&siteFire(s,19))(b.strike??={})[target.id]=b.round+1;
      if(b.bestiary&&hasMonsterHabit(engine.data,target,'shell_capacitor')){
        const st=target.instinct??={};st.charge=Math.min(3,(st.charge??0)+1);
        b.log.push(target.name+'が電荷を蓄えた。現在'+st.charge+'。');
      }
      (b?.log??s.log).push(`${targetName}は守りを固めた。`);continue;
    }
    if(effect.type==='buff'){if(dungeonEffectActive(engine.data,s,'buff',effect.buff)){addBuff(engine,effect.buff,target,source,skillId);if(b?.bestiary)regionalBuff(engine,target,effect.buff);(b?.log??s.log).push(`${targetName}：${engine.data.buffs[effect.buff].name}。`);}continue;}
    if(effect.type==='cover'){
      b.covers=b.covers.filter(c=>c.sourceActor!==source.id);
      b.covers.push({target:unitKey(target),sourceActor:source.id,sourceJob:source.job,sourceSkill:skillId,remaining:1});
      (b?.log??s.log).push(`${engine.data.actors[source.id].name}は${targetName}をかばう。`);continue;
    }
    if(effect.type==='analyze'){aimBeacon(engine,source,target);if(!b.analyzed.includes(target.instance))b.analyzed.push(target.instance);(b?.log??s.log).push(`${targetName}の能力と耐性を記録した。`);continue;}
    const factor=series?.basis==='power'?series.factor:1;
    const context={source:{...source,stats:{...sourceStats,str:sourceStats.str*factor,int:sourceStats.int*factor}},target:{...target,stats:targetStats}};
    const raw=effect.type==='damage'?0:Math.max(0,effect.formula?engine.value(engine.data.formulas[effect.formula],context):(effect.amount??0)*factor);
    if(effect.type==='damage'){
      const physical=effectHasElement(effect,'physical'),powerType=damagePowerType(effect);
      const oilCoat=hasMonsterHabit(engine.data,target,'oil_coat');
      const slimeHit=slimeHitType(engine.data,source,skill,skillId,physical,projectile,monsterWeaponType(engine,source));
      const infused=b?.bestiary && effectHasElement(effect,'physical') && slimeHit.contact && (trapAction?.regionalFlame ?? takeEmber(engine,source));
      if(infused&&trapAction)trapAction.regionalFlame=true;
      const infusedEffect=infused?infuseDamageEffect(effect,'fire'):
        hasActiveStatus(engine.data,s,source,'water_infusion')?infuseDamageEffect(effect,'water'):effect;
      if(critical===null){const chance=checkAccuracy?(series?.snapshot?.criticalChance??criticalChance(engine.data,s,source,target)):0;critical=chance>0&&(chance>=1||engine.random()<chance);}
      const guardRate=brokeGuard?1:(series?.snapshot?.guardRate??guardDamageRate(engine.data,guardLevel(b,target)));
      const taken=series?.snapshot?.taken??(target.instance?1:(passives(engine.data,s,target.id).damageTaken??1));
      const familyScale=familyPower(engine,source,target)*slimePower(engine.data,target,slimeHit);
      const attackPower=(powerType==='physical'?physicalPower:1)*(powers[powerType==='physical'?'physicalPower':'magicPower']??1);
      const fireRate=fireDamageTaken(engine.data,s,target);
      let parts=damageRawComponents(infusedEffect,context,(id,ctx)=>engine.value(engine.data.formulas[id],ctx),factor).map(part=>{
        const elementScale=series?.snapshot?.resist?.[part.element]??regionalResistance(engine.data,target,part.element)*buffResistance(engine.data,dungeonBuffs(engine.data,s),unitKey(target),part.element)*(dungeonEffectActive(engine.data,s,'status','wet')?wetResistance(engine.data,target,part.element):1);
        const power=attackPower*dungeonDamageScale(engine.data,s,part.element)*(powers.elementPower?.[part.element]??1);
        return {...part,resistance:elementScale,damage:part.raw*power*guardRate*elementScale*taken*familyScale};
      });
      // A final-based series reuses a whole damage packet, not one hit per
      // component. Keep fractions until this hit's one final rounding step.
      if(series?.basis==='final'){
        const index=skill.effects.indexOf(effect);
        series.finalBase[index]??=parts.map(part=>({...part}));
        const immune=new Set(parts.filter(part=>part.resistance===0).map(part=>part.element));
        parts=series.finalBase[index].map(part=>({...part,damage:immune.has(part.element)?0:part.damage*series.factor}));
      }
      const attackRange=skillId==='attack'&&isFrontline(s)?frontlineAttackFactor(engine.data,s,source,target):1;
      for(const part of parts){
        const fire=part.element==='fire'?fireRate:1;
        part.damage*=attackRange*(critical?CRITICAL_DAMAGE_MULTIPLIER:1)*fire;
        part.resistance*=fire;
      }
      if(guardRate===0 || series?.basis==='power'&&series.factor===0)for(const part of parts)part.damage=0;
      if(feedback){
        feedback.critical=Boolean(critical);feedback.guarded=guardRate<1;
        feedback.weak=parts.some(part=>part.damage>0&&part.resistance>1);
        feedback.resisted=parts.some(part=>part.raw>0&&part.resistance<1);
      }
      // One water ward absorbs the fire share; the other shares continue.
      const fire=parts.find(part=>part.element==='fire'&&part.damage>0);
      if(fire&&consumeWaterWard(engine.data,s,target,'炎')){
        fire.damage=0;fire.absorbed=true;
        if(feedback){feedback.guarded=true;feedback.weak=parts.some(part=>part.damage>0&&part.resistance>1);}
      }
      // Bells are elemental. The projectile net applies once to the surviving
      // packet, so adding a component never consumes another net or hit buff.
      if(b?.traps || trapAction?.bells){
        for(const part of parts)if(part.damage>0&&bellBlocksDamage(engine,source,target,part.element,trapAction)){
          part.damage=0;part.absorbed=true;if(feedback)feedback.guarded=true;
        }
      }
      const physicalPart=parts.find(part=>part.element==='physical'&&part.damage>0);
      if(physicalPart){
        const targetKey=unitKey(target);
        physicalPart.damage*=consumePhysicalHitRate(engine.data,b,targetKey,dungeonBuffs(engine.data,s),()=>{
          if(feedback)feedback.parried=true;
          else emitFeedback(engine,{phase:'reaction',sound:'se_skill_parry_contact',targets:[targetKey]});
        });
      }
      if(parts.some(part=>part.damage>0)&&(b?.traps || trapAction?.bells)){
        const rate=trapDamageRate(engine,source,target,null,projectile,trapAction??{});
        for(const part of parts)part.damage*=rate;
      }
      adjustParts(s,source,target,parts,skillId);
      const habit=b&&parts.filter(part=>part.damage>0).map(part=>fatalHitHabit(engine.data,target,part.element)).find(Boolean);
      if(habit){
        const fatalDamage=protectedDamage(engine,source,target,target.hp,trapAction);
        if(fatalDamage<target.hp){
          target.hp-=fatalDamage;damageTotal+=fatalDamage;
          if(feedback)feedback.guarded=true;
          break;
        }
        damageTotal+=resolveFatalHit(engine,source,target,habit,habitImpacts);
        break;
      }
      let damage=roundDamage(parts.reduce((sum,part)=>sum+part.damage,0));
      damage=protectedDamage(engine,source,target,damage,trapAction);
      const lost=Math.min(target.hp,damage);
      const impact=damageHitPacket(parts,lost,{skillId,contact:slimeHit.contact,blunt:slimeHit.blunt,projectile});
      if(feedback){
        const blocked=parts.filter(part=>part.raw>0 && (part.resistance===0||part.absorbed)).map(part=>part.element);
        if(blocked.length)feedback.blockedElements=[...new Set([...(feedback.blockedElements??[]),...blocked])];
        if(blocked.length && impact.elements.length)feedback.partialBlock=true;
        feedback.components=(feedback.components??[]).concat(impact.elements.map(element=>({element,damage:impact.lossByElement[element]})));
        if(b?.traps?.some(t=>t.skill==='trap_ring' && t.partner && [t.target,t.partner].includes(unitKey(target))))feedback.linkedLoss=(feedback.linkedLoss??0)+lost;
      }
      target.hp-=lost;damageTotal+=damage;
      if(b?.traps)afterIncomingHit(engine,source,target,lost);
      (b?.log??s.log).push(`${enemySource?source.name:engine.data.actors[source.id].name}の${skill.name}。${critical?(enemySource?'痛恨の一撃！':'会心の一撃！'):''}${targetName}に${damage}。`);
      if (skillId==='ram_charge' && guardLevel(b,target)>0 && !target.instance) {
        source.ramRecovery=true;b.log.push(targetName+'が破城槌を受け止めた。騎士は次の手番に槌を引き抜く。');
      }
      if(lost>0&&target.monsterKit){knightHit(engine,target,impact,slimeHit.contact);monsterEquipmentHit(engine,target,impact,slimeHit,skillId);}
      recordDefeated(engine,false,source,Boolean(feedback?.linkedLoss));
      if(b?.bestiary&&(lost>0||guardRate===0))regionalGuardHit(engine,source,target,skillId);
      if(lost>0&&b?.bestiary){
        counterplayHit(engine,source,target,impact,feedback);
        imprintHit(engine,source,target,skillId);
        bestiaryHit(engine,source,target,impact);
        regionalHit(engine,source,target,impact,(...args)=>instinctCast(engine,...args),(u,id)=>regionalBurst(engine,u,id),
          (u,v,label)=>applySkill(engine,u,v,{...engine.data.skills.wax_flame,name:label},'wax_flame',true,null,false));
      }
      if(damage>0)skeletonAfterDamage(engine,target);
      if(damage>0&&hitHasElement(impact,'fire'))igniteOil(engine,target);
      if(lost>0&&oilCoat&&slimeHit.contact&&!source.instance&&applyStatus(engine.data,s,source,'oiled')){
        b.log.push(target.name+'に触れた'+engine.data.actors[source.id].name+'に油が付いた。');
      }
      if(damage>0&&target.hp>0){
        if(b)sootOnHit(engine,source,target);
        if(hitHasElement(impact,'fire')&&hasMonsterHabit(engine.data,target,'flammable_body')&&
           !hasActiveStatus(engine.data,s,target,'ablaze')&&applyStatus(engine.data,s,target,'ablaze')){
          b.log.push(target.name+'は火だるまになった！');
        }
        if(skillId==='attack'&&hasMonsterHabit(engine.data,source,'oil_coat'))applyStatus(engine.data,s,target,'oiled');
      }
      if(damage>0&&b?.familyField)slimeAfterDamage(engine,source,target,skillId,impact,slimeHit,damage,(actor,units,id)=>familyCast(engine,actor,units,id,true));
      if(damage>0&&!wakeChecked){wakeOnDamage(engine,target);wakeChecked=true;}
    }
    if(effect.type==='heal'){
      const multiplier=effect.itemHealing||itemId==='potion'?(powers.itemHealing??1):itemId?1:(powers.healingPower??1);
      const amount=Math.floor(raw*multiplier*(effect.scale??1)*healingBonus(s,source,target,skill,skillId,itemId,targetStats.hp)),restored=passHealing(engine,source,target,amount,targetStats.hp,['ally','self'].includes(skill.target));
      if(isFrontline(s)&&target.hp<=0&&restored>0){const next=frontlineRevivePosition(s,target);if(next===false)return 0;b.frontline.positions[unitKey(target)]={...next};}
      if(isGrid(s)&&target.hp<=0&&restored>0){const next=revivePosition(s,target);if(next===false)return 0;b.grid.positions[unitKey(target)]={...next};}
      target.hp+=restored;choirHeal(engine,source,target,skill,skillId,itemId,restored);
      if(b?.bestiary&&restored>0)eraseScent(engine,target);
      (b?.log??s.log).push(`${targetName}のHPが${restored}回復。`);
      if(b?.bestiary)onPartyHealed(engine,target,(...args)=>instinctCast(engine,...args));
    }
    if(effect.type==='drain_mp'){const spent=Math.min(target.mp,Math.floor(raw));target.mp-=spent;(b?.log??s.log).push(`${targetName}のMPが${spent}減少。`);}
    if(effect.type==='restore_mp'){const restored=Math.min(targetStats.mp-target.mp,Math.floor(raw));target.mp+=restored;(b?.log??s.log).push(`${targetName}のMPが${restored}回復。`);}
    if(effect.type==='status'&&dungeonEffectActive(engine.data,s,'status',effect.status)&&(target.hp>0||isFrontline(s)&&frontlineState(s,target)==='down')&&engine.random()<(effect.chance??1)&&applyStatus(engine.data,s,target,effect.status,effect.duration,effect.level??1)){
      const status=engine.data.statuses[effect.status];
      const label=status.stackOnReapply ? status.name+'Lv'+statusLevel(target,effect.status) : status.name;
      (b?.log??s.log).push(`${targetName}は${label}になりました。`);
    }
    if(effect.type==='cleanse'){
      if(effect.statuses){for(const id of cleanseCandidates(target,effect)){removeStatus(target,id);(b?.log??s.log).push(`${targetName}：${skill.name}で${engine.data.statuses[id].name}を解除した。`);}}
      else removeStatus(target,effect.status);
    }
  }
  syncFrontlineDefeats(engine);return damageTotal;
}
function misfireTargets(engine,source,targets,skill,skillId,itemId){
  if(itemId||['attack','guard','armadillo_rampage'].includes(skillId)||skill.effects.some(e=>e.type==='repel'))return targets;
  const {data:d,state:s}=engine,b=s.battle;
  if(spatial(s)){
    const limit=source.instance?skill.maxTargets??1:Math.min(skill.maxTargets??Infinity,permission(d,s,source.id,skillId,'battle.skill')?.maxTargets??1);
    const choices=targetSelections(engine,source,skill,skillId,{limit,anySide:true}).filter(p=>p.ok&&p.targets.length&&!p.targets.some(t=>targets.includes(t)));
    if(!choices.length||!rollActionStatus(engine,source,'misfireChance'))return targets;
    b.log.push(`${source.name??d.actors[source.id].name}の${skill.name}が暴発した。`);return choices[Math.floor(engine.random()*choices.length)].targets;
  }
  const all=[...s.members.map(id=>s.actors[id]),...b.enemies].filter(t=>battleAlive(s,t)),group=['all_enemies','all_allies'].includes(skill.target);
  // A misfire changes only targets. Keep special action prerequisites and the
  // learned target limit, and exclude the originally selected targets.
  let pool=all.filter(t=>!targets.includes(t));
  if(group)pool=pool.filter(t=>Boolean(t.instance)!==Boolean(targets[0]?.instance));
  if(skill.effects.some(e=>e.type==='cover'))pool=pool.filter(t=>!t.instance&&t.id!==source.id);
  if(skill.effects.some(e=>e.type==='analyze'))pool=pool.filter(t=>t.instance);
  if(skill.effects[0]?.type==='set_trap')pool=pool.filter(t=>!placementProblem(engine,source,skill,t));
  if(skill.requiresAnalyzed)pool=pool.filter(t=>t.instance&&b.analyzed.includes(t.instance));
  if(!pool.length)return targets;
  const status=rollActionStatus(engine,source,'misfireChance');if(!status)return targets;
  const limit=group?Math.min(skill.maxTargets??Infinity,source.instance?Infinity:permission(d,s,source.id,skillId,'battle.skill')?.maxTargets??1):1,next=[];
  while(pool.length&&next.length<limit){const at=Math.floor(engine.random()*pool.length);next.push(...pool.splice(at,1));}
  b.log.push(`${source.name??d.actors[source.id].name}の${skill.name}が${d.statuses[status].name}した。`);
  return next;
}
// A torch action chooses its own legal targets, including when confusion
// changes which skill is used. Previewing the action never rolls the lottery.
function torchTargets(engine, source, skillId) {
  if (!source.instance) return null;
  const s = engine.state, b = s.battle;
  switch (skillId) {
    case 'torch_play':
      return [...s.members.map(id => s.actors[id]), ...b.enemies].filter(unit => battleAlive(s, unit));
    case 'moth_whistle':
      return mothSummonPositions(engine, source).length >= 2 ? [source] : [];
    case 'torch_festival':
      return hasWhistled(b, source) ? b.enemies.filter(unit => battleAlive(s, unit) && unit.id === EMBER_MOTH) : [];
    default:
      return null;
  }
}
function sampleSkillTargets(engine,source,skill,skillId,targets) {
  if (skill.selection !== 'random_distinct') return targets;
  const grant = source.instance ? null : permission(engine.data,engine.state,source.id,skillId,'battle.skill');
  const limit = Math.min(skill.maxTargets,grant?.maxTargets ?? Infinity);
  if (targets.length <= limit) return targets;
  const pool = [...targets], selected = [];
  while (selected.length < limit) selected.push(pool.splice(Math.floor(engine.random()*pool.length),1)[0]);
  return selected;
}

function physicalGuardIntercept(engine,source,targets,skill,id){
  const {state:s,data}=engine,b=s.battle,target=targets[0];
  if(source.instance || targets.length!==1 || !target.instance || !battleAlive(s,target) ||
     skill.target!=='enemy' || abilityCategory(id)==='magic' ||
     !skill.effects.some(e=>effectHasElement(e,'physical')))return targets;
  const profile=isFrontline(s)?frontlineProfile(data,source,skill,id,s.battle):targetingProfile(data,source,skill,id);
  if(profile.area.shape!=='single')return targets;
  const shell=b.enemies.find(unit=>unit!==target && unit.guard && hasMonsterHabit(data,unit,'rolling_shell') &&
    unit.rollingShellRound!==b.round && battleAlive(s,unit) && !stunned(b,unit) && !statusControl(data,s,unit));
  const guard=shell??b.enemies.find(unit=>{
    const kit=unit.monsterKit;
    if(unit===target || !['pavise','azure_shield','wax_shield'].includes(kit?.role) || kit.piece?.at!==unit.instance ||
       data.enemies[unit.id].ecology!==data.enemies[target.id].ecology ||
       !battleAlive(s,unit) || stunned(b,unit) || statusControl(data,s,unit))return false;
    return b.buffs.some(entry=>entry.target===unitKey(unit) && entry.id==='exp_parry80' && entry.sourceSkill==='reg_guard_line' && entry.remaining>0);
  });
  if(!guard || (b.traps && viseStopsCover(engine,guard)))return targets;
  if(shell)shell.rollingShellRound=b.round;
  b.log.push(guard.name+'は'+(shell?'転がり甲羅':'盾列')+'で'+target.name+'への攻撃に割り込んだ。');
  return [guard];
}

function trapContact(engine,source,skill,id) {
  const physical=skill.effects.some(e=>effectHasElement(e,'physical'));
  return slimeHitType(engine.data,source,skill,id,physical,isProjectile(engine.data,source,skill,id)).contact;
}
function finishTrapAction(engine,source,targets,results,skill,skillId,itemId) {
  afterTrapAction(engine,source,targets,results,skillId,skill,trapContact(engine,source,skill,skillId),(owner,victim,id,power)=>trapStrike(engine,owner,victim,id,power),itemId);
  recordDefeated(engine,false,source);
}
function trapStrike(engine,owner,victim,id,power,element='physical') {
  const base=engine.data.skills[id],counter={name:base.name,target:'enemy',targeting:{trajectory:'indirect'},effects:[{type:'damage',components:[{element,weight:1}],powerType:element==='physical'?'physical':'magic',formula:'physical'}]};
  const action={};
  applySkill(engine,owner,victim,id==='attack'?base:counter,id,Boolean(owner.instance),null,id==='attack',element==='physical'?null:{snapshot:damageSnapshot(engine,owner,victim,Boolean(owner.instance)),factor:power,basis:'final',finalBase:{}},power,null,null,action);
  finishHitEffects(engine,action);
}
function useSkill(engine,source,targets,skill,skillId,enemySource=false,itemId=null,reaction=false,selectedTrap=null){
  const fight=engine.state.battle;
  if(enemySource && skillId==='poison_bite' && storyOpposition(engine.data,fight?.continuations?.frame?.script,fight?.encounter))
    skill={...skill,name:'毒の一撃'};
  const physicalPower=actionPower(engine.data,dungeonBuffs(engine.data,engine.state),unitKey(source));
  const origin=describeTarget(engine,unitKey(source)),sourceName=source.name??engine.data.actors[source.id]?.name??'対象';
  if(skillId==='stone_beetle_throw' || skillId==='family_goblin_5_slinger' && source.classSkill===skillId){
    const bug=engine.state.battle.enemies.find(u=>battleAlive(engine.state,u) && (engine.data.enemies[u.id].species??u.id)==='stone_beetle');
    if(bug && skillId!=='stone_beetle_throw' && !dungeonAbilityReason(engine.data,engine.state,'stone_beetle_throw','battle.skill')){
      skillId='stone_beetle_throw';skill=engine.data.skills[skillId];
    } else if (!bug && skillId==='family_goblin_5_slinger' && hasMonsterHabit(engine.data,source,'bomb_rock_throw') &&
               !dungeonAbilityReason(engine.data,engine.state,'bomb_rock_throw','battle.skill')) {
      skillId='bomb_rock_throw';skill=engine.data.skills[skillId];
    }
    if(skillId==='stone_beetle_throw'){
      if(!source.instance||!bug||!dungeonEffectActive(engine.data,engine.state,'skill',skillId))return false;
      engine.state.battle.log.push(sourceName+'は'+bug.name+'をつかんで投げた。石虫は砕けた。');
      bug.hp=0;recordDefeated(engine,false,source);
    }
  }
  if(wetSkillBlocked(engine,source,skill)){
    (engine.state.battle?.log??engine.state.log).push(`${sourceName}の術は濡れに阻まれて発動しなかった。`);
    wetAfterSkill(engine,source,skill);return false;
  }
  const torchPool = torchTargets(engine, source, skillId);
  if (torchPool) {
    if (!torchPool.length) return false;
    targets = skillId === 'torch_play' ? [torchPool[Math.floor(engine.random() * torchPool.length)]] : torchPool;
    if (skillId === 'torch_play') {
      const target = targets[0];
      engine.state.battle.log.push(`${sourceName}の火遊び。${target.name ?? engine.data.actors[target.id].name}に松明を向けた。`);
    } else if (skillId === 'torch_festival') {
      engine.state.battle.log.push(`${sourceName}の火祭り。灯蛾${targets.length}体に一斉に松明をかざした。`);
    }
  } else targets=misfireTargets(engine,source,targets,skill,skillId,itemId);
  const chain=skillId==='attack' && targets.length===1 && followsAnchor(engine.data,source,targets[0]) ? targets[0] : null;
  if(chain)engine.state.battle.log.push(engine.data.actors[source.id].name+'は錨鎖をたどり、'+chain.name+'に飛び込んだ。');
  if(!torchPool&&targets.length===1&&!targets[0].instance)targets=[coveredTarget(engine,targets[0],skill)];
  targets=sampleSkillTargets(engine,source,skill,skillId,targets);
  if(engine.state.battle.bestiary){
    targets=ironIntercept(engine,source,targets,skill,skillId,isProjectile(engine.data,source,skill,skillId));
    if(!reaction){
      targets=regionalIntercept(engine,source,targets,trapContact(engine,source,skill,skillId),skill.effects.some(e=>e.type==='damage'),(...args)=>instinctCast(engine,...args));
      if(!targets.length)return false;
    }
    const claimant=claimedMedicine(engine,source,skill,itemId);
    if(claimant)targets=[claimant];
    rememberSpell(engine,source,skill,skillId,itemId);
  }
  const defended=familyIntercept(engine,source,targets,skill);
  targets=defended[0]===targets[0]?physicalGuardIntercept(engine,source,defended,skill,skillId):defended;
  const trapAction=selectedTrap?{selectedTrap}:{};
  if(engine.state.battle.traps && snareAttack(engine,source,targets,trapContact(engine,source,skill,skillId)))return false;
  const singleOpponent=targets.length===1 && skill.target==='enemy' && Boolean(source.instance)!==Boolean(targets[0].instance) && (skill.targeting?.area?.shape??'single')==='single';
  if(engine.state.battle.bestiary&&trapContact(engine,source,skill,skillId))trapAction.regionalFlame=takeEmber(engine,source);
  let blank=singleOpponent && !reaction && !itemId && trapContact(engine,source,skill,skillId) && swingPendulum(engine,source,false);
  if(!reaction && skillId==='guard')swingPendulum(engine,source,true);
  let count=0, fork=false;
  const selectTarget=target=>{
    ++count;
    if(count===2 && singleOpponent && skill.hitCount>1)fork=turnFork(engine,source);
    return fork && count<=3 ? source : target;
  };
  const gateAttack=singleOpponent && !source.instance && abilityCategory(skillId)!=='magic' &&
    skill.effects.some(e=>effectHasElement(e,'physical')) &&
    engine.state.battle.enemies.some(u=>u.gatePlates>0) &&
    (!isFrontline(engine.state) || frontlineProfile(engine.data,source,skill,skillId,engine.state.battle).area.shape==='single');
  const selectHitTarget=target=>{
    const victim=selectTarget(target);
    if(!gateAttack || !victim.instance || !battleAlive(engine.state,victim) || closedGate(engine,victim))return victim;
    const gate=engine.state.battle.enemies.find(u=>closedGate(engine,u) && (!engine.state.battle.traps || !viseStopsCover(engine,u)));
    if(gate)engine.state.battle.log.push(gate.name+'が城門盾で'+victim.name+'をかばった。');
    return gate??victim;
  };
  const strikes = skill.hitCount ? targets.flatMap(target => Array(skill.hitCount).fill(target)) : targets;
  const ignitesSource = hasActiveStatus(engine.data,engine.state,source,'oiled') && (trapAction.regionalFlame || skill.effects.some(e=>effectHasElement(e,'fire')));
  const habitImpacts=[];
  const hit=(target,context)=>{
    const result={...describeTarget(engine,unitKey(target)),hpBefore:target.hp,mpBefore:target.mp};
    if(blank){missStar(engine.state,source,target,skillId);blank=false;result.hpAfter=target.hp;result.mpAfter=target.mp;result.hit=false;result.missed=true;return result;}
    const opensPlate=gateAttack && closedGate(engine,target);
    const statuses=[...target.statuses];
    const damage=applySkill(engine,source,target,skill,skillId,enemySource,itemId,skillId!=='soot_beetle_dust',context,physicalPower,result,habitImpacts,trapAction);
    if(damage>0)result.damage=damage;
    result.hpAfter=target.hp;result.mpAfter=target.mp;
    if(target.hp>result.hpBefore)result.healing=target.hp-result.hpBefore;
    result.defeated=result.hpBefore>0&&target.hp<=0;
    result.statusAdded=target.statuses.filter(id=>!statuses.includes(id)).map(id=>engine.data.statuses[id].name);
    result.statusRemoved=statuses.filter(id=>!target.statuses.includes(id)).map(id=>engine.data.statuses[id].name);
    result.hit=!result.missed&&!result.blocked&&context?.didHit!==false&&skill.effects.some(e=>['damage','stun','drain_mp','frontline_remove','frontline_knockback'].includes(e.type));
    if(opensPlate && result.hit){
      target.gatePlates--;engine.state.battle.log.push(target.name+'の城門盾が1枚開いた。残り'+target.gatePlates+'枚。');
    }
    return result;
  };
  const results = [];
  if (isFrontline(engine.state)) {
    results.push(...resolveFrontlineAttack(engine,source,strikes,skill,skillId,{
      snapshot:target=>damageSnapshot(engine,source,target,enemySource),hit,selectTarget:selectHitTarget,
      react:(unit,on,attacker)=>frontlineReact(engine,unit,on,attacker)
    }));
  } else {
    for (const target of strikes) {
      if (skill.hitCount && (target.hp<=0 || source.hp<=0)) break;
      results.push(hit(selectHitTarget(target),null));
    }
  }
  if(enemySource&&(source.id==='slime_5_drop'||skill.effects.some(e=>e.type==='damage'&&effectHasElement(e,'water')))){
    const hitActors=new Set(results.filter(r=>r.hit&&r.key?.startsWith('actor:')).map(r=>r.key.slice(6)));
    for(const id of hitActors)waterOnLamps(engine,id);
    if(hitActors.size)updateBattleLight(engine);
  }
  if(chain)delete chain.anchorTarget;
  finishHitEffects(engine,trapAction);
  const attacking=skill.effects.some(effect=>effect.type==='damage');
  const bindings=engine.data.presentation?.bindings;
  const weapon=!enemySource&&skillId==='attack'?engine.data.items[source.equipment?.weapon]?.equipmentType:null;
  const parry=reaction&&skillId==='attack'&&enemySource&&
    (hasMonsterHabit(engine.data,source,'windup_counter')||hasMonsterHabit(engine.data,source,'watch_counter'));
  const cue=parry?'result_parry_return':bindings?.weapons?.[weapon]??bindings?.skills[skillId];
  const casting=!itemId&&abilityCategory(skillId)==='magic';
  if (skill.hitCount) {
    const once=engine.data.presentation?.cues[cue]?.battle?.soundOnce;
    let sounded=false;
    for (const [index,result] of results.entries()) {
      const played=playBattleCue(engine,cue,origin,[result],attacking,`${sourceName}・${skill.name}`,index,casting,once&&sounded);
      sounded ||= played;
    }
  } else playBattleCue(engine,cue,origin,results,attacking,`${sourceName}・${skill.name}`,0,casting);
  if (skillId === 'moth_whistle' && torchPool && dungeonEffectActive(engine.data, engine.state, 'skill', skillId)) summonMoths(engine, source);
  for(const impact of habitImpacts)emitFeedback(engine,impact);
  if(engine.state.battle.familyField)settleSkeletonCrown(engine);
  familyAfterHit(engine,source,targets,skillId,skill,results,(enemy,victim)=>familyCast(engine,enemy,[victim],'attack',true));
  if (ignitesSource && dungeonEffectActive(engine.data,engine.state,'skill',skillId)) igniteOil(engine,source);
  if ((skillId==='slime_burst' || skillId==='soot_beetle_dust') && dungeonEffectActive(engine.data,engine.state,'skill',skillId)) {
    source.hp=0;recordDefeated(engine);
    engine.state.battle.log.push(sourceName+(skillId==='soot_beetle_dust'?'は突撃して自爆した。':'は自爆して燃え尽きた。'));
    if (skillId==='soot_beetle_dust') emitFeedback(engine,{effects:['fade_out'],targets:[origin],phase:'defeat'});
  }
  if(engine.state.battle.traps)finishTrapAction(engine,source,targets,results,skill,skillId,itemId);
  if(engine.state.battle.bestiary){
    afterBestiaryAttack(engine,source,results,skillId,reaction,(...args)=>instinctCast(engine,...args));
    if(!reaction&&skillId==='discharge'&&hasMonsterHabit(engine.data,source,'shell_capacitor')){
      const st=source.instinct??={},shots=st.charge??0;st.charge=0;st.live=true;
      for(let i=1;i<shots&&battleAlive(engine.state,source);i++){
        const foes=engine.state.members.map(id=>engine.state.actors[id]).filter(u=>battleAlive(engine.state,u));
        if(!foes.length)break;instinctCast(engine,source,foes[Math.floor(engine.random()*foes.length)],'discharge','殻の連続放電');
      }
    }
  }
  wetAfterSkill(engine,source,skill);
  return results;
}
function coveredTarget(engine,target,skill){
  if(!battleAlive(engine.state,target)||skill.target!=='enemy'||!skill.effects.some(e=>e.type==='damage'))return target;
  if(isFrontline(engine.state)&&frontlineProfile(engine.data,{},skill,'').area.shape!=='single')return target;
  if(isGrid(engine.state)&&targetingProfile(engine.data,{},skill,'').area.shape!=='single')return target;
  const s=engine.state,b=s.battle;
  const id=s.members.find(id=>id!==target.id&&battleAlive(s,s.actors[id])&&(!spatial(s)||(isFrontline(s)?Math.abs(frontPosition(s,s.actors[id]).depth-frontPosition(s,target).depth)+Math.abs(frontPosition(s,s.actors[id]).lane-frontPosition(s,target).lane)<=1:distance(position(s,s.actors[id]),position(s,target))<=1))&&b.covers.some(c=>c.target===unitKey(target)&&c.sourceActor===id&&c.remaining>0));
  if(!id)return target;
  if(b.traps && viseStopsCover(engine,s.actors[id]))return target;
  b.log.push(`${engine.data.actors[id].name}が${engine.data.actors[target.id].name}をかばった。`);
  return s.actors[id]; // One redirect only: no cover chains.
}
export function battleItemPlan(engine,actorId,itemId,targetId){
  const {data:d,state:s}=engine,item=d.items[itemId],actor=s.actors[actorId],target=s.actors[targetId],fail=reason=>({ok:false,reason});
  if(!s.battle||s.battle.event||!s.members.includes(actorId)||!actor||!battleAlive(s,actor))return fail('戦闘の行動待ちではありません。');
  if(s.battle.bestiary){const blocked=regionalRestriction(engine,actor,false);if(blocked)return fail(blocked);}
  const reason=statusActionReason(d,s,actor,'items');if(reason)return fail(reason);
  if(!item?.battleSkill||!(s.inventory[itemId]>0))return fail('使用できるアイテムがありません。');
  if(!spatial(s)&&(!s.members.includes(targetId)||!battleAlive(s,target)))return fail('生存する仲間を選んでください。');
  const skill=d.skills[item.battleSkill];
  if(!skill||effectsProblem(d,skill,s)||dungeonAbilityReason(d,s,item.battleSkill,'battle.skill')||!dungeonEffectActive(d,s,'item',itemId))return fail('この場所ではアイテムを使用できません。');
  if(spatial(s)){const plan=targetPlan(engine,actor,skill,item.battleSkill,targetId,{limit:1});return {...plan,skillId:item.battleSkill,itemId};}
  return {ok:true,skill,skillId:item.battleSkill,itemId,targets:[target]};
}
function performSkill(engine,source,selection){
  if(selection.skillId==='family_goblin_5_herbalist'){
    if(source.tactics?.spent)return;
    const allies=selection.targets.filter(unit=>unit.instance && battleAlive(engine.state,unit));
    const dose=chooseHerbalistMedicine(engine,source,allies);
    if(!dose)return;
    (source.tactics??={}).spent=true;
    selection={...selection,skill:engine.data.skills[dose.id],skillId:dose.id,targets:[dose.target]};
  }
  const {skill,skillId,targets,itemId}=selection,enemySource=Boolean(source.instance),s=engine.state;
  const lockedTarget=enemySource && fixedKnightTarget(source,skillId);
  if (lockedTarget && targets?.[0]?.id!==lockedTarget) return false;
  if (enemySource && source.classSkill===skillId && skillId==='family_orc_5_drummer') {
    const allies=s.battle.enemies.filter(u=>u!==source && battleAlive(s,u));
    beatDrum(engine,source,allies);
    return true;
  }
  if (enemySource && source.classSkill===skillId && skillId==='family_orc_10_smith') {
    if (reforge(engine,source,targets?.[0])) return true;
    if (!s.battle.enemies.some(u=>u!==source && battleAlive(s,u) && forgeTechnique(engine,u))) return callMonsterAlly(engine,source);
    return false;
  }
  if (enemySource && skillId==='colony_call') return callMonsterAlly(engine,source);
  if(skill.effects[0]?.type==='set_trap' && placementProblem(engine,source,skill,targets?.[0]))return false;
  let selectedTrap=selection.trap;
  if(skill.effects.some(e=>e.type==='trigger_trap')){
    selectedTrap??=enemySource?goblinInductionTarget(engine,source):inducibleTraps(s)[0];
    if(!selectedTrap||!inducibleTraps(s).includes(selectedTrap))return false;
  }
  const paid=itemId?skill:trapSpellCost(engine,source,skillId,skill,true);
  if(!enemySource&&s.battle.bestiary)printAction(engine,source,itemId?null:skillId);
  if(itemId&&s.battle.bestiary&&breakWaxSeal(engine,source))return false;
  if(itemId)engine.give(itemId,-1);
  else if(enemySource)source.mp-=paid.mp;
  else {payCost(engine,source.id,paid);libraryUse(s,source.id,skillId);}
  const actionStart=engine.feedback.clock;
  const recordAction=()=>{
    if(enemySource||selection.reaction)return;
    if(itemId)recordWeaponUse(engine,source.id,skillId,{itemId,skill});
    else recordSkillUse(engine,source.id,skillId==='battle_disarm'?'trap_disarm':skillId,{skill,weapon:skill.effects.some(e=>effectHasElement(e,'physical'))});
    const gained=learnAfterAction(engine,source.id,skillId,{itemId});
    // Resolve learning after the committed action, but sound its cue at the start of that action.
    if(engine.data.sounds?.se_skill_spark && gained.some(id=>engine.data.skills[id].learn.mode==='spark')){
      emitFeedback(engine,{phase:'reaction',sound:'se_skill_spark',targets:[unitKey(source)],at:actionStart});
    }
  };
  if(!itemId)magicPaid(engine,source,skillId,paid.mp);
  medicineOnMagic(engine.data,s,source,skillId,itemId);
  if(enemySource && heavyKnightSkill(source)===skillId){
    const utility=prepareKnightAction(engine,source,skillId,targets?.[0]);
    if(utility!==undefined)return utility;
  }
  if(skill.effects.some(e=>e.type==='repel')){
    const lit=kindlePortable(engine.data,s,skill.fireEffect,engine,selection.lamp);
    if(s.battle&&lit){
      kit(s).trip.shadow=current(s);
      const bindings=engine.data.presentation?.bindings;
      engine.cue(bindings?.skills?.[skillId]??bindings?.events?.light);
      recordAction();
      if(!s.battle.enemies.some(e=>e.id!=='kuragari'&&battleAlive(s,e)))endBattle(engine,'repel');
      else{
        for(const e of s.battle.enemies.filter(e=>e.id==='kuragari'&&e.hp>0))e.hp=0;
        s.battle.log.push('くらがりは火を恐れ、戦場から去った。');updateBattleLight(engine);
      }
    }
    return;
  }
  if (skillId==='armadillo_rampage') {
    delete source.guardTurns;
    const count = engine.random() < 0.5 ? 2 : 3;
    const team = s.members.map(id => s.actors[id]);
    for (let i=0; i<count && battleAlive(s,source) && team.some(unit=>battleAlive(s,unit)); i++) {
      const pool = [...team,...s.battle.enemies].filter(unit=>unit!==source && battleAlive(s,unit));
      const target = pool[Math.floor(engine.random()*pool.length)];
      if (!useSkill(engine,source,[target],skill,skillId,enemySource)) break;
    }
    return;
  }
  const results=useSkill(engine,source,targets,skill,skillId,enemySource,itemId,selection.reaction,selectedTrap);
  if(results && enemySource && skillId==='colony_barb')source.barbSpent=true;
  if(results && enemySource && skillId.startsWith('forge_') && skillId===readyForgeSkill(engine,source)) source.forgeRound=s.battle.round;
  if(results&&skill.selfEffects?.length)applySkill(engine,source,source,{...skill,effects:skill.selfEffects},skillId,enemySource,null,false);
  if(results)recordAction();
  return results;
}
function confusedAction(engine,source){
  if(spatial(engine.state)){gridConfusedAction(engine,source);return;}
  const {data:d,state:s}=engine,b=s.battle,enemySource=Boolean(source.instance),candidates=[];
  const friends=(enemySource?b.enemies:s.members.map(id=>s.actors[id])).filter(a=>battleAlive(s,a));
  const foes=(enemySource?s.members.map(id=>s.actors[id]):b.enemies).filter(a=>battleAlive(s,a)),all=[...friends,...foes];
  const ids=enemySource?availableEnemySkills(engine,source):engine.skills(source.id);
  for(const skillId of ids){
    const skill=enemySource?d.skills[skillId]:effectiveSkill(d,s,source.id,skillId);
    if(!skill||statusAbilityReason(d,s,source,skillId)||dungeonAbilityReason(d,s,skillId,'battle.skill')||effectsProblem(d,skill,s))continue;
    // Special actions retain their own target constraints, rather than inventing
    // invalid cover, analysis or fire-network operations under confusion.
    let valid;
    if(enemySource){
      if(source.mp<trapSpellCost(engine,source,skillId,skill).mp||skill.effects.some(e=>['cover','analyze','repel','set_trap'].includes(e.type)))continue;
      valid=all;
    }else{
      valid=all.filter(t=>battleSkillPlan(engine,source.id,skillId,t.instance??t.id).ok);
      if(!valid.length)continue;
    }
    const special=skill.requiresAnalyzed||skill.effects.some(e=>['cover','analyze','repel','set_trap'].includes(e.type));
    candidates.push({skill,skillId,pool:special?valid:all,friends,foes,maxTargets:enemySource?skill.maxTargets??Infinity:Math.min(permission(d,s,source.id,skillId,'battle.skill').maxTargets,skill.maxTargets??Infinity)});
  }
  if(!enemySource)for(const [itemId,count] of Object.entries(s.inventory))if(count>0){
    const plan=battleItemPlan(engine,source.id,itemId,source.id);
    if(plan.ok)candidates.push({...plan,pool:all,maxTargets:1});
  }
  if(!candidates.length){b.log.push(`${source.name??d.actors[source.id].name}はこんらんしているが、使える行動がない。`);return;}
  const pick=values=>values[Math.floor(engine.random()*values.length)],selection=pick(candidates);
  let targets;
  if(selection.skill.target==='self')targets=[source];
  else if(!selection.itemId&&['all_enemies','all_allies'].includes(selection.skill.target)){
    const pool=[...pick([selection.friends,selection.foes].filter(group=>group.length))];targets=[];
    while(pool.length&&targets.length<selection.maxTargets){const at=Math.floor(engine.random()*pool.length);targets.push(...pool.splice(at,1));}
  }else targets=[pick(selection.pool)];
  performSkill(engine,source,{...selection,targets});
}
function actionOverridden(engine,source){
  const name=source.name??engine.data.actors[source.id].name;
  const effects=activeStatuses(engine.data,engine.state,source),sleep=effects.find(e=>e.actionDisabled);
  if(sleep){engine.state.battle.log.push(`${name}は${sleep.name}で行動できない。`);return true;}
  const stopped=rollActionStatus(engine,source,'actionFailureChance');
  if(stopped){engine.state.battle.log.push(`${name}は${engine.data.statuses[stopped].name}で行動できない。`);return true;}
  const berserk=source.drumStacks ? {name:'骨太鼓の勢いで突進'} : effects.find(e=>e.forcedAttack);
  if(berserk){
    const {data:d,state:s}=engine,enemy=Boolean(source.instance),skill=enemy?d.skills.attack:effectiveSkill(d,s,source.id,'attack');
    const foes=(enemy?s.members.map(id=>s.actors[id]):s.battle.enemies).filter(t=>battleAlive(s,t));
    const valid=foes.filter(t=>enemy?(!spatial(s)||targetPlan(engine,source,skill,'attack',unitKey(t)).ok)&&!dungeonAbilityReason(d,s,'attack','battle.skill')&&!effectsProblem(d,skill,s)&&source.mp>=skill.mp:battleSkillPlan(engine,source.id,'attack',t.instance).ok);
    if(valid.length){const target=valid[Math.floor(engine.random()*valid.length)];s.battle.log.push(`${name}は${berserk.name}して襲いかかった。`);performSkill(engine,source,{skill,skillId:'attack',targets:[target]});}
    else s.battle.log.push(`${name}は${berserk.name}しているが、攻撃できない。`);
    return true;
  }
  const confused=rollActionStatus(engine,source,'confusionChance');
  if(confused){engine.state.battle.log.push(`${name}は${engine.data.statuses[confused].name}で勝手に行動した。`);confusedAction(engine,source);return true;}
  return false;
}
function afflictedTargets(engine,skill){
  return engine.state.battle.enemies.filter(t=>battleAlive(engine.state,t)&&skill.effects.some(e=>e.type==='cleanse'&&cleanseCandidates(t,e).length));
}
function unbuffedTargets(engine,skill){
  const {state:s}=engine,b=s.battle;
  return b.enemies.filter(t=>battleAlive(s,t)&&skill.effects.every(e=>e.type==='buff'&&!b.buffs.some(entry=>entry.target===unitKey(t)&&entry.id===e.buff&&entry.remaining>0)));
}
function supportTargets(engine,rule){
  const skill=engine.data.skills[rule.skill];
  if(rule.target==='injured'){
    const s=engine.state;
    return s.battle.enemies.filter(u=>battleAlive(s,u)&&u.hp*2<=u.stats.hp).sort((a,b)=>a.hp/a.stats.hp-b.hp/b.stats.hp).slice(0,1);
  }
  if(['guarding','bleeding','wet'].includes(rule.target)){
    const s=engine.state;
    return s.members.map(id=>s.actors[id]).filter(u=>battleAlive(s,u) &&
      (rule.target==='guarding'?guardLevel(s.battle,u)>0:hasActiveStatus(engine.data,s,u,rule.target)));
  }
  return rule.target==='afflicted'?afflictedTargets(engine,skill):rule.target==='unbuffed'?unbuffedTargets(engine,skill):null;
}
function enemyContext(engine,enemy){
  const b=engine.state.battle;
  const colony = engine.data.enemies[enemy.id]?.ecology ? {
    heavySkill:heavyKnightSkill(enemy),
    blindedAlly:b.enemies.some(u=>battleAlive(engine.state,u) && hasActiveStatus(engine.data,engine.state,u,'blindness')),
    incapacitatedAlly:b.enemies.some(u=>battleAlive(engine.state,u) && (hasActiveStatus(engine.data,engine.state,u,'sleep') || hasActiveStatus(engine.data,engine.state,u,'paralysis'))),
    colonyMate:b.enemies.some(u=>u!==enemy && battleAlive(engine.state,u) && engine.data.enemies[u.id].ecology===engine.data.enemies[enemy.id].ecology),
    hasBarb:!enemy.barbSpent,
    hurtAlly:b.enemies.some(u=>battleAlive(engine.state,u) && u.hp*2<=u.stats.hp),
    deadAlly:b.enemies.some(u=>u.hp===0),
    partyTrap:b.traps?.some(t=>t.owner.startsWith('actor:')) ?? false
  } : undefined;
  return {self:{...enemy,...colony,hp_ratio:enemy.hp/enemy.stats.hp,round:b.round,guardTurns:enemy.guardTurns??0,activeStatuses:enemy.statuses.filter(id=>hasActiveStatus(engine.data,engine.state,enemy,id)),buffs:b.buffs.filter(entry=>entry.target===unitKey(enemy)&&entry.remaining>0).map(entry=>entry.id)}};
}
function readyForgeSkill(engine,enemy) {
  const round=engine.state.battle.round;
  return enemy.forgedBy && (enemy.forgeRound===undefined || round>enemy.forgeRound+1) ? forgeTechnique(engine,enemy) : undefined;
}
function availableEnemySkills(engine,enemy){
  if (enemy.drumStacks) return ['attack'];
  // Confusion changes the choice and target, but cannot skip a windup or other
  // authored use condition. A shared skill is available if any rule allows it.
  const forged=readyForgeSkill(engine,enemy);
  return [...new Set(enemy.ai.filter(rule=>(!rule.condition||engine.value(rule.condition,enemyContext(engine,enemy)))&&torchTargets(engine,enemy,rule.skill)?.length!==0).map(rule=>rule.skill).concat(forged ? [forged] : []))];
}
function enemyAction(engine,enemy){
  return consumeEnemyActionBuffs(engine,enemy,()=>performEnemyAction(engine,enemy));
}
function consumeEnemyActionBuffs(engine,enemy,act){
  const b=engine.state.battle,consumed=actionBuffs(engine.data,b,unitKey(enemy));
  try{return act();}finally{if(b.traps && !enemy.guard)forgetTrapGuard(b,enemy);b.buffs=b.buffs.filter(entry=>!consumed.includes(entry));}
}
// Triggered bestiary actions reuse the named skill's effects, hit reactions and presentation.
export function instinctCast(engine,source,target,action,label,originalCaster,reaction=true){
  const id=typeof action==='string'?action:action.id;
  const skill=originalCaster?effectiveSkill(engine.data,engine.state,originalCaster,id):engine.data.skills[id];
  const group=Array.isArray(target),targets=(group?target:[target]).filter(u=>battleAlive(engine.state,u));
  if(!battleAlive(engine.state,source)||!targets.length||!skill||
      statusAbilityReason(engine.data,engine.state,source,id)||dungeonAbilityReason(engine.data,engine.state,id,'battle.skill'))return;
  return useSkill(engine,source,targets,{...skill,name:label,...(group?{target:'all_enemies'}:{}),
    ...(action.effects?{effects:action.effects}:{})},id,Boolean(source.instance),null,reaction);
}
function familyCast(engine,source,targets,skillId,reaction=false) {
  if(source.drumStacks && !reaction) skillId='attack';
  const {data,state}=engine,skill=data.skills[skillId];
  if (!targets.length||!skill||source.mp<trapSpellCost(engine,source,skillId,skill).mp||statusAbilityReason(data,state,source,skillId)||dungeonAbilityReason(data,state,skillId,'battle.skill')) return;
  return performSkill(engine,source,{skill,skillId,targets,reaction});
}

function castEquipmentAction(engine,source,candidates,id,label,item) {
  const {data,state}=engine,skill=data.skills[id];
  if (dungeonAbilityReason(data,state,id,'battle.skill')) return false;
  if (item ? statusActionReason(data,state,source,'items')||!dungeonEffectActive(data,state,'item',item)
           : statusAbilityReason(data,state,source,id)) return false;
  const target=candidates.find(unit=>!spatial(state)||targetPlan(engine,source,skill,id,unitKey(unit)).ok);
  return target&&useSkill(engine,source,[target],{...skill,name:label},id,true,item);
}

function performEnemyAction(engine,enemy,bonus=false){
  const s=engine.state,b=s.battle;
    if(!battleAlive(s,enemy))return;
    const wasGuarding = enemy.guard;
    clearGuard(b,enemy,true);
    if(consumeStun(engine,enemy)||actionOverridden(engine,enemy)||enemyLampAction(engine,enemy))return;
    const forged = readyForgeSkill(engine,enemy);
    if (forged && !statusAbilityReason(engine.data,s,enemy,forged) && !dungeonAbilityReason(engine.data,s,forged,'battle.skill')) {
      const skill = engine.data.skills[forged];
      const foes = s.members.map(id=>s.actors[id]).filter(u=>battleAlive(s,u));
      const targets = skill.target==='all_enemies' ? foes : foes.slice(0,1);
      const selection = spatial(s) ? gridEnemyChoices(engine,enemy,forged)[0] : {skill,skillId:forged,targets};
      if (selection && performSkill(engine,enemy,selection)) return;
    }
    const definition = engine.data.enemies[enemy.id];
    if (definition.ecology === 'bear' && eatHoney(engine,enemy)) return;
    if (definition.ecology === 'ant' || definition.ecology === 'bee') {
      if (definition.allyCall && !statusAbilityReason(engine.data,s,enemy,'colony_call') &&
          !dungeonAbilityReason(engine.data,s,'colony_call','battle.skill') && callMonsterAlly(engine,enemy)) return;
    }
    if(enemy.monsterKit&&monsterEquipmentTurn(engine,enemy,(candidates,id,label,item)=>castEquipmentAction(engine,enemy,candidates,id,label,item)))return;
    if(b.bestiary&&bestiaryTurn(engine,enemy,(source,target,id,label,caster)=>instinctCast(engine,source,target,id,label,caster,false)))return;
    if (wasGuarding && hasMonsterHabit(engine.data,enemy,'armadillo_rampage') &&
        !statusAbilityReason(engine.data,s,enemy,'armadillo_rampage') && !dungeonAbilityReason(engine.data,s,'armadillo_rampage','battle.skill')) {
      return performSkill(engine,enemy,{skill:engine.data.skills.armadillo_rampage,skillId:'armadillo_rampage'});
    }
    if(enemy.classSkill && b.familyField && engine.data.enemies[enemy.id].actionMode!=='rules') {
      if (statusAbilityReason(engine.data,s,enemy,enemy.classSkill)||dungeonAbilityReason(engine.data,s,enemy.classSkill,'battle.skill')) {
        const victim=s.members.map(id=>s.actors[id]).find(u=>battleAlive(s,u));
        if(victim)familyCast(engine,enemy,[victim],'attack');
        return;
      }
      if(enemy.family==='slime'){slimeTurn(engine,enemy,(u,targets,id)=>familyCast(engine,u,targets,id));return;}
      if(enemy.family==='skeleton'){skeletonTurn(engine,enemy,(source,targets,id)=>familyCast(engine,source,targets,id));return;}
      familyTurn(engine,enemy,{
        cast:(source,targets,id)=>familyCast(engine,source,targets,id),
        order:unit=>consumeEnemyActionBuffs(engine,unit,()=>performEnemyAction(engine,unit,true))
      },bonus);
      return;
    }
    const rules=enemy.ai;
    chooseEnemyRule(engine,enemy,rules);
    if(guardCycleLimit(rules)){
      if(enemy.guard)enemy.guardTurns=(enemy.guardTurns??0)+1;
      else delete enemy.guardTurns;
    }
}

function chooseEnemyRule(engine,enemy,rules){
    const s=engine.state,b=s.battle;
    // Family actions use their formation targets even in a grid battle.
    if(!enemy.classSkill){
      if(isFrontline(s)){frontlineEnemyAction(engine,enemy,rules);return;}
      if(isGrid(s)){gridEnemyAction(engine,enemy,rules);return;}
    }
    const alive=s.members.filter(id=>battleAlive(s,s.actors[id]));if(!alive.length)return;
    const rule=[...rules].sort((a,c)=>c.priority-a.priority).find(r=>!statusAbilityReason(engine.data,s,enemy,r.skill)&&!dungeonAbilityReason(engine.data,s,r.skill,'battle.skill')&&(!r.condition||engine.value(r.condition,enemyContext(engine,enemy)))&&enemy.mp>=trapSpellCost(engine,enemy,r.skill,engine.data.skills[r.skill]).mp&&supportTargets(engine,r)?.length!==0&&torchTargets(engine,enemy,r.skill)?.length!==0);
    if(!rule){b.log.push(`${enemy.name}は使える行動がない。`);return;}
    const skill=engine.data.skills[rule.skill], torchPool=torchTargets(engine,enemy,rule.skill);
    if (torchPool) { performSkill(engine,enemy,{skill,skillId:rule.skill,targets:torchPool}); return; }
    const targetId=rule.target==='weakest'?alive.reduce((a,c)=>s.actors[c].hp<s.actors[a].hp?c:a):alive[Math.floor(engine.random()*alive.length)];
    let targets;
    const locked=fixedKnightTarget(enemy,rule.skill);
    if(locked)targets=[s.actors[locked]];
    else if(supportTargets(engine,rule))targets=supportTargets(engine,rule).slice(0,1);
    else if(skill.target==='all_enemies')targets=alive.map(id=>s.actors[id]);
    else if(skill.target==='all_allies')targets=b.enemies.filter(e=>battleAlive(s,e));
    else if(rule.target==='self'||skill.target==='self')targets=[enemy];
    else if(skill.target==='ally')targets=[b.enemies.filter(e=>battleAlive(s,e)).sort((a,c)=>a.hp/a.stats.hp-c.hp/c.stats.hp)[0]];
    else targets=[s.actors[targetId]];
    if(!skill.effects.length && heavyKnightSkill(enemy)!==rule.skill)b.log.push(`${enemy.name}は${skill.name}。`);
    performSkill(engine,enemy,{skill,skillId:rule.skill,targets});
}
// The mixed queue is a snapshot of the living units' AGI at each round start.
// Equal AGI is stable: party order first, then encounter order.
function buildTurnQueue(engine){
  const s=engine.state,b=s.battle;
  const entries=[
    ...s.members.filter(id=>battleAlive(s,s.actors[id])&&!b.acted.includes(id)).map((id,i)=>({key:'actor:'+id,agi:engine.stats(id).agi+slimeInitiative(engine,s.actors[id]),order:i})),
    ...b.enemies.filter(e=>battleAlive(s,e)&&!e.mirrorOf).map((enemy,i)=>({key:unitKey(enemy),agi:enemyStats(engine,enemy).agi+slimeInitiative(engine,enemy),order:s.members.length+i}))
  ];
  return entries.sort((a,c)=>c.agi-a.agi||a.order-c.order).map(entry=>entry.key);
}
// Buffs and debuffs can change AGI during a round. Only future slots are reordered.
function resortRemainingQueue(engine){
  const s=engine.state,b=s.battle,order=[...s.members.map(id=>'actor:'+id),...b.enemies.map(e=>unitKey(e))],rank=new Map(order.map((key,i)=>[key,i]));
  const speed=key=>key.startsWith('actor:')?engine.stats(key.slice(6)).agi:enemyStats(engine,b.enemies.find(e=>unitKey(e)===key)).agi;
  const adjusted=key=>speed(key)+slimeInitiative(engine,key.startsWith('actor:')?s.actors[key.slice(6)]:b.enemies.find(e=>unitKey(e)===key));
  const remaining=b.turnQueue.slice(b.turnIndex).sort((a,c)=>adjusted(c)-adjusted(a)||rank.get(a)-rank.get(c));
  b.turnQueue.splice(b.turnIndex,remaining.length,...remaining);
}
function finishRound(engine){
  const s=engine.state,b=s.battle;
  if(b.traps)trapRoundEnd(engine,(...args)=>trapStrike(engine,...args));
  if(b.bestiary){counterplayRoundEnd(engine);regionalRoundEnd(engine,(u,id)=>regionalBurst(engine,u,id));recordDefeated(engine);}
  dungeonBattleRound(engine);
  if(s.members.every(id=>!battleAlive(engine.state,s.actors[id]))){endBattle(engine,'lose');return;}
  for(const enemy of b.enemies)if(battleAlive(s,enemy))oilBurnout(engine,enemy);
  // A death can pass one-round poison to somebody whose damage tick has already finished.
  const poisonTicked=new Set();
  for(const u of [...b.enemies,...s.members.map(id=>s.actors[id])])if(u.statuses.includes('bleeding')&&battleAlive(s,u))regionalStopBleeding(engine,u);
  for(const enemy of b.enemies)if(battleAlive(s,enemy))for(const status of enemy.statuses){if(status==='poison')poisonTicked.add(enemy);const loss=applyStatusClock(engine.data,s,enemy,status,'turns',enemy.stats);recordDefeated(engine);if(loss.hp||loss.mp)b.log.push(`${enemy.name}は${engine.data.statuses[status].name}で${loss.hp?`HP${loss.hp}`:''}${loss.hp&&loss.mp?'・':''}${loss.mp?`MP${loss.mp}`:''}を失った。`);}
  if(b.enemies.every(e=>!battleAlive(s,e))){endBattle(engine,'win');return;}
  for(const id of s.members){const a=s.actors[id];if(!battleAlive(s,a))continue;const max=engine.stats(id);for(const status of a.statuses){if(status==='poison')poisonTicked.add(a);const loss=applyStatusClock(engine.data,s,a,status,'turns',max);if(loss.hp||loss.mp)b.log.push(`${engine.data.actors[id].name}は${engine.data.statuses[status].name}で${loss.hp?`HP${loss.hp}`:''}${loss.hp&&loss.mp?'・':''}${loss.mp?`MP${loss.mp}`:''}を失った。`);}}
  if(s.members.every(id=>!battleAlive(engine.state,s.actors[id]))){endBattle(engine,'lose');return;}
  if(b.traps)settleTrapDeaths(engine);
  for(const unit of [...s.members.map(id=>s.actors[id]),...b.enemies])if(battleAlive(s,unit)){tickStatuses(engine.data,s,unit,'turns',poisonTicked.has(unit)?null:'poison');recoverStatuses(engine,unit);}
  breathe(engine);
  tickBuffs(b,engine.data);b.acted=[];for(const id of [...b.guards])clearGuard(b,s.actors[id]);b.turnQueue=null;b.turnIndex=0;b.round++;if(b.shadowThrough!==undefined&&b.round>b.shadowThrough){delete b.shadowThrough;updateBattleLight(engine);}else if(b.shadePending)updateBattleLight(engine);b.log=b.log.slice(-30);
  if(b.familyField)settleSkeletonCrown(engine);
  for(const enemy of b.enemies)if(feigning(enemy)&&enemy.reviveRound<=b.round)reviveBones(engine,enemy);
  joinReinforcements(engine);
  prepareFrontlineRound(engine,(u,on,attacker)=>frontlineReact(engine,u,on,attacker));
  tickBuffs(b,engine.data,'after_advance');
  triggerBattleEvent(engine,'round_start');
}
function advanceBattleTurns(engine){
  const s=engine.state,b=s.battle;
  syncFrontlineDefeats(engine);
  while(s.battle===b&&!b.event&&!b.preemptive){
    if(s.members.every(id=>!battleAlive(engine.state,s.actors[id]))){endBattle(engine,'lose');return;}
    if(b.enemies.every(e=>!battleAlive(s,e))){endBattle(engine,'win');return;}
    if(!Array.isArray(b.turnQueue)){b.turnQueue=buildTurnQueue(engine);b.turnIndex=0;}
    if(b.turnIndex>=b.turnQueue.length){finishRound(engine);continue;}
    resortRemainingQueue(engine);
    const key=b.turnQueue[b.turnIndex];
    if(key.startsWith('actor:')){
      if(battleAlive(s,s.actors[key.slice(6)]))return;
      b.turnIndex++;continue; // A defeated actor cannot use this round's slot.
    }
    const enemy=b.enemies.find(e=>unitKey(e)===key);
    if(b.manualTurns&&battleAlive(s,enemy))return;
    b.turnIndex++;
    if(battleAlive(s,enemy))enemyAction(engine,enemy); // Stun also consumes exactly one slot.
  }
}
export function continuePreemptive(engine){
  const s=engine.state,b=s.battle;if(!b||b.event)return;
  while(s.battle===b&&b.preemptive?.side==='enemies'){
    const enemy=[...b.enemies].filter(e=>battleAlive(s,e)).sort((a,c)=>enemyStats(engine,c).agi-enemyStats(engine,a).agi)[0];
    if(!enemy){endBattle(engine,'win');return;}
    if(b.manualTurns)return;
    enemyAction(engine,enemy);
    if(--b.preemptive.remaining===0)delete b.preemptive;
    if(s.members.every(id=>!battleAlive(engine.state,s.actors[id]))){endBattle(engine,'lose');return;}
  }
  advanceBattleTurns(engine);
}
function finishAction(engine,actorId,consumed=[]){
  const s=engine.state,b=s.battle;if(!b)return;
  b.buffs=b.buffs.filter(entry=>!consumed.includes(entry));
  if(b.bestiary)collectLoans(engine,s.actors[actorId]);
  if(b.preemptive?.side==='allies'){if(--b.preemptive.remaining===0)delete b.preemptive;}
  else{b.acted.push(actorId);b.turnIndex++;}
  if(s.members.every(id=>!battleAlive(engine.state,s.actors[id]))){endBattle(engine,'lose');return;}
  if(b.enemies.every(e=>!battleAlive(s,e))){endBattle(engine,'win');return;}
  advanceBattleTurns(engine);
}
export function battleAction(engine,intent){
  const s=engine.state,b=s.battle,actorId=activeActor(engine);if(!b||b.event||s.waiting?.type!=='battle'||!actorId)return false;
  const actor=s.actors[actorId],consumed=actionBuffs(engine.data,b,unitKey(actor));
  if(spatial(s)&&stunned(b,actor)&&intent.action!=='wait')return false;
  if(consumeStun(engine,actor)){finishAction(engine,actorId,consumed);return true;}
  if(statusControl(engine.data,s,actor)){
    if(intent.action!=='wait')return false;
    actionOverridden(engine,actor);if(s.battle===b)finishAction(engine,actorId,consumed);return true;
  }
  if(b.bestiary&&['escape','move'].includes(intent.action)){const blocked=regionalRestriction(engine,actor,false);if(blocked){engine.notify(blocked);return false;}}
  let selection;
  const lampMethod=intent.action==='item'&&intent.item==='flint'?'flint':intent.action==='skill'?({lamp_kindle:'kindle',lamp_guard:'guard'})[intent.skill]:null;
  if(lampMethod){
    const reason=lampActionReason(engine.data,s,actorId,partyLamps(s).find(l=>l.id===intent.lamp),lampMethod);
    if(reason){engine.notify(reason);return false;}
  }else if(intent.action==='escape'){
    if(!engine.data.encounters[b.encounter].escape)return false;
  }else if(intent.action==='move'){
    selection=isFrontline(s)?frontlineMovePlan(s,actor,intent.to,engine.data):gridMovePlan(s,actor,intent.to,engine.data);
    if(!selection.ok){engine.notify(selection.reason);return false;}
  }else if(intent.action==='item'){
    selection=battleItemPlan(engine,actorId,intent.item,intent.target);
    if(!selection.ok){engine.notify(selection.reason);return false;}
  }else if(intent.action==='skill'){
    selection=battleSkillPlan(engine,actorId,intent.skill,intent.lamp??intent.target);
    if(!selection.ok){engine.notify(selection.reason);return false;}
    selection.skillId=intent.skill;
  }else return false;
  // Only a valid, committed action rolls. Previews, invalid commands and menu
  // cancellation never consume RNG, costs or a slot.
  if(actionOverridden(engine,actor)){if(s.battle===b)finishAction(engine,actorId,consumed);return true;}
  if(lampMethod){
    if(b.bestiary&&lampMethod==='flint'&&breakWaxSeal(engine,actor)){finishAction(engine,actorId,consumed);return true;}
    if(!actOnLamp(engine,actorId,intent.lamp,lampMethod))return false;
    if(s.battle===b){updateBattleLight(engine);finishAction(engine,actorId,consumed);}return true;
  }
  if(b.bestiary&&['move','escape'].includes(intent.action))printAction(engine,actor,null);
  if(intent.action==='escape'){
    if(engine.random()<Math.min(1,engine.data.system.escapeRate+engine.partyEffect('escapeBonus',0,'max')))endBattle(engine,'escape');
    else{b.log.push('退路を塞がれました。');finishAction(engine,actorId,consumed);}return true;
  }
  const oldDepth=intent.action==='move'&&b.familyField?depth(s,actor):null;
  if(intent.action==='move' && b.traps){snareAttack(engine,actor,[],false);forgetReturnTarget(engine,actor);}
  if(intent.action==='move'&&isFrontline(s))moveFrontline(engine,actor,selection.to);
  else if(intent.action==='move'){b.grid.positions[unitKey(actor)]=selection.to;b.log.push(`${engine.data.actors[actorId].name}は移動した。`);}
  else performSkill(engine,actor,selection);
  if(intent.action==='move'&&b.familyField)b.familyField.lastMover=actor.id;
  if(oldDepth!==null&&!isFrontline(s))slimeMoved(engine,actor,oldDepth,depth(s,actor));
  if(oldDepth!==null)familyAfterMove(engine,actor,oldDepth,(enemy,victim)=>familyCast(engine,enemy,[victim],'attack',true));
  if(s.battle===b)finishAction(engine,actorId,consumed);
  return true;
}

function gridEnemyChoices(engine,enemy,skillId,{anySide=false,origin=null}={}){
  const {data:d,state:s}=engine,skill=d.skills[skillId];
  if(!skill||enemy.mp<trapSpellCost(engine,enemy,skillId,skill).mp||statusAbilityReason(d,s,enemy,skillId)||dungeonAbilityReason(d,s,skillId,'battle.skill')||effectsProblem(d,skill,s))return [];
  if (skillId==='armadillo_rampage') {
    if (!enemy.guard || !hasMonsterHabit(d,enemy,skillId)) return [];
    return [{ok:true,id:unitKey(enemy),targets:[enemy],skill,skillId}];
  }
  if (skillId==='bomb_rock_throw' && (!hasMonsterHabit(d,enemy,skillId) || s.battle.enemies.some(u=>battleAlive(s,u) && (d.enemies[u.id].species??u.id)==='stone_beetle'))) return [];
  if(skillId==='slime_burst'){
    if(!hasActiveStatus(d,s,enemy,'ablaze'))return [];
    const targets=s.members.map(id=>s.actors[id]).filter(unit=>battleAlive(s,unit));
    return targets.length?[{ok:true,id:unitKey(targets[0]),targets,skill,skillId}]:[];
  }
  const targets = torchTargets(engine, enemy, skillId);
  if (targets) return targets.length ? [{ok:true, id:unitKey(targets[0]), targets, skill, skillId}] : [];
  const locked=fixedKnightTarget(enemy,skillId);
  return targetSelections(engine,enemy,skill,skillId,{limit:skill.maxTargets??(skill.target.startsWith('all_')?8:1),anySide,origin}).filter(p=>p.ok && (!locked || p.targets[0]?.id===locked)).map(p=>({...p,skillId}));
}
function gridConfusedAction(engine,source){
  const {state:s,data:d}=engine,enemy=Boolean(source.instance),choices=[];
  for(const id of enemy?availableEnemySkills(engine,source):engine.skills(source.id)){
    if(enemy)choices.push(...gridEnemyChoices(engine,source,id,{anySide:true}));
    else{const skill=effectiveSkill(d,s,source.id,id);for(const p of targetSelections(engine,source,skill,id,{anySide:true})){const plan=battleSkillPlan(engine,source.id,id,p.id,{anySide:true});if(plan.ok)choices.push({...plan,skillId:id});}}
  }
  if(!enemy)for(const [itemId,n] of Object.entries(s.inventory))if(n>0&&d.items[itemId]?.battleSkill){
    const skillId=d.items[itemId].battleSkill,skill=d.skills[skillId];
    if(statusActionReason(d,s,source,'items')||effectsProblem(d,skill,s)||dungeonAbilityReason(d,s,skillId,'battle.skill')||!dungeonEffectActive(d,s,'item',itemId))continue;
    choices.push(...targetSelections(engine,source,skill,skillId,{limit:1,anySide:true}).filter(p=>p.ok).map(p=>({...p,itemId,skillId})));
  }
  if(choices.length)performSkill(engine,source,choices[Math.floor(engine.random()*choices.length)]);
  else s.battle.log.push(`${source.name??d.actors[source.id].name}は使える行動がない。`);
}
function gridEnemyAction(engine,enemy,rules){
  const {state:s,data:d}=engine,b=s.battle;
  for(const rule of [...rules].sort((a,c)=>c.priority-a.priority)){
    if(rule.condition&&!engine.value(rule.condition,enemyContext(engine,enemy)))continue;
    let choices=gridEnemyChoices(engine,enemy,rule.skill);
    if(rule.target==='self')choices=choices.filter(p=>p.targets.length===1&&p.targets[0]===enemy);
    if(supportTargets(engine,rule)){const valid=supportTargets(engine,rule);choices=choices.filter(p=>p.targets.length===1&&valid.includes(p.targets[0]));}
    if(!choices.length)continue;
    if(rule.target==='weakest')choices.sort((a,c)=>Math.min(...a.targets.map(t=>t.hp))-Math.min(...c.targets.map(t=>t.hp)));
    performSkill(engine,enemy,choices[rule.target==='random'?Math.floor(engine.random()*choices.length):0]);return;
  }
  // Score all legal steps without changing state or RNG. Prefer a step which
  // reaches any usable attack's distance band, then the closest opponent.
  const foes=s.members.map(id=>s.actors[id]).filter(a=>battleAlive(s,a)),from=position(s,enemy);
  const skills=rules.filter(r=>(!r.condition||engine.value(r.condition,enemyContext(engine,enemy)))&&!statusAbilityReason(d,s,enemy,r.skill)&&!dungeonAbilityReason(d,s,r.skill,'battle.skill')&&enemy.mp>=trapSpellCost(engine,enemy,r.skill,d.skills[r.skill]).mp).map(r=>targetingProfile(d,enemy,d.skills[r.skill],r.skill));
  const score=p=>rules.some(r=>(!r.condition||engine.value(r.condition,enemyContext(engine,enemy)))&&gridEnemyChoices(engine,enemy,r.skill,{origin:p}).length)?-1:Math.min(...foes.flatMap(t=>skills.map(v=>{const n=distance(p,position(s,t));return Math.max(v.range.min-n,0,n-v.range.max)*10+n;})));
  const steps=gridCells().map(p=>gridMovePlan(s,enemy,p,engine.data)).filter(p=>p.ok).sort((a,c)=>score(a.to)-score(c.to));
  if(steps.length&&score(steps[0].to)<score(from)){b.grid.positions[unitKey(enemy)]=steps[0].to;slimeMoved(engine,enemy,2-from.y,2-steps[0].to.y);b.log.push(`${enemy.name}は移動した。`);}
  else if(!guardCycleLimit(rules)){applyGuard(b,enemy);b.log.push(`${enemy.name}は守りを固めた。`);}
}

function fireDamageTaken(data, state, target) {
  return activeStatuses(data, state, target).reduce((scale, status) => scale * (status.fireDamageTaken ?? 1), 1);
}

function damageSnapshot(engine,source,target,enemySource){
 const {data:d,state:s}=engine;
 return {accuracy:buffAccuracy(d,s.battle,source,statusAccuracy(d,s,source)),sourceStats:clone(enemySource?enemyStats(engine,source):engine.stats(source.id)),targetStats:clone(target.instance?enemyStats(engine,target):engine.stats(target.id)),guardRate:guardDamageRate(d,guardLevel(s.battle,target)),taken:target.instance?1:passives(d,s,target.id).damageTaken??1,criticalChance:criticalChance(d,s,source,target),resist:Object.fromEntries(DAMAGE_ELEMENTS.map(e=>[e,regionalResistance(d,target,e)*buffResistance(d,dungeonBuffs(d,s),unitKey(target),e)*(dungeonEffectActive(d,s,'status','wet')?wetResistance(d,target,e):1)]))};
}
function frontlineReact(engine,reactor,on,attacker){
 const {data:d,state:s}=engine,b=s.battle;if(!isFrontline(s)||!battleAlive(s,reactor))return false;
 let cancel=false;
 for(const rule of b.frontline.reactions[unitKey(reactor)]??[]){
  if(rule.on!==on||reactor.drumStacks && rule.skill!=='attack'||!battleAlive(s,reactor)||stunned(b,reactor)||statusControl(d,s,reactor)||statusAbilityReason(d,s,reactor,rule.skill)||dungeonAbilityReason(d,s,rule.skill,'battle.skill'))continue;
  const skill=reactor.instance?d.skills[rule.skill]:effectiveSkill(d,s,reactor.id,rule.skill),target=skill?.target==='self'||['ally','all_allies'].includes(skill?.target)?reactor:attacker;
  if(!skill||!target||effectsProblem(d,skill,s)||skill.effects.some(e=>e.type==='repel'))continue;
  const plan=reactor.instance?frontlineTargetPlan(engine,reactor,skill,rule.skill,unitKey(target)):battleSkillPlan(engine,reactor.id,rule.skill,unitKey(target));
  if(!plan.ok||reactor.instance&&reactor.mp<trapSpellCost(engine,reactor,rule.skill,skill).mp)continue;
  const paid=trapSpellCost(engine,reactor,rule.skill,skill,true);
  if(reactor.instance)reactor.mp-=paid.mp;else payCost(engine,reactor.id,paid);
  magicPaid(engine,reactor,rule.skill,paid.mp);
  medicineOnMagic(d,s,reactor,rule.skill);
  // Reactions use shared effects but do not recursively trigger onHit reactions.
  const wasOiled=hasActiveStatus(d,s,reactor,'oiled');
  const selected=sampleSkillTargets(engine,reactor,skill,rule.skill,plan.targets);
  const actual=physicalGuardIntercept(engine,reactor,selected,skill,rule.skill),trapAction={},results=[];
  if(b.traps && snareAttack(engine,reactor,actual,trapContact(engine,reactor,skill,rule.skill)))continue;
  for(const target of actual){
    for(let hit=0;hit<(skill.hitCount??1);hit++){
      if(skill.hitCount && (!battleAlive(s,reactor)||!battleAlive(s,target)))break;
      const feedback={key:unitKey(target)};
      applySkill(engine,reactor,target,skill,rule.skill,Boolean(reactor.instance),null,true,null,1,feedback,null,trapAction);
      feedback.hit=!feedback.missed&&!feedback.blocked;results.push(feedback);
    }
  }
  const parries=results.filter(hit=>hit.parried);
  if(parries.length)emitFeedback(engine,{phase:'reaction',sound:'se_skill_parry_contact',targets:parries});
  finishHitEffects(engine,trapAction);
  if(b.traps)finishTrapAction(engine,reactor,actual,results,skill,rule.skill,null);
  if(wasOiled && skill.effects.some(e=>effectHasElement(e,'fire')))igniteOil(engine,reactor);
  if(skill.selfEffects?.length)applySkill(engine,reactor,reactor,{...skill,effects:skill.selfEffects},rule.skill,Boolean(reactor.instance),null,false);
  cancel||=rule.cancelRemaining;traceFrontline(engine,'reaction',{unit:unitKey(reactor),on,skill:rule.skill,cancelRemaining:rule.cancelRemaining});
  b.log.push(`${reactor.name??d.actors[reactor.id].name}の被反応：${skill.name}${rule.cancelRemaining?'（後続命中中止）':''}。`);
 }
 return cancel;
}
function frontlineEnemyAction(engine,enemy,rules){
 const {state:s}=engine,b=s.battle;
 for(const rule of [...rules].sort((a,c)=>c.priority-a.priority)){
  if(rule.condition&&!engine.value(rule.condition,enemyContext(engine,enemy)))continue;
  let choices=gridEnemyChoices(engine,enemy,rule.skill);if(rule.target==='self')choices=choices.filter(p=>p.targets.length===1&&p.targets[0]===enemy);
  if(supportTargets(engine,rule)){const valid=supportTargets(engine,rule);choices=choices.filter(p=>p.targets.length===1&&valid.includes(p.targets[0]));}
  if(!choices.length)continue;if(rule.target==='weakest')choices.sort((a,c)=>Math.min(...a.targets.map(t=>t.hp))-Math.min(...c.targets.map(t=>t.hp)));
  performSkill(engine,enemy,choices[rule.target==='random'?Math.floor(engine.random()*choices.length):0]);return;
 }
 // Lack of range is not a move command. Hold formation until the side has no
 // living front and prepareFrontlineRound advances it at the next round start.
 if(!guardCycleLimit(rules)){applyGuard(b,enemy);b.log.push(`${enemy.name}は守りを固めた。`);}
}
// Manual stepping is a diagnostic pacing option of the same queue, not another
// battle implementation. Normal play still drains enemy turns automatically.
export function stepBattle(engine,intent={}){
 const s=engine.state,b=s.battle;if(!b?.manualTurns||b.event||s.waiting?.type!=='battle')return false;
 const actor=activeActor(engine);if(actor)return battleAction(engine,{action:stunned(b,s.actors[actor])||statusControl(engine.data,s,s.actors[actor])?'wait':'skill',skill:'guard',target:actor});
 const enemy=b.preemptive?.side==='enemies'?[...b.enemies].filter(e=>battleAlive(s,e)).sort((a,c)=>enemyStats(engine,c).agi-enemyStats(engine,a).agi)[0]:b.enemies.find(e=>unitKey(e)===b.turnQueue?.[b.turnIndex]);
 if(!enemy)return false;
 if(intent.skill && (enemy.armoryForm || enemy.drumStacks || intent.skill.startsWith('forge_')) && !availableEnemySkills(engine,enemy).includes(intent.skill))return false;
 let selected;if(intent.skill){selected=gridEnemyChoices(engine,enemy,intent.skill).find(p=>p.id===intent.target);if(!selected)return false;}
 const act=()=>{if(!selected)enemyAction(engine,enemy);else consumeEnemyActionBuffs(engine,enemy,()=>{clearGuard(b,enemy,true);if(!consumeStun(engine,enemy)&&!actionOverridden(engine,enemy))performSkill(engine,enemy,selected);});};
 if(b.preemptive){act();if(--b.preemptive.remaining===0)delete b.preemptive;}
 else{b.turnIndex++;act();}
 if(s.battle!==b)return true;
 if(s.members.every(id=>!battleAlive(engine.state,s.actors[id])))endBattle(engine,'lose');else if(b.enemies.every(e=>!battleAlive(s,e)))endBattle(engine,'win');else advanceBattleTurns(engine);return true;
}
