import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadPlayableContent} from '../src/core/loader.js';
import {GameEngine} from '../src/core/engine.js';
import {newIncidents,incidentLayout,tryIncident,incidentView} from '../src/core/incidents.js';
import {SHIFTING_DUNGEON} from '../src/core/shifting-dungeon.js';
import {validateSave} from '../src/core/save.js';
import {projectGame} from '../src/application/projection.js';
import {installDOM} from './view-dom.mjs';
import {replaceView} from '../src/view/view-layout.js';

const read = file=>readFile(new URL('../'+file,import.meta.url),'utf8').then(JSON.parse);
const data=await loadPlayableContent(read,{edition:'e2'});
const third='kagaribi_manifold';
const forward={type:'move',direction:'forward'};
function game(seed=1234567) {
  const g=new GameEngine(data,42);
  while (g.state.waiting?.type==='text') g.dispatch({type:'advance'});
  g.teleport(third,1,1,'east');
  g.state.dungeons.incidents=newIncidents(seed);
  g.state.notice=''; // Match the start of an ordinary movement command.
  return g;
}

test('3–10F quadruple both rectangle and accessible floor area and connect all extensions',async()=>{
  const counts=[60,105,61,99,57,84,87,61,85,57];
  const content=await read('config/kagaribi-content.json'),layers=await read('config/cell-layers.json');
  for (const id of data.dungeons.kagaribi.maps) {
    const map=data.maps[id],f=map.floor,mult=f<3?1:2;
    assert.deepEqual(map.tiles,content.maps[id].tiles);
    assert.deepEqual(map.cells,layers.maps[id]);
    const w=[1,3,5,10].includes(f)?15:17;
    assert.equal(map.tiles[0].length,w*mult);
    assert.equal(map.tiles.length,(w-6)*mult);
    const points=new Set([map.entrance.x+','+map.entrance.y]);
    for(const key of points){
      const [x,y]=key.split(',').map(Number);
      for(const [u,v] of [[x-1,y],[x+1,y],[x,y+1],[x,y-1]])
        if(map.tiles[v]?.[u]==='.') points.add(u+','+v);
    }
    assert.equal(points.size,counts[f-1]*mult*mult);
    assert.equal(points.size,map.tiles.join('').split('.').length-1);
  }
});

test('200 distinct incidents, all fixed destinations covered, no overlap with authored sites',async()=>{
  const {catalog}=data.incidents;
  for (const key of ['title','id','text']) assert.equal(new Set(catalog.map(e=>e[key])).size,200);
  for (const d of [data,await loadPlayableContent(read,{edition:'e1'})]) {
    const {sites}=d.incidents;
    assert.equal(Object.keys(sites).length,d===data?102:56);
    const reserved=p=>{
      if(p?.map && Number.isInteger(p.x) && Number.isInteger(p.y))
        assert.ok(!sites[p.map]?.[p.y*d.maps[p.map].tiles[0].length+p.x],JSON.stringify(p));
    };
    for (const def of Object.values(d.dungeons)) {
      for (const id of def.maps) {
        if (def.id===SHIFTING_DUNGEON) {assert.equal(sites[id],undefined);continue;}
        assert.ok(Object.keys(sites[id]).length,id);
        const map=d.maps[id];
        reserved({...map.entrance,map:id});
        for (const o of map.objects) reserved({...o,map:id});
      }
      for (const system of Object.values(def.systems)) {
        for (const l of system.links??[]) {reserved(l.a);reserved(l.b);}
        for (const p of system.fixtures??[]) reserved(p);
      }
    }
    d.expedition.camps.forEach(reserved);
    for (const q of Object.values(d.quests)) for(const e of q.events??[]) e.points?.forEach(reserved);
  }
});

test('same floor, distinct placements and independent rolls, no repeated hits or misses',()=>{
  const g=game(), t=g.state.dungeons.incidents, map=g.map();
  const layout=incidentLayout(data,t,map);
  assert.notDeepEqual(layout,incidentLayout(data,newIncidents(6543210),map));
  const site=Object.values(layout)[0];
  g.teleport(map.id,site.x,site.y);
  t.rng=15872; // first xorshift draw > .95
  tryIncident(g);
  assert.equal(t.hits,0);assert.equal(t.misses,1);
  const snapshot=g.save();
  t.rng=1;
  tryIncident(g);
  assert.equal(t.hits,0);assert.equal(t.rng,1);
  g.load(snapshot);
  assert.equal(g.save(),snapshot);
  tryIncident(g);
  assert.equal(g.save(),snapshot);
  const other=game();
  other.teleport(map.id,site.x,site.y);
  other.state.dungeons.incidents.rng=1;
  tryIncident(other);
  assert.equal(other.state.dungeons.incidents.hits,1);
  other.state.notice='';
  const before=other.save();
  tryIncident(other);assert.equal(other.save(),before);
  other.teleport('kagaribi_crossroads',1,3);
  other.teleport(map.id,site.x,site.y);
  tryIncident(other);
  assert.equal(other.state.dungeons.incidents.hits,1);
  assert.ok(other.returnTown());
  assert.equal(other.state.dungeons.incidents,undefined);
  other.teleport(third,1,1);
  assert.deepEqual(other.state.dungeons.incidents.tried,{});
});

test('decisions, checkpoints, traps, scenes, notices and battles take priority, shifting has no rolls',()=>{
  const g=game(),s=g.state,t=s.dungeons.incidents;
  const site=Object.values(incidentLayout(data,t,g.map()))[0];
  g.teleport(third,site.x,site.y);
  for(const [k,v] of Object.entries({battle:{},waiting:{},vm:[{}],eventCheckpoints:[{}],notice:'給油',inspectionActive:{}})){
    const saved=s[k];s[k]=v;tryIncident(g);s[k]=saved;
  }
  tryIncident(g,{events:['trap'],parameters:{}});
  s.fieldEntry.fired.push('earlier');tryIncident(g);s.fieldEntry.fired.pop();
  assert.deepEqual(t,newIncidents(1234567));
  assert.ok(g.returnTown());
  assert.ok(g.dispatch({type:'travel',dungeon:SHIFTING_DUNGEON}));
  const {x,y}=g.state.location;
  const direction=g.walkable(g.map(),x+1,y)?'east':'south';
  g.state.location.facing=direction;
  assert.ok(g.dispatch(forward));
  assert.equal(s.dungeons.incidents,undefined);
  assert.equal(incidentView(g.data,s,g.map()),null);
});

test('old saves start cleanly, reloading never rerolls, corrupt incident state is rejected',()=>{
  const g=game();
  delete g.state.dungeons.incidents;
  g.load(g.save());
  assert.ok(g.dispatch(forward));
  const before=g.save(),rng=g.state.rng;
  const walk=()=>{for(let i=0;i<5;i++)assert.ok(g.dispatch(forward));return g.save();};
  const after=walk();g.load(before);assert.equal(walk(),after);
  assert.equal(g.state.rng,rng);
  assert.deepEqual(validateSave(JSON.parse(after),g.data),[]);
  for(const patch of [{seed:0},{rng:-1},{used:['fake']},{tried:{[third]:[1,1]}},{last:{step:1e9}}]) {
    const forged=JSON.parse(after);
    Object.assign(forged.state.dungeons.incidents,patch);
    assert.ok(validateSave(forged,g.data).some(s=>s.includes('突発')));
  }
});

test('every entry reaches a real payout, capped items and full health fall back, no duplicate stories',()=>{
  const g=game(), saved=g.save(), all=new Set();
  const site=Object.values(incidentLayout(data,g.state.dungeons.incidents,g.map())).find(p=>!p.rich);
  for(const event of data.incidents.catalog){
    g.state=JSON.parse(saved).state;
    g.state.location.x=site.x;g.state.location.y=site.y;
    g.data={...data,incidents:{...data.incidents,catalog:[{...event,theme:'any'}]}};
    const t=g.state.dungeons.incidents;
    t.rng=1;
    const actor=g.state.actors.ada;
    actor.hp=1;actor.mp=0;
    const s=g.state, initial=[s.gold,s.expedition.gems,JSON.stringify(s.inventory),s.discovered[third].length,actor.hp,actor.mp];
    tryIncident(g);
    assert.notDeepEqual([s.gold,s.expedition.gems,JSON.stringify(s.inventory),s.discovered[third].length,actor.hp,actor.mp],initial,event.title);
    assert.ok(s.notice.includes(event.title)&&s.notice.includes(event.text));
    assert.equal(t.used[0],event.id);
    all.add(t.used[0]);
    assert.ok(!s.waiting&&!s.battle);
  }
  assert.equal(all.size,200);
  for(const reward of ['hp','mp','potion','survey']){
    const h=game();
    h.data={...data,incidents:{...data.incidents,catalog:[{...data.incidents.catalog[0],reward}]}};
    h.state.inventory.potion=data.system.maxStack;
    h.teleport(third,site.x,site.y);h.reveal(40);
    h.state.dungeons.incidents.rng=1;
    const gold=h.state.gold;
    tryIncident(h);
    assert.ok(h.state.gold>gold);
  }
});

test('200 seeds across the first 12 eastbound steps, frequent rewards and four-hit bonus',()=>{
  const g=game(),s=g.state;
  let hits=0,attempts=0,bonuses=0;
  const paths=new Set();
  for(let seed=1;seed<=200;seed++) {
    const t=s.dungeons.incidents=newIncidents(Math.imul(seed,2654435761)>>>0);
    const positions=[];
    for (let x=2;x<=13;x++) {
      s.location.x=x;s.notice='';const prev=t.hits;
      tryIncident(g);
      if (t.hits>prev) positions.push(x);
      if (s.notice.includes('おまけ付き')) bonuses++;
    }
    assert.equal(new Set(t.used).size,t.hits);
    paths.add(positions.join(','));
    hits+=t.hits;attempts+=t.tried[third]?.length??0;
  }
  console.log({steps:2400,attempts,hits,bonuses,patterns:paths.size});
  assert.ok(hits>650&&hits<1250&&hits<attempts&&attempts<1900&&bonuses>80&&paths.size>120);
});

for(const layout of ['scene','classic'])test(layout+' forward clicks collect without confirmations, glints are consumed',()=>{
  const g=game(),dom=installDOM(),intents=[];
  let view;
  try{
    const dispatch=intent=>{intents.push(intent.type);const ok=g.dispatch(intent);view.render(projectGame(g));return ok;};
    view=replaceView(null,layout,dom.root,dispatch,{status(){},menu(){},help(){},soundEnabled:()=>false,effectsMode:()=> 'off'});
    view.render(projectGame(g));
    const advance=()=>dom.root.querySelector('.movement-pad .forward').click();
    advance();advance();
    const p=projectGame(g).dungeon;
    assert.ok(p.incidents.glints.includes(34));
    assert.ok(p.incidents.glints.every(n=>p.cells[Math.floor(n/p.width)][n%p.width].known));
    advance();
    assert.equal(g.state.location.x,4);
    assert.equal(g.state.gold,137);
    assert.equal(dom.root.querySelectorAll('.incident-notice').length,1);
    assert.match(dom.root.querySelector('.incident-notice').textContent,/追い越し賃.*17G/);
    assert.ok(!projectGame(g).dungeon.incidents.glints.includes(34));
    advance();advance();
    assert.equal(g.state.location.x,6);
    assert.deepEqual(intents,Array(5).fill('move'));
  } finally {view?.destroy();dom.restore();}
});

test('200 actual eastbound walks with combat enabled stop at the first fight, no story interrupts a battle',()=>{
  const g=game(), snapshot=g.save();
  let steps=0,attempts=0,hits=0,battles=0,bonuses=0;
  for(let i=1;i<=200;i++){
    g.state=JSON.parse(snapshot).state;
    const t=g.state.dungeons.incidents=newIncidents(Math.imul(i,2654435761)>>>0);
    g.state.rng=Math.imul(i,2246822519)>>>0;
    for(let j=0;j<12;j++){
      const before=t.hits;
      assert.ok(g.dispatch(forward));
      steps++;
      if(g.state.battle){
        assert.equal(before,t.hits);
        assert.equal(incidentView(data,g.state,g.map()),null);
        battles++;
        break;
      }
      assert.ok(!g.state.waiting);
      if(g.state.notice.includes('おまけ付き')) bonuses++;
    }
    hits+=t.hits;
    attempts+=t.tried[third]?.length??0;
  }
  console.log({steps,attempts,hits,battles,bonuses});
  assert.ok(battles>0 && attempts>hits && hits/steps>.25 && hits/steps<.55);
});

test('running out of local stories still rewards new cells and never duplicates an event',()=>{
  const g=game(),t=g.state.dungeons.incidents;
  const fixed=g.data.incidents.catalog.filter(e=>e.theme==='fire'||e.theme==='any');
  const all=Object.values(incidentLayout(data,t,g.map()));
  for (const p of all){
    g.state.notice='';
    g.state.location.x=p.x;g.state.location.y=p.y;
    t.rng=1;
    tryIncident(g);
    assert.ok(g.state.notice);
  }
  assert.ok(t.hits>fixed.length);
  assert.equal(new Set(t.used).size,fixed.length);
  assert.equal(t.used.length,fixed.length);
  assert.match(g.state.notice,/道中の拾い物/);
});
