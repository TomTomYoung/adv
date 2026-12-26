import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GameEngine} from '../src/core/engine.js';
import {loadPlayableContent} from '../src/core/loader.js';
import {enterDungeon} from '../src/core/dungeons.js';
import {validateContent} from '../src/core/validation.js';
import {validateSave} from '../src/core/save.js';
import {incidentLayout,newIncidents} from '../src/core/incidents.js';
import {SHIFTING_DUNGEON,shiftingDungeonData} from '../src/core/shifting-dungeon.js';
import {createQuestTrial} from '../src/application/quest-playtest.js';
import {nextQuestPlace} from '../src/core/quest-navigation.js';
import {drain,walk} from './helpers.mjs';

const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8').then(JSON.parse);
const current=await loadPlayableContent(read,{edition:'e2'});
const size=map=>map.tiles.join('').replaceAll('#','').length;
const key=p=>p.x+','+p.y;
function flood(map,start=map.entrance,pass=(x,y)=>map.tiles[y]?.[x]==='.') {
  const cells=new Map([[key(start),0]]);
  for (const [k,d] of cells) {
    const [x,y]=k.split(',').map(Number);
    for(const [u,v] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])
      if(!cells.has(u+','+v)&&pass(u,v))cells.set(u+','+v,d+1);
  }
  return cells;
}

for (const edition of ['e1','e2'])test(edition+' fixed floors grow, connect to their original puzzle and preserve all quest bindings',async()=>{
  const data=edition==='e2'?current:await loadPlayableContent(read,{edition});
  const old=data.previousFloors;
  assert.deepEqual(validateContent(data),[]);
  const maps=Object.values(old.maps);
  assert.equal(maps.length,edition==='e2'?102:56);
  const changes=new Set(),engine=new GameEngine(data,42);
  drain(engine);
  for(const [id,q] of Object.entries(data.quests)){
    const before=old.quests[id];
    assert.deepEqual(q.scripts,before.scripts);
    assert.deepEqual(q.outcomes,before.outcomes);
    for (const [i,event] of q.events.entries()){
      assert.equal(event.id,before.events[i].id);
      for (const [j,p] of event.points.entries()){
        const was=before.events[i].points[j],m=data.maps[p.map];
        assert.equal(m.tiles[p.y][p.x],'.',event.id);
        if(!was||key(was)!==key(p)) {
          changes.add(id);
          const orig=old.maps[p.map];
          assert.ok(p.x>=orig.tiles[0].length||p.y>=orig.tiles.length,event.id);
          assert.equal(data.incidents.sites[p.map][p.x+p.y*m.tiles[0].length],undefined,event.id);
        }
        if(event.trigger!=='interact'&&event.trigger!=='enter') continue;
        assert.equal(key(m.objects.find(o=>o.quest===id&&o.id===event.id)),key(p),event.id);
        const loc=q.locations.find(l=>l.map===p.map&&l.object===event.id);
        if(loc)assert.equal(key(loc),key(p),event.id);
      }
    }
    for(const p of Object.values(q.story?.worldPlaces??{}))if(p.event&&p.map){
      const e=q.events.find(e=>e.id===p.event);
      assert.ok(e.points.some(c=>c.map===p.map&&key(c)===key(p)),id+'/'+p.event);
    }
  }
  assert.ok(changes.size>=70);
  const stairs=[];
  for(const d of Object.values(old.dungeons)){
    const dungeon=data.dungeons[d.id];
    let area=0,rectangle=0;
    enterDungeon(engine,d.maps[0]);
    const state=engine.state.dungeons.persistent[d.id].systems;
    if(state.water)for (const id in state.water.controls)state.water.controls[id]=false;
    for(const id of d.maps) {
      const m=data.maps[id],orig=old.maps[id],width=m.tiles[0].length;
      const total=size(m);
      assert.ok(total>size(orig),id);
      assert.equal(flood(m).size,total,id);
      if(!id.startsWith('e2_')){
        assert.ok(total>area&&width*m.tiles.length>rectangle,id);
        area=total;rectangle=width*m.tiles.length;
      }
      const sites=m.objects.filter(o=>o.quest&&orig.tiles[o.y]?.[o.x]!=='.');
      const phases=dungeon.systems.terrain?.states??[null];
      for(const phase of phases){
        if(phase)state.terrain.phase=phase.id;
        const seen=flood(m,m.entrance,(x,y)=>engine.walkable(m,x,y));
        for(const p of sites)assert.ok(seen.has(key(p)),id+'/'+p.id+'/'+phase?.id);
        for(const l of dungeon.systems.connections?.links??[])if(l.a.map===id&&orig.tiles[l.a.y]?.[l.a.x]!=='.'){
          assert.equal(seen.get(key(l.a)),12+2*m.floor,id);
          stairs.push(l.id);
        }
      }
    }
  }
  assert.equal(stairs.length,14);
  const first=id=>size(data.maps[data.dungeons[id].maps[0]]);
  for(let i=2;i<=10;i++)assert.ok(first('region_'+i)>first('region_'+(i-1)));
});

test('all 100 generated floors increase walkable area on each trip, retaining both stair cells',()=>{
  for(const seed of [0,1,15,98,127932]) {
    const data=shiftingDungeonData(current,seed),d=data.dungeons[SHIFTING_DUNGEON];
    let area=0;
    for(const [i,id] of d.maps.entries()){
      const m=data.maps[id],seen=flood(m),exit=d.systems.stairs.links[i]?.a??m.objects.at(-1);
      assert.ok(seen.size>area,id);
      assert.equal(seen.size,size(m),id);
      assert.ok(seen.has(key(exit)),id);
      assert.equal(m.cells.rows[exit.y][exit.x],'S');
      area=seen.size;
    }
  }
});

test('in-flight saves preserve tried cells and old quest coordinates through reload until returning home',()=>{
  const old=current.previousFloors,g=new GameEngine(old,28);
  drain(g);
  const map=old.maps.region_2_f1;
  g.teleport(map.id,1,1);
  const trip=g.state.dungeons.incidents=newIncidents(130);
  const cells=incidentLayout(old,trip,map);
  trip.tried[map.id]=Object.keys(cells).slice(0,4).map(Number);
  trip.misses=4;
  const updated=new GameEngine(current);
  updated.load(g.save());
  assert.deepEqual(updated.map().tiles,map.tiles);
  assert.deepEqual(updated.data.quests.q012.story.worldPlaces.crack,old.quests.q012.story.worldPlaces.crack);
  const mid=updated.save();
  updated.load(mid);
  assert.deepEqual(updated.state.dungeons.incidents,trip);
  assert.ok(updated.returnTown());
  assert.equal(updated.data.floorPlan,2);
  assert.notDeepEqual(updated.data.quests.q012.story.worldPlaces.crack,old.quests.q012.story.worldPlaces.crack);
  const home=updated.save();
  updated.load(mid);updated.load(home);
  assert.equal(updated.save(),home);
  const invalid=JSON.parse(home);invalid.floorPlan=99;
  assert.throws(()=>updated.load(JSON.stringify(invalid)),/迷宮配置/);
  assert.equal(updated.save(),home);
});

test('an old shifting expedition is reproducible until return, then the new progression applies',()=>{
  const old=shiftingDungeonData(current.previousFloors),g=new GameEngine(old);
  drain(g);
  assert.ok(g.dispatch({type:'travel',dungeon:SHIFTING_DUNGEON}));
  const fresh=new GameEngine(current);
  fresh.load(g.save());
  assert.deepEqual(fresh.map().tiles,g.map().tiles);
  assert.ok(fresh.returnTown());
  assert.ok(fresh.dispatch({type:'travel',dungeon:SHIFTING_DUNGEON}));
  assert.ok(size(fresh.map())>size(g.map()));
  assert.deepEqual(validateSave(JSON.parse(fresh.save()),current),[]);
});

test('a relocated destination can be reached, saved and resumed in a real quest journey',async()=>{
  const catalog=await read('playtests/quest-parties.json');
  const quest='q033',plan=catalog.quests.e2[quest];
  const {engine:g}=createQuestTrial(current,catalog,{quest,party:plan.parties[0],level:plan.level.max,start:'site',battleMode:'classic'});
  drain(g);
  g.random=()=>.999999;
  assert.ok(g.dispatch({type:'choose',id:'cloth'}));
  drain(g);
  assert.ok(g.dispatch({type:'choose',id:'wash'}));
  drain(g);
  const dest=current.quests[quest].story.worldPlaces.wash;
  assert.deepEqual(nextQuestPlace(g.data,g.state,quest),dest);
  const saved=g.save();g.load(saved);
  walk(g,dest.x,dest.y,{maintain:true});
  if(g.state.journey)assert.ok(g.dispatch({type:'story.resume',quest}));
  drain(g);
  assert.equal(g.state.journey,null);
  assert.equal(key(g.state.location),key(dest));
  assert.ok(g.dispatch({type:'choose',id:'return'}));
  drain(g);
  const entry=current.quests[quest].story.worldPlaces.entry;
  walk(g,entry.x,entry.y,{maintain:true});
  if(g.state.journey)assert.ok(g.dispatch({type:'story.resume',quest}));
  drain(g);
  assert.ok(g.dispatch({type:'choose',id:'finish'}));
  drain(g);
  assert.equal(g.state.quests[quest].outcome,'informed');
  assert.deepEqual(validateSave(JSON.parse(g.save()),g.data),[]);
});

test('new water passages have a viable outward and return route between air pockets',()=>{
  for(const d of Object.values(current.dungeons).filter(d=>d.systems.air)) {
    const air=d.systems.air;
    for(const id of d.maps) {
      const m=current.maps[id],orig=current.previousFloors.maps[id];
      const water=new Set(air.water.filter(p=>p.map===id).map(key));
      const refill=new Set(air.pockets.filter(p=>p.map===id).map(key));
      const queue=[{...m.entrance,air:air.capacity}],max=new Map();
      for(const p of queue){
        if((max.get(key(p))??0)>=p.air)continue;
        max.set(key(p),p.air);
        for(const [x,y] of [[p.x-1,p.y],[p.x+1,p.y],[p.x,p.y-1],[p.x,p.y+1]]){
          if(m.tiles[y]?.[x]!=='.')continue;
          const k=x+','+y;
          const left=refill.has(k)||!water.has(k)?air.capacity:p.air-air.perStep;
          if(left>(max.get(k)??0))queue.push({x,y,air:left});
        }
      }
      for(const k of flood(m).keys()){
        const [x,y]=k.split(',').map(Number);
        if(orig.tiles[y]?.[x]==='.')continue;
        assert.ok(water.has(k));
        assert.ok(max.get(k)>air.capacity/2,id+'/'+k);
      }
    }
  }
});
