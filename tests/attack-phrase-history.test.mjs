import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {newGame,frontlineTestData} from './helpers.mjs';
import {nextFormation} from '../src/core/battle-formation.js';
import {projectGame} from '../src/application/projection.js';

const read = file => readFileSync(new URL('../'+file,import.meta.url));
const history = JSON.parse(read('asset-library/sound-history.json'));
const cases = [
  ['double_slash','armament_blood_bokken_special','cleave'],
  ['sweeping_slash','moon_sweep','cleave'],
  ['saw_impact','saw_cut','cleave'],
  ['drum_smash','gate_slam','smash'],
  ['storm_rumble','thundercloud','storm'],
  ['burst_finale','firestorm','inferno']
];
for (const [id, skill, original] of cases) {
  test(id+' retains the previous recording and plays the revised phrase in both battle modes', () => {
    const entry = history.find(row => row.id === id);
    assert.deepEqual(read(entry.versions[0].file),read(frontlineTestData.assets.audio['se_skill_'+original]));
    for (const mode of ['classic','frontline']) {
      const game = newGame(311,frontlineTestData);
      game.state.members = ['ada'];
      game.state.partyFormation = nextFormation(game.state.members,game.state.partyFormation);
      game.startBattle('wild_waterwheel_beaver',{win:[],lose:[],escape:[]},{battleMode:mode,naturalPreemptive:false});
      game.state.actors.ada.hp = 500;
      const enemy = game.state.battle.enemies[0];
      enemy.hp = 999; enemy.mp = 999;
      delete enemy.habits;
      enemy.ai = [{priority:1,skill,target:'weakest'}];
      assert.ok(game.dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'}));
      const impact = projectGame(game).feedback.events.find(e => e.phase==='impact' && e.source?.key==='enemy:enemy_0');
      assert.equal(impact.sound.url,entry.asset);
      assert.equal(entry.asset,entry.versions.at(-1).file);
      assert.ok(impact.targets.some(target => target.damage>0));
    }
  });
}
