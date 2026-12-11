import test from 'node:test';
import assert from 'node:assert/strict';
import {projectGame} from '../src/application/projection.js';
import {fieldMusic} from '../src/core/regional-music.js';
import {fresh,border,go,data} from './oddland-helpers.mjs';

const expectTrack=(game,id)=>assert.equal(projectGame(game).music,game.data.assets.audio[id]);
const town=id=>({kind:'town',location:id});

test('crossing the border, visiting a shop, entering the old realm and loading there selects the local score',()=>{
  const game=fresh();
  expectTrack(game,'exploration');
  border(game);
  expectTrack(game,'explore_border');
  go(game,town('oddland_supply'));
  expectTrack(game,'explore_border');
  go(game,town('oddland_village'));
  expectTrack(game,'explore_royal');
  assert.equal(game.state.presentation.music,'exploration');
  const restored=fresh();
  restored.load(game.save());
  expectTrack(restored,'explore_royal');
  assert.ok(restored.dispatch({type:'travel',dungeon:'region_7'}));
  expectTrack(restored,'explore_royal');
});

test('a trip to Salome changes the score on the high road, plays the battle score, and resumes the local score',()=>{
  const game=fresh();
  go(game,town('e2_sakashita'));
  expectTrack(game,'exploration');
  assert.ok(game.dispatch({type:'world.cross',route:'salome_road_home'}));
  expectTrack(game,'explore_salome');
  assert.ok(game.startBattle('roaming_1',{win:[],lose:[],escape:[]},{naturalPreemptive:false})!==false);
  expectTrack(game,'battle');
  game.finishBattle('escape');
  expectTrack(game,'explore_salome');
  go(game,town('e2_archive'));
  expectTrack(game,'explore_salome');
  go(game,town('hikarigaeri_square'));
  expectTrack(game,'exploration');
});

test('map, entrance interiors, scripted music, earlier editions and legacy expeditions retain their own assignments',()=>{
  const road={mode:'dungeon',location:{map:'e2_village_road'}};
  const music=(state,key='exploration')=>fieldMusic(data,state,key);
  assert.equal(music(road),'explore_royal');
  assert.equal(music(road,'battle'),'battle');
  assert.equal(music(road,null),null);
  assert.equal(fieldMusic({},road,'exploration'),'exploration');
  assert.equal(music({mode:'dungeon',location:{map:'region_1_f1'}}),'exploration');
  assert.equal(music({mode:'dungeon',location:{map:'e2_trade_refuge'}}),'explore_border');
  assert.equal(music({mode:'dungeon',location:{map:'e2_observatory_rescue'}}),'explore_royal');
  const interior={...data,locations:{...data.locations,music_test:{id:'music_test',dungeonEntrance:{map:'e2_salome_canal'}}}};
  assert.equal(fieldMusic(interior,{mode:'town',townLocation:'music_test'},'exploration'),'explore_salome');
  const oldExpedition={mode:'dungeon',location:{map:'region_5_f1'},dungeons:{active:{id:'region_5'}},worldTravel:{returnAnchor:'hikarigaeri'}};
  assert.equal(music(oldExpedition),'exploration');
});
