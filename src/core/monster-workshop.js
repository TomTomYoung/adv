import {monsterWeaponType} from './monster-equipment.js';
import {scaledEnemy} from './enemy.js';
import {battleAlive} from './frontline-lifecycle.js';
import {passHealing} from './battle-trap-effects.js';
import {recordDefeated} from './records.js';

export const drumLimit = 3;

export function drumStats(stats, stacks) {
  return Object.fromEntries(Object.entries(stats).map(([key, value]) =>
    [key, Math.floor(value * (100 + 20 * stacks) / 100)]));
}

export function beatDrum(engine, drummer, allies) {
  const b = engine.state.battle;
  for (const ally of allies) {
    if ((ally.drumStacks ?? 0) >= drumLimit) continue;
    const base = scaledEnemy(engine.data.enemies[ally.id], 0, b.enemyScale ?? 1).stats;
    ally.drumStacks = (ally.drumStacks ?? 0) + 1;
    ally.stats = drumStats(base, ally.drumStacks);
    if(ally.darkBoost)for(const key of Object.keys(ally.stats))ally.stats[key]*=2;
    b.log.push(drummer.name + 'の骨太鼓。' + ally.name + 'の全能力が上がった（' + ally.drumStacks + '/3）。通常攻撃に専念する。');
  }
}

const techniques = {
  shield:'forge_crush', hammer:'forge_crush', tool:'forge_crush', staff:'forge_crush',
  bow:'forge_volley', thrown:'forge_volley', fan:'forge_volley',
  spear:'forge_pierce', dagger:'forge_pierce'
};

export function forgeTechnique(engine, unit) {
  const type = monsterWeaponType(engine, unit);
  if (type) return techniques[type] ?? 'forge_twin';
  if (unit.monsterKit?.role === 'living_blade') return 'forge_twin';
  if (unit.armoryForm === 'bearer' && unit.monsterKit?.piece?.at === unit.instance) return 'forge_crush';
}

export function reforge(engine, smith, unit) {
  const id = unit && forgeTechnique(engine,unit);
  if (!id || unit === smith || unit.forgedBy || !battleAlive(engine.state,unit)) return false;
  unit.forgedBy = smith.instance;
  engine.state.battle.log.push(smith.name + 'は' + unit.name + 'の武具を打ち直した。' + engine.data.skills[id].name + 'を使えるようになった。');
  return true;
}

export function eatHoney(engine, bear) {
  if (bear.hp * 2 > bear.stats.hp) return false;
  const s = engine.state;
  const honey = s.battle.enemies.find(u => u.classSkill === 'family_slime_5_honey' && battleAlive(s,u));
  if (!honey) return false;
  honey.hp = 0;
  recordDefeated(engine, false, bear);
  const restored = passHealing(engine,bear,bear,Math.ceil(bear.stats.hp / 2),bear.stats.hp);
  bear.hp += restored;
  s.battle.log.push(bear.name + 'は' + honey.name + 'を食べ、HPが' + restored + '回復した。');
  return true;
}
