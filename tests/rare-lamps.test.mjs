import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,drain} from './helpers.mjs';
import {projectGame} from '../src/application/projection.js';
import {lamps,lampCost} from '../src/core/rare-lamps.js';
import {kit,hasLamp,encounterModifier,persistent} from '../src/core/flame.js';
const take=(g,n)=>g.dispatch({type:'firecraft',key:'lamp:'+n});
const field=(g,map,x=1,y=1)=>{g.teleport(map,x,y);drain(g);};
function acquire(g,n){
  assert.ok(take(g,n),n+' '+g.state.notice);
  assert.equal(take(g,n),false,'duplicate '+n);
  const item=lamps[n-1].id,l=g.state.personalLights.find(v=>v.item===item);
  assert.equal(l.owner,'shared');
  assert.ok(g.dispatch({type:'inventory.transfer',from:'shared',to:'ada',item,lamp:l.id}));
  return l;
}
test('ten separate rare lamps, with location, progress and material checks',()=>{
  for(const {n} of lamps){
    const g=newGame(),s=g.state,{flags:f,trip:t}=kit(s);
    assert.ok(!take(g,n));
    switch(n){
      case 1:f.walkHome=true;s.townLocation='hikarigaeri_guild';break;
      case 2:field(g,'region_1_landing',9,1);assert.ok(take(g,n));g.returnTown();s.townLocation='hikarigaeri_shop';break;
      case 3:field(g,'region_2_f8',5,3);assert.ok(take(g,n));field(g,'region_2_f7');break;
      case 4:field(g,'region_3_f4');f.moss=true;g.give('soft_fiber',2);break;
      case 5:field(g,'region_4_f1',17,4);assert.ok(g.dispatch({type:'dungeon.action',system:'mirrors',action:'warp',target:'mirror_1_2'}));break;
      case 6:field(g,'region_5_f1',1,5);f.holyReturned=true;break;
      case 7:field(g,'region_6_f1',3,3);assert.ok(take(g,n));field(g,'region_6_f1',2,5);break;
      case 8:field(g,'region_7_f1',1,3);persistent(s,'region_7').air.raised=['float_1_0','float_1_1'];assert.ok(take(g,n));g.returnTown();s.townLocation='hikarigaeri_guild';g.give('oil_28',1);break;
      case 9:field(g,'region_8_f1');f.pin=true;assert.ok(take(g,n));g.returnTown();s.townLocation='hikarigaeri_guild';g.give('machine_part',1);break;
      case 10:field(g,'region_9_f1',1,2);f.stars1=f.stars2=true;break;
    }
    drain(g);const l=acquire(g,n);
    field(g,'kagaribi_f1');
    assert.ok(g.dispatch({type:'lamp',actor:'ada',lamp:l.id,method:'flint'}));
    assert.ok(hasLamp(s,n));assert.ok(projectGame(g).lampPanel.rows.find(a=>a.id===l.id).description.includes(lamps[n-1].effect));
    const h=newGame();h.load(g.save());assert.ok(hasLamp(h.state,n));
  }
});
test('one-sided lantern lights only forward and reduces encounters only on new ground',()=>{
  const g=newGame(),s=g.state;field(g,'region_1_f1');
  s.personalLights[0].flame={origin:'relic_lamp_2',oil:0};s.location.facing='east';
  assert.equal(encounterModifier(s),.5);
  const {levels}=projectGame(g).dungeon.lighting;assert.ok(levels[1][2]>0);assert.equal(levels[2][1],0);
  kit(s).trip.revisited=true;assert.equal(encounterModifier(s),1);
});
test('book discount is only spent on commit and on the matching borrowed skill',()=>{
  const g=newGame(),s=g.state;field(g,'region_5_f1');s.personalLights[0].flame={origin:'relic_lamp_6',oil:0};
  s.dungeons.active.systems.library.loans.ada={book:'book_1_1'};s.battle={};
  const cost=(id,commit)=>lampCost(s,s.actors.ada,id,{mp:5},commit).mp;
  assert.equal(cost('heal',true),5);assert.equal(cost('holy_light',false),3);assert.equal(cost('holy_light',true),3);assert.equal(cost('holy_light',false),5);
});
