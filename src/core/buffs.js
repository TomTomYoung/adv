// Battle-only modifiers keep their provenance; definitions are never mutated.
export const unitKey=unit=>unit.instance?`enemy:${unit.instance}`:`actor:${unit.id}`;
export function buffStats(data,battle,target,base){
  const stats={...base};
  for(const key of ['str','vit','agi','int']){
    let up=1,down=1;
    for(const entry of battle?.buffs??[]){
      if(entry.target!==target||entry.remaining<=0)continue;
      const factor=data.buffs[entry.id].stats[key]??1;
      up=Math.max(up,factor);down=Math.min(down,factor);
    }
    stats[key]=Math.max(0,Math.floor(stats[key]*up*down));
  }
  return stats;
}
export function buffResistance(data,battle,target,element){
  let result=1;
  for(const entry of battle?.buffs??[])if(entry.target===target&&entry.remaining>0)result=Math.min(result,data.buffs[entry.id].resist[element]??1);
  return result;
}
export function addBuff(engine,id,target,source,skill){
  const b=engine.state.battle,def=engine.data.buffs[id];
  if(!def||!b)throw new Error(`未登録の戦闘補正: ${id}`);
  const origin=source.instance?{sourceEnemy:source.instance}:{sourceActor:source.id,sourceJob:source.job};
  const record={id,target:unitKey(target),...origin,sourceSkill:skill,remaining:def.turns};
  const at=b.buffs.findIndex(x=>x.id===id&&x.target===record.target);
  if(at<0)b.buffs.push(record);else b.buffs[at]=record;
}
export const actionBuffs=(data,battle,target)=>(battle?.buffs??[]).filter(b=>b.target===target&&data.buffs[b.id].consume==='next_action');
export const actionPower=(data,battle,target)=>Math.max(1,...actionBuffs(data,battle,target).map(b=>data.buffs[b.id].physicalPower??1));
const parryBuffs=new Set(['exp_parry80','exp_parry70','weapon_cut_guard']);
export function consumePhysicalHitRate(data,battle,target,active=battle,onParry){
  const buffs=(active?.buffs??[]).filter(b=>b.target===target&&data.buffs[b.id].consume==='physical_hit'),rate=Math.min(1,...buffs.map(b=>data.buffs[b.id].physicalTaken??1));
  if(battle)battle.buffs=battle.buffs.filter(b=>!buffs.includes(b));
  if(onParry && rate<1 && buffs.some(b=>parryBuffs.has(b.id) && data.buffs[b.id].physicalTaken===rate))onParry();
  return rate;
}
export function takePhysicalHit(data,battle,target,damage,active=battle){
  if(damage<=0)return damage;
  const rate=consumePhysicalHitRate(data,battle,target,active);
  return Math.max(1,Math.floor(damage*rate));
}
export function tickBuffs(battle,data,phase='round_end'){
  // Movement binds last through the next automatic advance, then expire before
  // that round's first action. Other buffs retain their existing round-end clock.
  battle.buffs=battle.buffs.map(b=>{const d=data?.buffs[b.id],tick=d?.consume!=='next_action'&&(Boolean(d?.blocksMovement)===(phase==='after_advance'));return {...b,remaining:b.remaining-(tick?1:0)};}).filter(b=>b.remaining>0);
  if(phase==='round_end')battle.covers=battle.covers.map(b=>({...b,remaining:b.remaining-1})).filter(b=>b.remaining>0);
}
export function buffView(data,battle,target){
  return (battle?.buffs??[]).filter(b=>b.target===target).map(b=>({id:b.id,name:data.buffs[b.id].name,remaining:b.remaining,...(data.buffs[b.id].consume==='next_action'?{untilNextAction:true}:{}),sourceActor:b.sourceActor,sourceJob:b.sourceJob}));
}

export function movementBlockReason(data,battle,unit){
 const entry=(battle?.buffs??[]).find(b=>b.target===unitKey(unit)&&b.remaining>0&&data?.buffs?.[b.id]?.blocksMovement);
 return entry?`${data.buffs[entry.id].name}の間は移動できません。`:null;
}
export function buffAccuracy(data,battle,unit,base){
 if(battle?.mode!=='classic')return base;
 const penalty=Math.max(0,...(battle.buffs??[]).filter(b=>b.target===unitKey(unit)&&b.remaining>0).map(b=>data.buffs[b.id].classicAccuracyPenalty??0));
 return Math.max(0,base-penalty);
}
