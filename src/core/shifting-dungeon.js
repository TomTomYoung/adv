import {floorEncounterGroups} from './encounter-groups.js';
import {generateDungeonCandidate} from './dungeon-generator.js';

export const SHIFTING_DUNGEON = 'shifting_labyrinth';
const name = '千変の迷宮';
const floorId = floor => `${SHIFTING_DUNGEON}_f${floor}`;
const exitScript = `${SHIFTING_DUNGEON}.exit`;

// Both endpoints are odd lattice cells visited by the maze generator on every seed.
function dimensions(data, floor, seed) {
  const legacy = 11 + 2 * Math.min(3, Math.floor((floor - 1) / 25));
  const parity = 2 * (seed % 2);
  if (!data.floorPlan) return {width: legacy + parity, height: legacy, extraLoops: 2};
  // Alternate axes every five floors, opening another loop between increases.
  const height = 13 + 2 * Math.floor((floor - 1) / 10);
  return {height, width: height + parity + ((floor - 1) % 10 >= 5 ? 2 : 0),
    extraLoops: 2 + (floor - 1) % 5 + Math.floor((floor - 1) / 10)};
}
const entrance = {x: 1, y: 1};
function farCorner(data, floor, seed) {
  const {width,height}=dimensions(data,floor,seed);
  return {x:width-2,y:height-2};
}

function generateFloor(data, floor, seed) {
  const layout=dimensions(data,floor,seed);
  if (!data.floorPlan) return generateDungeonCandidate({seed,candidateIndex:floor,layout}).tiles;
  // The generic generator may reject a sampled loop. Start with a spanning
  // tree and choose only walls separating two permanent odd lattice cells.
  // Opening each one increases traversable area by exactly one, on any seed.
  const rows=generateDungeonCandidate({seed,candidateIndex:floor,layout:{...layout,extraLoops:0}}).tiles;
  const walls=[];
  for(let y=1;y<layout.height-1;y++) for(let x=1;x<layout.width-1;x++)
    if((x+y)%2===1 && rows[y][x]==='#') walls.push({x,y});
  let random=seed^floor;
  for(let n=0;n<layout.extraLoops;n++){
    random=(Math.imul(random,1664525)+1013904223)>>>0;
    const [{x,y}]=walls.splice(random%walls.length,1);
    rows[y]=rows[y].slice(0,x)+'.'+rows[y].slice(x+1);
  }
  return rows;
}

function floorMap(data, floor, seed, previous) {
  const id = floorId(floor);
  let tiles, cells;
  const layout = () => tiles ??= generateFloor(data, floor, seed);
  const legacy = `${id}_encounter`;
  const encounters = previous ? {encounter: previous.encounter, encounterPool: previous.encounterPool, frontlineEncounterPool: previous.frontlineEncounterPool}
    : floorEncounterGroups(data, {id, dungeon: SHIFTING_DUNGEON, floor, recommendedLevel: floor})
      ?? {encounter: legacy, encounterPool: [{encounter: legacy, weight: 1}]};
  const objects = [];
  if (floor === 1 || floor === data.system.shiftingDungeonFloors) {
    objects.push({id: 'exit', kind: 'exit', name: '地上への帰路', trigger: 'interact',
      interactionRange: 'here', safe: true, script: exitScript, ...(floor === 1 ? entrance : farCorner(data, floor, seed))});
  }
  return {
    id, dungeon: SHIFTING_DUNGEON, region: 1, floor, recommendedLevel: floor,
    name: `${name} 地下${floor}階（推奨Lv${floor}）`,
    get tiles() { return layout(); },
    get cells() {
      if (!cells) {
        const rows = layout().map(row => row.replaceAll('#', 'W').replaceAll('.', 'F'));
        for (const {x, y} of [entrance, farCorner(data, floor, seed)]) rows[y] = rows[y].slice(0, x) + 'S' + rows[y].slice(x + 1);
        cells = {rows, legend: {W: 'stone_wall', F: 'stone_floor', S: 'safe_floor'}, overrides: {}};
      }
      return cells;
    },
    get entrance() { return {...entrance, facing: layout()[1][2] === '.' ? 'east' : 'south'}; },
    background: 'corridor', music: 'exploration', encounterRate: 0.48, ...encounters, objects
  };
}

// Saved battles and kill records still refer to these original single-enemy IDs.
function addFloorEncounter(data, floor) {
  const species = ['kagaribi_soot_rat', 'waterwheel_beaver', 'saw_mantis', 'kaleidoscope_owl', 'moon_wolf'];
  const base = data.enemies[species[Math.floor((floor - 1) / 5) % species.length]];
  const id = floorId(floor), enemy = `${id}_beast`, encounter = `${id}_encounter`;
  const growth = floor - 1;
  data.enemies[enemy] = {...base, id: enemy, level: floor, name: `${base.name} Lv${floor}`,
    stats: {hp: 32 + 12 * growth, mp: base.stats.mp + growth, str: 10 + 2 * growth,
      vit: 4 + growth, agi: 6 + Math.floor(growth / 2), int: 8 + 2 * growth},
    rewards: {xp: 32 * floor, gold: 6 + 2 * growth}};
  data.encounters[encounter] = {id: encounter, text: `${base.name}が現れた。`, escape: true, enemies: [enemy]};
}

// Authored edition catalogs are shared by previews, old-save validation and other engines.
// Only the generated maps depend on the expedition seed. Geometry is built on first access.
export function shiftingDungeonData(source, seed = 0) {
  const count = source.system.shiftingDungeonFloors;
  if (!count || !source.game.dungeonVersion) return source;
  if (source.shiftingLayoutSeed === seed) return source;
  let data = source;
  if (!data.dungeons[SHIFTING_DUNGEON]) {
    const root = source.game.world.townRoot, home = source.locations[root];
    const maps = Array.from({length: count}, (_, i) => floorId(i + 1));
    const dungeon = {id: SHIFTING_DUNGEON, schemaVersion: 1, name, profile: 'classic', region: 1, recommendedLevel: 1,
      description: `入るたびに地形が変わる地下${count}階の迷宮。各階の推奨レベルは階数と同じです。生存している隊員の平均Lvを超える階では敵が強くなります。帰還印は全階で使えます。`,
      maps, entries: {main: {map: maps[0], point: 'entrance'}}, systems: {},
      fieldEvents: [], art: source.dungeons.kagaribi.art};
    data = {...source, dungeons: {...source.dungeons, [SHIFTING_DUNGEON]: dungeon},
      locations: {...source.locations, [root]: {...home, dungeons: [...(home.dungeons ?? []), SHIFTING_DUNGEON]}},
      enemies: {...source.enemies}, encounters: {...source.encounters},
      scripts: {...source.scripts, [exitScript]: {commands: [{op: 'town.return'}]}}};
    for (let floor = 1; floor <= count; floor++) addFloorEncounter(data, floor);
  }
  const maps = {...data.maps};
  for (let floor = 1; floor <= count; floor++) maps[floorId(floor)] = floorMap(data, floor, seed, source.maps[floorId(floor)]);
  const dungeon = data.dungeons[SHIFTING_DUNGEON];
  const links = dungeon.maps.slice(1).map((map, i) => ({
    id: `stairs_${i + 1}`, kind: 'stairs', name: `地下${i + 1}階と地下${i + 2}階の階段`,
    a: {map: dungeon.maps[i], ...farCorner(data, i + 1, seed)}, b: {map, ...entrance}
  }));
  const systems = {stairs: {use: 'map_connections', links}};
  return {...data, maps, dungeons: {...data.dungeons, [SHIFTING_DUNGEON]: {...dungeon, systems}}, shiftingLayoutSeed: seed};
}

export function savedShiftingSeed(state) {
  return state.dungeons?.persistent?.[SHIFTING_DUNGEON]?.layoutSeed ?? 0;
}
