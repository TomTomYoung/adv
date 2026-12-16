import assert from 'node:assert/strict';
import test from 'node:test';
import {projectGame} from '../src/application/projection.js';
import {restoreGame} from '../src/application/restore.js';
import {locationRoot,validateWorld} from '../src/core/world.js';
import {data,ready,start,choose,go} from './machine-helpers.mjs';

const garden='library_garden',room='machine_morning';
const visit=(g,location)=>go(g,{kind:'town',location});
function check(g,id,suffix=''){
  const town=projectGame(g).town;
  assert.equal(town.id,id);
  assert.equal(town.background,'assets/images/locations/'+id+suffix+'.webp');
  const old=JSON.parse(g.save());
  old.state.presentation.background=id===garden?'location_square':'location_guild';
  const {engine,restarted}=restoreGame(data,JSON.stringify(old));
  assert.equal(restarted,false);
  assert.deepEqual(JSON.parse(engine.save()),old);
  const restored=projectGame(engine).town;
  assert.equal(restored.background,town.background);
  assert.equal(restored.description,town.description);
  if(suffix)assert.notEqual(restored.description,data.locations[id].description);
}

test('Salome uses distinct scenery at all 47 locations',()=>{
  const sites=Object.keys(data.locations).filter(id=>locationRoot(data,id)?.id==='e2_academy');
  assert.equal(sites.length,47);
  assert.equal(new Set(sites.map(id=>data.assets.images[data.locations[id].background])).size,sites.length);
});

for(const [route,suffix] of [
  [['visit','now','send','finish'],'_open'],
  [['visit','half','finish'],'_half'],
  [['visit','wait','deliver','open','finish'],'_open'],
  [['visit','wait','deliver','half','finish'],'_half']
]){
  test('q145 garden at arrival, after completion and on return: '+route.join('/'),()=>{
    const g=ready();
    visit(g,garden);check(g,garden);
    start(g,'q145');
    for(const choice of route){
      choose(g,'q145',choice);
      if(g.state.mode==='town'&&g.state.townLocation===garden)check(g,garden,suffix);
    }
    assert.equal(g.state.quests.q145.stage,'completed');
    visit(g,'e2_academy');visit(g,garden);check(g,garden,suffix);
  });
}

for(const route of [['test','wait','morning'],['test','daughter','morning'],['test','player','cross'],['test','close'],['close']]){
  test('q178 ribbon and letter follow the chosen morning: '+route.join('/'),()=>{
    const g=ready();
    visit(g,room);check(g,room);
    start(g,'q178');
    for(const choice of route)choose(g,'q178',choice);
    const wait=route.includes('wait'),closed=route.includes('close');
    if(!closed)check(g,room,wait?'':'_letter');
    choose(g,'q178','finish');
    if(wait)check(g,room,'_empty');
    if(!closed&&!wait)choose(g,'q178','finish');
    assert.equal(g.state.quests.q178.stage,'completed');
    visit(g,'salome_inn');visit(g,room);check(g,room,wait?'_empty':'');
  });
}

test('invalid lists, duplicate artwork, duplicate labels and unknown scenes are rejected',()=>{
  const site=data.locations[room],[a,b]=site.storyBackdrop;
  for(const storyBackdrop of [[],[null],[a,{...b,asset:a.asset}],[a,{...b,label:a.label}],
    [a,{...b,asset:site.background}],[a,{...b,duringScene:'toString'}],[a,{...b,duringScene:'typo'}],
    [a,{...b,anyOf:['missing']}],[a,{...b,quest:'missing'}]]){
    const errors=validateWorld({...data,locations:{...data.locations,[room]:{...site,storyBackdrop}}});
    assert.ok(errors.some(e=>e.startsWith(room+': 物語の背景差分')));
  }
});
