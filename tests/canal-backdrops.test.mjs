import test from 'node:test';
import assert from 'node:assert/strict';
import {projectGame} from '../src/application/projection.js';
import {restoreGame} from '../src/application/restore.js';
import {validateWorld} from '../src/core/world.js';
import {data,ready} from './canal-world-helpers.mjs';
import {arrive,choose,depart,go} from './world-route-helpers.mjs';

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

function play(q,path){
  const g=ready(q);
  for(const choice of path.split(' '))choose(g,q,choice);
  return g;
}

function checkScene(g,id,suffix=''){
  const expected='assets/images/locations/'+id+suffix+'.webp',site=data.locations[id];
  const save=g.save();
  const {engine,restarted}=restoreGame(data,save);
  assert.equal(restarted,false);
  assert.deepEqual(JSON.parse(engine.save()),JSON.parse(save));
  for(const game of [g,engine]){
    const town=projectGame(game).town;
    assert.equal(town.id,id);
    assert.equal(town.background,expected);
    assert.equal(town.description,suffix?site.storyBackdrop.description:site.description);
  }
}

test('q104 restores the bottle on return, keeping the space open for gifts and overnight loans',()=>{
  const q='q104',id='e2_q104_stall';
  const g=play(q,'sound repeat return shelf');
  checkScene(g,id,'_returned');
  choose(g,q,'place');
  checkScene(g,id,'_returned');
  for(const branch of ['buy gift','lease agree record']){
    const other=play(q,'ask find '+branch);
    go(other,q,'stall');
    checkScene(other,id);
  }
});

test('q105 both trails remove the shoe immediately, and only the sister unloads the cart',()=>{
  const q='q105',bridge='e2_q105_bridge',cart='e2_q105_cart';
  for(const trail of ['shop','canal']){
    const g=play(q,'bridge');
    checkScene(g,bridge);
    depart(g,trail);
    checkScene(g,bridge,'_retrieved');
    arrive(g,q);
    for(const id of ['follow','roles','agree','confirm'])choose(g,q,id);
    checkScene(g,cart);
    choose(g,q,'hand');
    checkScene(g,cart,'_unloaded');
    for(const id of ['escort','seat'])choose(g,q,id);
    go(g,q,'bridge');
    checkScene(g,bridge,'_retrieved');
    const other=play(q,'bridge '+trail+' follow delay back plan');
    checkScene(other,cart);
  }
});

test('q106 sharing rations puts bread on the plate, returning to the bakery leaves it empty',()=>{
  const q='q106',table='e2_q106_table',path='chase owner compare learn back ask admit';
  const g=play(q,path);
  checkScene(g,table);
  choose(g,q,'eat');
  checkScene(g,table,'_shared');
  const guard=play(q,path+' guard keep finish');
  go(guard,q,'table');
  checkScene(guard,table);
});

test('q108 the raised shelf and repaired feeder are separate changes',()=>{
  const q='q108',stall='e2_q108_stall',feeder='e2_q108_feeder';
  const g=play(q,'shelf');
  checkScene(g,feeder);
  choose(g,q,'cost');
  checkScene(g,stall,'_raised');
  const other=play(q,'catch rats open cost check');
  checkScene(other,stall);
  choose(other,q,'build');
  checkScene(other,stall,'_raised');
  choose(other,q,'feeder');
  checkScene(other,feeder,'_repaired');
  choose(other,q,'share');
  checkScene(other,feeder,'_repaired');
});

test('world validation checks enum values and alternative descriptions against the story registry',()=>{
  const id='e2_q105_cart',site=data.locations[id];
  for(const invalid of [{anyOf:[]},{anyOf:'sister'},{anyOf:['sister','unknown']},{flag:'work'},{description:42}]){
    const location={...site,storyBackdrop:{...site.storyBackdrop,...invalid}};
    const errors=validateWorld({...data,locations:{...data.locations,[id]:location}});
    assert.ok(errors.some(error=>error.startsWith(id+': 物語の背景差分')));
  }
});
