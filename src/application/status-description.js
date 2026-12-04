import {elementLabels,statLabels} from './skill-effects.js';

export const durationText=d=>d?Object.entries(d).map(([k,n])=>`${k==='steps'?'歩数':'ターン'}${n}`).join(' または '):'解除まで';
export const modifierKind=def=>def.blocksMovement||def.classicAccuracyPenalty>0||Object.values(def.stats??{}).some(n=>n<1)||Object.values(def.resist??{}).some(n=>n>1)?'debuff':'buff';
const percent=n=>`${Math.round(n*1000)/10}%`;
const statusLevelEffect=(def,level)=>({...def,...(def.levels?.[level]??{})});
export const statusLevelText=(id,def,level)=>{
  const effect=statusLevelEffect(def,level),parts=[];
  if(effect.stepDamage)parts.push(`成功歩ごとHP−${effect.stepDamage}`);
  if(effect.turnDamage)parts.push(`戦闘ターン終了時HP−${effect.turnDamage}`);
  if(effect.stepHpRate)parts.push(`成功歩ごと最大HPの${percent(effect.stepHpRate)}減少`);
  if(effect.turnHpRate)parts.push(`戦闘ターン終了時最大HPの${percent(effect.turnHpRate)}減少`);
  if(effect.stepMpDamage)parts.push(`成功歩ごとMP−${effect.stepMpDamage}`);
  if(effect.turnMpDamage)parts.push(`戦闘ターン終了時MP−${effect.turnMpDamage}`);
  if(effect.stepMpRate)parts.push(`成功歩ごと最大MPの${percent(effect.stepMpRate)}減少`);
  if(effect.turnMpRate)parts.push(`戦闘ターン終了時最大MPの${percent(effect.turnMpRate)}減少`);
  for(const [key,n] of Object.entries(effect.stats??{}))parts.push(`${statLabels[key]??key}×${n}`);
  if(effect.actionFailureChance!==undefined)parts.push(`行動時${percent(effect.actionFailureChance)}で行動不能（行動枠のみ消費）`);
  if(effect.accuracyRate!==undefined)parts.push(`攻撃・攻撃的な効果の命中率×${effect.accuracyRate}`);
  if(effect.confusionChance!==undefined)parts.push(`行動時${percent(effect.confusionChance)}で使用可能な行動・対象をランダム選択`);
  if(effect.medicineTrigger)parts.push((effect.medicineTrigger.on==='expiry'?'持続終了時':'次の魔法使用時')+'に一度だけMP−'+effect.medicineTrigger.mpLoss);
  if(effect.actionDisabled)parts.push('戦闘中は行動不能（行動枠のみ消費）');
  if(effect.damageWakeChance!==undefined)parts.push(`攻撃によるHPダメージで${percent(effect.damageWakeChance)}の確率で解除`);
  if(effect.evadesAttacks)parts.push('使用者が攻撃を回避し、'+elementLabels[effect.dispelMagicElement]+'系魔法で命中判定前に解除');
  if(effect.refreshOnReapply)parts.push('再付与で持続をリセット（最大段階でも更新）');
  if(effect.sureHit)parts.push('命中判定のある攻撃・効果が必中（くらやみより優先）');
  if(effect.forcedAttack)parts.push('操作不能となり、生存する敵へ通常攻撃');
  if(effect.misfireChance!==undefined)parts.push(`魔法・スキル使用時${percent(effect.misfireChance)}で対象を変更（通常攻撃・防御・アイテムは対象外、追加消費・反動なし）`);
  if(effect.criticalChance!==undefined)parts.push(`クリティカル率+${Math.round(effect.criticalChance*1000)/10}ポイント`);
  if(effect.criticalTakenChance!==undefined)parts.push(`被クリティカル率+${Math.round(effect.criticalTakenChance*1000)/10}ポイント`);
  if(effect.guaranteedCritical)parts.push('自分の命中したHP攻撃が確定クリティカル');
  if(effect.guaranteedCriticalTaken)parts.push('自分に命中したHP攻撃が確定クリティカル');
  if (['oiled','water_ward','water_infusion','aegis_ward'].includes(id)) parts.push(def.description);
  if(effect.fireDamageTaken!==undefined)parts.push(`受ける火属性ダメージ×${effect.fireDamageTaken}`);
  if(effect.battleOnly)parts.push(`持続${durationText(effect.duration)}`,'戦闘終了時に解除');
  for(const kind of effect.blockedActions??[])parts.push(`${{magic:'魔法',skills:'スキル',items:'アイテム'}[kind]}使用不可`);
  if(effect.recovery)parts.push(`ラウンド終了時に回復抽選（初回${percent(effect.recovery.initialChance)}、以後毎ラウンド${Math.round(effect.recovery.increment*1000)/10}ポイント上昇、上限100%）`,'戦闘終了後も状態と回復経過を持ち越す');
  if(id==='wet'){
    parts.push(`雷・氷の被ダメージ×${effect.wetDamageScale??1}`);
    parts.push(`雷・氷魔法使用時、自身の最大HPの${percent(effect.wetBacklashRate??0)}を失う`);
    if(effect.wetSuppressElements?.length)parts.push('雷・氷魔法は使用できるが発動しない');
    parts.push('水のない場所で炎を使うと乾く');
  }
  if(def.physicalPower!==undefined)parts.push(`次の行動の物理威力×${def.physicalPower}`);
  if(def.physicalTaken!==undefined)parts.push(`次の物理被害1回×${def.physicalTaken}`);
  return parts.join(' / ')||'個別効果なし';
};
