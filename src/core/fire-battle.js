import {hasOil,sourceOf,animal,underwater,kit,trip,running,siteFire,itemHealing} from './flame.js';
import {abilityCategory} from './ability-category.js';

export function beginFireBattle(g){
  const s=g.state,b=s.battle;
  if(s.firecraft?.meal){b.meal=s.firecraft.meal;delete s.firecraft.meal;}
  if(hasOil(s,38)&&underwater(g.data,s))b.ink=true;
}
export function mealStats(s,stats){
  if(s.battle?.round===1){
    const key=({3:'vit',10:'agi',12:'str'})[s.battle.meal];
    if(key)stats[key]=Math.floor(stats[key]*(key==='agi'?1.2:1.15));
  }
  return stats;
}
export function fireEnemyStats(s,enemy,stats){
  if(s.battle?.round===1&&hasOil(s,14)&&animal(enemy.id))stats.agi=Math.floor(stats.agi*.8);
}
export function hitBonus(s,source,target){
  const b=s.battle;
  const bonus=!source.instance&&siteFire(s,20)?.flame.phase==='east'?.15:0;
  if(b?.round!==1)return bonus;
  return bonus+(b.ink?(source.instance?-.25:-.1):0)+(!source.instance&&b.meal===4?.1:0);
}
export function blockStatus(s,target,id){
  const b=s.battle;
  if(!b||target.instance||b.mealUsed||({6:'sleep',15:'wet',18:'blindness',19:'bleeding'})[b.meal]!==id)return false;
  b.mealUsed=true;b.log.push('野営料理で状態異常を防いだ。');return true;
}
export function fireGuard(g,source,target,skill,id){
  const s=g.state,b=s.battle;
  if(!b||!source.instance||target.instance||!skill.effects.some(e=>e.type==='damage'))return;
  if(source.id==='kuragari'&&hasOil(s,51)&&!b.shadowUsed){
    b.shadowUsed=true;b.log.push('足元の影がくらがりの攻撃を受け止めた。');return 'blocked';
  }
  const mirror=sourceOf(s,55);
  if(b.round===1&&mirror&&skill.target==='enemy'&&abilityCategory(id)==='magic'){
    mirror.lit=false;b.log.push('鏡裏の火が魔法を返して消えた。');return 'reflect';
  }
}
export function adjustParts(s,source,target,parts,id){
  const b=s.battle;if(!b)return;
  for(const p of parts){
    if(!(p.damage>0))continue;
    if(!source.instance&&target.instance&&id==='attack'&&b.strike?.[source.id]===b.round&&siteFire(s,19))p.damage*=1.5;
    if(!target.instance){
      if(p.element==='physical'&&b.meal===8&&!b.mealUsed){b.mealUsed=true;p.damage*=.7;}
      if((p.element==='ice'&&b.meal===13)||(p.element==='water'&&b.meal===17))p.damage*=.8;
      if(p.element==='lightning'&&hasOil(s,39))b.chargeRound=b.round+1;
    }else if(!source.instance&&p.element==='lightning'&&b.chargeRound===b.round&&hasOil(s,39))p.damage*=1.5;
  }
}
export function healingBonus(s,source,target,skill,id,item,max){
  if(item&&!target.instance)return itemHealing(s,target,max);
  const b=s.battle;
  if(!source.instance&&!target.instance&&!item&&b?.meal===16&&!b.mealUsed&&abilityCategory(id)==='magic'){
    b.mealUsed=true;return 1.25;
  }
  return 1;
}
export function libraryUse(s,id,skill){
  const loan=running(s).library?.loans[id],type=loan?.book.split('_').at(-1);
  if(loan&&skill===['read_path','holy_light','breathe'][type])(kit(s).trip.read??={})[id]=loan.book;
}

export function choirHeal(g,source,target,skill,id,item,amount){
  const s=g.state;
  if(!amount||source.instance||target.instance||item||!siteFire(s,15)||abilityCategory(id)!=='magic'||!['ally','self'].includes(skill.target))return;
  const candidates=s.members.filter(a=>a!==target.id&&s.actors[a].hp>0).map(a=>({id:a,hp:s.actors[a].hp,max:g.stats(a).hp}));
  const second=candidates.sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
  if(!second)return;
  const gain=Math.min(second.max-second.hp,Math.floor(amount/2));
  s.actors[second.id].hp+=gain;
  if(gain)s.battle?.log.push('七枝燭台で'+g.data.actors[second.id].name+'もHPを'+gain+'回復。');
}
