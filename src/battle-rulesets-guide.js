import {portraitRanks} from './view/encounter-portraits.js';
import {loadContent} from './core/loader.js';
import {battleRuleEntries} from './application/battle-rulesets.js';
import {matrixKind,matrixSections,performanceMatrix} from './application/battle-ruleset-matrix.js';
const $=id=>document.getElementById(id);
const element=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
const size=25,cache=new Map();
let entries=[],page=0,request=0;
const params=new URLSearchParams(location.search);
const mode=['classic','frontline'].includes(params.get('mode'))?params.get('mode'):'compare';
const singleMode=mode!=='compare';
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
$('query').value=params.get('q')??'';
let requestedId=params.get('id'),requestedSection=params.get('section');
let matrixEntries=[],matrix={columns:[],rows:[]};

function updateLinks(){
  for(const link of document.querySelectorAll('[data-mode]')){
    const next=new URL(location.pathname,location.href),target=link.dataset.mode;
    if(target!=='compare')next.searchParams.set('mode',target);
    const kind=target==='compare'&&$('kind').value==='equipment'?'item':$('kind').value;
    if(kind!=='magic')next.searchParams.set('kind',kind);
    if($('query').value)next.searchParams.set('q',$('query').value);
    if($('edition').value!=='e2')next.searchParams.set('edition',$('edition').value);
    if(target!=='compare'&&$('matrix-section').value)next.searchParams.set('section',$('matrix-section').value);
    link.href=next.href;
  }
}
function rememberFilters(){
  updateLinks();
  history.replaceState(null,'',modeLink.href);
}

function prepareMatrix(){
  matrixEntries=entries.filter(entry=>matrixKind(entry)===$('kind').value&&!(mode==='classic'&&entry.frontlineOnly));
  const section=$('matrix-section'),selected=requestedSection??section.value;
  requestedSection=null;
  section.replaceChildren(new Option('主な性能',''),...matrixSections(matrixEntries).map(title=>new Option(title,title)));
  selectValue('matrix-section',selected);
  buildMatrix();
}
function buildMatrix(){
  matrix=performanceMatrix(matrixEntries,$('kind').value,mode,$('matrix-section').value);
}

function matrixView(rows){
  const kind=$('kind').selectedOptions[0].textContent;
  const region=element('div'),label=modeLink.textContent+'・'+kind;
  region.className='matrix-scroll';region.tabIndex=0;
  region.setAttribute('role','region');region.setAttribute('aria-label',label+'のスクロール領域');
  const table=element('table'),head=table.createTHead().insertRow();
  table.setAttribute('aria-label',label);
  for(const column of ['名前',...matrix.columns]){
    const cell=element('th',column);cell.scope='col';head.append(cell);
  }
  const body=table.createTBody();
  for(const {entry,values} of rows){
    const tr=body.insertRow(),name=element('th',entry.name);name.scope='row';tr.append(name);
    for(const column of matrix.columns)tr.append(element('td',values.get(column)?.join(' ／ ')??'—'));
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
  const show=()=>{if(node.open&&!node.querySelector('table'))node.append(tableFor(entry));};
  node.addEventListener('toggle',show);node.open=open;show();return node;
}
function render(){
  const term=$('query').value.trim().toLowerCase(),kind=$('kind').value;
  $('group-note').hidden=kind!=='encounter'||singleMode;
  const rows=singleMode?matrix.rows.filter(row=>row.entry.search.includes(term)):entries.filter(e=>e.category===kind&&e.search.includes(term));
  const start=page*size,end=Math.min(start+size,rows.length);
  $('summary').textContent=rows.length?rows.length+'件中 '+(start+1)+'〜'+end+'件':'該当なし';
  $('previous').disabled=page===0;$('next').disabled=end>=rows.length;
  const visible=rows.slice(start,end);
  if(singleMode)$('results').replaceChildren(...(visible.length?[matrixView(visible)]:[]));
  else $('results').replaceChildren(...visible.map((e,i)=>entryView(e,i===0)));
}
async function load(){
  const current=++request,edition=$('edition').value;
  $('summary').textContent='読み込み中…';$('results').replaceChildren();$('previous').disabled=$('next').disabled=true;entries=[];matrixEntries=[];matrix={columns:[],rows:[]};
  try{
    if(!cache.has(edition))cache.set(edition,loadContent(undefined,{edition}).then(data=>battleRuleEntries(data).map(e=>({
      ...e,search:[e.name,e.detail,e.id,...e.groups.flatMap(g=>g.rows.flatMap(r=>singleMode?[r.label,r[mode]]:[r.label,r.classic,r.frontline]))].join(' ').toLowerCase()
    }))));
    const result=await cache.get(edition);if(current!==request)return;entries=result;page=0;
    if(requestedId){const entry=entries.find(e=>e.id===requestedId);if(entry){$('kind').value=singleMode?matrixKind(entry):entry.category;$('query').value=entry.id;}requestedId=null;}
    if(singleMode)prepareMatrix();
    updateLinks();render();
  }catch(error){cache.delete(edition);if(current===request)$('summary').textContent=error.message;}
}
$('kind').addEventListener('change',()=>{
  page=0;if(singleMode){$('matrix-section').value='';prepareMatrix();}rememberFilters();render();
});
$('matrix-section').addEventListener('change',()=>{page=0;buildMatrix();rememberFilters();render();});
$('query').addEventListener('input',()=>{page=0;rememberFilters();render();});
$('edition').addEventListener('change',()=>{rememberFilters();load();});
function updateSharedVisibility(){
  $('results').classList.toggle('differences-only',$('hide-shared').checked);
}
$('hide-shared').addEventListener('change',updateSharedVisibility);
updateSharedVisibility();
for(const [id,step] of [['previous',-1],['next',1]])$(id).addEventListener('click',()=>{page+=step;render();$('summary').scrollIntoView({block:'start'});});
load();
