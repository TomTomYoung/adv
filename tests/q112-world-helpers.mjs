import {setTestFuel} from './helpers.mjs';
import assert from 'node:assert/strict';
import {beforeWorldRoute,data,catalog,migrated} from './abyss-world-helpers.mjs';
import {arrive,depart} from './world-route-helpers.mjs';
import {drain,fight} from './helpers.mjs';
export {arrive,data,catalog,migrated};
const q='q112';
export const {previous,ready}=await beforeWorldRoute(q,{level:2});
const paths=[];
function add(path,old,outcome,escape=false){
  paths.push({path:('descend '+path).split(' '),old:old.split(' '),outcome,escape});
}
const relay='signal agree shelter out return lift count',supply='find lamp oil fetch splint ready loaded haul unload';
add('lighten count','lighten','lighten');
add('signal lighten count','signal lighten','lighten');
add('signal delegate receive','signal delegate','delegate');
add(relay,'signal relay','relay');
add('fight search '+supply,'supply oil','supply');
add('fight reconsider cache '+supply,'supply oil','supply');
add('fight search find lamp back cache '+supply,'supply oil','supply');
add('fight search find lamp back '+relay,'supply back signal relay','relay');
add('fight search find lamp back lighten count','supply back lighten','lighten');
add('fight signal delegate receive','supply signal delegate','delegate',true);
export const routes={q112:paths};

export function settleBattle(g,quest,route){
  if(!route.escape)return fight(g);
  const before=g.state.records.escapes;
  for(let i=0;i<100&&g.state.battle;i++){
    drain(g);if(g.state.battle)assert.ok(g.dispatch({type:'battle',action:'escape'}));
  }
  drain(g);assert.equal(g.state.records.escapes,before+1);
}
export function step(g,id,route={}){
  depart(g,id);
  if(g.state.battle)settleBattle(g,q,route);
  if(g.state.journey)arrive(g,q);
}
export function expectedValues(_,r){
  const did=id=>r.path.includes(id),relay=r.outcome==='relay';
  return {cleared:did('fight')&&!r.escape,cache:did('find'),lit:did('oil'),signal:did('signal'),relay,
    called:relay,roundTrips:relay?1:0,returnedDate:true,handed:r.outcome==='delegate',
    patientHP:did('fight')&&!r.escape&&!did('splint')?1:2,gearAt:r.outcome==='supply'?'surface':'cut',
    lanternAt:'rio',rioAt:'surface',patientAt:'surface',walkerAt:'surface',runnerAt:'surface',teamAt:'surface'};
}
export function states(){
  const current=new Map(),legacy=new Map();
  for(const r of paths)for(const old of [false,true]){
    const g=ready(q,{old});delete g.random;
    for(const id of old?r.old:r.path){
      const s=old?g.state.flags.quest[q]:g.state.stories[q],collection=old?legacy:current;
      const key=JSON.stringify(s);
      if(!collection.has(key))collection.set(key,{scene:old?s.node:s.scene,save:g.save()});
      step(g,id,r);
    }
    assert.equal(g.state.quests[q].outcome,r.outcome);
  }
  // Include the disabled fuel action and the alternative when the party lamp is dark.
  for(const old of [false,true]){
    const g=ready(q,{old});delete g.random;
    g.state.inventory.torch=0;
    for(const id of old?['supply']:['descend','fight','search','find','lamp'])step(g,id);
    (old?legacy:current).set('dry',{scene:old?'supply':'unlit',save:g.save()});
  }
  const g=ready(q);setTestFuel(g,5);step(g,'descend');assert.ok(g.state.light<2);
  current.set('dim',{scene:'injured',save:g.save()});
  return {current:[...current.values()],legacy:[...legacy.values()]};
}
