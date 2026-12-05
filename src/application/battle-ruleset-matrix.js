const battle = ['状態付与率', '消費MP', '対象', '敵への射程', '味方との段差', '属性', '基礎ダメージ式', '基礎HP回復量', '効果概要', '必要な武器'];
const field = ['消費MP', '対象', '使用場所', '効果', '効果半径', '効果の持続', '消費素材'];
const overview = {
  abilities: [...new Set(['技能種別', ...battle, ...field, '人物固有の習得', '職業での習得'])],
  magic: battle,
  skill: battle,
  'field-magic': field,
  'field-skill': field,
  equipment: ['装備箇所', '装備種別', '装備で変わる力', '装備で変わる防御', '装備で変わる速さ', '装備で変わる知力', '装備で変わるHP', '装備で変わるMP', '通常攻撃の射程', '距離2の通常攻撃ダメージ', '道具の用途'],
  item: ['種類', '状態付与率', '戦闘中に使う', '戦闘外で道具として使う', '対象', '基礎HP回復量', '基礎MP回復量', '道具の用途', '効果概要'],
  enemy: ['HP', 'MP', '力', '防御', '速さ', '知力', '経験値', '所持金', '落とすアイテム', '落とす確率'],
  encounter: ['出現する敵', '合計', '逃走', 'レベル帯', '初期配置・前衛', '初期配置・中衛', '初期配置・後衛'],
  effect: ['分類', '作用', '持続・消費'],
  status: ['分類', 'Lv1', 'Lv2', 'Lv3', '基本持続・解除', '再付与', '状態の作用', '技能以外の付与例'],
  habit: ['有効になる魔物Lv', '発動条件と効果', '条件成立時の抽選'],
  command: ['消費する手番', '行き先', '横位置']
};

export function matrixKind(entry) {
  return entry.equipment ? 'equipment' : entry.category;
}

// Single-level abilities and the first level of growing abilities share columns.
function sectionName(group) {
  return group.title.replace(/^技能Lv1　/, '');
}

export function matrixSections(entries) {
  return [...new Set(entries.flatMap(entry => entry.groups.filter(group => group.rows.length).map(sectionName)))];
}

export function performanceMatrix(entries, kind, mode, section = '') {
  const columns = new Set();
  const summary = overview[kind];
  const rows = [];
  for (const entry of entries) {
    const values = new Map();
    if (!section && kind === 'abilities') {
      const types = {skill:'戦闘スキル', magic:'戦闘魔法', 'field-skill':'探索スキル', 'field-magic':'探索魔法'};
      values.set('技能種別', [types[entry.category]]);
    }
    for (const group of entry.groups) {
      const title = sectionName(group);
      if (section ? title !== section : /^技能Lv\d+　/.test(title)) continue;
      for (const row of group.rows) {
        if (!section && !summary.includes(row.label)) continue;
        // A description or formula can provide several values under one label.
        if (!values.has(row.label)) values.set(row.label, []);
        values.get(row.label).push(row[mode]);
      }
    }
    if (!section && summary.includes('効果概要')) values.set('効果概要', [entry.detail]);
    if (section && !values.size) continue;
    for (const label of values.keys()) columns.add(label);
    rows.push({entry, values});
  }
  return {columns: section ? [...columns] : summary.filter(label => columns.has(label)), rows};
}
