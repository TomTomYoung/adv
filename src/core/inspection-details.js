// Optional observations belong to manual inspection. Looking for one never
// draws from the field or combat RNG, or runs any object's script.
import {inspectionSignature} from './inspection.js';
import {faces} from './systems/common.js';
import {authoredEdge,edgeBetween} from './edge-layers.js';

const directions={north:'北',east:'東',south:'南',west:'西'};

export function buildInspectionDetails(data,sites,rows) {
  const details={},titles=new Set();
  // Use only the fixed floors and reserved-cell exclusions of this edition.
  for (const [id,cells] of Object.entries(sites)) {
    const row=rows[id];
    if (!row) continue;
    const map=data.maps[id],width=map.tiles[0].length;
    const [x,y]=row.at;
    if (cells[y*width+x]?.x!==x) throw Error('調査地点が通路にありません '+id);
    const entry=([title,body])=>{
      if (typeof title!=='string'||!title.trim()||titles.has(title)||typeof body!=='string'||!body.trim())
        throw Error('調査の小ネタが不正です '+id);
      titles.add(title);
      return {title,body,record:id+'/detail/'+title,signature:inspectionSignature([title,body])};
    };
    const fixed={...entry(row.floor),x,y};
    const slots=[];
    for (const [kind,list] of [['floor',row.scattered],['wall',row.walls]]) {
      for (const story of list??[]) {
        // Spread the four optional finds across separate quarters. Wall
        // writing must be on an actual solid face without a fixture or door.
        const quarter=[0,3,1,2][slots.length],places=[];
        for (const p of Object.values(cells)) {
          if (Math.abs(x-p.x)+Math.abs(y-p.y)<2 ||
              Number(p.x>=width/2)+2*Number(p.y>=map.tiles.length/2)!==quarter) continue;
          if (kind==='floor') places.push({x:p.x,y:p.y});
          else for (const [face,[dx,dy]] of Object.entries(faces)) {
            if (map.tiles[p.y+dy]?.[p.x+dx]==='#'&&!authoredEdge(data,map,p.x,p.y,face))
              places.push({x:p.x,y:p.y,face});
          }
        }
        if (!places.length) throw Error('調査候補がありません '+id+' '+quarter);
        slots.push({...entry(story),places});
      }
    }
    details[id]={fixed,slots};
  }
  return details;
}

export function detailLayout(data,state) {
  const map=state.location?.map,floor=data.inspectionDetails?.[map];
  if (!floor) return [];
  const seed=state.dungeons?.incidents?.seed;
  const items=[floor.fixed];
  if (seed) for (const {places,...story} of floor.slots) {
    const index=parseInt(inspectionSignature([seed,story.record]).slice(0,8),16)%places.length;
    items.push({...story,...places[index]});
  }
  return items;
}

export function nearbyDetails(engine) {
  const {state:s,data}=engine,loc=s.location;
  if (s.mode!=='dungeon'||!data.inspectionDetails?.[loc.map]||s.battle||s.vm.length||
      s.inspectionActive||s.eventCheckpoints?.length) return null;
  const items=detailLayout(data,s),map=engine.map(),[dx,dy]=faces[loc.facing];
  const result={total:items.length,read:0,targets:{},turn:'',unread:false};
  for (const item of items) {
    const read=s.inspections?.[item.record]===item.signature;
    if (read) result.read++;
    const here=loc.x===item.x&&loc.y===item.y;
    let target;
    if (item.face) {
      if (!here) continue;
      if (item.face!==loc.facing) {
        if (!read) result.turn=directions[item.face]+'を向いて壁を調べられます。';
        continue;
      }
      target='edge:front';
    } else if (here) target='cell:here';
    else if (loc.x+dx===item.x&&loc.y+dy===item.y&&engine.walkable(map,item.x,item.y)&&
        edgeBetween(data,map,loc,item,s)?.passage!=='#') target='cell:ahead';
    else continue;
    result.targets[target]={...item,read};
    if (!read) result.unread=true;
  }
  return result;
}
