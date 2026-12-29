import {habitActiveAtLevel} from '../core/monster-habits.js';
import {enemyFormation} from '../core/battle-frontline.js';
import {encounterPortraits} from './encounter-portraits.js';
import {bandEncounters, bandWeights, encounterEnemyStats, encounterWeightsForFloor, rosterMinimumLevel} from '../core/encounter-groups.js';
import {actorStats, canEquip, grantsFor, grantAvailable} from '../core/jobs.js';
import {classBattleThresholds} from '../core/skill-progression.js';
import {readContentJson} from '../core/read-content-json.js';

export async function loadGuide(read = readContentJson) {
  const game = await read('data/game.json');
  const types = ['actors', 'system', 'formulas', 'statuses', 'buffs', 'skills', 'items', 'enemies', 'encounterGroups', 'shops', 'assets', 'jobs', 'jobProfile', 'fieldAbilities', 'expedition', 'dungeons'];
  const entries = await Promise.all(types.map(async key => [key, await read(game.files.databases[key])]));
  return {game, ...Object.fromEntries(entries)};
}

// The labyrinth's recommended level is its floor. Keep ranges compact, but split at every floor override.
export function guideBands(data, common, mode = 'classic') {
  const catalog = data.encounterGroups;
  const profile = catalog.dungeons.shifting_labyrinth;
  const max = data.system.shiftingDungeonFloors;
  const sections = [];
  for (const band of catalog.bands) {
    const end = common ? band.maxLevel : Math.min(max, band.maxLevel);
    if (band.minLevel > end) continue;
    const frontline = mode === 'frontline';
    const entries = bandEncounters(band).filter(entry => frontline || !entry.from);
    const cuts = new Set([band.minLevel, end + 1]);
    if (!common) for (const {id, from, roster} of entries) {
      // Floor overrides already have individual cuts below. Only base draws can change between them.
      if (!(profile.weights[from ?? id] > 0)) continue;
      const level = rosterMinimumLevel(data, roster);
      if (level > band.minLevel && level <= end) cuts.add(level);
    }
    if (!common) for (const f of Object.keys(profile.floors ?? {}).map(Number)) {
      if (f >= band.minLevel && f <= end) { cuts.add(f); cuts.add(f + 1); }
    }
    const bounds = [...cuts].sort((a, b) => a - b);
    for (let i = 0; i < bounds.length - 1; i++) {
      const first = bounds[i], last = bounds[i + 1] - 1;
      const weights = common ? {} : encounterWeightsForFloor(profile, first);
      const effective = bandWeights(data, entries, weights, first, frontline);
      const baseWeights = bandWeights(data, entries, profile.weights, first, frontline);
      const groups = entries.map(({id, roster, from, name, enemies, positions}) => {
        const members = Object.entries(roster).map(([species, count]) => {
          const enemy = data.enemies[species];
          return {id: species, name: enemy.name, image: data.assets.images[enemy.sprite], count};
        });
        const minimumLevel = Math.max(rosterMinimumLevel(data, roster), from ? rosterMinimumLevel(data, band.groups[from]) : 1);
        const weight = effective[id] ?? 0;
        const override = !common && Object.hasOwn(profile.floors?.[first] ?? {}, from ?? id);
        const ranks = frontline ? encounterPortraits(data, enemies, positions ?? enemyFormation({enemies}, data.enemies)) : undefined;
        return {id, name, exclusive: Boolean(from), ranks, members, minimumLevel, count: members.reduce((sum, m) => sum + m.count, 0),
          weight, base: baseWeights[id] ?? 0, override};
      });
      const total = groups.reduce((sum, row) => sum + row.weight, 0);
      sections.push({first, last, band, groups, total});
    }
  }
  return sections;
}

function monsterSections(sections, species) {
  return sections.filter(section => section.groups.some(group =>
    group.weight > 0 && group.members.some(member => member.id === species)));
}

export function monsterLevelRows(data, sections, species) {
  const rows = [];
  const habits = data.enemies[species].habits ?? [];
  for (const {first, last, band} of monsterSections(sections, species)) {
    for (let level = first; level <= last; level++) {
      rows.push({
        level,
        stats: encounterEnemyStats(data.encounterGroups, band.enemies[species], level),
        habits: habits.filter(id => habitActiveAtLevel(id, level))
      });
    }
  }
  return rows;
}

export function monsterFloorText(sections, species) {
  const ranges = [];
  for (const section of monsterSections(sections, species)) {
    const last = ranges.at(-1);
    if (last && last.to + 1 === section.first) last.to = section.last;
    else ranges.push({from: section.first, to: section.last});
  }
  return ranges.map(({from, to}) => from === to ? `地下${from}階` : `地下${from}〜${to}階`).join('、');
}

export const gearStages = {
  auto: 'レベル帯の想定', none: '装備なし', initial: '初期装備', town: '町の店売り', tier1: '第1段階の武器', tier2: '第2段階の武器'
};
export function guideGear(data, actor, job, level, mode) {
  const stage = mode === 'auto' ? (level <= 2 ? 'initial' : level <= 5 ? 'town' : level <= 10 ? 'tier1' : 'tier2') : mode;
  if (stage === 'none') return {stage, equipment: {}, requirement: ''};
  const state = {actors: {[actor]: {job}}};
  const permitted = id => canEquip(data, state, actor, id);
  const equipment = {};
  const preset = data.actors[actor].initialEquipment ?? [];
  if (stage === 'initial') {
    for (const id of preset.filter(permitted)) equipment[data.items[id].slot] = id;
    return {stage, equipment, requirement: ''};
  }
  const stock = data.shops.goods.filter(g => !g.condition).map(g => g.item);
  for (const slot of ['weapon','armor','charm']) {
    const preferred = preset.find(id => data.items[id].slot === slot && permitted(id));
    const def = data.jobs[job];
    const fallback = slot !== 'charm' && def.equipment[slot].map(type => stock.find(id =>
      data.items[id]?.slot === slot && data.items[id].equipmentType === type && permitted(id))).find(Boolean);
    if (preferred || fallback) equipment[slot] = preferred || fallback;
  }
  let requirement = '';
  if (stage === 'tier1' || stage === 'tier2') {
    const weapon = data.items[equipment.weapon];
    const prefix = stage === 'tier1' ? 'exp_t1_' : 'exp_t2_';
    const upgrade = data.shops.goods.find(g => g.item.startsWith(prefix) && weapon &&
      data.items[g.item]?.equipmentType === weapon.equipmentType && permitted(g.item));
    if (upgrade) { equipment.weapon = upgrade.item; requirement = upgrade.requirement; }
  }
  return {stage, equipment, requirement};
}

export function guideActor(data, id, job, level, mode, trainingLevel = 1) {
  const gear = guideGear(data, id, job, level, mode);
  const thresholds=classBattleThresholds(data);
  const index=Math.max(0,Math.min(thresholds.length-1,Number.isFinite(trainingLevel)?Math.trunc(trainingLevel)-1:0));
  const battles=thresholds[index];
  // Character growth and class training are independent simulation inputs.
  const actor = {id, level, job, growthHistory: {[job]: level - 1}, classBattles:{[job]:battles}, equipment: {}, statuses: []};
  // The guide previews one actor outside any dungeon or active fire site.
  const state = {actors: {[id]: actor}, members: [id], location: null};
  const base = actorStats(data, state, id, false);
  actor.equipment = gear.equipment;
  const stats = actorStats(data, state, id, false);
  const grants = grantsFor(data, state, id).filter(g => grantAvailable(data,state,id,g));
  return {base, stats, gear, grants, classLevel:index+1, classBattles:battles};
}
