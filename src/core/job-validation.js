import {medicineChoices} from './medicines.js';
import {TRAP_KINDS} from './trap-skills.js';
import {frontlineTargetingErrors} from './frontline-targeting.js';
import {targetingErrors} from './battle-targeting.js';
import {skillLevelDefinitionErrors,maxSkillLevel,effectiveSkill,skillLevel} from './skill-levels.js';
import {scoutDefinitionErrors} from './scouting.js';
import {preemptiveValid} from './battle-turns.js';
import {DAMAGE_ELEMENTS} from './damage-components.js';
import {damageDefinitionErrors,resistanceDefinitionErrors} from './damage-validation.js';
function* levelVariants(spec){yield spec;if(!isRecord(spec))return;let current={...spec};for(let n=2;n<=Math.min(20,maxSkillLevel(spec));n++){current={...current,...spec.levels?.[n]};yield current;}}
import {isRecord} from './expression.js';
import {STAT_KEYS,FIELD_APIS,SKILL_EFFECTS,grantsFor,canEquip,grantAvailable} from './jobs.js';
import {skillLearningDefinitionErrors} from './skill-learning.js';
import {skillCommandErrors} from './skill-commands.js';
import {classBattleThresholds} from './skill-progression.js';
export const ELEMENTS=DAMAGE_ELEMENTS;
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const own=(object,key)=>typeof key==='string'&&Object.hasOwn(object??{},key);
const list=(value)=>Array.isArray(value)&&new Set(value).size===value.length;
const finite=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const forbidden=new Set(['__proto__','prototype','constructor']);
const passiveRules={physicalPower:[.1,3],magicPower:[.1,3],damageTaken:[.1,3],healingPower:[.1,3],itemHealing:[.1,3],revealRadius:[1,8],trapDamage:[0,1],encounterRate:[.1,1],escapeBonus:[0,.5],lightSaveEvery:[2,100],shopDiscount:[0,.5],retreatCost:[0,1]};
export function classProgressionDefinitionErrors(data){
  const progression=data.jobProfile?.classProgression;if(progression===undefined)return [];
  if(!isRecord(progression)||Object.keys(progression).some(k=>k!=='battleThresholds'))return ['classProgression: クラス成長の定義不正'];
  const thresholds=progression.battleThresholds;
  if(!Array.isArray(thresholds)||!thresholds.length||thresholds[0]!==0||thresholds.some((n,i)=>!integer(n,0,1e9)||i>0&&n<=thresholds[i-1]))return ['classProgression.battleThresholds: 先頭0の厳密昇順の戦闘回数が必要です'];
  return [];
}
// Shared by runtime content validation and the authoring editor. New metadata
// must be validated against the same references and fixed spark-only rules.
export function skillAcquisitionDefinitionErrors(data){
  const errors=classProgressionDefinitionErrors(data);if(errors.length)return errors;
  errors.push(...skillCommandErrors(data));
  const jobs=Object.values(data.jobs??{}),validJobs=jobs.every(j=>isRecord(j)&&Array.isArray(j.grants)&&j.grants.every(isRecord));
  if(validJobs&&isRecord(data.skills)&&Object.values(data.skills).every(isRecord)){
    if(!Array.isArray(data.jobProfile?.equipmentTypes?.weapon))errors.push('equipmentTypes.weapon: 武器種一覧が必要です');
    else errors.push(...skillLearningDefinitionErrors(data));
  }
  for(const [id,skill] of Object.entries(data.fieldAbilities??{}))for(const [field,definitions] of [['allowedJobs',data.jobs],['allowedActors',data.actors]]){
    const values=skill?.[field];if(values!==undefined&&(!list(values)||!values.length||values.some(key=>!own(definitions,key))))errors.push(`${id}: 使用資格の参照不正`);
  }
  const maximum=classBattleThresholds(data).length;
  for(const [id,job] of Object.entries(data.jobs??{}))for(const grant of Array.isArray(job?.grants)?job.grants:[]){
    if(!isRecord(grant))continue;
    if(grant.classLevel!==undefined&&!integer(grant.classLevel,1,maximum))errors.push(`jobs.${id}: 必要クラスLvが戦闘閾値の範囲外です`);
    if(grant.legacyActorLevel!==undefined&&(grant.classLevel===undefined||!integer(grant.legacyActorLevel,1,data.system?.maxLevel??100)))errors.push(`jobs.${id}: 旧人物Lvの記録には有効なクラスLvと人物Lvが必要です`);
    if(Object.keys(grant).some(k=>!['skill','level','classLevel','legacyActorLevel','commandGroup','api','target','maxTargets','lifetime'].includes(k)))errors.push(`jobs.${id}: 未知の技能許可項目`);
  }
  return errors;
}
export function skillDefinitionErrors(data,skill){
  const errors=[],fail=m=>errors.push(m);
  if(!isRecord(skill))return ['技能定義がありません'];
  errors.push(...targetingErrors(skill.targeting),...frontlineTargetingErrors(skill.frontlineTargeting));
  if(!integer(skill.mp,0,999)||!integer(skill.hp??0,0,999))fail('技能消費不正');
  if(!['enemy','ally','self','all_enemies','all_allies'].includes(skill.target))fail('技能対象不正');
  if(!Array.isArray(skill.effects)||skill.effects.length>16)fail('技能効果列不正');
  if(skill.selfEffects!==undefined&&(!Array.isArray(skill.selfEffects)||skill.selfEffects.length>16))fail('自己効果列不正');
  const effects=[...(Array.isArray(skill.effects)?skill.effects:[]),...(Array.isArray(skill.selfEffects)?skill.selfEffects:[])];
  for(const effect of effects){
    if(!isRecord(effect)||!SKILL_EFFECTS.has(effect.type)){fail('未知の技能効果');continue;}
    if(effect.formula!==undefined&&!own(data.formulas,effect.formula))fail('技能式参照不正');
    if(effect.amount!==undefined&&!finite(effect.amount,0,1e6))fail('効果量不正');
    if(effect.scale!==undefined&&!finite(effect.scale,0,3))fail('効果倍率不正');
    if(effect.chance!==undefined&&!finite(effect.chance,0,1))fail('確率不正');
    if(effect.element!==undefined&&!ELEMENTS.includes(effect.element))fail('属性不正');
    errors.push(...damageDefinitionErrors(effect));
    if(effect.itemHealing!==undefined&&typeof effect.itemHealing!=='boolean')fail('道具回復指定不正');
    if(effect.type==='buff'&&!own(data.buffs,effect.buff))fail('バフ参照不正');
    if(effect.type==='status'&&!own(data.statuses,effect.status))fail('状態異常参照不正');
    if(effect.statuses!==undefined&&(effect.type!=='cleanse'||effect.status!==undefined||!list(effect.statuses)||!effect.statuses.length||effect.statuses.some(id=>!own(data.statuses,id)||data.statuses[id].beneficial)))fail('単一解除の状態異常候補不正');
    if(['status','guard'].includes(effect.type)&&effect.level!==undefined&&!integer(effect.level,1,3))fail('状態異常Lv不正');
    if(['damage','heal','drain_mp','restore_mp'].includes(effect.type)&&effect.formula===undefined&&effect.amount===undefined)fail('効果量未定義');
    if(effect.breakGuard!==undefined&&typeof effect.breakGuard!=='boolean')fail('防御解除条件不正');
    if(effect.type==='stun'&&(!integer(effect.count??1,1,20)||effect.stack!==undefined&&!['refresh','add'].includes(effect.stack)))fail('スタン回数・重複指定不正');
    if(effect.type==='frontline_knockback'&&(!integer(effect.distance,1,3)||!integer(effect.collisionDamage,0,1000000)))fail('ノックバック距離・衝突ダメージ不正');
    if(effect.type==='set_trap' && (!TRAP_KINDS.includes(effect.trap) || (effect.trap==='bell' ? !['fire','ice','lightning','water'].includes(effect.element) : effect.element!==undefined)))fail('戦闘罠の種類・属性不正');
    if(effect.type==='medicine'){
      const [primary,marker]=skill.effects??[];
      const hasPrimary=effect.healRate!==undefined
        ? primary===effect && skill.effects.length===1 && finite(effect.healRate,.01,1)
        : marker===effect && skill.effects.length===2 && (['restore_mp','buff','cleanse'].includes(primary.type) || primary.type==='status' && data.statuses[primary.status]?.beneficial);
      const side=data.statuses[effect.status];
      const hasSide=effect.permanentVitLoss===1 ? effect.status===undefined : effect.permanentVitLoss===undefined && side?.battleOnly && !side.beneficial;
      if(skill.target!=='ally' || !hasPrimary || !hasSide)fail('薬の主効果・副作用不正');
    }
    const common=['type',...(effect.type==='medicine'?['healRate','permanentVitLoss']:[]),...(effect.type==='set_trap'?['trap']:[]),...(effect.type==='damage'?['components','powerType']:[]),'formula','amount','scale','chance','element','itemHealing','buff','status','level',...(effect.type==='cleanse'?['statuses']:[]),...(effect.type==='stun'?['count','stack','breakGuard']:[]),...(effect.type==='frontline_knockback'?['distance','collisionDamage']:[])];
    if(Object.keys(effect).some(key=>!common.includes(key)))fail('未知の効果項目');
  }
  if(skill.effects?.some(e=>e.type==='repel')&&(skill.target!=='self'||skill.effects.length!==1||skill.selfEffects?.length||typeof skill.fireEffect!=='string'))fail('撃退技能の対象・効果が不正です');
  if(skill.fieldUse!==undefined&&(typeof skill.fieldUse!=='boolean'||skill.fieldUse&&(!['self','ally','all_allies'].includes(skill.target)||!skill.effects?.length||skill.effects.some(e=>!['heal','cleanse','restore_mp'].includes(e.type))||skill.selfEffects?.length)))fail('戦闘外使用の効果・対象不正');
  if(skill.maxTargets!==undefined&&!integer(skill.maxTargets,1,8))fail('対象数不正');
  if(skill.selection!==undefined && skill.selection!=='lowest_hp_ratio' && !(skill.selection==='random_distinct' && skill.target==='all_enemies' && integer(skill.maxTargets,1,8)))fail('対象選択不正');
  if(skill.hitCount!==undefined && !(integer(skill.hitCount,1,8) && skill.target==='enemy'))fail('攻撃回数不正');
  if(skill.projectile!==undefined && typeof skill.projectile!=='boolean')fail('投射指定不正');
  if(skill.requiresAnalyzed!==undefined&&typeof skill.requiresAnalyzed!=='boolean')fail('解析条件不正');
  if(skill.weaponTypes!==undefined&&(!list(skill.weaponTypes)||!skill.weaponTypes.length||skill.weaponTypes.some(t=>!data.jobProfile?.equipmentTypes?.weapon?.includes(t))))fail('必要武器不正');
  if(skill.equippedItem!==undefined&&!data.items[skill.equippedItem]?.slot)fail('必要媒体不正');
  if(skill.materials!==undefined&&(!isRecord(skill.materials)||Object.entries(skill.materials).some(([id,n])=>!own(data.items,id)||!integer(n,1,data.system.maxStack))))fail('材料不正');
  if(skill.effects?.some(e=>e.type==='cover')&&skill.target!=='ally')fail('かばう対象不正');
  if(skill.effects?.some(e=>e.type==='analyze')&&skill.target!=='enemy')fail('解析対象不正');
  if(skill.requiresAnalyzed&&!['enemy','all_enemies'].includes(skill.target))fail('解析対象条件不正');
  if(skill.selfEffects?.some(e=>['cover','analyze'].includes(e.type)))fail('自己効果対象不正');
  return errors;
}
export function validateJobs(data){
  const errors=[],fail=(p,m)=>errors.push(`${p}: ${m}`),ref=(objects,id,p)=>{if(!own(objects,id))fail(p,`参照不正: ${id}`);};
  if(!data.jobs)return errors;
  for(const group of ['actors','enemies','items'])for(const [id,definition] of Object.entries(data[group]??{})){
    for(const message of resistanceDefinitionErrors(definition.resist))fail(`${group}.${id}.resist`,message);
  }
  const profile=data.jobProfile;
  if(profile?.skillActions!==undefined&&(!list(profile.skillActions)||profile.skillActions.some(id=>typeof id!=='string'||!/^[a-z][a-z0-9_]{0,63}$/.test(id))))fail('skillActions','成長行動ID不正');
  for(const id of Object.keys(data.skills))if(own(data.fieldAbilities,id))fail(id,'戦闘・探索技能のID重複');
  for(const spec of [...Object.values(data.enemies),...Object.values(data.encounters)])if(spec.preemptive!==undefined&&!preemptiveValid(spec.preemptive))fail(spec.id??'encounter','先制定義不正');
  if(!isRecord(profile)||!isRecord(profile.equipmentTypes)||!list(profile.commonSkills))return ['職業プロファイル不正'];
  const classErrors=classProgressionDefinitionErrors(data);if(classErrors.length)return [...errors,...classErrors];
  errors.push(...skillAcquisitionDefinitionErrors(data));
  if (profile.personalSkills !== undefined) {
    if (!isRecord(profile.personalSkills)) fail('personalSkills','隊員別技能の定義が不正です');
    else for (const [actor, skills] of Object.entries(profile.personalSkills)) {
      ref(data.actors,actor,'personalSkills');
      if (!isRecord(skills)) { fail(actor,'個人技能の習得表が不正です'); continue; }
      for (const [skill, level] of Object.entries(skills)) {
        if (!own(data.skills,skill) && !own(data.fieldAbilities,skill)) fail(actor,'個人技能の参照不正: '+skill);
        if (!integer(level,1,data.system.maxLevel)) fail(skill,'個人技能の習得レベルが不正です');
      }
    }
  }
  for(const id of profile.commonSkills){ref(data.skills,id,'commonSkills');if(!['attack','guard'].includes(id))fail('commonSkills','共通技能は攻撃・防御です');}
  if(!profile.commonSkills.includes('attack')||!profile.commonSkills.includes('guard'))fail('commonSkills','攻撃・防御が必要です');
  for(const slot of ['weapon','armor','charm'])if(!list(profile.equipmentTypes[slot])||!profile.equipmentTypes[slot].length)fail('equipmentTypes',`${slot}不正`);
  const stats=(values,p,lo,hi,required=false)=>{if(!isRecord(values)){fail(p,'能力辞書不正');return;}if(required&&STAT_KEYS.some(key=>!Object.hasOwn(values,key)))fail(p,'能力が不足しています');for(const [key,n] of Object.entries(values))if(!STAT_KEYS.includes(key)||!finite(n,lo,hi))fail(p,'未知または範囲外の能力');};
  stats(profile.legacyGrowth,'legacyGrowth',0,100,true);
  for(const [id,job] of Object.entries(data.jobs)){
    const p=`jobs.${id}`;
    if(forbidden.has(id)||!isRecord(job)||job.id!==id||typeof job.name!=='string'||!job.name){fail(p,'職業構造不正');continue;}
    stats(job.growth,`${p}.growth`,0,100,true);stats(job.stats,`${p}.stats`,-100,100);
    if(!isRecord(job.equipment)||Object.keys(job.equipment).some(slot=>!['weapon','armor','charm'].includes(slot)))fail(p,'装備枠不正');
    for(const slot of ['weapon','armor','charm'])if(!list(job.equipment?.[slot])||job.equipment[slot].some(t=>!profile.equipmentTypes[slot]?.includes(t)))fail(p,'装備種類不正');
    if(!isRecord(job.passives))fail(p,'常時効果不正');
    for(const [key,value] of Object.entries(job.passives??{})){
      if(key==='elementPower'){if(!isRecord(value)||Object.entries(value).some(([el,n])=>!ELEMENTS.includes(el)||!finite(n,.1,3)))fail(p,'属性倍率不正');}
      else if(!passiveRules[key]||!finite(value,...passiveRules[key])||(['revealRadius','lightSaveEvery'].includes(key)&&!Number.isInteger(value)))fail(p,`未知または範囲外の常時効果: ${key}`);
    }
    if(!Array.isArray(job.grants)||!job.grants.length){fail(p,'技能許可が必要です');continue;}
    const seen=new Set();
    for(const grant of job.grants){
      if(!isRecord(grant)){fail(p,'技能許可不正');continue;}
      const key=`${grant.api}/${grant.skill}`;if(seen.has(key))fail(p,'技能許可重複');seen.add(key);
      const skill=grant.api==='battle.skill'?data.skills?.[grant.skill]:data.fieldAbilities?.[grant.skill];
      if(!skill||!(grant.api==='battle.skill'||FIELD_APIS.has(grant.api))||grant.api!=='battle.skill'&&skill.api!==grant.api||grant.target!==skill.target||!integer(grant.level,1,data.system.maxLevel)||grant.lifetime!=='equipped'||!integer(grant.maxTargets,1,8))fail(p,'技能のAPI・対象・期限・段階不正');
      if(['enemy','ally','self','location'].includes(grant.target)&&grant.maxTargets!==1)fail(p,'単体技能の対象上限不正');
      if(skill?.weaponTypes&&!skill.weaponTypes.some(type=>job.equipment?.weapon?.includes(type)))fail(p,'技能に必要な武器を装備できません');
    }
  }
  for(const [id,actor] of Object.entries(data.actors)){
    ref(data.jobs,actor.initialJob,`actors.${id}`);
    const items=actor.initialEquipment??[];
    if(!Array.isArray(items)){fail(`actors.${id}.initialEquipment`,'初期装備は配列で指定してください');continue;}
    const slots=new Set();
    for(const item of items){
      const slot=data.items[item]?.slot;
      if(!canEquip(data,{},id,item,actor.initialJob)||slots.has(slot))fail(`actors.${id}.initialEquipment`,`初期職で装備できない品物または部位の重複 ${item}`);
      slots.add(slot);
    }
  }
  for(const [id,item] of Object.entries(data.items))if(item.slot&&!profile.equipmentTypes[item.slot]?.includes(item.equipmentType))fail(`items.${id}`,'装備種類不正');
  for(const [id,buff] of Object.entries(data.buffs??{})){
    if(!isRecord(buff)||buff.id!==id||!integer(buff.turns,1,10)||typeof buff.name!=='string'){fail(`buffs.${id}`,'バフ構造不正');continue;}
    if(!isRecord(buff.stats)||Object.entries(buff.stats).some(([key,n])=>!['str','vit','agi','int'].includes(key)||!finite(n,.1,3)))fail(id,'バフ能力不正');
    if(!isRecord(buff.resist)||Object.entries(buff.resist).some(([key,n])=>!ELEMENTS.includes(key)||!finite(n,0,1)))fail(id,'バフ耐性不正');
    if(buff.physicalPower!==undefined&&(!finite(buff.physicalPower,1,3)||buff.consume!=='next_action')||buff.physicalTaken!==undefined&&(!finite(buff.physicalTaken,0,1)||buff.consume!=='physical_hit')||buff.consume!==undefined&&!['next_action','physical_hit'].includes(buff.consume))fail(id,'一回補正の倍率・消費条件不正');
    if(buff.blocksMovement!==undefined&&typeof buff.blocksMovement!=='boolean'||buff.classicAccuracyPenalty!==undefined&&!finite(buff.classicAccuracyPenalty,0,1))fail(id,'移動・命中補正不正');
    if(Object.keys(buff).some(key=>!['id','name','turns','stats','resist','physicalPower','physicalTaken','consume','blocksMovement','classicAccuracyPenalty'].includes(key)))fail(id,'未知のバフ項目');
  }
  for(const [id,skill] of Object.entries(data.skills)){for(const m of skillLevelDefinitionErrors(data,id,skill))fail(id,m);for(const variant of levelVariants(skill))for(const message of skillDefinitionErrors(data,variant))fail(`skills.${id}`,message);}
  for(const [id,spec] of Object.entries(data.fieldAbilities??{})){for(const m of skillLevelDefinitionErrors(data,id,spec))fail(id,m);for(const a of levelVariants(spec)){
    for(const m of scoutDefinitionErrors(a))fail(id,m);
    if(!isRecord(a)||a.id!==id||!FIELD_APIS.has(a.api)||typeof a.name!=='string'||!integer(a.mp,0,999)||!integer(a.hp??0,0,999)||!list(a.modes)||!a.modes.length||a.modes.some(m=>!['town','dungeon'].includes(m))){fail(id,'探索特技構造不正');continue;}
    if(['party.oil_saving','camp.route','gear.wax'].includes(a.api)&&(a.target!=='location'||a.modes.includes('town')||a.output!==undefined||!Array.isArray(a.weaponTypes)||!a.weaponTypes.length||a.weaponTypes.some(w=>!profile.equipmentTypes.weapon.includes(w))))fail(id,'遠征教習の対象・武器が不正です');
    if(a.api==='fire.kindling'&&(a.target!=='location'||typeof a.effect!=='string'||a.modes.includes('town')))fail(id,'点火特技の対象が不正です');
    if(a.api==='wall.break'&&(a.target!=='location'||a.modes.includes('town')||a.output!==undefined))fail(id,'壁破壊特技の対象が不正です');
    if(a.api==='voxel.traverse'&&(a.target!=='location'||a.modes.includes('town')||a.output!==undefined))fail(id,'立体移動技能が不正です');
    if(a.api==='archive.unlock'&&(a.target!=='location'||a.modes.includes('town')||a.output!==undefined))fail(id,'書庫の開門技能が不正です');
    if(a.api==='party.heal'&&(a.target!=='self'||!integer(a.amount,1,999)||a.output!==undefined))fail(id,'探索祈祷が不正です');
    if(a.api==='map.reveal'&&(a.target!=='location'||!integer(a.radius,1,8)||a.modes.includes('town')||a.output!==undefined))fail(id,'測量範囲不正');
    if(a.api==='inventory.convert'&&(a.target!=='self'||!isRecord(a.materials)||!Object.keys(a.materials).length||!isRecord(a.output)||!Object.keys(a.output).length))fail(id,'変換入出力不正');
    for(const field of ['materials','output'])if(a[field]!==undefined&&(!isRecord(a[field])||Object.entries(a[field]).some(([item,n])=>!own(data.items,item)||!integer(n,1,data.system.maxStack))))fail(id,'材料・出力不正');
  }
  }
  for(const [id,enemy] of Object.entries(data.enemies))if(enemy.undead!==undefined&&typeof enemy.undead!=='boolean')fail(id,'不死者指定不正');
  for(const [id,enemy] of Object.entries(data.enemies))for(const rule of enemy.ai)if([...(data.skills[rule.skill]?.effects??[]),...(data.skills[rule.skill]?.selfEffects??[])].some(e=>['cover','analyze','repel'].includes(e.type)))fail(id,'職業専用効果は敵AIへ割り当てられません');
  return errors;
}
export function validateJobState(data,state){
  const errors=[],fail=m=>errors.push(m);if(!data.jobs)return errors;
  for(const [id,a] of Object.entries(state.actors)){
    if(!isRecord(a)||!own(data.jobs,a.job)||!isRecord(a.growthHistory)){fail('職業・成長履歴不正');continue;}
    let count=0;for(const [job,n] of Object.entries(a.growthHistory)){if(job!=='legacy'&&!own(data.jobs,job)||!integer(n,0,data.system.maxLevel-1))fail('職業成長履歴不正');count+=n;}
    if(count!==a.level-1)fail('職業成長回数がレベルと一致しません');
    for(const [slot,item] of Object.entries(a.equipment??{}))if(!data.jobs[a.job].equipment[slot]?.includes(data.items[item]?.equipmentType))fail('職業に適合しない装備です');
  }
  const b=state.battle;if(!b)return errors;
  if(!Array.isArray(b.buffs)||!Array.isArray(b.covers)||!Array.isArray(b.analyzed)||!Array.isArray(b.enemies)){fail('職業戦闘状態不正');return errors;}
  const enemyKeys=b.enemies.map(e=>`enemy:${e?.instance}`),actorKeys=state.members.map(id=>`actor:${id}`),targets=new Set([...enemyKeys,...actorKeys]);
  const source=(record)=>{
    const actor=state.actors[record.sourceActor],job=data.jobs[record.sourceJob],skill=effectiveSkill(data,state,record.sourceActor,record.sourceSkill);
    if(skill){const base=data.skills[record.sourceSkill],stages=[base,...Object.entries(base.levels??{}).filter(([n])=>Number(n)<=skillLevel(state,record.sourceActor,record.sourceSkill)).map(([,v])=>v)];skill.effects=stages.flatMap(v=>v.effects??[]);skill.selfEffects=stages.flatMap(v=>v.selfEffects??[]);}
    return actor&&state.members.includes(record.sourceActor)&&actor.job===record.sourceJob&&job&&grantsFor(data,state,record.sourceActor).some(g=>g.skill===record.sourceSkill&&g.api==='battle.skill'&&grantAvailable(data,state,record.sourceActor,g))&&skill;
  };
  const seen=new Set();
  for(const record of b.buffs){
    if(!isRecord(record)){fail('戦闘補正不正');continue;}
    const enemy=Object.hasOwn(record,'sourceEnemy')&&b.enemies.find(e=>e?.instance===record.sourceEnemy);
    const def=enemy && data.enemies[enemy.id];
    const enemySkill=def && (def.ai.some(r=>r.skill===record.sourceSkill) ||
      def.classSkill==='family_goblin_5_herbalist' && medicineChoices(data,def.level??def.levelBand).includes(record.sourceSkill)) && data.skills[record.sourceSkill];
    const definition=data.buffs[record.id],skill=Object.hasOwn(record,'sourceEnemy')?enemySkill:source(record),key=`${record.target}/${record.id}`;
    if(!definition||!skill||!targets.has(record.target)||!integer(record.remaining,1,definition?.turns??0)||seen.has(key)){fail('バフ期限・対象・付与元不正');continue;}seen.add(key);
    const origin=enemy?`enemy:${record.sourceEnemy}`:`actor:${record.sourceActor}`;
    // Battles saved before the forge and drum gained distinct actions can finish their old one-hit bonus.
    const legacyBlow=record.id==='exp_breath30' && enemy && def.classSkill===record.sourceSkill &&
      ['family_orc_10_smith','family_orc_5_drummer'].includes(record.sourceSkill);
    const main=legacyBlow||skill.effects.some(e=>e.type==='buff'&&e.buff===record.id),self=skill.selfEffects?.some(e=>e.type==='buff'&&e.buff===record.id)&&record.target===origin;
    const side=['enemy','all_enemies'].includes(skill.target)?(enemy?actorKeys:enemyKeys):skill.target==='self'?[origin]:(enemy?enemyKeys:actorKeys);
    if(!(self||main&&side.includes(record.target)))fail('バフ権限不正');
    const originFields=enemy?['sourceEnemy']:['sourceActor','sourceJob'];
    if(Object.keys(record).some(k=>!['id','target',...originFields,'sourceSkill','remaining'].includes(k)))fail('未知のバフ状態項目');
  }
  const coveredBy=new Set();
  for(const record of b.covers){
    if(!isRecord(record)){fail('かばう状態不正');continue;}
    const skill=source(record);
    if(!skill?.effects.some(e=>e.type==='cover')||!actorKeys.includes(record.target)||record.target===`actor:${record.sourceActor}`||record.remaining!==1||coveredBy.has(record.sourceActor))fail('かばう権限・対象不正');coveredBy.add(record.sourceActor);
    if(Object.keys(record).some(k=>!['target','sourceActor','sourceJob','sourceSkill','remaining'].includes(k)))fail('未知のかばう状態項目');
  }
  if(new Set(b.analyzed).size!==b.analyzed.length||b.analyzed.some(id=>!enemyKeys.includes(`enemy:${id}`)))fail('解析対象不正');
  return errors;
}
