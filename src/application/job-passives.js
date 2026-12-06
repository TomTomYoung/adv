const labels={physicalPower:'物理威力',magicPower:'魔法威力',damageTaken:'被ダメージ',healingPower:'回復威力',itemHealing:'戦闘中の傷薬',revealRadius:'探索視界',trapDamage:'罠ダメージ',encounterRate:'遭遇率',escapeBonus:'逃走率加算',lightSaveEvery:'灯油節約',shopDiscount:'商店割引',retreatCost:'帰還費用'};
const elements={physical:'物理',magic:'魔力',fire:'炎',ice:'氷',lightning:'雷',water:'水',light:'光',earth:'地',wind:'風',dark:'闇'};
export function passiveText(values){
  return Object.entries(values).map(([key,n])=>{
    if(key==='elementPower')return Object.entries(n).map(([el,rate])=>`${elements[el]}威力 ×${rate}`).join(' / ');
    if(key==='lightSaveEvery')return `${n}歩ごとに灯油消費を1回節約`;
    if(key==='revealRadius')return `探索視界 ${n}マス`;
    if(['escapeBonus','shopDiscount'].includes(key))return `${labels[key]} ${Math.round(n*100)}%`;
    return `${labels[key]} ×${n}`;
  });
}
