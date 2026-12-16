import test from 'node:test';
import assert from 'node:assert/strict';
import {projectGame} from '../src/application/projection.js';
import {restoreGame} from '../src/application/restore.js';
import {validateWorld} from '../src/core/world.js';
import {data,ready} from './canal-world-helpers.mjs';
import {arrive,choose,depart} from './world-route-helpers.mjs';

const quest='q102';
function checkBackdrop(g,place,posted){
  const id='e2_q102_'+place,expected='assets/images/locations/'+id+(posted?'_posted':'')+'.webp';
  assert.equal(g.state.townLocation,id);
  assert.equal(projectGame(g).town.background,expected);
  const before=JSON.parse(g.save());
  before.state.presentation.background='location_square';
  const {engine,restarted}=restoreGame(data,JSON.stringify(before));
  assert.equal(restarted,false);
  assert.equal(projectGame(engine).town.background,expected);
  assert.deepEqual(JSON.parse(engine.save()),before);
}

for(const post of [false,true]){
  test('q102 '+(post?'puts up the notice on both sites only after posting':'keeps the lane clear when the notice is skipped')+' across save and reload',()=>{
    const g=ready(quest);
    for(const choice of ['begin','family','heard'])choose(g,quest,choice);
    if(post){
      choose(g,quest,'notice');
      checkBackdrop(g,'board',false);
      depart(g,'post');
      checkBackdrop(g,'board',true);
      arrive(g,quest);
    }
    for(const choice of ['go','escort'])choose(g,quest,choice);
    checkBackdrop(g,'lane',post);
    assert.ok(projectGame(g).dialog.text.includes(post?'時刻を知らせた札':'告知板には時刻がない'));
    for(const choice of ['bell','ring','join'])choose(g,quest,choice);
    checkBackdrop(g,'lane',post);
    choose(g,quest,'walk');
    assert.equal(g.state.quests[quest].outcome,'bell');
  });
}

test('world validation rejects invalid backdrop references and non-boolean conditions',()=>{
  const id='e2_q102_board',site=data.locations[id];
  for(const invalid of [{quest:'missing'},{asset:'missing'},{flag:'time'},{flag:'misspelled'}]){
    const location={...site,storyBackdrop:{...site.storyBackdrop,...invalid}};
    const errors=validateWorld({...data,locations:{...data.locations,[id]:location}});
    assert.ok(errors.some(error=>error.startsWith(id+': 物語の背景差分')));
  }
});
