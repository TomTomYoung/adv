import {evaluate} from '../core/expression.js';
import {frontlineProfile} from '../core/frontline-targeting.js';
import {guardDamageRate} from '../core/battle-turns.js';
import {statusEffectAtLevel} from '../core/status-effects.js';
import {damageComponents} from '../core/damage-components.js';
import {amountList, percent, targets, weapons} from './ruleset-values.js';
import {buffEffectText, damageElementText, damageExampleAmount, elementLabels, statLabels} from './skill-effects.js';

const exampleStat = 20;
const exampleDefense = 10;
export const classSkillExampleNote = '技能Lv1での性能です。ダメージ・回復量の目安は使用者の力・速さ・知力を各' +
  exampleStat + '、相手の防御を' + exampleDefense + 'とし、防御は物理成分だけに適用します。耐性・会心・クラス特性などの補正は含みません。';

function amountExample(data, effect, series) {
  const power = series?.basis === 'power' ? series.start : 1;
  const stats = {str:exampleStat * power, int:exampleStat * power, agi:exampleStat};
  const context = {source:{stats}, target:{stats:{vit:exampleDefense}}};
  if (effect.type === 'damage') return damageExampleAmount(data,effect,context,
    {amountFactor:power,finalFactor:series?.basis==='final'?series.start:1});
  const raw = effect.formula ? evaluate(data.formulas[effect.formula], context) : effect.amount * power;
  if (effect.type === 'heal') return Math.floor(raw * (effect.scale ?? 1));
  return Math.floor(raw);
}

function recipient(skill, grant, profile) {
  const cap = Math.min(grant.maxTargets, skill.maxTargets ?? Infinity);
  if (skill.selection === 'lowest_hp_ratio') return '残りHP割合が低い味方' + cap + '人まで';
  const area = profile.area.shape;
  const shapes = {row:['横一列',5], column:['縦一列',3], cross4:['指定地点と上下左右',5], around8:['指定地点と周囲8マス',9]};
  if (skill.target === 'all_enemies' && shapes[area]) {
    const [name, slots] = shapes[area];
    return 'クラシックは敵最大' + cap + '体、フロントラインは' + name + 'の敵最大' +
      Math.min(slots, cap, profile.maxAffected ?? Infinity) + '体';
  }
  if (skill.effects.some(e => e.type === 'cover')) return '味方1人（フロントラインは隣接）';
  if (skill.requiresAnalyzed) return '解析済みの' + targets[skill.target];
  return targets[skill.target];
}

function statChanges(stats) {
  return Object.entries(stats ?? {}).map(([key, rate]) =>
    statLabels[key] + (rate >= 1 ? '＋' : '−') + percent(Math.abs(rate - 1)));
}

function buffPreview(data, id) {
  const buff = data.buffs[id];
  if (buff.consume || buff.blocksMovement || buff.classicAccuracyPenalty) return buffEffectText(data, id);
  const changes = statChanges(buff.stats);
  for (const [element, rate] of Object.entries(buff.resist ?? {})) {
    changes.push(elementLabels[element] + '被ダメージ' + (rate >= 1 ? '＋' : '−') + percent(Math.abs(rate - 1)));
  }
  return changes.length ? changes.join('・') + '（' + buff.turns + '巡）' : buffEffectText(data, id);
}

function statusPreview(data, e, hostile) {
  const level = e.level ?? 1, state = statusEffectAtLevel(data, e.status, level);
  const duration = e.duration ?? state.duration;
  const notes = statChanges(state.stats);
  if (state.criticalChance) notes.push('会心率＋' + Number((100 * state.criticalChance).toFixed(2)) + 'ポイント');
  if (state.wetDamageScale) notes.push('雷・氷の被ダメージ×' + state.wetDamageScale);
  if (state.fireDamageTaken) notes.push('炎の被ダメージ×' + state.fireDamageTaken);
  if (state.confusionChance) notes.push('混乱行動' + percent(state.confusionChance));
  if (state.turnDamage) notes.push('巡末HP−' + state.turnDamage);
  if (state.turnHpRate) notes.push('巡末に最大HPの' + percent(state.turnHpRate) + '減少');
  if (state.accuracyRate !== undefined) notes.push('命中率×' + state.accuracyRate);
  if (state.actionFailureChance) notes.push('手番を失う確率' + percent(state.actionFailureChance));
  if (state.evadesAttacks) notes.push('攻撃を回避・' + elementLabels[state.dispelMagicElement] + '魔法で解除');
  if (duration) notes.push([duration.turns && duration.turns + '巡', duration.steps && duration.steps + '歩'].filter(Boolean).join('または'));
  else if (state.recovery) notes.push('巡末に自然回復判定');
  else notes.push(state.battleOnly ? '戦闘終了まで' : '解除まで');
  return (hostile ? '命中時' : '') + percent(e.chance ?? 1) + 'で' + state.name + (level > 1 ? 'Lv' + level : '') +
    '（' + notes.join('、') + '）';
}

function effectPreview(data, skill, e, series, hostile) {
  if (['damage', 'heal', 'restore_mp', 'drain_mp'].includes(e.type)) {
    const classic = amountExample(data, e), front = amountExample(data, e, series);
    const n = classic === front ? classic : '（クラシック' + classic + '／フロントライン' + front + '）';
    switch (e.type) {
      case 'damage': return damageElementText(e) + (damageComponents(e).length>1?'・':'') + n + 'ダメージ' + (skill.hitCount > 1 ? ' × ' + skill.hitCount + '回' : '');
      case 'heal': return 'HP' + n + '回復';
      case 'restore_mp': return 'MP' + n + '回復';
      case 'drain_mp': return 'MPを' + n + '減らす';
    }
  }
  switch (e.type) {
    case 'status': return statusPreview(data, e, hostile);
    case 'buff': return buffPreview(data, e.buff);
    case 'stun': return (e.breakGuard ? '防御中の相手に' : '') + percent(e.chance ?? 1) +
      'で' + (e.breakGuard ? '防御を崩し、' : '') + 'スタン' + (e.count ?? 1) + '手';
    case 'guard': return '防御1巡、被ダメージを' + percent(guardDamageRate(data, e.level ?? 1)) + 'にする';
    case 'cover': return '単体攻撃を1回肩代わり';
    case 'cleanse': return e.statuses ? e.statuses.map(id => data.statuses[id].name).join('・') + 'のうち1種類を解除' :
      (e.status ? data.statuses[e.status].name : 'すべての状態異常') + 'を解除';
    case 'analyze': return '能力・属性耐性を解析';
    default: return '';
  }
}

function fieldPreview(spec) {
  switch (spec.api) {
    case 'trap.detect': return '周囲' + (spec.radius * 2 + 1) + '×' + (spec.radius * 2 + 1) + 'マスにある隠蔽度' + spec.hidden + '以下の罠を発見。';
    case 'trap.disarm': return '発見済みの難度' + spec.difficulty + '以下の罠を解除。' +
      (spec.recover ? '回収可能な罠は部品の回収判定あり。' : spec.levels?.[2]?.recover ? '技能Lv2から部品の回収判定あり。' : '');
    case 'party.ambush': return spec.duration + '歩以内の次の戦闘で、味方が' + spec.actions + '回先制。';
    case 'party.recon': return '斥候が半径' + spec.radius + 'マス内の未探索域を最大' + spec.cells + 'マスと罠を調べ、' + spec.returnSteps + '歩で復帰。';
    default: return spec.description.replace(/^MP\d+[。と]/, '');
  }
}

export function classSkillPreview(data, grant) {
  const field = grant.api !== 'battle.skill';
  const base = (field ? data.fieldAbilities : data.skills)[grant.skill];
  const skill = {...base, ...base.levels?.[1]};
  if (field) return fieldPreview(skill);
  if (skill.effects.some(e => ['disarm_trap','lay_to_rest','repel'].includes(e.type))) return skill.description;
  const profile = frontlineProfile(data, {}, skill, grant.skill);
  const hostile = ['enemy', 'all_enemies'].includes(skill.target);
  const main = skill.effects.map(e => effectPreview(data, skill, e, profile.damageSeries, hostile)).filter(Boolean);
  if (!main.length) return skill.description;
  const parts = [recipient(skill, grant, profile) + ' ／ ' + main.join('。')];
  if (skill.selfEffects?.length) {
    parts.push('使用後、自分に' + skill.selfEffects.map(e => effectPreview(data, skill, e, undefined, false)).join('、'));
  }
  if (skill.requiresAnalyzed && skill.target === 'all_enemies') parts.push('解析済みの敵が対象');
  if (skill.hp) parts.push('HP' + skill.hp + '消費');
  if (skill.materials) parts.push(amountList(data.items, skill.materials) + '消費');
  if (skill.equippedItem) parts.push(data.items[skill.equippedItem].name + '装備時');
  else if (skill.weaponTypes?.length) parts.push(skill.weaponTypes.map(type => weapons[type]).join('・') + '装備時');
  if (grant.skill === 'gust_spell') parts.push('煙幕を攻撃前に解除');
  return parts.join('。') + '。';
}
