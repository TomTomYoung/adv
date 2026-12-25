import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadPlayableContent,loadStoryContent} from '../src/core/loader.js';
import {projectGame} from '../src/application/projection.js';
import {questReceptionReason} from '../src/core/world-travel.js';
import {newGame,goTownLocation} from './helpers.mjs';
import {replaceView} from '../src/view/view-layout.js';
import {installDOM} from './view-dom.mjs';

const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8').then(JSON.parse);
const data=await loadPlayableContent(read,{edition:'e2'});
const home='hikarigaeri_guild';
const fresh=(source=data)=>{const g=newGame(42,source);goTownLocation(g,home);return g;};
const board=g=>projectGame(g).quests.filter(q=>q.receptionHere);
const accept=(g,id)=>g.dispatch({type:'accept',id});
const reload=g=>{const save=g.save();g.load(save);assert.equal(g.save(),save);};

test('only home entrances and town requests appear at the guild, with no lost requests',()=>{
  const g=fresh(),local=board(g),all=new Set();
  assert.equal(local.length,110);
  assert.deepEqual(local.filter(q=>q.unlocked).map(q=>q.id),['q001','q002','q011','q211','q221','q231']);
  assert.deepEqual(local.filter(q=>q.firstFor).map(q=>q.id),['q001','q002','q011']);
  for(const q of local)for(const id of q.dungeonIds)assert.ok(data.locations.hikarigaeri_square.dungeons.includes(id),q.id);
  for(const loc of Object.values(data.locations).filter(l=>l.quests)){
    g.state.townLocation=loc.id;
    for(const q of board(g))all.add(q.id);
  }
  assert.equal(all.size,300);
});

test('the first acceptance unlocks its own dungeon immediately and survives a save and a change of tracked quest',()=>{
  const g=fresh();
  assert.equal(g.accept('q201'),false);
  assert.equal(accept(g,'q003'),false);
  assert.match(g.state.notice,/骨の荷札/);
  assert.ok(accept(g,'q001'));
  assert.equal(board(g).filter(q=>q.boardDungeon==='kagaribi'&&q.stage==='available'&&q.unlocked).length,10);
  assert.ok(accept(g,'q201'));
  assert.equal(g.state.quests.q001.stage,'active');
  assert.equal(accept(g,'q003'),false);
  assert.ok(accept(g,'q002'));
  assert.ok(accept(g,'q003'));
  reload(g);
  assert.equal(g.state.trackedQuest,'q003');
  assert.ok(accept(g,'q101'));
  assert.equal(accept(g,'q012'),false);
  assert.equal(accept(g,'q010'),false);
  assert.match(g.state.notice,/3件完了/);
  assert.ok(accept(g,'q011'));
  assert.ok(accept(g,'q012'));
  assert.equal(accept(g,'q100'),false);
});

test('all 28 relocated requests require the right first quest and local desk, including direct calls',()=>{
  const g=fresh();g.random=()=>.99999;
  for(const [desk,first,from,to] of [
    ['e2_underground','q021',121,130],['e2_market','q051',151,160],['e2_culvert','q091',191,200]
  ]){
    const ids=Array.from({length:to-from+1},(_,i)=>'q'+(from+i)).filter(id=>!['q193','q194'].includes(id));
    goTownLocation(g,desk);
    for(const id of ids){
      assert.equal(questReceptionReason(data,g.state,id),'',id);
      assert.equal(accept(g,id),false,id);
    }
    assert.ok(accept(g,first));
    for(const id of ids){
      assert.ok(g.unlocked(data.quests[id]),id);
      for(const wrong of [home,'e2_underground','e2_market','e2_culvert'].filter(l=>l!==desk)){
        assert.ok(questReceptionReason(data,{...g.state,townLocation:wrong},id),id);
      }
    }
    assert.ok(accept(g,ids[0]));
    assert.match(projectGame(g).tracked.destination.hint,/水礼大聖堂/);
    reload(g);
  }
  goTownLocation(g,home);
  assert.equal(accept(g,'q122'),false);
  assert.ok(g.dispatch({type:'track',id:'q121'}));
  assert.equal(projectGame(g).tracked.id,'q121');
  assert.ok(g.dispatch({type:'location.move',id:'hikarigaeri_square'}));
  assert.ok(g.dispatch({type:'quest.town',id:'q121'}));
  assert.equal(g.state.townLocation,'e2_q121_entry');
  goTownLocation(g,home);
  assert.ok(!board(g).some(q=>q.id==='q121'));
  reload(g);
});

test('both editions have a single independent introductory request for every entrance with quests',async()=>{
  for(const d of [data,await loadPlayableContent(read,{edition:'e1'})]){
    const g=fresh(d),groups=Object.groupBy(Object.keys(d.questReception),id=>d.questReception[id].dungeon);
    assert.equal(Object.keys(groups).length,13);
    for(const [dungeon,ids] of Object.entries(groups)){
      const first=ids.filter(id=>g.unlocked(d.quests[id]));
      assert.deepEqual(first,[d.questReception[ids[0]].first],dungeon);
      const id=first[0];
      g.state.townLocation=d.quests[id].receptionLocations?.[0]??home;
      assert.ok(accept(g,id),id);
      for(const stage of ['active','completed']){
        g.state.quests[id].stage=stage;
        for(const key of ids){
          const q=d.quests[key],rule=d.questReception[key];
          assert.equal(g.unlocked(q),rule.replacesCompletion||!q.requires||Boolean(g.value(q.requires)),key);
        }
      }
    }
  }
});

test('pre-change active jobs remain in the journal without auto-accepting the first quest',async()=>{
  const old=fresh(await loadStoryContent(read,{edition:'e2'}));
  for(const id of ['q003','q121'])assert.ok(accept(old,id));
  const g=fresh();g.load(old.save());reload(g);
  for(const id of ['q003','q121']){
    assert.equal(g.state.quests[id].stage,'active');
    assert.ok(g.dispatch({type:'track',id}));
    assert.equal(projectGame(g).tracked.id,id);
  }
  assert.equal(g.state.quests.q002.stage,'available');
  assert.equal(accept(g,'q004'),false);
});

for(const layout of ['classic','scene'])test(layout+' board shows local filters, the first jobs and the next unlock in one click',()=>{
  const dom=installDOM(),g=fresh(),intents=[];
  let view;
  try{
    const dispatch=i=>{intents.push(i);const ok=g.dispatch(i);view.render(projectGame(g));return ok;};
    view=replaceView(null,layout,dom.root,dispatch,{status(){},menu(){},help(){},soundEnabled:()=>false,effectsMode:()=> 'off'});
    view.tab='quests';view.dungeonFilter='region_6';view.render(projectGame(g));
    const card=id=>dom.root.querySelector(`[data-control-group="quest:${id}"]`);
    const button=id=>card(id).querySelector('.quest-actions button');
    const filter=dom.root.querySelector('[aria-label="依頼先の迷宮"]');
    assert.equal(filter.value,'all');
    assert.deepEqual(filter.options.map(o=>o.value).sort(),['all','kagaribi','region_1','region_2']);
    assert.deepEqual(dom.root.querySelectorAll('.quest-card').slice(0,3).map(c=>c.dataset.controlGroup),['quest:q001','quest:q002','quest:q011']);
    assert.equal(card('q121'),null);
    assert.equal(dom.root.querySelectorAll('.quest-card').findIndex(c=>c.querySelector('button').disabled),6);
    assert.match(card('q002').textContent,/灯守の地下水道の最初の依頼/);
    assert.match(card('q003').textContent,/先に「骨の荷札」/);
    assert.ok(button('q003').disabled);button('q003').click();
    button('q002').click();
    assert.deepEqual(intents,[{type:'accept',id:'q002'}]);
    assert.ok(!button('q003').disabled);
    assert.ok(button('q012').disabled);
    assert.match(card('q010').textContent,/3件完了/);
  }finally{view?.destroy();dom.restore();}
});
