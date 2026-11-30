import test from 'node:test';
import assert from 'node:assert/strict';
import {projectGame} from '../src/application/projection.js';
import {objectVisible} from '../src/core/quest-events.js';
import {nextQuestPlace} from '../src/core/quest-navigation.js';
import {arrive,checkpoint,choose,depart,go,resume} from './world-route-helpers.mjs';
import {drain,goWorldLocation,inspect} from './helpers.mjs';
import {catalog,data,expectedValues,fares,migrated,previous,ready,routes,states} from './q114-world-helpers.mjs';

const q='q114',quest=data.quests[q],story=quest.story,graph=states();
const v=g=>g.state.stories[q].values;
const play=(g,path)=>{for(const id of path.split(' '))choose(g,q,id);};
const allowed=(g,id)=>projectGame(g).dialog.options.some(o=>o.id===id&&o.enabled);
function oldCell(g){
  const p=nextQuestPlace(data,g.state,q);
  assert.deepEqual([p.map,p.x,p.y],['region_2_f1',5,1]);g.teleport(p.map,p.x,p.y);
  inspect(g,'q114_scene');drain(g);assert.equal(g.state.waiting?.type,'choice');
}

test('q114 routes saved acceptances to the original mine event and new acceptances to the ferry pier',()=>{
  for(const [id,script] of Object.entries(previous.quests[q].scripts))assert.deepEqual(data.scripts[id],script);
  assert.deepEqual(Object.keys(quest.outcomes),catalog.quests.e2[q].expectedOutcomes);
  const g=ready(q,{start:'reception'}),old=migrated(ready(q,{old:true,start:'reception'}));
  assert.deepEqual(nextQuestPlace(data,g.state,q),story.worldPlaces.pier);
  oldCell(old);assert.ok(old.state.flags.legacyStoryRoutes[q]);
  const map=data.maps.region_2_f1,object=map.objects.find(o=>o.id==='q114_scene');
  assert.ok(objectVisible(old.state,map,object));assert.equal(objectVisible(g.state,map,object),false);
  for(const {location} of Object.values(story.worldPlaces)){
    assert.equal(data.locations[location].parent,'e2_ferry_landing');goWorldLocation(g,location);checkpoint(g);
  }
  assert.equal(data.locations.e2_ferry_landing.parent,'e2_wharf');
});


for(const r of routes[q])test('q114 '+r.path.join('/')+' charges the original fare and settles once',()=>{
  const now=ready(q),old=migrated(ready(q,{old:true}));
  for(const [g,path] of [[now,r.path],[old,r.old]]){
    const initial=g.state.gold,xp=g.state.actors.ada.xp,inventory=structuredClone(g.state.inventory),members=[...g.state.members];
    for(const id of path){choose(g,q,id);checkpoint(g);assert.deepEqual(g.state.members,members);}
    assert.equal(g.state.quests[q].outcome,r.outcome);assert.equal(g.state.gold,initial+69-fares[r.outcome]);
    assert.equal(g.state.actors.ada.xp,xp+57);assert.deepEqual(g.state.inventory,inventory);
    assert.throws(()=>g.complete(q,r.outcome));
    g.run(g===now?quest.model.entryScript:'q114.visit');drain(g);assert.equal(g.state.gold,initial+69-fares[r.outcome]);
  }
  for(const [key,value] of Object.entries(expectedValues(q,r)))assert.equal(v(now)[key],value,key);
});

test('q114 observing a location alone proves nothing; the two tests can be completed in either order',()=>{
  for(const [first,act,second,other] of [['weight','measure','boundary','show'],['boundary','show','weight','measure']]){
    const g=ready(q);play(g,first+' back '+second+' back');
    assert.equal(allowed(g,'exception'),false);assert.equal(g.dispatch({type:'choose',id:'exception'}),false);
    play(g,first+' '+act+' back');assert.equal(allowed(g,'exception'),false);
    play(g,second+' '+other+' back');assert.ok(allowed(g,'exception'));assert.equal(v(g).recorded,false);
    choose(g,q,'exception');checkpoint(g);assert.ok(v(g).recorded);
  }
});

test('q114 only Nela can consent; the echo falls silent at boarding and returns on arrival',()=>{
  const g=ready(q),members=[...g.state.members];play(g,'dismiss');
  assert.equal(allowed(g,'single'),false);assert.equal(g.dispatch({type:'choose',id:'single'}),false);
  play(g,'ask back dismiss single');checkpoint(g);assert.ok(v(g).consent);assert.equal(v(g).echoHidden,false);
  assert.equal(allowed(g,'board'),false);depart(g,'quiet');checkpoint(g);assert.ok(v(g).echoHidden);
  arrive(g,q);assert.equal(allowed(g,'dance'),false);assert.equal(g.dispatch({type:'choose',id:'dance'}),false);
  depart(g,'land');checkpoint(g);assert.ok(v(g).echoHidden);
  arrive(g,q);checkpoint(g);assert.equal(v(g).echoHidden,false);assert.deepEqual(g.state.members,members);
  assert.equal(g.state.quests[q].stage,'active');choose(g,q,'finish_dismiss');assert.equal(g.state.quests[q].outcome,'dismiss');
});

for(const [action,outcome,before,after] of [
  ['pay','pay','','board land finish_pay'],['exception','exception','weight measure back boundary show back','board land finish_exception'],
  ['single','dismiss','dismiss ask','quiet land finish_dismiss']
])test('q114 '+action+' can leave one gold short, resume, and pay exactly once at the pier',()=>{
  const g=ready(q);if(before)play(g,before);
  g.state.gold=fares[outcome]-1;const values=structuredClone(v(g));
  assert.equal(allowed(g,action),false);assert.equal(g.dispatch({type:'choose',id:action}),false);
  choose(g,q,action+'_supplies');checkpoint(g);assert.deepEqual(v(g),values);
  assert.equal(g.state.gold,fares[outcome]-1);assert.ok(g.state.flags.questResume[q]);
  goWorldLocation(g,'hikarigaeri_guild');go(g,q,'pier');g.state.gold++;resume(g,q);
  assert.ok(allowed(g,action));choose(g,q,action);checkpoint(g);assert.equal(g.state.gold,0);
  assert.equal(allowed(g,action),false);assert.equal(g.dispatch({type:'choose',id:action}),false);
  play(g,after);assert.equal(g.state.gold,69);assert.equal(g.state.quests[q].outcome,outcome);
});

test('q114 a party with no gold can leave for the lower ferry with Nela and both silhouettes',()=>{
  const g=ready(q);g.state.gold=0;play(g,'dismiss ask back walk');checkpoint(g);
  assert.equal(v(g).recorded,false);assert.equal(v(g).echoHidden,false);assert.equal(v(g).ferrymanAt,'pier');assert.equal(v(g).nelaAt,'lower');
  choose(g,q,'finish');assert.equal(g.state.gold,69);
});

test('q114 every local scene reopens with the same cast, text and choices after a rescue',()=>{
  const g=ready(q);assert.deepEqual(new Set(graph.current.map(r=>r.scene)),new Set(Object.keys(story.scenes)));
  for(const row of graph.current){
    g.load(row.save);const s=structuredClone(g.state.stories[q]),p=story.scenes[row.scene].place;
    const dialog=()=>projectGame(g).dialog,options=dialog().options.map(o=>[o.id,o.enabled]),text=dialog().text;
    const cast=Object.entries(story.entities).filter(([who,e])=>e.character&&s.values[who+'At']===p).map(([,e])=>e.character);
    assert.deepEqual(new Set(dialog().scene.cast.map(c=>c.id)),new Set(cast));
    const gold=g.state.gold;g.defeat();checkpoint(g);g.state.gold=gold;go(g,q,p);resume(g,q);assert.deepEqual(g.state.stories[q],s);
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
  test('q114 '+action+' retains the fare, passengers and echo after '+interruption,()=>{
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


test('q114 a pre-update weighing and a pending q113 return trip coexist in the same save',()=>{
  const old=ready(q,{old:true});choose(old,q,'weight');old.defeat();drain(old);
  goWorldLocation(old,'hikarigaeri_guild');assert.ok(old.dispatch({type:'accept',id:'q113'}));drain(old);
  go(old,'q113','inn');resume(old,'q113');choose(old,'q113','look');choose(old,'q113','scout');depart(old,'back');
  const g=migrated(old);checkpoint(g);arrive(g,'q113');choose(g,'q113','wait');choose(g,'q113','entrust');
  oldCell(g);play(g,'boundary exception');checkpoint(g);
  assert.equal(g.state.quests.q113.outcome,'valley');assert.equal(g.state.quests[q].outcome,'exception');
});
