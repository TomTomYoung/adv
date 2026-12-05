import {BATTLE_STATUS_DEFINITIONS, guardDamageRate} from '../core/battle-turns.js';
import {MONSTER_HABITS} from '../core/monster-habits.js';
import {statusEffectAtLevel, STATUS_LEVEL_MAX} from '../core/status-effects.js';
import {buffDetail, effects, statusRows} from './ruleset-effects.js';
import {fieldApis} from './ruleset-skills.js';
import {elementLabels} from './skill-effects.js';
import {percent, section, times} from './ruleset-values.js';
import {modifierKind, statusLevelText} from './status-description.js';
import {mechanicSources} from './mechanic-sources.js';

const battleEffects = {
  damage:'対象のHPを減らす。威力式・属性・命中対象は使用技能による。',
  heal:'対象のHPを最大HPまで回復する。', restore_mp:'対象のMPを最大MPまで回復する。',
  drain_mp:'対象のMPを残りMPまで減らす。', status:'対象または使用者に、技能で指定された段階・確率の状態を付与する。',
  cleanse:'指定した状態を解除する。優先順の指定がある技能は、該当する最初の1種類を全段階解除する。',
  buff:'対象または使用者に、技能で指定された強化・弱体を付与する。',
  guard:'防御段階に応じて受けるダメージを減らす。', cover:'指定した味方への単体攻撃を1回引き受ける。',
  analyze:'対象の能力と耐性を記録し、解析済みの敵を条件とする技能を使えるようにする。',
  repel:'くらがりを撃退する。', purge_undead:'仮死の魔物を鎮めて復活を封じる。',
  lay_to_rest:'仮死の魔物にとどめを刺し、復活を封じる。', stun:'指定回数だけ、次の行動機会を失わせる。',
  set_trap:'戦場に罠を設置する。罠ごとに発動条件・設置枠・寿命が異なる。',
  disarm_trap:'戦場の罠を解除する。', trigger_trap:'設置済みの罠を選び、その罠の誘発時の作用を起こす。',
  medicine:'薬ごとの主作用と副作用を適用する。', frontline_knockback:'隊列の押し戻し・衝突は発生しない。'
};
const frontlineEffects = {
  purge_undead:'仮死の魔物の復活を封じる。戦場に残った戦闘不能の不死者も除去できる。',
  frontline_knockback:'対象を後方へ押し戻し、衝突すると追加ダメージを与える。'
};
const fieldNames = {
  'map.reveal':'地図の記録', 'inventory.convert':'素材の加工', 'fire.kindling':'火起こし',
  'wall.break':'壁の破壊', 'archive.unlock':'記録の解読', 'party.heal':'探索中のHP回復',
  'voxel.traverse':'段差の踏破', 'water.traverse':'水中踏破', 'party.dry':'乾燥',
  'trap.disarm':'探索罠の解除', 'trap.detect':'罠の探知', 'party.ambush':'待ち伏せ',
  'encounter.seek':'敵の捜索', 'party.patrol':'先制警戒', 'party.camouflage':'隠密',
  'party.recon':'偵察', 'party.oil_saving':'携行油の節約', 'camp.route':'給油路の調査', 'gear.wax':'装備の蝋引き'
};

function effectEntries(data, sources) {
  function entry(key, name, kind, classic, frontline = classic) {
    const info = section('作用');
    info.add('分類', kind);
    info.add('作用', classic, frontline);
    return {category:'effect', id:key, name, detail:name + 'を使う技能と作用。', groups:[info], skillRefs:sources.get(key) ?? []};
  }
  const result = Object.entries(effects).map(([id, name]) =>
    entry('action/' + id, name, '戦闘の効果', battleEffects[id], frontlineEffects[id]));
  for (const [id, detail] of Object.entries(fieldApis)) result.push(entry(id, fieldNames[id], '探索の効果', detail));
  for (const [id, buff] of Object.entries(data.buffs)) {
    const detail = section('補正値');
    buffDetail(detail, data, id);
    const changes = detail.rows.filter(row => !['付与する効果', '持続', '消費条件'].includes(row.label));
    const summary = mode => changes.filter(row => !['なし', '該当なし'].includes(row[mode]))
      .map(row => row.label + ' ' + row[mode]).join(' ／ ') || '補正なし';
    const item = entry('buff/' + id, buff.name, modifierKind(buff) === 'buff' ? '強化' : '弱体', summary('classic'), summary('frontline'));
    const duration = buff.consume === 'next_action' ? '次の本人の行動機会まで' : buff.turns + '巡';
    item.groups[0].add('持続・消費', duration + (buff.consume === 'physical_hit' ? '以内の物理被害1回' : ''));
    item.groups.push(detail);
    result.push(item);
  }
  return result;
}

function basicDuration(status) {
  const values = [];
  if (status.duration?.steps) values.push(status.duration.steps + '歩');
  if (status.duration?.turns) values.push(status.duration.turns + '巡');
  if (status.recovery) values.push('巡末に自然回復の抽選');
  if (status.battleOnly) values.push('戦闘終了');
  return values.join(' または ') || '解除まで';
}
const otherApplications = {
  weakened:'探索の標準罠（針・矢）', enfeebled:'探索の標準罠（ガス）', arcane_malaise:'探索の標準罠（戦闘を起こさない魔法陣）',
  blindness:MONSTER_HABITS.soot_smoke.name + '。' + MONSTER_HABITS.soot_smoke.description,
  oiled:MONSTER_HABITS.oil_coat.name + '。' + MONSTER_HABITS.oil_coat.description,
  ablaze:'油状態で火属性ダメージを受けるか、自分が火属性攻撃を行うと引火。' + MONSTER_HABITS.flammable_body.description
};
function statusEntries(data, sources) {
  const result = [];
  const kinds = {parameter:'能力変化', physical:'身体', magic:'魔術'};
  function entry(id, name, summary, groups) {
    result.push({category:'status', id, name, detail:summary, groups, skillRefs:sources.get('status/' + id) ?? []});
  }
  for (const [id, status] of Object.entries(data.statuses)) {
    const info = section('段階・持続'), groups = [info], durations = [];
    info.add('分類', (kinds[status.category] ?? '身体・環境') + (status.beneficial ? '（有利）' : ''));
    const detail = status.description ?? statusLevelText(id, status, 1);
    if (otherApplications[id]) info.add('技能以外の付与例', otherApplications[id]);
    if (status.description) info.add('状態の作用', status.description);
    for (let level = 1; level <= STATUS_LEVEL_MAX; level++) {
      const current = statusEffectAtLevel(data, id, level);
      info.add('Lv' + level, statusLevelText(id, status, level));
      durations.push(basicDuration(current));
      const group = section('状態Lv' + level + 'の数値');
      statusRows(group, current);
      groups.push(group);
    }
    info.add('基本持続・解除', new Set(durations).size === 1 ? durations[0] :
      durations.map((value, i) => 'Lv' + (i + 1) + ' ' + value).join(' ／ '));
    info.add('再付与', (status.stackOnReapply ? '成功時に1段階上昇（最大Lv' + STATUS_LEVEL_MAX + '）' : '高いほうの段階を維持') +
      (status.refreshOnReapply ? '。残り時間を初期値に戻す' : ''));
    entry(id, status.name, detail, groups);
  }
  const {guarded, stun, feigned_death:feign} = BATTLE_STATUS_DEFINITIONS;
  for (const state of [guarded, stun]) {
    const guard = state === guarded;
    const info = section('段階・持続');
    info.add('分類', guard ? '戦闘限定（有利）' : '戦闘限定');
    for (const [level, definition] of Object.entries(state.levels)) {
      info.add('Lv' + level, guard ? '受けるダメージ ' + times(guardDamageRate(data, Number(level))) :
        '次の行動機会を' + definition.lostActions + '回失う');
    }
    info.add('基本持続・解除', guard ? '1巡。防御を崩されると解除' : '指定の行動回数を消費、または戦闘終了');
    info.add('再付与', guard ? '高いほうの段階を維持' : '技により行動回数を設定または加算（最大20回）');
    entry(state.id, state.name, guard ? '防御中に受けるダメージを減らす。' : '指定回数だけ行動できなくなる。', [info]);
  }
  const info = section('仮死・復活');
  info.add('分類', '魔物の戦闘限定状態');
  info.add('技能以外の付与例', '習性「' + MONSTER_HABITS.bone_revival.name + '」を持つ魔物のHPが0になった時');
  info.add('状態の作用', MONSTER_HABITS.bone_revival.description);
  info.add('基本持続・解除', feign.rounds + '巡後に最大HPの半分で復活。鎮魂で復活を封じる。敵全員が死亡・仮死なら勝利');
  entry(feign.id, feign.name, MONSTER_HABITS.bone_revival.description, [info]);
  return result;
}

function habitEntries(data) {
  const owners = new Map();
  for (const [id, enemy] of Object.entries(data.enemies)) {
    const species = data.enemies[enemy.species] ? enemy.species : id;
    for (const habit of enemy.habits ?? []) {
      if (!owners.has(habit)) owners.set(habit, new Map());
      owners.get(habit).set(species, data.enemies[species].name);
    }
  }
  return Object.entries(MONSTER_HABITS).map(([id, habit]) => {
    const info = section('発動条件・効果');
    info.add('有効になる魔物Lv', 'Lv' + (habit.minLevel ?? 1) + '以上');
    info.add('発動条件と効果', habit.description);
    if (habit.chance !== undefined) info.add('条件成立時の抽選', percent(habit.chance));
    if (habit.chance === undefined && habit.hitChance === undefined) {
      const rolls = habit.description.split('。').filter(sentence => /[％%]で/.test(sentence));
      if (rolls.length) info.add('条件成立時の抽選', rolls.join('。'));
    }
    if (habit.hitChance !== undefined) info.add('条件成立時の抽選', '与ダメージ・被ダメージ時 ' + percent(habit.hitChance) + '、死亡時は必ず付与');
    if (habit.healRatio) info.add('最大HPに対する回復率', percent(habit.healRatio));
    if (habit.count) info.add('設置数', habit.count + '基');
    if (habit.fatalHitElement) info.add('命中で即死する属性', elementLabels[habit.fatalHitElement]);
    if (habit.burstSkill) info.add('死亡時の技', data.skills[habit.burstSkill].name);
    const monsters = Object.fromEntries(owners.get(id) ?? []);
    info.add('この習性を持つ魔物', Object.values(monsters).join('、') || '該当なし');
    return {category:'habit', id, name:habit.name, detail:habit.description, groups:[info], monsters};
  });
}

export function mechanicEntries(data) {
  const sources = mechanicSources(data);
  return [...effectEntries(data, sources), ...statusEntries(data, sources), ...habitEntries(data)];
}
