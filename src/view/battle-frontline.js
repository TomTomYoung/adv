import {battleMarker} from './battle-marker.js';
import {buffLabels} from './jobs.js';
import {battleVitals} from './battle-playback.js';
const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls??'';if(text!==undefined)e.textContent=text;return e;};
const button=(text,key,fn)=>{const e=make('button','',text);e.type='button';e.dataset.focus=key;e.addEventListener('click',fn);return e;};
const depths=['前衛','中衛','後衛'];
const rowGround=[.94,.70,.44];
const byLane=(a,b)=>a.lane-b.lane||a.id.localeCompare(b.id);
const imageCache=new Map();
export function spritePixels(url){
 if(imageCache.has(url))return imageCache.get(url);
 const promise=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>32){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  if(x1<0)reject(Error('空のスプライト'));else resolve({img,x:x0,y:y0,width:x1-x0+1,height:y1-y0+1});
 };img.onerror=()=>reject(Error('スプライトを読み込めません'));img.src=url;});imageCache.set(url,promise);return promise;
}
export function layoutFrontlineSprites(entries,width,height,{rowScale=[1,.85,.7],overlap=.33,leftInset=0}={}){
 const rows=[0,1,2].map(depth=>entries.filter(e=>e.depth===depth).sort(byLane).map(e=>({...e,h:height*.48*rowScale[depth]*(e.scale??1),w:height*.48*rowScale[depth]*(e.scale??1)*e.bounds.width/e.bounds.height})));
 const span=row=>row.reduce((n,e,i)=>n+e.w-(i?overlap*Math.min(e.w,row[i-1].w):0),0),fit=Math.min(1,...rows.filter(r=>r.length).map(r=>Math.max(0,width-leftInset-20)/span(r)),...rows.flat().map(e=>height*.48*rowScale[e.depth]/e.h));
 return rows.flatMap((row,depth)=>{let left=Math.max(leftInset+10,(width-span(row)*fit)/2);return row.map((e,i)=>{if(i)left-=overlap*Math.min(e.w,row[i-1].w)*fit;const result={...e,left,top:height*rowGround[depth]-e.h*fit,width:e.w*fit,height:e.h*fit,z:(2-depth)*100+i};left+=e.w*fit;return result;});});
}
export function renderFrontlineSprites(parent,enemies,positions,options={},enemyCard){
 const stage=make('div','frontline-stage');stage.setAttribute('aria-label','前衛・中衛・後衛の敵');parent.append(stage);
 // The layout sizes cropped silhouettes by height. Keep a low bone pile at ground level.
 const entries=enemies.filter(e=>e.state?e.state!=='removed':e.hp>0||e.feign).map(e=>({
  ...e,...positions[`enemy:${e.id}`],scale:(e.scale??1)*(e.feign ? 0.38 : 1)
 }));
 const ranks=[];
 for(const depth of [2,1,0]){
  const rank=make('div','frontline-rank');
  rank.dataset.depth=String(depth);rank.style.bottom=`${(1-rowGround[depth])*100}%`;
  rank.setAttribute('role','group');rank.setAttribute('aria-label',depths[depth]);
  rank.append(make('span','frontline-row-label',depths[depth]));
  if(enemyCard){
   const cards=make('div','frontline-rank-cards');
   cards.dataset.scroll='enemy-rank:'+depth;
   const row=entries.filter(e=>e.depth===depth).sort(byLane);
   for(const enemy of row)cards.append(enemyCard(enemy));
   rank.append(cards);
  }
  stage.append(rank);ranks.push(rank);
 }
 const canvases=new Map(),markers=new Map();
 for(const e of entries){const c=make('canvas','frontline-sprite');c.dataset.fx=`enemy:${e.id}`;c.dataset.unit=`enemy:${e.id}`;if(e.pose)c.dataset.slimePose=e.pose;if(e.marker?.kind==='smoke')c.dataset.smoke='true';if(e.state==='down'&&!e.feign)c.classList.add('frontline-down');c.setAttribute('role','img');c.setAttribute('aria-label',`${e.name}・${depths[e.depth]}${e.feign?'・'+e.feign:e.state==='down'?'・戦闘不能':''}`);if(options.targets?.includes(`enemy:${e.id}`))c.classList.add('affected');stage.append(c);canvases.set(e.id,c);
  const marker=battleMarker(e);if(marker){stage.append(marker);markers.set(e.id,marker);}}
 if(typeof Image==='undefined'){stage.ready=Promise.resolve(stage);return stage;}
 const ready=Promise.all(entries.map(async e=>({...e,bounds:await spritePixels(e.sprite)}))).then(loaded=>{
  const draw=()=>{if(!stage.isConnected)return;const r=stage.getBoundingClientRect();
   const leftInset=enemyCard?Math.max(...ranks.map(rank=>rank.offsetWidth)):0;
   const layout=layoutFrontlineSprites(loaded,r.width,r.height,{...options,leftInset});
   for(const e of layout){const c=canvases.get(e.id),b=e.bounds;c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b.img,b.x,b.y,b.width,b.height,0,0,b.width,b.height);Object.assign(c.style,{left:e.left+'px',top:e.top+'px',width:e.width+'px',height:e.height+'px',zIndex:String(e.z)});const marker=markers.get(e.id);
    if(marker)Object.assign(marker.style,{left:(e.left+e.width/2)+'px',top:Math.max(0,e.top)+'px',zIndex:String(310+e.z)});
    c.dataset.depth=e.depth;c.dataset.lane=e.lane;c.dataset.sourceRatio=String(b.width/b.height);}
   stage.dataset.ready='true';
  };draw();if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{if(!stage.isConnected)observer.disconnect();else draw();});observer.observe(stage);}return stage;
 }).catch(error=>{stage.dataset.error=error.message;stage.append(make('p','',error.message));});
 stage.ready=ready;return stage;
}
function memberCard(view,actor,depth,status,focus,onClick){
 const key='actor:'+actor.id;
 const card=onClick?button('',focus,onClick):make('div');
 card.className='frontline-member';
 card.dataset.unit=key;
 card.dataset.depth=depth;
 const head=make('span','frontline-member-head');
 head.append(view.portrait(actor,'frontline-member-portrait'),make('strong','',actor.name),make('small','',depth===0?'前衛':'後衛'));
 const values=make('span','frontline-member-values');
 const lamps=make('span','lamp-fuel',(actor.lamps??[]).join(' ／ ')||'灯具なし');
 lamps.title=lamps.textContent;
 values.append(battleVitals(make('span','',`HP ${actor.hp}/${actor.maxHp}`),key,actor),
  battleVitals(make('span','',`MP ${actor.mp}/${actor.maxMp}`),key,actor,'mp'),lamps);
 card.append(head,values);
 if(status){card.append(make('span','frontline-member-status',status));card.title=status;}
 return card;
}
export function frontlineScene(view,parent,m){
 const f=m.battle.frontline;
 parent.classList.add('frontline-field');
 renderFrontlineSprites(parent,m.battle.enemies,f.positions,f.presentation,enemy=>view.enemyVitalsCard(enemy));
 const party=make('div','frontline-party');
 party.setAttribute('aria-label','味方の隊列');party.dataset.fx='party';
 for(const a of m.party){
  const key='actor:'+a.id,unit=f.units.find(u=>u.id===key);
  const status=unit.state==='removed'?'戦闘離脱':unit.state==='down'?'戦闘不能':[...a.statuses,...buffLabels(a)].join('・');
  const card=memberCard(view,a,unit.depth,status,'character:'+a.id,view.openPanel?()=>{
   view.partySelection={...view.partySelection,party:a.id};view.openPanel('party');
  }:null);
  card.dataset.state=unit.state;card.dataset.fxFallback=key;
  if(m.battle.actorId===a.id)card.setAttribute('aria-current','true');
  party.append(card);
 }
 parent.append(party);
}
export function renderFrontlineControls(view,parent,m){
 const pending=view.pendingBattleAction, moving=pending.intent.action==='move';
 const entry=pending.intent.action==='item'
  ? m.battle.items.find(item=>item.id===pending.intent.item)
  : m.battle.skills.find(skill=>skill.id===pending.intent.skill);
 const choices=moving ? m.battle.frontline.moves : entry?.choices??[];
 const list=make('div','battle-targets frontline-targets');
 list.setAttribute('aria-label',moving?'移動する段':`${pending.name}の対象`);
 parent.append(list);

 const highlight=(targets=[],aim)=>{
  for(const unit of view.root.querySelectorAll('.frontline-sprite, .frontline-member, .frontline-rank .battle-vitals-card')){
   unit.classList.toggle('affected',targets.includes(unit.dataset.unit));
   if(unit.dataset.unit===aim&&unit.classList.contains('battle-vitals-card')){
    const strip=unit.parentElement,card=unit.getBoundingClientRect(),area=strip.getBoundingClientRect();
    if(card.left<area.left)strip.scrollLeft+=card.left-area.left;
    else if(card.right>area.right)strip.scrollLeft+=card.right-area.right;
   }
  }
 };
 for(const choice of choices){
  const target=button(choice.name,`front:choice:${choice.id}`,()=>{
   if(!choice.enabled||view.pendingBattleAction!==pending)return;
   view.pendingBattleAction=null;
   view.battleMenu=null;
   view.act({...pending.intent,...(moving?{to:{depth:choice.depth}}:{target:choice.id})});
  });
  target.className='battle-target';
  target.disabled=!choice.enabled;
  const detail=[];
  if(!choice.enabled)detail.push(choice.reason);
  else if(!moving){
   if(choice.requiredRange!=null)detail.push(`必要射程 ${choice.requiredRange}`);
   if(choice.targetNames.length && (choice.targets.length>1||choice.targets[0]!==choice.id)){
    const label=entry.selection==='random_distinct'?'抽選候補':'効果対象';
    detail.push(`${label}：${choice.targetNames.join('・')}`);
   }
  }
  if(detail.length)target.append(make('small','frontline-choice-info',detail.join(' ／ ')));
  target.addEventListener('focus',()=>highlight(choice.targets,choice.id));
  target.addEventListener('pointermove',()=>highlight(choice.targets,choice.id));
  list.append(target);
 }
 const back=button('戻る','battle:back',()=>view.cancel());
 back.addEventListener('focus',()=>highlight());
 back.addEventListener('pointermove',()=>highlight());
 list.append(back);
}
export function renderFrontlineFormation(view,parent,m){
 const section=make('section','panel-content frontline-formation frontline-field');
 const {frontlineFormation:positions,frontlineFormationEditable:editable}=m;
 const actor=m.party.find(a=>a.id===view.frontlineFormationActor)??m.party[0];
 section.append(make('h2','','味方の隊列'),make('p','',editable?'カードを選んで前衛・後衛を変更できます。':'戦闘中は開始隊列を変更できません。'));
 const party=make('div','frontline-party formation-preview');
 party.dataset.scroll='formation-preview';
 party.setAttribute('aria-label','戦闘開始時の味方の隊列');
 section.append(party);
 for(const a of m.party){
  const key='front-formation:actor:'+a.id;
  const card=memberCard(view,a,positions[a.id].depth,a.hp<=0?'戦闘不能':'',key,()=>{
   view.frontlineFormationActor=a.id;view.render(m);
   view.root.querySelector(`[data-focus="${key}"]`)?.focus();
  });
  card.dataset.state=a.hp<=0?'down':'alive';
  card.setAttribute('aria-pressed',String(a===actor));
  party.append(card);
 }
 if(actor){
  const pos=positions[actor.id];
  const controls=make('div','formation-controls');
  controls.append(make('h3','',actor.name));
  const set=(depth,lane,key)=>{
   view.act({type:'party.frontline.set',actor:actor.id,depth,lane});
   view.root.querySelector(`[data-focus="${key}"]`)?.focus();
  };
  const ranks=make('div','formation-rank-options');
  for(const [depth,name] of ['前衛','後衛'].entries()){
   const key=`front-formation:${actor.id}:${depth}`;
   const occupied=m.party.filter(a=>a!==actor&&positions[a.id].depth===depth).map(a=>positions[a.id].lane);
   const lane=[0,1,2,3,4].filter(n=>!occupied.includes(n)).sort((a,b)=>Math.abs(a-pos.lane)-Math.abs(b-pos.lane)||a-b)[0]??pos.lane;
   const other=m.party.find(a=>a!==actor&&positions[a.id].depth===depth&&positions[a.id].lane===lane);
   const b=button(other?`${name}（${other.name}と交代）`:name,key,()=>set(depth,lane,key));
   b.disabled=!editable;b.setAttribute('aria-pressed',String(pos.depth===depth));ranks.append(b);
  }
  const label=make('div','formation-lane');
  const select=make('select'),key='select:範囲攻撃の左右位置';
  select.setAttribute('aria-label','範囲攻撃の左右位置');
  for(let lane=0;lane<5;lane++){
   const other=m.party.find(a=>a!==actor&&positions[a.id].depth===pos.depth&&positions[a.id].lane===lane);
   const option=make('option','',other?`${lane+1}（${other.name}と交換）`:String(lane+1));
   option.value=String(lane);select.append(option);
  }
  select.value=String(pos.lane);select.disabled=!editable;
  select.addEventListener('change',()=>set(pos.depth,Number(select.value),key));label.append(select);
  const order=make('div','formation-rank-options');
  const index=m.party.indexOf(actor);
  for(const [direction,text,available] of [['up','左へ',index>0],['down','右へ',index<m.party.length-1]]){
   const key=`front-formation:order:${direction}`;
   const b=button(text,key,()=>{
    view.act({type:'party.order',group:'party',actor:actor.id,direction});
    view.root.querySelector(`[data-focus="front-formation:actor:${actor.id}"]`)?.focus();
   });
   b.disabled=!editable||!available;b.setAttribute('aria-label',actor.name+'のカードを'+text);order.append(b);
  }
  controls.append(ranks,order,label);section.append(controls);
 }
 section.append(button('隊の状態へ戻る','front-formation:back',()=>{view.frontlineFormationOpen=false;view.render(m);}));
 parent.append(section);
}
