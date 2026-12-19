import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,go,walk,checkpoint,drain,data,town} from './oddland-helpers.mjs';
import {navigateMaps,setTestFuel} from './helpers.mjs';
import {projectGame} from '../src/application/projection.js';
import {worldTravelView,worldCrossPlan,questReceptionReason} from '../src/core/world-travel.js';
import {commandTargets} from '../src/core/player-commands.js';
import {locationRoot} from '../src/core/world.js';

const upper='e2_underground',middle='e2_market',lower='e2_culvert';
const visit=(g,location)=>go(g,{kind:'town',location});
function cross(g,route){
  assert.ok(worldTravelView(g).actions.some(a=>a.intent.route===route&&a.enabled),route);
  if(g.state.mode==='dungeon')assert.ok(commandTargets(g).some(t=>t.id==='world-route:'+route));
  assert.ok(g.dispatch({type:'world.cross',route}),g.state.notice);
  drain(g);checkpoint(g);
}

test('walk the surveyed cathedral in both directions, with no oil, including both city exits',()=>{
  const g=fresh();setTestFuel(g,0);g.random=()=>0;
  assert.equal(g.dispatch({type:'world.cross',route:'cathedral_market'}),false);
  assert.equal(g.dispatch({type:'location.move',id:upper}),false);
  cross(g,'cathedral_square');
  for(let n=1;n<=8;n++){
    assert.equal(g.state.location.map,'water_cathedral_b'+n);
    assert.equal(g.map().floor,n);
    assert.ok(g.state.discovered[g.map().id].includes('11,5'));
    if(n===2||n===3){
      const route=n===2?'cathedral_crossing':'cathedral_market';
      const x=n===2?1:3;
      walk(g,x,3);cross(g,route);
      assert.equal(g.state.townLocation,n===2?upper:middle);
      cross(g,route);assert.equal(g.state.location.x,x);
    }
    if(n<8){walk(g,11,5);cross(g,'water_cathedral_b'+(n+1)+'_stairs');}
  }
  walk(g,6,3);
  assert.equal(g.map().objects[0].name,'踏査を終えた一行の銘板');
  for(let n=8;n>=2;n--){walk(g,1,1);cross(g,'water_cathedral_b'+n+'_stairs');}
  walk(g,1,1);cross(g,'cathedral_square');
  assert.equal(g.state.townLocation,'hikarigaeri_square');
  assert.equal(g.state.light,0);
});

test('both fourth floors join the drainage corridor, and a flooded branch blocks passage',()=>{
  const g=fresh();
  visit(g,lower);
  assert.match(worldCrossPlan(g,'undercity_water').reason,/水没/);
  assert.equal(g.dispatch({type:'world.cross',route:'undercity_water'}),false);
  assert.equal(g.state.townLocation,lower);
  cross(g,'undercity_fire');assert.equal(g.state.location.map,'kagaribi_crossroads');
  assert.equal(g.map().floor,4);assert.equal(g.state.worldTravel.returnAnchor,'undercity');
  cross(g,'undercity_fire');assert.equal(g.state.townLocation,lower);
  visit(g,'hikarigaeri_square');
  assert.ok(g.dispatch({type:'travel',dungeon:'region_1'}));
  navigateMaps(g,'region_1_canal_b');walk(g,9,5);
  assert.equal(g.map().floor,4);cross(g,'undercity_water');
  assert.equal(g.state.townLocation,lower);
  cross(g,'undercity_water');assert.equal(g.state.location.map,'region_1_canal_b');
  cross(g,'undercity_water');assert.equal(g.state.townLocation,lower);
});

test('the fire labyrinth surface stair and a return mark have different destinations',()=>{
  const g=fresh();visit(g,lower);cross(g,'undercity_fire');
  assert.ok(g.dispatch({type:'retreat'}));drain(g);
  assert.equal(g.state.townLocation,lower);
  cross(g,'undercity_fire');
  // Isolate the exit from the cargo gate puzzle between the fourth and first floor.
  g.teleport('kagaribi_f1',1,1,'east');checkpoint(g);
  assert.ok(g.trigger('interact','exit'));drain(g);
  assert.equal(g.state.townLocation,'hikarigaeri_square');checkpoint(g);
  cross(g,'kagaribi_surface');assert.equal(g.state.location.map,'kagaribi_f1');
});

const desks=[
  [upper,'region_3','q021'],[upper,'prayerless_valley','q193'],
  [middle,'region_6','q051'],[middle,'moving_village','q194'],
  [lower,'region_10','q091']
];
for(const [location,dungeon,id] of desks)test(dungeon+' departs from its own floor and returns to the underground city',()=>{
  const g=fresh();
  assert.equal(g.accept(id),false);
  assert.equal(g.dispatch({type:'travel',dungeon}),false);
  visit(g,location);assert.ok(g.accept(id),g.state.notice);
  const board=projectGame(g);
  assert.ok(board.town.dungeons.some(d=>d.id===dungeon));
  assert.equal(board.tracked.receptionHere,true);
  const away=location===upper?middle:upper;
  town(g,away);
  assert.equal(g.dispatch({type:'travel',dungeon}),false);
  assert.equal(g.dispatch({type:'quest.travel',id}),false);
  assert.equal(g.dispatch({type:'quest.town',id}),false);
  town(g,location);
  assert.ok(g.dispatch({type:'travel',dungeon}));
  assert.equal(g.state.dungeons.active.id,dungeon);checkpoint(g);
  const label=data.locations[location].localName+'への帰路';
  assert.equal(projectGame(g).dungeon.here.find(o=>o.kind==='exit').name,label);
  assert.equal(commandTargets(g).find(t=>t.id==='object:exit').name,label);
  assert.ok(g.trigger('interact','exit'));drain(g);
  assert.equal(g.state.townLocation,location);checkpoint(g);
  assert.ok(g.dispatch({type:'travel',dungeon}));
  assert.ok(g.dispatch({type:'retreat'}));drain(g);
  assert.equal(g.state.townLocation,location);checkpoint(g);
  if(id==='q193'||id==='q194'){
    assert.ok(g.dispatch({type:'quest.town',id}));
    assert.equal(g.state.townLocation,'e2_'+id+'_entry');
    assert.equal(locationRoot(g.data,g.state.townLocation).id,upper);
  }else{
    assert.ok(g.dispatch({type:'quest.travel',id}));
    assert.equal(g.state.dungeons.active.id,dungeon);
  }
  checkpoint(g);
});

test('Nio keeps the original board and the crossroads reception',()=>{
  const g=fresh();
  assert.equal(questReceptionReason(data,g.state,'q221'),'');
  visit(g,upper);assert.equal(questReceptionReason(data,g.state,'q221'),'');
  visit(g,middle);assert.ok(questReceptionReason(data,g.state,'q221'));
});

test('the 32 destination jobs have one desk each and no surface reception',()=>{
  const g=fresh(),desks=data.worldTravel.questDesks;
  assert.equal(Object.keys(desks).length,32);
  for(const [id,location] of Object.entries(desks)){
    const n=data.quests[id].number;
    assert.equal(location,n===193||n>=21&&n<=30?upper:n===194||n>=51&&n<=60?middle:lower);
    assert.match(questReceptionReason(data,g.state,id),/地下街/);
  }
  for(const location of [upper,middle,lower]){
    visit(g,location);
    for(const [id,desk] of Object.entries(desks))assert.equal(!questReceptionReason(data,g.state,id),location===desk,id);
  }
});

test('a pre-move street save can leave, while a surface expedition keeps its return anchor',()=>{
  const g=fresh();visit(g,middle);
  const raw=JSON.parse(g.save());delete raw.state.worldTravel.visited.undercity;
  const restored=fresh();restored.load(JSON.stringify(raw));assert.equal(restored.state.townLocation,middle);
  cross(restored,'cathedral_market');
  const old=fresh();old.teleport('region_3_f1',1,1);
  restored.load(old.save());assert.ok(restored.dispatch({type:'retreat'}));
  assert.equal(restored.state.townLocation,'hikarigaeri_square');
});
