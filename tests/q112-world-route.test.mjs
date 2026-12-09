import {setTestFuel} from './helpers.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {objectVisible} from '../src/core/quest-events.js';
import {nextQuestPlace} from '../src/core/quest-navigation.js';
import {projectGame} from '../src/application/projection.js';
import {checkpoint,depart,go,resume} from './world-route-helpers.mjs';
import {drain,fight,goWorldLocation,inspect} from './helpers.mjs';
import {arrive,catalog,data,expectedValues,migrated,previous,ready,routes,states,step} from './q112-world-helpers.mjs';

const q='q112',quest=data.quests[q],story=quest.story,graph=states();
const values=g=>g.state.stories[q].values;
const play=(g,path)=>{for(const id of path.split(' '))step(g,id);};
function option(g,id){return projectGame(g).dialog.options.find(o=>o.id===id);}
function legacySite(g){
  const p=nextQuestPlace(data,g.state,q);
  assert.deepEqual([p.map,p.x,p.y],['region_2_f1',3,1]);g.teleport(p.map,p.x,p.y);
  inspect(g,'q112_scene');drain(g);assert.equal(g.state.waiting?.type,'choice');
}

test('q112 uses the surface exit for new acceptances and the old mine cell for existing acceptances',()=>{
  for(const [id,script] of Object.entries(previous.quests[q].scripts))assert.deepEqual(data.scripts[id],script);
  assert.deepEqual(Object.keys(quest.outcomes),catalog.quests.e2[q].expectedOutcomes);
  const g=ready(q,{start:'reception'}),old=migrated(ready(q,{old:true,start:'reception'}));
  assert.deepEqual(nextQuestPlace(data,g.state,q),story.worldPlaces.surface);
  legacySite(old);assert.equal(old.state.flags.legacyStoryRoutes[q],true);
  const map=data.maps.region_2_f1,hub=map.objects.find(o=>o.id==='q112_scene');
  assert.ok(objectVisible(old.state,map,hub));assert.equal(objectVisible(g.state,map,hub),false);
  for(const p of Object.values(story.worldPlaces).filter(p=>p.kind==='dungeon')){
    const object=map.objects.find(o=>o.id===p.event);assert.ok(objectVisible(g.state,map,object));
    assert.equal(objectVisible(old.state,map,object),false);assert.deepEqual([object.x,object.y],[p.x,p.y]);
  }
});

for(const r of routes[q])test('q112 '+r.path.join('/')+' preserves its ending, belongings and one-time reward',()=>{
  const g=ready(q),old=migrated(ready(q,{old:true}));
  for(const [engine,path] of [[g,r.path],[old,r.old]]){
    delete engine.random;
    for(const id of path.slice(0,-1)){step(engine,id,r);checkpoint(engine);}
    const gold=engine.state.gold,xp=engine.state.actors.ada.xp;
    step(engine,path.at(-1),r);checkpoint(engine);
    assert.equal(engine.state.quests[q].outcome,r.outcome);
    assert.equal(engine.state.gold-gold,69);assert.equal(engine.state.actors.ada.xp-xp,57);
    assert.throws(()=>engine.complete(q,r.outcome));
  }
  for(const [key,value] of Object.entries(expectedValues(q,r)))assert.equal(values(g)[key],value,key);
});

for(const old of [false,true])for(const result of ['win','escape','lose']){
  test('q112 '+(old?'legacy':'current')+' saved guard_2 battle resolves '+result,()=>{
    let g=ready(q,{old});if(!old)step(g,'descend');
    depart(g,old?'supply':'fight');if(old)g=migrated(g);
    checkpoint(g);assert.equal(g.state.battle.encounter,'guard_2');
    if(result==='win'){delete g.random;fight(g);}
    else if(result==='escape'){g.random=()=>0;assert.ok(g.dispatch({type:'battle',action:'escape'}));}
    else g.finishBattle('lose');
    checkpoint(g);drain(g);checkpoint(g);
    if(result==='lose'){
      assert.equal(g.state.mode,'town');assert.equal(g.state.quests[q].outcome,'delegate');assert.equal(g.state.records.losses,1);
      if(!old){assert.equal(values(g).handed,true);assert.equal(values(g).cleared,false);assert.equal(values(g).cache,false);assert.equal(values(g).returnedDate,false);
        for(const who of ['rio','runner','walker','patient','team'])assert.equal(values(g)[who+'At'],'surface');}
    }else if(result==='escape'){
      assert.equal(g.state.quests[q].stage,'active');if(!old)assert.equal(values(g).cleared,false);
      step(g,'lighten');if(!old)step(g,'count');assert.equal(g.state.quests[q].outcome,'lighten');
    }else if(old){step(g,'oil');assert.equal(g.state.quests[q].outcome,'supply');}
    else{assert.equal(values(g).cleared,true);assert.equal(values(g).cache,false);assert.equal(values(g).patientHP,1);}
  });
}

test('q112 the actual light threshold gates the side passage and HP gates loaded extraction',()=>{
  for(const [start,expected] of [[4,false],[5,false],[6,true]]){
    const g=ready(q);setTestFuel(g,start);step(g,'descend');
    assert.equal(g.state.light,start-4);assert.equal(option(g,'fight').enabled,expected);
    if(!expected){assert.equal(g.dispatch({type:'choose',id:'fight'}),false);assert.ok(option(g,'lighten').enabled);assert.ok(option(g,'signal').enabled);}
  }
  const g=ready(q);play(g,'descend fight search find lamp oil fetch');checkpoint(g);
  assert.equal(values(g).patientHP,1);assert.equal(option(g,'loaded').enabled,false);
  assert.equal(g.dispatch({type:'choose',id:'loaded'}),false);play(g,'splint ready');assert.ok(option(g,'loaded').enabled);
});

for(const old of [false,true])test('q112 '+(old?'legacy':'current')+' empty oil store resumes after shopping and consumes exactly one bottle',()=>{
  let g=ready(q,{old});delete g.random;g.state.inventory.torch=0;
  play(g,old?'supply':'descend fight search find lamp');
  const wins=g.state.records.wins;
  assert.equal(option(g,'oil').enabled,false);assert.equal(g.dispatch({type:'choose',id:'oil'}),false);
  depart(g,'oil_supplies');if(old)g=migrated(g);checkpoint(g);
  assert.equal(g.state.flags.questResume[q],old?'q112.scene.supply.oil.resume':'q112.rescue.unlit.oil.resume');
  assert.ok(g.dispatch({type:'retreat'}));goWorldLocation(g,'hikarigaeri_shop');
  assert.ok(g.dispatch({type:'buy',item:'torch'}));checkpoint(g);
  if(old)legacySite(g);else{go(g,q,'lamp');resume(g,q);}
  assert.equal(g.state.flags.questResume[q],null);
  const oil=g.state.inventory.torch;assert.ok(oil);step(g,'oil');checkpoint(g);
  assert.equal(g.state.inventory.torch,oil-1);
  if(!old){assert.equal(values(g).lit,true);play(g,'fetch splint ready loaded haul unload');}
  assert.equal(g.state.records.wins,wins);assert.equal(g.state.quests[q].outcome,'supply');
});

test('q112 keeps Rio, the patient and the lamp at the shelter during exactly one round trip',()=>{
  const g=ready(q);play(g,'descend signal');
  assert.equal(values(g).signal,true);assert.equal(values(g).relay,false);assert.equal(g.dispatch({type:'choose',id:'out'}),false);
  play(g,'agree shelter');assert.equal(values(g).lanternAt,'safe');depart(g,'out');
  assert.equal(values(g).rioAt,'safe');assert.equal(values(g).patientAt,'safe');assert.equal(values(g).runnerAt,'transit');
  checkpoint(g);arrive(g,q);depart(g,'return');checkpoint(g);
  assert.equal(values(g).teamAt,'transit');assert.equal(values(g).walkerAt,'surface');assert.equal(values(g).roundTrips,0);
  arrive(g,q);assert.equal(values(g).teamAt,'safe');assert.equal(values(g).roundTrips,1);
  assert.equal(g.dispatch({type:'choose',id:'return'}),false);play(g,'lift count');checkpoint(g);
});

test('q112 restores the cast and the dialogue at every saved scene',()=>{
  const g=ready(q);assert.deepEqual(new Set(graph.current.map(r=>r.scene)),new Set(Object.keys(story.scenes)));
  for(const row of graph.current){
    g.load(row.save);const before=structuredClone(g.state.stories[q]),text=projectGame(g).dialog.text,place=story.scenes[row.scene].place;
    const cast=story.scenes[row.scene].cast.map(c=>c.entity);
    for(const who of cast)assert.equal(values(g)[who+'At'],place);
    assert.deepEqual(projectGame(g).dialog.scene.cast.map(c=>c.id),cast.map(id=>story.entities[id].character));
    g.defeat();checkpoint(g);go(g,q,place);resume(g,q);assert.deepEqual(g.state.stories[q],before);
    // Field lamp fuel changes with actual footsteps. All other dialogue restores verbatim.
    if(row.scene!=='injured')assert.equal(projectGame(g).dialog.text,text);
  }
});

const trips=new Map();
for(const row of graph.current){
  const g=ready(q);g.load(row.save);
  for(const o of projectGame(g).dialog.options.filter(o=>o.enabled)){
    const action=row.scene+'_'+o.id;
    if(story.actions[action]?.journey&&!trips.has(action))trips.set(action,{save:row.save,id:o.id});
  }
}
assert.equal(trips.size,Object.values(story.actions).filter(a=>a.journey).length);
for(const [action,{save,id}] of trips)for(const reason of ['retreat','defeat']){
  test('q112 '+action+' keeps passengers, resources and destination after '+reason,()=>{
    const normal=ready(q);normal.load(save);depart(normal,id);
    const pending=checkpoint(normal);arrive(normal,q);
    const g=ready(q);g.load(pending);
    const before=structuredClone(g.state.stories[q]),journey=structuredClone(g.state.journey);
    for(const who of ['party',...story.actions[action].journey.companions])assert.equal(values(g)[who+'At'],'transit');
    if(g.state.mode==='town'){goWorldLocation(g,'hikarigaeri_square');assert.ok(g.dispatch({type:'travel',dungeon:'region_2'}));}
    if(reason==='retreat')assert.ok(g.dispatch({type:'retreat'}));else g.defeat();
    drain(g);checkpoint(g);assert.deepEqual(g.state.journey,journey);assert.deepEqual(g.state.stories[q],before);
    arrive(g,q);checkpoint(g);assert.deepEqual(g.state.stories[q],normal.state.stories[q]);
  });
}

test('q112 legacy acceptance can share a save with a current q111 convoy',()=>{
  const g=ready(q,{old:true,start:'reception'});goWorldLocation(g,'hikarigaeri_guild');assert.ok(g.dispatch({type:'accept',id:'q111'}));drain(g);
  go(g,'q111','depot');resume(g,'q111');depart(g,'ferry');
  const loaded=migrated(g);checkpoint(loaded);arrive(loaded,'q111');depart(loaded,'home');arrive(loaded,'q111');depart(loaded,'store');
  legacySite(loaded);play(loaded,'signal relay');checkpoint(loaded);
  assert.equal(loaded.state.quests.q111.outcome,'home');assert.equal(loaded.state.quests[q].outcome,'relay');
});
