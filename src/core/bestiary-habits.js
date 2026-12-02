// These descriptions feed both bestiaries. State lives on the individual monster for save/resume.
export const bestiaryHabits = {
  stone_belly: {name:'石の腹',description:'石を2個持って出現。手番ごとに1個吐く。打撃を受けると1個が飛び出して他の魔物に当たる。空腹時は1手で2個拾う。'},
  swallow_beetle: {name:'石虫の丸呑み',description:'防御した石虫を呑み、次の手番に隊員へ吐いて強打する。スタンさせると石虫が飛び出して魔物1体に岩殻突進する。'},
  eat_needles: {name:'針を喰う',description:'敵味方の返し針かダミー罠を新しい順に1本かじる。針で最大HPの20％を回復。ダミーは空振りになり、以後は見破る。'},
  iron_dust: {name:'鉄粉の鱗粉',description:'隊員1人と他の魔物1体に鉄粉を付ける。一方が雷でHPを失うと同量が他方にも流れ、両方の鉄粉が落ちる。'},
  quick_loan: {name:'早貸し',description:'MPの空きが6以上の隊員に6MPを貸す。その隊員の次の手番終了時に8MPを回収し、不足1MPにつきHP3を失う。貸主が倒れれば取り立ては消える。'},
  confiscate_drug: {name:'薬の差し押さえ',description:'手を差し出して予告。次の手番までに探索隊が最初に使った薬か調合薬を横取りし、主作用と副作用を自分に受ける。'},
  play_dead: {name:'死んだふり',description:'HPが初めて半分以下になると2巡倒れ込む。追撃は有効。隊員がHP回復を受けるとすぐに起き、回復を受けた隊員に噛みつく。'},
  eat_bones: {name:'骨まで喰う',description:'仮死のスケルトンを1手で食べ、自身の最大HPの30％を回復。その骨は復活しない。'},
  spell_imprint: {name:'最後の術を映す',description:'牙を開いてから次の手番まで、探索隊が最後に使った単体魔法を記憶する。次の手番に術を唱えた本人へ返す。'},
  mirror_double: {name:'双子の映し身',description:'開戦時に分身を1体作る。本体の通常攻撃と強打に追撃。単体攻撃に当たると消え、同じ範囲攻撃が本体と分身の双方に当たると破片で隊員全員が傷つく。'},
  shell_capacitor: {name:'殻を叩くと漏電',description:'防御するたびに電荷を1つ蓄える（最大3）。次の放電は電荷の数だけ撃つ。打撃を受けると1つ抜け、他の魔物1体に雷が落ちる。'},
  live_shell: {name:'帯電する殻',description:'放電後、最初に直接攻撃を当てた者が帯電する。次の直接攻撃に雷ダメージが一度加わる。'},
  pack_hunt: {name:'群れの狙い',description:'狼が通常攻撃か毒牙を当てると獲物を指名。他の荒野狼は次の手番に同じ隊員へ飛びかかる。防御して受けると追った狼が1手スタンする。'},
  thorn_rack: {name:'荊の角',description:'直接攻撃を受けると攻撃者を荊で絡める。その者が次に直接攻撃すると反動でHPが減る。先に荊角獣へ火を当てると荊がすべて焼け落ちる。'},
  compass_pin: {name:'尾の方位針',description:'隊員を1人指して狙いを予告し、次の手番に尾針で突く。予告中に雷を当てると針が反転し、魔物側を突く。'}
};
