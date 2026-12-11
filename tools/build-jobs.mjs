import {applyBattleProfiles} from './build-battle-grid.mjs';
import {migrateDamageComponents} from './damage-component-migration.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';

const defaultRoot = path.resolve(import.meta.dirname, '..');

export function applyContentVersion(game, version, previousVersion, actors) {
  // Later releases have their own list of supported save migrations.
  if (game.version && game.version.localeCompare(version, 'en', {numeric: true}) > 0) return;
  game.version = version;
  game.migrations ??= {};
  game.migrations[previousVersion] = {...game.migrations[previousVersion], actors: Object.keys(actors)};
}

async function writeDatabases(root, databases) {
  const changes = [];
  for (const [name, value] of Object.entries(databases)) {
    const file = path.join(root, 'data', name + '.json');
    const previous = await fs.readFile(file, 'utf8').catch(error => {
      if (error.code !== 'ENOENT') throw error;
    });
    // The runtime manifest hashes the published bytes, including property order.
    if (previous !== undefined && isDeepStrictEqual(JSON.parse(previous), value)) continue;
    changes.push([file, JSON.stringify(value, null, 2) + '\n']);
  }
  for (const [file, content] of changes) await fs.writeFile(file, content);
}

export async function applyJobs(root = defaultRoot, pending = {}) {
  const read = async file => JSON.parse(await fs.readFile(path.join(root, file), 'utf8'));
  const source = await read('config/jobs.json');
  const game = pending.game ?? await read('data/game.json');
  const presentation = pending.presentation ?? await read('data/presentation.json');
  const actors = await read('data/actors.json');
  const items = await read('data/items.json');
  const shops = await read('data/shops.json');
  const formulas = {...await read('data/formulas.json'), ...source.formulas};
  const skills = migrateDamageComponents({...await read('data/skills.json'), ...source.skills}, formulas);
  applyBattleProfiles(source, skills);

  for (const [id, job] of Object.entries(source.initialJobs)) actors[id].initialJob = job;
  for (const [id, patch] of Object.entries(source.equipmentPatches)) Object.assign(items[id], patch);
  Object.assign(items, source.items);
  for (const good of source.shopGoods) {
    const index = shops.goods.findIndex(entry => entry.item === good.item);
    if (index < 0) shops.goods.push(good);
    else shops.goods[index] = good;
  }
  applyContentVersion(game, source.version, '1.2.0', actors);
  Object.assign(game.files.databases ??= {}, {
    jobs: 'data/jobs.json', jobProfile: 'data/job-profile.json',
    buffs: 'data/buffs.json', fieldAbilities: 'data/field-abilities.json'
  });
  game.battle = source.battle;
  Object.assign(presentation.bindings.skills, source.skillCues);
  presentation.bindings.actions['job.change'] = presentation.bindings.actions.equip;

  await writeDatabases(root, {
    ...pending, game, presentation, actors, items, shops, jobs: source.jobs,
    'job-profile': source.profile, buffs: source.buffs, 'field-abilities': source.fieldAbilities,
    skills, formulas
  });
  console.log(`Jobs: ${Object.keys(source.jobs).length} professions, ${Object.keys(source.skills).length} new battle skills, ${Object.keys(source.fieldAbilities).length} field abilities`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await applyJobs();
