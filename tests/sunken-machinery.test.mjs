import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame} from './helpers.mjs';
import {ready,go,start,choose,drain,walk} from './royal-helpers.mjs';
import {installDOM} from './view-dom.mjs';
import {replaceView} from '../src/view/view-layout.js';
import {mapSection} from '../src/view/minimap.js';
import {projectGame} from '../src/application/projection.js';

const site=(x,y)=>({kind:'dungeon',dungeon:'region_7',map:'region_7_f1',x,y});
const air=g=>projectGame(g).dungeon.systems.find(s=>s.id==='air');
const raised=g=>g.state.dungeons.persistent.region_7.systems.air.raised;
const raise=target=>({type:'dungeon.action',system:'air',action:'raise',target});
function machine(g){
  const before=g.save(),m=projectGame(g).dungeon?.machine;
  assert.equal(g.save(),before);
  return m;
}
function quest(){
  const g=ready();g.state.vars.region_7=3;start(g,'q070');return g;
}

test('each of the four air stations opens only its own passage and survives reload',()=>{
  const g=newGame(1789);g.random=()=>.999999;
  assert.ok(g.dispatch({type:'travel',dungeon:'region_7'}));
  const devices=g.data.dungeons.region_7.systems.air.devices;
  assert.equal(devices.length,4);
  const ids=[];
  for(const d of devices){
    g.teleport(d.map,d.x,d.y,'east');
    const before=projectGame(g).dungeon;
    assert.equal(before.machine.mode,'submerged');
    assert.equal(before.cells[d.y][2].wall,true);
    assert.equal(before.cells[d.y][1].waterDepth,3);
    const card=air(g).cards[0];
    assert.ok(card.text.includes(`補給地点 (1,${d.y}) ／ 通路 (2,${d.y})`));
    assert.ok(g.dispatch(card.actions[0].intent));drain(g);
    ids.push(d.id);assert.deepEqual(raised(g),ids);
    const saved=g.save();g.load(saved);
    assert.equal(machine(g).mode,'raised');
    const after=projectGame(g).dungeon;
    assert.equal(after.cells[d.y][1].waterDepth,0);
    assert.equal(after.cells[d.y][2].wall,false);
    assert.equal(after.cells[d.y][3].waterDepth,3);
    assert.equal(air(g).cards[0].actions[0].enabled,false);
    assert.equal(g.dispatch(raise(d.id)),false);assert.deepEqual(raised(g),ids);
  }
});

test('air count distinguishes a refill point, the newly opened passage and underwater travel',()=>{
  const g=ready();go(g,site(1,2));
  assert.match(projectGame(g).dungeon.airStatus,/空気 35\/36　水中/);
  assert.equal(g.dispatch(raise('float_1_1')),false);
  assert.ok(g.dispatch(raise('float_1_0')));drain(g);
  assert.match(projectGame(g).dungeon.airStatus,/空気 36\/36　補給地点/);
  assert.ok(air(g).actions[0].enabled);
  walk(g,2,2);assert.equal(machine(g),undefined);
  assert.match(air(g).airStatus,/36\/36　水上/);assert.equal(air(g).actions[0].enabled,false);
  walk(g,3,2);assert.match(air(g).airStatus,/35\/36　水中/);
  g.state.dungeons.active.systems.air.air=10;
  assert.match(air(g).airStatus,/水中・残量注意/);
  walk(g,1,2);assert.equal(machine(g).mode,'raised');
  assert.match(air(g).airStatus,/36\/36　補給地点/);
});

test('the chart combines a raised device with its pocket and keeps the player and unknown cells intact',()=>{
  const dom=installDOM();
  try{
    const g=ready();go(g,site(1,2));
    function map(hidden=false){
      const m=projectGame(g);
      if(hidden)m.dungeon.cells[2][1].known=false;
      dom.root.replaceChildren(mapSection(m));
      return dom.root.querySelector('.minimap').querySelectorAll('.map-cell');
    }
    const cell=cells=>cells.find(c=>c.dataset.x==='1'&&c.dataset.y==='2');
    const cells=Array.from(map()),before=cell(cells);
    assert.equal(before.querySelector('.map-air').dataset.air,'station');
    assert.ok(before.querySelector('.map-player'));
    assert.ok(cells.some(c=>c.querySelector('.map-air')?.dataset.air==='pocket'));
    assert.ok(g.dispatch(raise('float_1_0')));drain(g);walk(g,2,2);
    const icons=cell(Array.from(map())).querySelectorAll('.map-air');
    assert.equal(icons.length,1);assert.equal(icons[0].dataset.air,'raised');
    assert.equal(cell(Array.from(map(true))).querySelector('.map-air'),null);
  }finally{dom.restore();}
});

test('q070 shows evacuation and actual valves only on arrival, leaving other stations untouched',()=>{
  const g=quest();
  assert.equal(machine(g).mode,'entry');assert.equal(machine(g).evacuated,false);
  choose(g,'q070','divide');choose(g,'q070','evacuate');assert.equal(machine(g),undefined);
  choose(g,'q070','escort');assert.equal(machine(g),undefined);
  for(const [i,district] of ['outer','store','core'].entries()){
    choose(g,'q070','back');
    assert.equal(machine(g).label,`制御台・${i}/3`);assert.equal(machine(g).evacuated,true);
    assert.ok(g.dispatch({type:'choose',id:district}));drain(g);
    assert.ok(g.state.journey);assert.equal(machine(g),undefined);
    go(g,g.data.quests.q070.story.worldPlaces[district]);drain(g);
    const m=machine(g);assert.equal(m.mode,district);
    assert.deepEqual(m.valves,[true,i>=1,i>=2]);
    assert.ok(m.label.endsWith(`${i+1}/3`));
    assert.deepEqual(raised(g),[]);
  }
  choose(g,'q070','finish');assert.equal(machine(g),undefined);
  assert.equal(g.state.quests.q070.outcome,'informed');
});

test('q070 displays the crate at the store only until it leaves for the harbor',()=>{
  const g=quest();choose(g,'q070','salvage');
  assert.equal(machine(g).mode,'salvage');assert.deepEqual(machine(g).valves,[false,false,false]);
  choose(g,'q070','carry');assert.equal(machine(g),undefined);
  choose(g,'q070','finish');assert.equal(machine(g),undefined);
  assert.deepEqual(raised(g),[]);
});

test('q070 never paints valves over the battle started at the control desk',()=>{
  const g=quest();choose(g,'q070','all',{combat:'pending'});
  assert.equal(g.state.battle.encounter,'boss_7');assert.equal(machine(g),undefined);
});

test('the air counter stays out of the staircase command text and the manual action remains available',()=>{
  const g=ready();go(g,site(1,1));
  const dom=installDOM();let view;
  try{
    const ui={status(){},menu(){},help(){},soundEnabled:()=>false,effectsMode:()=> 'off'};
    for(const layout of ['scene','classic']){
      view=replaceView(view,layout,dom.root,()=>{},ui);
      view.render(projectGame(g));
      const counter=dom.root.querySelector(layout==='scene'?'.scene-air':'.surface-notice');
      assert.match(counter.textContent,/空気 36\/36　補給地点/);
      if(layout==='scene'){
        assert.doesNotMatch(view.pages.join(''),/空気 36\/36/);
        assert.match(view.pages.join(''),/地上への階段/);
      }
      assert.ok(Array.from(dom.root.querySelectorAll('button')).some(b=>b.textContent==='任意調べる'&&!b.disabled));
    }
  }finally{view?.destroy();dom.restore();}
});
