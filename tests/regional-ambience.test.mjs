import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {projectGame} from '../src/application/projection.js';
import {navigateMaps,newGame} from './helpers.mjs';
import {border,drain,fresh,go} from './oddland-helpers.mjs';

const town=location=>({kind:'town',location});
const entrance=map=>({kind:'dungeon',map,x:1,y:1});

function expectSound(game,ambience,music){
  const model=projectGame(game);
  const assets=game.data.assets.audio;
  if(ambience)assert.ok(assets[ambience],ambience);
  assert.equal(model.ambience,ambience?assets[ambience]:null);
  assert.equal(model.music,assets[music]);
}

test('crossing customs, visiting the market and sailing to the island select the local ambience independently of the score',()=>{
  const game=fresh();
  border(game);
  go(game,entrance('e2_border_customs'));
  expectSound(game,'ambience_border','explore_border');
  go(game,town('oddland_market'));
  expectSound(game,'ambience_market','explore_border');
  go(game,town('oddland_market_inn'));
  expectSound(game,null,'explore_border');
  go(game,entrance('e2_royal_lakeshore'));
  expectSound(game,'ambience_lakeshore','explore_royal');
  go(game,entrance('e2_royal_island'));
  const restored=fresh();
  restored.load(game.save());
  expectSound(restored,'ambience_lakeshore','explore_royal');
});

test('water and market switch along the canal, and field sounds wait until the battle reward screen closes',()=>{
  const game=fresh();
  go(game,town('e2_canal_quarter'));
  expectSound(game,'ambience_canal','exploration');
  go(game,town('e2_canal_night_market'));
  expectSound(game,'ambience_market','exploration');
  go(game,entrance('e2_salome_canal'));
  expectSound(game,'ambience_canal','explore_salome');
  game.startBattle('roaming_1',{win:[],lose:[],escape:[]},{naturalPreemptive:false});
  expectSound(game,null,'battle');
  game.finishBattle('win');
  assert.ok(game.state.battleResult);
  expectSound(game,null,'explore_salome');
  drain(game);
  expectSound(game,'ambience_canal','explore_salome');
  game.state.presentation.music=null;
  assert.equal(projectGame(game).ambience,null,'scripted silence also silences the field');
});

test('first-edition waterways use the water loop and the neighbouring ordinary floor is quiet',()=>{
  const game=newGame();
  game.random=()=>.999999;
  assert.ok(game.dispatch({type:'travel',dungeon:'region_1'}));
  expectSound(game,null,'exploration');
  navigateMaps(game,'region_1_canal_a');
  expectSound(game,'ambience_canal','exploration');
  navigateMaps(game,'region_1_f1');
  expectSound(game,null,'exploration');
});

test('archive, workshop and graveyard sounds follow the activity at each site',()=>{
  const game=fresh();
  for(const [place,ambience,music] of [
    ['library_copy_room','ambience_archive','explore_salome'],
    ['library_clock',null,'explore_salome'],
    ['e2_q105_shop','ambience_workshop','exploration'],
    ['e2_q109_forge',null,'exploration'],
    ['e2_two_graves_cemetery','ambience_graveyard','exploration'],
    ['e2_pillar_archive','ambience_archive','exploration'],
    ['e2_levee',null,'exploration']
  ]){
    go(game,town(place));
    expectSound(game,ambience,music);
  }
});

test('entering the first-edition archive starts the same archive loop with its original exploration score',()=>{
  const game=newGame();
  assert.ok(game.dispatch({type:'travel',dungeon:'region_5'}));
  assert.equal(game.state.location.map,'region_5_f1');
  expectSound(game,'ambience_archive','exploration');
});

test('the asset library lists seven distinct playable environment recordings and identifies the editions using them',async()=>{
  const catalog=JSON.parse(await readFile(new URL('../asset-library/catalog.json',import.meta.url),'utf8'));
  const sites=[
    ['ambience_border','e2_border_customs',2],
    ['ambience_market','oddland_market',2],
    ['ambience_canal','region_1_canal_a',3],
    ['ambience_lakeshore','e2_royal_lakeshore',2],
    ['ambience_archive','region_5_f1',3],
    ['ambience_workshop','e2_q105_shop',2],
    ['ambience_graveyard','e2_two_graves_cemetery',2]
  ];
  const recordings=new Set();
  for(const [id,site,editions] of sites){
    const rows=catalog.items.filter(item=>item.ids.includes(id));
    assert.equal(rows.length,1,id);
    const [row]=rows;
    assert.equal(row.kind,'環境音');
    assert.equal(row.state,'本編に割当');
    const found=row.refs.find(ref=>catalog.labels[Math.floor(ref/4)].includes('（'+site+'）'));
    assert.ok(found!==undefined,site);
    assert.equal(found%4,editions,site);
    const recording=await readFile(new URL('../'+row.path,import.meta.url));
    assert.equal(recording.toString('ascii',0,4),'OggS',id);
    recordings.add(row.path);
  }
  assert.equal(recordings.size,sites.length);
});
