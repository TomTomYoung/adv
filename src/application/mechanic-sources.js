import {abilityKind} from '../core/ability-category.js';
import {percent} from './ruleset-values.js';

// A skill level can replace either its target effects or its self effects.
export function mechanicSources(data) {
  const sources = new Map();
  function add(key, source) {
    if (!sources.has(key)) sources.set(key, []);
    sources.get(key).push(source);
  }
  for (const [id, skill] of Object.entries(data.fieldAbilities)) {
    add(skill.api, {id, kind:abilityKind(id, true), name:skill.name});
  }
  for (const [id, skill] of Object.entries(data.skills)) {
    const max = skill.maxSkillLevel ?? (skill.levels || skill.levelUp ? 3 : 1);
    const found = new Map();
    function record(key, level, note = '') {
      if (!found.has(key)) found.set(key, new Map());
      const notes = found.get(key);
      if (!notes.has(note)) notes.set(note, new Set());
      notes.get(note).add(level);
    }
    let spec = skill;
    for (let level = 1; level <= max; level++) {
      spec = {...spec, ...skill.levels?.[level]};
      for (const group of ['effects', 'selfEffects']) {
        for (const effect of spec[group] ?? []) {
          record('action/' + effect.type, level);
          if (effect.buff) record('buff/' + effect.buff, level);
          const status = {stun:'stun', guard:'guarded'}[effect.type] ??
            (['status', 'medicine'].includes(effect.type) && effect.status);
          if (!status) continue;
          const who = group === 'selfEffects' || spec.target === 'self' ? '自身' :
            ['enemy', 'all_enemies'].includes(spec.target) ? '命中後' : '対象';
          const notes = [who + ' ' + percent(effect.chance ?? 1)];
          if (effect.breakGuard) notes.push('防御中のみ');
          if (effect.level > 1) notes.push('状態Lv' + effect.level);
          if (effect.count > 1) notes.push(effect.count + '手');
          if (effect.duration?.turns) notes.push(effect.duration.turns + '巡');
          record('status/' + status, level, notes.join('・'));
        }
      }
    }
    for (const [key, notes] of found) {
      const note = [...notes].map(([text, levels]) => {
        const rank = levels.size < max ? '技能Lv' + [...levels].join('・') : '';
        return [rank, text].filter(Boolean).join(' ');
      }).filter(Boolean).join(' ／ ');
      add(key, {id, kind:abilityKind(id), name:skill.name, ...(note && {note})});
    }
  }
  return sources;
}
