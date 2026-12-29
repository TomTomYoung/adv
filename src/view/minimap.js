// Render only projected discoveries, illumination and object states.
export const MAP_ASSETS=['unknown','floor','wall','water','pit','player','stairs','exit','chest','door-closed','door-open','clue','decision','trap','torch-lit','torch-unlit','control','marker'];
const make=(tag,className,text)=>{const e=document.createElement(tag);e.className=className;if(text!==undefined)e.textContent=text;return e;};
export const mapAssetPath=id=>`assets/images/map/${id}.svg`;
const image=(id,className)=>{
  const e=make('img',className),revision=globalThis.advRuntime?.manifest.revision;
  e.src=mapAssetPath(id)+(revision?'?v='+revision:'');
  e.alt='';e.width=24;e.height=24;e.draggable=false;e.setAttribute('aria-hidden','true');return e;
};
const facing={north:0,east:90,south:180,west:270};
export function markerAsset(object){
  if(object.kind==='map_connection')return object.glyph==='⇵'?'stairs':object.closed?'door-closed':'door-open';
  if(object.kind==='brazier')return object.lit?'torch-lit':'torch-unlit';
  if(object.kind==='door')return object.open?'door-open':'door-closed';
  return ({exit:'exit',stairs:'stairs',voxel_link:'stairs',chest:'chest',clue:'clue',event:'clue',decision:'decision',trap:'trap',water:'water',fountain:'water',water_control:'control',voxel_device:'control'})[object.kind]??'marker';
}
const airLegend={station:'浮上装置',pocket:'補給地点',raised:'浮上済みの補給地点'};
function airIcon(type,small=false){
  const icon=make('span','map-air'+(small?' map-air-small':''));
  icon.dataset.air=type;icon.setAttribute('aria-label',airLegend[type]);icon.setAttribute('role','img');
  return icon;
}
export function mapSection(model,{onExpand,onLamps,compact=false}={}){
  const d=model.dungeon,section=make('section','side-section map-section');
  // Limit only the in-scene inset. The map tab and expanded map keep the
  // entire floor. All object and incident lookups use absolute coordinates.
  const local=compact&&(d.width>19||d.cells.length>15);
  const width=local?Math.min(15,d.width):d.width,height=local?Math.min(11,d.cells.length):d.cells.length;
  const left=Math.max(0,Math.min(d.location.x-Math.floor(width/2),d.width-width));
  const top=Math.max(0,Math.min(d.location.y-Math.floor(height/2),d.cells.length-height));
  const header=make('div','map-heading');header.append(make('span','eyebrow',local?'周辺図':'測量図'));
  if(onExpand){const expand=make('button','map-expand','拡大');expand.type='button';expand.dataset.focus='map:expand';expand.setAttribute('aria-label','地図を拡大');expand.setAttribute('aria-haspopup','dialog');expand.addEventListener('click',onExpand);header.append(expand);}
  const light=make('div','map-light-row');
  light.append(make('span','muted',`現在地の光量 ${d.lighting?.current??0}/${d.lighting?.max??8}`));
  if(onLamps&&model.lampPanel){
    const lamps=make('button','map-lamps','灯具');
    lamps.type='button';lamps.dataset.focus='map:lamps';
    lamps.setAttribute('aria-label','灯具の管理');lamps.setAttribute('aria-haspopup','dialog');
    lamps.disabled=!!(model.busy||model.dialog||model.battle);
    if(lamps.disabled)lamps.title='会話や戦闘が終わってから管理できます。';
    lamps.addEventListener('click',onLamps);light.append(lamps);
  }
  const position=make('p','muted map-position',`現在地 (${d.location.x}, ${d.location.y})`);
  if(d.lowFuel)position.append(make('span','map-fuel-warning','燃料わずか'));
  section.append(header,light,position);
  if(d.here?.some(o=>o.id?.startsWith('site_')))section.append(make('p','map-note',d.here.find(o=>o.id?.startsWith('site_')).name+' ／ 灯具で操作'));
  if(d.fireSight?.notes.length)section.append(make('p','map-note fire-reading',d.fireSight.notes.join(' ／ ')));
  if(d.fireSight?.views.length)section.append(make('p','map-note','灯具 → 油と採集 → 火に映る地図'));
  if(model.scouting?.recon)section.append(make('p','map-note',`${model.scouting.recon.name}は偵察中（あと${model.scouting.recon.remaining}歩）。`));
  const effects=model.scouting?.effects??{};
  for(const [id,label] of [['ambush','奇襲'],['patrol','哨戒'],['camouflage','迷彩']])if(effects[id])section.append(make('p','map-note',`${label}：残り${effects[id].remaining}歩${id==='ambush'?`・先制${effects[id].actions}回`:''}`));
  const glints=new Set(d.incidents?.glints);
  const viewport=make('div','map-viewport'),grid=make('div','minimap');grid.style.setProperty('--map-width',width);grid.setAttribute('aria-label','探索済みの地図');
  for(const row of d.cells.slice(top,top+height))for(const cell of row.slice(left,left+width)){
    const here=cell.x===d.location.x&&cell.y===d.location.y,known=cell.known||here;
    const objects=known?d.objects.filter(o=>o.x===cell.x&&o.y===cell.y&&o.unread!==false):[],object=objects.find(o=>!o.edge);
    const terrain=!known?'unknown':cell.wall?'wall':cell.water?'water':cell.floor===false||cell.relief?'pit':'floor';
    const square=make('span',`map-cell ${terrain}${here?' current':''}`);square.dataset.x=String(cell.x);square.dataset.y=String(cell.y);
    const tile=image(terrain,'map-terrain');square.append(tile);
    const hint=d.fireSight?.marks.find(q=>q.x===cell.x&&q.y===cell.y);
    if(hint&&!here){
      const badge=make('span','fire-mark',hint.glyph);badge.style.color=hint.color;badge.title=hint.label;
      badge.setAttribute('aria-label',hint.label);square.append(badge);
    }
    if(known){
      const light=Math.max(0,Math.min(8,cell.illumination??0));square.dataset.light=String(light);
      tile.style.filter=`brightness(${.85+light*.05})`;
      const glow=make('span','map-light');glow.style.backgroundColor=`rgba(255,212,115,${.28*light/8})`;square.append(glow);
      if(cell.waterDepth)square.dataset.depth=String(cell.waterDepth);
      if(object?.kind==='map_connection')square.dataset.connection=object.closed?'closed':'open';
      for(const side of Object.keys(facing)){
        const key=`${cell.x},${cell.y}/${side}`,closed=d.doors?.[key]?.closed??Boolean(cell.edges?.[side]||d.boundaries?.[key]);
        if(closed)square.append(make('span',`map-boundary ${side}`));
      }
      const air=objects.filter(o=>o.kind==='air_supply');
      if(air.length){
        const device=air.some(o=>o.glyph==='浮'),pocket=air.some(o=>o.glyph==='息');
        square.append(airIcon(device?(pocket?'raised':'station'):'pocket',here||object?.kind!=='air_supply'));
      }
      if(!here&&object&&object.kind!=='air_supply'){const icon=image(markerAsset(object),'map-object');if(object.disabled)icon.style.opacity='.35';square.append(icon);}
      square.title=`${cell.x},${cell.y}${cell.relief?' '+cell.cellName+' / '+(cell.blocked?'通行不可':'通行可'):''}${d.voxel?', 高さ '+d.z+' / '+cell.waterLabel:''}${objects.length?' '+objects.map(o=>o.name).join('・'):''} / 明るさ ${light}/8`;
      if (!here && !objects.length && terrain==='floor' && glints.has(cell.y*d.width+cell.x)) {
        square.append(make('span','incident-glint'));
        square.title+=' ／ 光るしるし（通ると何か起きるかも）';
      }
      for(const marker of objects.filter(o=>o.edge)){
        const edge=make('span',`map-edge-marker ${marker.edge}`);if(marker.disabled)edge.style.opacity='.35';edge.title=marker.name;edge.setAttribute('aria-label',`${marker.name} (${marker.edge})`);edge.append(image(markerAsset(marker),'map-edge-image'));square.append(edge);
      }
    }
    if(here){const arrow=image('player','map-player');arrow.style.transform=`rotate(${facing[d.location.facing]??0}deg)`;square.append(arrow);square.setAttribute('aria-label',`現在地 ${cell.x},${cell.y}・${{north:'北',east:'東',south:'南',west:'西'}[d.location.facing]}向き`);}
    grid.append(square);
  }
  viewport.append(grid);section.append(viewport);
  const legend=make('div','map-legend');
  if (d.incidents) {
    const item=make('span','map-legend-item');
    item.append(make('span','incident-glint'),make('span','','光るしるし（通ると高確率で追加報酬）'));
    legend.append(item);
  }
  if(d.systems?.some(s=>s.kind==='air_supply')){
    for(const [type,label] of Object.entries(airLegend)){
      const item=make('span','map-legend-item'),sample=make('span','map-legend-icon map-air-sample');
      sample.append(airIcon(type));item.append(sample,make('span','',label));legend.append(item);
    }
  }
  for(const [id,label,edge] of [['player','現在地'],['floor','踏査済み'],['wall','壁'],['stairs','階段'],['exit','出口'],['clue','手掛かり'],['clue','壁面の手掛かり','east'],['decision','次のイベント'],['chest','宝箱'],['trap','発見した罠（薄い印は解除済み）'],['door-closed','通行不可'],['door-open','扉通行可'],['water','水没'],['torch-lit','点灯'],['torch-unlit','消灯'],['control','仕掛け']]){
    const item=make('span','map-legend-item');let icon;
    if(edge){
      icon=make('span','map-legend-icon map-legend-edge');icon.setAttribute('aria-hidden','true');
      const marker=make('span',`map-edge-marker ${edge}`);marker.append(image(id,'map-edge-image'));icon.append(marker);
    }else icon=image(id,'map-legend-icon');
    item.append(icon,make('span','',label));legend.append(item);
  }
  section.append(legend,make('p','map-note','「？」は未読の説明がある場所に表示します。マスの端の小さい「？」は壁面の調査対象です。そのマスに立ち、印のある壁を向いて調べます。'),make('p','map-note','踏査済みの場所は暗闇でも読めます。光の届くセルは明るい暖色で表示します。'));
  return section;
}
