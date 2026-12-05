import {classSkillExampleNote, classSkillPreview} from './application/class-skill-preview.js';
import {passiveText} from './application/job-passives.js';
import {frontlineWeaponRange} from './core/frontline-targeting.js';
import {lessonPrice} from './core/expedition.js';
import {grantLevelText, rangeText, weapons} from './application/ruleset-values.js';
import {abilityKind} from './core/ability-category.js';
import {guideLink, tableLink} from './view/guide-links.js';

const kindNames = {skill:'戦闘スキル', magic:'戦闘魔法', 'field-skill':'探索スキル', 'field-magic':'探索魔法'};

const slotNames = {weapon:'武器', armor:'防具', charm:'装飾'};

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

function comparisonTable(id, label, columns, rows) {
  const table = node('table'), header = table.createTHead().insertRow(), body = table.createTBody();
  table.id = id;
  table.setAttribute('aria-label', label);
  for (const title of columns) {
    const cell = node('th', title);
    cell.scope = 'col';
    header.append(cell);
  }
  for (const [link, ...values] of rows) {
    const row = body.insertRow(), name = node('th');
    name.scope = 'row';
    name.append(link);
    row.append(name, ...values.map(value => node('td', value)));
  }
  const scroll = node('div', undefined, 'scroll class-table');
  scroll.tabIndex = 0;
  scroll.setAttribute('role', 'region');
  scroll.setAttribute('aria-label', label + 'のスクロール領域');
  scroll.append(table);
  return scroll;
}

function skillTable(data, job) {
  const rows = [...job.grants].sort((a, b) => (a.classLevel ?? a.level) - (b.classLevel ?? b.level)).map(grant => {
    const id = grant.skill, field = grant.api !== 'battle.skill', kind = abilityKind(id, field);
    const spec = (field ? data.fieldAbilities : data.skills)[id];
    return [tableLink(spec.name, {kind, id, source:'class', owner:job.id}), classSkillPreview(data, grant), grantLevelText(grant), kindNames[kind], spec.mp];
  });
  return comparisonTable('class-skills', 'クラススキル', ['技能名', '対象・効果の目安', '習得条件', '種別', '消費MP'], rows);
}

function equipmentTable(data, job) {
  const stats = Object.entries(data.jobProfile.statNames), rows = [];
  for (const [slot, label] of Object.entries(slotNames)) {
    for (const [id, item] of Object.entries(data.items)) {
      if (item.slot !== slot || !job.equipment[slot].includes(item.equipmentType)) continue;
      const bonuses = stats.map(([key]) => {
        const amount = item.stats?.[key] ?? 0;
        return amount > 0 ? '+' + amount : amount;
      });
      let range = '—';
      if (slot === 'weapon') {
        const [min, max] = frontlineWeaponRange(data, item.equipmentType);
        range = rangeText({min, max});
      }
      const sale = data.shops.goods.find(good => good.item === id);
      rows.push([tableLink(item.name, {kind:'item', id}), label, weapons[item.equipmentType],
        ...bonuses, range, sale ? sale.price + 'G' : '店売りなし']);
    }
  }
  const details = node('details');
  details.open = true;
  details.append(node('summary', '装備品の性能表（' + rows.length + '件）'),
    comparisonTable('class-equipment', '装備品の性能表', ['装備名', '部位', '種類', ...stats.map(([, label]) => label),
      '通常攻撃の射程（フロントライン）', '店頭基本価格'], rows));
  return details;
}

function lessonRequirements(data, product) {
  const conditions = [product.tier === 1 ? '給油設備を修理' : '中継設備を起動'];
  if (product.unlockTier) {
    const example = product.unlockTier === 1 ? '篝火4Fの給油設備を修理' : '篝火7Fの中継を起動';
    conditions.push('販売段階' + product.unlockTier + '以上（例：' + example + '）');
  }
  if (product.requiresCamp) {
    const camp = data.expedition.camps.find(c => c.id === product.requiresCamp);
    conditions.push(camp.name + (product.requiresRelay ? 'の中継を起動' : 'を修理'));
  }
  return conditions.join('／');
}

function lessonTable(data, job) {
  const rows = [];
  for (const [id, product] of Object.entries(data.expedition.products)) {
    if (!product.jobs.includes(job.id)) continue;
    const field = !Object.hasOwn(data.skills, id), kind = abilityKind(id, field);
    const spec = (field ? data.fieldAbilities : data.skills)[id];
    const costs = [1, 2, 3].map(level =>
      level === 1 || spec.levels?.[level] ? lessonPrice(product, level) + '個' : '—');
    rows.push([tableLink(spec.name, {kind, id, source:'training', owner:job.id}), kindNames[kind],
      spec.weaponTypes.map(type => weapons[type]).join('・'), spec.mp, ...costs,
      spec.description.replace(/^MP\d+。/, ''), lessonRequirements(data, product)]);
  }
  if (!rows.length) return node('p', 'このクラス向けの教習はありません。');
  return comparisonTable('class-lessons', '技能店で習得できるスキル', ['技能名', '種別', '必要武器', '消費MP（Lv1）',
    'Lv1の技能宝石', 'Lv2の技能宝石', 'Lv3の技能宝石', '効果（Lv1）', '販売の解放条件'], rows);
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
  const equip = Object.entries(slotNames).map(([slot, label]) =>
    node('p', label + '　' + (job.equipment[slot].map(type => weapons[type]).join('・') || 'なし')));
  const all = tableLink(job.name + 'のスキル性能表', {kind:'abilities', source:'class', owner:job.id});
  card.append(head, section('在職中の特性', node('p', passiveText(job.passives).join(' ／ ') || 'なし')),
    section('人物Lvが1上がるごとの成長', growth, node('small', '小数は累積し、合計の整数部分が能力に加算されます。')),
    section('装備できる種類', ...equip, equipmentTable(data, job)), section('クラススキル', all, node('p', classSkillExampleNote, 'note'), skillTable(data, job)));
  card.append(section('技能店で習得', lessonTable(data, job)));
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
