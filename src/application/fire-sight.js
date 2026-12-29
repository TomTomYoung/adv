import {artificial,placed,explainFire} from '../core/fire-sites.js';
import {floorBattlePool} from '../core/battle-modes.js';
import {siteFire,hasLamp,mirrorForecast,oilPool,underwater} from '../core/flame.js';
import {currentFires,trip,delta,spec,persistent,running,same,airPockets,oilsNow} from '../core/flame.js';
import {trapDisabled,trapsOnFloor} from '../core/scouting.js';
import {occurrencePolicy} from '../core/event-occurrence.js';
import {activeFireHazards} from '../core/fire-hazards.js';
import {connectionSide} from '../core/systems/map-connections.js';
import {permission,costProblem} from '../core/jobs.js';
import {lightReaches} from '../core/light-geometry.js';
import {fireContext} from '../core/systems/fire-network.js';
import {dungeonTile} from '../core/dungeons.js';

const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const direction=(a,b)=>[b.y<a.y?'北':b.y>a.y?'南':'',b.x<a.x?'西':b.x>a.x?'東':''].join('');
export function paths(g,start,goals){
  const queue=[start],parent=new Map([[start.x+','+start.y,null]]),map=g.data.maps[start.map];
  const targets=new Set(goals.map(t=>t.x+','+t.y));
  if(!targets.size)return [];
  for(const p of queue){
    if(targets.has(p.x+','+p.y)){
      const steps=[];for(let q=p;q;q=parent.get(q.x+','+q.y))steps.push(q);
      return steps.reverse();
    }
    for(const [dx,dy] of Object.values(delta)){
      const x=p.x+dx,y=p.y+dy,k=x+','+y;
      if(parent.has(k)||!g.walkable(map,x,y,p.z))continue;
      parent.set(k,p);queue.push({map:start.map,x,y,z:p.z});
    }
  }
  return [];
}
export function fireSight(g,terrain){
  const {data:d,state:s}=g,p=s.location,marks=[],notes=[],views=[];
  const here=q=>q?.map===p.map,known=q=>s.discovered[q.map]?.includes(q.x+','+q.y);
  function mark(q,glyph,label,color='#ffd67b'){
    if(here(q))marks.push({x:q.x,y:q.y,glyph,label,color});
  }
  function preview(q,r,title,extra=[]){
    const map=d.maps[q.map];if(!map)return;
    const tiles=[];
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
      const a=q.x+x,b=q.y+y,center=!x&&!y,t=map.tiles[b]?.[a];
      const object=map.objects.find(o=>o.x===a&&o.y===b);
      const v=center?'着':!t||!lightReaches(map.tiles,{},q,a,b)?'':extra.some(u=>u.x===a&&u.y===b)?'罠':t==='#'?'壁':object?.kind==='chest'?'宝':'床';
      tiles.push(v);
    }
    views.push({title:title+' ／ '+map.name+'（'+q.x+', '+q.y+'）',side:r*2+1,tiles});
  }
  const ids=oilsNow(s),on=n=>ids.has(n),m=g.map(),a=spec(d,s),r=running(s),saved=persistent(s,m.dungeon),[dx,dy]=delta[p.facing]??[0,0];
  const lit=q=>here(q)&&terrain.lighting?.levels?.[q.y]?.[q.x]>0;
  const front=q=>here(q)&&q.x===p.x+dx&&q.y===p.y+dy;
  if(on(7)||on(8)||on(10))for(const q of a.garden?.plots??[]){
    if(!lit(q))continue;
    const v=saved.garden.plants[q.id];
    if(on(7)&&v&&v.age>=a.garden.species[v.species].growth)mark(q,'穫','収穫できる');
    if(on(8))for(const t of q.terrain.bridge??[])mark(t,'橋','根橋草の渡り先','#9ee88a');
    if(on(10)&&q.terrain.vine&&v?.species==='stair_vine')preview(q.terrain.vine,2,'階渡りツタ');
  }
  if(on(10)||on(24)||on(13)){
    for(const link of a.connections?.links??[]){
      const side=connectionSide(link,p.map);if(!side||!lit(side.from))continue;
      if(on(13)&&front(side.from)&&link.condition!==undefined&&!g.value(link.condition))notes.push('炎が横に揺れる。'+link.name);
      if(on(10)&&link.kind==='stairs'||on(24)&&/lift|elevator|昇降/.test(link.kind+link.name))preview(side.to,2,link.name);
    }
    if(on(10))for(const o of m.objects.filter(o=>o.kind==='stairs'&&lit({...o,map:p.map}))){
      const target=d.scripts[o.script]?.commands.find(c=>c.op==='map.teleport');
      if(target)preview(target,2,o.name);
    }
  }
  if([9,16,27,34].some(on))for(const t of trapsOnFloor(d,s)){
    const k=t.trap.kind,near=dist(p,t)===1;
    if(on(27)&&s.scouting?.traps[t.key]?.discovered){
      const max=occurrencePolicy(d.cellEvents[t.event]).maxCount,left=trapDisabled(s,t.key)?0:max===null?'無制限':Math.max(0,max-(s.events[t.key]??0));
      mark(t,left==='無制限'?'∞':String(left),'残り '+left);notes.push('罠（'+t.x+', '+t.y+'）残り '+left);
    }
    if(trapDisabled(s,t.key))continue;
    if(on(9)&&near&&['needle','arrow'].includes(k))mark(t,'！','針・矢の罠','#ff645b');
    if(on(16)&&lit(t)&&k==='pit')mark(t,'○','落とし穴','#fff');
    if(on(34)&&near&&['rockfall','cave_in'].includes(k))notes.push('炎が'+direction(p,t)+'に傾く。落石注意。');
  }
  if(on(22))for(const h of d.dungeons[m.dungeon]?.hazards??[])for(const t of h.points){
    if(h.kind==='water_leak'&&here(t)&&dist(p,t)<=3&&activeFireHazards(d,s,t).includes(h))mark(t,'水','漏水','#74dfff');
  }
  if(on(13)||on(29)||on(48))for(const wall of a.walls?.walls??[]){
    if(!lit(wall)||saved.walls.broken.includes(wall.id))continue;
    if(on(13)&&front(wall))notes.push('隙間風で炎が横に揺れる。正面に抜け道。');
    if(on(29)){
      const ready=wall.items.some(i=>s.inventory[i]>0)||wall.abilities.some(k=>s.members.some(id=>permission(d,s,id,k,'wall.break')&&!costProblem(d,s,id,d.fieldAbilities[k])));
      mark(wall,'裂',wall.name,ready?'#ffcb48':'#abc2d9');
    }
    if(on(48)&&front(wall))for(let i=1;i<=3;i++){
      const x=wall.x+dx*i,y=wall.y+dy*i;
      if(!m.tiles[y]?.[x])break;
      const chest=m.objects.some(o=>o.kind==='chest'&&o.x===x&&o.y===y),solid=dungeonTile(d,s,m,x,y)==='#';
      mark({map:p.map,x,y},chest?'宝':solid?'壁':'道','壁の裏');if(solid)break;
    }
  }
  if(on(24)||on(26))for(const q of a.power?.devices??[]){
    if(on(24)&&q.destination&&lit(q))preview(q.destination,2,q.name);
    if(on(26)&&here(q)&&a.power.controls.some(c=>lit(c)&&c.id===q.circuit)&&!saved.power.disconnected.includes(q.id)){
      const turnOn=!saved.power.circuits.includes(q.circuit);
      mark(q,turnOn?'通':'停',q.name+' 切替後 '+(turnOn?'通電':'停止'),q.kind==='guardian'?'#ff8275':'#ffd67b');
    }
  }
  for(const v of currentFires(s))if(v.flame?.oil===32)for(const t of v.flame.trail??[])mark(t,'·','足跡');
  if(on(33))for(const c of a.water?.controls??[])if(lit(c)&&!saved.water.controls[c.id]){
    for(const z of a.water.zones.filter(z=>z.control===c.id)){
      const points=s.discovered[z.map]??[];
      if(points.length)views.push({title:d.maps[z.map].name+' ／ 切替後に水没',side:d.maps[z.map].tiles[0].length,
        tiles:d.maps[z.map].tiles.flatMap((row,y)=>[...row].map((t,x)=>t==='.'&&points.includes(x+','+y)?'╱':''))});
    }
  }
  if(on(36))for(const mirror of a.mirrors?.portals??[])if(lit(mirror)){
    const q=a.mirrors.portals.find(z=>z.id===mirror.destination);preview(q,4,mirror.name,trapsOnFloor(d,s,q.map).filter(t=>dist(q,t)===1));
  }
  if(on(37))for(const book of a.library?.books??[])if(lit(book))for(const gate of a.library.gates)if(gate.ability===book.skill&&!saved.library.opened.includes(gate.id)){
    mark(gate,'扉',book.name+'で開く');notes.push(book.name+' → '+gate.name+'（'+gate.x+', '+gate.y+'）');
  }
  if(on(40)&&a.terrain?.controls.some(lit))for(const phase of a.terrain.states)if(phase.id!==saved.terrain.phase)
    for(const q of phase.tiles)mark(q,q.tile==='.'?'開':'閉',phase.name);
  if(on(47)||on(58)&&r.air?.air<=10){
    const targets=airPockets(d,s).filter(q=>here(q)&&(on(58)||known(q))),path=paths(g,p,targets);
    if(path.length){
      const steps=path.slice(1,-1).filter(q=>a.air.water.some(t=>same(t,q))).length;
      const coral=siteFire(s,27);
      const need=steps*a.air.perStep-(coral?Math.floor((steps+(coral.flame.bubbles??0))/4):0);
      notes.push('空気補給まで '+(path.length-1)+'歩 ／ 必要な空気 '+need);
      if(on(58)&&r.air.air<=10)for(const q of path.slice(1))mark(q,'息','水夫の案内','#74dfff');
    }else notes.push('既知の空気補給地点なし');
  }
  if(on(52)||on(53)){
    const context=fireContext(d,s);
    const unlit=(context?.spec.fixtures??[]).filter(f=>here(f)&&!context.persistent.fixtures[f.id].lit);
    for(const q of artificial.filter(here)){
      const v=placed(s,q.n);
      if(!v||v.lit)continue;
      unlit.push(q);
      if(on(53)&&lit(q)&&v.expired)notes.push(q.name+'の残り火 ／ '+explainFire(v.expired));
    }
    if(on(52))for(const t of paths(g,p,unlit).slice(1))mark(t,'·','巡灯夫の足跡');
    if(on(53))for(const f of unlit.filter(lit)){
      const expired=context?.persistent.fixtures[f.id]?.expired;
      if(expired)notes.push(f.name+'の残り火 ／ '+context.spec.effects[expired.effect].name);
    }
  }
  if(on(59)&&here(trip(s).entry)){
    const entry=trip(s).entry,path=paths(g,p,[entry]);
    notes.push('★ この階の入口 '+(direction(p,entry)||'現在地')+' '+(path.length?(path.length-1)+'歩':'経路なし'));
    mark(entry,'★','入口');
  }
  if(siteFire(s,22))for(const link of a.connections?.links??[]){
    const side=connectionSide(link,p.map);
    if(!side||!lit(side.from))continue;
    const zone=a.water?.zones?.find(q=>q.map===side.to.map);
    if(!zone||!saved.water.controls[zone.control])continue;
    for(const c of a.water.controls.filter(q=>q.id===zone.control)){
      mark(c,'排',c.name,'#8ddfff');
      notes.push(c.name+' ／ '+d.maps[c.map].name+'（'+c.x+', '+c.y+'）');
    }
  }
  if(hasLamp(s,1))for(const q of Object.values(trip(s).knots??{}))if(here(q)){
    const ways=Object.values(delta).filter(([x,y])=>m.tiles[q.y+y]?.[q.x+x]==='.').length;
    mark(q,ways>=3?({'北':'↑','南':'↓','西':'←','東':'→'})[direction(q,q.from)]??'結':'•','道糸 ／ 初めに来た側 '+direction(q,q.from));
  }
  if(hasLamp(s,3))for(const q of a.walls?.walls??[])if(front(q)&&!saved.walls.broken.includes(q.id)){
    const x=q.x+dx,y=q.y+dy,through=m.tiles[y]?.[x]==='.'&&Object.values(delta).some(([u,v])=>(x+u!==q.x||y+v!==q.y)&&m.tiles[y+v]?.[x+u]==='.');
    notes.push(through?'カン、カン。壁の裏は通路。':'カン。壁の裏は行き止まり。');
  }
  if(hasLamp(s,4))for(const q of a.garden?.plots??[])if(lit(q)){
    const species=Object.values(a.garden.species).filter(v=>!v.terrain||q.terrain[v.terrain]);
    for(const v of species){
      const rows=[];
      for(let y=-v.radius;y<=v.radius;y++)for(let x=-v.radius;x<=v.radius;x++)
        rows.push(x===0&&y===0?'種':Math.abs(x)+Math.abs(y)<=v.radius&&m.tiles[q.y+y]?.[q.x+x]==='.'?'効':'');
      views.push({title:q.name+' ／ '+v.name+' '+v.growth+'行動',tiles:rows,side:v.radius*2+1});
    }
    notes.push(q.name+' '+species.map(v=>v.name+' '+v.growth+'行動').join('・'));
  }
  if(hasLamp(s,5))for(const q of a.mirrors?.portals??[])if(lit(q)){
    const map=d.maps[a.mirrors.portals.find(t=>t.id===q.destination).map];
    const pool=oilPool(d,s,floorBattlePool(d,s,map),map.encounter);
    const enc=trip(s).forecast?.[map.id]??mirrorForecast(d,s,map,pool);
    notes.push(q.name+' ／ '+(pool?.length?d.encounters[enc].enemies.map(id=>d.enemies[id].name).join('・'):'魔物の影なし'));
  }
  if(hasLamp(s,7)&&r.market?.escort)notes.push('護衛 '+r.market.escort+'歩　'+'●'.repeat(Math.ceil(r.market.escort/5)));
  if(hasLamp(s,8)&&r.air){
    const next={map:p.map,x:p.x+dx,y:p.y+dy};
    if(underwater(d,s,next)){
      const bubble=siteFire(s,27)?.flame.bubbles===3?1:0;
      const air=r.air.air-a.air.perStep+bubble-(s.firecraft?.sealed?0:a.air.perBattle);
      notes.push('前進後の水中戦　安全に戦えるのは '+Math.max(0,Math.floor((air-1)/(siteFire(s,18)?1:a.air.perRound)))+'巡');
    }else notes.push(airPockets(d,s).some(q=>same(q,next))?'正面で空気を補給できる':'正面は水中の通路ではない');
  }
  if(hasLamp(s,10)){
    const targets=(a.connections?.links??[]).map(link=>connectionSide(link,p.map)).filter(side=>side&&same(side.from,p)).map(side=>side.to.map);
    for(const o of m.objects.filter(o=>o.x===p.x&&o.y===p.y&&['stairs','exit'].includes(o.kind))){
      const q=d.scripts[o.script]?.commands.find(c=>c.op==='map.teleport');if(q)targets.push(q.map);
    }
    for(const map of new Set(targets))if(s.discovered[map]){
      const count=kind=>d.maps[map].objects.filter(o=>o.kind===kind&&!s.events[map+'/'+o.id]).length;
      notes.push(d.maps[map].name+' ／ 未開封の宝箱 '+count('chest')+'・未使用の泉 '+count('fountain'));
    }
  }
  return {marks,notes,views};
}
