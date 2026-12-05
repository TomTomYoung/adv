import {guideLink, tableLink} from './view/guide-links.js';
import {portraitRanks} from './view/encounter-portraits.js';
import {abilityKinds,battleGuideCatalog} from './battle-guide-catalog.js';
import {matrixKind,matrixSections,performanceMatrix} from './application/battle-ruleset-matrix.js';
const $=id=>document.getElementById(id);
const element=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
let entries=[],page=0,request=0,loading=false;
const params=new URLSearchParams(location.search);
const mode=['classic','frontline'].includes(params.get('mode'))?params.get('mode'):'compare';
const singleMode=mode!=='compare';
const readCategory=battleGuideCatalog(mode);
const modeLink=document.querySelector('[data-mode="'+mode+'"]');
modeLink.setAttribute('aria-current','page');
if(singleMode){
  document.querySelector('h1').textContent=modeLink.textContent;
  document.title=modeLink.textContent+' | 灯帰りの迷宮';
  $('comparison-intro').hidden=$('hide-shared').closest('label').hidden=true;
  $('matrix-section-label').hidden=false;
  const item=$('kind').querySelector('[value="item"]');
  item.before(new Option('装備','equipment'));item.textContent='アイテム';
}
function selectValue(id,value){
  if([...$(id).options].some(option=>option.value===value))$(id).value=value;
}
selectValue('kind',params.get('kind'));selectValue('edition',params.get('edition'));
selectValue('source',params.get('source'));selectValue('page-size',params.get('size'));
$('query').value=params.get('q')??'';
let requestedId=params.get('id'),requestedSection=params.get('section');
let requestedOwner=params.get('owner'),filteredEntries=[],matrix={columns:[],rows:[]};
const ownerLabels={personal:'キャラクター',class:'クラス',training:'教習を受けられるクラス',weapon:'必要な武器'};
function abilityFilterActive(){
  return $('kind').value==='abilities'||abilityKinds.includes($('kind').value);
}

function updateOwners(){
  const source=$('source').value,show=abilityFilterActive();
  $('source-label').hidden=!show;
  $('owner-label').hidden=!show||!Object.hasOwn(ownerLabels,source);
  if($('owner-label').hidden){$('owner').replaceChildren(new Option('すべて',''));requestedOwner=null;return;}
  $('owner-title').textContent=ownerLabels[source];
  const chosen=requestedOwner??$('owner').value,names=new Map();
  for(const entry of entries)for(const [id,name] of Object.entries(entry.skillSources?.[source]??{}))names.set(id,name);
  if(chosen&&!names.has(chosen))names.set(chosen,$('owner').selectedOptions[0]?.value===chosen?$('owner').selectedOptions[0].textContent:chosen);
  const options=[...names].sort((a,b)=>a[1].localeCompare(b[1],'ja')).map(([id,name])=>new Option(name,id));
  $('owner').replaceChildren(new Option('すべて',''),...options);
  selectValue('owner',chosen);requestedOwner=null;
}

function updateLinks(){
  const source=$('source').value,owner=$('owner').value;
  const related=$('owner-guide');
  related.replaceChildren();
  related.hidden=!abilityFilterActive()||!owner||!['personal','class','training'].includes(source);
  if(!related.hidden){
    const name=$('owner').selectedOptions[0].textContent;
    related.append(source==='personal'?guideLink(name+'のキャラ図鑑','allies',owner):guideLink(name+'のクラス図鑑','classes',owner));
  }
  for(const link of document.querySelectorAll('[data-mode]')){
    const next=new URL(location.pathname,location.href),target=link.dataset.mode;
    if(target!=='compare')next.searchParams.set('mode',target);
    const kind=target==='compare'&&$('kind').value==='equipment'?'item':$('kind').value;
    if(kind!=='magic')next.searchParams.set('kind',kind);
    if(requestedId)next.searchParams.set('id',requestedId);
    else if($('query').value)next.searchParams.set('q',$('query').value);
    if($('edition').value!=='e2')next.searchParams.set('edition',$('edition').value);
    if(abilityFilterActive()&&$('source').value){
      next.searchParams.set('source',$('source').value);
      if($('owner').value)next.searchParams.set('owner',$('owner').value);
    }
    if($('page-size').value!=='25')next.searchParams.set('size',$('page-size').value);
    if(target!=='compare'&&$('matrix-section').value)next.searchParams.set('section',$('matrix-section').value);
    link.href=next.href;
  }
}
function rememberFilters(){
  updateLinks();
  history.replaceState(null,'',modeLink.href);
}

function prepareResults(){
  const kind=$('kind').value,source=abilityFilterActive()?$('source').value:'',owner=$('owner').value;
  filteredEntries=entries.filter(entry=>{
    if(kind!=='abilities'&&(singleMode?matrixKind(entry):entry.category)!==kind)return false;
    if(mode==='classic'&&entry.frontlineOnly)return false;
    if(!source)return true;
    const owners=entry.skillSources?.[source];
    return owners&&(!owner||Object.hasOwn(owners,owner));
  });
  if(!singleMode)return;
  const section=$('matrix-section'),selected=requestedSection??section.value;
  requestedSection=null;
  section.replaceChildren(new Option('主な性能',''),...matrixSections(filteredEntries).map(title=>new Option(title,title)));
  selectValue('matrix-section',selected);
  buildMatrix();
}
function buildMatrix(){
  matrix=performanceMatrix(filteredEntries,$('kind').value,mode,$('matrix-section').value);
}

function entryGuideLinks(entry){
  const links=[];
  const add=(name,section,id)=>links.push(guideLink(name,section,id));
  for(const [id,name] of Object.entries(entry.monsters??{}))add(name,'monsters',id);
  if(entry.equipment)add('装備できるクラス','classes/equipment',entry.id);
  if(entry.category==='enemy')add(entry.name+'の魔物図鑑','monsters',entry.id);
  if(entry.category==='encounter'){
    add('魔物編成','enemies');
    const members=new Map(entry.portraits?.flat().map(member=>[member.id,member.name]));
    for(const [id,name] of members)add(name,'monsters',id);
  }
  const owners=entry.skillSources;
  if(owners){
    for(const [id,name] of Object.entries({...owners.class,...owners.training}))add(name,'classes',id);
    for(const [id,name] of Object.entries(owners.personal??{}))add(name,'allies',id);
    if(entry.category==='skill'&&entry.id.startsWith('trap_')&&owners.personal?.nio)add('罠表','traps');
    if(entry.category==='skill'&&entry.id.startsWith('medicine_')&&owners.personal?.toma)add('薬表','medicines');
  }
  if(!links.length)return null;
  const group=element('div');
  group.className='guide-links';
  group.append(...links);
  return group;
}

function sourceList(entry){
  const sources=entry.skillRefs;
  const title=entry.category==='status'?'付与技能と判定':'使用技能';
  const details=element('details');
  details.className='source-list';
  details.append(element('summary',title+'（'+sources.length+'件）'));
  details.addEventListener('toggle',()=>{
    if(!details.open||details.querySelector('ul'))return;
    const list=element('ul');
    for(const source of sources){
      const filters={kind:source.kind,id:source.id,edition:$('edition').value};
      if(singleMode)filters.mode=mode;
      const li=element('li');
      li.append(tableLink(source.name,filters));
      if(source.note)li.append('　'+source.note);
      list.append(li);
    }
    details.append(list);
  });
  return details;
}

function matrixView(rows){
  const kind=$('kind').selectedOptions[0].textContent;
  const region=element('div'),label=modeLink.textContent+'・'+kind;
  region.className='matrix-scroll';region.tabIndex=0;
  region.setAttribute('role','region');region.setAttribute('aria-label',label+'のスクロール領域');
  const table=element('table'),head=table.createTHead().insertRow();
  table.setAttribute('aria-label',label);
  const links=rows.map(({entry})=>entryGuideLinks(entry)),withLinks=links.some(Boolean);
  const hasSources=rows.some(({entry})=>entry.skillRefs?.length);
  for(const column of ['名前',...matrix.columns,...(hasSources?[kind==='状態異常'?'付与技能と判定':'使用技能']:[]),...(withLinks?[kind==='魔物の習性'?'この習性を持つ魔物':'関連図鑑']:[])]){
    const cell=element('th',column);cell.scope='col';head.append(cell);
  }
  const body=table.createTBody();
  for(const [index,{entry,values}] of rows.entries()){
    const tr=body.insertRow(),name=element('th',entry.name);name.scope='row';tr.append(name);
    for(const column of matrix.columns)tr.append(element('td',values.get(column)?.join(' ／ ')??'—'));
    if(hasSources)tr.insertCell().append(entry.skillRefs?.length?sourceList(entry):'—');
    if(withLinks)tr.insertCell().append(links[index]??'—');
  }
  region.append(table);return region;
}
function tableFor(entry){
  const table=element('table');table.setAttribute('aria-label',entry.name+'の全パラメータ');
  const head=table.createTHead().insertRow();
  for(const label of ['項目','クラシック','フロントライン']){const cell=element('th',label);cell.scope='col';head.append(cell);}
  let hasDifferences=false;
  for(const [index,group] of entry.groups.entries()){
    if(!group.rows.length)continue;
    const header=table.createTBody(),body=table.createTBody();
    const heading=element('th'),toggle=element('button',group.title);
    body.id='params-'+entry.category+'-'+entry.id+'-'+index;
    toggle.id=body.id+'-heading';toggle.type='button';
    toggle.setAttribute('aria-controls',body.id);toggle.setAttribute('aria-expanded','true');
    body.setAttribute('aria-labelledby',toggle.id);
    toggle.addEventListener('click',()=>{
      body.hidden=!body.hidden;
      toggle.setAttribute('aria-expanded',String(!body.hidden));
    });
    heading.colSpan=3;heading.className='group-heading';heading.append(toggle);header.insertRow().append(heading);
    const shared=group.rows.every(row=>row.classic===row.frontline);
    if(shared){header.className='shared';body.className='shared';}else hasDifferences=true;
    for(const row of group.rows){
      const tr=body.insertRow(),field=element('th',row.label);field.scope='row';tr.append(field,element('td',row.classic),element('td',row.frontline));
      if(row.classic===row.frontline)tr.className='shared';
    }
  }
  if(hasDifferences)return table;
  table.className='shared';
  const fragment=document.createDocumentFragment(),note=element('p','すべてのパラメータが両方式で共通です。');
  note.className='all-shared-note';fragment.append(table,note);return fragment;
}
function entryView(entry,open){
  const node=element('details');node.className='entry';
  const summary=element('summary');summary.append(element('strong',entry.name),element('span',entry.detail));node.append(summary);
  if(entry.portraits)summary.append(portraitRanks(entry.portraits,false));
  const show=()=>{
    if(!node.open||node.querySelector('table'))return;
    const links=entryGuideLinks(entry);
    if(links){links.prepend(element('strong','関連図鑑'));node.append(links);}
    node.append(tableFor(entry));
    if(entry.skillRefs?.length)node.append(sourceList(entry));
  };
  node.addEventListener('toggle',show);node.open=open;show();return node;
}
function render(){
  if(loading)return;
  const term=$('query').value.trim().toLowerCase(),kind=$('kind').value;
  $('group-note').hidden=kind!=='encounter'||singleMode;
  const matches=entry=>requestedId?entry.id===requestedId:entry.search.includes(term);
  const rows=singleMode?matrix.rows.filter(row=>matches(row.entry)):filteredEntries.filter(matches);
  const size=$('page-size').value==='all'?Math.max(1,rows.length):Number($('page-size').value);
  const start=page*size,end=Math.min(start+size,rows.length);
  $('summary').textContent=rows.length?rows.length+'件中 '+(start+1)+'〜'+end+'件':'該当なし';
  $('previous').disabled=page===0;$('next').disabled=end>=rows.length;
  const visible=rows.slice(start,end);
  if(singleMode)$('results').replaceChildren(...(visible.length?[matrixView(visible)]:[]));
  else $('results').replaceChildren(...visible.map((e,i)=>entryView(e,i===0)));
}
async function load(){
  const current=++request,edition=$('edition').value;
  loading=true;
  $('summary').textContent='読み込み中…';$('results').replaceChildren();$('previous').disabled=$('next').disabled=true;entries=[];filteredEntries=[];matrix={columns:[],rows:[]};
  $('source-label').hidden=!abilityFilterActive();$('owner-label').hidden=true;
  try{
    const result=await readCategory(edition,$('kind').value,requestedId);if(current!==request)return;
    entries=result;page=0;loading=false;
    if(requestedId){const entry=entries.find(e=>e.id===requestedId);if(entry){$('kind').value=singleMode?matrixKind(entry):entry.category;$('query').value=entry.id;}else $('query').value=requestedId;}
    updateOwners();prepareResults();
    updateLinks();render();
  }catch(error){if(current===request){loading=false;$('summary').textContent=error.message;}}
}
$('kind').addEventListener('change',()=>{
  if(requestedId)$('query').value='';
  requestedId=null;requestedSection=null;$('matrix-section').value='';
  if(!abilityFilterActive())$('source').value='';
  rememberFilters();load();
});
$('source').addEventListener('change',()=>{
  page=0;requestedOwner=null;$('owner').value='';updateOwners();prepareResults();rememberFilters();render();
});
$('owner').addEventListener('change',()=>{page=0;prepareResults();rememberFilters();render();});
$('page-size').addEventListener('change',()=>{page=0;rememberFilters();render();});
$('matrix-section').addEventListener('change',()=>{page=0;buildMatrix();rememberFilters();render();});
$('query').addEventListener('input',()=>{requestedId=null;page=0;rememberFilters();render();});
$('edition').addEventListener('change',()=>{rememberFilters();load();});
function updateSharedVisibility(){
  $('results').classList.toggle('differences-only',$('hide-shared').checked);
}
$('hide-shared').addEventListener('change',updateSharedVisibility);
updateSharedVisibility();
for(const [id,step] of [['previous',-1],['next',1]])$(id).addEventListener('click',()=>{page+=step;render();$('summary').scrollIntoView({block:'start'});});
load();
