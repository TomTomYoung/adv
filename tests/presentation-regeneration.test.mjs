import assert from 'node:assert/strict';
import {cp, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {applyJobs} from '../tools/build-jobs.mjs';
import {applyPresentation} from '../tools/build-presentation.mjs';

const root = path.resolve(import.meta.dirname, '..');
const outputs = ['game', 'assets', 'effects', 'sounds', 'presentation', 'actors', 'items', 'shops',
  'jobs', 'job-profile', 'buffs', 'field-abilities', 'skills', 'formulas'];
const read = async (dir, file) => JSON.parse(await readFile(path.join(dir, file), 'utf8'));
const write = (dir, file, value) => writeFile(path.join(dir, file), JSON.stringify(value));
const snapshot = dir => Promise.all(outputs.map(name => readFile(path.join(dir, 'data', name + '.json'), 'utf8')));

async function fixture(t) {
  const dir = await mkdtemp(path.join(tmpdir(), 'adv-presentation-'));
  t.after(() => rm(dir, {recursive: true, force: true}));
  await mkdir(path.join(dir, 'config'));
  await mkdir(path.join(dir, 'data'));
  const files = ['config/jobs.json', 'config/presentation.json', ...outputs.map(name => 'data/' + name + '.json')];
  for (const file of files) await cp(path.join(root, file), path.join(dir, file));
  return dir;
}

test('presentation regeneration recovers every published targeting profile and skill cue from source', async t => {
  const dir = await fixture(t);
  const expected = await snapshot(dir);
  const skills = await read(dir, 'data/skills.json');
  const presentation = await read(dir, 'data/presentation.json');
  for (const [id, skill] of Object.entries(skills)) {
    if (id === 'attack') continue;
    delete skill.targeting;
    delete skill.frontlineTargeting;
  }
  presentation.bindings.skills = {};
  await write(dir, 'data/skills.json', skills);
  await write(dir, 'data/presentation.json', presentation);
  await applyPresentation(dir);
  const first = await snapshot(dir);
  for (const [index, name] of outputs.entries()) {
    assert.deepEqual(JSON.parse(first[index]), JSON.parse(expected[index]), name);
  }
  await applyJobs(dir);
  await applyPresentation(dir);
  assert.deepEqual(await snapshot(dir), first);
});

test('presentation and jobs builds reject missing and invalid authored profiles before updating any output', async t => {
  const dir = await fixture(t);
  const expected = await snapshot(dir);
  const jobs = await read(dir, 'config/jobs.json');
  delete jobs.frontlineProfiles.armament_outlaw_blade_special;
  jobs.gridProfiles.ant_rain_arrow.range.max = -1;
  // Both entry points have pending changes that a premature write would publish.
  jobs.skillCues.ant_rain_arrow = 'guard';
  const plan = await read(dir, 'config/presentation.json');
  plan.sounds.se_bone_revive.gain = 0.5;
  await write(dir, 'config/jobs.json', jobs);
  await write(dir, 'config/presentation.json', plan);
  for (const build of [applyPresentation, applyJobs]) {
    await assert.rejects(build(dir), error => {
      assert.match(error.message, /Missing\/invalid Frontline profile: armament_outlaw_blade_special/);
      assert.match(error.message, /Missing\/invalid Grid profile: ant_rain_arrow/);
      return true;
    });
    assert.deepEqual(await snapshot(dir), expected);
  }
});

test('an edited cue, sound and targeting profile reach distribution without reverting current save support', async t => {
  const dir = await fixture(t);
  const before = await read(dir, 'data/game.json');
  const jobs = await read(dir, 'config/jobs.json');
  jobs.frontlineProfiles.armament_outlaw_blade_special.range.max = 3;
  jobs.skillCues.ant_rain_arrow = 'guard';
  const plan = await read(dir, 'config/presentation.json');
  plan.sounds.se_bone_revive.gain = 0.5;
  await write(dir, 'config/jobs.json', jobs);
  await write(dir, 'config/presentation.json', plan);
  await applyPresentation(dir);
  assert.deepEqual(await read(dir, 'data/game.json'), before);
  assert.equal((await read(dir, 'data/skills.json')).armament_outlaw_blade_special.frontlineTargeting.range.max, 3);
  assert.equal((await read(dir, 'data/presentation.json')).bindings.skills.ant_rain_arrow, 'guard');
  assert.equal((await read(dir, 'data/sounds.json')).se_bone_revive.gain, 0.5);
});
