import assert from 'node:assert/strict';
import test from 'node:test';
import {projectGame} from '../src/application/projection.js';
import {validateStories} from '../src/core/story.js';
import {choose,data,drain,go,ready,start} from './machine-helpers.mjs';
import {q178AcceptedEngine} from '../tools/tomorrow-door-art-fixtures.mjs';

const special=game=>game.feedback.events.map(event=>event.sound).filter(id=>id?.startsWith('se_scene_'));
function observeDispatches(game){
  const specialSounds=[];
  const dispatch=game.dispatch.bind(game);
  game.dispatch=intent=>{
    const changed=dispatch(intent);
    specialSounds.push(...special(game));
    return changed;
  };
  return specialSounds;
}

function arrive(game,quest){
  const journey=game.state.journey;
  assert.ok(journey,'an actual journey is pending');
  const story=game.data.quests[quest].story;
  go(game,story.worldPlaces[story.actions[journey.action].journey.to]);
  if(game.state.journey)assert.ok(game.dispatch({type:'story.resume',quest}));
  assert.equal(game.state.journey,null);
  drain(game);
}

const cases=[
  {quest:'q171',before:['visit','begin'],choice:'wait',on:'arrival',id:'step_near'},
  {quest:'q171',before:['visit','begin'],choice:'return',on:'arrival',id:'step_far'},
  {quest:'q172',before:['visit'],choice:'well',on:'arrival',id:'well'},
  {quest:'q174',before:[],choice:'visit',on:'arrival',id:'procession'},
  {quest:'q174',before:['visit','hut'],choice:'back',on:'arrival',id:'procession'},
  {quest:'q178',before:['test','daughter'],choice:'morning',on:'departure',id:'door'},
  {quest:'q178',before:['test','player'],choice:'cross',on:'departure',id:'door'},
  {quest:'q177',before:['visit','compare','window','return'],choice:'finish',on:'action',id:'mirror'},
  {quest:'q141',before:['ask','use','carry'],choice:'finish',on:'action',id:'stage'},
  {quest:'q141',before:['new','carry'],choice:'finish',on:'action',id:'stage'},
  {quest:'q141',before:['silent'],choice:'finish',on:'action',id:'stage'}
];
for(const {quest,before,choice,on,id} of cases){
  test(quest+' '+[...before,choice].join(' → ')+' plays '+id+' once at '+on,()=>{
    const game=ready();
    start(game,quest);
    const sounds=observeDispatches(game);
    for(const previous of before)choose(game,quest,previous);
    // The return to the procession comes after its first independently audible visit.
    assert.deepEqual(sounds,quest==='q174'&&before.length?['se_scene_procession']:[]);
    sounds.length=0;
    const expected=['se_scene_'+id];
    assert.equal(game.dispatch({type:'choose',id:'unavailable-choice'}),false);
    assert.deepEqual(sounds,[]);
    assert.ok(game.dispatch({type:'choose',id:choice}));
    assert.ok(game.feedback.events.some(event=>event.sound==='se_select'),'keep the normal choice sound');
    assert.deepEqual(sounds,on==='arrival'?[]:expected);
    if(on!=='action'){
      const saved=game.save();
      game.load(saved);
      assert.deepEqual(special(game),[],'loading a pending journey is silent');
      assert.deepEqual(projectGame(game).feedback.events,[]);
      assert.equal(game.dispatch({type:'story.resume',quest}),false,'cannot resolve the journey before reaching its destination');
      assert.deepEqual(sounds,on==='departure'?expected:[]);
      arrive(game,quest);
    }
    drain(game);
    assert.deepEqual(sounds,expected,'no duplicates after arrival, dialogue or quest completion');
    game.load(game.save());
    assert.deepEqual(projectGame(game).feedback.events,[],'displaying the restored scene is silent');
  });
}

test('waiting with the family and playing a pre-relocation door route keep their original effects',()=>{
  const current=ready();
  start(current,'q178');
  const currentSounds=observeDispatches(current);
  for(const option of ['test','wait','morning'])choose(current,'q178',option);
  assert.deepEqual(currentSounds,[]);
  const previous=q178AcceptedEngine();
  const oldSounds=observeDispatches(previous);
  for(const id of ['test','player','finish']){
    assert.ok(previous.dispatch({type:'choose',id}));
    drain(previous);
  }
  assert.deepEqual(oldSounds,[]);
  assert.equal(previous.state.quests.q178.outcome,'cross');
});

test('story validation rejects an unregistered arrival sound and a non-string departure sound',()=>{
  const q172=structuredClone(data.quests.q172),q178=structuredClone(data.quests.q178);
  const content={...data,quests:{q172,q178}};
  assert.deepEqual(validateStories(content),[]);
  q172.story.actions.onsite_well.sound='missing_well_recording';
  q178.story.actions.player_door_cross.journey.departSound=23;
  assert.deepEqual(validateStories(content),[
    'q172: onsite_well: 未登録の場面SE missing_well_recording',
    'q178: player_door_cross: 未登録の場面SE 23'
  ]);
});
