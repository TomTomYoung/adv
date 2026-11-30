import test from 'node:test';
import assert from 'node:assert/strict';
import {projectGame} from '../src/application/projection.js';
import {objectVisible} from '../src/core/quest-events.js';
import {nextQuestPlace} from '../src/core/quest-navigation.js';
import {arrive,checkpoint,choose,depart,go,resume} from './world-route-helpers.mjs';
import {drain,goWorldLocation,inspect} from './helpers.mjs';
import {catalog,data,expectedValues,migrated,previous,ready,routes,states} from './q113-world-helpers.mjs';

const q='q113',quest=data.quests[q],story=quest.story,graph=states();
const v=g=>g.state.stories[q].values;
const play=(g,path)=>{for(const id of path.split(' '))choose(g,q,id);};
const allowed=(g,id)=>projectGame(g).dialog.options.some(o=>o.id===id&&o.enabled);
function oldCell(g){
  const p=nextQuestPlace(data,g.state,q);
  assert.deepEqual([p.map,p.x,p.y],['region_2_f1',4,1]);g.teleport(p.map,p.x,p.y);
  inspect(g,'q113_scene');drain(g);assert.equal(g.state.waiting?.type,'choice');
}

test('q113 routes saved acceptances to the original mine event and new acceptances to the inn',()=>{
  for(const [id,script] of Object.entries(previous.quests[q].scripts))assert.deepEqual(data.scripts[id],script);
  assert.deepEqual(Object.keys(quest.outcomes),catalog.quests.e2[q].expectedOutcomes);
  const g=ready(q,{start:'reception'}),old=migrated(ready(q,{old:true,start:'reception'}));
  assert.deepEqual(nextQuestPlace(data,g.state,q),story.worldPlaces.inn);
  oldCell(old);assert.ok(old.state.flags.legacyStoryRoutes[q]);
  const map=data.maps.region_2_f1,object=map.objects.find(o=>o.id==='q113_scene');
  assert.ok(objectVisible(old.state,map,object));assert.equal(objectVisible(g.state,map,object),false);
  for(const {location} of Object.values(story.worldPlaces)){
    assert.equal(data.locations[location].parent,'e2_snow_road');goWorldLocation(g,location);checkpoint(g);
  }
  assert.equal(data.locations.e2_snow_road.parent,'e2_cart_surface');
});

for(const r of routes[q])test('q113 '+r.path.join('/')+' keeps the original outcome, reward and recipient',()=>{
  const now=ready(q),old=migrated(ready(q,{old:true}));
  for(const [g,path] of [[now,r.path],[old,r.old]]){
    for(const id of path.slice(0,-1)){choose(g,q,id);checkpoint(g);}
    const gold=g.state.gold,xp=g.state.actors.ada.xp,inventory=structuredClone(g.state.inventory);
    choose(g,q,path.at(-1));checkpoint(g);assert.equal(g.state.quests[q].outcome,r.outcome);
    assert.equal(g.state.gold-gold,69);assert.equal(g.state.actors.ada.xp-xp,57);assert.deepEqual(g.state.inventory,inventory);
    assert.throws(()=>g.complete(q,r.outcome));
    const settled=[g.state.gold,g.state.actors.ada.xp];
    g.run(g===now?quest.model.entryScript:'q113.visit');drain(g);assert.deepEqual([g.state.gold,g.state.actors.ada.xp],settled);
  }
  for(const [key,value] of Object.entries(expectedValues(q,r)))assert.equal(v(now)[key],value,key);
});

test('q113 the scout leaves Odo and his sapling at the inn; consent and reading remain separate',()=>{
  const g=ready(q);play(g,'look scout');
  assert.deepEqual([v(g).odoAt,v(g).boxAt,v(g).saplingAt],['inn','odo','box']);
  play(g,'back post receive');assert.equal(allowed(g,'read'),false);
  assert.equal(g.dispatch({type:'choose',id:'read'}),false);assert.equal(v(g).secondLetter,false);
  play(g,'permission back');checkpoint(g);assert.ok(v(g).permission);assert.equal(v(g).secondLetter,false);
  assert.equal(allowed(g,'climb'),false);
  play(g,'post read back climb');assert.equal(v(g).weather,false);assert.equal(allowed(g,'daughter'),false);
  choose(g,q,'report');assert.ok(allowed(g,'daughter'));
});

test('q113 counts completed legs only on arrival, and a retreat to the inn resets the current attempt',()=>{
  const g=ready(q);play(g,'look scout report back');depart(g,'climb');checkpoint(g);
  assert.equal(v(g).stages,0);arrive(g,q);assert.equal(v(g).stages,1);
  assert.equal(allowed(g,'daughter'),false);depart(g,'back');checkpoint(g);assert.equal(v(g).stages,1);
  arrive(g,q);assert.equal(v(g).stages,0);assert.equal(v(g).odoAt,'inn');assert.ok(v(g).weather);
  play(g,'post receive permission read back climb');depart(g,'daughter');checkpoint(g);
  assert.equal(v(g).stages,1);assert.equal(v(g).saplingAt,'box');arrive(g,q);
  assert.equal(v(g).stages,2);assert.equal(v(g).saplingAt,'box');choose(g,q,'plant');assert.equal(v(g).saplingAt,'home');
});

test('q113 the new owner may consent while Odo still keeps the box and can withdraw to the valley',()=>{
  const g=ready(q);play(g,'look scout report back climb owner');
  assert.equal(allowed(g,'book'),false);assert.equal(g.dispatch({type:'choose',id:'book'}),false);
  play(g,'offer');checkpoint(g);assert.ok(v(g).ownerConsent);assert.equal(v(g).booked,false);
  assert.equal(v(g).destination,'undecided');assert.equal(v(g).boxAt,'odo');
  play(g,'valley entrust');assert.equal(v(g).saplingAt,'bed');assert.equal(v(g).booked,false);
});

test('q113 every local scene reopens with the same cast, text and choices after a rescue',()=>{
  const g=ready(q);assert.deepEqual(new Set(graph.current.map(r=>r.scene)),new Set(Object.keys(story.scenes)));
  for(const row of graph.current){
    g.load(row.save);const s=structuredClone(g.state.stories[q]),p=story.scenes[row.scene].place;
    const dialog=()=>projectGame(g).dialog,options=dialog().options.map(o=>[o.id,o.enabled]),text=dialog().text;
    const cast=Object.entries(story.entities).filter(([who,e])=>e.character&&s.values[who+'At']===p).map(([,e])=>e.character);
    assert.deepEqual(new Set(dialog().scene.cast.map(c=>c.id)),new Set(cast));
    g.defeat();checkpoint(g);go(g,q,p);resume(g,q);assert.deepEqual(g.state.stories[q],s);
    assert.equal(dialog().text,text);assert.deepEqual(dialog().options.map(o=>[o.id,o.enabled]),options);
  }
});

const trips=new Map();
for(const row of graph.current){
  const g=ready(q);g.load(row.save);
  for(const o of projectGame(g).dialog.options.filter(o=>o.enabled)){
    const action=row.scene+'_'+o.id;
    if(story.actions[action]?.journey&&!trips.has(action))trips.set(action,{row,id:o.id});
  }
}
assert.equal(trips.size,Object.values(story.actions).filter(a=>a.journey).length);
for(const [action,{row,id}] of trips)for(const interruption of ['retreat','defeat']){
  test('q113 '+action+' retains passengers, cargo and completed legs after '+interruption,()=>{
    const normal=ready(q);normal.load(row.save);depart(normal,id);
    const save=checkpoint(normal);arrive(normal,q);
    const g=ready(q);g.load(save);
    const s=structuredClone(g.state.stories[q]),j=structuredClone(g.state.journey);
    for(const who of ['party',...story.actions[action].journey.companions])assert.equal(v(g)[who+'At'],'transit');
    goWorldLocation(g,'hikarigaeri_square');assert.ok(g.dispatch({type:'travel',dungeon:'region_2'}));
    assert.equal(g.dispatch({type:'story.resume',quest:q}),false);
    if(interruption==='retreat')assert.ok(g.dispatch({type:'retreat'}));else g.defeat();
    drain(g);checkpoint(g);assert.deepEqual(g.state.journey,j);assert.deepEqual(g.state.stories[q],s);
    arrive(g,q);checkpoint(g);assert.deepEqual(g.state.stories[q],normal.state.stories[q]);
  });
}

test('q113 a legacy letter and an in-flight q112 rescue survive in the same save',()=>{
  const old=ready(q,{old:true});choose(old,q,'letter');old.defeat();drain(old);
  goWorldLocation(old,'hikarigaeri_guild');assert.ok(old.dispatch({type:'accept',id:'q112'}));drain(old);
  go(old,'q112','surface');resume(old,'q112');depart(old,'descend');
  const g=migrated(old);checkpoint(g);arrive(g,'q112');choose(g,'q112','lighten');choose(g,'q112','count');
  oldCell(g);play(g,'pass daughter');checkpoint(g);
  assert.equal(g.state.quests.q112.outcome,'lighten');assert.equal(g.state.quests[q].outcome,'daughter');
});
