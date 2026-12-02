import {buffLabels} from './jobs.js';
import {battleVitals} from './battle-playback.js';
const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls??'';if(text!==undefined)e.textContent=text;return e;};
const button=(text,key,fn)=>{const e=make('button','',text);e.type='button';e.dataset.focus=key;e.addEventListener('click',fn);return e;};
const depths=['前衛','中衛','後衛'];
const imageCache=new Map();
export function spritePixels(url){
 if(imageCache.has(url))return imageCache.get(url);
 const promise=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>32){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  if(x1<0)reject(Error('空のスプライト'));else resolve({img,x:x0,y:y0,width:x1-x0+1,height:y1-y0+1});
 };img.onerror=()=>reject(Error('スプライトを読み込めません'));img.src=url;});imageCache.set(url,promise);return promise;
}
export function layoutFrontlineSprites(entries,width,height,{rowScale=[1,.85,.7],overlap=.33}={}){
 const rows=[0,1,2].map(depth=>entries.filter(e=>e.depth===depth).sort((a,b)=>a.lane-b.lane||a.id.localeCompare(b.id)).map(e=>({...e,h:height*.48*rowScale[depth]*(e.scale??1),w:height*.48*rowScale[depth]*(e.scale??1)*e.bounds.width/e.bounds.height})));
 const span=row=>row.reduce((n,e,i)=>n+e.w-(i?overlap*Math.min(e.w,row[i-1].w):0),0),fit=Math.min(1,...rows.filter(r=>r.length).map(r=>(width-20)/span(r)),...rows.flat().map(e=>height*.48*rowScale[e.depth]/e.h));
 return rows.flatMap((row,depth)=>{let left=(width-span(row)*fit)/2;return row.map((e,i)=>{if(i)left-=overlap*Math.min(e.w,row[i-1].w)*fit;const result={...e,left,top:height*([.94,.70,.44][depth])-e.h*fit,width:e.w*fit,height:e.h*fit,z:(2-depth)*100+i};left+=e.w*fit;return result;});});
}
export function renderFrontlineSprites(parent,enemies,positions,options={}){
 const stage=make('div','frontline-stage');stage.setAttribute('aria-label','前衛・中衛・後衛の敵');parent.append(stage);
 for(const depth of [2,1,0]){const row=make('span','frontline-row-label',depths[depth]);row.style.top=`${[87,63,37][depth]}%`;stage.append(row);}
 // The layout sizes cropped silhouettes by height. Keep a low bone pile at ground level.
 const entries=enemies.filter(e=>e.state?e.state!=='removed':e.hp>0||e.feign).map(e=>({
  ...e,...positions[`enemy:${e.id}`],scale:(e.scale??1)*(e.feign ? 0.38 : 1)
 }));
 const canvases=new Map();
 for(const e of entries){const c=make('canvas','frontline-sprite');c.dataset.fx=`enemy:${e.id}`;c.dataset.unit=`enemy:${e.id}`;if(e.pose)c.dataset.slimePose=e.pose;if(e.state==='down'&&!e.feign)c.classList.add('frontline-down');c.setAttribute('role','img');c.setAttribute('aria-label',`${e.name}・${depths[e.depth]}${e.feign?'・'+e.feign:e.state==='down'?'・戦闘不能':''}`);if(options.targets?.includes(`enemy:${e.id}`))c.classList.add('affected');stage.append(c);canvases.set(e.id,c);}
 if(typeof Image==='undefined'){stage.ready=Promise.resolve(stage);return stage;}
 const ready=Promise.all(entries.map(async e=>({...e,bounds:await spritePixels(e.sprite)}))).then(loaded=>{
  const draw=()=>{if(!stage.isConnected)return;const r=stage.getBoundingClientRect(),layout=layoutFrontlineSprites(loaded,r.width,r.height,options);
   for(const e of layout){const c=canvases.get(e.id),b=e.bounds;c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b.img,b.x,b.y,b.width,b.height,0,0,b.width,b.height);Object.assign(c.style,{left:e.left+'px',top:e.top+'px',width:e.width+'px',height:e.height+'px',zIndex:String(e.z)});c.dataset.depth=e.depth;c.dataset.lane=e.lane;c.dataset.sourceRatio=String(b.width/b.height);}
   stage.dataset.ready='true';
  };draw();if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{if(!stage.isConnected)observer.disconnect();else draw();});observer.observe(stage);}return stage;
 }).catch(error=>{stage.dataset.error=error.message;stage.append(make('p','',error.message));});
 stage.ready=ready;return stage;
}
export function frontlineScene(view,parent,m){
 const f=m.battle.frontline;
 parent.classList.add('frontline-field');
 renderFrontlineSprites(parent,m.battle.enemies,f.positions,f.presentation);
 const party=make('div','frontline-party');
 party.setAttribute('aria-label','味方の隊列');party.dataset.fx='party';
 for(const a of m.party){
  const key='actor:'+a.id,unit=f.units.find(u=>u.id===key),rank=unit.depth===0?'前衛':'後衛';
  const card=view.openPanel?button('','character:'+a.id,()=>{
   view.partySelection={...view.partySelection,party:a.id};view.openPanel('party');
  }):make('div');
  card.className='frontline-member';card.dataset.unit=key;card.dataset.depth=unit.depth;
  card.dataset.state=unit.state;card.dataset.fxFallback=key;
  if(m.battle.actorId===a.id)card.setAttribute('aria-current','true');
  const state=unit.state==='removed'?'戦闘離脱':unit.state==='down'?'戦闘不能':[...a.statuses,...buffLabels(a)].join('・');
  const head=make('span','frontline-member-head');
  head.append(view.portrait(a,'frontline-member-portrait'),make('strong','',a.name),make('small','',rank));
  const values=make('span','frontline-member-values');
  values.append(battleVitals(make('span','',`HP ${a.hp}/${a.maxHp}`),key,a),
   battleVitals(make('span','',`MP ${a.mp}/${a.maxMp}`),key,a,'mp'));
  card.append(head,values);
  if(state){card.append(make('span','frontline-member-status',state));card.title=state;}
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
 parent.append(make('h3','battle-menu-title',moving?'移動する段':`${pending.name}の対象`),list);

 const highlight=(targets=[])=>{
  for(const sprite of view.root.querySelectorAll('.frontline-sprite, .frontline-member')){
   sprite.classList.toggle('affected',targets.includes(sprite.dataset.unit));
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
  target.addEventListener('focus',()=>highlight(choice.targets));
  target.addEventListener('pointermove',()=>highlight(choice.targets));
  list.append(target);
 }
 const back=button('戻る','battle:back',()=>view.cancel());
 back.addEventListener('focus',()=>highlight());
 back.addEventListener('pointermove',()=>highlight());
 list.append(back);
}
export function renderFrontlineFormation(view,parent,m){
 const section=make('section','panel-content frontline-formation');section.append(make('h2','','味方の前衛・後衛'),make('p','','人物ごとに段を選びます。左右順は範囲攻撃の補助設定です。Gridの陣形は変更しません。'));
 for(const a of m.party){const p=m.frontlineFormation[a.id],row=make('div','frontline-formation-person');row.append(make('strong','',a.name));
  for(const [depth,name] of ['前衛','後衛'].entries()){const b=button(name,`front-formation:${a.id}:${depth}`,()=>{view.act({type:'party.frontline.set',actor:a.id,depth,lane:p.lane});view.root.querySelector(`[data-focus="front-formation:${a.id}:${depth}"]`)?.focus();});b.disabled=!m.frontlineFormationEditable;b.setAttribute('aria-pressed',String(p.depth===depth));row.append(b);}
  const label=make('label','','左右順 '),select=make('select');select.setAttribute('aria-label',`${a.name}の左右順`);for(let lane=0;lane<5;lane++){const o=make('option','',String(lane+1));o.value=String(lane);select.append(o);}select.value=p.lane;select.disabled=!m.frontlineFormationEditable;select.addEventListener('change',()=>view.act({type:'party.frontline.set',actor:a.id,depth:p.depth,lane:Number(select.value)}));label.append(select);row.append(label);section.append(row);
 }section.append(button('隊の状態へ戻る','front-formation:back',()=>{view.frontlineFormationOpen=false;view.render(m);}));parent.append(section);
}
