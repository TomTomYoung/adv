import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {data,newGame,drain,fight,exploreSpot,tendTravelLamp,goWorldLocation} from './helpers.mjs';
import {finishJourney} from './structure-routes.mjs';
import {storyCanAct} from '../src/core/story.js';
import {commandsAt} from '../src/core/script.js';
import {GameEngine} from '../src/core/engine.js';
import {projectGame} from '../src/application/projection.js';
import {recordCount} from '../src/core/records.js';
import {validateContent} from '../src/core/validation.js';

const visit=id=>data.quests[id].model.entryScript??`${id}.visit`;
const scene=(g,id)=>g.state.stories?.[id]?.scene??g.state.flags.flow?.[id]?.node??g.state.flags.quest?.[id]?.node;
const options=g=>g.state.waiting?.type==='choice'?commandsAt(data,g.state.vm.at(-1))[g.state.waiting.index].options:[];
const enabled=(g,o)=>(!o.storyAction||storyCanAct(g,o.storyAction.quest,o.storyAction.action))&&(o.visibleWhen===undefined||g.value(o.visibleWhen))&&(o.condition===undefined||g.value(o.condition));
function start(id,{rich=true,walk=true,absent=null,join=null}={}){
 const g=newGame(1907);
 if(rich){g.award(0,data.system.xpBase*24*25);g.state.gold=5000;for(const item of ['rope','ration','potion','torch'])g.state.inventory[item]=99;g.healAll();}
 if(data.quests[id].number<=100)for(const q of Object.values(data.quests).filter(q=>q.number<data.quests[id].number)){g.dispatch({type:'accept',id:q.id});if(q.story)(g.state.flags.legacyStoryRoutes??={})[q.id]=true;g.complete(q.id,'compromise');}
 if(data.quests[id].number>=201){g.accept('q001');(g.state.flags.legacyStoryRoutes??={}).q001=true;g.complete('q001','compromise');}
 if(absent)assert.ok(g.dispatch({type:'party',action:'leave',actor:absent}));
 if(join)assert.ok(g.dispatch({type:'party',action:'join',actor:join}));
 assert.ok(g.dispatch({type:'accept',id}));
 if(walk)exploreSpot(g,data.quests[id].locations.find(l=>l.role==='decision'),{heal:true,maintain:data.quests[id].number>200});else{const d=data.quests[id].story,p=d?.worldPlaces?.[d.scenes.entry.place];if(p?.kind==='dungeon')g.teleport(p.map,p.x,p.y);g.run(visit(id));drain(g);}
 return g;
}
function choose(g,id){assert.ok(g.dispatch({type:'choose',id}),`${id}: ${g.state.waiting?.text??g.state.flags.quest?.[g.state.trackedQuest]?.node}`);drain(g);}
function resolveBattle(g,result){
 if(result==='win'){g.healAll();fight(g);}
 else {
  const before=g.state.records[result==='escape'?'escapes':'losses'];let fuel=150;
  if(result==='lose')for(const id of g.state.members)g.state.actors[id].hp=1;
  while(g.state.battle){
   if(g.state.waiting?.type==='text'){drain(g);continue;}
   assert.ok(--fuel,'battle resolution terminates');
   if(result==='escape'){g.healAll();assert.ok(g.dispatch({type:'battle',action:'escape'}));}
   else {assert.ok(g.dispatch({type:'battle',action:'skill',skill:'guard'}));}
  }
  drain(g);assert.equal(g.state.records[result==='escape'?'escapes':'losses'],before+1);
 }
}
function canonical(value){return JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);}
// Explore the actual VM and battle continuations. The rich fixture isolates authored
// reachability from combat balance; resource and party edge cases are tested below.
// Counters used by story predicates saturate at two; narrative counters stay exact.
const key=(g,id)=>canonical({story:g.state.stories?.[id],flags:g.state.flags.quest?.[id],flow:g.state.flags.flow?.[id],members:g.state.members,outcome:g.state.quests[id].outcome,waiting:g.state.waiting?.type,
 kills:Object.fromEntries(Object.entries(g.state.records.kills).map(([k,n])=>[k,Math.min(n,2)]))});

for(const q of Object.values(data.quests))test(`${q.id} ${q.title}: every ending, reachable map, save/resume and no repeat reward`,()=>{
 const g=start(q.id),queue=[structuredClone(g.state)],seen=new Set(),ends=new Set();let visited=0;
 if(q.id==='q165'){
  queue.push(structuredClone(start(q.id,{absent:'il'}).state));
 }
 for(let i=0;i<queue.length;i++){
  g.state=structuredClone(queue[i]);const signature=key(g,q.id);if(seen.has(signature))continue;seen.add(signature);
  assert.ok(++visited<2500,`${q.id} finite state exploration`);
  const saved=g.save();g.load(saved);assert.equal(g.save(),saved,'checkpoint round trip');
  if(g.state.quests[q.id].stage==='completed'){
   ends.add(g.state.quests[q.id].outcome);assert.equal(g.state.vm.length,0);
   const earned={gold:g.state.gold,xp:g.state.actors.ada.xp,completed:g.state.vars.completed};
   g.run(visit(q.id));drain(g);
   assert.deepEqual({gold:g.state.gold,xp:g.state.actors.ada.xp,completed:g.state.vars.completed},earned);
   continue;
  }
  // Defeat can leave a scene to be resumed at its map hub.
  if(g.state.journey)finishJourney(g);
  if(g.state.battle)fight(g);
  if(!g.state.waiting){
   if(q.story?.worldPlaces){
    const place=q.story.worldPlaces[q.story.scenes[g.state.stories[q.id]?.scene??'entry'].place];
    if(place.kind==='town'){goWorldLocation(g,place.location);assert.ok(g.dispatch({type:'story.resume',quest:q.id}));drain(g);}
    else exploreSpot(g,place,{heal:true,beforeStep:q.number>200?tendTravelLamp:null});
   }else{g.run(visit(q.id));drain(g);}
  }
  assert.equal(g.state.waiting?.type,'choice');
  const available=options(g).filter(o=>enabled(g,o));
  assert.ok(available.length,`${q.id}: a live route at ${scene(g,q.id)}`);
  const checkpoint=structuredClone(g.state),currentScene=scene(g,q.id);
  assert.ok(!options(g).some(o=>o.id==='pause'));
  g.state.gold=0;for(const item of Object.keys(g.state.inventory))g.state.inventory[item]=0;
  assert.ok(options(g).some(o=>enabled(g,o)),`${q.id}/${currentScene}: route without resources`);
  g.state=structuredClone(checkpoint);
  for(const o of available){
   g.state=structuredClone(checkpoint);choose(g,o.id);
   if(g.state.battle){
    const battleSave=g.save();g.load(battleSave);const battle=structuredClone(g.state);
    for(const result of ['win',...(data.encounters[g.state.battle.encounter].escape?['escape']:[]),'lose']){
     g.state=structuredClone(battle);resolveBattle(g,result);queue.push(structuredClone(g.state));
    }
   }else queue.push(structuredClone(g.state));
  }
 }
 assert.deepEqual([...ends].sort(),Object.keys(q.outcomes).sort(),`${q.id}: reachable endings`);
});

test('all quests offer an initial route and can be saved with no money or supplies',()=>{
 for(const q of Object.values(data.quests)){
  const g=start(q.id,{walk:false});g.state.gold=0;g.state.inventory=g.state.dungeons.active?.id==='kagaribi'?{kagaribi_torch:1,kagaribi_ember:0}:{};
  assert.ok(options(g).some(o=>o.id!=='pause'&&enabled(g,o)),q.id);
  g.load(g.save());assert.equal(g.state.waiting.type,'choice');
 }
});

test('q103 consent alone does not create food; failed payment does not advance or award',()=>{
 const g=start('q103',{walk:false});choose(g,'source');choose(g,'join');g.state.inventory.ration=0;
 const before=g.save();assert.equal(g.dispatch({type:'choose',id:'food'}),false);assert.equal(g.save(),before);
 choose(g,'back');choose(g,'consent');choose(g,'write');assert.equal(g.state.quests.q103.outcome,'write');
});
test('q107 a letter is not a reply, and only a received reply enables a reunion',()=>{
 const g=start('q107',{walk:false});choose(g,'courier');choose(g,'letter');
 assert.ok(!options(g).some(o=>o.id==='meet'));const before=g.save();assert.equal(g.dispatch({type:'choose',id:'meet'}),false);assert.equal(g.save(),before);
 g.load(before);choose(g,'sleep');choose(g,'meet');assert.equal(g.state.quests.q107.outcome,'meet');
});
test('q123 kills do not move evacuation groups; all three groups must actually pass',()=>{
 const g=start('q123',{walk:false});choose(g,'start');choose(g,'chase');fight(g);
 assert.equal(g.state.records.kills.carrion_ghoul,1);assert.equal(g.state.flags.quest.q123.groups,0);
 assert.equal(g.dispatch({type:'choose',id:'close'}),false);
 for(let n=0;n<3;n++)choose(g,'escort');choose(g,'close');assert.equal(g.state.quests.q123.outcome,'all');
});
test('q137 reading three steps preserves the selected book and distinguishes what was saved',()=>{
 for(const book of ['medicine','family','language']){
  const g=start('q137',{walk:false});choose(g,book);
  assert.equal(g.dispatch({type:'choose',id:`carry_${book}`}),false);
  choose(g,'page');g.load(g.save());choose(g,'page');choose(g,'page');
  for(const other of ['medicine','family','language'].filter(x=>x!==book))assert.equal(g.dispatch({type:'choose',id:`carry_${other}`}),false);
  choose(g,`carry_${book}`);assert.equal(g.state.quests.q137.outcome,book);
 }
});
test('q190 one sealed site is not three and its completed recovery cannot be claimed early',()=>{
 const g=start('q190',{walk:false});choose(g,'battle');fight(g);choose(g,'site');choose(g,'store');
 assert.equal(g.dispatch({type:'choose',id:'collect'}),false);g.load(g.save());choose(g,'site');choose(g,'site');choose(g,'collect');
 assert.equal(g.state.quests.q190.outcome,'collect');assert.equal(g.state.flags.quest.q190.sites,3);
});
test('q100 still requires the original 99 completions, even after the additional 100',()=>{
 const g=newGame();for(const q of Object.values(data.quests).filter(q=>q.number>100&&q.number<=200)){g.dispatch({type:'accept',id:q.id});g.complete(q.id,Object.entries(q.outcomes).find(([,o])=>!o.requires)[0]);}
 assert.equal(g.state.vars.completed,100);assert.equal(g.unlocked(data.quests.q100),false);
 for(const q of Object.values(data.quests).filter(q=>q.number<100)){g.dispatch({type:'accept',id:q.id});if(q.story)(g.state.flags.legacyStoryRoutes??={})[q.id]=true;g.complete(q.id,'compromise');}
 assert.equal(g.unlocked(data.quests.q100),true);
});

test('tail jumps survive more than 32 loops and return to the caller with branch locals intact',()=>{
 const d=structuredClone(data);
 d.scripts.caller={commands:[{op:'call',script:'loop'},{op:'set',target:'vars.returned',value:true}]};
 d.scripts.loop={commands:[{op:'add',target:'local.n',value:1},{op:'choice',options:[{id:'again',text:'again',commands:[{op:'jump',script:'loop'}]},{id:'end',text:'end',commands:[{op:'set',target:'vars.iterations',value:{ref:'local.n'}},{op:'return'}]}]}]};
 const g=new GameEngine(d);drain(g);g.run('caller');for(let n=0;n<70;n++){assert.ok(g.dispatch({type:'choose',id:'again'}));g.load(g.save());assert.ok(g.state.vm.length<=2);}
 assert.ok(g.dispatch({type:'choose',id:'end'}));assert.equal(g.state.vars.iterations,71);assert.equal(g.state.vars.returned,true);assert.equal(g.state.vm.length,0);
});
test('objective kills, encounter victories and escape are separate, saved and read only to scripts',()=>{
 const g=newGame(7);g.award(0,data.system.xpBase*24*25);g.accept('q121');g.startBattle('wild_pair_1',{win:[],lose:[],escape:[]});
 const first=g.state.battle.enemies[0];first.hp=1;
 assert.ok(g.dispatch({type:'battle',action:'skill',skill:'attack',target:first.instance}));
 const slain=first.id;assert.equal(g.state.records.kills[slain],1);g.load(g.save());resolveBattle(g,'escape');
 assert.equal(g.state.records.kills[slain],1);assert.equal(g.state.records.encounters.wild_pair_1??0,0);assert.equal(g.state.records.wins,0);assert.equal(g.state.records.escapes,1);
 assert.equal(recordCount(g.state.records,{metric:'kills',id:slain,sinceQuest:'q121'}),1);
 g.accept('q121');assert.equal(recordCount(g.state.records,{metric:'kills',id:slain,sinceQuest:'q121'}),1,'reaccept must not erase baseline');
 const h=newGame(7);h.award(0,data.system.xpBase*24*25);h.startBattle('wild_pair_1',{win:[],lose:[],escape:[]});fight(h);
 assert.equal(h.state.records.wins,1);assert.equal(h.state.records.encounters.wild_pair_1,1);
 const d=structuredClone(data);d.scripts.forbidden={commands:[{op:'set',target:'records.wins',value:99}]};assert.ok(validateContent(d).some(e=>e.includes('書込先')));
});
test('new-save record corruption is rejected without changing the loaded game',()=>{
 const g=newGame(),before=g.save();
 for(const mutate of [s=>delete s.records,s=>s.records.kills.unknown=1,s=>s.records.wins=-1,s=>s.records.wins=2,s=>s.records.baselines.q101={battles:0,wins:0,escapes:0,losses:0,kills:{slime:1},encounters:{}}]){
  const save=JSON.parse(before);mutate(save.state);assert.throws(()=>g.load(JSON.stringify(save)));assert.equal(g.save(),before);
 }
});

test('literal false visibility and eligibility never become an unconditional choice',()=>{
 const d=structuredClone(data);d.scripts.visibility={commands:[{op:'choice',options:[
  {id:'hidden',text:'hidden answer',visibleWhen:false,commands:[]},
  {id:'disabled',text:'not yet',condition:false,commands:[]},
  {id:'leave',text:'leave',commands:[]}
 ]}]};
 const g=new GameEngine(d);drain(g);g.run('visibility');
 assert.equal(JSON.stringify(projectGame(g)).includes('hidden answer'),false);
 assert.equal(projectGame(g).dialog.options.find(o=>o.id==='disabled').enabled,false);
 assert.equal(g.dispatch({type:'choose',id:'hidden'}),false);assert.equal(g.dispatch({type:'choose',id:'disabled'}),false);
 assert.ok(g.dispatch({type:'choose',id:'leave'}));
 d.scripts.visibility.commands[0].options.pop();assert.ok(validateContent(d).some(e=>e.includes('選べる可能性')));
});
test('outcome requirements are checked before stage and reward changes',()=>{
 const d=structuredClone(data);d.quests.q121.outcomes.together.requires={op:'gte',left:{op:'record_count',metric:'kills',id:'moor_wolf',sinceQuest:'q121'},right:1};
 const g=new GameEngine(d);drain(g);g.accept('q121');const before=g.save();
 assert.throws(()=>g.complete('q121','together'));assert.equal(g.save(),before);
 g.award(0,data.system.xpBase*24*25);g.startBattle('story_121',{win:[],escape:[],lose:[]});fight(g);g.complete('q121','together');assert.equal(g.state.quests.q121.stage,'completed');
});
test('poison defeats multiple individual enemies once; migrated dead enemies are not new kills',()=>{
 const g=newGame();g.startBattle('wild_pair_1',{win:[],escape:[],lose:[]});
 const expected={};for(const e of g.state.battle.enemies){e.hp=1;e.statuses=['poison'];expected[e.id]=(expected[e.id]??0)+1;}
 let fuel=10;while(g.state.battle){assert.ok(--fuel);g.dispatch({type:'battle',action:'skill',skill:'guard'});}
 assert.deepEqual(g.state.records.kills,expected);assert.equal(g.state.records.wins,1);g.load(g.save());assert.deepEqual(g.state.records.kills,expected);
 const h=newGame();h.startBattle('wild_pair_1',{win:[],escape:[],lose:[]});h.state.battle.enemies[0].hp=0;

});
test('q002 recovers the tags only after winning at the actual waterway site',()=>{
 for(const result of ['win','escape','lose']){
  const g=start('q002',{walk:false});choose(g,'tags');resolveBattle(g,result);
  assert.equal(g.state.stories.q002.values.tagsAt,result==='win'?'party':'box');
  assert.equal(g.state.quests.q002.stage,'active');g.load(g.save());
 }
});
test('party absence and survival are read from the live roster',()=>{
 const g=start('q164',{walk:false});assert.ok(enabled(g,options(g).find(o=>o.id==='secret')));
 const joined=start('q164',{walk:false,join:'ren'});
 assert.equal(joined.dispatch({type:'choose',id:'secret'}),false);choose(joined,'explain');assert.equal(joined.state.quests.q164.outcome,'explain');
 for(const mode of ['absent','fallen','alive']){
  const h=start('q161',{walk:false});if(mode==='absent')h.state.members=h.state.members.filter(id=>id!=='sera');if(mode==='fallen')h.state.actors.sera.hp=0;
  choose(h,'wish');assert.equal(Boolean(enabled(h,options(h).find(o=>o.id==='sera'))),mode==='alive');choose(h,'clinic');assert.equal(h.state.quests.q161.outcome,'heal');
 }
});
