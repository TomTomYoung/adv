// Like the map, this window is rebuilt from the current projection after each
// action. Lamp IDs survive changes in ownership and several identical items.
function make(tag,cls,text){
  const e=document.createElement(tag);e.className=cls;
  if(text!==undefined)e.textContent=text;
  return e;
}
function button(label,key,click,disabled=false){
  const b=make('button','',label);
  b.type='button';b.dataset.focus=key;b.disabled=disabled;
  b.addEventListener('click',event=>{
    if(!b.disabled&&!(event.detail>1))click();
  });
  return b;
}

export function lampWindow(model,run,dismiss,feedback){
  const {rows,reserve,bottles,burning,ember}=model.lampPanel;
  const overlay=make('div','map-overlay lamp-overlay'),panel=make('section','map-dialog lamp-dialog');
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','lamp-heading');
  const header=make('header','map-dialog-header'),title=make('h2','','灯具の管理');
  title.id='lamp-heading';
  const close=button('閉じる','lamp:close',dismiss);
  header.append(title,make('span','lamp-brightness','現在地の光量 '+(model.dungeon.lighting?.current??0)+'/8'),close);
  const stock=make('div','lamp-stock');
  stock.append(make('span','',burning+'本点灯'),make('span','','予備油 '+reserve),make('span','','予備灯油 '+bottles+'瓶'));
  if(ember)stock.append(make('span','','種火　'+ember));
  const body=make('div','map-dialog-body lamp-body');
  if(!rows.length)body.append(make('p','muted','隊員と共通の袋に灯具がありません。'));
  for(const l of rows){
    const key='lamp:'+l.id+':',card=make('section','lamp-row'),heading=make('div','lamp-heading');
    card.dataset.lamp=String(l.id);card.dataset.lit=String(l.lit);
    const label=l.holder+'の'+l.name+' #'+l.id;
    card.setAttribute('aria-label',label);
    const state=make('span','lamp-state',l.lit?'点灯':'消灯');
    if(l.fuel<10)card.classList.add('lamp-low');
    heading.append(state,make('h3','',label));
    if(l.guard)heading.append(make('span','lamp-protection','消火防止 あと'+l.guard+'回'));
    if(l.effect)heading.append(make('span','lamp-effect',l.effect));
    const line=make('div','lamp-gauge'),meter=make('span','lamp-track'),fill=make('span','lamp-fill');
    meter.setAttribute('role','meter');meter.setAttribute('aria-label',label+'の燃料');
    meter.setAttribute('aria-valuenow',String(l.fuel));meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(l.capacity));
    fill.style.width=100*l.fuel/l.capacity+'%';meter.append(fill);
    line.append(meter,make('span','lamp-count','燃料 '+l.fuel+' / '+l.capacity));
    card.append(heading,line);
    const actions=make('div','lamp-actions'),reasons=new Set();
    const command=(a,id)=>{
      const b=button(a.label,key+id,()=>run(a.intent,key+id),!a.intent||!!a.reason);
      b.dataset.lampAction=id;
      if(a.reason){b.title=a.reason;reasons.add(a.reason);}
      return b;
    };
    if(l.shared)card.append(make('p','muted','点灯するには隊員に渡してください。'));
    for(const a of l.actions)actions.append(command(a,a.key));
    const targets=make('div','lamp-targets');targets.hidden=true;
    const give=button(l.shared?'隊員に渡す':'渡す',key+'transfer',()=>{
      targets.hidden=!targets.hidden;
      give.setAttribute('aria-expanded',String(!targets.hidden));
      if(!targets.hidden)targets.scrollIntoView?.({block:'nearest'});
    });
    give.dataset.lampAction='transfer';give.setAttribute('aria-expanded','false');
    targets.append(make('span','muted','渡す先'));
    for(const t of l.recipients)targets.append(button(t.label,key+'to:'+t.intent.to,()=>run(t.intent,key+'transfer')));
    actions.append(give);card.append(actions,targets);
    if(reasons.size)card.append(make('p','lamp-reasons',[...reasons].join(' ')));
    if(l.special.length){
      const more=make('details','lamp-special');more.dataset.controlGroup=key+'fire';
      more.append(make('summary','','種火・火の技能'));
      const extra=make('div','lamp-actions');
      l.special.forEach((a,i)=>extra.append(command(a,'special-'+i)));
      more.append(extra);card.append(more);
    }
    body.append(card);
  }
  const note=make('div','lamp-result');
  note.setAttribute('role','status');
  const hint=!burning?'隊員の灯具はすべて消えています。':rows.some(l=>l.specialFlame)?
    '特殊な火を消し、火打石で点け直すと普通の火になります。':'消灯すると残りの燃料を温存できます。';
  note.textContent=feedback&&model.notice?model.notice:hint;
  panel.append(header,stock,body,note);overlay.append(panel);
  return {overlay,body,close};
}
