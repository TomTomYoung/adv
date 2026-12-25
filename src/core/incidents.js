// The playable game layers incidents over its fixed maps. Nothing is written
// to the shared map definitions, quest objects, VM or combat random stream.
import {random, isRecord} from './expression.js';
import {SHIFTING_DUNGEON} from './shifting-dungeon.js';
import {floorBattlePool} from './battle-modes.js';
import {dungeonEncounter} from './dungeons.js';
import {addGems,campSafe} from './expedition.js';
import {oilRoom} from './expedition-oil.js';

const themes = {
  kagaribi:'fire', region_1:'water', region_2:'mine', region_3:'garden',
  region_4:'mirror', region_5:'books', region_6:'market', region_7:'water',
  region_8:'machine', region_9:'night', region_10:'night', moving_village:'road',
  prayerless_valley:'night', oddland_roads:'road', salome_road:'road',
  pilgrim_sites:'rescue', pilgrim_sunken_inn:'water', royal_sites:'rescue',
  observatory_sites:'rescue', observatory_rescue:'water', water_cathedral:'water'
};
const specials = ['gold','gem','hp','mp','survey'];
const supplies = ['potion','antidote','ration','rope','torch','slime_berry','medicinal_leaf',
  'red_nectar','hard_thorn','machine_part','soft_fiber'];
const equipmentPoints = ['fixtures','controls','devices','plots','books','gates','offers','guards','portals','refuges','pockets'];
const indexAt = (map,x,y) => y*map.tiles[0].length+x;

export function buildIncidents(data, rows) {
  const ids = new Set(), titles = new Set();
  const validReward = k=>specials.includes(k)||supplies.includes(k)&&Object.hasOwn(data.items,k);
  function validBranch(b,reward) {
    const text = v=>typeof v==='string'&&v.trim().length>0;
    if (b===undefined) return true;
    if (!isRecord(b)) return false;
    if (b.kind==='ambush') return text(b.intro);
    if (!text(b.prompt)) return false;
    if (['choice','risk'].includes(b.kind))
      return [b.action,b.other,b.outcome].every(text)&&b.action!==b.other&&b.alt!==reward&&validReward(b.alt);
    return (b.kind==='job'||b.kind==='rescue'&&text(b.intro)&&text(b.outcome))&&
      ['sites','steps','wins'].includes(b.goal)&&Number.isInteger(b.target)&&b.target>=1&&b.target<=12;
  }
  const catalog = rows.map(([id,theme,title,text,reward,branch]) => {
    if (!/^ev\d{3}$/.test(id) || ids.has(id) || !title || titles.has(title) || !text ||
        !(theme==='any'||Object.values(themes).includes(theme)) ||
        !validReward(reward)||!validBranch(branch,reward)) {
      throw Error('突発イベントの定義が不正です '+id);
    }
    ids.add(id);
    titles.add(title);
    return {id,theme,title,text,reward,branch};
  });
  const blocked = {};
  function reserve(p) {
    const map = data.maps[p?.map];
    if (map && Number.isInteger(p.x) && Number.isInteger(p.y))
      (blocked[map.id] ??= new Set()).add(indexAt(map,p.x,p.y));
  }
  for (const q of Object.values(data.quests)) {
    Object.values(q.story?.worldPlaces??{}).forEach(reserve);
    for (const action of Object.values(q.story?.actions??{}))
      action.journey?.arrival?.points?.forEach(reserve);
    for (const e of q.events??[]) e.points?.forEach(reserve);
  }
  for (const loc of Object.values(data.locations)) reserve(loc.dungeonEntrance);
  data.expedition?.camps.forEach(reserve);
  for (const route of data.worldTravel?.routes??[]) {
    reserve(route.from);
    reserve(route.to);
  }
  const sites = {};
  for (const d of Object.values(data.dungeons)) {
    if (d.id===SHIFTING_DUNGEON) continue;
    for (const e of d.fieldEvents??[]) e.points?.forEach(reserve);
    for (const hazard of d.hazards??[]) hazard.points.forEach(reserve);
    for (const s of Object.values(d.systems)) {
      for (const link of s.links??[]) {reserve(link.a); reserve(link.b);}
      for (const key of equipmentPoints) if (Array.isArray(s[key])) s[key].forEach(reserve);
    }
    for (const id of d.maps) {
      const map = data.maps[id];
      if (map.voxels) continue;
      const floor = sites[id] = {};
      reserve({...map.entrance,map:id});
      for (const o of map.objects) reserve({...o,map:id});
      map.tiles.forEach((row,y)=>[...row].forEach((tile,x)=>{
        const n = indexAt(map,x,y);
        if (tile!=='.' || blocked[id]?.has(n)) return;
        const preset = data.cellTypes[map.cells.legend[map.cells.rows[y][x]]];
        const patch = map.cells.overrides?.[x+','+y];
        if ((patch?.events??preset.events).length) return;
        const degree = [row[x-1],row[x+1],map.tiles[y-1]?.[x],map.tiles[y+1]?.[x]].filter(v=>v==='.').length;
        const deep = d.id==='kagaribi' && map.floor>=3 &&
          (x>=row.length/2 || y>=map.tiles.length/2);
        floor[n] = {x,y,rich:degree===1 || deep && patch?.parameters?.safe===true, deep};
      }));
    }
  }
  return {catalog,sites};
}

export function newIncidents(seed = globalThis.crypto.getRandomValues(new Uint32Array(1))[0] || 1) {
  return {layout:2,seed,rng:seed, tried:{}, used:[], misses:0, hits:0};
}

// Derive positions from the saved trip seed and coordinates, independently
// of visit order. A separate advancing draw decides whether each one fires.
const layouts = new WeakMap();
export function incidentLayout(data, trip, map) {
  const sites = data.incidents?.sites[map.id];
  if (!sites || !trip) return {};
  const cached = layouts.get(sites);
  if (cached?.seed===trip.seed && cached.layout===trip.layout) return cached.cells;
  // Old expeditions keep all positions, including spent tiles. The short
  // approach to the first two floors only has a few eligible squares.
  const dense=trip.layout===undefined || data.dungeons.kagaribi?.maps.includes(map.id) && map.floor<=2;
  const cells = {};
  for (const [n,site] of Object.entries(sites)) {
    let h = trip.seed;
    for (const c of map.id+'/'+n) h = Math.imul(h^c.charCodeAt(0),16777619);
    const roll = {rng:(h>>>0)||1};
    random(roll);
    const density=dense ? (site.rich ? .92 : site.deep ? .62 : .54) : (site.rich ? .78 : site.deep ? .44 : .36);
    if (random(roll)<density)
      cells[n] = {...site,rich:site.rich || random(roll)<(site.deep ? .32 : .14)};
  }
  layouts.set(sites,{seed:trip.seed,layout:trip.layout,cells});
  return cells;
}

function draw(data,trip,dungeon,canFight) {
  const theme = themes[dungeon];
  const remaining = data.incidents.catalog.filter(({id,branch:b})=>
    !trip.used.includes(id) && !(b?.goal && trip.job) &&
    (canFight || !['risk','ambush','rescue'].includes(b?.kind) && b?.goal!=='wins'));
  const local = remaining.filter(e=>e.theme===theme);
  const common = remaining.filter(e=>e.theme==='any');
  const pool = local.length && (!common.length || random(trip)<.44) ? local : common;
  if (!pool.length) return null;
  const event = pool[Math.floor(random(trip)*pool.length)];
  trip.used.push(event.id);
  return event;
}

function pay(engine,trip,kind,{rich,bonus},extraGems=0) {
  const {data,state:s} = engine, parts = [];
  let coins=0;
  const amount = (min,max) => min+Math.floor(random(trip)*(max-min+1));
  function gold(count) {
    const gain = Math.min(count,1e9-s.gold);
    if (!gain) return;
    s.gold += gain;
    coins+=gain;
  }
  function gems(count) {
    const gain = Math.min(count,1e9-s.expedition.gems);
    if (!gain) return;
    addGems(s,gain);
    parts.push('技能宝石×'+gain);
  }
  function item(id) {
    if ((s.inventory[id]??0)>=data.system.maxStack) return;
    const stored = id==='torch' && oilRoom(data,s)<data.expedition.oil.units;
    engine.give(id,1);
    parts.push(data.items[id].name+'×1'+(stored?'（補給所）':''));
  }
  if (kind===null) gold(amount(8,14));
  else if (kind==='gold') gold(amount(3,8));
  else if (kind==='gem') gems(amount(1,3));
  else if (kind==='survey') {
    const before = s.discovered[s.location.map].length;
    engine.reveal(rich?5:3);
    const n = s.discovered[s.location.map].length-before;
    if (n) parts.push('地図＋'+n+'マス');
  } else if (kind==='hp'||kind==='mp') {
    const limit = kind==='hp'?amount(6,12):amount(2,5);
    let total = 0;
    for (const id of s.members) {
      const actor=s.actors[id];
      if (actor.hp<=0) continue;
      const gain=Math.max(0,Math.min(limit,engine.stats(id)[kind]-actor[kind]));
      actor[kind]+=gain;
      total+=gain;
    }
    if (total) parts.push('合計'+kind.toUpperCase()+'＋'+total);
  } else item(kind);
  if (!parts.length && !coins) gold(amount(2,5));
  if (!parts.length && !coins) gems(1);
  if (!parts.length && !coins) item('ration');
  if (rich) gold(amount(5,10));
  if (extraGems) gems(extraGems);
  if (bonus) {
    const size=parts.length;
    if (random(trip)<.5) item(['potion','ration','antidote'][amount(0,2)]);
    if (parts.length===size) gems(amount(2,4));
  }
  if (coins) parts.unshift('+'+coins+'G');
  return parts.join('・') || '所持上限';
}

const eventById=(data,id)=>data.incidents.catalog.find(e=>e.id===id);
const prize=(data,k)=>({gold:'金貨',hp:'HP回復',mp:'MP回復',survey:'周辺地図',gem:'技能宝石'})[k]??data.items[k].name;
const goalLabel={sites:'異なるマスを調査',steps:'通路を歩く',wins:'通常戦・突発戦で勝つ'};
const loot=(trip,rich)=>({rich,bonus:trip.hits%4===0});

function show(engine,message) {
  const s=engine.state,t=s.dungeons.incidents;
  engine.notify(message);
  t.last={map:s.location.map,step:s.steps,message};
}

function grant(engine,event,terms,{kind=event.reward,text=event.text,extra=0,prefix=''}={}) {
  const reward=pay(engine,engine.state.dungeons.incidents,kind,terms,extra);
  const label=terms.bonus?'おまけ付き':terms.rich?'光るしるし':'';
  show(engine,prefix+event.title+'　'+reward+(label?' 〔'+label+'〕':'')+(text?'\n'+text:''));
}

// All choices use the ordinary choice UI. Only the id and the tile grade
// are serialized. No commands or reward amounts are taken from save files.
export function incidentDialog(data,state) {
  const event=eventById(data,state.waiting.id), b=event.branch;
  const opt=(id,text)=>({id,text,enabled:true,requirement:''});
  const dialog={type:'choice',speaker:event.title,text:b.prompt};
  if (b.goal) {
    const rescue=b.kind==='rescue';
    const reward=rescue?'8〜14G':prize(data,event.reward);
    const unit={sites:'か所',steps:'歩',wins:'勝'}[b.goal];
    if (rescue) dialog.text=state.dungeons.incidents.last.message+'\n'+dialog.text;
    dialog.text+='\n遠征依頼　'+goalLabel[b.goal]+' '+b.target+unit+'（町に戻るまで）';
    dialog.options=[opt('accept','受ける　'+reward+'＋宝石3個'),opt('leave','断る')];
    dialog.cancelId='leave';
  } else {
    const fight=b.kind==='risk';
    dialog.options=[
      opt(fight?'fight':'take',b.action+'（'+(fight?'戦闘・勝利で':'')+prize(data,event.reward)+(fight?'＋宝石2個':'')+'）'),
      opt('other',b.other+'（'+prize(data,b.alt)+'）')
    ];
  }
  return dialog;
}

function battlePool(data,state,map) {
  const pool=floorBattlePool(data,state,map);
  return (pool?.length?pool:[{encounter:map.encounter,weight:1}])
    .filter(e=>data.encounters[e.encounter]?.escape && e.weight>0);
}

function fight(engine,event,rich) {
  const {state:s,data}=engine, t=s.dungeons.incidents, b=event.branch;
  const pool=battlePool(data,s,engine.map());
  let roll=random(t)*pool.reduce((n,e)=>n+e.weight,0);
  const {encounter}=pool.find(e=>(roll-=e.weight)<0)??pool.at(-1);
  t.fight={id:event.id,rich,encounter};
  const intro=event.title+'　'+(b.intro??b.prompt);
  engine.startBattle(encounter,{win:[],escape:[],lose:[]},{intro,enemyScale:dungeonEncounter(data,s).enemyScale});
}

export function chooseIncident(engine,id) {
  const {data,state:s}=engine,t=s.dungeons.incidents,w=s.waiting;
  if (!incidentDialog(data,s).options.some(o=>o.id===id)) return false;
  const e=eventById(data,w.id), b=e.branch;
  s.waiting=null;
  if (id==='accept') {
    const terms=b.kind==='job'?loot(t,w.rich):{rich:false,bonus:false};
    t.job={id:e.id,progress:0,...terms,...(b.goal==='sites'?{visited:[]}:{})};
    show(engine,'遠征依頼を受注　'+e.title+'\n町に戻る前に達成すると、その場で報酬を受け取れます。');
  } else if (id==='leave') show(engine,'遠征依頼を断った　'+e.title);
  else if (id==='fight') fight(engine,e,w.rich);
  else grant(engine,e,loot(t,w.rich),id==='other'?{kind:b.alt,text:b.outcome}:{});
  return true;
}

// One side job per expedition at a time, separate from the story journal.
// Only ordinary movement and unscripted wins count. The triggering action
// never counts towards its own objective.
function progressJob(engine,win) {
  const {state:s,data}=engine,t=s.dungeons.incidents,j=t?.job;
  if (!j || !data.incidents.sites[s.location?.map]) return false;
  const e=eventById(data,j.id), b=e.branch;
  if ((b.goal==='wins')!==win) return false;
  if (b.goal==='sites') {
    const {map,x,y}=s.location,key=map+'/'+x+'/'+y;
    if (j.visited.includes(key)) return false;
    j.visited.push(key);
  }
  if (++j.progress<b.target) return false;
  delete t.job;
  const rescue=b.kind==='rescue';
  grant(engine,e,j,{prefix:'依頼達成　',kind:rescue?null:e.reward,text:rescue?b.outcome:e.text,extra:3});
  return true;
}

// Resolve after the final drop screen. Escapes, defeat and interruption
// discard the fight, never granting the incident prize or follow-up job.
export function finishIncidentBattle(engine,won) {
  const s=engine.state,t=s.dungeons?.incidents,f=t?.fight;
  if (!t) return;
  delete t.fight;
  if (!won || s.mode!=='dungeon'||s.vm.length||s.eventCheckpoints?.length||s.inspectionActive) return;
  if (f) {
    const e=eventById(engine.data,f.id);
    grant(engine,e,loot(t,f.rich),{prefix:'勝利　',extra:2});
    if (e.branch.kind==='rescue') {
      s.waiting={type:'incident',id:e.id,rich:false};
      s.notice='';
      return;
    }
  }
  const result=s.notice;
  if (progressJob(engine,true) && f) {
    // Both the encounter and the side job paid out on this victory.
    t.last.message=s.notice=result.split('\n')[0]+'\n'+s.notice.replace('\n','　');
  }
}

export function tryIncident(engine,cell) {
  const {data,state:s} = engine, active = s.dungeons?.active;
  if (!data.incidents || !active || active.id===SHIFTING_DUNGEON || s.mode!=='dungeon' ||
      s.waiting || s.battle || s.vm.length || s.eventCheckpoints?.length || s.inspectionActive ||
      s.fieldEntry?.fired.length || s.fieldReactions?.fired.length || s.notice ||
      cell?.events.length || cell?.parameters.slippery || cell?.parameters.fragile) return;
  const map=engine.map(), {x,y}=s.location, n=indexAt(map,x,y);
  if (progressJob(engine,false)) return;
  if (!data.incidents.sites[map.id]?.[n]) return;
  // Also initialise pre-update saves in the middle of an expedition.
  const trip=s.dungeons.incidents??=newIncidents();
  const site=incidentLayout(data,trip,map)[n];
  if (!site) return;
  const tried=trip.tried[map.id]??=[];
  if (tried.includes(n)) return;
  tried.push(n);
  const early=active.id==='kagaribi' && map.floor<=2 && !trip.hits;
  const base=site.rich ? (early ? .84 : .70) : (early ? .63 : .38);
  const chance=Math.min(.90,base+trip.misses*.09);
  if (random(trip)>=chance) {trip.misses++;return;}
  trip.misses=0;
  trip.hits++;
  const env=dungeonEncounter(data,s);
  const canFight=!cell?.parameters.safe && !campSafe(data,s) && !engine.objectAt(x,y).some(o=>o.safe) &&
    env.rate>0 && (env.encounterRate??map.encounterRate)>0 && !env.encounter && battlePool(data,s,map).length>0;
  const event=draw(data,trip,active.id,canFight);
  trip.last={map:map.id,step:s.steps,message:''};
  const branch=event?.branch;
  if (branch?.intro) fight(engine,event,site.rich);
  else if (branch) s.waiting={type:'incident',id:event.id,rich:site.rich};
  else {
    const extra=['gold','gem','ration','potion','antidote','torch','rope','slime_berry'];
    grant(engine,event??{title:'道中の拾い物',reward:extra[Math.floor(random(trip)*extra.length)]},loot(trip,site.rich));
  }
}

export function incidentView(data,state,map) {
  const trip=state.dungeons?.incidents;
  if (!trip || !data.incidents?.sites[map.id] || state.battle || state.waiting ||
      state.eventCheckpoints?.length || state.vm.length || state.inspectionActive) return null;
  const seen=new Set(state.discovered[map.id]), spent=new Set(trip.tried[map.id]);
  const glints=Object.entries(incidentLayout(data,trip,map))
    .filter(([n,p])=>p.rich && !spent.has(+n) && seen.has(p.x+','+p.y))
    .map(([n])=>Number(n));
  const last=trip.last;
  const message=last?.map===map.id && state.steps-last.step<=2 && (!state.notice || state.notice===last.message)
    ? last.message : '';
  const job=trip.job && eventById(data,trip.job.id);
  const objective=job && (!state.notice || message)
    ? '遠征依頼「'+job.title+'」 '+goalLabel[job.branch.goal]+'　'+trip.job.progress+'/'+job.branch.target : '';
  return {glints,message,objective};
}

export function validIncidents(data,state) {
  const t=state.dungeons?.incidents;
  const pending=state.waiting?.type==='incident';
  if (t===undefined) return !pending;
  const int=(n,max=1e9)=>Number.isInteger(n)&&n>=0&&n<=max;
  if (!isRecord(t)||(t.layout!==undefined&&t.layout!==2)||!data.incidents||!state.dungeons.active||!int(t.seed,0xffffffff)||!t.seed||!int(t.rng,0xffffffff)||!t.rng||
      !int(t.hits)||!int(t.misses)||!isRecord(t.tried)||!Array.isArray(t.used)||t.used.length>t.hits||
      new Set(t.used).size!==t.used.length||t.used.some(id=>!data.incidents.catalog.some(e=>e.id===id))) return false;
  let count=0;
  for (const [id,list] of Object.entries(t.tried)) {
    if (!Object.hasOwn(data.incidents.sites,id)||!Array.isArray(list)||new Set(list).size!==list.length||
        list.some(n=>!int(n)||!data.incidents.sites[id][n])) return false;
    const cells=incidentLayout(data,t,data.maps[id]);
    if (list.some(n=>!cells[n])) return false;
    count+=list.length;
  }
  if (t.job!==undefined) {
    const j=t.job,b=eventById(data,j?.id)?.branch;
    if (!b?.goal||!t.used.includes(j.id)||!int(j.progress,b.target-1)||typeof j.rich!=='boolean'||
        typeof j.bonus!=='boolean'||b.kind==='rescue'&&(j.rich||j.bonus)) return false;
    if (b.goal==='sites' && (!Array.isArray(j.visited)||j.visited.length!==j.progress||
        new Set(j.visited).size!==j.progress||j.visited.some(key=>{
          if (typeof key!=='string') return true;
          const [map,x,y]=key.split('/');
          return !Object.hasOwn(data.incidents.sites,map)||key!==map+'/'+Number(x)+'/'+Number(y)||
            !int(+x)||!int(+y)||data.maps[map].tiles[+y]?.[+x]===undefined;
        }))) return false;
  }
  if (pending || t.fight!==undefined) {
    const w=pending?state.waiting:t.fight,b=eventById(data,w?.id)?.branch;
    if (!b||w.id!==t.used.at(-1)||typeof w.rich!=='boolean'||state.mode!=='dungeon'||state.vm?.length||
        t.last?.map!==state.location?.map||t.last?.step!==state.steps||b.goal&&t.job) return false;
    const map=data.maps[state.location.map];
    if (!Object.hasOwn(data.incidents.sites,state.location.map)) return false;
    const n=indexAt(map,state.location.x,state.location.y);
    if (!t.tried[map.id]?.includes(n)) return false;
    const followUp=pending&&b.kind==='rescue';
    if (!followUp && (t.last.message!==''||w.rich!==incidentLayout(data,t,map)[n]?.rich)) return false;
    if (pending) {
      if (b.kind==='ambush'||state.battle||state.battleResult||t.fight!==undefined||
          followUp&&(w.rich||!t.last.message)) return false;
    } else {
      const battle=state.battle??state.battleResult;
      if (!(b.intro||b.kind==='risk')||!battle||w.encounter!==battle.encounter||
          !data.encounters[w.encounter]?.escape||battle.continuations?.frame||battle.continuation?.frame) return false;
    }
  }
  return t.hits+t.misses<=count && (t.hits===0 ? t.last===undefined : isRecord(t.last) &&
    Object.hasOwn(data.incidents.sites,t.last.map) && int(t.last.step,state.steps) &&
    typeof t.last.message==='string' && t.last.message.length<=300);
}
