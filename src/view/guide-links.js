import {abilityCategory} from '../core/ability-category.js';

const guide = new URL('../../labyrinth-guide.html', import.meta.url);
const tables = new URL('../../doc/battle/BATTLE_RULESETS.html', import.meta.url);

export function guideLink(label, section, id) {
  const link = document.createElement('a');
  link.textContent = label;
  link.href = guide.href + '#' + section + (id ? '/' + encodeURIComponent(id) : '');
  return link;
}

export function tableLink(label, filters) {
  const link = document.createElement('a'), url = new URL(tables);
  url.search = new URLSearchParams(filters);
  link.textContent = label;
  link.href = url.href;
  return link;
}

export function abilityKind(id, field) {
  const kind = abilityCategory(id, field) === 'magic' ? 'magic' : 'skill';
  return field ? 'field-' + kind : kind;
}
