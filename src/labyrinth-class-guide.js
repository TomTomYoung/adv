import {passiveText} from './application/job-passives.js';
import {weapons} from './application/ruleset-values.js';
import {abilityKind} from './core/ability-category.js';
import {guideLink, tableLink} from './view/guide-links.js';

const kindNames = {skill:'戦闘スキル', magic:'戦闘魔法', 'field-skill':'探索スキル', 'field-magic':'探索魔法'};

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function section(title, ...children) {
  const block = node('section', undefined, 'block');
  block.append(node('h4', title), ...children);
  return block;
}

function skillTable(data, job) {
  const table = node('table'), header = table.createTHead().insertRow(), body = table.createTBody();
  for (const title of ['技能名', '習得Lv', '種別', '消費MP']) {
    const cell = node('th', title);
    cell.scope = 'col';
    header.append(cell);
  }
  for (const grant of [...job.grants].sort((a, b) => a.level - b.level)) {
    const id = grant.skill, field = grant.api !== 'battle.skill', kind = abilityKind(id, field);
    const spec = (field ? data.fieldAbilities : data.skills)[id];
    const row = body.insertRow(), name = node('th');
    name.scope = 'row';
    name.append(tableLink(spec.name, {kind, id, source:'class', owner:job.id}));
    row.append(name, node('td', grant.level), node('td', kindNames[kind]), node('td', spec.mp));
  }
  const scroll = node('div', undefined, 'scroll');
  scroll.append(table);
  return scroll;
}

function classSheet(data, job) {
  const card = node('article', undefined, 'card'), head = node('div', undefined, 'card-head');
  const heading = node('div');
  heading.append(node('h3', job.name), node('p', job.role), node('p', job.limitation));
  head.append(heading);
  const growth = node('dl', undefined, 'stats');
  for (const [key, label] of Object.entries(data.jobProfile.statNames)) {
    const pair = node('div');
    pair.append(node('dt', label), node('dd', '+' + job.growth[key]));
    growth.append(pair);
  }
  const equip = Object.entries({weapon:'武器', armor:'防具', charm:'装飾'}).map(([slot, label]) =>
    node('p', label + '　' + (job.equipment[slot].map(type => weapons[type]).join('・') || 'なし')));
  const gear = node('details'), gearList = node('ul');
  for (const [id, item] of Object.entries(data.items)) {
    if (!job.equipment[item.slot]?.includes(item.equipmentType)) continue;
    const row = node('li');
    row.append(tableLink(item.name, {kind:'item', id}));
    gearList.append(row);
  }
  gear.append(node('summary', '装備品の性能表（' + gearList.childElementCount + '件）'), gearList);
  const all = tableLink(job.name + 'のスキル性能表', {kind:'abilities', source:'class', owner:job.id});
  card.append(head, section('在職中の特性', node('p', passiveText(job.passives).join(' ／ ') || 'なし')),
    section('人物Lvが1上がるごとの成長', growth, node('small', '小数は累積し、合計の整数部分が能力に加算されます。')),
    section('装備できる種類', ...equip, gear), section('クラススキル', all, skillTable(data, job)));
  const lessons = node('ul');
  for (const [id, product] of Object.entries(data.expedition.products)) {
    if (!product.jobs.includes(job.id)) continue;
    const field = !Object.hasOwn(data.skills, id), spec = (field ? data.fieldAbilities : data.skills)[id];
    const item = node('li');
    item.append(tableLink(spec.name, {kind:abilityKind(id, field), id, source:'training', owner:job.id}),
      '（初回 宝石' + product.price + '個）');
    lessons.append(item);
  }
  if (lessons.childElementCount) card.append(section('技能店で習得', lessons));
  const actors = node('div', undefined, 'guide-links');
  for (const [id, actor] of Object.entries(data.actors)) {
    if (actor.initialJob === job.id) actors.append(guideLink(actor.name, 'allies', id));
  }
  if (!actors.childElementCount) actors.textContent = '該当なし';
  card.append(section('このクラスで加入する仲間', actors));
  return card;
}

export function showClassGuide(data, id, itemId, event) {
  const grid = document.getElementById('class-grid'), sheet = document.getElementById('class-sheet');
  const detail = Object.hasOwn(data.jobs, id ?? '');
  const item = id === 'equipment' && Object.hasOwn(data.items, itemId ?? '') ? data.items[itemId] : null;
  const equipped = Boolean(item?.slot);
  const title = document.getElementById('class-title');
  title.textContent = equipped ? item.name + 'を装備できるクラス' : 'クラス図鑑';
  grid.hidden = detail;
  sheet.hidden = !detail;
  document.getElementById('classes-back').hidden = !detail && !equipped;
  if (detail) sheet.replaceChildren(classSheet(data, data.jobs[id]));
  else {
    grid.replaceChildren();
    for (const job of Object.values(data.jobs)) {
      if (equipped && !job.equipment[item.slot].includes(item.equipmentType)) continue;
      const card = node('article', undefined, 'guide-entry'), head = node('div', undefined, 'entry-head');
      const title = node('h3');
      title.append(guideLink(job.name, 'classes', job.id));
      head.append(title);
      card.append(head, node('p', job.role), node('p', job.equipment.weapon.map(type => weapons[type]).join('・'), 'entry-footer'));
      grid.append(card);
    }
  }
  if (event) {
    const previous = new URL(event.oldURL).hash;
    const back = !detail && Array.from(grid.querySelectorAll('a')).find(link => link.hash === previous);
    (back || document.getElementById('class-title')).focus();
  }
}
