import {medicineChoices} from '../core/medicines.js';
import {evaluate} from '../core/expression.js';
import {guardDamageRate} from '../core/battle-turns.js';
import {statusEffectAtLevel} from '../core/status-effects.js';
import {damageComponents,damageRawComponents,roundDamage} from '../core/damage-components.js';

export const statLabels={hp:'HP',mp:'MP',str:'力',vit:'防御',agi:'速さ',int:'知力'};
export const elementLabels={physical:'物理',magic:'魔力',fire:'炎',ice:'氷',lightning:'雷',water:'水',light:'光',earth:'地',wind:'風',dark:'闇'};
export function damageElementText(effect,showWeights=false){
  const components=damageComponents(effect);
  return components.map(({element,weight})=>(elementLabels[element]??element)+
    (showWeights||components.length>1?Number((weight*100).toFixed(4))+'%':'')).join('＋');
}
export function damageExampleAmount(data,effect,context,{amountFactor=1,finalFactor=1}={}){
  const parts=damageRawComponents(effect,context,(id,value)=>evaluate(data.formulas[id],value),amountFactor);
  const total=parts.reduce((sum,part)=>sum+part.raw,0)*finalFactor;
  return roundDamage(total);
}
export function damageFormulaForElement(formula,element){
  if(element==='physical'||formula===null||typeof formula!=='object')return formula;
  if(formula.ref==='target.stats.vit')return 0;
  if(Array.isArray(formula))return formula.map(node=>damageFormulaForElement(node,element));
  return Object.fromEntries(Object.entries(formula).map(([key,node])=>[key,damageFormulaForElement(node,element)]));
}
export const buffEffectText=(data,id)=>{
  const b=data.buffs?.[id];if(!b)return `補正 ${id}`;
  const values=[];
  for(const [key,n] of Object.entries(b.stats??{}))values.push(`${statLabels[key]??key} ×${n}`);
  for(const [element,n] of Object.entries(b.resist??{}))values.push(`${elementLabels[element]??element}被ダメージ ×${n}`);
  if(b.physicalPower!==undefined)values.push(`次の行動の物理威力 ×${b.physicalPower}`);
  if(b.physicalTaken!==undefined)values.push(`次の物理被害1回 ×${b.physicalTaken}`);
  if(b.blocksMovement)values.push('本人の移動を封じる。隊列交代には参加');
  if(b.classicAccuracyPenalty)values.push(`Classic命中率−${b.classicAccuracyPenalty*100}ポイント`);
  values.push(b.consume==='next_action'?'次の本人の行動機会に消費':`持続 ${b.turns}ターン`);
  return values.join(' / ');
};

export const damageExampleNote = 'ダメージは図鑑の基礎能力で防御10の相手に命中したときの目安です。防御は物理成分だけに適用します。耐性・防御姿勢・クリティカルなどで変わります。';

function statusText(data, effect) {
  const level = effect.level ?? 1;
  const status = statusEffectAtLevel(data, effect.status, level);
  const details = [];
  const turns = effect.duration?.turns ?? status.duration?.turns;
  if (turns) details.push(turns + 'ターン');
  if (status.turnDamage) details.push('巡の終わりにHP−' + status.turnDamage);
  if (status.turnMpDamage) details.push('巡の終わりにMP−' + status.turnMpDamage);
  if (status.stepDamage) details.push('移動1歩でHP−' + status.stepDamage);
  if (status.stepMpDamage) details.push('移動1歩でMP−' + status.stepMpDamage);
  if (status.accuracyRate) details.push('命中率×' + status.accuracyRate);
  if (status.stackOnReapply) details.push('再付与で1段階上昇、最大Lv3');
  if (status.description) details.push(status.description.trim());
  const chance = Math.round((effect.chance ?? 1) * 100);
  return '命中時' + chance + '%で' + status.name + 'Lv' + level + 'を付与' +
    (details.length ? '（' + details.join('、') + '）' : '');
}

function effectText(data, enemy, effect, skill) {
  const amount = () => Math.floor(effect.formula
    ? evaluate(data.formulas[effect.formula], {source: enemy, target: {stats: {vit: 10}}})
    : effect.amount);
  switch (effect.type) {
    case 'medicine':
    case 'disarm_trap':
    case 'trigger_trap':
    case 'set_trap': return skill.description;
    case 'damage': return damageElementText(effect) + 'ダメージ（目安' +
      damageExampleAmount(data,effect,{source:enemy,target:{stats:{vit:10}}}) + '）';
    case 'heal': return 'HPを回復（基礎回復量' + amount() + '、最大HPまで）';
    case 'drain_mp': return '残りMPを最大' + amount() + '減らす';
    case 'status': return statusText(data, effect);
    case 'guard': return '次の自分の手番まで防御し、受けるダメージを' + guardDamageRate(data, effect.level) * 100 + '%にする';
    case 'buff': return data.buffs[effect.buff].name + 'を付与（' + buffEffectText(data, effect.buff) + '）';
    case 'stun': return '命中時' + (effect.chance ?? 1) * 100 + '%でスタンさせ、行動機会を' + (effect.count ?? 1) + '回失わせる';
    case 'frontline_knockback': return 'フロントラインで後方へ' + effect.distance + '列押す' + (effect.collisionDamage ? '。衝突時は追加' + effect.collisionDamage + 'ダメージ' : '');
    case 'cleanse': return '次の順に、かかっている状態を1つ解除（' + effect.statuses.map(id => data.statuses[id].name).join('・') + '）';
    default: throw Error('魔物図鑑で未対応の行動効果 ' + effect.type);
  }
}

// Scripted turns can choose a different skill after winding up or changing form.
const variations = {
  family_goblin_5_slinger: [['通常の飛礫', 'family_goblin_5_slinger'], ['石虫投げ', 'stone_beetle_throw']],
  family_skeleton_20_twoheads: [['火の頭', 'family_skeleton_20_twoheads'], ['氷の頭', 'skeleton_frost']],
  family_slime_20_twins: [['打撃', 'family_slime_20_twins'], ['後列の分体による回復', 'slime_cure']],
  family_slime_25_strata: [['HPが2/3超', 'family_slime_25_strata'], ['HPが1/3超〜2/3', 'slime_clay'], ['HPが1/3以下', 'slime_wave']],
  family_slime_25_pot: [['赤い薬', 'family_slime_25_pot'], ['緑の薬', 'slime_cure']],
  family_slime_25_abyss: [['剣で最前列を攻撃', 'slime_relicslash'], ['盾', 'guard'], ['杖で1体を攻撃', 'slime_relicspell'], ['遺物を全て失った後', 'slime_press']]
};

export function monsterActionEffects(data, enemy, skillId) {
  const skill = data.skills[skillId], lines = [];
  if (skillId === enemy.classSkill || ['moth_whistle','slime_burst','mine_drill_ready','soot_beetle_dust'].includes(skillId))
    lines.push(skill.description);
  if (skillId === 'recover_stance') lines.push('突進後の息継ぎで、この手番は休む。');
  for (const [when, id] of variations[skillId] ?? [['', skillId]]) {
    const variant = data.skills[id];
    const effects = variant.effects.map(effect => effectText(data, enemy, effect, variant));
    if (effects.length) lines.push((when ? when + '：' : '') + (variant.projectile ? '投射攻撃。' : '') + effects.join('。続いて') + '。');
    for (const effect of variant.selfEffects ?? []) lines.push('行動後、自身に' + effectText(data, enemy, effect, variant) + '。');
  }
  if(skillId==='family_orc_10_smith'){
    for(const [kind,id] of [['剣','forge_twin'],['盾・槌・棍杖','forge_crush'],['槍・短剣','forge_pierce'],['弓・投擲武器・扇','forge_volley']])
      lines.push(kind+'：'+data.skills[id].name+'。'+data.skills[id].description);
  }
  if(skillId==='family_goblin_5_piper')lines.push('Lv12 ハーメルン：'+data.skills.hamelin.description);
  if(skillId==='family_goblin_5_herbalist'){
    return [skill.description,...medicineChoices(data,data.system.maxLevel).map(id=>'Lv'+data.jobProfile.personalSkills.toma[id]+' '+data.skills[id].name+'：'+data.skills[id].description)];
  }
  if(skillId==='family_goblin_5_trapper'){
    for(const [id,level] of Object.entries(data.jobProfile.personalSkills.nio)){
      const trap=data.skills[id];
      if(['set_trap','trigger_trap'].includes(trap?.effects[0]?.type))lines.push('Lv'+level+' '+trap.name+'：'+trap.description);
    }
  }
  return lines;
}
