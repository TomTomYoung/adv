import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,drain} from './helpers.mjs';
import {projectGame} from '../src/application/projection.js';
import {oils,oilId} from '../src/core/oil-catalog.js';
import {merchants,quarry,offer,recordVictory} from '../src/core/oil-sources.js';
import {kit,hasOil,oilPool,consumeFuel,sourceOf,persistent} from '../src/core/flame.js';
import {fieldLamps} from '../src/application/lamp-commands.js';
import {ignitionReason} from '../src/core/fire-hazards.js';

const act=(g,key,lamp=1)=>g.dispatch({type:'firecraft',key,lamp});
const warp=(g,map,x=1,y=1)=>{g.teleport(map,x,y);drain(g);};
const fill=(g,n)=>{
  g.give(oilId(n),1);
  const row=fieldLamps(g,null).rows[0].oils.find(o=>o.intent.n===n);
  assert.ok(row);assert.ok(g.dispatch(row.intent));
};
function light(g,n){
  if(g.state.personalLights[0].lit)assert.ok(g.dispatch({type:'lamp',lamp:1,actor:'ada',method:'extinguish'}));
  fill(g,n);assert.ok(g.dispatch({type:'lamp',lamp:1,actor:'ada',method:'flint'}));
  assert.ok(hasOil(g.state,n));
}
test('six groups · 60 distinct bottles can be poured, kindled, and projected',()=>{
  const g=newGame();warp(g,'region_1_f1');
  assert.equal(new Set(oils.map(o=>o.name)).size,60);
  for(const group of new Set(oils.map(o=>o.group)))assert.equal(oils.filter(o=>o.group===group).length,10);
  for(const o of oils){
    light(g,o.n);
    assert.equal(g.state.inventory[o.id],0);
    assert.ok(projectGame(g).lampPanel.rows[0].description.includes(o.effect));
  }
  const saved=newGame();saved.load(g.save());assert.ok(hasOil(saved.state,60));
});
test('shop and kitchen check price, stock, owner and ration before payment',()=>{
  const g=newGame(),s=g.state;
  assert.equal(act(g,'get:1'),false);s.townLocation='hikarigaeri_shop';s.gold=4;
  assert.equal(act(g,'get:1'),false);assert.equal(s.gold,4);
  s.gold=20;assert.ok(act(g,'get:1'));assert.equal(s.gold,15);
  g.give('ration',1);s.actors.ada.hp=1;assert.ok(act(g,'cook:1'));
  assert.equal(s.actors.ada.hp,Math.min(36,g.stats('ada').hp));assert.equal(s.inventory.oil_01,0);
  for(const n of Object.keys(merchants)){
    s.townLocation=g.data.locations[merchants[n][0]]?merchants[n][0]:'hikarigaeri_guild';s.gold=500;
    for(const [k,v] of Object.entries(merchants[n][3]??{}))g.give(k,v);
    while(offer(g.data,s,+n).preparation)assert.ok(act(g,'get:'+n));
    assert.ok(act(g,'get:'+n),n);
  }
});
test('ten mixtures reject absent materials and spend each component once',()=>{
  for(let n=41;n<=50;n++){
    const g=newGame(),s=g.state,cost=offer(g.data,s,n).cost;
    assert.ok(!act(g,'get:'+n));
    for(const [k,v] of Object.entries(cost))g.give(k,v);
    assert.ok(act(g,'get:'+n));assert.equal(s.inventory[oilId(n)],1);
    assert.equal(act(g,'get:'+n),false);
  }
});
test('defeated species and floor gate all ten monster oils',()=>{
  const g=newGame();
  quarry.forEach(([map,id],i)=>{
    warp(g,map);const key='get:'+(31+i);
    assert.ok(!act(g,key));
    recordVictory(g,{enemies:[{id,hp:0}]},'win');
    assert.ok(act(g,key),key);assert.ok(!act(g,key));
  });
});
test('top up, transfer, save and rekindle keep the current and next effects separate',()=>{
  const g=newGame();warp(g,'kagaribi_f1');light(g,41);fill(g,1);
  const s=g.state;
  assert.ok(hasOil(s,41));assert.equal(projectGame(g).dungeon.lighting.sources.find(x=>x.personal).radius,7);
  const fire=action=>g.dispatch({type:'dungeon.action',system:'fires',target:'portable',lamp:1,action});
  assert.ok(fire('collect'));assert.ok(fire('extinguish'));assert.ok(fire('transplant'));assert.ok(hasOil(s,41));
  const h=newGame();h.load(g.save());assert.ok(hasOil(h.state,41));
  assert.ok(fire('extinguish'));assert.ok(fire('ignite'));assert.ok(hasOil(s,1));
});
test('fuel history, targeted encounter weights and pump repair',()=>{
  const g=newGame();warp(g,'region_1_landing');const s=g.state;
  const v={fuel:1,flame:{oil:31}};
  assert.deepEqual(Array.from({length:5},()=>consumeFuel(v,s.location,false,90)),[0,0,0,0,1]);
  const candidate=Object.entries(g.data.encounters).find(([,e])=>e.enemies.includes('kagaribi_soot_moth'))[0];
  light(g,45);assert.deepEqual(oilPool(g.data,s,[{encounter:candidate,weight:1}]),[]);
  warp(g,'region_1_landing',5,3);assert.ok(ignitionReason(g.data,s));g.give(oilId(22),1);
  assert.ok(act(g,'work:22:landing_pipe'));assert.equal(ignitionReason(g.data,s),'');
});
test('spirit conditions require actual events, not the description alone',()=>{
  const g=newGame(),s=g.state;
  for(let n=51;n<=60;n++)assert.ok(!act(g,'get:'+n));
  warp(g,'kagaribi_f1');
  const fire=(action,target)=>g.dispatch({type:'dungeon.action',system:'fires',action,target});
  assert.ok(fire('collect','entry'));warp(g,'kagaribi_f1',8,5);
  assert.ok(fire('transplant','calm'));assert.ok(act(g,'get:52'));
  warp(g,'region_4_f1',17,4);
  assert.ok(g.dispatch({type:'dungeon.action',system:'mirrors',action:'warp',target:'mirror_1_2'}));
  assert.ok(act(g,'get:55'));
  warp(g,'region_9_f1',1,2);
  for(const phase of ['west','east'])assert.ok(g.dispatch({type:'dungeon.action',system:'terrain',action:'shift',target:'orrery_1',phase}));
  assert.ok(act(g,'get:59'));
});
