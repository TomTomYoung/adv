import {soundHistory,workshopDownloads} from './history.js';
import {categoryPicker,kinds} from './categories.js';
import {needs} from './needs.js';

const $=id=>document.getElementById(id);
function element(tag,text,className) {
  const node=document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  if(className) node.className=className;
  return node;
}
function link(text,url) {
  const node=element('a',text);
  node.href=url;return node;
}
const pageSize=24, usageBatch=30;
let inventoryKinds,neededKinds,revisions,inspection,items=[],labels=[],filtered=[],selected,page=0,shown=0,media,player,version=0;
const byKey=new Map(),byId=new Map(),searchable=new Map();
const states=['本編に割当','登録・用途未特定','試聴・比較用','制作原稿','レガシー','登録外'];
const normalize=value=>value.normalize('NFKC').toLowerCase();
const refLabel=n=>labels[Math.floor(n/4)];
const edition=['','初版','第2版','両版'];
const keyHash=r=>'#asset='+encodeURIComponent(r.key);
const volume=()=>Number($('listen-volume').value)/100;
function displayVolume(value) {
  $('listen-volume').value=Math.round(value*100);
  $('listen-percent').value=$('listen-volume').value+'%';
}
$('listen-volume').oninput=()=>{
  const value=volume();
  displayVolume(value);
  if(media){media.volume=value;media.muted=false;}
  player?.setVolume(value);
};
const status=text=>{$('play-state').textContent=text;};

function stop() {
  version++;
  if(media) {media.pause();media.removeAttribute('src');media.load();media=null;}
  player?.stop();status('');
}
function choices(select,options) {
  for(const text of options) select.add(new Option(text,text));
}
function showUses() {
  const refs=selected?.refs??[];
  const chunk=refs.slice(shown,shown+usageBatch);
  for(const n of chunk){
    const li=element('li',refLabel(n)+' ');
    li.append(element('small',edition[n%4]));$('uses').append(li);
  }
  shown+=chunk.length;$('more').hidden=shown>=refs.length;
}
const comparisons=[
  ['assets/audio/se/se_bump.ogg','assets/audio/auditions/wall-contact/previous.ogg'],
  ['assets/audio/exploration-v2.ogg','assets/audio/exploration.ogg'],
  ['assets/audio/battle-v2.ogg','assets/audio/battle.ogg'],
  ['timelines/ally_attack_start','profiles/ally_attack_start_v1'],
  ['timelines/enemy_attack_start','profiles/enemy_attack_start_v1']
];
function showInspection(row){
  const box=$('inspection'),r=inspection?.items?.[row?.key];box.hidden=!r;
  if(!r)return;
  if(r.check==='media'||r.check==='mix'){
    const inGame=['収録SE','BGM','環境音','合成SE','複合演出'].includes(row.kind);
    const range='300〜4,500 Hz';
    box.textContent='音量点検（'+(r.measured??inspection.measured)+'）　試聴60%で最も強い40ms：'+r.previewLevel+' dBFS ／ 中音域（'+range+'）：'+r.previewBand+' dBFS。';
    if(inGame)box.append(' ゲームの初期音量では '+r.level+' dBFS（中音域 '+r.band+' dBFS）。');
    if(r.cases>1)box.append(' '+r.cases+'通りを再生し、最小値を表示。');
  }else{
    box.textContent='点検結果　'+({image:'画像を展開済み（'+r.width+' × '+r.height+'）。',json:'JSONを読み取り済み。',html:'ページを読み取り済み。',zip:'全ファイルのCRCを照合済み。',visual:'素材リストのプレビューで演出を再生済み。'}[r.check]);
  }
}
function showArt(host,row) {
  const art=(item,lazy=false)=>{
    const img=element('img',undefined,'art');
    if(lazy)img.loading='lazy';
    img.src=item.path;img.alt=item.name;
    if(item.path.endsWith('.svg'))img.classList.add('map-art');
    return img;
  };
  if(!row.previous&&!row.successors){host.append(art(row));return;}
  const group=element('div',undefined,'art-comparison');
  const keys=row.previous?[row.previous,row.key]:[row.key,...row.successors];
  for(const key of keys){
    const item=byKey.get(key),card=element('figure'),caption=element('figcaption');
    const label=item.successors?'旧版':item.name;
    if(item===row)caption.textContent=label;
    else caption.append(link(label,keyHash(item)));
    const full=link('',item.path);
    full.setAttribute('aria-label',item.name+'の原寸画像を開く');
    full.append(art(item,keys.length>4&&item!==row));card.append(full,caption);group.append(card);
  }
  if(row.successors?.length>pageSize){
    const label=element('label','比較する画像を絞り込む','comparison-search');
    const input=element('input'),count=element('span');
    input.type='search';input.placeholder='地名や素材のグループ名';
    count.setAttribute('role','status');
    const cards=Array.from(group.children).slice(1);
    const update=()=>{
      const words=normalize(input.value).trim().split(/\s+/u);
      let matches=0;
      for(const [index,card] of cards.entries()){
        const text=searchable.get(byKey.get(row.successors[index]));
        card.hidden=!words.every(word=>text.includes(word));
        if(!card.hidden)matches++;
      }
      count.textContent=matches+'件 / '+cards.length+'件';
    };
    input.addEventListener('input',update);
    label.append(input);host.append(label,count);update();
  }
  host.append(group);
}
function showItem(row) {
  stop();selected=row;shown=0;
  for(const id of ['preview','uses','source']) $(id).replaceChildren();
  $('detail').hidden=!row;if(!row)return;
  $('name').textContent=row.name;
  $('meta').textContent=[row.kind,row.state,...row.ids].join('　·　');
  $('source').append(link('この素材へのリンク',keyHash(row)));
  if(row.workshop) $('source').append('　',workshopDownloads(row.workshop));
  for(const [current,previous] of comparisons){
    const other=row.key===current?previous:row.key===previous?current:null;
    if(other&&byKey.has(other))$('source').append('　',link(row.key===current?'修正前と聞き比べる':'現行版と聞き比べる',keyHash(byKey.get(other))));
  }
  for(const entry of revisions?.byAsset.get(row.key)??[])
    $('source').append('　',link('改造履歴・'+entry.name,'#history='+encodeURIComponent(entry.id)));
  showInspection(row);
  if(!row.path) $('source').append('　',link('演出の定義を開く',row.key.startsWith('effects/')?'data/effects.json':'config/battle-presentation.json'));
  if(row.path) $('source').append('　',link('元ファイルを開く',row.path),element('code',row.path));
  $('usage-note').textContent=row.refs.length?'確認できた割り当て '+row.refs.length+'件。表示形式・戦闘結果に応じて使われる素材も含みます。':
    ({'レガシー':'差し替え前の画像です。新版の名前を選ぶと現在の使用先を確認できます。','試聴・比較用':'聞き比べ・演出確認用です。','制作原稿':'制作に使う原稿・元データです。','登録外':'本編の素材登録・使用先は未確認です。'}[row.state]??'素材の定義があります。現在の使用先は特定できていません。');
  showUses();
  const host=$('preview');
  const visualOnly=['画面効果','粒子','軌道'].includes(row.kind);
  const recorded=/\.(ogg|wav|mp4)$/i.test(row.path??'');
  $('listen-level').hidden=!(recorded||row.kind==='合成SE'||row.kind==='複合演出');
  if(!row.path) {
    const button=element('button',row.kind==='合成SE'?'合成SEを試聴':visualOnly?'映像のみ再生':'演出を再生','primary');
    const cancel=element('button','停止'),stage=element('div',undefined,'scene-stage');
    for(const [key,src,alt] of [['actor:preview','assets/images/portraits/ada.webp','行動側'],['enemy:enemy_0','assets/images/monsters/construct.webp','対象']]){
      const img=element('img');img.dataset.fx=key;img.src=src;img.alt=alt;stage.append(img);
    }
    if(row.kind!=='合成SE') host.append(stage);
    host.append(button,cancel);
    cancel.onclick=()=>{version++;player?.stop();status('停止しました。');};
    button.onclick=async()=>{
      const token=++version;player?.stop();status('読み込み中…');
      try {
        const {getPlayer}=await import('./preview.js');
        const ready=await getPlayer();
        if(token!==version)return;
        player=ready;player.play(row,host,volume(),()=>{if(version===token)status('再生が終了しました。');});
        status(!visualOnly&&!volume()?'試聴音量は0%です。':'再生中');
      } catch {if(token===version)status('再生できませんでした。もう一度お試しください。');}
    };
  } else if(recorded){
    const m=element(row.path.endsWith('.mp4')?'video':'audio');
    m.controls=true;m.loop=row.kind==='環境音';m.preload='none';m.src=row.path;m.volume=volume();
    m.addEventListener('volumechange',()=>{if(media===m)displayVolume(m.muted?0:m.volume);});
    m.setAttribute('aria-label',row.name);
    m.addEventListener('error',()=>{if(media===m)status('ファイルを再生できませんでした。');});
    media=m;host.append(m);
  } else if(/\.(png|webp|svg)$/i.test(row.path)){
    showArt(host,row);
  } else host.append(link('制作データを開く',row.path));
}
function drawList(){
  const start=page*pageSize,end=Math.min(start+pageSize,filtered.length);
  $('list').replaceChildren();
  let heading;
  for(const r of filtered.slice(start,end)){
    if(heading!==r.kind){heading=r.kind;$('list').append(element('h3',heading,'list-kind'));}
    const b=element('button',undefined,'result');
    b.append(element('small',r.kind),element('span',r.name));b.setAttribute('aria-pressed',String(selected===r));
    b.onclick=()=>{history.replaceState(null,'',keyHash(r)+inventoryKinds.suffix());showItem(r);drawList();if(matchMedia('(max-width: 760px)').matches)$('detail').focus();};
    $('list').append(b);
  }
  if(!end)$('list').append(element('p','該当する素材はありません。'));
  $('count').textContent=filtered.length+'件';
  $('page').textContent=end?(start+1)+'–'+end+' / '+filtered.length:'0件';
  $('previous').disabled=page===0;$('next').disabled=end>=filtered.length;
}
function filter(target) {
  const words=normalize($('search').value).trim().split(/\s+/).filter(Boolean);
  filtered=items.filter(r=>inventoryKinds.matches(r)&&(!$('state').value||r.state===$('state').value)&&words.every(w=>searchable.get(r).includes(w)));
  const current=filtered.includes(target)?target:filtered[0];
  page=current?Math.floor(filtered.indexOf(current)/pageSize):0;
  showItem(current);drawList();
}
function inventoryHash(){
  const query=$('search').value.trim();
  return '#inventory'+inventoryKinds.suffix()+(query?'&q='+encodeURIComponent(query):'');
}
function inventoryChanged(){
  history.replaceState(null,'',inventoryHash());filter();
}
function requirements(){
  const host=$('requirements');host.replaceChildren();
  const groups=new Map();
  for(const [category,title,state,description,refs,audition] of needs) {
    if(!neededKinds.matches({kind:category}))continue;
    if($('need-state').value&&$('need-state').value!==state)continue;
    if(!groups.has(category)){
      const section=element('section');section.append(element('h3',category));host.append(section);groups.set(category,section);
    }
    const card=element('article');
    card.append(element('small',state),element('h4',title),element('p',description));
    const related=element('div',undefined,'related');
    if(audition)related.append(link(audition.label,audition.url));
    for(const ref of refs){
      const r=byKey.get(ref)??byId.get(ref);
      if(r)related.append(link(r.name,keyHash(r)));
    }
    card.append(related);groups.get(category).append(card);
  }
}
function navigate(){
  const route=new URLSearchParams(location.hash.slice(1));
  const planning=route.has('needs'),historyOpen=route.has('history');
  revisions.stop();
  $('inventory').hidden=planning||historyOpen;$('needs').hidden=!planning;$('history').hidden=!historyOpen;
  for(const [id,active] of [['needs-tab',planning],['inventory-tab',!planning&&!historyOpen],['history-tab',historyOpen]]) {
    if(active)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
  }
  if(historyOpen){stop();revisions.open(route);return;}
  if(planning){stop();neededKinds.select(route.get('kind'));requirements();return;}
  const key=route.get('asset'),item=byKey.get(key);
  inventoryKinds.select(route.get('kind')??item?.kind,route.get('use'));
  if(item&&!inventoryKinds.matches(item))inventoryKinds.select(item.kind);
  $('search').value=key?'':route.get('q')??'';
  if(key||route.has('q'))$('state').value='';
  filter((key&&byKey.get(key))||selected||byId.get('se_chip_contact'));
}
try{
  async function loadIndex(name){
    const response=await fetch('asset-library/'+name+'.json');
    if(!response.ok)throw Error('load');return response.json();
  }
  const [catalog,changes]=await Promise.all([loadIndex('catalog'),loadIndex('sound-history').catch(()=>null)]);
  ({items,labels}=catalog);
  const collections=new Map();
  for(const [category,title,state,,assets] of needs){
    if(category!=='人物・背景'||state!=='実装済み')continue;
    for(const id of assets)collections.set(id,[...(collections.get(id)??[]),title]);
  }
  for(const r of items){
    byKey.set(r.key,r);for(const id of r.ids)if(!byId.has(id))byId.set(id,r);
    searchable.set(r,normalize([r.name,r.kind,r.key,r.path?.startsWith('assets/audio/battle-phrases/')?'戦闘フレーズ集':'',...r.ids,...r.ids.flatMap(id=>collections.get(id)??[]),...r.refs.map(refLabel)].join(' ')));
  }
  revisions=soundHistory(changes??[],byKey,refLabel,keyHash);
  if(!changes)$('history-entries').textContent='改造履歴を取得できませんでした。ページを再読み込みしてください。';
  items.sort((a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind)||a.name.localeCompare(b.name,'ja'));
  inventoryKinds=categoryPicker($('inventory-kinds'),items,inventoryChanged);
  neededKinds=categoryPicker($('needs-kinds'),needs.map(([kind])=>({kind})),()=>{
    history.replaceState(null,'','#needs'+neededKinds.suffix());requirements();
  },[]);
  choices($('state'),states);choices($('need-state'),[...new Set(needs.map(row=>row[2]))]);
  $('load').hidden=true;navigate();
  // Inspection is supplementary. Browsing and playback are ready while it loads.
  fetch('asset-library/inspection.json').then(r=>r.ok?r.json():null).then(data=>{
    inspection=data;showInspection(selected);
  }).catch(()=>{});
  for(const [id,event] of [['search','input'],['state','change']]) $(id).addEventListener(event,inventoryChanged);
  for(const [id,step] of [['previous',-1],['next',1]]) $(id).onclick=()=>{page+=step;showItem(filtered[page*pageSize]);history.replaceState(null,'',inventoryHash());drawList();};
  $('more').onclick=showUses;$('need-state').onchange=requirements;
  window.addEventListener('hashchange',navigate);window.addEventListener('pagehide',()=>{version++;revisions.stop();player?.stop();media?.pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){version++;revisions.stop();player?.stop();media?.pause();status('');}});
}catch{$('load').hidden=false;$('load').textContent='素材リストを取得できませんでした。ページを再読み込みしてください。';}
