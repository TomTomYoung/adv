// The playable game layers incidents over its fixed maps. Nothing is written
// to the shared map definitions, quest objects, VM or combat random stream.
import {random, isRecord} from './expression.js';
import {SHIFTING_DUNGEON} from './shifting-dungeon.js';
import {addGems} from './expedition.js';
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
  const catalog = rows.map(([id,theme,title,text,reward]) => {
    if (!/^ev\d{3}$/.test(id) || ids.has(id) || !title || titles.has(title) || !text ||
        !(theme==='any'||Object.values(themes).includes(theme)) ||
        !(specials.includes(reward)||supplies.includes(reward)&&data.items[reward])) {
      throw Error('突発イベントの定義が不正です '+id);
    }
    ids.add(id);
    titles.add(title);
    return {id,theme,title,text,reward};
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
  return {seed,rng:seed, tried:{}, used:[], misses:0, hits:0};
}

// Derive positions from the saved trip seed and coordinates, independently
// of visit order. A separate advancing draw decides whether each one fires.
const layouts = new WeakMap();
export function incidentLayout(data, trip, map) {
  const sites = data.incidents?.sites[map.id];
  if (!sites || !trip) return {};
  const cached = layouts.get(sites);
  if (cached?.seed===trip.seed) return cached.cells;
  const cells = {};
  for (const [n,site] of Object.entries(sites)) {
    let h = trip.seed;
    for (const c of map.id+'/'+n) h = Math.imul(h^c.charCodeAt(0),16777619);
    const roll = {rng:(h>>>0)||1};
    random(roll);
    if (random(roll)<(site.rich ? .92 : site.deep ? .62 : .54))
      cells[n] = {...site,rich:site.rich || random(roll)<(site.deep ? .32 : .14)};
  }
  layouts.set(sites,{seed:trip.seed,cells});
  return cells;
}

function draw(data,trip,dungeon) {
  const theme = themes[dungeon];
  const remaining = data.incidents.catalog.filter(e=>!trip.used.includes(e.id));
  const local = remaining.filter(e=>e.theme===theme);
  const common = remaining.filter(e=>e.theme==='any');
  const pool = local.length && (!common.length || random(trip)<.44) ? local : common;
  if (!pool.length) return null;
  const event = pool[Math.floor(random(trip)*pool.length)];
  trip.used.push(event.id);
  return event;
}

function pay(engine,trip,kind,rich) {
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
  if (kind==='gold') gold(amount(3,8));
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
  if (trip.hits%4===0) {
    const size=parts.length;
    if (random(trip)<.5) item(['potion','ration','antidote'][amount(0,2)]);
    if (parts.length===size) gems(amount(2,4));
  }
  if (coins) parts.unshift('+'+coins+'G');
  return parts.join('・') || '所持上限';
}

export function tryIncident(engine,cell) {
  const {data,state:s} = engine, active = s.dungeons?.active;
  if (!data.incidents || !active || active.id===SHIFTING_DUNGEON || s.mode!=='dungeon' ||
      s.waiting || s.battle || s.vm.length || s.eventCheckpoints?.length || s.inspectionActive ||
      s.fieldEntry?.fired.length || s.fieldReactions?.fired.length || s.notice ||
      cell?.events.length || cell?.parameters.slippery || cell?.parameters.fragile) return;
  const map=engine.map(), {x,y}=s.location, n=indexAt(map,x,y);
  if (!data.incidents.sites[map.id]?.[n]) return;
  // Also initialise pre-update saves in the middle of an expedition.
  const trip=s.dungeons.incidents??=newIncidents();
  const site=incidentLayout(data,trip,map)[n];
  if (!site) return;
  const tried=trip.tried[map.id]??=[];
  if (tried.includes(n)) return;
  tried.push(n);
  const chance=Math.min(.95,(site.rich ? .84 : .57)+trip.misses*.12);
  if (random(trip)>=chance) {trip.misses++;return;}
  trip.misses=0;
  trip.hits++;
  const event=draw(data,trip,active.id);
  // A long trip can exhaust the local stories. Keep supplies flowing
  // without playing any of the one-shot scenes twice.
  const extra = ['gold','gem','ration','potion','antidote','torch','rope','slime_berry'];
  const reward=pay(engine,trip,event?.reward??extra[Math.floor(random(trip)*extra.length)],site.rich);
  const title=event?.title??'道中の拾い物';
  const label=trip.hits%4===0?'おまけ付き':site.rich?'光るしるし':'';
  const message=title+'　'+reward+(label?' 〔'+label+'〕':'')+(event?'\n'+event.text:'');
  engine.notify(message);
  trip.last={map:map.id,step:s.steps,message};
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
  return {glints,message};
}

export function validIncidents(data,state) {
  const t=state.dungeons?.incidents;
  if (t===undefined) return true;
  const int=(n,max=1e9)=>Number.isInteger(n)&&n>=0&&n<=max;
  if (!isRecord(t)||!data.incidents||!state.dungeons.active||!int(t.seed,0xffffffff)||!t.seed||!int(t.rng,0xffffffff)||!t.rng||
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
  return t.hits+t.misses<=count && (t.hits===0 ? t.last===undefined : isRecord(t.last) &&
    Object.hasOwn(data.incidents.sites,t.last.map) && int(t.last.step,state.steps) &&
    typeof t.last.message==='string' && t.last.message.length<=300);
}
