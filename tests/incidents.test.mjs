import test from 'node:test';
import assert from 'node:assert/strict';
import {fight,drain,goTownLocation} from './helpers.mjs';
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

test('the saved pre-expansion 3–10F patrol routes retain their quadrupled accessible area',async()=>{
  const counts=[60,105,61,99,57,84,87,61,85,57];
  const content=await read('config/kagaribi-content.json'),layers=await read('config/cell-layers.json');
  for (const id of data.dungeons.kagaribi.maps) {
    const map=data.previousFloors.maps[id],f=map.floor,mult=f<3?1:2;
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
    assert.ok(data.maps[id].tiles.join('').split('.').length-1>points.size);
    for(const cell of points) {
      const [x,y]=cell.split(',').map(Number);
      assert.equal(data.maps[id].tiles[y][x],'.');
    }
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
  const g=game(2458248267);
  const start=g.save();
  delete g.state.dungeons.incidents;
  g.load(g.save());
  assert.ok(g.dispatch(forward));
  assert.ok(g.state.dungeons.incidents);
  g.load(start);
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

const choose=(g,id)=>assert.ok(g.dispatch({type:'choose',id}),id);
function trigger(number,cell) {
  const g=game(), t=g.state.dungeons.incidents;
  const event=data.incidents.catalog[number-1];
  const point=Object.values(incidentLayout(data,t,g.map())).find(p=>!p.rich);
  g.teleport(third,point.x,point.y,'east');
  g.state.notice='';
  g.data={...data,incidents:{...data.incidents,catalog:[{...event,theme:'any'}]}};
  t.rng=1;
  tryIncident(g,cell);
  g.data=data;
  return g;
}

function win(g) {
  assert.ok(g.state.battle);
  g.finishBattle('win');
  drain(g);
}

function resolve(g) {
  if (g.state.battle) win(g);
  if (g.state.waiting?.type==='incident') {
    const e=data.incidents.catalog.find(e=>e.id===g.state.waiting.id);
    choose(g,e.branch.goal?'leave':'other');
  }
}

test('all 200 entries pay out, both branches have distinct results, every job takes actual progress',()=>{
  const kinds={};
  for(const [i,e] of data.incidents.catalog.entries()){
    const g=trigger(i+1),s=g.state,t=s.dungeons.incidents,b=e.branch;
    const kind=b?.kind??'instant';
    kinds[kind]=(kinds[kind]??0)+1;
    assert.deepEqual(t.used,[e.id],e.id);
    if (b && !b.intro) {
      assert.equal(s.waiting.type,'incident');
      assert.equal(s.gold,120);
      const alt=trigger(i+1);
      if (b.goal) {
        choose(alt,'leave');
        assert.ok(!alt.state.dungeons.incidents.job && !alt.state.waiting);
        assert.equal(alt.state.gold,120);
        choose(g,'accept');
      } else {
        choose(alt,'other');
        assert.ok(alt.state.notice.includes(b.outcome),e.title);
        assert.ok(!alt.state.battle&&!alt.state.waiting);
        choose(g,b.kind==='risk'?'fight':'take');
      }
    }
    if (s.battle) {
      assert.ok(s.battle.log.some(line=>line.includes(e.title)));
      const gems=s.expedition.gems;
      win(g);
      assert.ok(s.expedition.gems>=gems+2);
      if (kind==='rescue') {
        assert.equal(s.waiting.type,'incident');
        assert.ok(projectGame(g).dialog.text.includes(e.text));
        choose(g,'accept');
      }
    }
    if (b?.goal) {
      const gems=s.expedition.gems;
      for(let k=0;k<b.target;k++) {
        assert.equal(t.job.progress,k,e.title);
        if(b.goal==='wins') {
          g.startBattle(g.map().encounter,{win:[],escape:[],lose:[]});
          win(g);
        } else {
          g.state.location.x=2+k;
          g.state.steps++;
          g.state.notice='';
          // Isolate movement from a second incident by marking this tile spent.
          const n=30+2+k;
          if (incidentLayout(data,t,g.map())[n]&&!t.tried[third].includes(n)) t.tried[third].push(n);
          tryIncident(g);
        }
      }
      assert.ok(!t.job);
      assert.ok(s.expedition.gems>=gems+3);
      assert.match(s.notice,/依頼達成/);
    }
    assert.ok(s.notice.includes(e.title)&&s.notice.includes(kind==='rescue'?b.outcome:e.text),e.title);
    assert.ok(!s.waiting&&!s.battle);
    assert.doesNotMatch(s.notice,/所持上限/);
  }
  assert.deepEqual(kinds,{instant:100,choice:40,risk:20,ambush:10,job:20,rescue:10});
});

test('capped items and full health fall back to coins',()=>{
  const g=game();
  const site=Object.values(incidentLayout(data,g.state.dungeons.incidents,g.map())).find(p=>!p.rich);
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

test('200 seeds across the first 12 eastbound steps, lower density and four-hit bonus',()=>{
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
      resolve(g);
      if (s.notice.includes('おまけ付き')) bonuses++;
    }
    assert.equal(new Set(t.used).size,t.hits);
    paths.add(positions.join(','));
    hits+=t.hits;attempts+=t.tried[third]?.length??0;
  }
  console.log({steps:2400,attempts,hits,bonuses,patterns:paths.size});
  assert.ok(hits>280&&hits<570&&hits<attempts&&attempts<1100&&bonuses>5&&paths.size>60);
});

for(const layout of ['scene','classic'])test(layout+' forward clicks collect without confirmations, glints are consumed',()=>{
  const g=game(2458248267),dom=installDOM(),intents=[];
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
    assert.equal(g.state.gold,130);
    assert.equal(dom.root.querySelectorAll('.incident-notice').length,1);
    assert.match(dom.root.querySelector('.incident-notice').textContent,/火を追う硬貨.*10G/);
    assert.ok(!projectGame(g).dungeon.incidents.glints.includes(34));
    advance();advance();
    assert.equal(g.state.location.x,6);
    assert.deepEqual(intents,Array(5).fill('move'));
  } finally {view?.destroy();dom.restore();}
});

test('200 actual eastbound walks with combat enabled stop at the first fight, no story interrupts a battle',()=>{
  const g=game(), snapshot=g.save();
  let steps=0,attempts=0,hits=0,battles=0,ambushes=0,bonuses=0;
  for(let i=1;i<=200;i++){
    g.state=JSON.parse(snapshot).state;
    const t=g.state.dungeons.incidents=newIncidents(Math.imul(i,2654435761)>>>0);
    g.state.rng=Math.imul(i,2246822519)>>>0;
    for(let j=0;j<12;j++){
      const before=t.hits;
      assert.ok(g.dispatch(forward));
      steps++;
      if(g.state.battle){
        if (t.fight) {ambushes++;assert.equal(t.hits,before+1);}
        else assert.equal(before,t.hits);
        assert.equal(incidentView(data,g.state,g.map()),null);
        battles++;
        break;
      }
      resolve(g);
      assert.ok(!g.state.waiting);
      if(g.state.notice.includes('おまけ付き')) bonuses++;
    }
    hits+=t.hits;
    attempts+=t.tried[third]?.length??0;
  }
  console.log({steps,attempts,hits,battles,ambushes,bonuses});
  assert.ok(battles>ambushes && ambushes>0 && attempts>hits && hits/steps>.11 && hits/steps<.235);
});

test('running out of local stories still rewards new cells and never duplicates an event',()=>{
  const g=game(),t=g.state.dungeons.incidents;
  const fixed=g.data.incidents.catalog.filter(e=>e.theme==='fire'||e.theme==='any');
  for (const map of [third,'kagaribi_crossroads']){
    g.teleport(map,1,1);
    for (const p of Object.values(incidentLayout(data,t,g.map()))){
      g.state.notice='';
      g.state.location.x=p.x;g.state.location.y=p.y;
      t.rng=1;
      tryIncident(g);
      resolve(g);
      assert.ok(g.state.notice);
    }
  }
  assert.ok(t.hits>fixed.length);
  assert.equal(new Set(t.used).size,fixed.length);
  assert.equal(t.used.length,fixed.length);
  assert.match(g.state.notice,/道中の拾い物/);
});

test('legacy positions and already spent cells survive the new density',()=>{
  const g=game(),s=g.state,t=s.dungeons.incidents;
  const current=incidentLayout(data,t,g.map());
  delete t.layout;
  const old=incidentLayout(data,t,g.map());
  const k=Object.keys(old).find(n=>!current[n]);
  assert.ok(k);
  t.tried[third]=[Number(k)];
  t.misses=1;
  const snapshot=g.save();
  g.load(snapshot);
  assert.equal(g.save(),snapshot);
  assert.ok(incidentLayout(data,g.state.dungeons.incidents,g.map())[k]);
});

function reload(g) {
  const saved=g.save();
  g.load(saved);
  assert.equal(g.save()===saved,true,'save/load is stable');
}

test('fight or take an alternative, restore before and after victory, never double award',()=>{
  const g=trigger(89);
  const offer=g.save();
  for (const patch of [{id:'ev003'},{id:'ev019'},{rich:true}]) {
    const forged=JSON.parse(offer);
    Object.assign(forged.state.waiting,patch);
    assert.ok(validateSave(forged,data).some(s=>s.includes('突発')));
  }
  reload(g);
  assert.ok(!g.dispatch(forward));
  assert.ok(!g.dispatch({type:'choose',id:'accept'}));
  assert.match(projectGame(g).dialog.options[0].text,/戦闘.*宝石2個/);
  choose(g,'other');
  assert.match(g.state.notice,/銅貨/);
  assert.equal(g.state.expedition.gems,0);
  g.load(offer);
  choose(g,'fight');
  reload(g);
  const battle=g.save();
  const forged=JSON.parse(battle);
  forged.state.dungeons.incidents.fight.encounter='nonexistent';
  assert.ok(validateSave(forged,data).some(s=>s.includes('突発')));
  assert.equal(g.state.expedition.gems,0);
  g.finishBattle('escape');
  assert.ok(!g.state.dungeons.incidents.fight);
  assert.equal(g.state.expedition.gems,0);
  reload(g);
  g.load(battle);
  g.finishBattle('win');
  reload(g);
  const result=g.save(),before=g.state.expedition.gems;
  drain(g);
  assert.equal(g.state.expedition.gems,before+2);
  assert.match(g.state.notice,/勝利.*走る種火/);
  const after=g.save();
  g.load(result); drain(g);
  assert.equal(g.save()===after,true);
  assert.ok(!g.dispatch({type:'choose',id:'fight'}));
  assert.equal(g.state.expedition.gems,before+2);
  g.load(battle);g.finishBattle('lose');
  assert.equal(g.state.mode,'town');
  assert.equal(g.state.dungeons.incidents,undefined);
  reload(g);
});

test('rescue fight with real battle commands, then optional follow-up without double payment',()=>{
  const g=trigger(19);
  assert.ok(g.state.battle);
  const prior=g.save();
  g.finishBattle('escape');
  assert.equal(g.state.waiting,null);
  assert.equal(g.state.expedition.gems,0);
  g.load(prior);
  fight(g);
  assert.equal(g.state.waiting?.type,'incident');
  assert.match(projectGame(g).dialog.text,/荷車の片輪.*宝石/s);
  reload(g);
  const decision=g.save(),paid=g.state.expedition.gems;
  choose(g,'leave');
  assert.ok(!g.state.dungeons.incidents.job);
  assert.equal(g.state.expedition.gems,paid);
  g.load(decision);
  choose(g,'accept');
  for(let i=0;i<6;i++) {
    assert.equal(g.state.dungeons.incidents.job.progress,i);
    assert.ok(g.dispatch(forward));resolve(g);
    if(i===2)reload(g);
  }
  assert.equal(g.state.dungeons.incidents.job,undefined);
  assert.match(g.state.notice,/依頼達成.*荷車の片輪/);
  assert.ok(g.state.expedition.gems>=paid+3);
  reload(g);
});

test('only distinct destinations count, invalid progress rejected, job expires on return',()=>{
  const g=trigger(5);
  choose(g,'accept');
  const t=g.state.dungeons.incidents;
  assert.equal(t.job.progress,0);
  assert.ok(g.dispatch(forward));resolve(g);
  assert.equal(t.job.progress,1);
  g.state.notice='';tryIncident(g);
  assert.equal(t.job.progress,1);
  reload(g);
  for(const patch of [{id:'ev001'},{progress:5},{visited:['x/1/2']},{bonus:1}]){
    const forged=JSON.parse(g.save());
    Object.assign(forged.state.dungeons.incidents.job,patch);
    assert.ok(validateSave(forged,data).some(s=>s.includes('突発')));
  }
  assert.ok(g.returnTown());
  assert.equal(g.state.dungeons.incidents,undefined);
  reload(g);
});

test('no fights on safe terrain, no borrowed story rewards, a win job can finish on a second incident',()=>{
  const safe={events:[],parameters:{safe:true}};
  for (const n of [8,9,19,23]) {
    const g=trigger(n,safe);
    assert.ok(!g.state.battle&&!g.state.waiting);
    assert.match(g.state.notice,/道中の拾い物/);
  }
  const g=trigger(23);
  choose(g,'accept');
  const t=g.state.dungeons.incidents;
  g.startBattle(g.map().encounter,{win:[],escape:[],lose:[]});
  g.finishBattle('escape');
  assert.equal(t.job.progress,0);
  g.state.notice='';
  const p=Object.values(incidentLayout(data,t,g.map())).find(p=>p.x!==g.state.location.x);
  g.teleport(third,p.x,p.y);
  g.data={...data,incidents:{...data.incidents,catalog:[data.incidents.catalog[8],data.incidents.catalog[22]]}};
  t.rng=1;
  tryIncident(g);
  g.data=data;
  assert.ok(t.fight);
  win(g);
  assert.ok(!t.job);
  assert.match(g.state.notice,/勝利.*くしゃみ一発.*\n依頼達成.*行き違い/s);
  assert.ok(g.state.expedition.gems>=5);
  reload(g);
});

for(const layout of ['scene','classic'])test(layout+' choices and job tracker work directly from exploration',()=>{
  const g=trigger(83),dom=installDOM(),actions=[];
  let view;
  try {
    const dispatch=intent=>{actions.push(intent.id??intent.type);const ok=g.dispatch(intent);view.render(projectGame(g));return ok;};
    view=replaceView(null,layout,dom.root,dispatch,{status(){},menu(){},help(){},soundEnabled:()=>false,effectsMode:()=> 'off'});
    view.render(projectGame(g));
    const button=id=>dom.root.querySelector('[data-focus="choice:'+id+'"]');
    assert.match(button('other').textContent,/油/);
    button('other').click();
    assert.match(dom.root.querySelector('.incident-notice').textContent,/灯番の早業/);
    g.load(trigger(53).save());view.render(projectGame(g));
    button('accept').click();
    assert.match(dom.root.querySelector('.incident-notice').textContent,/0\/3/);
    dom.root.querySelector('.movement-pad .forward').click();
    assert.match(dom.root.querySelector('.incident-notice').textContent,/1\/3/);
    assert.deepEqual(actions,['other','accept','move']);
  } finally {view?.destroy();dom.restore();}
});

test('first quest conversation takes priority, 1F and 2F both still roll on short walks',()=>{
  const g=new GameEngine(data,42);drain(g);
  goTownLocation(g,data.quests.q001.receptionLocations?.[0]??'hikarigaeri_lamplighter_post');
  assert.ok(g.dispatch({type:'accept',id:'q001'}));drain(g);
  assert.ok(g.dispatch({type:'quest.travel',id:'q001'}));drain(g);
  assert.ok(g.dispatch(forward));drain(g);
  assert.equal(g.state.dungeons.incidents.hits,0);
  choose(g,'talk');drain(g);
  const start=g.save();
  for (const [floor,length] of [['kagaribi_f1',7],['kagaribi_oilstore',4]]) {
    g.load(start);
    if (floor==='kagaribi_oilstore') g.teleport(floor,1,1,'east');
    assert.equal(g.state.location.map,floor);
    const saved=g.save();
    let seen=0,hits=0,steps=0;
    for(let i=1;i<=200;i++) {
      g.state=JSON.parse(saved).state;
      const t=g.state.dungeons.incidents=newIncidents(Math.imul(i,2654435761)>>>0);
      g.state.rng=Math.imul(i,2246822519)>>>0;
      for(let j=0;j<length;j++){
        assert.ok(g.dispatch(forward),[floor,i,j,g.state.location.x,g.state.notice].join('/'));steps++;
        if(g.state.battle)break;
        if(g.state.waiting?.type==='incident')resolve(g);
        if(g.state.waiting)break;
      }
      if(t.hits)seen++;
      hits+=t.hits;
    }
    console.log({floor,seen,hits,steps});
    assert.ok(seen>=90&&seen<200);
  }
});

test('fourth-hit job keeps its bonus through another pickup, never replaced or paid twice',()=>{
  const g=game(),t=g.state.dungeons.incidents;
  const sites=Object.values(incidentLayout(data,t,g.map())).filter(p=>!p.rich);
  function force(i,id){
    const {x,y}=sites[i];
    g.teleport(third,x,y);
    g.state.notice='';
    const catalog=[...new Set([...t.used,id])].map(id=>data.incidents.catalog.find(e=>e.id===id));
    g.data={...data,incidents:{...data.incidents,catalog}};
    t.rng=1;
    tryIncident(g);
    g.data=data;
  }
  for (const [i,id] of ['ev001','ev002','ev003','ev053'].entries()) force(i,id);
  assert.equal(t.hits,4);
  choose(g,'accept');
  assert.ok(t.job.bonus);
  assert.doesNotMatch(g.state.notice,/おまけ付き/);
  force(4,'ev005');
  assert.equal(t.job.id,'ev053');
  assert.ok(!t.used.includes('ev005'));
  assert.equal(t.job.progress,1);
  force(5,'ev004');
  assert.equal(t.job.progress,2);
  assert.doesNotMatch(g.state.notice,/おまけ付き/);
  force(6,'ev005');
  assert.match(g.state.notice,/依頼達成.*おまけ付き/);
  assert.equal(t.job,undefined);
  assert.equal(g.state.log.filter(m=>m.includes('おまけ付き')).length,1);
  reload(g);
});

test('first edition supports the same risk decision and reloads its own battle',async()=>{
  const d=await loadPlayableContent(read,{edition:'e1'});
  const g=new GameEngine(d,42);drain(g);
  g.teleport(third,5,1,'east');
  g.state.notice='';
  const trip=g.state.dungeons.incidents=newIncidents(1234567);
  trip.rng=1;
  g.data={...d,incidents:{...d.incidents,catalog:[d.incidents.catalog[7]]}};
  tryIncident(g);g.data=d;
  reload(g);choose(g,'fight');reload(g);
  assert.ok(g.state.battle);
  win(g);
  assert.match(g.state.notice,/勝利.*袋の底/);
  reload(g);
});
