import fs from 'node:fs/promises';
import {applyContentVersion, applyJobs} from './build-jobs.mjs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const defaultRoot = path.resolve(import.meta.dirname, '..');

export async function applyPresentation(root = defaultRoot) {
  const read = async file => JSON.parse(await fs.readFile(path.join(root, file), 'utf8'));
  const plan = await read('config/presentation.json');
  const game = await read('data/game.json');
  const assets = await read('data/assets.json');
  const sounds = {};
  for (const [id, sound] of Object.entries(plan.sounds)) {
    assets.audio[id] = sound.file ?? `assets/audio/se/${id}.ogg`;
    sounds[id] = {name: sound.name, asset: id, gain: sound.gain};
    if (sound.durationMs) sounds[id].durationMs = sound.durationMs;
  }
  for (const effect of Object.values(plan.effects)) {
    for (const track of effect.tracks) {
      if (track.kind === 'sprite') assets.images[track.asset] = `assets/effects/${track.asset}.png`;
    }
  }
  applyContentVersion(game, plan.version, '1.1.0', await read('data/actors.json'));
  Object.assign(game.files.databases ??= {}, {
    effects: 'data/effects.json', sounds: 'data/sounds.json', presentation: 'data/presentation.json'
  });
  const {attackLead, cues, bindings, ambient, battleGrid} = plan;
  await applyJobs(root, {
    game, assets, sounds, effects: plan.effects, presentation: {attackLead, cues, bindings, ambient, battleGrid}
  });
  console.log(`Presentation: ${Object.keys(sounds).length} SE, ${Object.keys(plan.effects).length} effects`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await applyPresentation();
