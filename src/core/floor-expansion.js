// The original rectangle stays at (0,0). Keep the authored maze, puzzle cells,
// return routes and discovered coordinates. Only open the rim at selected joins.
const sizes = {
  // Width, height in story floor order. 3F and 4F already had large patrol routes.
  kagaribi:[[15,11],[17,13],[30,21],[35,25],[37,27],[39,27],[39,29],[43,33],[45,33],[47,35]],
  region_1:[[13,11],[15,11],[19,11],[19,13],[21,13],[19,17],[21,17],[23,17],[25,17],[25,19]],
  region_2:[[19,17],[21,17],[23,17],[25,17],[25,19],[27,19],[27,21],[29,21],[29,23],[31,23]],
  region_3:[[21,17],[23,17],[25,19],[27,19],[27,21],[29,21],[29,23],[31,23],[31,25],[33,25]],
  region_4:[[25,17],[29,19]],
  region_5:[[25,19],[29,21]],
  region_6:[[27,19],[31,21]],
  region_7:[[29,21],[31,23]],
  region_8:[[31,21],[33,23]],
  region_9:[[31,23],[33,25]],
  region_10:[[33,23],[35,25]],
  prayerless_valley:[[31,23]], moving_village:[[31,23]],
  water_cathedral:[[15,9],[17,9],[17,11],[19,11],[19,13],[21,13],[19,17],[21,17]]
};

// Rooms, roads and investigation sites share floor numbers with other places.
// Size these by purpose, never by the floor number of a connecting staircase.
function dimensions(dungeon,map) {
  if (!map.id.startsWith('e2_')) return sizes[dungeon.id][map.floor-1];
  switch(dungeon.id) {
    case 'region_1': return map.id.startsWith('e2_sluice_')?[9,7]:[13,7];
    case 'region_2': return [11,7];
    case 'oddland_roads': return [17,9];
    case 'pilgrim_sites': case 'pilgrim_sunken_inn': return [19,11];
    case 'royal_sites': return [21,13];
    case 'observatory_sites': case 'observatory_rescue': return [23,15];
    case 'salome_road': return map.tiles.length===7?[21,11]:[23,13];
    default: throw Error('区画規模が未設定です '+map.id);
  }
}

const directions=[[0,-1],[1,0],[0,1],[-1,0]];
const key=(x,y)=>x+','+y;

// Independent of encounter, combat and incident seeds. The same fixed floor
// must be identical across the two editions, saves and party previews.
function generator(id) {
  let seed=17;
  for (const c of id) seed=Math.imul(seed,31)+c.charCodeAt(0);
  return length=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor(seed/4294967296*length);
  };
}

function distances(grid,origin,blocked=new Set()) {
  const queue=[origin],steps=new Map([[key(origin.x,origin.y),0]]);
  for (const {x,y} of queue) for (const [dx,dy] of directions) {
    const u=x+dx,v=y+dy,k=key(u,v);
    if (grid[v]?.[u]!=='.'||blocked.has(k)||steps.has(k)) continue;
    steps.set(k,steps.get(key(x,y))+1);
    queue.push({x:u,y:v});
  }
  return steps;
}

function annex(dungeon,map) {
  const [width,height]=dimensions(dungeon,map),w=map.tiles[0].length,h=map.tiles.length;
  const grid=Array.from({length:height},(_,y)=>[...(map.tiles[y]??'').padEnd(width,'#')]);
  const roll=generator(map.id),outside=(x,y)=>x>=w||y>=h;
  const blocked=new Set(),doors=new Set();
  for (const link of dungeon.systems.connections?.links??[]) for (const p of [link.a,link.b]) {
    if (p.map===map.id&&p.side) doors.add(key(p.x,p.y));
  }
  for (const o of map.objects) if(o.blocking) blocked.add(key(o.x,o.y));
  for (const plot of dungeon.systems.garden?.plots??[])
    for (const t of Object.values(plot.terrain).flat()) if(t.map===map.id&&t.tile==='#') blocked.add(key(t.x,t.y));
  for (const s of dungeon.systems.terrain?.states??[])
    for (const t of s.tiles) if(t.map===map.id&&t.tile==='#') blocked.add(key(t.x,t.y));
  // Do not open a detour around a locked gate or across a removable bridge.
  const reachable=distances(map.tiles,map.entrance,blocked);
  const entrances=[];
  function rim(x,y,dx,dy) {
    const path=[];
    while (grid[y]?.[x]==='#') {
      if((x<=1&&dx)||(y<=1&&dy)) return;
      path.push({x,y});
      x-=dx;y-=dy;
    }
    if (!path.length||doors.has(key(x,y))||!reachable.has(key(x,y))) return;
    if (path.some(p=>map.cells.rows[p.y]?.[p.x] && map.cells.rows[p.y][p.x]!=='W')) return;
    entrances.push({path,distance:reachable.get(key(x,y))+path.length,dx,dy});
  }
  const east=w+(w%2===0?1:0),south=h+(h%2===0?1:0);
  if (east<width-1) for(let y=1;y<h-1;y+=2) rim(east-1,y,1,0);
  if (south<height-1) for(let x=1;x<w-1;x+=2) rim(x,south-1,0,1);
  if (!entrances.length) throw Error('拡張通路の接続口がありません '+map.id);
  entrances.sort((a,b)=>a.distance-b.distance);
  const joins=[entrances[0]];
  // Two approaches form a circuit. Avoid cutting across the source puzzle.
  const other=entrances.filter(e=>e.dx!==joins[0].dx && e.distance<=joins[0].distance+18);
  if (other.length) joins.push(other[roll(other.length)]);
  if (w>=19 && h>=15 && dungeon.id!=='kagaribi') {
    // Long halls need local access from both ends. Do not link a component
    // that requires a key, a breakable wall or a particular terrain phase.
    for (const e of entrances) {
      const a=e.path[0];
      if(joins.every(({path:[b]})=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>=6)) joins.push(e);
    }
  }
  if (joins.length===1 && entrances.length>1) {
    const first=joins[0].path[0];
    const alternate=entrances.find(({path:[p],distance})=>
      Math.abs(p.x-first.x)+Math.abs(p.y-first.y)>=6 && distance<=joins[0].distance+12);
    if(alternate)joins.push(alternate);
  }
  const added=[];
  function open(x,y) {
    if(grid[y][x]==='.') return;
    grid[y][x]='.';
    added.push({x,y});
  }
  for(const {path} of joins) for(const {x,y} of path) open(x,y);

  // A growing spanning tree on the L-shaped band, then short cross-passages
  // and small chambers. Each new cell has a route back to the original floor.
  const frontier=[];
  function grow(x,y) {
    open(x,y);
    for(const [dx,dy] of directions) {
      const u=x+dx*2,v=y+dy*2;
      if (u>0&&u<width-1&&v>0&&v<height-1&&outside(u,v)&&grid[v][u]==='#')
        frontier.push([x+dx,y+dy,u,v]);
    }
  }
  const start=joins[0].path[0];
  grow(start.x+joins[0].dx,start.y+joins[0].dy);
  while(frontier.length) {
    const i=roll(frontier.length),[x,y,u,v]=frontier[i];
    frontier[i]=frontier.at(-1);frontier.pop();
    if(grid[v][u]==='.')continue;
    open(x,y);grow(u,v);
  }
  const roomy=map.encounterRate===0||dungeon.id==='region_6';
  for(let y=1;y<height-1;y++) for(let x=1;x<width-1;x++){
    if(!outside(x,y)||grid[y][x]==='.')continue;
    const across=grid[y][x-1]==='.'&&grid[y][x+1]==='.';
    const along=grid[y-1][x]==='.'&&grid[y+1][x]==='.';
    if((across||along)&&roll(100)<(roomy?46:23))open(x,y);
  }
  map.tiles=grid.map(row=>row.join(''));
  const steps=distances(map.tiles,map.entrance,blocked);
  for(const p of added) {
    p.steps=steps.get(key(p.x,p.y));
    p.outside=outside(p.x,p.y);
    if (!p.steps) throw Error('拡張通路が孤立しています '+map.id);
  }
  return added.sort((a,b)=>a.steps-b.steps);
}

function paint(dungeon,map,added) {
  const {air,boundary,return_flow:flow}=dungeon.systems;
  const {cells}=map;
  const rows=map.tiles.map((row,y)=>[...row].map((_,x)=>cells.rows[y]?.[x]??'W'));
  const depth=new Map(added.map(p=>[key(p.x,p.y),p.steps]));
  const terrain=dungeon.systems.terrain;
  if(terrain) {
    // Only toggle additional shortcuts. A phase change must never isolate a
    // destination or remove a piece of the permanent route underneath it.
    let n=0;
    for(let y=1;y<map.tiles.length-1;y++)for(let x=1;x<map.tiles[0].length-1;x++) {
      if(map.tiles[y][x]!=='#'||(x<cells.rows[0].length&&y<cells.rows.length))continue;
      if(![[1,0],[0,1]].some(([a,b])=>depth.has(key(x-a,y-b))&&depth.has(key(x+a,y+b))))continue;
      if((x*3+y*7)%5!==0)continue;
      const phase=n++%terrain.states.length;
      terrain.states.forEach((state,i)=>{
        const tile=phase===i?'.':'#',pattern=state.tiles.find(t=>t.tile===tile);
        state.tiles.push({map:map.id,x,y,tile,layers:pattern.layers});
      });
    }
  }
  let airIndex=0;
  for(const {x,y,steps} of added) {
    const point={map:map.id,x,y};
    let glyph='F';
    if (air) {
      // Every path towards a join crosses one air band per ten movement steps.
      // The first band also catches branches far from a source air pocket.
      air.water.push(point);
      if (steps%10===added[0].steps%10) {
        airIndex++;
        cells.legend.A='air_pocket';
        glyph='A';
        air.pockets.push({...point,id:'extension_'+map.id+'_'+airIndex,name:map.name+'・空気溜まり'+airIndex});
      }
    }
    if(flow) {
      const [dx,dy]=directions.find(([u,v])=>depth.get(key(x+u,y+v))===steps+1)??[0,0];
      flow.vectors.push({...point,dx,dy});
      glyph='A';
    }
    if(boundary&&x>=Math.floor(map.tiles[0].length/2)) {
      boundary.cells.push(point);
      glyph='A';
    }
    if(dungeon.id==='kagaribi'&&steps>20&&steps%14===0)
      cells.overrides[key(x,y)]={parameters:{safe:true,illumination:5}};
    if(map.encounterRate===0&&cells.legend.F!=='safe_floor')
      cells.overrides[key(x,y)]={parameters:{safe:true,illumination:8}};
    rows[y][x]=glyph;
  }
  cells.rows=rows.map(row=>row.join(''));
}

// Values are preferred walking distances, measured along corridors. A place
// name is an explicit story key, not a guess from the text or an event index.
// Keep entries, adjacent rooms, air chambers, escape paths and fixed machines
// in place. The three search sectors are visited in one outward progression.
const searches={
  q005:{disposal:13},q006:{office:14},q008:{jetty:19},q009:{work:14},
  q012:{crack:34},q016:{shelter:33},q019:{archive:38},q020:{branch:42},
  q021:{nest:24},q022:{spore:25},q025:{field:28},q028:{bed:35},q030:{opening:37},
  q032:{workshop:27},q033:{wash:24},q037:{quiet:35},q038:{lab:34},q040:{isolation:40},
  q041:{resident:25},q042:{relief:27},q043:{valve:33},q046:{ferry:34},
  q048:{entry:29},q050:{entry:38},
  q052:{store:46},q053:{rack:43},q056:{studio:32},q057:{office:28},q060:{test_gate:34},
  q063:{vent:29},q064:{pressure:26},q065:{supply:32},q067:{refuge:35},
  q068:{drift:38},q069:{work:29},q070:{core:40},
  q071:{worker_room:23},q072:{discard:30},q076:{control_place:26},
  q077:{detour:33},q079:{small_furnace:37},q080:{destroy:43},
  q083:{control:33},q084:{beacon:32},q086:{mail:28},q087:{sky:33},
  q088:{scope:37},q090:{battery:40},
  q095:{wall:34},q096:{deep:37},q098:{inside:34},q099:{dock:33},
  q131:{room:16},q137:{read:12},q138:{beyond:19},q140:{treasure:15},
  q167:{fort:22},q170:{camp:17},q171:{ring:17},q172:{well_place:19},
  q175:{warning_place:24},q176:{shrine:19},q181:{meeting:21},
  q182:{gun:17},q184:{store:13},q186:{fort:23},q187:{bridge:18},q189:{private:16},
  q190:{site1:14,site2:19,site3:24},
  q202:{post:30},q203:{test:21},q204:{shelf:37},q205:{ash:21},
  q207:{mark:31},q208:{shelf:41}
};

const same=(a,b)=>a.map===b.map&&a.x===b.x&&a.y===b.y;
function relocateQuests(data,take) {
  for (const [id,q] of Object.entries(data.quests)) {
    const targets=[];
    if(q.story?.worldPlaces) {
      for (const [name,steps] of Object.entries(searches[id]??{})) {
        const p=q.story.worldPlaces[name];
        if(p?.kind!=='dungeon') throw Error('依頼の移動先が不正です '+id+'/'+name);
        targets.push({p,steps});
      }
    } else if (q.locations?.some(p=>p.role==='clue_b')) {
      // First-edition investigations still use two clues and a resolution.
      // Preserve each map and the first clue. Spread out the second clue.
      const p=q.locations.find(p=>p.role==='clue_b');
      targets.push({p,steps:12+data.maps[p.map].region*2});
    }
    const extra=id==='q193'?'prayerless_valley':id==='q194'?'moving_village':null;
    if (!targets.length&&!extra) continue;
    const edited={...q,events:structuredClone(q.events),locations:structuredClone(q.locations)};
    if (q.story?.worldPlaces) edited.story={...q.story,worldPlaces:structuredClone(q.story.worldPlaces)};
    data.quests[id]=edited;
    let last;
    for (const {p,steps} of targets) {
      const map=data.maps[p.map];
      const from=distances(map.tiles,p);
      // Measure the displacement along real passages. A nearby point on the
      // far side of a wall can otherwise add a full lap to a rescue.
      let to;
      if(id==='q190') {
        const walk=last&&distances(map.tiles,last);
        to=take(p.map,steps,c=>!walk||walk.get(key(c.x,c.y))===5);
        last=to;
      } else {
        to=take(p.map,steps,undefined,c=>Math.max(0,from.get(key(c.x,c.y))-9)*4);
      }
      let count=0;
      // The current scene and the archived clue may share an object position.
      // Keep both triggers together, without moving unrelated quests there.
      for (const e of edited.events) for (const point of e.points) {
        if (!same(point,p)||e.trigger!=='interact')continue;
        const o=data.maps[p.map].objects.find(o=>o.id===e.id&&o.quest===id);
        if(!o||o.edge||o.blocking)throw Error('依頼の配置を確認してください '+e.id);
        Object.assign(point,to);Object.assign(o,to);
        count++;
      }
      if(!count)throw Error('移動対象のイベントがありません '+id+'/'+p.map);
      for (const location of [...edited.locations,...Object.values(edited.story?.worldPlaces??{})])
        if(same(location,p))Object.assign(location,to);
    }
    if(extra) {
      const e=edited.events.find(e=>e.id===extra),map=e.points[0].map;
      const zone=data.dungeons[extra].systems.boundary;
      const to=take(map,32,p=>!zone||zone.cells.some(c=>c.x===p.x&&c.y===p.y));
      e.points.push({dungeon:extra,map,...to});
    }
  }
}

export function expandDungeonFloors(source) {
  if (source.floorPlan) return source;
  const data={...source,floorPlan:2,maps:structuredClone(source.maps),dungeons:structuredClone(source.dungeons),
    quests:{...source.quests},worldTravel:structuredClone(source.worldTravel)};
  const available=new Map(),used=new Map();
  function take(id,steps,accept=()=>true,penalty=()=>0) {
    const candidates=available.get(id);
    let best=-1,delta=Infinity;
    for(let i=0;i<candidates.length;i++) {
      const p=candidates[i];
      const crowd=used.get(id).some(o=>Math.abs(p.x-o.x)+Math.abs(p.y-o.y)<4);
      const gap=Math.abs(p.steps-steps)+penalty(p)+(crowd?12:0);
      if(gap<delta&&accept(p)) {best=i;delta=gap;}
    }
    if(best<0)throw Error('配置できる拡張床がありません '+id);
    const [{x,y}]=candidates.splice(best,1);
    used.get(id).push({x,y});
    return {x,y};
  }
  for(const dungeon of Object.values(data.dungeons)) for (const id of dungeon.maps) {
    const map=data.maps[id],added=annex(dungeon,map);
    paint(dungeon,map,added);
    const pockets=dungeon.systems.air?.pockets??[];
    used.set(id,[]);
    available.set(id,added.filter(p=>p.outside&&!pockets.some(q=>q.map===id&&p.x===q.x&&p.y===q.y)));
    // Move the optional lower-floor cache to the new loop. First-floor
    // provisions and repairs stay within reach on the original approach.
    if(map.floor===2&&map.region>=4) {
      const chest=map.objects.find(o=>o.id==='cache'&&!o.quest);
      if(chest)Object.assign(chest,take(id,30+map.region));
    }
    // Stronger floors cost a little more travel without moving return lifts,
    // floor bosses, gate mechanisms or the town connections on B2/B3.
    if (['region_2','region_3'].includes(dungeon.id)&&map.floor>=3&&map.floor<10) {
      const link=dungeon.systems.connections.links.find(l=>l.id==='floor_'+map.floor+'_'+(map.floor+1));
      if(link.a.map!==id)throw Error('下り階段の向きが違います '+id);
      const dest=take(id,12+map.floor*2);
      Object.assign(link.a,dest);
      map.cells.overrides[key(dest.x,dest.y)]={parameters:{safe:true,illumination:4}};
    }
    if(dungeon.id==='water_cathedral'&&map.floor>=4) {
      const goal=map.floor===8?map.objects.find(o=>o.id==='inscription'):
        data.worldTravel.routes.find(r=>r.id==='water_cathedral_b'+(map.floor+1)+'_stairs').a;
      Object.assign(goal,take(id,9+map.floor*2));
    }
  }
  relocateQuests(data,take);
  return data;
}
