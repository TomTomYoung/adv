// Only species assigned one of these habits participate. A piece stays on its
// source instance even when a different monster picks it up.
export const loadoutHabits = {
  rust_greatblade: {name:'身の丈を超す大剣',description:'鉄の番兵大剣を装備して出現。本体の力は基礎値の半分、大剣は力＋16。水で錆びて補正が半減し、もう一度で壊れる。炎で落とし、スタンブレイクでも叩き落とせる。'},
  ossuary_shield: {name:'肋骨の大盾',description:'骨の大盾を装備して出現し、耐久＋18。打撃を当てると一撃で砕ける。炎や水では変化しない。'},
  field_surgeon: {name:'工兵の救急袋',description:'傷薬を1個携帯。HPが3分の1以下の生きた仲間のうち、残りHP割合が最も低い1体に使い、45回復する。使い切ると通常の工兵の行動に戻る。'},
  blade_snatch: {name:'得物さらい',description:'一戦に一度、隊員が装備中の鉄の剣か鋼の短剣を盗んで装備。持ち主は素手になり、夜盗は盗んだ武器で斬る。炎やスタンブレイクで落とすか、夜盗を倒すと元の個体が持ち主に戻る。戦闘終了でも回収する。'},
  living_blade: {name:'燕刃への変身',description:'空の鞘ヤドカリがいると一戦に一度、鋼の燕刃に変じて地面に落ちる。刃の間は行動を休む。ジャックナイフ本体を倒せば装備中でも刃は消え、刃が壊れるか鞘ヤドカリが全滅すると、生き残った本体は元の行動に戻る。'},
  scabbard_wait: {name:'空鞘の居合',description:'素手では鞘を開いて防御する。地面の剣を拾うのに1手使い、次の手番から抜刀返しで強打する。赤熱した剣はその巡は拾えない。剣を落とすか壊すと待機に戻る。'}
};

export const battlePieces = {
  rust_greatblade:{name:'番兵大剣', material:'iron', slot:'weapon', stat:'str', bonus:16},
  ossuary_shield:{name:'肋骨の大盾', material:'bone', slot:'shield', stat:'vit', bonus:18},
  living_blade:{name:'燕刃', material:'iron', slot:'weapon', stat:'str', bonus:14},
  blade_snatch:{material:'iron', slot:'weapon', stat:'str'}
};

export const stealableBlades = ['iron_sword','dagger'];
export const materialNames = {iron:'鉄',bone:'骨'};

export function initialMonsterKit(definition, instance) {
  const role=definition.habits?.find(id=>Object.hasOwn(loadoutHabits,id));
  if (!role) return;
  const kit={role};
  if (role==='rust_greatblade'||role==='ossuary_shield') kit.piece={at:instance,wear:0};
  if (role==='field_surgeon') kit.items={potion:1};
  return kit;
}
