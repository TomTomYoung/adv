import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadPlayableContent} from '../src/core/loader.js';
import {GameEngine} from '../src/core/engine.js';
import {newIncidents} from '../src/core/incidents.js';
import {detailLayout,nearbyDetails} from '../src/core/inspection-details.js';
import {commandTargets,commandDialog,playerCommands} from '../src/core/player-commands.js';
import {projectGame} from '../src/application/projection.js';
import {installDOM} from './view-dom.mjs';
import {replaceView} from '../src/view/view-layout.js';
import {handleGameKey} from '../src/view/keyboard.js';
import {faces} from '../src/core/systems/common.js';
import {SHIFTING_DUNGEON} from '../src/core/shifting-dungeon.js';

const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8').then(JSON.parse);
const current=await loadPlayableContent(read,{edition:'e2'});
const fire='kagaribi_f1';
function make(data=current,map=fire,x=4,y=1,facing='east'){
  const g=new GameEngine(data,42);
  while(g.state.waiting?.type==='text') g.dispatch({type:'advance'});
  g.teleport(map,x,y,facing);
  g.state.dungeons.incidents=newIncidents(5183);
  return g;
}
function open(g){assert.ok(g.dispatch({type:'player.command',id:'inspect'}));}
function pick(g,target){
  const choice=commandDialog(g).options.find(o=>o.target===target);
  assert.ok(choice);
  assert.ok(g.dispatch({type:'choose',id:choice.id}));
}
const back=g=>assert.ok(g.dispatch({type:'choose',id:'cancel'}));
function reload(g){
  const snapshot=g.save();
  g.load(snapshot);
  assert.ok(g.save()===snapshot);
}

test('every fixed map has authored details, shifting maps have none, no overlapping placements',async()=>{
  for(const d of [current,await loadPlayableContent(read,{edition:'e1'})]){
    const entries=Object.keys(d.inspectionDetails);
    assert.deepEqual(entries,Object.keys(d.incidents.sites));
    assert.equal(entries.length,d===current?102:56);
    const names=new Set(),stories=new Set();
    for (const map of entries){
      const m=d.maps[map],w=m.tiles[0].length;
      const items=detailLayout(d,{location:{map},dungeons:{incidents:newIncidents(10)}});
      assert.equal(items.length,d.dungeons.kagaribi.maps.includes(map)?5:1);
      for(const item of items){names.add(item.title);stories.add(item.body);}
      const {fixed,slots}=d.inspectionDetails[map];
      const occupied=new Set();
      for(const group of [[fixed],...slots.map(s=>s.places)]) {
        const cells=new Set();
        for (const p of group){
          const n=p.x+p.y*w;
          assert.ok(d.incidents.sites[map][n],map);
          assert.ok(!occupied.has(n));
          if(p.face){
            const [dx,dy]=faces[p.face];
            assert.equal(m.tiles[p.y+dy][p.x+dx],'#');
          }
          cells.add(n);
        }
        assert.ok(cells.size);
        for(const n of cells)occupied.add(n);
      }
    }
    assert.equal(names.size,entries.length+40);
    assert.equal(stories.size,names.size);
    for (const id of d.dungeons[SHIFTING_DUNGEON].maps) assert.equal(d.inspectionDetails[id],undefined);
  }
});

test('all 142 finds open on the specified floor or wall and still show the terrain underneath',()=>{
  const g=make();
  let count=0;
  for(const map of Object.keys(current.inspectionDetails)){
    const water=current.dungeons.region_1.systems.water;
    const zone=water.zones.find(z=>z.map===map);
    if(zone?.initiallyFlooded){
      const valve=water.controls.find(c=>c.id===zone.control);
      g.teleport(valve.map,valve.x,valve.y);
      assert.ok(g.dispatch({type:'dungeon.action',system:'water',action:'close',target:zone.control}));
    }
    const items=detailLayout(current,{location:{map},dungeons:g.state.dungeons});
    for(const item of items) {
      g.teleport(map,item.x,item.y,item.face??'east');
      const target=item.face?'edge:front':'cell:here';
      const info=nearbyDetails(g);
      assert.equal(info.targets[target]?.title,item.title,map);
      assert.equal(info.targets[target].read,false);
      open(g);
      pick(g,target);
      const text=commandDialog(g).text;
      assert.ok(text.includes(item.body),item.title);
      assert.match(text,item.face?/側の境界/:/通行できる/);
      back(g);back(g);
      count++;
    }
    assert.equal(nearbyDetails(g).read,items.length);
  }
  assert.equal(count,142);
});

test('manual only, same read record for here and ahead, no step, light, reward or RNG changes',()=>{
  const g=make(current,fire,3,1),s=g.state,note=nearbyDetails(g).targets['cell:ahead'];
  const trip=structuredClone(s.dungeons.incidents);
  assert.equal(note.title,'灯番の出勤簿');
  const before=g.save(),{steps,light,rng,gold}=s;
  assert.equal(commandTargets(g).some(t=>t.name.includes(note.title)),false);
  for(let i=0;i<3;i++){playerCommands(g);projectGame(g);commandTargets(g,'inspect');}
  assert.ok(g.save()===before);
  open(g);assert.match(commandDialog(g).text,/0\/5/);
  assert.ok(commandDialog(g).options[0].text.includes('✦'));
  back(g);
  assert.equal(nearbyDetails(g).read,0);
  open(g);pick(g,'cell:ahead');
  assert.match(commandDialog(g).text,/猫だけ、ひと月皆勤/);
  assert.deepEqual([s.steps,s.light,s.rng,s.gold],[steps,light,rng,gold]);
  assert.deepEqual(s.dungeons.incidents,trip);
  reload(g);
  assert.match(commandDialog(g).text,/猫だけ、ひと月皆勤/);
  back(g);assert.match(commandDialog(g).text,/1\/5/);back(g);
  g.teleport(fire,4,1,'east');
  assert.equal(nearbyDetails(g).targets['cell:here'].read,true);
  open(g);pick(g,'cell:here');
  assert.ok(commandDialog(g).text.includes(note.body));
  back(g);back(g);
  assert.equal(nearbyDetails(g).read,1);
  assert.deepEqual(g.state.dungeons.incidents,trip);
  g.state.eventCheckpoints.push({});
  assert.equal(nearbyDetails(g),null);
});

test('wrong facing gives only a direction, turning reveals the writing. Rereading follows the story across trips',()=>{
  const g=make(),items=detailLayout(g.data,g.state);
  const wall=items.find(i=>i.face);
  const other=Object.keys(faces).find(f=>f!==wall.face);
  g.teleport(fire,wall.x,wall.y,other);
  assert.ok(nearbyDetails(g).turn);
  open(g);
  assert.match(commandDialog(g).text,/を向いて壁/);
  assert.ok(!JSON.stringify(commandDialog(g)).includes(wall.title));
  back(g);
  while (g.state.location.facing!==wall.face) assert.ok(g.dispatch({type:'move',direction:'right'}));
  open(g);pick(g,'edge:front');assert.ok(commandDialog(g).text.includes(wall.body));
  reload(g);
  assert.deepEqual(detailLayout(g.data,g.state),items);
  back(g);back(g);
  assert.ok(g.returnTown());
  g.teleport(fire,1,1,'east');
  g.state.dungeons.incidents=newIncidents(412);
  const next=detailLayout(g.data,g.state);
  assert.deepEqual(next[0],items[0]);
  assert.notDeepEqual(next.slice(1),items.slice(1));
  const moved=next.find(i=>i.title===wall.title);
  g.teleport(fire,moved.x,moved.y,moved.face);
  assert.equal(nearbyDetails(g).targets['edge:front'].read,true);
  reload(g);
});

for (const layout of ['scene','classic'])test(layout+' manual button or R then one selection reads a detail',()=>{
  const dom=installDOM(),g=make(current,'kagaribi_oilstore',1,1),intents=[];
  let view;
  try{
    const dispatch=i=>{intents.push(i);const ok=g.dispatch(i);view.render(projectGame(g));return ok;};
    view=replaceView(null,layout,dom.root,dispatch,{status(){},menu(){},help(){},soundEnabled:()=>false,effectsMode:()=> 'off'});
    view.render(projectGame(g));
    const key=(key,code)=>handleGameKey({key,code,preventDefault(){}},{view,model:view.model,dispatch});
    const button=dom.root.querySelector('[data-focus="command:inspect"]');
    assert.ok(button.classList.contains('detail-ready'));
    assert.match(button.getAttribute('aria-label'),/未読の小ネタ/);
    button.click();
    const option=dom.root.querySelector('.choices .choice');
    assert.match(option.textContent,/✦ .*油の輪/);
    option.click();
    assert.ok(dom.root.textContent.includes('鼻水'));
    assert.deepEqual(intents.map(i=>i.type),['player.command','choose']);
    key('Escape','Escape');key('Escape','Escape');
    assert.ok(!g.state.waiting);
    assert.ok(!dom.root.querySelector('[data-focus="command:inspect"]').classList.contains('detail-ready'));
    g.teleport(fire,4,1,'east');
    view.render(projectGame(g));
    key('r','KeyR');key('Enter','Enter');
    assert.ok(dom.root.textContent.includes('猫だけ、ひと月皆勤'));
    assert.equal(intents.length,6);
  }finally{view?.destroy();dom.restore();}
});
