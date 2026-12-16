import assert from 'node:assert/strict';
import test from 'node:test';
import {projectGame} from '../src/application/projection.js';
import {restoreGame} from '../src/application/restore.js';
import {validateWorld} from '../src/core/world.js';
import {data,border,go,start,choose,prepare,drain} from './oddland-helpers.mjs';

const annex={kind:'town',location:'oddland_annex'};
function check(g,ready){
  const town=projectGame(g).town;
  assert.equal(town.id,annex.location);
  assert.equal(town.background,'assets/images/locations/oddland_annex'+(ready?'_ready':'')+'.webp');
  assert.match(town.description,ready?/毛布と枕/:/掃除と寝具/);
  const old=JSON.parse(g.save());
  old.state.presentation.background='location_tavern';
  const {engine,restarted}=restoreGame(data,JSON.stringify(old));
  assert.equal(restarted,false);
  assert.deepEqual(JSON.parse(engine.save()),old);
  assert.equal(projectGame(engine).town.background,town.background);
  assert.equal(projectGame(engine).town.description,town.description);
}

for(const route of ['annex','work','inn']){
  test('q299 '+route+': the annex has bedding only after preparation and keeps it on return and restore',()=>{
    const g=border();
    prepare(g,299);
    go(g,annex);
    check(g,false);
    start(g,299);
    choose(g,299,'inspect');
    choose(g,299,route);
    if(route==='inn'){
      choose(g,299,'go');
      choose(g,299,'finish');
      go(g,annex);
      check(g,false);
      return;
    }
    if(route==='work'){
      choose(g,299,'go');
      check(g,false);
      choose(g,299,'fetch');
    }
    const id=route==='work'?'carry':'go';
    assert.ok(g.dispatch({type:'choose',id}));
    drain(g);
    assert.ok(g.state.journey);
    const action=route==='work'?'bedding_carry':'paid_go';
    assert.equal(g.state.stories.q299.events.includes(action),false);
    go(g,annex);
    assert.equal(g.state.stories.q299.events.includes(action),true);
    check(g,true);
    choose(g,299,'fetch');
    choose(g,299,'guide');
    check(g,true);
    choose(g,299,'finish');
    go(g,{kind:'town',location:'oddland_border'});
    go(g,annex);
    check(g,true);
  });
}

test('event-based artwork rejects empty, unknown, inherited and mixed conditions',()=>{
  const id=annex.location,site=data.locations[id];
  for(const bad of [{afterAnyAction:[]},{afterAnyAction:'paid_go'},{afterAnyAction:['typo']},
    {afterAnyAction:['toString']},{flag:'finished'},{anyOf:['work']}]){
    const location={...site,storyBackdrop:{...site.storyBackdrop,...bad}};
    const errors=validateWorld({...data,locations:{...data.locations,[id]:location}});
    assert.ok(errors.some(error=>error.startsWith(id+': 物語の背景差分')));
  }
});
