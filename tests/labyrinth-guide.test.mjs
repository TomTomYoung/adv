import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {guideActor, guideBands, guideGear, loadGuide, monsterFloorText, monsterLevelRows} from '../src/application/labyrinth-guide.js';
import {floorEncounterGroups} from '../src/core/encounter-groups.js';
import {hasMonsterHabit} from '../src/core/monster-habits.js';
import {classSkillPreview} from '../src/application/class-skill-preview.js';
import {canEquip} from '../src/core/jobs.js';
import {xpThreshold} from '../src/core/progression.js';
import {classBattleThresholds} from '../src/core/skill-progression.js';
import {newGame} from './helpers.mjs';

const guide = await loadGuide(file => readFile(new URL('../' + file, import.meta.url), 'utf8').then(JSON.parse));

test('個別原画の魔物の生息階は有効な編成から表示する', () => {
  const sections = guideBands(guide, false);
  assert.equal(monsterFloorText(sections, 'moss_beetle'), '地下1〜10階');
  assert.equal(monsterFloorText(sections, 'tank_beaver'), '地下6〜24階');
  assert.equal(monsterFloorText(sections, 'stone_beetle'), '地下6〜14階');
  assert.equal(monsterFloorText(sections, 'soot_beetle'), '地下4〜9階');
  for (const id of ['moss_beetle', 'tank_beaver', 'stone_beetle', 'soot_beetle']) {
    assert.equal(guide.assets.images[guide.enemies[id].sprite], 'assets/images/monsters/' + id + '.webp');
  }
});

test('迷宮図鑑は全階の抽選重みと敵種ごとの個体数を実際の遭遇表と一致させる', () => {
  const data = {...guide, enemies: {...guide.enemies}, encounters: {}};
  const sections = guideBands(guide, false);
  for (let floor = 1; floor <= guide.system.shiftingDungeonFloors; floor++) {
    const section = sections.find(s => s.first <= floor && floor <= s.last);
    const map = {id: 'test', dungeon: 'shifting_labyrinth', floor, recommendedLevel: floor};
    const {encounterPool} = floorEncounterGroups(data, map);
    const eligible = section.groups.filter(g => g.weight);
    assert.equal(eligible.length, encounterPool.length);
    assert.equal(section.total, encounterPool.reduce((sum, e) => sum + e.weight, 0));
    for (const group of eligible) {
      const encounter = 'test_lv' + floor + '_' + group.id;
      assert.equal(encounterPool.find(e => e.encounter === encounter)?.weight, group.weight);
      const actual = data.encounters[encounter].enemies.map(id => data.enemies[id].name);
      assert.deepEqual(actual, group.members.flatMap(m => Array(m.count).fill(m.name + ' Lv' + floor)));
      assert.equal(actual.length, group.count);
    }
  }
  const b3 = sections.find(s => s.first === 3);
  assert.deepEqual(b3.groups.filter(g => g.override).map(g => [g.base, g.weight]), [[20, 10]]);
  assert.equal(guideBands(guide, true).flatMap(s => s.groups).length, guide.encounterGroups.bands.flatMap(b => Object.keys(b.groups)).length);
});

test('同種の比較行が全階の通常遭遇個体と一致し、重み0・他種・旧編成を含まない', () => {
  const data = {...guide, enemies: {...guide.enemies}, encounters: {}};
  const sections = guideBands(guide, false), expected = new Map();
  for (let level = 1; level <= guide.system.shiftingDungeonFloors; level++) {
    const map = {id: 'test', dungeon: 'shifting_labyrinth', floor: level, recommendedLevel: level};
    const {encounterPool} = floorEncounterGroups(data, map);
    const ids = new Set(encounterPool.flatMap(({encounter}) => data.encounters[encounter].enemies));
    for (const id of ids) {
      const actual = data.enemies[id], species = id.slice(('test_lv' + level + '_').length);
      const habits = (actual.habits ?? []).filter(h => hasMonsterHabit(data, {id, instance:'enemy_0'}, h));
      if (!expected.has(species)) expected.set(species, []);
      expected.get(species).push({level, stats:actual.stats, habits});
    }
  }
  for (const species of Object.keys(guide.enemies)) {
    assert.deepEqual(monsterLevelRows(guide, sections, species), expected.get(species) ?? [], species);
  }
  const rat = monsterLevelRows(guide, sections, 'kagaribi_soot_rat');
  assert.deepEqual(rat.filter(r=>r.level>=12).map(r=>r.level),Array.from({length:18},(_,i)=>12+i));
  assert.deepEqual(rat.filter(r=>r.level<12).map(r => [r.level,r.stats.hp,r.habits]), [
    [1,17,[]], [2,28,[]], [3,40,[]], [4,45,[]], [5,53,['soot_smoke']]
  ]);
});

test('一つの帯の途中にある優先設定と、重みゼロの候補を区別する', () => {
  const data = {...guide, encounterGroups: structuredClone(guide.encounterGroups)};
  const band = data.encounterGroups.bands.find(b => b.minLevel === 15);
  const id = Object.keys(band.groups)[0];
  data.encounterGroups.dungeons.shifting_labyrinth.floors = {18: {[id]: 0}};
  const sections = guideBands(data, false).filter(s => s.band === band);
  assert.deepEqual(sections.map(s => [s.first, s.last]), [[15, 17], [18, 18], [19, 19]]);
  const disabled = sections[1].groups.find(g => g.id === id);
  assert.equal(disabled.weight, 0);
  assert.equal(disabled.override, true);
  assert.ok(guideBands(data, true).find(s => s.band === band).groups.some(g => g.id === id));
});

test('人物Lvを上げたクラスLv1のアダと図鑑の素の能力値・装備込み能力値・戦闘技能が一致する', () => {
  const engine = newGame();
  for (const level of [1, 2, 3, 5, 6, 10, 11, 100]) {
    engine.award(0, xpThreshold(guide, level - 1) - engine.state.actors.ada.xp, ['ada']);
    for (const slot of Object.keys(engine.state.actors.ada.equipment)) assert.ok(engine.unequip('ada', slot));
    const row = guideActor(guide, 'ada', guide.actors.ada.initialJob, level, 'auto');
    assert.deepEqual(row.base, engine.stats('ada'));
    for (const item of Object.values(row.gear.equipment)) {
      engine.give(item, 1);
      assert.ok(engine.equip('ada', item));
    }
    assert.deepEqual(row.stats, engine.stats('ada'));
    assert.deepEqual(row.grants.filter(g => g.api === 'battle.skill').map(g => g.skill), engine.skills('ada'));
  }
});

test('図鑑は人物LvとクラスLvを独立に指定し実際のクラス習得条件で技能を絞る',()=>{
  const engine=newGame(),job=guide.actors.ada.initialJob;
  engine.award(0,xpThreshold(guide,9),['ada']);
  const novice=guideActor(guide,'ada',job,10,'none',1),trained=guideActor(guide,'ada',job,10,'none',2);
  assert.equal(novice.classLevel,1);assert.equal(novice.classBattles,0);
  assert.equal(trained.classLevel,2);assert.equal(trained.classBattles,classBattleThresholds(guide)[1]);
  assert.deepEqual(novice.stats,trained.stats);
  const gated=guide.jobs[job].grants.find(grant=>grant.classLevel===2);assert.ok(gated);
  assert.ok(!novice.grants.some(grant=>grant.skill===gated.skill));assert.ok(trained.grants.some(grant=>grant.skill===gated.skill));
  engine.state.actors.ada.classBattles={[job]:trained.classBattles};
  assert.deepEqual(trained.grants.filter(grant=>grant.api==='battle.skill').map(grant=>grant.skill),engine.skills('ada'));
});

test('仲間と全職の想定装備が職業条件を満たし、技能と上位武器の解放条件を参照できる', () => {
  for (const id of Object.keys(guide.actors)) for (const job of Object.keys(guide.jobs)) {
    const state = {actors: {[id]: {job}}};
    for (const mode of ['none', 'town', 'tier1', 'tier2']) {
      const {equipment, requirement} = guideGear(guide, id, job, 100, mode);
      for (const [slot, item] of Object.entries(equipment)) {
        assert.equal(guide.items[item].slot, slot);
        assert.ok(canEquip(guide, state, id, item));
      }
      if (equipment.weapon?.startsWith('exp_')) assert.ok(requirement);
    }
    for (const grant of guideActor(guide, id, job, 100, 'auto').grants) {
      assert.ok((grant.api === 'battle.skill' ? guide.skills : guide.fieldAbilities)[grant.skill]?.name);
    }
  }
});

test('千変6〜9階は各階の専用編成を抽選し、共通候補と他の階に重みを加えない', () => {
  const sections = guideBands(guide, false);
  const common = guideBands(guide, true).find(s => s.first === 6);
  assert.equal(common.last, 9);
  const additions = [
    ['cut_leaf', 'stone_log_escort', 'shell_stone_guard', 'mochi_escort', 'stone_sling'],
    ['foraging_column', 'barb_flight', 'sticky_escort', 'hunter_iron_moth', 'diviner_butterflies'],
    ['honey_den', 'amber_nest', 'bone_shield_archer', 'bomb_slinger_escort', 'drop_stone_escort', 'berry_escort', 'bubble_escort', 'bone_skull_drummer', 'scabbard_blade', 'bone_nest'],
    ['wind_flight', 'torch_oil_moth_swarm', 'oil_globe_firebrand', 'drop_moth_escort', 'scabbard_guard', 'company_rainmantle_archer_ant']
  ];
  for (const [index, ids] of additions.entries()) {
    const floor = index + 6;
    const section = sections.find(s => s.first === floor);
    assert.equal(section.last, floor);
    const pantry = {6:['soup_pot'],7:['soup_pot','honey_guard'],8:['honey_guard'],9:['honey_guard']};
    assert.deepEqual(section.groups.filter(g => !g.base && g.weight > 0).map(g => g.id).sort(), [...ids,...pantry[floor]].sort());
    for (const id of ids) {
      assert.ok(common.groups.some(g => g.id === id));
      assert.deepEqual(sections.filter(s => s.groups.some(g => g.id === id && g.weight > 0)).map(s => s.first), [floor]);
    }
  }
});

test('千変5〜10階の亜人は指定の系統だけが出現し、従来のスライム26種は混成で散らばり、新しい群れには13種が加わる', () => {
  const sections = guideBands(guide, false);
  const featured = ['goblin','goblin','orc','orc','ogre','ogre'];
  const pantryGroups = new Set(['honey_den','oil_apiary','soup_pot','honey_guard','gel_peel','grease_fire','fat_mender','syrup_brood','sugar_beans','tar_candy','pearl_spring','glazed_guard','royal_oil']);
  const slimes = new Set(), allSlimes = new Set();
  for (let floor = 5; floor <= 29; floor++) {
    const {groups} = sections.find(s => s.first <= floor && floor <= s.last);
    const present = groups.filter(g => g.weight > 0);
    const members = present.flatMap(g => g.members.map(m => guide.enemies[m.id]));
    if (floor <= 10) {
      for (const group of present) {
        const humanoids=group.members.map(m=>guide.enemies[m.id]).filter(m=>featured.includes(m.family));
        if (floor===8 && group.id==='bomb_slinger_escort') assert.deepEqual(humanoids.map(m=>m.id),['goblin_5_slinger']);
        else assert.ok(humanoids.every(m=>m.family===featured[floor-5]),group.id);
      }
      assert.ok(members.some(m=>m.family===featured[floor-5]));
    }
    for (const m of members) if (m.family==='slime') allSlimes.add(m.id);
    const originalGroups=present.filter(g=>!pantryGroups.has(g.id));
    const local=originalGroups.flatMap(g=>g.members.map(m=>guide.enemies[m.id])).filter(m=>m.family==='slime');
    assert.ok(local.length > 0, floor);
    for (const slime of new Set(local)) {
      if (slime.id === 'slime_5_drop') assert.ok([5,8,9].includes(floor));
      else assert.ok(!slimes.has(slime.id), slime.id);
      slimes.add(slime.id);
    }
    for (const g of originalGroups) {
      const count = g.members.filter(m => guide.enemies[m.id].family === 'slime').reduce((n,m) => n+m.count,0);
      if (count) assert.ok(count === 1 && g.count > 1, g.id);
    }
  }
  assert.equal(slimes.size,26);
  assert.equal(allSlimes.size,39);
});

test('虫6種の生息階が両方式の通常抽選にあり、雪虫と氷虫は別々に初登場した後で同時に出る',()=>{
  const habitats={
    iron_beetle:'地下4階、地下32〜36階',bone_beetle:'地下8階、地下27〜29階',
    glass_beetle:'地下10〜11階、地下43〜46階',mine_beetle:'地下12〜14階、地下51〜55階',
    snow_bug:'地下16〜19階、地下22〜24階、地下86〜92階',ice_beetle:'地下20〜24階、地下60〜64階、地下86〜92階'
  };
  for(const mode of ['classic','frontline']){
    const sections=guideBands(guide,false,mode);
    for(const [id,range] of Object.entries(habitats))assert.equal(monsterFloorText(sections,id),range);
    const mixed=sections.find(s=>s.first===22).groups.find(g=>g.id==='frost_brood');
    assert.ok(mixed.weight>0);assert.ok(['snow_bug','ice_beetle'].every(id=>mixed.members.some(m=>m.id===id)));
  }
});

test('新種13体が両戦闘方式の指定階に出現し、下層でも同じ種を引ける',()=>{
  const ranges={
    slime_10_tapioca:'地下11〜13階、地下39〜42階',slime_15_glacage:'地下16〜19階、地下39〜42階',
    slime_25_oilking:'地下25〜29階、地下56〜59階',
    slime_5_zoni:'地下5〜7階、地下34〜38階',slime_5_honey:'地下7〜9階、地下20〜24階',
    slime_10_aspic:'地下10〜12階、地下34〜38階',slime_10_marmalade:'地下10〜12階、地下34〜38階',
    slime_10_lard:'地下12〜14階',slime_15_tallow:'地下15〜18階、地下20〜24階',
    slime_15_codliver:'地下15〜18階、地下51〜55階',slime_15_syrup:'地下18〜21階、地下25〜29階',
    slime_20_azuki:'地下20〜24階、地下51〜55階',slime_25_asphalt:'地下25〜29階、地下51〜55階'
  };
  for(const mode of ['classic','frontline']){
    const sections=guideBands(guide,false,mode);
    for(const [id,expected] of Object.entries(ranges))assert.equal(monsterFloorText(sections,id),expected);
  }
});

test('全クラスの習得表に技能Lv1の対象と性能を表示する', () => {
  for (const job of Object.values(guide.jobs)) {
    for (const grant of job.grants) {
      const preview = classSkillPreview(guide, grant);
      assert.ok(preview.length > 0, grant.skill);
      assert.doesNotMatch(preview, /undefined|NaN|\[object Object\]/, grant.skill);
    }
  }
  const preview = id => classSkillPreview(guide, Object.values(guide.jobs).flatMap(job => job.grants).find(g => g.skill === id));
  assert.match(preview('venom'), /敵1体.*物理15ダメージ.*命中時80%で毒.*巡末HP−3/);
  assert.match(preview('thundercloud'), /クラシックは敵最大8体.*縦一列の敵最大3体.*魔力40%＋雷60%.*クラシック27／フロントライン32/);
  assert.match(preview('class_skill_rogue_heist'), /物理25ダメージ × 2回/);
  assert.match(preview('class_skill_bard_anthem'), /味方全体.*HP42回復.*速さ＋30%（3巡）/);
  assert.match(preview('class_skill_rogue_sidestep'), /味方1人.*肩代わり.*自分に100%で煙幕.*2巡/);
  assert.match(preview('class_skill_rogue_salvage'), /難度6以下.*Lv2から部品/);
  assert.match(preview('class_skill_surveyor_chart'), /周囲8マス/);
  assert.match(preview('ambush'), /40歩.*1回先制/);
  assert.match(preview('blood_light'), /HP4回復.*HP12消費/);
});
