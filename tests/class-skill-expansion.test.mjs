import assert from 'node:assert/strict';
import test from 'node:test';
import {data, newGame} from './helpers.mjs';
import {abilityKind} from '../src/core/ability-category.js';
import {permission} from '../src/core/jobs.js';
import {discoverTrap, trapsOnFloor} from '../src/core/scouting.js';

test('each class unlocks its new abilities at the listed character levels and loses access after a job change', () => {
  const levels = [2, 4, 6, 8, 12, 15, 18, 22, 26, 30];
  const seen = new Set(), names = new Set();
  const g = newGame();
  for (const job of Object.values(data.jobs)) {
    const additions = job.grants.filter(grant => /^class_(skill|magic)_/.test(grant.skill));
    assert.deepEqual(additions.map(g => g.level), levels, job.id);
    for (const {skill, api, level} of additions) {
      const field = api !== 'battle.skill', spec = (field ? data.fieldAbilities : data.skills)[skill];
      assert.ok(!seen.has(skill) && !names.has(spec.name), skill);
      seen.add(skill);
      names.add(spec.name);
      g.state.actors.ada.job = job.id;
      g.state.actors.ada.level = level - 1;
      assert.equal(Boolean(permission(data,g.state,'ada',skill,api)), false);
      g.state.actors.ada.level = level;
      assert.ok(permission(data,g.state,'ada',skill,api), skill);
      g.state.actors.ada.job = job.id === 'warrior' ? 'mage' : 'warrior';
      assert.equal(Boolean(permission(data,g.state,'ada',skill,api)), false);
    }
  }
  assert.equal(abilityKind('class_magic_mage_shard', false), 'magic');
  assert.equal(abilityKind('class_skill_alchemist_spark', false), 'skill');
  assert.equal(abilityKind('class_magic_mage_globe', true), 'field-magic');
});

test('the rogue learns to salvage recoverable trap parts after two successful disarms', () => {
  const content = structuredClone(data), map = content.maps.region_2_f1;
  for (const x of [1,2,3]) map.cells.overrides[x+',1'] = {events:['trap_needle']};
  const g = newGame(19,content), id = 'class_skill_rogue_salvage';
  assert.ok(g.dispatch({type:'job.change', actor:'ada', job:'rogue'}));
  g.award(0,data.system.xpBase*29*30);
  const needle = trapsOnFloor(content,g.state,map.id).filter(t => t.event === 'trap_needle' && !t.edge);
  assert.ok(needle.length >= 3);
  const initial = g.state.inventory.hard_thorn ?? 0;
  g.random = () => 0;
  for (const [index,t] of needle.slice(0,3).entries()) {
    g.teleport(t.map,t.x,t.y,'north');
    discoverTrap(g.state,t);
    assert.ok(g.dispatch({type:'job.action',actor:'ada',ability:id,target:t.key}),g.state.notice);
    assert.equal(g.state.inventory.hard_thorn ?? 0, initial + (index === 2 ? 1 : 0));
  }
  assert.equal(g.state.actors.ada.skillProgress[id].level, 2);
});
