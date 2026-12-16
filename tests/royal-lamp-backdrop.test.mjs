import test from 'node:test';
import assert from 'node:assert/strict';
import {projectGame} from '../src/application/projection.js';
import {restoreGame} from '../src/application/restore.js';
import {data,ready,start,choose,go} from './royal-helpers.mjs';

function check(g,id,lit=false){
  const town=projectGame(g).town;
  assert.equal(town.id,id);
  assert.equal(town.background,'assets/images/locations/'+id+(lit?'_lit':'')+'.webp');
  if(id==='royal_lamp')assert.match(town.description,lit?/青白い光/:/窓から差す光/);
  const legacy=JSON.parse(g.save());
  legacy.state.presentation.background='location_guild';
  const {engine,restarted}=restoreGame(data,JSON.stringify(legacy));
  assert.equal(restarted,false);
  assert.deepEqual(JSON.parse(engine.save()),legacy);
  const restored=projectGame(engine).town;
  assert.equal(restored.background,town.background);
  assert.equal(restored.description,town.description);
}

const main='royal_lamp',annex='royal_other_lamp';
for(const [route,ending] of [
  [['roles'],'pair'],
  [['roles','both'],'separate'],
  [['pair','wait','return'],'flex'],
  [['pair','listen','both','fetch','return'],'separate'],
  [['pair','listen'],'flex']
]){
  test('q168 '+route.join('/')+': only the tested lamp lights, including old saves and visits after payment',()=>{
    const g=ready(),id='q168';
    go(g,{kind:'town',location:main});
    check(g,main);
    start(g,id);
    for(const step of route){
      choose(g,id,step);
      check(g,step==='wait'||step==='fetch'?annex:main);
    }
    choose(g,id,'test');
    check(g,main,true);
    if(g.state.stories[id].values.brotherAt==='other'){
      choose(g,id,'fetch');
      check(g,annex);
      choose(g,id,'return');
      check(g,main,true);
    }
    choose(g,id,'invoice');
    choose(g,id,ending);
    assert.equal(g.state.quests[id].outcome,ending);
    go(g,{kind:'town',location:annex});
    check(g,annex);
    go(g,{kind:'town',location:main});
    check(g,main,true);
  });
}

test('all four road settlements have distinct views, including linked rooms',()=>{
  const visited=new Set(),art=new Map();
  function visit(site){
    assert.ok(!visited.has(site.id),site.id);
    visited.add(site.id);
    const file=data.assets.images[site.background];
    assert.ok(file,site.id);
    assert.ok(!art.has(file),site.id+' shares its view with '+art.get(file));
    art.set(file,site.id);
    for(const child of Object.values(data.locations))if(child.parent===site.id)visit(child);
  }
  for(const id of ['oddland_border','oddland_market','oddland_plateau','oddland_village'])visit(data.locations[id]);
  assert.equal(visited.size,78);
});
