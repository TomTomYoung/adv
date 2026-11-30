import assert from 'node:assert/strict';
import {beforeWorldRoute,catalog,data,migrated} from './abyss-world-helpers.mjs';
import {arrive,choose} from './world-route-helpers.mjs';
export {arrive,catalog,data,migrated};
export const {previous,ready}=await beforeWorldRoute('q114',{level:2});

const paths=[];
function add(old,path,outcome){
  paths.push({old:old.split(' '),path:path.split(' '),outcome});
}
const weight='weight measure back',boundary='boundary show back';
add('pay','pay board land finish_pay','pay');
add('pay','weight back boundary back pay board dance land finish_pay','pay');
add('weight pay',weight+' pay board dance land finish_pay','pay');
add('boundary pay',boundary+' dismiss ask back pay board land finish_pay','pay');
for(const [prior,tests] of [['weight boundary',weight+' '+boundary],['boundary weight',boundary+' '+weight]]){
  add(prior+' exception',tests+' exception board land finish_exception','exception');
  add(prior+' exception',tests+' weight back boundary back exception board dance land finish_exception','exception');
}
add('dismiss agree','dismiss ask single quiet land finish_dismiss','dismiss');
add('weight boundary dismiss agree',weight+' dismiss ask back '+boundary+' dismiss single quiet land finish_dismiss','dismiss');
add('dismiss walk','walk finish','walk');
add('dismiss walk','dismiss back walk finish','walk');
add('boundary dismiss walk',boundary+' dismiss ask back walk finish','walk');
add('weight boundary dismiss walk',weight+' '+boundary+' walk finish','walk');
export const routes={q114:paths};
export const fares={pay:40,exception:20,dismiss:10,walk:0};
export function expectedValues(_,r){
  const did=id=>r.path.includes(id),other=r.outcome==='walk';
  return {weightTest:did('measure'),boundaryTest:did('show'),consent:did('ask'),recorded:r.outcome==='exception',
    crossing:{pay:'double',exception:'exception',dismiss:'dismissed',walk:'unset'}[r.outcome],echoHidden:false,
    duet:did('dance'),partyAt:other?'lower':'far',nelaAt:other?'lower':'far',ferrymanAt:other?'pier':'far'};
}
export function states(){
  const current=new Map(),legacy=new Map(),q='q114';
  for(const r of paths)for(const old of [false,true]){
    const g=ready(q,{old}),collection=old?legacy:current;
    for(const id of old?r.old:r.path){
      const s=old?g.state.flags.quest[q]:g.state.stories[q],scene=old?s.node:s.scene,key=JSON.stringify(old?s:[scene,s.values]);
      if(!collection.has(key))collection.set(key,{scene,save:g.save()});
      choose(g,q,id);
    }
    assert.equal(g.state.quests[q].outcome,r.outcome);
  }
  for(const [path,action] of [['','pay'],[weight+' '+boundary,'exception'],['dismiss ask','single']]){
    const g=ready(q);
    for(const id of path.split(' ').filter(Boolean))choose(g,q,id);
    g.state.gold=0;
    current.set('shortage_'+action,{scene:g.state.stories[q].scene,save:g.save(),availableChoice:action+'_supplies'});
  }
  return {current:[...current.values()],legacy:[...legacy.values()]};
}
