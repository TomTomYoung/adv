// Each lamp keeps a fixed set of command slots. A choice replaces the list
// visually, leaving its geometry, position in the list and scroll intact.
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

export function lampWindow(model,run,dismiss,feedback,portrait){
  const {rows,reserve,bottles,burning,ember}=model.lampPanel;
  const overlay=make('div','map-overlay lamp-overlay'),panel=make('section','map-dialog lamp-dialog');
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','lamp-heading');
  const header=make('header','map-dialog-header'),title=make('h2','','灯具の管理');
  title.id='lamp-heading';
  const close=button('閉じる','lamp:close',dismiss);close.className='map-dialog-close';
  header.append(title,make('span','lamp-brightness',model.dungeon?'現在地の光量 '+(model.dungeon.lighting?.current??0)+'/8':'町での準備'));
  const stock=make('div','lamp-stock');
  stock.append(make('span','',burning+'本点灯'),make('span','','予備油 '+reserve),make('span','','予備灯油 '+bottles+'瓶'),
    make('span','lamp-ember','種火　'+(ember??'なし')));
  const content=make('div','lamp-content'),summary=make('aside','lamp-summary'),roster=make('div','lamp-roster');
  summary.setAttribute('aria-label','隊員ごとの灯具と燃料');
  for(const actor of model.party){
    const held=rows.filter(l=>l.owner===actor.id);
    const row=make('div','lamp-holder');
    row.dataset.lit=String(held.some(l=>l.lit));
    const detail=held.map(l=>l.name+' #'+l.id+'　'+(l.lit?'点灯':'消灯')).join(' ／ ');
    row.append(portrait(actor),make('strong','',actor.name),make('small','',detail||'灯具なし'));
    roster.append(row);
  }
  summary.append(stock,roster);
  const stage=make('div','lamp-stage'),body=make('div','map-dialog-body lamp-body');
  stage.append(body);
  if(!rows.length)body.append(make('p','muted','隊員と共通の袋に灯具がありません。'));

  function choose(trigger,caption,choices){
    const picker=make('section','button-picker lamp-picker'),bar=make('div','lamp-picker-header');
    const back=button('戻る','lamp:back',()=>picker._close());
    bar.append(make('h3','',caption),back);
    const options=make('div','lamp-options');options.append(...choices);
    picker.append(bar,options);
    trigger.setAttribute('aria-expanded','true');body.inert=true;
    picker._close=()=>{
      picker.remove();body.inert=false;trigger.setAttribute('aria-expanded','false');
      trigger.focus({preventScroll:true});
    };
    stage.append(picker);choices[0].focus({preventScroll:true});
  }

  for(const l of rows){
    const key='lamp:'+l.id+':',card=make('section','lamp-row'),heading=make('div','lamp-heading');
    card.dataset.lamp=String(l.id);card.dataset.lit=String(l.lit);
    const label=l.holder+'の'+l.name+' #'+l.id;
    card.setAttribute('aria-label',label);
    const state=make('span','lamp-state',l.lit?'点灯':'消灯');
    if(l.fuel<10)card.classList.add('lamp-low');
    heading.append(state,make('h3','',label));
    if(l.guard)heading.append(make('span','lamp-protection','消火防止 あと'+l.guard+'回'));
    const line=make('div','lamp-gauge'),meter=make('span','lamp-track'),fill=make('span','lamp-fill');
    meter.setAttribute('role','meter');meter.setAttribute('aria-label',label+'の燃料');
    meter.setAttribute('aria-valuenow',String(l.fuel));meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(l.capacity));
    fill.style.width=100*l.fuel/l.capacity+'%';meter.append(fill);
    line.append(meter,make('span','lamp-count','燃料 '+l.fuel+' / '+l.capacity));
    const actions=make('div','lamp-actions'),reasons=new Set();
    function slot(id,label,detail,click,disabled){
      const b=button(label,key+id,click,disabled);
      b.dataset.lampAction=id;
      if(detail)b.append(make('small','',detail));
      actions.append(b);
      return b;
    }
    for(const [id,placeholder] of [['switch','点灯'],['guard',l.guard?'保護中':'護灯'],['fuel','給油']]){
      const a=l.actions.find(a=>a.key===id);
      const b=slot(id,a?.label??placeholder,a?.detail,()=>run(a.intent,key+id),!a?.intent||!!a.reason);
      if(a?.reason){b.title=a.reason;reasons.add(a.reason);}
    }
    const special=slot('special','種火','技能',()=>choose(special,label+'　種火・技能',
      l.special.map((a,i)=>button(a.label,key+'special-'+i,()=>run(a.intent,key+'special')))),!l.special.length);
    const give=slot('transfer','渡す','',()=>choose(give,label+'　渡す先',
      l.recipients.map(t=>button(t.label,key+'to:'+t.intent.to,()=>run(t.intent,key+'transfer')))),!l.recipients.length);
    for(const b of [special,give])b.setAttribute('aria-expanded','false');
    const hints=[];
    if(l.shared)hints.push('点灯するには隊員に渡してください。');
    else if(l.effect)hints.push(l.effect);
    if(reasons.size)hints.push(...reasons);
    const info=make('div','lamp-info '+(reasons.size?'lamp-reasons':'muted'),hints.join('　'));
    card.append(heading,line,info,actions);body.append(card);
  }
  const note=make('div','lamp-result');
  note.setAttribute('role','status');
  const hint=!model.dungeon?'町では給油と受け渡しができます。点灯・消灯は探索中に行えます。':!burning?'隊員の灯具はすべて消えています。':rows.some(l=>l.specialFlame)?
    '火打石で点け直すと普通の火になります。':'消灯すると残りの燃料を温存できます。';
  note.textContent=feedback&&model.notice?model.notice:hint;
  const footer=make('footer','lamp-footer');
  footer.append(note,close);content.append(summary,stage);
  panel.append(header,content,footer);overlay.append(panel);
  return {overlay,body,close};
}
