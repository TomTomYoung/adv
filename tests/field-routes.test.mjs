import assert from 'node:assert/strict';
import test from 'node:test';
import {createQuestTrial} from '../src/application/quest-playtest.js';
import {objectVisible} from '../src/core/quest-events.js';
import {nextQuestPlace} from '../src/core/quest-navigation.js';
import {arrive,checkpoint,choose,depart,go,resume} from './world-route-helpers.mjs';
import {drain,goWorldLocation} from './helpers.mjs';
import {catalog,data,expectedValues,fieldIds,migrated,previous,ready,routes,settleBattle} from './field-route-helpers.mjs';

for(const q of fieldIds){
  const quest=data.quests[q],story=quest.story;
  test(q+' preserves all saved scripts, original cells, earnings and field entrances',()=>{
    const before=previous.quests[q];
    assert.deepEqual(catalog.quests.e2[q].expectedOutcomes,Object.keys(before.outcomes));
    for(const [id,script] of Object.entries(before.scripts))assert.deepEqual(data.scripts[id],script,id);
    const current=ready(q,{start:'reception'}),legacy=migrated(ready(q,{old:true,start:'reception'}));
    assert.deepEqual(nextQuestPlace(data,current.state,q),story.worldPlaces[story.scenes.entry.place]);
    const oldSpot=nextQuestPlace(data,legacy.state,q),map=data.maps[oldSpot.map],object=map.objects.find(o=>o.quest===q);
    assert.equal(objectVisible(legacy.state,map,object),true);assert.equal(objectVisible(current.state,map,object),false);
    assert.ok(Object.keys(story.worldPlaces).length>=2);
    for(const p of Object.values(story.worldPlaces)){goWorldLocation(current,p.location);checkpoint(current);}
    assert.deepEqual(new Set(routes[q].map(r=>r.outcome)),new Set(Object.keys(before.outcomes)));
  });
  for(const route of routes[q])test(q+' '+route.path.join('/')+' restores every choice and settles '+route.outcome,()=>{
    const now=ready(q),old=migrated(ready(q,{old:true}));
    for(const [g,path] of [[now,route.path],[old,route.old]]){
      // Match escape and loot rolls when comparing the dungeon and town rematches.
      if(route.escapeFirst||route.escapeAt)g.random=()=>0.25;
      for(const id of path){choose(g,q,id,engine=>settleBattle(engine,q,route));checkpoint(g);}
      assert.equal(g.state.quests[q].outcome,route.outcome);assert.throws(()=>g.complete(q,route.outcome));
    }
    for(const [k,v] of Object.entries(expectedValues(q,route)))assert.equal(now.state.stories[q].values[k],v);
    assert.deepEqual([now.state.gold,now.state.inventory,now.state.actors.ada.xp],[old.state.gold,old.state.inventory,old.state.actors.ada.xp]);
  });
  test(q+' restores a journey after defeat and accepts arrival only at the destination',()=>{
    const g=ready(q);let action;
    for(const r of routes[q]){
      const start=g.save();
      for(const id of r.path){action=story.actions[g.state.stories[q].scene+'_'+id];if(action?.journey){depart(g,id);break;}choose(g,q,id);}
      if(g.state.journey)break;g.load(start);
    }
    assert.ok(g.state.journey);const state=structuredClone(g.state.stories[q]),j={...g.state.journey};
    assert.equal(g.dispatch({type:'story.resume',quest:q}),false);g.defeat();drain(g);checkpoint(g);
    assert.deepEqual(g.state.stories[q],state);assert.deepEqual(g.state.journey,j);
    arrive(g,q);checkpoint(g);assert.equal(g.state.stories[q].scene,action.to);
  });
}
const play=(g,q,steps)=>{for(const id of steps.split(' '))choose(g,q,id);};
test('q115 the knife follows the assistant on both routes and Sabi chooses whether to return',()=>{
  for(const p of ['market','alley']){
    const q='q115',g=ready(q),v=()=>g.state.stories[q].values;
    depart(g,p);assert.equal(v().helperAt,'kitchen');arrive(g,q);assert.equal(v().helperAt,p);
    assert.equal(v().knifeAt,'helper');choose(g,q,'listen');checkpoint(g);assert.equal(v().knifeAt,'sabi');assert.ok(v().terms);
    play(g,q,'schedule return');assert.equal(v().sabiAt,'kitchen');assert.ok(v().timetable);assert.equal(v().farewell,false);
    depart(g,'sail');assert.equal(g.state.quests[q].stage,'active');arrive(g,q);assert.equal(v().helperAt,'kitchen');choose(g,q,'wave');
  }
});
test('q118 a rope in inventory cannot replace an installed line or the three signals',()=>{
  const q='q118',g=ready(q),rope=g.state.inventory.rope;
  play(g,q,'river trace');assert.equal(g.dispatch({type:'choose',id:'rescue'}),false);
  play(g,q,'ready line tie');assert.equal(g.state.inventory.rope,rope-1);assert.equal(g.dispatch({type:'choose',id:'tie'}),false);
  play(g,q,'river trace');assert.equal(g.dispatch({type:'choose',id:'rescue'}),false);
  play(g,q,'ready signals river trace rescue');assert.equal(g.state.quests[q].outcome,'rescue');
});
test('q120 paying for a cart reserves one leg; the clock and distance advance on arrival',()=>{
  const q='q120',g=ready(q);play(g,q,'start ask');g.state.gold=19;
  assert.equal(g.dispatch({type:'choose',id:'cart'}),false);choose(g,q,'cart_supplies');checkpoint(g);
  g.state.gold=20;resume(g,q);choose(g,q,'cart');assert.equal(g.state.gold,0);depart(g,'ride');checkpoint(g);
  assert.equal(g.state.stories[q].values.time,0);arrive(g,q);assert.equal(g.state.stories[q].values.leg,1);
  assert.equal(g.state.stories[q].values.time,1);
});
test('q119 retreat restores the guard choices in place; defeat resumes them only at the wagons',()=>{
  const q='q119',g=ready(q);play(g,q,'follow ask warn');depart(g,'fight');
  const battle=checkpoint(g),before=structuredClone(g.state.stories[q]);
  g.random=()=>0;assert.ok(g.dispatch({type:'battle',action:'escape'}));drain(g);checkpoint(g);
  assert.deepEqual(g.state.stories[q],before);assert.equal(g.state.waiting?.type,'choice');
  choose(g,q,'parley');assert.equal(g.state.stories[q].values.dekuAt,'parley');
  g.load(battle);g.finishBattle('lose');drain(g);checkpoint(g);
  assert.equal(g.state.waiting,null);
  assert.deepEqual(g.state.stories[q],{...before,values:{...before.values,partyAt:'transit'}});
  assert.equal(g.dispatch({type:'story.resume',quest:q}),false);
  go(g,q,'guard');if(!g.state.waiting)resume(g,q);
  play(g,q,'detour pass');assert.equal(g.state.quests[q].outcome,'detour');
});
test('q120 can reconsider before paying at all three stops and charges only the reserved leg',()=>{
  const q='q120',g=ready(q),initialGold=g.state.gold;choose(g,q,'start');
  for(let leg=0;leg<3;leg++){
    const place=g.state.stories[q].values.partyAt;
    for(let retry=0;retry<2;retry++){play(g,q,'ask back');checkpoint(g);}
    const v=g.state.stories[q].values;
    assert.deepEqual([v.leg,v.time,v.elderAt,v.youngAt],[leg,leg,place,place]);
    assert.equal(g.state.gold,initialGold-20*leg);
    play(g,q,'ask cart');checkpoint(g);depart(g,'ride');
    assert.equal(g.state.stories[q].values.leg,leg);assert.equal(g.state.stories[q].values.time,leg);
    assert.equal(g.state.stories[q].values.elderAt,'transit');
    arrive(g,q);checkpoint(g);assert.equal(g.state.gold,initialGold-20*(leg+1));
  }
  choose(g,q,'enter');assert.equal(g.state.quests[q].outcome,'enter');
});
for(const [q,path,button,site] of [
  ['q125','lead','perform','after'],['q125','lead perform','hunt','after'],
  ['q125','slope hunt','perform','after'],['q126','hunt','perform','hunt']
])test(q+' '+path+' retreat restores the site choices; defeat waits for a physical return',()=>{
  const g=ready(q);play(g,q,path);
  const story=structuredClone(g.state.stories[q]),wins=g.state.records.wins;
  depart(g,button);const save=checkpoint(g);
  g.random=()=>0;assert.ok(g.dispatch({type:'battle',action:'escape'}));drain(g);checkpoint(g);
  assert.equal(g.state.waiting?.type,'choice');
  assert.deepEqual(g.state.stories[q],story);assert.equal(g.state.records.wins,wins);
  depart(g,button);assert.ok(g.state.battle);
  g.load(save);delete g.random;g.finishBattle('lose');drain(g);checkpoint(g);
  assert.equal(g.state.waiting,null);assert.equal(g.dispatch({type:'story.resume',quest:q}),false);
  go(g,q,site);if(!g.state.waiting)resume(g,q);
  assert.deepEqual(g.state.stories[q],story);depart(g,button);assert.ok(g.state.battle);
});

test('q125 returning to fence duty keeps the quest active until the party reaches the watchtower and commits',()=>{
  const q='q125',g=ready(q);play(g,q,'slope passage');
  depart(g,'stop');checkpoint(g);
  assert.equal(g.state.journey?.action,'crossing_stop');
  assert.equal(g.state.stories[q].values.guide0At,'transit');
  g.defeat();drain(g);checkpoint(g);
  assert.equal(g.state.quests[q].stage,'active');assert.equal(g.state.stories[q].values.resolution,'open');
  assert.equal(g.dispatch({type:'story.resume',quest:q}),false);
  const rescuedGold=g.state.gold;arrive(g,q);checkpoint(g);assert.equal(g.state.stories[q].values.guide0At,'field');
  choose(g,q,'back');assert.equal(g.state.stories[q].values.guide0At,'crossing');
  assert.equal(g.state.quests[q].stage,'active');assert.equal(g.state.gold,rescuedGold);
  play(g,q,'stop perform');checkpoint(g);
  assert.equal(g.state.quests[q].outcome,'guard');assert.equal(g.state.stories[q].values.partyAt,'field');
});
test('q127 sealing at the underground site leaves the contract open until the seal is applied',()=>{
  const q='q127',g=ready(q);choose(g,q,'terms');const gold=g.state.gold;
  depart(g,'seal');checkpoint(g);assert.equal(g.state.journey?.action,'terms_seal');
  assert.equal(g.state.quests[q].stage,'active');assert.equal(g.state.stories[q].values.resolution,'open');
  arrive(g,q);choose(g,q,'back');checkpoint(g);assert.equal(g.state.gold,gold);
  play(g,q,'seal perform');assert.equal(g.state.stories[q].values.partyAt,'seal');assert.equal(g.state.quests[q].outcome,'seal');
});

test('q128 the workshop charges once and keeps the paid replica available after a rescue or a change of bait',()=>{
  const q='q128',g=ready(q);choose(g,q,'test');g.state.gold=39;
  assert.equal(g.dispatch({type:'choose',id:'replica'}),false);
  choose(g,q,'replica_supplies');checkpoint(g);g.state.gold=40;resume(g,q);
  choose(g,q,'replica');checkpoint(g);assert.equal(g.state.gold,0);
  assert.equal(g.state.quests[q].stage,'active');assert.equal(g.state.stories[q].values.partyAt,'test');
  depart(g,'carry');checkpoint(g);g.defeat();drain(g);checkpoint(g);
  assert.equal(g.dispatch({type:'story.resume',quest:q}),false);
  assert.equal(g.state.stories[q].values.resolution,'open');arrive(g,q);checkpoint(g);
  assert.equal(g.state.stories[q].values.guide0At,'swarm');
  play(g,q,'back ask use back back');checkpoint(g);
  assert.equal(g.dispatch({type:'choose',id:'replica'}),false);
  assert.equal(g.dispatch({type:'choose',id:'replica_supplies'}),false);
  play(g,q,'carry_replica perform');assert.equal(g.state.quests[q].outcome,'replica');
  assert.equal(g.state.gold,data.quests[q].outcomes.replica.gold);
});

test('q128 the owner can take the heirloom back before the moths damage it',()=>{
  const q='q128',g=ready(q);play(g,q,'test ask');const gold=g.state.gold;
  depart(g,'use');checkpoint(g);assert.equal(g.state.journey?.action,'heirloom_use');
  assert.equal(g.state.stories[q].values.guide0At,'transit');arrive(g,q);
  assert.equal(g.state.stories[q].values.heirloomResidentAt,'heirloom');
  choose(g,q,'back');checkpoint(g);assert.equal(g.state.gold,gold);
  assert.equal(g.state.stories[q].values.resolution,'open');play(g,q,'use perform');
  assert.equal(g.state.stories[q].values.partyAt,'swarm');assert.equal(g.state.quests[q].outcome,'heirloom');
});
for(const [q,steps,id,escape,loss] of [
  ['q122','nest','battle','escape','nest'],['q129','plan deputy','perform','@retreat','@retreat'],
  ['q151','servant prepare','decoy','@stop','@injured'],['q154','keeper secure','perform','@cancel','@cancel'],
  ['q155','rescue','perform','judge','judge'],['q193','listen clinic','perform','consent','consent']
])for(const result of ['escape','lose'])test(q+' restores saved battle and preserves '+result+' continuation',()=>{
  const g=ready(q);play(g,q,steps);depart(g,id);checkpoint(g);assert.ok(g.state.battle);
  const target=result==='escape'?escape:loss;
  if(result==='escape'){g.random=()=>0;assert.ok(g.dispatch({type:'battle',action:'escape'}));}
  else g.finishBattle('lose');
  checkpoint(g);drain(g);checkpoint(g);
  if(target.startsWith('@'))assert.equal(g.state.quests[q].outcome,target.slice(1));
  else{
    assert.equal(g.state.quests[q].stage,'active');
    if(result==='lose'||!g.state.waiting){
      const place=data.quests[q].story.scenes[g.state.stories[q].scene].place;
      go(g,q,place);if(!g.state.waiting)resume(g,q);
    }
    if(g.state.stories[q].scene!==target)choose(g,q,'return');
    assert.equal(g.state.stories[q].scene,target);
    if(q==='q155')assert.equal(g.state.stories[q].values.rescued,false);
    if(q==='q193')assert.equal(g.state.inventory.ration,catalog.supplies[catalog.quests.e2[q].supplies].items.ration);
  }
});
test('arrival commits an evacuation group and a food delivery only at the receiving site',()=>{
  for(const [q,start,actions,key] of [['q123','start','escort perform','groups'],['q195','aid','one perform','deliveries']]){
    const g=ready(q);play(g,q,start+' '+actions);
    assert.equal(g.state.stories[q].values[key],0);
    depart(g,'continue');checkpoint(g);assert.equal(g.state.stories[q].values[key],0);
    arrive(g,q);checkpoint(g);assert.equal(g.state.stories[q].values[key],1);
  }
});
test('q200 both addressees actually receive the proposed settlement before it can be confirmed',()=>{
  const q='q200',g=ready(q);play(g,q,'river visits');
  assert.equal(g.dispatch({type:'choose',id:'visits'}),false);
  play(g,q,'visit_lighthouse reply visits');assert.equal(g.state.quests[q].outcome,'visits');
});

test('q195 keeps signed deliveries through furnace visits and resumes a paid shipment after rescue',()=>{
  const q='q195',g=ready(q),rations=g.state.inventory.ration;
  play(g,q,'aid one perform continue rethink aid');
  assert.equal(g.state.stories[q].values.deliveries,1);
  assert.equal(g.state.inventory.ration,rations-1);
  play(g,q,'one perform');depart(g,'continue');
  g.defeat();drain(g);checkpoint(g);
  assert.equal(g.state.stories[q].values.deliveries,1);
  arrive(g,q);play(g,q,'rethink aid');checkpoint(g);
  assert.equal(g.state.stories[q].values.deliveries,2);
  assert.equal(g.state.inventory.ration,rations-2);
  assert.equal(g.dispatch({type:'choose',id:'one'}),false);
  choose(g,q,'done');assert.equal(g.state.quests[q].outcome,'aid');
});

test('q195 uses a surviving arrival receipt when an earlier field save lost its counter',()=>{
  const q='q195',g=ready(q);
  play(g,q,'aid one perform continue rethink aid');
  g.state.stories[q].values.deliveries=0; // State written by the earlier furnace return.
  const original=checkpoint(g);
  play(g,q,'rethink aid');assert.equal(g.state.stories[q].values.deliveries,1);
  g.load(original);play(g,q,'one perform continue');checkpoint(g);
  assert.equal(g.state.stories[q].values.deliveries,2);
  choose(g,q,'done');assert.equal(g.state.quests[q].outcome,'aid');
});

for(const [first,other] of [['lighthouse','river'],['river','lighthouse']]){
  for(const [proposal,alternative] of [['visits','release'],['release','visits']]){
    test('q200 '+first+' must hear the '+proposal+' proposal even after an earlier visit',()=>{
      const q='q200',g=ready(q);
      play(g,q,first+' '+other+' '+proposal);
      assert.equal(g.state.stories[q].values.a&&g.state.stories[q].values.b,true);
      checkpoint(g);assert.equal(g.dispatch({type:'choose',id:proposal}),false);
      assert.equal(g.dispatch({type:'choose',id:'visit_'+other}),false);
      choose(g,q,'visit_'+first);depart(g,'reply');g.defeat();drain(g);checkpoint(g);
      assert.equal(g.state.quests[q].stage,'active');arrive(g,q);checkpoint(g);
      assert.equal(g.dispatch({type:'choose',id:'visit_'+first}),false);
      assert.equal(g.dispatch({type:'choose',id:alternative}),false);
      choose(g,q,proposal);assert.equal(g.state.quests[q].outcome,proposal);
    });
  }
}

for(const [approach,boarding,civiliansGo,outcome] of [
  [null,'only',false,'only'],['terms','evacuate',true,'all']
])test('q156 '+outcome+' boards only those who walked to the pier, including after a return',()=>{
  const q='q156',g=ready(q),v=()=>g.state.stories[q].values;
  assert.equal(v().termsResidentAt,'entry');assert.equal(v().civiliansAt,'terms');
  if(approach)choose(g,q,approach);
  depart(g,boarding);const saved=checkpoint(g);
  assert.equal(v().termsResidentAt,'transit');assert.equal(v().civiliansAt,civiliansGo?'transit':'terms');
  g.defeat();drain(g);checkpoint(g);arrive(g,q);
  assert.equal(v().termsResidentAt,'boat');assert.equal(v().civiliansAt,civiliansGo?'boat':'terms');
  assert.equal(v().resolution,'open');
  choose(g,q,'back');assert.equal(v().termsResidentAt,approach??'entry');assert.equal(v().civiliansAt,'terms');
  g.load(saved);arrive(g,q);choose(g,q,'perform');checkpoint(g);
  assert.equal(g.state.quests[q].outcome,outcome);assert.equal(v().termsResidentAt,'boat');
  assert.equal(v().civiliansAt,civiliansGo?'boat':'terms');
});

for(const place of ['entry','handoff'])test('q158 Toru waits at '+place+' while the party takes his answer to his brother',()=>{
  const q='q158',g=ready(q),v=()=>g.state.stories[q].values;
  if(place==='handoff')choose(g,q,'handoff');
  const exits=data.quests[q].model.graph.find(scene=>scene.id===place).options.filter(o=>o.to.endsWith('_site'));
  assert.equal(new Set(exits.map(o=>o.text)).size,exits.length);
  const gold=g.state.gold;
  depart(g,'remain');checkpoint(g);assert.equal(v().entryResidentAt,place);assert.equal(v().exitResidentAt,'exit');
  arrive(g,q);assert.equal(v().resolution,'open');assert.equal(g.state.gold,gold);
  choose(g,q,'back');assert.equal(v().entryResidentAt,place);
  const decision=checkpoint(g);
  choose(g,q,'remain');choose(g,q,'perform');assert.equal(g.state.quests[q].outcome,'remain');
  assert.equal(v().entryResidentAt,place);assert.equal(g.state.gold,gold+data.quests[q].outcomes.remain.gold);
  g.load(decision);depart(g,place==='handoff'?'leave':'now');checkpoint(g);
  assert.equal(v().entryResidentAt,'transit');assert.equal(v().exitResidentAt,'exit');
  arrive(g,q);assert.equal(v().entryResidentAt,'exit');assert.equal(v().resolution,'open');
  choose(g,q,'perform');checkpoint(g);assert.equal(g.state.quests[q].outcome,place==='handoff'?'handoff':'now');
});


for(const [q,travel,action,member] of [
  ['q156','terms','evacuate','termsResidentAt'],['q158','handoff','leave','entryResidentAt']
])test(q+' recovers the escort from the pre-update journey and scene, even away from the site',()=>{
  const quest=data.quests[q],oldQuest={...quest,story:quest.model.storyUpgrades[0].previous};
  const oldData={...data,quests:{...data.quests,[q]:oldQuest}};
  const old=createQuestTrial(oldData,catalog,{quest:q,party:'balanced',level:catalog.quests.e2[q].level.standard,start:'site',seed:1907,battleMode:'classic'}).engine;
  drain(old);choose(old,q,travel);depart(old,action);
  const pending=checkpoint(old),restored=ready(q);restored.load(pending);
  assert.equal(restored.state.stories[q].values[member],'transit');checkpoint(restored);
  arrive(restored,q);choose(restored,q,'perform');assert.equal(restored.state.quests[q].outcome,q==='q156'?'all':'handoff');
  arrive(old,q);choose(old,q,'back');
  old.defeat();drain(old);checkpoint(old);restored.load(old.save());checkpoint(restored);
  assert.equal(restored.state.stories[q].values[member],travel);
  assert.equal(restored.state.stories[q].values.partyAt,'transit');
});

test('q199 the council only proposes a price; Mill can answer at her repair desk after the return',()=>{
  const q='q199',g=ready(q),v=()=>g.state.stories[q].values,gold=g.state.gold;
  choose(g,q,'handoff');assert.equal(g.dispatch({type:'choose',id:'offer'}),false);
  choose(g,q,'plan');choose(g,q,'back');assert.equal(g.dispatch({type:'choose',id:'offer'}),false);
  choose(g,q,'plan');choose(g,q,'perform');checkpoint(g);
  assert.equal(v().futureResidentAt,'future');assert.equal(v().partyAt,'council');assert.equal(v().consent,false);
  depart(g,'continue');checkpoint(g);assert.equal(v().consent,false);
  assert.equal(g.dispatch({type:'choose',id:'offer'}),false);arrive(g,q);
  assert.equal(v().consent,false);assert.equal(g.dispatch({type:'choose',id:'tower'}),false);
  const offered=g.save();
  for(const ending of ['small','store']){g.load(offered);choose(g,q,ending);assert.equal(g.state.quests[q].outcome,ending);assert.equal(v().consent,false);}
  g.load(offered);choose(g,q,'offer');assert.equal(v().consent,true);assert.equal(v().partyAt,'future');assert.equal(g.state.gold,gold);
  choose(g,q,'continue');choose(g,q,'tower');choose(g,q,'back');assert.equal(g.state.gold,gold);
  choose(g,q,'tower');choose(g,q,'perform');assert.equal(g.state.gold,gold-40+data.quests[q].outcomes.tower.gold);
  assert.equal(g.state.quests[q].outcome,'tower');checkpoint(g);
});
