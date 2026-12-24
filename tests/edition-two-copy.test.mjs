import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadContent, loadStoryContent, loadPlayableContent} from '../src/core/loader.js';
import {applyEditionTwoCopy} from '../src/core/edition-two-copy.js';
import {revisions} from '../src/core/edition-two-lines.js';
import {validateContent} from '../src/core/validation.js';
import {GameEngine} from '../src/core/engine.js';
import {drain,exploreSpot,goWorldLocation} from './helpers.mjs';

const read = file => readFile(new URL('../' + file, import.meta.url),'utf8').then(JSON.parse);
const raw = await loadContent(read,{edition:'e2'});
const preview = await loadStoryContent(read,{edition:'e2'});
const game = await loadPlayableContent(read,{edition:'e2'});

test('all 300 quests show revised scripts in both the game and the quest preview',()=>{
  const ids = Object.keys(raw.quests).sort();
  assert.equal(ids.length,300);
  assert.deepEqual(Object.keys(revisions).sort(),ids);
  assert.deepEqual(validateContent(preview),[]);
  let scenes = 0, endings = 0;
  const withoutCopy = value => JSON.stringify(value,(k,v)=>
    ['text','requirement','label'].includes(k) && typeof v==='string' ? '' : v);
  for (const id of ids) {
    const source = raw.quests[id], edited = preview.quests[id], seen = new Set();
    applyEditionTwoCopy(structuredClone(source),seen);
    assert.deepEqual([...seen].sort(),Object.keys(revisions[id]).sort(),id+' has stale replacements');
    assert.notDeepEqual(source.scripts,edited.scripts,id);
    assert.deepEqual(edited,game.quests[id],id);
    for (const [key,script] of Object.entries(edited.scripts)) {
      assert.deepEqual(game.scripts[key],script,key);
      if(source.model?.preserveAcceptedStory && !key.startsWith(source.model.currentStoryScriptPrefix))
        assert.deepEqual(source.scripts[key],script,key);
    }
    for (const key of ['scripts','outcomes','story','events'])
      assert.equal(withoutCopy(edited[key]),withoutCopy(source[key]),id+' '+key);
    scenes += Object.keys(edited.story.scenes).length;
    endings += Object.keys(edited.outcomes).length;
  }
  assert.deepEqual([scenes,endings],[2638,843]);
});

test('old routes and first edition retain their own copy',async()=>{
  const first = await loadStoryContent(read,{edition:'e1'});
  assert.equal(Object.keys(first.quests).length,210);
  assert.deepEqual(first.quests.q201,await read('data/quests/q201.json'));
  assert.deepEqual(preview.settlementMigration.previous.quests.q201,raw.settlementMigration.previous.quests.q201);
});

test('q201 identifies the request, testimony and motive in order and supports all three outcomes',()=>{
  for (const [last,ending] of [['correct','corrected'],['advance','advanced'],['private','private']]) {
    const g = new GameEngine(game,1907);
    drain(g);
    g.random=()=>.999999;
    g.award(0,game.system.xpBase*24*25);
    g.healAll();
    for (const key of ['rope','ration','torch','potion']) g.state.inventory[key]=99;
    g.state.gold=100;
    // Earn access through the preceding oil-lamp rescue.
    assert.ok(g.accept('q001'));
    assert.ok(g.dispatch({type:'quest.travel',id:'q001'}));
    const first = game.quests.q001.story;
    const walk = point => {
      if (point.kind === 'town') goWorldLocation(g,point.location);
      else exploreSpot(g,point,{maintain:true,interact:false,settleDestination:false});
      drain(g);
    };
    walk(first.worldPlaces.entry);
    for (const id of ['talk','inspect','follow','support','home','report','rest']) {
      choose(id);
      const journey = g.state.journey;
      if(journey) walk(first.worldPlaces[first.actions[journey.action].journey.to]);
      if(g.state.battle) {
        for(let turns=0;!g.state.battle.event;turns++) {
          assert.ok(turns<30);
          assert.ok(g.dispatch({type:'battle',action:'skill',skill:'guard'}));
        }
        drain(g);
      }
    }
    goWorldLocation(g,'hikarigaeri_guild');
    assert.ok(g.accept('q201'),g.state.notice);
    assert.ok(g.dispatch({type:'quest.travel',id:'q201'}),g.state.notice);
    const dispatch=g.dispatch.bind(g), transcript=[];
    g.dispatch=intent=>{
      if(intent.type==="advance" && g.state.waiting?.type==="text") transcript.push(g.state.waiting.text);
      return dispatch(intent);
    };
    function arrive(place) {
      const initial=!g.state.journey;
      exploreSpot(g,game.quests.q201.story.worldPlaces[place],{maintain:true,interact:initial,settleDestination:false});
      drain(g);
      const save=g.save();
      g.load(save);
      return [...transcript.splice(0),g.state.waiting?.text].join(' ');
    }
    function choose(id) {assert.ok(g.dispatch({type:'choose',id}),id);drain(g);}
    const start=arrive('desk');
    assert.match(start,/休み印/);
    assert.doesNotMatch(start,/消したのは私/);
    choose('ask');
    assert.match(arrive('bench'),/手のひら/);
    choose('take');
    assert.match(arrive('desk'),/消したのは私/);
    const gold=g.state.gold;
    choose(last);
    assert.equal(g.state.gold,gold-(last==='advance'?20:0)+(last==='private'?0:game.quests.q201.outcomes[ending].gold));
    if (last==='private') {arrive('bench');choose('explain');}
    assert.equal(g.state.quests.q201.outcome,ending);
  }
});

test('departure choices distinguish the party, purpose or plan before travelling',()=>{
  for(const scene of ['q121.field.talk','q127.field.terms','q129.field.plan',
                      'q196.field.names','q196.field.fund','q197.field.consent']){
    const options = game.scripts[scene].commands.find(c=>c.op==='choice').options;
    assert.equal(new Set(options.map(o=>o.text)).size,options.length,scene);
    const [id,,node] = scene.split('.');
    const graph = game.quests[id].model.graph.find(n=>n.id===node);
    for(const option of graph.options)
      assert.equal(options.find(o=>o.id===option.id).text,option.text,scene);
  }
});
