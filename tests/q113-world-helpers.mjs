import assert from 'node:assert/strict';
import {beforeWorldRoute,catalog,data,migrated} from './abyss-world-helpers.mjs';
import {arrive,choose} from './world-route-helpers.mjs';
export {arrive,catalog,data,migrated};
export const {previous,ready}=await beforeWorldRoute('q113',{level:2});

const paths=[];
function add(old,path,outcome){
  paths.push({old:old.split(' '),path:('look '+path).split(' '),outcome});
}
const scout='scout report back climb';
const letter='post receive permission read back climb';
add('wait','wait entrust','valley');
add('wait','wait back scout back post back wait entrust','valley');
for(const [old,start,forecast] of [['weather',scout,''],['letter pass',letter,'report ']]){
  add(old+' valley',start+' valley entrust','valley');
  add(old+' owner agree',start+' '+forecast+'owner offer book note','garden');
  add(old+' owner valley',start+' '+forecast+'owner offer valley entrust','valley');
  add(old+' valley',start+' '+forecast+'owner valley entrust','valley');
}
add('letter pass daughter',letter+' report daughter plant','daughter');
add('letter pass daughter','post receive back post permission back post read back '+scout+' daughter plant','daughter');
add('letter pass daughter',scout+' back '+letter+' daughter plant','daughter');
add('weather valley',scout+' back wait entrust','valley');
add('weather owner agree',scout+' owner offer back climb owner book note','garden');
add('weather owner valley',scout+' owner back wait entrust','valley');
add('letter pass valley',letter+' report owner offer valley back wait entrust','valley');
export const routes={q113:paths};

export function expectedValues(_,r){
  const did=id=>r.path.includes(id),place={valley:'bed',daughter:'home',garden:'freight'}[r.outcome];
  return {roots:true,permission:did('permission'),secondLetter:did('read'),weather:did('report'),
    ownerConsent:did('offer'),booked:r.outcome==='garden',destination:r.outcome==='garden'?'old_garden':r.outcome,
    stages:r.outcome==='daughter'?2:Number(r.path.lastIndexOf('climb')>r.path.lastIndexOf('back')),
    odoAt:place,partyAt:place,boxAt:r.outcome==='garden'?'owner':'odo',
    saplingAt:r.outcome==='garden'?'box':place,letterAt:did('receive')?'odo':'postmaster'};
}
export function states(){
  const current=new Map(),legacy=new Map(),q='q113';
  for(const r of paths)for(const old of [false,true]){
    const g=ready(q,{old});
    for(const id of old?r.old:r.path){
      const s=old?g.state.flags.quest[q]:g.state.stories[q],collection=old?legacy:current;
      // Repeating an already available journey can add history without changing the screen.
      const key=JSON.stringify(old?s:[s.scene,s.values]);
      if(!collection.has(key))collection.set(key,{scene:old?s.node:s.scene,save:g.save()});
      choose(g,q,id);
    }
    assert.equal(g.state.quests[q].outcome,r.outcome);
  }
  return {current:[...current.values()],legacy:[...legacy.values()]};
}
