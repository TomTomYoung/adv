import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {loadContent} from '../src/core/loader.js';
import {createQuestTrial} from '../src/application/quest-playtest.js';
import {projectGame} from '../src/application/projection.js';
import {data,catalog,migrated} from './abyss-world-helpers.mjs';
import {arrive,choose} from './world-route-helpers.mjs';
import {drain,fight} from './helpers.mjs';
import {fieldIds} from '../tools/build-field-routes.mjs';
export {data,catalog,migrated,arrive,fieldIds};
export const previous=await loadContent(async file=>{
  const v=JSON.parse(await fs.readFile(new URL('../'+file,import.meta.url),'utf8'));
  if(file==='data/scenario-editions.json')for(const id of fieldIds)delete v.editions.e2.questOverrides[id];
  return v;
},{edition:'e2'});
export function ready(quest,{old=false,start='site',party='balanced',level=catalog.quests.e2[quest].level.standard}={}){
  const g=createQuestTrial(old?previous:data,catalog,{quest,party,level,start,seed:1907,battleMode:'classic'}).engine;
  drain(g);return g;
}
const byQuest={};
function add(id,outcome,old,path,options={}){(byQuest[id]??=[]).push({outcome,old:old.split(' '),path:path?.split(' '),...options});}
for(const p of ['market','alley']){
  add('q115','secret','send',p+' send board');add('q115','secret','listen port',p+' listen port board');
  add('q115','secret','listen port',p+' listen schedule port board');
  add('q115','farewell','listen farewell sail',p+' listen schedule return sail wave');
  add('q115','stay','listen farewell stay',p+' listen schedule return stay');
}
for(const [legacy,current] of [['season','season walk'],['try','try follow']])for(const outcome of ['fixed','moving','return'])
  add('q116',outcome,legacy+' report '+outcome,current+' agree report '+outcome);
for(const approach of ['grave','son grave'])for(const end of ['bury','oath'])add('q117',end,approach+' '+end,'escort '+approach+' '+end);
add('q117','return','son grave return','escort son grave return accept');
add('q118','rescue','signals line river rescue','signals line tie river trace rescue');
add('q118','rescue','river ready line signals river rescue','river trace ready line tie back signals river trace rescue');
for(const end of ['help','notes'])add('q118',end,'river '+end,'river trace '+end);
for(const start of ['warn','ask warn']){
  add('q119','guard',start+' fight','follow '+start+' fight');
  add('q119','parley',start+' parley agree','follow '+start+' parley agree');
  for(const end of ['detour','parley detour'])add('q119','detour',start+' '+end,'follow '+start+' '+end+' pass');
}
for(const [end,decision] of [['guard','fight'],['parley','parley agree'],['detour','detour']]){
  const old='warn fight '+decision;
  add('q119',end,old,'follow '+old+(end==='detour'?' pass':''),{escapeFirst:true});
}
for(const [legs,end] of [['fast fast fast','enter'],['slow fast fast','enter'],['slow slow fast','outside'],['slow slow slow','outside'],['cart cart cart','enter'],['slow cart slow','outside']]){
  add('q120',end,'start '+legs+' '+end,'photo start flag '+legs.replaceAll('cart','ask cart ride')+' '+end);
}
add('q120','enter','start cart cart cart enter','start '+Array(3).fill('ask back ask cart ride').join(' ')+' enter');
add('q120','outside','start slow cart slow outside','start ask back slow ask back ask cart ride ask back slow outside');
const decisions={
  121:{retire:'fence retire',together:'talk hunt together',alone:'talk alone alone'},
  122:{cancel:'nest cancel',guide:'route lure nest guide',kill:'nest battle'},
  123:{partial:'start help',all:'start escort escort escort close'},
  124:{unknown:'report unknown',fraud:'report fraud',twins:['left right report twins','owner record twins']},
  125:{guard:'guard',guide:'slope passage guide',hunt:'lead hunt'},
  126:{show:'show',track:'wood provide start wait',hunt:'hunt'},
  127:{seal:'terms seal',release:'terms release',break:'fight break'},
  129:{retreat:'plan retreat',captain:'treat captain',deputy:'plan deputy'},
  130:{holes:'holes',seal:'king seal',study:'king study'},
  151:{stop:'stop',injured:'stage expose',decoy:'servant prepare decoy'},
  152:{sealed:['deliver','ask consent fight'],betray:'ask secret',revise:'ask revise',decoy:'ask consent leave'},
  153:{leave:'leave',advice:'role advice',guest:'role guest'},
  154:{cancel:'cancel',steal:'steal',capture:'keeper secure'},
  155:{internal:'judge internal',public:'rescue public',hidden:'judge hidden'},
  156:{only:'only',all:'terms evacuate',stay:'terms stay'},
  157:{fake:'fake',exchange:'ask',form:'form agree'},
  158:{now:'now',handoff:'handoff leave',remain:'remain'},
  159:{refund:'refund',joint:'joint right finish',solo:'solo'},
  160:{hold:'hold',deal:'listen safe deal',escape:'listen escape'},
  191:{leave:'leave',represent:'ask mandate represent',guard:'ask guard',force:'force'},
  192:{restore:'restore',renew:'shop bridge kitchen consult agree',step:'step'},
  193:{local:'local',clinic:'listen clinic',migrate:'listen migrate'},
  194:{move:'leave move',season:'survey season',buy:'leave survey buy'},
  195:{old:'fuel old',aid:'aid one one done',convert:'fuel convert'},
  196:{dual:'dual',add:'people add',common:'people fund common'},
  197:{other:'other',seal:'seal',forget:'verify agree'},
  198:{draft:'draft',many:'ridge water record many',safe:'well record safe',short:'ridge record short'},
  199:{small:'handoff small',store:'handoff store'}
};
// Expand the authored decision sequence into player inputs, including visits to
// work sites and returning with the result. Expected decisions and endings are
// specified above independently of the generated scripts.
function expand(q,original){
  const story=data.quests[q].story,steps=[];let scene='entry';
  const lookup=(key,id)=>story.actions[key+'_'+id];
  function take(id){const a=lookup(scene,id);assert.ok(a,q+'/'+scene+'/'+id);steps.push(id);scene=a.to;return a;}
  for(const id of original){
    take(id);
    if(scene?.endsWith('_site'))take('perform');
    if(scene?.endsWith('_done'))take('continue');
  }
  return steps;
}
for(const [number,endings] of Object.entries(decisions))for(const [ending,options] of Object.entries(endings))for(const path of [options].flat()){
  const q='q'+number;add(q,ending,path);byQuest[q].at(-1).path=expand(q,path.split(' '));
}
add('q127','release','terms release','terms seal back release');
add('q127','seal','terms seal','terms seal back seal perform');
add('q128','replica','test replica','test replica carry perform');
add('q128','heirloom','test ask use','test ask use perform');
add('q128','fight','fight','fight perform');
add('q128','replica','test replica','test replica back ask use back back carry_replica back carry_replica perform');
add('q128','heirloom','test ask use','test ask use back use perform');
add('q125','guard','guard','lead perform back guard perform',{escapeAt:'entry_lead_site'});
add('q125','guard','lead guard','lead perform hunt guard perform',{escapeAt:'after'});
add('q125','guide','slope passage guide','slope hunt perform back passage guide',{escapeAt:'village_hunt_site'});
add('q125','guard','slope passage stop','slope passage stop perform');
add('q125','guide','slope passage guide','slope passage stop back guide');
add('q126','track','wood provide start wait','hunt perform back wood provide continue start wait',{escapeAt:'entry_hunt_site'});
add('q126','hunt','hunt','hunt perform perform',{escapeAt:'entry_hunt_site'});
add('q156','stay','terms stay','terms evacuate back stay');
add('q158','remain','handoff remain','handoff remain back remain perform');
add('q158','now','now','remain back now perform');
add('q195','aid','aid one one done','aid one perform continue rethink aid one perform continue done');
add('q195','aid','aid one one done','aid one perform continue one perform continue rethink aid done');
add('q199','tower','handoff plan tower','handoff plan perform continue offer continue tower perform');
add('q200','pending','pending','pending');
add('q200','home','lighthouse home accept','lighthouse home accept perform');
for(const [first,other] of [['river','lighthouse'],['lighthouse','river']]){
  for(const proposal of ['visits','release']){
    for(const approach of [first,other+' '+first]){
      add('q200',proposal,approach+' '+proposal+' '+proposal,
        approach+' '+proposal+' visit_'+other+' reply '+proposal);
    }
  }
}
add('q200','visits','lighthouse home visit visits','lighthouse home visit visit_river reply visits');
export const routes=byQuest;
export function settleBattle(g,quest,route){
  const shouldEscape=route.escapeFirst||Boolean(route.escapeAt&&g.state.stories[quest]?.scene===route.escapeAt);
  if(!shouldEscape||g.state.records.escapes>0)return fight(g);
  for(let i=0;i<100&&g.state.battle;i++){
    drain(g);if(g.state.battle)assert.ok(g.dispatch({type:'battle',action:'escape'}));
  }
  drain(g);assert.equal(g.state.records.escapes,1,quest);assert.equal(g.state.waiting?.type,'choice',quest);
}
export function expectedValues(q,r){return Number(q.slice(1))>120?{resolution:r.outcome}:{};}
export function legacyCase(q){
  const r=routes[q].find(r=>{
    let node='entry';return r.old.every(id=>{
      const o=previous.quests[q].model.graph.find(n=>n.id===node)?.options.find(o=>o.id===id);
      node=o?.to;return o&&!o.combat;
    });
  });
  return [q,r.old.slice(0,-1),r.old.slice(-1),r.outcome];
}
export function screens(q){
  const current=new Map(),legacy=new Map(),journeys=new Set();
  for(const route of routes[q])for(const old of [false,true]){
    const g=ready(q,{old});
    for(const id of old?route.old:route.path){
      const s=g.state.stories[q],node=old?(g.state.flags.flow?.[q]?.node??g.state.flags.quest?.[q]?.node??'entry'):s.scene;
      const key=old?node:JSON.stringify([node,s.values,projectGame(g).dialog.options.filter(o=>o.enabled).map(o=>o.id)]);
      const bucket=old?legacy:current;
      if(!bucket.has(key))bucket.set(key,{scene:node,save:old?migrated(g).save():g.save(),id});
      if(!old&&data.quests[q].story.actions[node+'_'+id]?.journey)journeys.add(node+'_'+id);
      choose(g,q,id,engine=>settleBattle(engine,q,route));
    }
    assert.equal(g.state.quests[q].outcome,route.outcome,q+'/'+route.path.join('/'));
  }
  return {current:[...current.values()],legacy:[...legacy.values()],journeys};
}
