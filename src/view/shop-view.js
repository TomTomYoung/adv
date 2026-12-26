import {shopIcon} from './shop-icons.js';

const slots={weapon:'武器',armor:'防具',charm:'装飾品'};
const types={consumable:'消耗品',material:'素材・道具',key:'鍵',dungeon_tool:'迷宮の道具'};
const stats={hp:'最大HP',mp:'最大MP',str:'力',vit:'防御',agi:'素早さ',int:'知力'};
const money=n=>n.toLocaleString('ja-JP')+' G';
const signed=n=>n>0?'+'+n:String(n);
function make(tag,cls,text){
  const el=document.createElement(tag);
  el.className=cls;
  if(text!==undefined)el.textContent=text;
  return el;
}
function button(cls,key,text,fn,disabled=false){
  const b=make('button',cls,text);
  b.type='button';b.dataset.focus=key;b.disabled=disabled;b.addEventListener('click',fn);
  return b;
}
function bar(label,...columns){
  const head=make('div','shop-bar');
  head.append(make('span','',label),...columns.map(column=>make('small','',column)));
  return head;
}
function select(view,item,actor){
  view.shopItem=item.id;
  view.inventoryAction={kind:'buy',item:item.id,focus:'shop:item:'+item.id,actor};
  view.render(view.model);
}
function products(view,m,item){
  const panel=make('section','shop-list');
  const list=make('nav','shop-products');
  list.dataset.scroll='shop:products:'+(m.town.id??'legacy');
  list.setAttribute('aria-label','商品一覧');
  for(const product of m.shop){
    const row=button('shop-product','shop:item:'+product.id,'',()=>select(view,product));
    row.dataset.controlGroup='shop:'+product.id;
    row.setAttribute('aria-pressed',String(product.id===item.id));
    row.append(shopIcon(product),make('span','',product.name),make('span','shop-price',money(product.price)));
    list.append(row);
  }
  panel.append(bar('商品一覧','価格'),list);
  return panel;
}
function details(view,m,item){
  const panel=make('section','shop-details');
  panel.setAttribute('aria-label','選択中の品物');
  panel.dataset.scroll='shop:details:'+item.id;
  const frame=make('div','shop-icon-frame'),info=make('div','shop-info'),title=make('div','shop-name');
  frame.append(shopIcon(item));
  title.append(make('h3','',item.name),make('small','',slots[item.slot]??types[item.type]??'道具'));
  if(item.sharedCount)title.append(make('small','shop-shared','共通の袋 '+item.sharedCount+'個'));
  info.append(title);
  if(item.stats)info.append(make('div','shop-spec',Object.entries(item.stats).map(([key,n])=>(stats[key]??key)+' '+signed(n)).join('　')));
  // Some older descriptions repeat the numeric bonuses with English stat keys.
  const text=item.slot?item.description.replace(/^[^。]*[+＋−-]\d+[^。]*。/,''):item.description;
  if(text)info.append(make('div','shop-description',text.replace(/。(?=.)/g,'。\n')));
  if(!item.canBuy)info.append(make('div','requirement',item.reason));
  const content=make('div','shop-description-block');
  content.append(info);panel.append(frame,content);
  if(item.craft){
    const c=item.craft,craft=make('div','shop-craft'),action=make('div','shop-craft-action');
    action.append(button('','shop:craft:'+item.id,'1個製作',()=>view.act({type:'weapon.craft',item:item.id}),!c.ok),
      make('span','',money(c.price)),make('small','','共通の袋へ'));
    craft.append(action,make('small','',c.materials.map(x=>x.name+' '+x.held+'/'+x.count).join('　')));
    if(!c.ok)craft.append(make('small','requirement',c.reason));
    content.append(craft);
  }
  return panel;
}
function people(view,m,item,selected){
  const panel=make('section','shop-recipients'),list=make('div','shop-character-cards');
  panel.setAttribute('aria-label','持たせる相手');
  list.dataset.scroll='shop:recipients';
  for(const actor of m.party){
    const r=item.recipients.find(r=>r.actor===actor.id);
    const card=button('shop-person','inventory:target:'+actor.id,'',()=>select(view,item,actor.id),m.busy);
    card.setAttribute('aria-pressed',String(actor.id===selected?.id));
    const name=make('span','shop-identity'),portrait=view.portrait(actor,'shop-portrait');
    portrait.alt='';
    const job=make('small','',actor.class);
    job.append(make('span','shop-level','　Lv.'+actor.level));
    name.append(make('b','',actor.name),job);
    const count=make('span','shop-count');
    if(item.slot){
      const held=make('small','','所持 '+r.count);
      held.append(make('span','shop-suffix','個'),make('span','',' / 装備'),make('span','shop-suffix','中'),make('span','',' '+r.equippedCount),make('span','shop-suffix','個'));
      count.append(make('span',r.equipAllowed?'shop-allowed':'shop-denied',r.equipAllowed?'装備可':'装備不可'),held);
    }else count.textContent=r.count+'個';
    card.append(portrait,name,count);
    list.append(card);
  }
  panel.append(bar('持たせる相手',item.slot?'':item.name),list);
  return panel;
}
function comparison(actor,preview){
  const block=make('section','shop-comparison');
  block.setAttribute('aria-label','装備と能力値の比較');
  if(!actor||!preview){
    block.append(make('div','shop-empty','持たせる相手を選ぶと能力値を比較できます'));
    return block;
  }
  const {current,after,maxLevel,atCap}=preview;
  const equipped=make('div','shop-equipped','現装備　'+current);
  if(!after)equipped.append(make('span','shop-denied','装備不可・持ち運び可'));
  const table=make('table','shop-stats');
  const labels=make('tr','');
  for(const name of ['能力','現在','装備後','Lv'+maxLevel])labels.append(make('th','',name));
  table.append(labels);
  for(const [key,label] of Object.entries(stats)){
    const row=make('tr',''),value=actor.stats[key],delta=after?after[key]-value:0;
    const next=make('td',delta>0?'shop-up':delta<0?'shop-down':'',after?after[key]:'—');
    if(delta)next.append(make('span','shop-delta',' ('+signed(delta)+')'));
    row.append(make('th','',label),make('td','',value),next,make('td','',atCap[key]));
    table.append(row);
  }
  block.append(equipped,table,make('small','shop-forecast','上限Lv'+maxLevel+'予測　現職・'+(after?'装備後':'現装備')));
  return block;
}
function belongings(m,item,actor){
  const side=make('div','shop-side');
  if(item.slot){
    side.classList.add('shop-with-stats');
    side.append(comparison(actor,item.recipients.find(r=>r.actor===actor?.id)?.preview));
  }
  const pack=make('section','shop-pack'),list=make('div','shop-owned-list');
  pack.setAttribute('aria-label',actor?actor.name+'の所持品':'所持品');
  pack.append(bar('所持品','現在','購入後'),list);
  if(actor){
    list.dataset.scroll='shop:pack:'+actor.id+':'+item.id;
    const stock=m.inventoryHolders.find(h=>h.id===actor.id)?.items??[];
    const chosen=stock.find(i=>i.id===item.id)??{...item,count:0};
    for(const i of [chosen,...stock.filter(i=>i.id!==item.id)]){
      const match=i.id===item.id,row=make('div','shop-owned'+(match?' shop-match':''));
      const label=make('span','shop-gear');
      label.append(shopIcon(i),make('span','',i.name));
      row.append(label,make('span','shop-current',i.count+'個'),
        make('span','shop-future',match&&item.canBuy?'→　'+(i.count+1)+'個':''));
      list.append(row);
    }
    if(!stock.length)list.append(make('div','shop-empty','現在の所持品なし'));
  }else if(!item.slot)list.append(make('div','shop-empty','持たせる相手を選んでください'));
  side.append(pack);
  return side;
}
function checkout(view,m,item,actor){
  const order=make('section','shop-order'),action=view.inventoryAction;
  const disabled=m.busy||!actor||!item.canBuy;
  const buy=button('shop-buy','shop:buy','購入',()=>{
    if(disabled||action!==view.inventoryAction||view.model!==m)return;
    view.inventoryAction={...action,purchased:true};
    view.act({type:'buy',item:item.id,actor:actor.id});
  },disabled);
  const bill=make('div','shop-bill'),price=make('span','','1個 ');
  price.append(make('b','shop-price',money(item.price)));
  bill.append(price);
  if(item.canBuy){
    const balance=make('span','shop-balance','購入後の所持金 ');
    balance.append(make('b','',money(m.gold-item.price)));
    bill.append(balance);
  }else bill.append(make('small','requirement',item.price>m.gold?money(item.price-m.gold)+' 不足':'購入不可'));
  order.append(buy,bill);
  return order;
}
export function renderShop(view,parent,m){
  const panel=make('section','panel-content shop-panel');
  panel.dataset.shopKind=m.town?.shopKind??'general';
  parent.append(panel);
  let head=parent.classList.contains('scene-window-body')&&parent.parentElement.querySelector('.shop-heading');
  if(!head){
    head=make('div','shop-heading');
    head.append(make('h2','',m.town?.shopLabel??'ショップ'));panel.append(head);
  }
  if(view.inventoryAction?.purchased&&m.notice){
    const notice=make('span','shop-receipt',m.notice);
    notice.setAttribute('role','status');head.append(notice);
  }
  const gold=make('div','shop-gold','所持金 ');
  gold.append(make('b','',money(m.gold)));gold.setAttribute('aria-live','polite');head.append(gold);
  if(!m.town?.shop){panel.append(make('p','','お店へ移動すると購入できます。'));return;}
  const action=view.inventoryAction;
  const item=m.shop.find(i=>i.id===(action?.item??view.shopItem))??m.shop[0];
  if(!item){panel.append(make('p','empty','品物はありません。'));return;}
  view.shopItem=item.id;
  const actor=m.party.find(a=>a.id===action?.actor);
  const contents=make('div','shop-contents');
  contents.append(products(view,m,item),details(view,m,item),people(view,m,item,actor),belongings(m,item,actor),checkout(view,m,item,actor));
  panel.append(contents);
}
