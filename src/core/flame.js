import {oil} from './oil-catalog.js';

export const kit=s=>s.firecraft??={flags:{},trip:{}};
export const progress=s=>s.firecraft?.flags??{};
export const trip=s=>s.firecraft?.trip??{};
export const at=(s,map,x,y)=>s.location?.map===map&&(x===undefined||s.location.x===x&&s.location.y===y);
export const persistent=(s,id)=>s.dungeons?.persistent?.[id]?.systems??{};
export const running=s=>s.dungeons?.active?.systems??{};
export const spec=(d,s)=>d.dungeons?.[s.dungeons?.active?.id]?.systems??{};
export const cellKey=p=>[p.map,p.x,p.y,p.z??0].join('/');
export const current=s=>s.location?cellKey(s.location):'';
export const delta={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]};
export const same=(a,b)=>a&&b&&a.map===b.map&&a.x===b.x&&a.y===b.y;
export function airPockets(d,s){
  const a=spec(d,s).air,raised=persistent(s,'region_7').air?.raised??[];
  return a?[...a.pockets,...a.devices.filter(f=>raised.includes(f.id)).flatMap(f=>f.pockets)]:[];
}
export function underwater(d,s,p=s.location){
  return !!spec(d,s).air?.water.some(w=>same(w,p))&&!airPockets(d,s).some(w=>same(w,p));
}
// A transferred flame has its own history. Fuel and the next oil belong to the vessel.
export function lightFire(vessel,origin,extras={}){
  vessel.flame={oil:vessel.oil??0,origin,...extras};
}
export function copyFire(source){
  return structuredClone(source.flame??{oil:0,origin:'ember'});
}
export function currentFires(s){
  const list=(s.personalLights??[]).filter(l=>l.lit&&l.fuel>0&&s.members.includes(l.owner));
  if(!s.battle?.fieldDoused&&s.location){
    const p=s.location;
    for(const v of Object.values(s.firecraft?.sites??{}))if(v.lit&&v.map===p.map&&v.reach?.includes(p.x+','+p.y))list.push(v);
    const fires=persistent(s,'kagaribi').fires?.fixtures;
    if(fires&&s.dungeons?.active?.id==='kagaribi')for(const f of Object.values(fires)){
      if(f.lit&&f.flame&&same(f.flame.site,s.location))list.push(f);
    }
  }
  return list;
}
export const sourceOf=(s,n)=>currentFires(s).find(v=>v.flame?.oil===n);
export const hasOil=(s,n)=>!!sourceOf(s,n);
export const oilsNow=s=>new Set(currentFires(s).map(f=>f.flame?.oil).filter(Boolean));
export const oilTitle=v=>oil(v.oil)?.name??'普通の油';
export const flameTitle=v=>oil(v.flame?.oil)?.name;
export function consumeFuel(v,p,seen,capacity){
  const f=v.flame,n=f?.oil;
  if(!n||!p||v.fuel===null)return 1;
  const steps=f.steps=(f.steps??0)+1;
  if(n===3&&seen){f.retrace=(f.retrace??0)+1;return f.retrace%2;}
  if(n===12){f.straight=f.dir===p.facing?f.straight+1:1;f.dir=p.facing;return +(f.straight%3!==0);}
  if(n===20&&v.fuel<=capacity/2){f.slow=(f.slow??0)+1;return +(f.slow%3!==0);}
  if(n===23)return +(steps%4!==0);
  if(n===30)return 1+ +(steps%3===0);
  if(n===31&&v.fuel===1&&(f.last??0)<4){f.last=(f.last??0)+1;return 0;}
  if(n===41)return 1+ +(steps%2===0);
  if(n===42)return steps%2;
  if(n===49)return seen?2:0;
  return 1;
}
export function lightShape(d,s,v,radius,loc=s.location){
  const n=v.flame?.oil;
  const offset=({21:1,23:-1,30:2,41:3,42:-1})[n]??([17,28].includes(n)&&underwater(d,s,loc)?(n===17?-1:2):0);
  return {radius:Math.max(1,radius+offset-(v.flame?.origin==='site_25'?1:0)),intensity:8,...(v.flame?.origin==='relic_lamp_2'?{onlyFront:delta[loc.facing]??delta.north}:{}),...(n===4?{beam:delta[loc.facing]??delta.north}:{}),...(n===11?{centerBoost:2}:{})};
}
export const insect=id=>/oil_beetle|moth|candle_bee|nectar_bee|mantis|silverfish/.test(id);
export const animal=id=>/rat|soot_ball|torch_thief|beaver|drill_mole|moon_wolf/.test(id);
export function encounterModifier(s){
  const ids=oilsNow(s),down=s.members.some(id=>s.actors[id].hp<=0);
  return (hasLamp(s,2)&&!trip(s).revisited?.5:1)*(ids.has(7)?1.5:1)*(ids.has(43)?.5:1)*(ids.has(54)&&down?.25:1);
}
export function oilPool(d,s,pool,fallback){
  const ids=oilsNow(s);
  const nectar=siteFire(s,24);
  if(!nectar&&![2,6,14,17,19,45].some(n=>ids.has(n)))return pool;
  const down=s.members.some(id=>s.actors[id].hp<=0);
  return (pool?.length?pool:[{encounter:fallback,weight:1}]).map(row=>{
    const enemies=d.encounters[row.encounter]?.enemies??[];
    let weight=row.weight;
    if(ids.has(2)&&enemies.some(id=>d.enemies[id]?.name.includes('煤ネズミ')))weight*=3;
    if(enemies.some(insect))weight*=(nectar?2:1)*(ids.has(45)?0:ids.has(6)?.25:1);
    if(enemies.some(animal))weight*=(ids.has(14)?2:1)*(ids.has(19)?down?2:.5:1);
    if(ids.has(17)&&enemies.some(id=>/crocodile|anchor_squid/.test(id)))weight*=3;
    return {...row,weight};
  }).filter(row=>row.weight>0);
}
export function walkFire(s,from){
  const run=kit(s).trip,point=current(s);
  run.revisited=!!run.visits?.[point];
  (run.visits??={})[point]=true;
  delete run.shadow;
  run.footprint=at(s,'region_10_f1',8,3)&&from.map===s.location.map&&from.x===9&&from.y===3;
  if(hasLamp(s,1)){
    const knots=run.knots??={};
    knots[point]??={...s.location,from:{...from}};
  }
  for(const v of currentFires(s)){
    const f=v.flame;if(!f)continue;
    if(f.oil===32){
      const trail=f.trail??=[];
      const i=trail.findIndex(t=>same(t,s.location));
      if(i>=0)trail.splice(i,1);
      else{if(!trail.some(t=>same(t,from)))trail.push({...from});if(trail.length>12)trail.shift();}
    }
    if(f.mirror&&++f.mirror.steps>8)delete f.mirror;
  }
}
export function onArrival(s,from){
  const run=kit(s).trip,p=s.location;
  (run.visits??={})[current(s)]=true;
  delete run.footprint;
  if(!from||from.map!==p.map)run.entry={...p};
  if(from?.map==='region_3_f8'&&p.map==='region_3_f6'&&from.x===3&&from.y===3)kit(s).flags.vine=true;
}
export function validFireState(s){
  const valid=v=>!v||((v.oil===undefined||!!oil(v.oil))&&(!v.flame||Number.isInteger(v.flame.oil)&&v.flame.oil>=0&&v.flame.oil<=60&&typeof v.flame.origin==='string'&&(!v.flame.trail||Array.isArray(v.flame.trail)&&v.flame.trail.length<=12)));
  const k=s.firecraft;
  return (!k||!!k.flags&&!!k.trip&&[k.flags,k.trip].every(x=>typeof x==='object'&&!Array.isArray(x)))&&(s.personalLights??[]).every(valid);
}
export const hasLamp=(s,n)=>currentFires(s).some(v=>v.flame?.origin==='relic_lamp_'+n);
export function mirrorForecast(d,s,map,pool){
  if(!pool?.length)return map.encounter;
  const count=trip(s).nextFight?.[map.id]??0;
  // Stable across redraw, save/restore and an empty round trip through the mirror.
  let r=(((count+7)*2654435761)>>>0)/4294967296*pool.reduce((t,v)=>t+v.weight,0);
  for(const row of pool){r-=row.weight;if(r<0)return row.encounter;}
  return pool.at(-1).encounter;
}

export function saltiest(s){
  return s.members.flatMap(id=>Object.values(s.gear.equipped[id]??{}))
    .map(id=>s.gear.items[id]).filter(v=>v?.salt>0).sort((a,b)=>b.salt-a.salt)[0];
}
export const siteFire=(s,n)=>currentFires(s).find(l=>l.flame?.origin==='site_'+n);
export function siteStats(s,id,stats){
  if(!s.members.includes(id)||!s.location)return stats;
  const origins=new Map(currentFires(s).map(v=>[v.flame?.origin,v.flame]));
  const has=n=>origins.has('site_'+n);
  function boost(key,factor){stats[key]=Math.floor(stats[key]*factor+1e-8);}
  if(has(11)&&id===s.members[0])boost('vit',1.2);
  if(has(12))boost('str',s.actors[id].statuses.includes('wet')?1.2:1.1);
  if(has(13)){
    const salt=s.gear.items[s.gear.equipped[id]?.weapon]?.salt??0;
    boost('str',1+Math.min(3,salt)*.05);
  }
  if(has(16))boost('int',running(s).library?.loans[id]?1.25:1.1);
  if(has(17)&&s.battle?.round===1){
    const k=running(s).market?.escort>0?1.2:1.1;
    boost('str',k);boost('vit',k);
  }
  if(origins.get('site_20')?.phase==='west')boost('agi',1.15);
  return stats;
}
export function itemHealing(s,target,max){
  return siteFire(s,14)?target.hp*2<=max?1.5:1.25:1;
}
