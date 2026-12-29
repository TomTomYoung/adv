import {grantLevelText} from './application/ruleset-values.js';
import {portraitList, portraitRanks} from './view/encounter-portraits.js';
import {damageExampleNote, monsterActionEffects} from './application/skill-effects.js';
import {gearStages, guideActor, guideBands, loadGuide, monsterFloorText, monsterLevelRows} from './application/labyrinth-guide.js';
import {conditionText, monsterGroups, monsterInCategory, targetText} from './application/monster-catalog.js';
import {showCatalog} from './labyrinth-catalog.js';
import {showClassGuide} from './labyrinth-class-guide.js';
import {abilityKind} from './core/ability-category.js';
import {guideLink, tableLink} from './view/guide-links.js';
import {STAT_KEYS} from './core/jobs.js';
import {classBattleThresholds} from './core/skill-progression.js';

import {medicineChoices} from './core/medicines.js';
import {trapSkillChoices} from './core/trap-skills.js';
import {MONSTER_HABITS} from './core/monster-habits.js';

const $ = id => document.getElementById(id);
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const option = (select, value, label) => select.add(new Option(label, value));
const range = (a, b) => a === b ? String(a) : a + '〜' + b;
const percent = new Intl.NumberFormat('ja-JP', {style: 'percent', maximumFractionDigits: 1});
const slotNames = {weapon: '武器', armor: '防具', charm: '装飾'};
const image = src => {
  const img = el('img'); img.src = src; img.alt = ''; img.loading = 'lazy'; return img;
};
let data;
let listedFamily;
const familyLabels = {goblin: 'ゴブリン', orc: 'オーク', ogre: 'オーガ', skeleton: 'スケルトン', slime: 'スライム', ant:'蟻', bee:'蜂', weapon:'武器', 'weapon-creature':'武器＋生き物'};
const familyPath = family => family ? 'monsters/' + family : 'monsters';

function fillBandOptions() {
  const common = $('source').value === 'common';
  const select = $('band'), previous = Number(select.value);
  select.replaceChildren();
  option(select, 'all', common ? 'すべてのレベル帯' : 'すべての階');
  for (const {first, last} of guideBands(data, common, $('group-mode').value)) {
    const span = range(first, last);
    option(select, String(first), common ? 'Lv' + span : '地下' + span + '階');
    if (first <= previous && previous <= last) select.value = String(first);
  }
}

function drawGroups() {
  const common = $('source').value === 'common';
  const groups = $('groups');
  groups.replaceChildren();
  groups.classList.toggle('common', common);
  $('probability-note').hidden = common;
  for (const section of guideBands(data, common, $('group-mode').value)) {
    const {first, last, total} = section;
    if ($('band').value !== 'all' && Number($('band').value) !== first) continue;
    const panel = el('article', undefined, 'band'), title = el('div', undefined, 'band-head');
    title.append(el('h3', 'Lv' + range(first, last)), el('small', common ? '共通候補' : '地下' + range(first, last) + '階'));
    panel.append(title);
    // Floor additions come first; the common catalog retains the full roster.
    const added = g => g.override && g.base === 0 && g.weight > 0;
    const rows = common ? section.groups.filter(g => g.minimumLevel <= last) : section.groups
      .filter(g => g.weight > 0)
      .sort((a, b) => Number(b.exclusive) - Number(a.exclusive) || Number(added(b)) - Number(added(a)));
    for (const group of rows) {
      const row = el('div', undefined, 'group'), roster = el('div');
      if (group.name) roster.append(el('strong', group.name + '（フロントライン専用）'));
      roster.append(group.ranks ? portraitRanks(group.ranks) : portraitList(group.members));
      if (common && group.minimumLevel > first) roster.append(el('small', 'Lv' + group.minimumLevel + 'から'));
      if (added(group)) roster.append(el('small', 'この階で追加', 'override'));
      else if (group.override) roster.append(el('small', 'この階の優先設定　重み ' + group.base + ' → ' + group.weight, 'override'));
      const share = common ? '' : percent.format(group.weight / total);
      const rate = el('span', share, 'chance');
      rate.setAttribute('aria-label', '出現率 ' + share);
      const count = el('span', undefined, 'number');
      const performance = tableLink('性能表', {kind:'encounter', mode:$('group-mode').value, id:'band' + section.band.minLevel + '/' + group.id});
      performance.setAttribute('aria-label', group.members.map(m => m.name).join('・') + 'の編成性能表');
      count.append(group.count + '匹', el('br'), performance);
      row.append(roster, count, rate);
      panel.append(row);
    }
    groups.append(panel);
  }
}

function skillLink(id, field = false, filters = {}) {
  const spec = (field ? data.fieldAbilities : data.skills)[id];
  return tableLink(spec.name, {kind:abilityKind(id, field), id, ...filters});
}
function block(title) {
  const div = el('div', undefined, 'block');
  if (title) div.append(el('h4', title));
  return div;
}
function summaryCard(section, id, name, picture, subtitle) {
  const card = el('article', undefined, 'guide-entry');
  const head = el('div', undefined, 'entry-head'), text = el('div'), title = el('h4');
  const link = el('a', name);
  link.href = '#' + section + '/' + id;
  title.append(link);
  text.append(title);
  if (subtitle) text.append(el('small', subtitle));
  head.append(image(picture), text);
  const numbers = el('dl', undefined, 'entry-stats');
  for (const key of STAT_KEYS) {
    const pair = el('div');
    pair.append(el('dt', data.jobProfile.statNames[key]), el('dd'));
    numbers.append(pair);
  }
  card.append(head, numbers, el('p', undefined, 'entry-footer'));
  return card;
}

function updateSummary(card, stats, footer) {
  const values = card.querySelectorAll('dd');
  STAT_KEYS.forEach((key, index) => { values[index].textContent = stats[key]; });
  card.querySelector('.entry-footer').textContent = footer;
}

function drawAllyGrid(level, mode, trainingLevel) {
  const grid = $('ally-grid');
  for (const [id, actor] of Object.entries(data.actors)) {
    const job = actor.initialJob;
    let card = $('ally-card-' + id);
    if (!card) {
      card = summaryCard('allies', id, actor.name, data.assets.images[actor.portrait], data.jobs[job].name);
      card.id = 'ally-card-' + id;
      grid.append(card);
    }
    const {stats, gear} = guideActor(data, id, job, level, mode, trainingLevel);
    updateSummary(card, stats, equipmentText(gear));
  }
}

function filterMonsters() {
  const query = $('monster-search').value.trim().normalize('NFKC').toLowerCase();
  let count = 0;
  for (const group of $('monster-index').querySelectorAll('.monster-category')) {
    let matches = 0;
    for (const card of group.querySelectorAll('.guide-entry')) {
      card.hidden = !card.dataset.search.includes(query);
      if (!card.hidden) matches++;
    }
    group.hidden = matches === 0;
    group.querySelector('h3 small').textContent = String(matches) + '件';
    count += matches;
  }
  $('monster-empty').hidden = count > 0;
}

function fillMonsterList(family) {
  if (family === listedFamily) return;
  if (listedFamily !== undefined) $('monster-search').value = '';
  listedFamily = family;
  $('monster').replaceChildren();
  $('monster-index').replaceChildren();
  const enemies = Object.values(data.enemies).filter(e => monsterInCategory(e,family));
  const extraCategory = ['ant','bee','weapon','weapon-creature'].includes(family);
  const groups = extraCategory ? [[familyLabels[family], enemies.slice().sort((a,b)=>(a.minEncounterLevel??a.levelBand??1)-(b.minEncounterLevel??b.levelBand??1))]] : family
    ? [...new Set(enemies.map(e => e.levelBand))].sort((a, b) => a - b).map(level => {
        const entries = enemies.filter(e => e.levelBand === level);
        return ['Lv' + level + '帯　' + entries[0].breed, entries];
      })
    : monsterGroups(enemies);
  const names = new Set(), duplicates = new Set();
  for (const {name} of enemies) {
    if (names.has(name)) duplicates.add(name);
    names.add(name);
  }
  for (const [category, entries] of groups) {
    const group = el('optgroup');
    group.label = category;
    const section = el('section', undefined, 'monster-category');
    const title = el('h3', category), grid = el('div', undefined, 'guide-grid');
    title.append(el('small', entries.length + '件'));
    section.append(title, grid);
    for (const enemy of entries) {
      const {id, name, sprite, stats, rewards} = enemy;
      const variant = duplicates.has(name) ? id : '';
      group.append(new Option(variant ? name + '（' + variant + '）' : name, id));
      const subtitle = enemy.family ? 'Lv' + enemy.levelBand + '帯　' + enemy.breed : enemy.minEncounterLevel ? 'Lv'+enemy.minEncounterLevel+'から' : variant;
      const card = summaryCard(familyPath(family), id, name, data.assets.images[sprite], subtitle);
      updateSummary(card, stats, rewards.xp + ' EXP　' + rewards.gold + ' G');
      if (variant) card.querySelector('a').setAttribute('aria-label', name + '（' + variant + '）');
      card.dataset.search = (name + ' ' + id + ' ' + (enemy.breed ?? '')).normalize('NFKC').toLowerCase();
      grid.append(card);
    }
    $('monster').append(group);
    $('monster-index').append(section);
  }
  const empty = el('p', '一致する魔物はいません。');
  empty.id = 'monster-empty';
  empty.hidden = true;
  $('monster-index').append(empty);
  filterMonsters();
}

function monsterLevelComparison(rows, enemy) {
  const section = block('千変の迷宮・レベル別比較');
  const note = rows.length > 1 ? ' 括弧内は直前の掲載Lvからの増減です。' : '';
  section.append(el('p', '通常遭遇時の個体Lvは地下の階数と同じです。' + note));
  const scroll = el('div', undefined, 'scroll monster-levels');
  scroll.tabIndex = 0;
  scroll.setAttribute('role', 'region');
  scroll.setAttribute('aria-label', 'レベル別の能力値と習性');
  const table = el('table'), header = table.createTHead().insertRow();
  const trapper = enemy.classSkill === 'family_goblin_5_trapper';
  const turnHabits = enemy.habits?.some(id => MONSTER_HABITS[id].onTurn);
  const columns = ['Lv', ...STAT_KEYS.map(k => data.jobProfile.statNames[k]), turnHabits ? '有効な行動・習性' : '有効な習性'];
  const herbalist=enemy.classSkill==='family_goblin_5_herbalist';
  if (herbalist) columns.push('使う薬');
  if (trapper) columns.push('設置できる罠');
  for (const label of columns) {
    const th = el('th', label);
    th.scope = 'col'; header.append(th);
  }
  const body = table.createTBody();
  for (const [index, row] of rows.entries()) {
    const tr = body.insertRow(), level = el('th', 'Lv' + row.level);
    level.scope = 'row'; tr.append(level);
    for (const key of STAT_KEYS) {
      const cell = tr.insertCell();
      cell.textContent = row.stats[key];
      if (index === 0) continue;
      const delta = row.stats[key] - rows[index - 1].stats[key];
      if (delta) cell.append(el('small', ' (' + (delta > 0 ? '+' : '−') + Math.abs(delta) + ')'));
    }
    tr.insertCell().textContent = row.habits.map(id => MONSTER_HABITS[id].name).join('、') || 'なし';
    if (herbalist) tr.insertCell().textContent=medicineChoices(data,row.level).map(id=>data.skills[id].name).join('、');
    if (trapper) {
      const names = trapSkillChoices(data, row.level).map(id => data.skills[id].name.split('・')[0]);
      tr.insertCell().textContent = [...new Set(names)].join('、') || 'なし';
    }
  }
  scroll.append(table); section.append(scroll);
  return section;
}

function drawMonster(id) {
  const enemy = data.enemies[id];
  const card = el('article', undefined, 'card');
  const header = el('div', undefined, 'card-head'), heading = el('div');
  heading.append(el('h3', enemy.name), tableLink(enemy.name + 'の性能表', {kind:'enemy', id:enemy.species ?? id}));
  if (enemy.family) heading.append(el('small', 'Lv' + enemy.levelBand + '帯　' + enemy.breed));
  if (enemy.description) heading.append(el('p', enemy.description));
  if (enemy.role) heading.append(el('p', enemy.role));
  if (enemy.appearance) heading.append(el('p', enemy.appearance));
  header.append(image(data.assets.images[enemy.sprite]), heading);

  const parameters = block('基礎能力'), stats = el('dl', undefined, 'stats');
  for (const key of STAT_KEYS) {
    const cell = el('div');
    cell.append(el('dt', data.jobProfile.statNames[key]), el('dd', String(enemy.stats[key])));
    stats.append(cell);
  }
  parameters.append(stats);
  const rewards = block('報酬・宝箱');
  const loot = el('p', enemy.rewards.gold + 'G ／ ' + enemy.rewards.xp + 'EXP　宝箱　');
  if (enemy.drop?.chance) loot.append(tableLink(data.items[enemy.drop.item].name, {kind:'item', id:enemy.drop.item}), '（' + percent.format(enemy.drop.chance) + '）');
  else loot.append('なし');
  rewards.append(loot);
  const affinity = block('属性倍率');
  const elements = {physical:'物理', magic:'魔力', fire:'炎', ice:'氷', lightning:'雷', water:'水', light:'光', earth:'地',wind:'風', dark:'闇'};
  const modified = Object.entries(enemy.resist ?? {}).filter(([,rate]) => rate !== 1);
  affinity.append(el('p', modified.length
    ? modified.map(([key, rate]) => (elements[key] ?? key) + ' ×' + rate).join(' ／ ') + '　その他 ×1'
    : '全属性 ×1'));
  const actions = block('行動と使用条件'), list = el('ol');
  const habits = block('習性');
  for (const id of enemy.habits ?? []) {
    const habit = MONSTER_HABITS[id];
    const name = tableLink(habit.name, {kind:'habit', mode:'frontline', id});
    if (habit.onTurn) {
      const item = el('li');
      item.append(name, el('p', habit.description));
      list.append(item);
    } else habits.append(name, el('p', habit.description));
  }
  for (const rule of [...enemy.ai].sort((a, b) => b.priority - a.priority)) {
    const skill = data.skills[rule.skill];
    const item = el('li');
    const name = el('strong');
    name.append(skillLink(rule.skill));
    item.append(name, el('small', 'MP' + skill.mp, 'tag'));
    if (enemy.classSkill !== rule.skill || enemy.actionMode === 'rules')
      item.append(el('p', conditionText(rule.condition, data) + ' ／ 対象　' + targetText(rule, skill)));
    for (const line of monsterActionEffects(data, enemy, rule.skill)) item.append(el('p', line));
    list.append(item);
  }
  actions.append(el('small', damageExampleNote), list);
  const detail = block(), link = el('a', '出現場所・遭遇条件の詳細');
  link.href = 'https://github.com/TomTomYoung/adv/blob/master/doc/battle/MONSTER_CATALOG.md#monster-' + id;
  const sections = guideBands(data, false, 'frontline');
  const floors = monsterFloorText(sections, id);
  if (floors) detail.append(el('p', '千変の迷宮　' + floors));
  detail.append(link);
  card.append(header, parameters);
  const levels = monsterLevelRows(data, sections, id);
  if (levels.length) card.append(monsterLevelComparison(levels, enemy));
  card.append(rewards, affinity);
  if (!enemy.habits?.some(id => !MONSTER_HABITS[id].onTurn)) habits.append(el('p', 'なし'));
  card.append(actions, habits, detail);
  $('monster-sheet').replaceChildren(card);
}
function drawActor(id, job, level, mode, trainingLevel) {
  const def = data.actors[id], row = guideActor(data, id, job, level, mode, trainingLevel);
  const card = el('article', undefined, 'card'), header = el('div', undefined, 'card-head'), heading = el('div');
  const profession = el('p', '育成職　');
  profession.append(guideLink(data.jobs[job].name, 'classes', job), '（人物Lv1から継続）');
  heading.append(el('h3', def.name + '　人物Lv' + level), profession, el('p','クラスLv'+row.classLevel+'（実戦'+row.classBattles+'回を想定）'));
  if (Object.keys(data.jobProfile.personalSkills[id] ?? {}).length)
    heading.append(tableLink(def.name + 'のキャラスキル表', {kind:'abilities', source:'personal', owner:id}));
  header.append(image(data.assets.images[def.portrait]), heading);
  const params = block(), stats = el('dl', undefined, 'stats');
  for (const key of STAT_KEYS) {
    const cell = el('div'), value = el('dd', String(row.stats[key]));
    const delta = row.stats[key] - row.base[key];
    value.append(el('small', '素 ' + row.base[key] + (delta ? '　装備 ' + (delta > 0 ? '+' : '') + delta : '')));
    cell.append(el('dt', data.jobProfile.statNames[key]), value); stats.append(cell);
  }
  params.append(stats);
  const gear = block('想定装備'), kit = el('div', undefined, 'kit');
  for (const [slot, label] of Object.entries(slotNames)) {
    const item = data.items[row.gear.equipment[slot]], part = el('span');
    part.append(el('small', label, 'tag'), item ? tableLink(item.name, {kind:'item', id:row.gear.equipment[slot]}) : 'なし'); kit.append(part);
  }
  gear.append(kit);
  if (mode === 'auto') gear.append(el('p', '攻略想定はLv1〜2が初期装備、Lv3〜5が町の店売り、Lv6〜10が第1段階、Lv11以降が第2段階です。'));
  if (row.gear.requirement) gear.append(el('p', '武器の解放条件　' + row.gear.requirement));
  if (mode !== 'none' && row.gear.stage !== 'none') gear.append(el('p', job === def.initialJob
    ? '武器種と防具はクエスト試遊の人物別装備に準拠します。' : '転職時は、育成職が装備できる武器・防具を想定しています。'));
  const skills = block('指定した人物Lv・クラスLvで習得するスキル');
  for (const [label, grants] of [['戦闘', row.grants.filter(g => g.api === 'battle.skill')], ['探索', row.grants.filter(g => g.api !== 'battle.skill')]]) {
    const group = el('div', undefined, 'skillrow'), list = el('div', undefined, 'skills');
    group.append(el('strong', label, 'tag'));
    for (const g of grants.slice().sort((a,b) => (a.classLevel??a.level) - (b.classLevel??b.level))) {
      const item = el('span');
      let filters = {};
      if (Object.hasOwn(data.jobProfile.personalSkills[id] ?? {}, g.skill)) filters = {source:'personal', owner:id};
      else if (data.jobs[job].grants.some(grant => grant.skill === g.skill)) filters = {source:'class', owner:job};
      item.append(el('small', grantLevelText(g), 'tag'), skillLink(g.skill, g.api !== 'battle.skill', filters));
      list.append(item);
    }
    if (!grants.length) list.append(el('span', 'なし'));
    group.append(list); skills.append(group);
  }
  const purchases = Object.entries(data.expedition.products).filter(([,p]) => p.jobs.includes(job));
  if (purchases.length) {
    const purchase = el('p', '技能店で別途習得　');
    purchases.forEach(([key], index) => {
      if (index) purchase.append('、');
      purchase.append(skillLink(key, !Object.hasOwn(data.skills, key), {source:'training', owner:job}));
    });
    skills.append(purchase);
  }
  card.append(header, params, gear, skills);
  $('sheet').replaceChildren(card);
}

function equipmentText(gear) {
  return Object.values(gear.equipment).map(id => data.items[id].name).join('・') || '装備なし';
}
function drawGrowth(id, job, selected, mode, trainingLevel) {
  const container = $('growth');
  if (!$('levels').open) return;
  const scroll = el('div', undefined, 'scroll'), table = el('table'), head = table.createTHead().insertRow();
  scroll.tabIndex = 0; scroll.setAttribute('aria-label', 'レベルごとの成長一覧');
  table.createCaption().textContent = data.actors[id].name + '・' + data.jobs[job].name + ' クラスLv'+trainingLevel+'固定／装備込みの能力値';
  for (const label of ['人物Lv', ...STAT_KEYS.map(k => data.jobProfile.statNames[k]), '想定装備', '人物Lvで解放される技能']) {
    const th = el('th', label); th.scope = 'col'; head.append(th);
  }
  const body = table.createTBody();
  for (let level = 1; level <= data.system.maxLevel; level++) {
    const row = guideActor(data, id, job, level, mode, trainingLevel);
    const tr = body.insertRow(), th = el('th', String(level)); th.scope = 'row'; tr.append(th);
    if (level === selected) tr.classList.add('picked');
    for (const k of STAT_KEYS) tr.insertCell().textContent = row.stats[k];
    tr.insertCell().textContent = equipmentText(row.gear);
    const learned = row.grants.filter(grant => grant.level === level && (!grant.classLevel || grant.level > 1));
    tr.insertCell().textContent = learned.map(grant =>
      (grant.api === 'battle.skill' ? data.skills : data.fieldAbilities)[grant.skill].name
    ).join('、') || '―';
  }
  scroll.append(table);
  container.replaceChildren(scroll);
}

function refreshAlly() {
  const input = $('level');
  const level = input.valueAsNumber;
  if (!Number.isInteger(level) || level < 1 || level > data.system.maxLevel) return;
  const trainingLevel=$('class-level').valueAsNumber;
  if(!Number.isInteger(trainingLevel)||trainingLevel<1||trainingLevel>classBattleThresholds(data).length)return;
  const mode = $('gear').value;
  if ($('ally-detail').hidden) {
    drawAllyGrid(level, mode, trainingLevel);
    return;
  }
  const id = $('actor').value, job = $('job').value;
  drawActor(id, job, level, mode, trainingLevel);
  drawGrowth(id, job, level, mode, trainingLevel);
}
function changeActor() {
  const initial = data.actors[$('actor').value].initialJob;
  const jobs = $('job');
  jobs.replaceChildren();
  for (const [key, job] of Object.entries(data.jobs)) option(jobs, key, job.name + (key === initial ? '（初期職）' : ''));
  jobs.value = initial;
}
function referenceTable(container, headings, rows) {
  const table=el('table'), header=table.createTHead().insertRow(), body=table.createTBody();
  for(const title of headings){const cell=el('th',title);cell.scope='col';header.append(cell);}
  for(const values of rows){
    const row=body.insertRow();
    for(const value of values)row.insertCell().append(value);
  }
  $(container).replaceChildren(table);
}
function drawBattleReferences(){
  const levels=data.jobProfile.personalSkills;
  const traps=trapSkillChoices(data,data.system.maxLevel).sort((a,b)=>levels.nio[a]-levels.nio[b]);
  referenceTable('trap-table',['習得Lv','罠','発動条件','発動時の効果'],traps.map(id=>{
    const skill=data.skills[id];
    const [condition,reward]=skill.description.replace(/^1手で設置。| 設置者につき1基、1回発動。$/g,'').split(' → ');
    return [levels.nio[id],skillLink(id),condition,reward??''];
  }));
  referenceTable('medicine-table',['習得Lv','薬','主効果','副作用・発動条件'],medicineChoices(data,data.system.maxLevel).map(id=>{
    const skill=data.skills[id];
    const [main,side]=skill.description.split(' 副作用：');
    return [levels.toma[id],skillLink(id),main,side??''];
  }));
}
function switchPage(event) {
  const [section, key, child] = location.hash.slice(1).split('/');
  const family = section === 'monsters' && Object.hasOwn(familyLabels, key ?? '') ? key : '';
  const entryId = family ? child : key;
  const pages = ['allies', 'monsters', 'enemies', 'classes', 'weapons', 'skills', 'traps', 'medicines'];
  const active = pages.includes(section) ? section : 'allies';
  for (const id of pages) {
    $(id).hidden = id !== active;
    $('nav-' + id).setAttribute('aria-current', id === active ? 'page' : 'false');
  }
  if (active === 'weapons' || active === 'skills') return showCatalog(data, active, key, event);
  if (active === 'classes') showClassGuide(data, key, child, event);
  if (active === 'enemies' && !$('groups').childElementCount) { fillBandOptions(); drawGroups(); }
  if (['traps', 'medicines'].includes(active) && !$('trap-table').childElementCount) drawBattleReferences();
  if (!['allies','monsters'].includes(active)) return;
  const allies = active === 'allies';
  if (!allies) {
    fillMonsterList(family);
    $('monsters-back').href = '#' + familyPath(family);
    $('monsters-back').textContent = (familyLabels[family] ?? '魔物') + '一覧に戻る';
    for (const link of document.querySelectorAll('.monster-families a')) {
      link.setAttribute('aria-current', link.dataset.family === family ? 'page' : 'false');
    }
  }
  const detail = Object.hasOwn(allies ? data.actors : data.enemies, entryId ?? '') &&
    monsterInCategory(data.enemies[entryId],family);
  const select = $(allies ? 'actor' : 'monster');
  const fromAllyGrid = allies && $('ally-detail').hidden;
  select.closest('label').hidden = !detail;
  $(active + '-back').hidden = !detail;
  $(allies ? 'ally-grid' : 'monster-index').hidden = detail;
  $(allies ? 'ally-detail' : 'monster-sheet').hidden = !detail;
  if (allies) {
    $('job').closest('label').hidden = !detail;
    if (detail && (fromAllyGrid || select.value !== entryId)) {
      select.value = entryId;
      changeActor();
    }
    refreshAlly();
  } else {
    $('monster-search-label').hidden = detail;
    if (detail) {
      select.value = entryId;
      drawMonster(entryId);
    }
  }
  if (!event) return;
  const previousHash = new URL(event.oldURL).hash;
  const [previous, previousId] = previousHash.slice(1).split('/');
  if (!detail && previous === active && previousId) {
    const index = $(allies ? 'ally-grid' : 'monster-index');
    const link = Array.from(index.querySelectorAll('a')).find(a => a.hash === previousHash);
    if (link && link.getClientRects().length) link.focus();
  } else if (detail && document.activeElement !== select) {
    $(allies ? 'ally-title' : 'monster-title').focus();
  }
}
async function init() {
  data = await loadGuide();
  for (const [key, def] of Object.entries(data.actors)) option($('actor'), key, def.name);
  for (const [key, label] of Object.entries(gearStages)) option($('gear'), key, label);
  $('monster-search').addEventListener('input', filterMonsters);
  $('monster').addEventListener('change', () => { location.hash = familyPath(listedFamily) + '/' + $('monster').value; });
  $('level').max = data.system.maxLevel;
  $('class-level').max=classBattleThresholds(data).length;
  $('group-mode').addEventListener('change', () => { fillBandOptions(); drawGroups(); });
  $('source').addEventListener('change', () => { fillBandOptions(); drawGroups(); });
  $('band').addEventListener('change', drawGroups);
  $('actor').addEventListener('change', () => {
    changeActor();
    location.hash = 'allies/' + $('actor').value;
  });
  $('job').addEventListener('change', refreshAlly);
  $('gear').addEventListener('change', refreshAlly); $('level').addEventListener('input', refreshAlly);
  $('level').addEventListener('change', () => {
    const input = $('level');
    input.value = Math.min(data.system.maxLevel, Math.max(1, Math.trunc(input.valueAsNumber) || 1));
    refreshAlly();
  });
  $('class-level').addEventListener('input',refreshAlly);
  $('class-level').addEventListener('change',()=>{const input=$('class-level');input.value=Math.min(classBattleThresholds(data).length,Math.max(1,Math.trunc(input.valueAsNumber)||1));refreshAlly();});
  $('levels').addEventListener('toggle', refreshAlly);
  window.addEventListener('hashchange', switchPage);
  switchPage(); $('status').hidden = true;
}
init().catch(error => { $('status').textContent = '図鑑を読み込めませんでした。' + error.message; });
