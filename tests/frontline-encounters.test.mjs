import test from 'node:test';
import assert from 'node:assert/strict';
import {data, drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {shiftingDungeonData} from '../src/core/shifting-dungeon.js';
import {guideBands} from '../src/application/labyrinth-guide.js';
import {normalEncounterPool} from '../src/core/scouting.js';
import {battleRuleEntries} from '../src/application/battle-rulesets.js';

const playable = shiftingDungeonData(data);
test('全100階で方式別の出現率・図鑑の絵と隊列が実際の編成と一致する', () => {
  const seen = new Set();
  for (const mode of ['classic', 'frontline']) {
    for (const section of guideBands(data, false, mode)) {
      for (let floor = section.first; floor <= section.last; floor++) {
        const map = playable.maps['shifting_labyrinth_f' + floor];
        const state = {location: {map: map.id}, battleModePreference: mode};
        const pool = normalEncounterPool(playable, state).pool;
        const shown = section.groups.filter(g => g.weight > 0);
        assert.deepEqual(shown.map(g => ({encounter: map.id + '_lv' + floor + '_' + g.id, weight: g.weight})), pool);
        assert.equal(section.total, map.encounterPool.reduce((n, e) => n + e.weight, 0));
        for (const group of shown.filter(g => g.exclusive)) {
          seen.add(section.band.minLevel+'/'+group.id);
          assert.equal(mode, 'frontline');
          const enc = playable.encounters[map.id + '_lv' + floor + '_' + group.id];
          assert.ok(group.ranks.filter(row => row.length).length >= 2);
          for (const [depth, row] of group.ranks.entries()) {
            const ids = enc.enemies.map((id, i) => ({id, ...enc.frontlinePositions[i]}))
              .filter(p => p.depth === depth).sort((a,b) => a.lane-b.lane).map(p => playable.enemies[p.id].species);
            assert.deepEqual(row.flatMap(m => Array(m.count).fill(m.id)), ids);
            for (const m of row) assert.ok(m.image && m.image === data.assets.images[data.enemies[m.id].sprite]);
          }
        }
      }
    }
  }
  assert.deepEqual([...seen].sort(), data.encounterGroups.bands.flatMap(b => Object.keys(b.frontlineGroups).map(id=>b.minLevel+'/'+id)).sort());
  const entry = battleRuleEntries(data).find(e => e.id === 'band11/fl_rat_column');
  assert.match(entry.name, /^Lv12.*フロントライン専用/);
  assert.equal(entry.groups[0].rows.find(r => r.label === '出現する敵').classic, '出現しない');
  assert.equal(entry.portraits[2][0].name, 'ゴブリン笛吹き');
});

test('新規の歩行遭遇で専用編成と戦い、保存した戦闘を再開し、次戦からクラシックに切り替える', () => {
  const g = new GameEngine(playable, 123);
  drain(g);
  assert.equal(g.state.battleModePreference, 'frontline');
  assert.ok(g.dispatch({type:'travel', dungeon:'shifting_labyrinth'}));
  const map = g.map();
  g.state.steps = g.data.system.encounterCheckSteps - 1;
  const rolls = [0, 0.999999];
  g.random = () => rolls.shift() ?? 0.5;
  assert.ok(g.dispatch({type:'move', direction:'forward'}));
  assert.equal(g.state.battle.encounter, map.id + '_lv1_fl_beetle_moth_screen');
  assert.equal(g.state.battle.mode, 'frontline');
  assert.deepEqual(g.state.battle.enemies.map(e => g.state.battle.frontline.positions['enemy:'+e.instance].depth), [0,1]);
  assert.ok(g.dispatch({type:'battle.mode.set', mode:'classic'}));
  const restored = new GameEngine(playable);
  restored.load(g.save());
  assert.deepEqual(restored.state.battle, g.state.battle);
  assert.equal(restored.state.battleModePreference, 'classic');
  assert.deepEqual(normalEncounterPool(restored.data, restored.state).pool, map.encounterPool);
});

test('廃坑の鉄虫と地雷虫、納骨堂の骨虫を両方式の歩行遭遇から引ける',()=>{
  for(const [map,encounter,bug] of [
    ['region_2_f3','mine_iron_foragers','iron_beetle'],
    ['region_2_f9','mine_molt_burrow','mine_beetle'],
    ['kagaribi_ossuary','ossuary_bone_carrier','bone_beetle']
  ]){
    for(const mode of ['classic','frontline']){
      const {pool}=normalEncounterPool(data,{location:{map},battleModePreference:mode});
      const row=pool.find(e=>e.encounter===encounter);assert.equal(row.weight,10);
      assert.equal(pool.reduce((sum,e)=>sum+e.weight,0),100);
      assert.ok(data.encounters[encounter].enemies.includes(bug));
    }
  }
});
