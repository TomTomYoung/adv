import {loadContent} from './core/loader.js';
import {battleRuleEntries} from './application/battle-rulesets.js';
const $=id=>document.getElementById(id);
const element=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;};
const size=25,cache=new Map();
let entries=[],page=0,request=0;
let requestedId=new URLSearchParams(location.search).get('id');
function tableFor(entry){
  const table=element('table');table.setAttribute('aria-label',entry.name+'の全パラメータ');
  const head=table.createTHead().insertRow();
  for(const label of ['項目','クラシック','フロントライン']){const cell=element('th',label);cell.scope='col';head.append(cell);}
  for(const group of entry.groups){
    if(!group.rows.length)continue;
    const body=table.createTBody(),heading=element('th',group.title);heading.scope='rowgroup';heading.colSpan=3;body.insertRow().append(heading);
    for(const row of group.rows){
      const tr=body.insertRow(),field=element('th',row.label);field.scope='row';tr.append(field,element('td',row.classic),element('td',row.frontline));
    }
  }
  return table;
}
function entryView(entry,open){
  const node=element('details');node.className='entry';
  const summary=element('summary');summary.append(element('strong',entry.name),element('span',entry.detail));node.append(summary);
  const show=()=>{if(node.open&&!node.querySelector('table'))node.append(tableFor(entry));};
  node.addEventListener('toggle',show);node.open=open;show();return node;
}
function render(){
  const term=$('query').value.trim().toLowerCase(),kind=$('kind').value;
  $('group-note').hidden=kind!=='encounter';
  const rows=entries.filter(e=>e.category===kind&&(!term||e.search.includes(term)));
  const start=page*size,end=Math.min(start+size,rows.length);
  $('summary').textContent=rows.length?rows.length+'件中 '+(start+1)+'〜'+end+'件':'該当なし';
  $('previous').disabled=page===0;$('next').disabled=end>=rows.length;
  $('results').replaceChildren(...rows.slice(start,end).map((e,i)=>entryView(e,i===0)));
}
async function load(){
  const current=++request,edition=$('edition').value;
  $('summary').textContent='読み込み中…';$('results').replaceChildren();$('previous').disabled=$('next').disabled=true;entries=[];
  try{
    if(!cache.has(edition))cache.set(edition,loadContent(undefined,{edition}).then(data=>battleRuleEntries(data).map(e=>({
      ...e,search:[e.name,e.detail,e.id,...e.groups.flatMap(g=>g.rows.flatMap(r=>[r.label,r.classic,r.frontline]))].join(' ').toLowerCase()
    }))));
    const result=await cache.get(edition);if(current!==request)return;entries=result;page=0;
    if(requestedId){const entry=entries.find(e=>e.id===requestedId);if(entry){$('kind').value=entry.category;$('query').value=entry.id;}requestedId=null;}
    render();
  }catch(error){cache.delete(edition);if(current===request)$('summary').textContent=error.message;}
}
$('kind').addEventListener('change',()=>{page=0;render();});$('query').addEventListener('input',()=>{page=0;render();});
$('edition').addEventListener('change',load);
for(const [id,step] of [['previous',-1],['next',1]])$(id).addEventListener('click',()=>{page+=step;render();$('summary').scrollIntoView({block:'start'});});
load();
