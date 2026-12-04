export function conditionText(value, data) {
  if(value===undefined||value===null)return '条件なし';
  if(value.op==='eq' && value.left?.ref==='self.heavySkill')return ({
    gate_wall:'城門盾をまだ組んでいない',ram_brace:'照準を合わせる前',ram_charge:'隊員に照準を合わせた次の手番',
    ram_recover:'突撃を防御で受け止められた後',vesper_ring:'晩鐘の腕甲を装備中',anchor_cast:'錨鎖を掛けた隊員がいない',
    anchor_reel:'錨鎖を掛けた隊員がいる',furnace_stoke:'炉熱が2段未満',furnace_fists:'炉熱が2段'
  })[value.right];
  if(value.op==='eq' && value.right===true) {
    const text={'self.colonyMate':'ほかに同じ種族の魔物が生きている','self.hasBarb':'返し針をまだ使っていない','self.hurtAlly':'生存する魔物にHPが半分以下の個体がいる','self.deadAlly':'倒れた魔物がいる','self.partyTrap':'隊員が設置した罠が残っている','self.blindedAlly':'生存中の魔物にくらやみの個体がいる','self.incapacitatedAlly':'生存中の魔物に睡眠または麻痺の個体がいる'}[value.left?.ref];
    if(text)return text;
  }
  if(value.op==='eq'&&value.left?.ref==='self.monsterKit.piece.at'&&value.right?.ref==='self.instance')return '自分の得物を装備中';
  if(value.op==='lt'&&value.left?.ref==='self.guardTurns')return `連続防御が${value.right}手番未満`;
  if(value.op==='contains'&&value.left?.ref==='self.activeStatuses'&&value.right==='ablaze')return '自身が火だるまの間';
  if(value.op==='contains'&&value.left?.ref==='self.buffs')return `自身に「${data?.buffs?.[value.right]?.name ?? value.right}」がある間`;
  if(value.op==='or')return value.args.map(term=>conditionText(term,data)).join('、または');
  if(value.op==='and')return value.args.map(term => conditionText(term, data)).join('、かつ');
  if(value.op==='eq'&&value.left?.op==='mod'&&value.left.args?.[0]?.ref==='self.round'&&value.left.args[1]===2)return value.right===0?'偶数ラウンド':'奇数ラウンド';
  if(value.op==='eq' && value.left?.op==='mod' && value.left.args?.[0]?.ref==='self.round'){
    const interval=value.left.args[1], first=value.right || interval;
    return `第${first}ラウンドから${interval}ラウンドごと`;
  }
  if(value.op==='gte'&&value.left?.ref==='self.mp')return `自身のMPが${value.right}以上`;
  if(value.left?.ref==='self.round'&&value.op==='eq')return `第${value.right}ラウンド`;
  if(value.left?.ref==='self.hp_ratio'&&typeof value.right==='number'&&['lt','eq'].includes(value.op))return `自身のHPが${Math.round(value.right*10000)/100}％${value.op==='lt'?'未満':'と等しい'}`;
  return `条件式 ${JSON.stringify(value)}`;
}

export const torchTargetLabels = {
  torch_play: '敵味方の生存者全員からランダムに1体（使用者を含む）',
  moth_whistle: '自身の松明に灯蛾を2〜3体呼ぶ（各大将につき1戦1回）',
  torch_festival: '集合笛の後、生き残った灯蛾すべて'
};

export function targetText(rule,skill) {
  if (Object.hasOwn(torchTargetLabels, rule.skill)) return torchTargetLabels[rule.skill];
  if(skill.target==='all_enemies')return '探索隊の生存者全員';
  if(skill.target==='all_allies')return '敵側の生存者全員';
  if(rule.target==='self'||skill.target==='self')return '自身';
  if(rule.target==='unbuffed')return '敵側の生存者のうち、技能が付ける補助を持たない1体（遭遇順）';
  if(rule.target==='injured')return 'HPが半分以下の魔物のうち、残りHPの割合が最も低い1体';
  if(rule.target==='afflicted')return '敵側の生存者のうち、解除可能な状態異常を持つ1体（遭遇順）';
  if(rule.target==='guarding')return '防御中の隊員1人（いなければ別の行動）';
  if(rule.target==='wet')return '濡れている隊員1人（いなければ別の行動）';
  if(rule.target==='bleeding')return '出血中の隊員1人（いなければ別の行動）';
  if(skill.target==='ally')return '敵側でHP割合が最も低い1体';
  return rule.target==='weakest'?'探索隊で現在HPの実数が最も低い1人':'探索隊の生存者からランダムに1人';
}

export function monsterInCategory(enemy, category) {
  if (!category) return true;
  if (category === 'weapon') return enemy.armoryForm === 'living' || enemy.habits?.includes('living_blade') === true;
  if (category === 'weapon-creature') return enemy.armoryForm === 'bearer' ||
    enemy.habits?.some(id=>['rust_greatblade','scabbard_wait','blade_snatch','ossuary_shield'].includes(id)) === true;
  if (category === 'bee') return enemy.ecology === 'bee' || ['armed_spiral_bee','garden_nectar_bee','candle_bee'].includes(enemy.species ?? enemy.id);
  return enemy.ecology === category || enemy.family === category;
}
export function monsterGroups(enemies) {
  const special=['kuragari','salt_eater','valley_hexer','water_darter','water_predator','water_giant'];
  return [
    ['武器そのものの魔物',enemies.filter(e=>e.armoryForm==='living')],
    ['武具を装備する魔物',enemies.filter(e=>e.armoryForm==='bearer')],
    ['固有環境の敵',enemies.filter(e=>special.includes(e.id))],
    ['個別デザインの通常魔物',enemies.filter(e=>e.source)],
    ['依頼に追加した敵',enemies.filter(e=>!e.armoryForm&&!e.source&&!special.includes(e.id)&&!/^guard_\d+(?:_elite)?$/.test(e.id))],
    ['地域の迷宮獣と守護者',enemies.filter(e=>/^guard_\d+(?:_elite)?$/.test(e.id))]
  ];
}
