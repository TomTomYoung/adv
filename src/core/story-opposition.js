// The same guard encounter is reused by unrelated quests. Cast only the
// current e2 scene, keeping the combat definition, saves and rewards intact.
const watch = ['npc_gatekeeper','npc_passkeeper'];
const soldiers = ['npc_q209_guard','npc_waterwatch'];
const cast = {
  'q004.v11.force_entry': [1,'錠の割れる音を聞いた番人が、廊下の両側から駆けてきた。',['留置室の番人','廊下の番人'],watch],
  'q009.ratroute.hunt': [1,'内扉へ向かう二つの群れを、開いた外戸へ追い返そう。',['穀袋の陰の鼠','床下の鼠'],['monster_vault_mouse','monster_kagaribi_soot_rat']],
  'q094.tax.entry': [10,'番機が左右の爪を広げて掛け金を守る。',['番機の左爪','番機の右爪'],['monster_mine_low_sentinel','monster_mine_low_sentinel']],
  'q111.pass.ambush': [2,'野盗が前後から荷馬車に襲いかかった。',['馬を止めた野盗','荷台の野盗'],soldiers],
  'q119.field.guard': [2,'ラナの弟が止める声を振り切って、二人の野盗が荷馬車に迫る。',['丘の野盗','街道の野盗'],watch],
  'q151.field.danger': [6,'領主が席に着くと、政敵が手を上げた。合図を見た従者が二人、刃を抜く。',['政敵の従者','短剣の従者'],soldiers],
  'q152.field.decoy': [6,'伝令が密書を抱えて石垣の裏へ走った。矢が手前の石に当たった。斥候がこちらを狙って二の矢をつがえ、もう一人が横へ回り込む。石垣の向こうで詰所の門が開く音がした。',['弓の斥候','道をふさぐ斥候'],soldiers],
  'q154.field.keeper_secure_site': [6,'遺品を奥へ移し終えた。扉が開き、エノと手下が踏み込んでくる。',['盗賊エノ','エノの手下'],watch],
  'q155.field.entry_rescue_site': [6,'荷台を守る二人の護送兵が武器を構えた。',['荷台の護送兵','車列の護送兵'],soldiers],
  'q167.royal.ridge': [7,'尾根の守備兵が二手に分かれ、砦への道をふさいだ。',['尾根の守備兵','斜面の守備兵'],soldiers],
  'q185.observatory.guard': [9,'追手が荷車に追いついた。橋を渡りきるまで食い止めよう。',['橋頭の追手','荷車を狙う追手'],watch],
  'q186.observatory.assault': [9,'門を押し開けようとすると、守備隊の二人が槍を突き出した。',['砦の門衛','砦の槍兵'],soldiers],
  'q187.observatory.defend': [9,'カドの声に野盗が戸口を離れ、こちらへ向き直った。',['村外れの野盗','戸口の野盗'],watch],
  'q191.field.entry_force_site': [10,'門を突破しようとすると、二人の衛兵が立ちはだかった。',['外門の衛兵','審査所の衛兵'],soldiers]
};

export function storyOpposition(data,script,encounter) {
  const entry=data.scenarioEdition==='e2' && cast[script];
  if(!entry || encounter!=='guard_'+entry[0])return null;
  const [,text,names,sprites]=entry;
  return {text,foes:names.map((name,i)=>({name,sprite:sprites[i]}))};
}
