import {guideCatalog, matchesText, routes, skillKinds, typeName} from './application/guide-catalog.js';
import {guideLink, tableLink} from './view/guide-links.js';
import {skillArt, weaponArt} from './view/catalog-emblems.js';

const size=24;
const views=new Map();
let catalog;
function el(tag,cls,...contents) {
  const n=document.createElement(tag);
  if (cls) n.className=cls;
  n.append(...contents);
  return n;
}
const button=(label,fn)=>{
  const b=el('button','',label);
  b.type='button'; b.addEventListener('click',fn);
  return b;
};
function select(form,title,list,placeholder='すべて') {
  const input=el('select','',new Option(placeholder,''));
  for (const [key,text] of Object.entries(list)) input.add(new Option(text,key));
  form.append(el('label','',title,input));
  return input;
}
function badge(row) {
  if (row.type) {
    const tier=row.recipe?(row.id.startsWith('exp_t2_')?2:1):0;
    return el('span','plate weapon tier'+tier,weaponArt(row.type,tier));
  }
  return el('span','plate '+(row.paths[0].kind==='enemy'?'enemy':row.kind),skillArt(row));
}
function caption(r) {
  if (r.type) return typeName(r.type)+'　'+(r.recipe?'製作可':'基本武器');
  return skillKinds[r.kind]+'　'+r.costs[0];
}
function tile(r,section) {
  const n=guideLink('',section,r.id);
  n.className='folio'; n.dataset.entry=r.id;
  const info=el('span','folio-main',el('small','',caption(r)),el('strong','',r.name));
  const hint=r.type?r.stats.join('　'):r.effect.replace(/^MP\d+。/,'');
  info.append(el('span','blurb',hint));
  const path=r.paths[0];
  const tail=r.type ? ('購入 '+r.price+'G'+(r.recipe?'　工賃 '+r.recipe.price+'G':r.initial.length?'　初期装備あり':'')+(r.paths.some(p=>p.kind==='ticket')?'　引換券':'')+(r.drops.length?'　宝箱':''))
    : path.label+(r.paths.length>1?'　ほか'+(r.paths.length-1)+'件':'');
  n.append(badge(r),info,el('span','folio-tail',tail));
  return n;
}
function linkLine(links) {
  return el('div','codex-links',...links.map(l=>guideLink(l.name,l.section,l.id)));
}
function block(title,...children) {
  return el('div','folio-block',el('h3','',title),...children);
}
function pathPanel(r) {
  const only=r.paths[0].kind;
  const title=r.type?'入手方法':only==='enemy'?'使用する魔物':only==='item'?'発動条件':only==='book'?'借り方':'習得条件';
  const panel=block(title);
  if (!r.type && r.paths.length>1) panel.append(el('p','', '次のいずれかの条件で使えます。'));
  for (const p of r.paths) {
    const item=el('div','route',el('strong','',p.label));
    for (const step of p.steps) item.append(el('p','',step));
    if (p.links.length) item.append(linkLine(p.links));
    panel.append(item);
  }
  if (only==='enemy' && r.monsters.length) panel.append(linkLine(r.monsters));
  if (r.paths.some(p=>p.kind==='job' && p.steps[0]?.includes('通算'))) {
    panel.append(el('p','subnote','クラスLvはその職での戦闘参加数で上がります。戦闘開始時にHPが残っている参加者は、逃走や敗北も含めて1戦と数えます。'));
  }
  if (!r.type && only==='shop') panel.append(el('p','subnote','給油設備の修理は「帰らない灯番」の完了後。1か所につきロープ1本を使います。'));
  return panel;
}
function detail(data,r,c) {
  const weapon=Boolean(r.type), content=el('article','folio-detail');
  const info=el('div','folio-main',el('small','',caption(r)),el('h2','',r.name));
  if (weapon) {
    info.append(el('p','stat-line',r.stats.join('　')),el('p','','通常攻撃の射程 '+r.reach+'　距離2での威力 '+r.damage+'（フロントライン）'));
  } else {
    info.append(el('p','',r.effect),el('p','stat-line',r.costs.join('　')+'　／　'+r.target));
  }
  content.append(el('div','folio-head',badge(r),info));
  const body=el('div','folio-body'), left=el('div','',pathPanel(r)),right=el('div','');
  if (weapon) {
    left.append(block('装備できるクラス',linkLine(r.jobs.map(id=>({id,name:data.jobs[id].name,section:'classes'})))));
    const family=c.weapons.filter(w=>w.type===r.type);
    const compare=block('同じ系統の武器');
    for (const w of family) {
      const line=el('div','sibling',w===r?el('b','',w.name):guideLink(w.name,'weapons',w.id),el('span','',w.stats.join('　')),w.price+'G');
      compare.append(line);
    }
    right.append(compare);
    const learn=r.skills.filter(s=>s.spec.learn);
    if (learn.length) {
      const arts=block('この武器で覚える技');
      for (const s of learn) arts.append(el('p','',guideLink(s.name,'skills',s.id),'　',s.paths[0].label));
      right.append(arts);
    }
    const related=r.skills.filter(s=>!s.spec.learn);
    if (related.length) right.append(block('この武器が使用条件に合う技',el('p','subnote','習得とクラスの条件は技ごとに異なります。'),
      linkLine(related.map(s=>({id:s.id,name:s.name,section:'skills'})))));
    right.append(tableLink('装備の性能表を開く',{kind:'item',id:r.id}));
  } else {
    if (r.usage.length) right.append(block('使用条件',...r.usage.map(t=>el('p','',t))));
    if (r.gear.length) right.append(block('対応する武器と入手先',linkLine(r.gear.map(w=>({name:w.name,id:w.id,section:'weapons'})))));
    if (r.advancement.length) right.append(block('習得後の成長',...r.advancement.map(t=>el('p','',t))));
    const upgrades=data.expedition.products[r.id]?.upgrades;
    if (upgrades) right.append(block('上位教習の効果',...Object.entries(upgrades).map(([n,t])=>el('p','','技能Lv'+n+'　'+t))));
    if (r.monsters.length && r.paths[0].kind!=='enemy') right.append(block('この技を使う魔物',linkLine(r.monsters)));
    const note=el('div','codex-links',tableLink('効果・射程・レベル別の性能表',{kind:r.kind,id:r.id}));
    if (r.spec.effects?.some(e=>e.type==='set_trap')) note.append(guideLink('罠の使い方','traps'));
    if (r.id.startsWith('medicine_')) note.append(guideLink('調合薬の副作用','medicines'));
    right.append(note);
  }
  body.append(left,right);content.append(body);
  return content;
}

function makeView(data,section) {
  const arms=section==='weapons', all=catalog[section], root=document.getElementById(section);
  const title=arms?'武器図鑑':'スキル図鑑';
  const heading=el('h2','',title); heading.tabIndex=-1;
  const total=el('strong','result-count');
  const list=el('div','folio-list',el('div','catalog-title',heading,total));
  const form=el('form','finder'), q=el('input');
  q.type='search'; q.autocomplete='off';
  q.placeholder=arms?'水切り剣、製作、アダ…':'閃光斬り、ニオ、毒…';
  form.append(el('label','query',arms?'武器名・入手先・装備者':'技名・効果・習得条件',q));
  const category=select(form,arms?'武器の系統':'種別',arms?Object.fromEntries(data.jobProfile.equipmentTypes.weapon.map(k=>[k,typeName(k)])):skillKinds);
  const access=select(form,arms?'入手方法':'習得方法',arms?{initial:'初期装備',shop:'購入',ticket:'引換券',craft:'製作',drop:'宝箱'}:{party:'仲間が習得',...routes});
  const ownerOptions={};
  if (!arms) {
    for (const [id,a] of Object.entries(data.actors)) ownerOptions['actor:'+id]=a.name+'の固有技';
  }
  for (const [id,j] of Object.entries(data.jobs)) ownerOptions['job:'+id]=j.name;
  const owner=select(form,arms?'装備できるクラス':'固有技・習得クラス',ownerOptions);
  const clear=button('リセット',()=>{form.reset();refresh();q.focus();});
  form.append(clear);
  const grid=el('div','folio-grid'), status=el('div','catalog-status');
  status.setAttribute('role','status');
  const pager=el('div','folio-pager'), bottom=el('div','folio-pager');
  const sheet=el('div','folio-sheet');
  let matched=all, page=0, previousId='', focusY=0, lastScroll=0;
  function refresh(keepPage=false) {
    if (!keepPage) page=0;
    matched=all.filter(r=>{
      if (category.value && (arms?r.type:r.kind)!==category.value) return false;
      if (access.value==='party') {
        if (!r.paths.some(p=>!['enemy','item','book'].includes(p.kind))) return false;
      } else if (access.value && !r.paths.some(p=>p.kind===access.value)) return false;
      if (owner.value) {
        const [kind,id]=owner.value.split(':');
        if (!(kind==='job'?r.jobs:r.people).includes(id)) return false;
      }
      return matchesText(r,q.value);
    });
    const step=arms?all.length:size, pages=Math.ceil(matched.length/step);
    page=Math.max(0,Math.min(page,pages-1));
    const start=page*step, visible=matched.slice(start,start+step);
    total.textContent=matched.length+' / '+all.length+'件';
    status.textContent=matched.length ? (pages>1?(start+1)+'〜'+(start+visible.length)+'件を表示':'全'+matched.length+'件を表示'):'該当なし。検索語を短くするか、絞り込みをリセットしてください。';
    grid.replaceChildren(...visible.map(r=>tile(r,section)));
    for (const bar of [pager,bottom]) {
      bar.replaceChildren(); bar.hidden=pages<2;
      if (bar.hidden) continue;
      const change=(n)=>{
        page=n;refresh(true);
        if (bar===bottom) form.scrollIntoView({block:'start'});
        const target=pager.querySelector('select');
        target?.focus({preventScroll:true});
      };
      const prev=button('前へ',()=>change(page-1)),next=button('次へ',()=>change(page+1));
      prev.disabled=page===0;next.disabled=page===pages-1;
      const picker=el('select'); picker.setAttribute('aria-label','ページ');
      for (let i=0;i<pages;i++) picker.add(new Option((i+1)+' / '+pages,String(i)));
      picker.value=String(page); picker.onchange=()=>change(Number(picker.value));
      bar.append(prev,picker,next);
    }
  }
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',()=>refresh());
  list.append(form,el('div','catalog-summary',status,pager),grid,bottom);
  root.append(list,sheet);
  grid.addEventListener('click',e=>{
    const link=e.target.closest('a[data-entry]');
    if (link) {previousId=link.dataset.entry;focusY=link.getBoundingClientRect().top;lastScroll=window.scrollY;}
  });
  refresh();
  return (key,event)=>{
    const selected=all.find(r=>r.id===key);
    list.hidden=Boolean(selected);sheet.hidden=!selected;
    if (selected) {
      const sequence=matched.includes(selected)?matched:all;
      const pos=sequence.indexOf(selected);
      const back=guideLink('‹ '+(arms?'武器':'スキル')+'一覧に戻る',section);
      const nav=el('div','detail-nav',back);
      if (pos>0) nav.append(guideLink('前の'+(arms?'武器':'技'),section,sequence[pos-1].id));
      if (pos+1<sequence.length) nav.append(guideLink('次の'+(arms?'武器':'技'),section,sequence[pos+1].id));
      sheet.replaceChildren(nav,detail(data,selected,catalog));
      sheet.querySelector('h2').tabIndex=-1;
      if (event) sheet.querySelector('h2').focus({preventScroll:true});
      root.scrollIntoView({block:'start'});
    } else {
      sheet.replaceChildren();
      const prev=event?new URL(event.oldURL).hash:'';
      const card=Array.from(grid.children).find(n=>n.dataset.entry===previousId);
      if (prev.startsWith('#'+section+'/') && card) {
        window.scrollTo(0,lastScroll);
        window.scrollBy(0,card.getBoundingClientRect().top-focusY);
        card.focus({preventScroll:true});
      } else {
        window.scrollTo(0,0);
        if (event) heading.focus({preventScroll:true});
      }
    }
  };
}
export function showCatalog(data,section,key,event) {
  catalog??=guideCatalog(data);
  if (!views.has(section)) views.set(section,makeView(data,section));
  views.get(section)(key,event);
}
