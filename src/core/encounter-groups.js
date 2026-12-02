export function encounterEnemyStats(catalog, template, level) {
  if (typeof template !== 'string') return template;
  const {base, perLevel} = catalog.growthProfiles[template];
  return Object.fromEntries(Object.entries(base).map(([key, value]) =>
    [key, Math.floor(value + (level - 1) * perLevel[key])]));
}

export const rosterMinimumLevel = (data, roster) => Math.max(1,
  ...Object.keys(roster).map(id => data.enemies[id]?.minEncounterLevel ?? 1));

export const encounterWeightsForFloor = (profile, floor) => ({...profile.weights, ...profile.floors?.[floor]});

export function roleFormation(enemies,definitions){
  const lanes=[2,1,3,0,4],counts=[0,0,0];
  return enemies.map(id=>{
    const preferred=definitions[id].combatRow??0;
    const depth=counts[preferred]<lanes.length?preferred:counts.findIndex(n=>n<lanes.length);
    return {depth,lane:lanes[counts[depth]++]};
  });
}

// Ranked variants inherit the habitat of their source group, including floor overrides.
export function bandEncounters(band) {
  const entries = Object.entries(band.groups).map(([id, roster]) => ({
    id, roster, enemies: Object.entries(roster).flatMap(([species, count]) => Array(count).fill(species))
  }));
  for (const [id, {name, from, ranks}] of Object.entries(band.frontlineGroups ?? {})) {
    if (!band.groups[from] || band.groups[id] || !name || !Array.isArray(ranks) ||
        ranks.length > 3 || ranks.some(row => !Array.isArray(row) || row.length > 5 || row.some(species => !band.enemies[species])) ||
        !ranks[0]?.length || ranks.filter(row => row.length).length < 2) {
      throw Error(id + ': フロントライン専用編成の出現枠・隊列が不正です');
    }
    const enemies = ranks.flat(), roster = {};
    for (const species of enemies) roster[species] = (roster[species] ?? 0) + 1;
    const positions = ranks.flatMap((row, depth) => row.map((_, i) => ({
      depth, lane: Math.floor((5 - row.length) / 2) + i
    })));
    entries.push({id, name, from, roster, enemies, positions});
  }
  return entries;
}

export function bandWeights(data, entries, configured, level, frontline) {
  const weights = {};
  for (const {id, from, roster} of entries) {
    if (from || !Object.hasOwn(configured, id)) continue;
    const weight = configured[id];
    if (!Number.isFinite(weight) || weight < 0) throw Error(id + ': 遭遇重みが不正です');
    weights[id] = level >= rosterMinimumLevel(data, roster) ? weight : 0;
  }
  if (frontline) {
    const variants = new Map();
    for (const {id, from, roster} of entries) {
      if (!from || !weights[from] || level < rosterMinimumLevel(data, roster)) continue;
      if (!variants.has(from)) variants.set(from, []);
      variants.get(from).push(id);
    }
    for (const [from, ids] of variants) {
      const share = weights[from] / 2;
      weights[from] = share;
      for (const id of ids) weights[id] = share / ids.length;
    }
  }
  return weights;
}

// The band defines eligible rosters. A dungeon assigns weights to them and a
// floor can add, reweight or disable an individual roster (weight zero).
export function floorEncounterGroups(data, map) {
  const catalog = data.encounterGroups;
  const profile = catalog?.dungeons[map.dungeon];
  if (!profile) return;
  const level = map.recommendedLevel ?? data.dungeons[map.dungeon]?.recommendedLevel;
  const band = catalog.bands.find(b => b.minLevel <= level && level <= b.maxLevel);
  if (!band) return;

  const weights = encounterWeightsForFloor(profile, map.floor);
  const entries = bandEncounters(band);
  const classic = bandWeights(data, entries, weights, level, false);
  const frontline = bandWeights(data, entries, weights, level, true);
  const encounterPool = [], frontlineEncounterPool = [], defined = [];
  for (const {id: group, roster, enemies: members, from, positions, name} of entries) {
    // Explicit zero keeps former battles and kill records loadable, outside the draw pool.
    if (!Object.hasOwn(weights, from ?? group)) continue;
    const scaledId = species => map.id + '_lv' + level + '_' + species;
    const names = [];
    for (const [species, count] of Object.entries(roster)) {
      const base = data.enemies[species], stats = encounterEnemyStats(catalog, band.enemies[species], level);
      if (!base || !stats || !Number.isInteger(count) || count < 1) throw Error(map.id + ': 敵編成が不正です ' + group);
      const enemy = scaledId(species);
      data.enemies[enemy] ??= {...base, id: enemy, species, level, name: base.name + ' Lv' + level, stats, rewards: band.rewards};
      names.push(base.name + (count > 1 ? '×' + count : ''));
    }
    const enemies = members.map(scaledId);
    if (!enemies.length) throw Error(map.id + ': 空の敵編成です ' + group);
    const encounter = map.id + '_lv' + level + '_' + group;
    data.encounters[encounter] = {id: encounter, text: (name ?? names.join('、')) + 'が現れた。', escape: true, enemies};
    if (positions) data.encounters[encounter].frontlinePositions = positions;
    else if (enemies.length <= 15 && enemies.some(id => data.enemies[id].family)) {
      // A shield can start in front of its pikeman in all three battle modes.
      const formation = roleFormation(enemies,data.enemies);
      data.encounters[encounter].frontlinePositions = formation;
      data.encounters[encounter].enemyPositions = formation.map(p => ({x: p.lane, y: 2 - p.depth}));
    }
    defined.push(encounter);
    if (classic[group] > 0) encounterPool.push({encounter, weight: classic[group]});
    if (frontline[group] > 0) frontlineEncounterPool.push({encounter, weight: frontline[group]});
  }
  if (encounterPool.length) {
    if (profile.progression) {
      const count = id => data.encounters[id].enemies.length;
      const weight = encounterPool.reduce((sum, e) => sum + e.weight, 0);
      const meanSize = encounterPool.reduce((sum, e) => sum + count(e.encounter) * e.weight, 0) / weight;
      for (const id of defined) {
        const encounter = data.encounters[id];
        // Half the reward is for victory, half is proportional to the size of this formation.
        encounter.progression = {dungeon: map.dungeon, level, rewardFactor: (1 + count(id) / meanSize) / 2};
      }
    }
    return {encounter: encounterPool[0].encounter, encounterPool, frontlineEncounterPool};
  }
  if (Object.keys(band.groups).some(group => Object.hasOwn(weights, group))) {
    throw Error(map.id + ': このレベル帯で有効な敵編成がありません');
  }
}
