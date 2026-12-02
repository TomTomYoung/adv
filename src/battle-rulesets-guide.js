import {loadContent} from './core/loader.js';
import {battleRuleEntries} from './application/battle-rulesets.js';
const $=id=>document.getElementById(id);
const element=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
const size=25,cache=new Map();
let entries=[],page=0,request=0;
function render(){
 const term=$('query').value.trim().toLowerCase(),kind=$('kind').value;
 $('group-note').hidden=kind!=='encounter';
 const rows=entries.filter(e=>e.category===kind&&[e.name,e.detail,e.id,e.classic,e.frontline].join(' ').toLowerCase().includes(term));
 const start=page*size,end=Math.min(start+size,rows.length);
 $('summary').textContent=rows.length?rows.length+'件中 '+(start+1)+'〜'+end+'件':'該当なし';
 $('previous').disabled=page===0;$('next').disabled=end>=rows.length;
 $('results').replaceChildren(...rows.slice(start,end).map(e=>{
  const section=element('article','');section.className='entry';
  section.append(element('h3',e.name),element('small',e.id),element('p',e.detail));
  const rules=element('div','');rules.className='rules';
  const descriptions=e.classic===e.frontline?[['共通',e.classic]]:[['クラシック',e.classic],['フロントライン',e.frontline]];
  for(const [name,text] of descriptions){const p=element('p','');p.append(element('strong',name),document.createTextNode(text));rules.append(p);}
  section.append(rules);return section;
 }));
}
async function load(){
 const current=++request,edition=$('edition').value;
 $('summary').textContent='読み込み中…';$('results').replaceChildren();$('previous').disabled=$('next').disabled=true;entries=[];
 try{
  if(!cache.has(edition))cache.set(edition,loadContent(undefined,{edition}).then(battleRuleEntries));
  const result=await cache.get(edition);if(current!==request)return;entries=result;page=0;render();
 }catch(error){cache.delete(edition);if(current===request)$('summary').textContent=error.message;}
}
$('kind').addEventListener('change',()=>{page=0;render();});$('query').addEventListener('input',()=>{page=0;render();});
$('edition').addEventListener('change',load);
for(const [id,step] of [['previous',-1],['next',1]])$(id).addEventListener('click',()=>{page+=step;render();$('summary').scrollIntoView({block:'start'});});
load();
