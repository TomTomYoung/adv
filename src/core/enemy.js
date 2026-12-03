import {initialMonsterKit} from './monster-loadouts.js';
import {clone} from './expression.js';
export function scaledEnemy(definition,index,scale=1){
  const enemy=clone(definition);
  for(const key of ['hp','str','vit','int'])enemy.stats[key]=Math.max(key==='hp'?1:0,Math.round(enemy.stats[key]*scale));
  const kit=initialMonsterKit(definition,'enemy_'+index);
  if (kit) enemy.monsterKit=kit;
  return {...enemy,instance:`enemy_${index}`,hp:enemy.stats.hp,mp:enemy.stats.mp,statuses:[],guard:false};
}

export function guardCycleLimit(rules) {
  if (!Array.isArray(rules)) return;
  const rule = rules.find(r => r?.skill === 'guard' && r.condition?.op === 'lt' &&
    r.condition.left?.ref === 'self.guardTurns');
  return rule?.condition.right;
}
