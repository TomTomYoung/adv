// Only species assigned one of these habits participate. A piece stays on its
// source instance even when a different monster picks it up.
const carriedArms = {
  rainmantle_archer_kit: {name:'雨蓑の和弓',material:'wood',type:'bow',stat:'agi',bonus:4},
  satchel_medic_kit: {name:'白鞄の薬箱',material:'wood',type:'tool',stat:'vit',bonus:4},
  nagamaki_kit: {name:'赤備えの長巻',material:'iron',type:'sword',stat:'str',bonus:7},
  jitte_officer_kit: {name:'捕方の鉄十手',material:'iron',type:'tool',stat:'agi',bonus:6},
  bayonet_rifle_kit: {name:'灰青隊の歩兵銃',material:'iron',type:'bow',stat:'str',bonus:6},
  wire_signaller_kit: {name:'野戦電話と巻線機',material:'iron',type:'tool',stat:'vit',bonus:7},
  shutter_lamp_kit: {name:'真鍮の遮光灯',material:'iron',type:'tool',stat:'vit',bonus:5},
  conch_captain_kit: {name:'白陣の法螺貝',material:'bone',type:'instrument',stat:'vit',bonus:8},
  horo_courier_kit: {name:'黒母衣の伝令刀',material:'iron',type:'sword',stat:'agi',bonus:11},
  trestle_pioneer_kit: {name:'渡板と木槌',material:'wood',type:'hammer',stat:'str',bonus:8},
  gate_plates: {name:'四連の城門盾',material:'iron',type:'shield',stat:'vit',bonus:12},
  siege_ram: {name:'抱え式の破城槌',material:'iron',type:'hammer',stat:'str',bonus:10},
  vesper_bracers: {name:'晩鐘の腕甲',material:'iron',type:'hammer',stat:'vit',bonus:8},
  anchor_winch: {name:'巻き錨の鎖籠手',material:'iron',type:'hammer',stat:'str',bonus:8},
  furnace_gauntlets: {name:'双炉の耐火籠手',material:'refractory',type:'fist',stat:'str',bonus:9},
  wax_shield: {name:'蜜蝋塗りの木盾',material:'wood',type:'shield',stat:'vit',bonus:11},
  flower_lance: {name:'花紋の長槍',material:'wood',type:'spear',stat:'str',bonus:9},
  needle_rapier: {name:'針折りの細剣',material:'iron',type:'sword',stat:'agi',bonus:6},
  grail_mace: {name:'聖杯守の鎚',material:'iron',type:'hammer',stat:'str',bonus:7},
  mourning_blade: {name:'喪章の大剣',material:'iron',type:'sword',stat:'str',bonus:12},
  reed_yari: {name:'竹柄の足軽槍',material:'wood',type:'spear',stat:'str',bonus:4},
  pavise: {name:'陣笠の大盾',material:'wood',type:'shield',stat:'vit',bonus:10},
  war_yumi: {name:'雁股の和弓',material:'wood',type:'bow',stat:'str',bonus:6},
  ant_standard: {name:'藍染めの軍旗',material:'wood',type:'staff',stat:'str',bonus:3},
  trench_spade: {name:'塹壕鍬',material:'iron',type:'tool',stat:'str',bonus:6},
  field_katana: {name:'野太刀',material:'iron',type:'sword',stat:'str',bonus:9},
  red_naginata: {name:'朱塗り薙刀',material:'iron',type:'spear',stat:'str',bonus:9},
  rear_axe: {name:'殿の長斧',material:'iron',type:'axe',stat:'str',bonus:10},
  command_fan: {name:'大将の軍配',material:'wood',type:'fan',stat:'str',bonus:5},
  squire_buckler: {name:'従騎の小盾',material:'wood',type:'shield',stat:'vit',bonus:5},
  wing_pike: {name:'羽柄の長槍',material:'wood',type:'spear',stat:'str',bonus:6},
  azure_shield: {name:'蒼翼の騎士盾',material:'iron',type:'shield',stat:'vit',bonus:12},
  ivory_lance: {name:'象牙の馬上槍',material:'bone',type:'spear',stat:'str',bonus:10},
  pennon_lance: {name:'燕尾の旗槍',material:'wood',type:'spear',stat:'str',bonus:6},
  paired_lances: {name:'交差短槍',material:'iron',type:'spear',stat:'str',bonus:8},
  hook_lance: {name:'黒鉄の鉤槍',material:'iron',type:'spear',stat:'str',bonus:8},
  black_lance: {name:'黒鉄の封魔槍',material:'iron',type:'spear',stat:'str',bonus:10},
  sun_lance: {name:'陽紋の聖槍',material:'iron',type:'spear',stat:'str',bonus:8},
  marshal_lance: {name:'団長の羽飾槍',material:'iron',type:'spear',stat:'str',bonus:11},
  iron_fan:     {name:'黒鉄扇',material:'iron',type:'fan',stat:'str',bonus:5},
  turtle_shield:{name:'円鉄盾',material:'iron',type:'shield',stat:'vit',bonus:12},
  reef_sword:   {name:'波切剣',material:'iron',type:'sword',stat:'str',bonus:9},
  spiral_knife: {name:'螺旋ナイフ',material:'iron',type:'dagger',stat:'str',bonus:6},
  crayfish_axe: {name:'片鋏斧',material:'iron',type:'axe',stat:'str',bonus:8},
  moon_sickle:  {name:'月牙鎌',material:'iron',type:'sickle',stat:'agi',bonus:5},
  bat_crossbow: {name:'梢の小弩',material:'wood',type:'bow',stat:'str',bonus:5},
  beak_lance:   {name:'白骨の長槍',material:'bone',type:'spear',stat:'str',bonus:8},
  scale_maul:   {name:'鉄帯の戦槌',material:'iron',type:'hammer',stat:'str',bonus:10},
  twin_rings:   {name:'潮輪二枚',material:'iron',type:'thrown',stat:'str',bonus:6}
};
export const materialNames = {iron:'鉄',bone:'骨',wood:'木',refractory:'耐火鋼'};
const materialRules = {
  refractory:'炎と水に耐える。',
  iron:'炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。',
  bone:'打撃で砕ける。',
  wood:'炎で燃え尽きる。'
};
export const loadoutHabits = {
  ...Object.fromEntries(Object.entries(carriedArms).map(([id,arm])=>[id,{
    name:arm.name+'装備',
    description:arm.name+'（'+materialNames[arm.material]+'）を装備して出現。'+
      ({str:'力',agi:'素早さ',vit:'耐久'})[arm.stat]+'＋'+arm.bonus+'。'+materialRules[arm.material]+
      'スタンブレイクでも落とせる。装備を失うと専用技を使えない。'
  }])),
  rust_greatblade: {name:'身の丈を超す大剣',description:'鉄の番兵大剣を装備して出現。本体の力は基礎値の半分、大剣は力＋16。水で錆びて補正が半減し、もう一度で壊れる。炎で落とし、スタンブレイクでも叩き落とせる。'},
  ossuary_shield: {name:'肋骨の大盾',description:'骨の大盾を装備して出現し、耐久＋18。打撃を当てると一撃で砕ける。炎や水では変化しない。'},
  field_surgeon: {name:'工兵の救急袋',description:'傷薬を1個携帯。HPが3分の1以下の生きた仲間のうち、残りHP割合が最も低い1体に使い、45回復する。使い切ると通常の工兵の行動に戻る。'},
  blade_snatch: {name:'得物さらい',description:'一戦に一度、隊員が装備中の鉄の剣か鋼の短剣を盗んで装備。持ち主は素手になり、夜盗は盗んだ武器で斬る。炎やスタンブレイクで落とすか、夜盗を倒すと元の個体が持ち主に戻る。戦闘終了でも回収する。'},
  living_blade: {name:'燕刃への変身',description:'空の鞘ヤドカリがいると一戦に一度、鋼の燕刃に変じて地面に落ちる。刃の間は行動を休む。ジャックナイフ本体を倒せば装備中でも刃は消え、刃が壊れるか鞘ヤドカリが全滅すると、生き残った本体は元の行動に戻る。'},
  scabbard_wait: {name:'空鞘の居合',description:'素手では鞘を開いて防御する。地面の剣を拾うのに1手使い、次の手番から抜刀返しで強打する。赤熱した剣はその巡は拾えない。剣を落とすか壊すと待機に戻る。'}
};

export const battlePieces = {
  ...Object.fromEntries(Object.entries(carriedArms).map(([id,arm])=>[id,{...arm,slot:arm.type==='shield'?'shield':'weapon'}])),
  rust_greatblade:{name:'番兵大剣', material:'iron', slot:'weapon', stat:'str', bonus:16},
  ossuary_shield:{name:'肋骨の大盾', material:'bone', slot:'shield', stat:'vit', bonus:18},
  living_blade:{name:'燕刃', material:'iron', slot:'weapon', stat:'str', bonus:14},
  blade_snatch:{material:'iron', slot:'weapon', stat:'str'}
};

export const stealableBlades = ['iron_sword','dagger'];

export function unitWeaponType(data,unit) {
  const kit=unit.monsterKit;
  if (kit?.piece && kit.piece.at===unit.instance) {
    const spec=battlePieces[kit.role];
    if (spec.slot==='weapon') return kit.piece.item?data.items[kit.piece.item].equipmentType:spec.type??'sword';
  }
  return unit.bodyWeaponType??data.items[unit.equipment?.weapon]?.equipmentType;
}

export function canSheathe(role) {
  const piece=battlePieces[role];
  return piece?.slot==='weapon' && (piece.type??'sword')==='sword';
}

export function initialMonsterKit(definition, instance) {
  const role=definition.habits?.find(id=>Object.hasOwn(loadoutHabits,id));
  if (!role) return;
  const kit={role};
  if (battlePieces[role] && role!=='living_blade' && role!=='blade_snatch') kit.piece={at:instance,wear:0};
  if (role==='field_surgeon') kit.items={potion:1};
  return kit;
}
