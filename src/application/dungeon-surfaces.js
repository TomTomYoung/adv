import {edgeSurfaces} from '../core/edge-layers.js';
import {objectBlocks} from '../core/quest-events.js';
import {dungeonCell,dungeonBlock,dungeonWaterDepth,dungeonForMap} from '../core/dungeons.js';
import {projectArt} from './dungeon-projection.js';
import {depthName} from '../core/voxels.js';
import {faces} from '../core/systems/common.js';
import {projectVoxels} from './voxel-projection.js';
import {fieldLighting} from '../core/lighting.js';
import {connectionSurfaces} from '../core/systems/map-connections.js';

export function projectDungeonSurfaces(engine,systems){
  const {data,state}=engine,map=engine.map();if(!map)return {};
  const seen=new Set(state.discovered[map.id]??[]),loc=state.location;
  const terrain=map.voxels?projectVoxels(engine):{cells:map.tiles.map((row,y)=>Array.from(row,(_,x)=>{
    const cell=dungeonCell(data,state,map,x,y),{wall,floor,opaque,material,image}=cell.visual,door=map.objects.some(o=>o.x===x&&o.y===y&&objectBlocks(state,map,o));
    const waterDepth=!data.game.cellLayerVersion&&wall?0:dungeonWaterDepth(data,state,map,x,y);
    const art=image?{url:data.assets.images[image],rect:{x:0,y:0,width:1,height:1}}:map.outdoor||map.indoor?null:projectArt(data,dungeonForMap(data,map.id)?.art?.[material]);
    const p=cell.parameters,relief=p.floor_depth>0||p.bottomless?{depth:p.floor_depth??0,bottomless:Boolean(p.bottomless),waterLevel:waterDepth>0?(waterDepth===3?0:p.water_level??-.1):null}:undefined;
    return {relief,x,y,known:seen.has(`${x},${y}`),wall,opaque:opaque||door||Boolean(!data.game.cellLayerVersion&&dungeonBlock(data,state,map,x,y)&&!waterDepth),blocked:!engine.walkable(map,x,y),water:waterDepth>0,waterDepth,waterLabel:depthName(waterDepth),floor,art,surface:cell.visual.surface,cellName:cell.name,parameters:{...cell.parameters}};
  }))};
  // A closed object door also hides the view in a cubic map; water and holes never become masonry.
  if(map.voxels)for(const row of terrain.cells)for(const cell of row)cell.opaque=cell.wall||map.objects.some(o=>o.x===cell.x&&o.y===cell.y&&(o.z??0)===(loc.z??0)&&objectBlocks(state,map,o));
  terrain.geometry=terrain.cells.map(row=>row.map(c=>c.opaque?'#':'.').join(''));
  const connections=connectionSurfaces(data,state),authored=edgeSurfaces(data,map,state);
  terrain.edges=Object.fromEntries(Object.entries(authored.edges).map(([key,e])=>[key,{...e,art:e.visual.image?{url:data.assets.images[e.visual.image],rect:{x:0,y:0,width:1,height:1}}:null}]));
  const occlusion={...terrain.boundaries,...authored.occlusion,...connections.boundaries};
  terrain.boundaries={...terrain.boundaries,...authored.boundaries,...connections.boundaries};terrain.doors=connections.doors;
  terrain.lighting=fieldLighting(data,state,terrain.geometry,occlusion);
  for(const row of terrain.cells)for(const cell of row){
    cell.illumination=state.battle?.shadowThrough>=state.battle?.round?0:Math.max(terrain.lighting.levels[cell.y][cell.x],state.battle?.fieldDoused?0:cell.parameters?.illumination??0);
    terrain.lighting.levels[cell.y][cell.x]=cell.illumination;
  }
  terrain.lighting.current=terrain.lighting.levels[loc.y][loc.x];
  const [dx,dy]=faces[loc.facing],ahead=terrain.cells[loc.y+dy]?.[loc.x+dx],here=terrain.cells[loc.y]?.[loc.x];
  const closedFace=Boolean(terrain.boundaries?.[`${loc.x},${loc.y}/${loc.facing}`]);
  const waterSystem=systems.find(s=>s.kind==='waterworks'),waterMarker=waterSystem?.markers.find(m=>m.kind==='water'&&m.x===loc.x+dx&&m.y===loc.y+dy);
  let text='';
  const door=terrain.doors[`${loc.x},${loc.y}/${loc.facing}`];
  if(door)text=`正面：${door.name}。${door.closed?door.reason:`${door.destination}へ通行可能。扉を開けて進む。`}`;
  else if(ahead?.relief&&ahead.waterDepth!==3&&!ahead.opaque&&!closedFace){text=`正面：${ahead.cellName}。${ahead.blocked?'通行不可':'通行可'}。`;}
  else if(ahead?.waterDepth&&!ahead.opaque&&!closedFace){
    text=`正面：${ahead.waterLabel}・${ahead.blocked?'通行不可':'通行可'}。`;
    if(ahead.blocked)text+=map.voxels?'排水するか、別の足場を探してください。':waterMarker?.waitable?'水位が下がるのを待つか、水門で排水してください。':waterMarker?.controlName?`${waterMarker.controlName}で水を止めてください。待つだけでは水は引きません。`:'水を抜くか、別の経路を探してください。';
  }else if(here?.waterDepth)text=`足元：${here.waterLabel}。`;
  const wait=waterMarker?.waitable?waterSystem.actions.find(a=>a.intent.action==='wait'):null;
  const air=systems.find(s=>s.kind==='air_supply');
  if(air)text=[air.airStatus,text].filter(Boolean).join(' ／ ');
  terrain.surfaceNotice=text?{text,action:ahead?.blocked&&ahead.waterDepth&&!ahead.opaque&&!closedFace&&wait?structuredClone({...wait,label:'ここで水位を待つ'}):null}:null;
  if(map.outdoor)terrain.outdoor=map.outdoor;
  if(map.indoor)terrain.indoor=map.indoor;
  return terrain;
}
