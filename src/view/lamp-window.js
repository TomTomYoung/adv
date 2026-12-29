import {focusButton} from './focus.js';

function make(tag,cls,text){
  const e=document.createElement(tag);e.className=cls;
  if(text!==undefined)e.textContent=text;
  return e;
}
function button(label,key,click,disabled=false){
  const b=make('button','',label);
  b.type='button';b.dataset.focus='lamp:'+key;b.disabled=disabled;
  b.addEventListener('click',event=>{
    if(!b.disabled&&!(event.detail>1))click(b);
  });
  return b;
}

function lampCard(lamp,select){
  const b=button('','select:'+lamp.id,select);
  b.className='lamp-row';b.dataset.lamp=String(lamp.id);b.dataset.lit=String(lamp.lit);
  const state=make('span','lamp-state',lamp.lit?'点灯':'消灯');
  const line=make('span','lamp-gauge'),meter=make('span','lamp-track'),fill=make('span','lamp-fill');
  meter.setAttribute('role','meter');meter.setAttribute('aria-label','燃料');
  meter.setAttribute('aria-valuenow',String(lamp.fuel));meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(lamp.capacity));
  fill.style.width=100*lamp.fuel/lamp.capacity+'%';meter.append(fill);
  if(lamp.fuel<10)line.classList.add('lamp-low');
  line.append(meter,make('span','lamp-count','燃料 '+lamp.fuel+' / '+lamp.capacity));
  b.append(make('strong','',lamp.name),state,line);
  return b;
}

export function lampWindow(model,run,dismiss,selection,feedback,portrait){
  const {rows,carriers,reserve,bottles,ember}=model.lampPanel;
  const overlay=make('div','map-overlay lamp-overlay'),panel=make('section','map-dialog lamp-dialog');
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','lamp-heading');
  const header=make('header','map-dialog-header'),title=make('h2','','灯具の管理');
  title.id='lamp-heading';
  const close=button('閉じる','close',dismiss);close.className='map-dialog-close';
  header.append(title,make('span','lamp-brightness',model.dungeon?'現在地の光量 '+(model.dungeon.lighting?.current??0)+'/'+(model.dungeon.lighting?.max??8):'町での準備'));
  const content=make('div','lamp-content'),summary=make('aside','lamp-summary'),roster=make('div','lamp-roster');
  const stock=make('div','lamp-stock');
  stock.append(make('span','','予備油 '+reserve),make('span','','予備灯油 '+bottles+'瓶'),make('span','lamp-ember','種火　'+(ember??'なし')));
  roster.setAttribute('aria-label','持ち主を選ぶ');summary.append(roster,stock);
  const stage=make('div','lamp-stage'),body=make('div','lamp-body'),actions=make('div','lamp-actions'),detail=make('section','lamp-detail');
  body.setAttribute('aria-label','灯具を選ぶ');actions.setAttribute('aria-label','操作とスキル');
  detail.setAttribute('aria-live','polite');
  const work=make('div','lamp-work');work.append(actions,detail);stage.append(body,work);
  const note=make('div','lamp-result');note.setAttribute('role','status');
  const footer=make('footer','lamp-footer');footer.append(note,close);
  content.append(summary,stage);panel.append(header,content,footer);overlay.append(panel);

  // Only the choice of owner and physical lamp survives a dispatch. A pending
  // skill or bottle is never executed by rebuilding or leaving the panel.
  let trigger=null,previousPage=null;
  function resetDetail(){
    trigger=null;previousPage=null;detail.replaceChildren();
    for(const b of actions.querySelectorAll('button'))b.setAttribute('aria-pressed','false');
  }
  function overview(lamp){
    resetDetail();
    if(!lamp)return;
    const info=make('div','lamp-info');
    info.append(make('h3','',lamp.effect??'消灯中'));
    if(lamp.intrinsic)info.append(make('p','','この灯具で点火　'+lamp.intrinsic));
    if(lamp.nextOil)info.append(make('p','lamp-user','次の点火　'+lamp.nextOil));
    if(lamp.description)info.append(make('p','',lamp.description));
    if(lamp.guard)info.append(make('p','lamp-protection','消火防止　あと'+lamp.guard+'回'));
    const hints=[];
    if(lamp.shared)hints.push('「渡す」で使う隊員を選んでください。');
    else{
      if(!model.dungeon)hints.push('町では給油と受け渡しができます。');
      if(!lamp.lit&&!lamp.fuel)hints.push('点灯するには給油してください。');
      if(lamp.toggle?.reason)hints.push(lamp.toggle.reason);
      if(lamp.fuel<lamp.capacity&&!lamp.oils.length)hints.push('予備灯油がありません。');
      if(lamp.oils.length&&lamp.oils.every(o=>o.reason))hints.push(lamp.oils[0].reason);
      if(lamp.lit&&lamp.effect!=='普通の火')hints.push(lamp.nextOil==='普通の油'?'普通の火を起こすには一度消灯します。':'継ぎ足しでは現在の火の効果は変わりません。');
    }
    if(hints.length)info.append(make('p','lamp-reasons',hints.join('　')));
    detail.append(info);
  }
  function cancel(){
    if(previousPage){previousPage();return true;}
    if(!trigger)return false;
    const previous=trigger;
    overview(rows.find(l=>l.id===selection.lamp));
    focusButton(previous);return true;
  }
  function preview(b,heading){
    resetDetail();trigger=b;b.setAttribute('aria-pressed','true');
    const bar=make('div','lamp-detail-heading'),back=button('戻る','back',cancel);
    bar.append(make('h3','',heading),back);
    const list=make('div','lamp-options');detail.append(bar,list);
    note.textContent='';
    return list;
  }
  function openBook(origin,section,restore){
    const list=preview(origin,section??'油と採集');
    const all=model.lampPanel.workshop??[],views=model.dungeon?.fireSight?.views??[];
    const sections=[...new Set(all.map(row=>row.section))];
    if(views.length)sections.unshift('火に映る地図');
    sections.sort((a,b)=>Number(b==='足元の火台')-Number(a==='足元の火台'));
    let focused;
    if(!section){
      for(const name of sections){
        const b=button(name,'group:'+name,()=>openBook(origin,name));
        list.append(b);if(name===restore)focused=b;
      }
    }else{
      previousPage=()=>openBook(origin,null,section);
      if(section==='火に映る地図')for(const v of views){
        list.append(make('strong','',v.title));
        const grid=make('div','fire-map');
        grid.style.gridTemplateColumns='repeat('+v.side+',minmax(0,1fr))';
        for(const tile of v.tiles){
          const sq=make('span','',tile);sq.dataset.terrain=tile;grid.append(sq);
        }
        list.append(grid);
      }
      for(const row of all.filter(r=>r.section===section)){
        const b=button(row.label,'recipe:'+row.key,()=>{
          const info=preview(origin,row.label);
          previousPage=()=>openBook(origin,section,row.key);
          info.append(make('p','',row.description));
          if(row.reason&&row.reason!==row.description&&!row.description.includes(row.reason))info.append(make('p','lamp-reasons',row.reason));
          const execute=button(row.reason?'条件未達':'実行','craft',()=>{
            run({...row.intent,lamp:selection.lamp},origin.dataset.focus);
          },!!row.reason);
          execute.className='lamp-execute';detail.append(execute);
          focusButton(execute.disabled?detail.querySelector('button'):execute);
        });
        if(row.reason)b.append(make('small','','入手方法・条件を見る'));
        list.append(b);if(restore===row.key)focused=b;
      }
    }
    focusButton(focused??list.querySelector('button')??detail.querySelector('button'));
  }
  const book=button(model.lampPanel.workshop?.some(r=>r.section==='足元の火台')?'足元の火台・油':'油と採集','book',b=>openBook(b));
  book.className='lamp-book';summary.append(book);
  function showActions(lamp){
    selection.lamp=lamp?.id;
    for(const b of body.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.lamp===String(selection.lamp)));
    actions.replaceChildren();actions.scrollTop=0;overview(lamp);
    if(!lamp)return;
    const prefix=lamp.id+':';
    function command(key,label,choose,disabled=false){
      const b=button(label,prefix+key,choose,disabled);
      b.dataset.lampAction=key;actions.append(b);return b;
    }
    const toggle=command('switch',lamp.lit?'消灯':'点灯',b=>run(lamp.toggle.intent,b.dataset.focus),!lamp.toggle?.intent||!!lamp.toggle.reason);
    if(!lamp.lit)toggle.append(make('small','','火打石'));
    if(lamp.toggle?.reason)toggle.title=lamp.toggle.reason;
    const fuel=command('fuel','給油',b=>{
      const list=preview(b,'油を選択');
      for(const oil of lamp.oils){
        const source=button(oil.label,prefix+'oil:'+oil.key,()=>run(oil.intent,b.dataset.focus),!!oil.reason);
        source.append(make('small','',oil.stock),make('small','lamp-amount',oil.reason||
          (oil.amount?(oil.key==='reserve'?oil.amount+'単位':'1瓶')+'で ＋'+oil.amount:'1瓶で次回の油を交換')));
        if(oil.description)source.append(make('small','',oil.description+'　次回点火時に有効。'));
        list.append(source);
      }
      focusButton(list.querySelector('button:not(:disabled)')??detail.querySelector('button'));
    },lamp.shared||!lamp.oils.length);
    if(!lamp.shared&&lamp.fuel===lamp.capacity)fuel.append(make('small','','満タン'));
    command('transfer','渡す',b=>{
      const list=preview(b,'渡す相手');
      for(const dest of lamp.recipients)list.append(button(dest.label,prefix+'to:'+dest.intent.to,()=>run(dest.intent,b.dataset.focus)));
      focusButton(list.querySelector('button'));
    },!lamp.recipients.length);
    for(const [caption,choices] of [['スキル',lamp.skills],['種火',lamp.embers]]){
      if(!choices.length)continue;
      actions.append(make('h3','',caption));
      for(const choice of choices){
        const entry=command(choice.key,choice.label,b=>{
          const info=preview(b,choice.label);
          if(choice.actor)info.append(make('p','lamp-user',choice.actor+'　消費MP '+choice.mp));
          info.append(make('p','',choice.description));
          if(choice.reason)info.append(make('p','lamp-reasons',choice.reason));
          const execute=button('実行','execute',()=>run(choice.intent,b.dataset.focus),!!choice.reason);
          execute.className='lamp-execute';detail.append(execute);
          focusButton(execute.disabled?detail.querySelector('button'):execute);
        });
        if(choice.actor)entry.append(make('small','',choice.actor+'　MP '+choice.mp));
      }
    }
    note.textContent=lamp.shared?'共通の袋の灯具は、隊員に渡して使います。':'';
  }
  function showOwner(id,lampId){
    selection.owner=id;
    for(const b of roster.children)b.setAttribute('aria-pressed',String(b.dataset.owner===id));
    body.replaceChildren();body.scrollTop=0;
    const held=rows.filter(l=>l.owner===id);
    for(const l of held)body.append(lampCard(l,()=>showActions(l)));
    const lamp=held.find(l=>l.id===lampId)??(held.length===1?held[0]:null);
    showActions(lamp);
    if(!held.length)body.append(make('p','muted','灯具なし'));
    if(!lamp)note.textContent=held.length?'灯具を選んでください。':rows.length?'灯具を渡すには、現在の持ち主を選んでください。':'隊員と共通の袋に灯具がありません。';
  }
  for(const person of carriers){
    const actor=model.party.find(a=>a.id===person.id);
    const held=rows.filter(l=>l.owner===person.id);
    const b=button('','owner:'+person.id,()=>showOwner(person.id));b.className='lamp-holder';b.dataset.owner=person.id;
    const lit=held.filter(l=>l.lit).length;
    b.dataset.lit=String(!!lit);
    const icon=actor?portrait(actor,'lamp-portrait'):make('span','inventory-bag-mark','袋');
    icon.setAttribute('aria-hidden','true');
    b.append(icon,make('strong','',person.name),make('small','',held.length?held.length+'本'+(lit?'　点灯 '+lit:''):'灯具なし'));
    roster.append(b);
  }
  const current=rows.find(l=>l.id===selection.lamp);
  const owner=carriers.find(p=>p.id===selection.owner)??carriers.find(p=>rows.some(l=>l.owner===p.id))??carriers[0];
  showOwner(current?.owner??owner.id,current?.id);
  if(feedback&&model.notice)note.textContent=model.notice;
  return {overlay,close,cancel};
}
