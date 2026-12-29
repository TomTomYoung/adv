import {siteMenu,transferChoices} from './fire-sites.js';
import {rareActions} from './rare-lamps.js';
import {oil,oilId,oils} from './oil-catalog.js';
import {offer} from './oil-sources.js';
import {kit,at,trip,progress,same,persistent,running,spec,delta,sourceOf,lightFire} from './flame.js';
import {fieldItemUser,removeStatus,statusLevel} from './status-effects.js';
import {heldCount,moveHolding} from './inventory.js';
import {partyLamps,publishLamps,fireRun} from './personal-lights.js';
import {trapsOnFloor,trapDisabled} from './scouting.js';
import {signalFieldChange} from './field-signals.js';
import {dungeonEffectActive} from './dungeons.js';
import {activeFireHazards,attemptIgnition,ignitionReason} from './fire-hazards.js';

export const actionsFor=(d,s,l)=>{
  const rows=[];
  function action(section,key,label,description,reason,apply){
    rows.push({section,key,label,description,reason:reason||'',intent:{type:'firecraft',key,lamp:l?.id},apply});
  }
  function exchange(section,key,label,description,{cost={},gold=0,reason},run){
    const needs=Object.entries(cost);
    const shortage=needs.find(([id,n])=>(s.inventory[id]??0)<n);
    const price=[gold?gold+'G':'',...needs.map(([id,n])=>d.items[id].name+' ×'+n+'（所持 '+(s.inventory[id]??0)+'）')].filter(Boolean).join('　');
    action(section,key,label,[description,price].filter(Boolean).join('　'),reason||(s.gold<gold?'所持金が足りません。':shortage?'材料が足りません。':''),g=>{
      s.gold-=gold;
      for(const [id,n] of needs)g.give(id,-n);
      run(g);
    });
  }
  for(const o of oils){
    const {id,n,name,source,effect,other,group}=o,p=offer(d,s,n),stock=s.inventory[id]??0;
    const full=stock>=d.system.maxStack&&!p.preparation;
    const detail=[effect,source,other].filter(Boolean).join('　');
    const buy=g=>{p.done?.();if(!p.preparation)g.give(id,1);g.notify(p.preparation?p.label+'。':name+'を1瓶入手しました。');};
    const options={...p,reason:full?'これ以上持てません。':p.reason};
    const label=name+' ×'+stock+'　'+p.label;
    exchange(group,'get:'+n,label,detail,options,buy);
    if(!p.reason&&(n<41||n>50))exchange('この場所で入手','get:'+n,label,detail,options,buy);
    if(stock>0&&n<=20)exchange('料理','cook:'+n,name+' ／ '+other.split('。')[0],other+'　生存者全員に適用。次の戦闘への効果は一食分だけ。',{cost:{[id]:1,ration:1}},g=>cook(g,n));
  }
  siteMenu(d,s,action,exchange);
  rareActions(d,s,exchange);
  repairs(d,s,action,exchange);
  const mirror=sourceOf(s,50),p=mirror?.flame.mirror;
  if(p&&s.dungeons?.active?.id==='region_4'&&p.steps<=8){
    action('火の力','returnMirror','火を消して戻る',d.maps[p.map].name+'（'+p.x+', '+p.y+'） 残り'+(8-p.steps)+'歩','',g=>{
      if(!g.walkable(d.maps[p.map],p.x,p.y))return g.notify('戻り先が塞がれています。');
      mirror.lit=false;delete mirror.flame;publishLamps(d,s);g.teleport(p.map,p.x,p.y,p.facing);
    });
  }
  if(sourceOf(s,56))for(const [id,loan] of Object.entries(running(s).library?.loans??{})){
    action('火の力','return:'+id,d.actors[id].name+'の本を返す','忘却の栞を外し、封じた技能を戻す。','',g=>{
      returned(s,id,loan.book);delete running(s).library.loans[id];g.notify('司書が本を受け取りました。');
    });
  }
  const ctx=fireRun(d,s);
  if(ctx)for(const f of ctx.spec.fixtures.filter(f=>same(f,s.location))){
    const v=persistent(s,'kagaribi').fires.fixtures[f.id];
    for(const o of oils.filter(o=>s.inventory[o.id]>0)){
      const problem=v.lit?(v.fuel===null||v.fuel>=f.capacity?'給油は不要です。':''):ignitionReason(d,s);
      exchange('備付火台','fixture:'+o.n,f.name+' ／ '+o.name,v.lit?'継ぎ足す。現在の火は変化しない。':'給油して点火。'+o.effect,{cost:{[o.id]:1},reason:problem},g=>{
        v.oil=o.n;
        if(!v.lit){
          if(!attemptIgnition(g))return;
          v.effect=f.effect;v.lit=true;lightFire(v,f.id,{site:{map:f.map,x:f.x,y:f.y}});delete v.expired;
        }
        v.fuel=f.capacity;g.notify(f.name+'に給油しました。');signalFieldChange(d,s,'light');
      });
    }
    if(!v.lit&&v.expired&&sourceOf(s,53))action('火の力','revive','残り火を採る',f.name+' ／ '+ctx.spec.effects[v.expired.effect].name+' '+(oil(v.expired.flame.oil)?.name??''),'',g=>{
      ctx.run.ember=structuredClone(v.expired);s.inventory[ctx.spec.emberItem]=1;delete v.expired;g.notify('種火を採りました。');
    });
  }
  return rows;
};

export function returned(s,id,book){
  if(trip(s).read?.[id]===book){
    const type=book.split('_').at(-1);
    kit(s).flags[['gateReturned','holyReturned','breatheReturned'][type]]=true;
    delete trip(s).read[id];
  }
}
export function cook(g,n){
  const s=g.state,meals={1:[35,8],2:[25,12],7:[30,10],11:[40,4],20:[50,0]},[hp,mp]=meals[n]??[25,8];
  for(const id of s.members){
    const a=s.actors[id],max=g.stats(id);if(a.hp<=0)continue;
    a.hp=Math.min(max.hp,a.hp+hp);a.mp=Math.min(max.mp,a.mp+mp);
    const status=({5:'wet',9:'poison',14:'weakened'})[n];
    if(status&&a.statuses.includes(status)){
      if(n!==14&&statusLevel(a,status)>1)a.statusLevels[status]--;else removeStatus(a,status);
    }
  }
  kit(s).meal=n;g.notify(oil(n).other);
}
export function leakAt(d,s,p){
  const h=activeFireHazards(d,s,p).find(x=>x.kind==='water_leak');
  return h?.id;
}
function repairs(d,s,action,exchange){
  const t=trip(s),f=progress(s),pos=s.location,where=(...p)=>at(s,...p);
  function use(n,key,ok,label,run,output,qty=1){
    const o=oil(n);if(!s.inventory[o.id])return;
    const full=output&&(s.inventory[output]??0)+qty>d.system.maxStack;
    exchange('燃料・修理','work:'+n+':'+key,o.name+' ／ '+label,o.other,{cost:{[o.id]:1},reason:full?'袋に空きがありません。':!ok?'場所や条件を確認してください。':''},g=>{
      if(output)g.give(output,qty);
      run();g.notify(label+'。');
    });
  }
  use(21,'part',where('kagaribi_crossroads'),'発電機を回して機関部品を回収',()=>{},'machine_part');
  if(pos&&s.inventory[oilId(22)])for(const h of d.dungeons[s.dungeons?.active?.id]?.hazards??[]){
    if(h.kind==='water_leak'&&h.points.some(p=>p.map===pos.map&&Math.abs(p.x-pos.x)+Math.abs(p.y-pos.y)<=3&&leakAt(d,s,p)===h.id))
      use(22,h.id,true,h.name+'を止める',()=>{(kit(s).trip.pumps??={})[h.id]=true;});
  }
  const cart=s.flags.mine?.cartOpen;
  use(23,'cart',where('region_2_f6'),cart?'洗浄水で全装備の塩を落とす':'台車路を開通',()=>{
    if(cart)for(const v of Object.values(s.gear.items))v.salt=0;else (s.flags.mine??={}).cartOpen=true;
  });
  use(24,'hoist',where('region_2_f7')&&!f.hoist,'補給箱を引き上げる',()=>{kit(s).flags.hoist=true;},'rope',2);
  if(s.inventory[oilId(25)])for(const [key,v] of Object.entries(s.gear.items))if(v.salt>0)use(25,key,true,d.items[v.item].name+' '+key+' 塩'+v.salt+'を落とす',()=>{v.salt=Math.max(0,v.salt-2);});
  const grid=running(s).power;
  use(26,'repair',grid?.repairs>0&&!t.service&&spec(d,s).power.devices.some(v=>v.kind==='repair'&&same(pos,v)),'修復装置の残り回数を戻す',()=>{grid.repairs--;kit(s).trip.service=true;});
  if(pos&&s.inventory[oilId(27)])for(const x of trapsOnFloor(d,s)){
    if(['needle','arrow'].includes(x.trap.kind)&&s.scouting?.traps[x.key]?.discovered&&!trapDisabled(s,x.key))
      use(27,x.key,!t.safe?.[x.key],'一度だけ安全に通る（'+x.x+', '+x.y+'）',()=>{(kit(s).trip.safe??={})[x.key]=true;});
  }
  use(28,'suit',!kitView(s).sealed,'潜水具の継ぎ目を補修',()=>{kit(s).sealed=true;});
  const walls=persistent(s,'region_2').walls;
  for(const w of spec(d,s).walls?.walls??[]){
    const [x,y]=delta[pos.facing]??[0,0];
    if(w.map===pos.map&&w.x===pos.x+x&&w.y===pos.y+y&&!walls.broken.includes(w.id))
      use(29,w.id,true,w.name+'を開く',()=>{walls.broken.push(w.id);});
  }
  use(30,'forge',!kitView(s).coupon&&(s.townLocation==='e2_canal_forge'||!d.locations.e2_canal_forge&&s.townLocation==='hikarigaeri_equipment_shop'),'エンの炉に火を入れる',()=>{kit(s).coupon=true;});
}
const kitView=s=>s.firecraft??{};
export function fireAction(g,intent){
  const {state:s,data:d}=g,l=s.personalLights?.find(v=>v.id===intent.lamp);
  if(!['town','dungeon'].includes(s.mode)||s.waiting||s.battle||!s.personalLights)return false;
  if(intent.key==='pour'){
    const o=oil(intent.n),from=intent.source;
    if(!o||o.id!==intent.item||!partyLamps(s).includes(l)||![...s.members,'shared'].includes(from)||!heldCount(d,s,o.id,from)||!fieldItemUser(d,s,from).ok||!dungeonEffectActive(d,s,'item',o.id)||l.oil===o.n&&l.fuel===l.capacity)return false;
    if(from!=='shared')moveHolding(d,s,o.id,from,'shared');
    g.give(o.id,-1);l.oil=o.n;l.fuel=l.capacity;publishLamps(d,s);g.notify(o.name+'を給油。'+(l.lit?'現在の火はそのまま。':'')+'次の点火から有効です。');return true;
  }
  const row=transferChoices(d,s,l).find(r=>r.key===intent.key)??actionsFor(d,s,l).find(r=>r.key===intent.key);
  if(!row||row.reason){if(row)g.notify(row.reason);return false;}
  row.apply(g);return true;
}
