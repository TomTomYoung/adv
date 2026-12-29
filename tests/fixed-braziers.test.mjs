import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,drain} from './helpers.mjs';
import {projectGame} from '../src/application/projection.js';
import {artificial,placed,fixedLights} from '../src/core/fire-sites.js';
import {kit,siteFire,persistent,siteStats} from '../src/core/flame.js';
const field=(g,map,x,y)=>{g.teleport(map,x,y);drain(g);};
const act=(g,key)=>g.dispatch({type:'firecraft',key,lamp:1});
const off=g=>g.dispatch({type:'lamp',actor:'ada',lamp:1,method:'extinguish'});
for(const {n,name,map,x,y} of artificial)test('restore, fill, ignite and carry '+name,()=>{
  const g=newGame(),s=g.state,f=kit(s).flags,key='site:'+n+':';
  field(g,map,x,y);
  assert.equal(act(g,key+'restore'),false);
  switch(n){
    case 11:persistent(s,'kagaribi').fires.fixtures.crossroads_main={lit:true,effect:"ward",fuel:null};assert.ok(act(g,'part:spareDish'));break;
    case 12:field(g,'region_1_f1',2,1);assert.ok(g.dispatch({type:'dungeon.action',system:'water',action:'close',target:'upper_gate'}));field(g,'region_1_canal_a',9,1);assert.ok(act(g,'part:chain'));break;
    case 13:s.expedition.managed=true;s.expedition.camps.mine_hoist={supply:true,relay:false};assert.ok(act(g,'part:crank'));break;
    case 14:f.herb=true;g.give('medicinal_leaf',1);break;
    case 15:f.seventh=true;break;
    case 16:f.gateReturned=true;break;
    case 17:persistent(s,'region_6').market.paid.push('barter_1');field(g,map,1,4);assert.ok(act(g,'part:pass'));break;
    case 18:field(g,map,1,13);assert.ok(act(g,'part:plug'));break;
    case 19:persistent(s,'region_8').power.circuits=['circuit_1_1'];break;
    case 20:assert.ok(act(g,key+'lens'));persistent(s,'region_9').terrain.phase='west';break;
  }
  field(g,map,x,y);
  assert.ok(act(g,key+'restore'),s.notice);
  assert.ok(!act(g,key+'restore'));assert.ok(!act(g,key+'toggle'));
  g.give('oil_21',1);assert.ok(act(g,key+'fill:oil_21'));
  assert.ok(act(g,key+'toggle'),s.notice);
  const v=placed(s,n);assert.equal(siteFire(s,n),v);
  assert.ok(fixedLights(g.data,s).some(a=>a.id==='site_'+n));
  assert.ok(projectGame(g).lampPanel);
  g.give('oil_22',1);assert.ok(act(g,key+'fill:oil_22'));
  assert.equal(v.flame.oil,21);assert.equal(v.oil,22);
  assert.ok(off(g));assert.ok(act(g,'adopt:'+n),s.notice);
  assert.deepEqual(s.personalLights[0].flame,v.flame);assert.notEqual(s.personalLights[0].flame,v.flame);
  if(n===20){persistent(s,'region_9').terrain.phase='east';assert.equal(siteStats(s,'ada',{agi:100}).agi,115);}
  field(g,'region_1_f1',1,1);assert.ok(!act(g,key+'toggle'));
  const h=newGame();h.load(g.save());
  assert.equal(siteFire(h.state,n).flame.oil,21);assert.ok(placed(h.state,n).lit);
});
