import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {frontlineTargetingErrors} from '../src/core/frontline-targeting.js';
import {targetingErrors} from '../src/core/battle-targeting.js';
import {migrateDamageComponents} from './damage-component-migration.mjs';

export function applyBattleProfiles(source, skills) {
  const errors = [];
  for (const [id, skill] of Object.entries(skills)) {
    // The equipped weapon supplies the range of the normal attack.
    if (id === 'attack') continue;
    const frontline = source.frontlineProfiles?.[id];
    const grid = source.gridProfiles?.[id];
    if (!frontline || frontlineTargetingErrors(frontline).length) {
      errors.push(`Missing/invalid Frontline profile: ${id}`);
    }
    if (!grid || targetingErrors(grid).length) {
      errors.push(`Missing/invalid Grid profile: ${id}`);
    }
    skill.frontlineTargeting = frontline;
    skill.targeting = grid;
  }
  if (errors.length) throw new Error(errors.join('\n'));
}

export async function buildBattleGrid(root=path.resolve(import.meta.dirname,'..')){
  const read=async f=>JSON.parse(await fs.readFile(path.join(root,f),'utf8')),write=(f,v)=>fs.writeFile(path.join(root,f),JSON.stringify(v,null,2)+'\n');
  const source=await read('config/jobs.json'),skills=await read('data/skills.json'),game=await read('data/game.json'),formulas=await read('data/formulas.json');
  applyBattleProfiles(source, skills);
  game.battle=source.battle;
  await write('data/skills.json',migrateDamageComponents(skills,formulas));await write('data/game.json',game);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await buildBattleGrid();
