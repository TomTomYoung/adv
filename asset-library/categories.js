// Inventory and revision history classify the original asset, not the format of a saved audition.
export const kinds = ['収録SE','合成SE','BGM','環境音','画面効果','粒子','軌道','複合演出','画像','試聴音源','比較動画','制作原稿','制作資料'];

const soundUses = {
  '攻撃・会心': 'return_rip saw_lock blade_bind whirl_edge shield_crack crushing_fist rockfall plate_dent barb_pull buried_blast screw_pierce bank_blade parry_return disarm_ring chain_haul swing bow slash pierce heavy critical arrow_impact ally_call enemy_warning thick_blade chip_ally chip_enemy chip_contact double_slash sweeping_slash saw_impact drum_smash axe cleave dagger fist smash spear staff thrust volley ally_attack_start enemy_attack_start ally_attack_start_v1 enemy_attack_start_v1 arc_demo',
  '魔法・属性': 'ice_fracture arc_snap fuse_line fire_crown frost_stitch forked_arc water_lance tidal_wall wind_shear thorn_rise earth_seal prism_ray void_siphon dawn_heal acid_spit sleep_pollen purify_bell blood_pulse fire ice lightning mana bolt glacier inferno light root shadow storm tide venom drain charge frost_crack frost_snap water_drop storm_rumble burst_finale ally_cast_start enemy_cast_start attack_spell_charge ally_attack_cast_start enemy_attack_cast_start beam_demo frost_finish frost_hit rain_hit',
  '防御・回復・補助': 'ward_absorb guard heal focus chant grace cleanse ward recovery',
  '戦闘の開始・終了': 'encounter victory defeat escape enemy_fall',
  '魔物の仕掛け': 'oil_ignite sticky_snap bone_collapse bone_revive bee_dive dam_surge log_light log_heavy piper_call piper_signal rat_feet smoke_hiss soot_scrape wick_spark dam_break dam_first dam_rush dam_second rat_run smoke_screen soot_gather soot_return soot_wash wick_ignite',
  '探索・操作': 'accept bump chest complete door enter equip item join poison return select stairs step trap'
};
const bySound = new Map(Object.entries(soundUses).flatMap(([use, ids]) => ids.split(' ').map(id => [id,use])));
export function assetUse(row) {
  const path = row.path ?? row.key;
  if (row.kind === '収録SE' || row.kind === '合成SE' || row.kind === '複合演出') {
    const id = (row.ids?.[0] ?? path.split('/').pop()).replace(/^se_(?:skill_)?/, '');
    if (id.startsWith('scene_')) return 'シナリオの場面音';
    if (id.startsWith('material_')) return '命中した材質';
    return bySound.get(id) ?? '';
  }
  if (row.kind === '画像') {
    if (path.includes('/monsters/')) return '魔物';
    if (/\/(characters|portraits)\//.test(path)) return '人物';
    if (/\/(locations|dungeons)\//.test(path)) return '場所・背景';
    if (path.includes('/map/')) return 'マップ記号';
    if (path.includes('/effects/')) return 'エフェクト画像';
    return 'その他の画像';
  }
  if (row.kind === '試聴音源') {
    if (/\/(history|wall-contact)\//.test(path)) return '改造前後の記録';
    if (path.includes('/windup-20/')) return '攻撃の予備動作';
    if (path.includes('/attack-v1/')) return '命中音';
    return 'その他の試聴音源';
  }
  if (row.kind === '制作原稿') {
    if (path.includes('/se/') || path.includes('music.json') || path.includes('/audio/')) return '音源の原稿';
    if (/\.(png|webp|svg)$/.test(path)) return '画像原稿';
    return '制作データ';
  }
  return '';
}

export function categoryPicker(host, rows, onChange, order = kinds) {
  const counts = new Map();
  for (const row of rows) counts.set(row.kind, (counts.get(row.kind) ?? 0) + 1);
  const buttons = new Map();
  let selected = '';
  for (const kind of ['', ...new Set([...order, ...counts.keys()])]) {
    if (kind && !counts.has(kind)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.kind = kind;
    button.textContent = (kind || 'すべて') + ' ' + (kind ? counts.get(kind) : rows.length);
    button.onclick = () => {select(kind); onChange();};
    host.append(button);
    buttons.set(kind, button);
  }
  const use = document.createElement('select');
  const label = document.createElement('label');
  label.append('内訳', use);
  host.after(label);
  label.className = 'category-detail';
  use.onchange = onChange;
  function select(kind = '', detail = '') {
    selected = buttons.has(kind) ? kind : '';
    for (const [key, button] of buttons) button.setAttribute('aria-pressed', String(key === selected));
    const subset = selected ? rows.filter(r => r.kind === selected) : rows;
    const groups = new Set(subset.map(assetUse).filter(Boolean));
    use.replaceChildren(new Option('すべての内訳', ''));
    for (const group of groups) use.add(new Option(group,group));
    use.value = groups.has(detail) ? detail : '';
    label.hidden = groups.size === 0;
  }
  select();
  return {
    select,
    matches: row => (!selected || row.kind === selected) && (!use.value || assetUse(row) === use.value),
    suffix: () => (selected ? '&kind='+encodeURIComponent(selected) : '') + (use.value ? '&use='+encodeURIComponent(use.value) : '')
  };
}
