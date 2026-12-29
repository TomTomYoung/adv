import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,drain} from './helpers.mjs';
import {projectGame} from '../src/application/projection.js';
import {natural,fixedLights,placed} from '../src/core/fire-sites.js';
import {siteFire,running,persistent,oilPool,lightShape} from '../src/core/flame.js';
import {recordVictory} from '../src/core/oil-sources.js';
import {missStar,hitBonus,fireGuard,adjustParts,breathe} from '../src/core/fire-battle.js';
import {stepDungeon} from '../src/core/dungeons.js';
import {vectorCurse} from '../src/core/systems/vector-curse.js';
const action=(g,system,action,target,species)=>g.dispatch({type:'dungeon.action',system,action,target,species});
const act=(g,key)=>g.dispatch({type:'firecraft',key,lamp:1});
const field=(g,map,x,y,facing='east')=>{g.teleport(map,x,y,facing);drain(g);};
function plant(g,target,species,harvest){
  const garden=g.data.dungeons.region_3.systems.garden,spec=garden.species[species];
  const q=garden.plots.find(q=>q.id===target);field(g,q.map,q.x,q.y);
  for(const [k,n] of Object.entries(spec.materials))g.give(k,n);
  assert.ok(action(g,'garden','plant',target,species));
  for(let i=0;i<spec.growth;i++)assert.ok(action(g,'garden','wait'));
  if(harvest)assert.ok(action(g,'garden','harvest',target));
}
function prepare(g,{n,map,x,y}){
  const s=g.state;
  g.random=()=>.99999;
  if(n===22){field(g,'region_1_f1',2,1);assert.ok(action(g,'water','close','upper_gate'));}
  field(g,map,x,y);
  switch(n){
    case 21:(s.flags.kagaribi??={}).kilnGate=true;break;
    case 23:s.gear.items.gear_1.salt=3;s.gear.items.gear_2.salt=1;break;
    case 24:plant(g,'nectar_bed','red_nectar',false);field(g,map,x,y);break;
    case 25:plant(g,'herb_bed','cool_spore',true);field(g,map,x,y);break;
    case 26:field(g,'region_4_f1',17,4);assert.ok(action(g,'mirrors','warp','mirror_1_2'));field(g,map,x,y);break;
    case 27:running(s).air.air=10;break;
    case 28:persistent(s,'region_9').terrain.phase='west';break;
    case 29:field(g,map,9,3,'west');assert.ok(g.dispatch({type:'move',direction:'forward'}));assert.equal(s.location.x,8);break;
  }
}
for(const a of natural)test('take a flame at '+a.name+' and use its effect',()=>{
  const {n}=a,g=newGame(),s=g.state,l=s.personalLights[0],take='wild:'+n;
  assert.ok(!act(g,take));prepare(g,a);
  assert.ok(!act(g,take),'a burning lamp cannot be overwritten');
  assert.ok(g.dispatch({type:'lamp',actor:'ada',lamp:1,method:'extinguish'}));
  const fuel=l.fuel;l.oil=21;
  const row=projectGame(g).lampPanel.workshop.find(r=>r.key==='take:'+n+':1');
  assert.ok(row);assert.equal(row.reason,'');
  assert.ok(fixedLights(g.data,s).some(v=>v.id==='site_'+n));
  assert.ok(n%2?act(g,take):g.dispatch(row.intent),s.notice);
  assert.equal(l.fuel,fuel);assert.equal(l.oil,21);assert.equal(l.flame.oil,0);
  assert.equal(siteFire(s,n),l);assert.equal(placed(s,n),undefined);
  const h=newGame();h.load(g.save());assert.ok(siteFire(h.state,n));
  const hero=s.actors.ada,enemy={id:'candle_bee',instance:'e1',hp:30};
  const battle={round:1,buffs:[],log:[],enemies:[enemy]},parts=[{element:'fire',damage:100}];
  switch(n){
    case 21:s.battle=battle;adjustParts(s,hero,enemy,parts,'magic');assert.equal(parts[0].damage,120);break;
    case 22:field(g,'region_1_landing',9,1);assert.ok(projectGame(g).dungeon.fireSight.notes.some(t=>t.includes('給排水盤')));break;
    case 23:
      assert.equal(s.gear.items.gear_1.salt,2);recordVictory(g,battle,'escape');assert.equal(s.gear.items.gear_1.salt,2);
      recordVictory(g,battle,'win');assert.equal(s.gear.items.gear_1.salt,1);
      assert.ok(g.dispatch({type:'lamp',actor:'ada',lamp:1,method:'extinguish'}));assert.ok(!act(g,take));break;
    case 24:{
      const enc=Object.keys(g.data.encounters).find(id=>g.data.encounters[id].enemies.includes('candle_bee'));
      assert.equal(oilPool(g.data,s,[{encounter:enc,weight:2}])[0].weight,4);
      s.battle=battle;assert.equal(hitBonus(s,hero,enemy),.3);battle.round++;assert.equal(hitBonus(s,hero,enemy),0);break;
    }
    case 25:
      hero.statuses.push('poison');hero.statusLevels={poison:2};
      assert.equal(lightShape(g.data,s,l,4).radius,3);
      recordVictory(g,battle,'win');assert.ok(hero.statuses.includes('poison'));assert.ok(!hero.statusLevels);
      recordVictory(g,battle,'win');assert.ok(!hero.statuses.includes('poison'));break;
    case 26:
      assert.ok(act(g,'saveEmber'));s.battle=battle;
      assert.equal(fireGuard(g,enemy,hero,g.data.skills.attack,'attack'),'blocked');
      s.battle=null;assert.ok(g.dispatch({type:'lamp',actor:'ada',lamp:1,method:'extinguish'}));assert.ok(act(g,'moveEmber'));
      s.battle=battle;assert.equal(fireGuard(g,enemy,hero,g.data.skills.attack,'attack'),undefined);break;
    case 27:
      for(let i=0;i<4;i++)stepDungeon(g,{from:s.location,to:s.location});
      assert.equal(running(s).air.air,7);break;
    case 28:
      s.battle=battle;
      for(let i=0;i<4;i++)missStar(s,hero,enemy,'attack');
      assert.equal(battle.tailStars,3);
      adjustParts(s,hero,enemy,parts,'attack');assert.equal(parts[0].damage,175);
      adjustParts(s,hero,enemy,parts,'attack');assert.equal(parts[0].damage,175);break;
    case 29:{
      const ctx={state:s,spec:g.data.dungeons.region_10.systems.return_flow,run:running(s).return_flow};
      const stat=ctx.spec.stats[0];assert.equal(ctx.run.stacks,1);
      assert.equal(vectorCurse.actorStats(ctx,'ada',{[stat]:100})[stat],100);l.lit=false;
      assert.ok(vectorCurse.actorStats(ctx,'ada',{[stat]:100})[stat]<100);assert.equal(ctx.run.stacks,1);break;
    }
    case 30:{
      const max=g.stats('ada').hp;hero.hp=1;s.battle=battle;breathe(g);assert.equal(hero.hp,1);
      battle.round=2;breathe(g);assert.equal(hero.hp,1+Math.floor(max*.05));break;
    }
  }
});
test('a restored nursery hearth burning bee oil doubles growth on movement only',()=>{
  const g=newGame(),s=g.state;
  plant(g,'nursery_bed','cool_spore',true);
  field(g,'region_3_f4',3,2);g.give('oil_35',1);
  assert.ok(act(g,'site:14:restore'),s.notice);
  assert.ok(act(g,'site:14:fill:oil_35'));assert.ok(act(g,'site:14:toggle'));
  field(g,'region_3_f4',3,3);g.give('garden_soil',1);g.give('nectar_seed',1);
  assert.ok(action(g,'garden','plant','nursery_bed','red_nectar'));
  const crop=persistent(s,'region_3').garden.plants.nursery_bed;
  assert.ok(action(g,'garden','wait'));assert.equal(crop.age,1);
  stepDungeon(g,{from:{...s.location,y:2},to:s.location});assert.equal(crop.age,3);
});
