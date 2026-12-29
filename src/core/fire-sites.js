import {kit,progress,trip,persistent,at,same,consumeFuel,lightShape,lightFire,hasOil,copyFire} from './flame.js';
import {lightReaches} from './light-geometry.js';
import {oils,oil} from './oil-catalog.js';
import {partyLamps,fireRun,publishLamps,hasFlint,lampItemName} from './personal-lights.js';
import {ignitionReason,attemptIgnition} from './fire-hazards.js';
import {signalFieldChange} from './field-signals.js';


export const artificial=[
  {"n":11,"name":"交代番の双燭台","place":"篝火の迷宮 4F 交差路の詰所前。中継篝火の西2マス（6, 5）","effect":"「くらがり避け」。先頭の隊員の防御が20％上がる。並びを替えると守る相手も替わる。","source":"中継篝火を灯し、詰所の灯番から予備の燭皿を受け取る。空いている片側に取り付ける。","map":"kagaribi_crossroads","x":6,"y":5},
  {"n":12,"name":"荷役の吊り篝","place":"灯守の地下水道 3F 荷揚げ場。二つの給排水盤の間（6, 1）","effect":"味方全員の攻撃が10％上がる。「濡れ」状態の隊員は20％上がる。","source":"第一水路を排水し、荷揚げ場へ続く水密扉の前で鎖を拾う。荷揚げ場の滑車に掛けて篝を引き上げる。","map":"region_1_landing","x":6,"y":1},
  {"n":13,"name":"巻上機の鉄火鉢","place":"塩哭きの廃坑 7F 巻上詰所。洗浄場所の東2マス（5, 1）","effect":"武器に付いた塩1段階につき、持ち主の攻撃が5％上がる。上限15％。塩による性能低下と喪失の危険は残る。","source":"詰所の給油所を修理し、整備棚から巻き手を取る。火鉢の脚に取り付けて、床下の火床をせり上げる。","map":"region_2_f7","x":5,"y":1},
  {"n":14,"name":"苗守りの温床炉","place":"根喰みの地下庭園 4F 苗床詰所。育苗資材と植床の間（3, 2）","effect":"HPを回復する道具の回復量が25％増す。HPが半分以下の相手には50％増す。","source":"隣の植床で解熱胞子を育てる。収穫した薬効葉1枚を炉のひびに当て、伸びてきた根で継ぎ目を塞ぐ。","map":"region_3_f4","x":3,"y":2},
  {"n":15,"name":"聖歌席の七枝燭台","place":"鏡沈みの礼拝堂 1層。聖歌席の鏡の東隣（4, 3）","effect":"回復魔法を使うと、対象以外でHPの割合が最も低い生存者1人にも、回復量の半分が届く。単体魔法のみ。","source":"聖歌席の鏡を往復し、鏡にだけ映る七本目の枝を引き出して本体に差す。","map":"region_4_f1","x":4,"y":3},
  {"n":16,"name":"返却口の真鍮燭台","place":"灰時計の書庫 1層。「借り物の聖光」と「息継ぎの記録」の間（2, 5）","effect":"味方の知力が10％上がる。忘却の栞で技能を封じている隊員は25％上がる。","source":"「通路の余白」を借り、「余白の開門」で封印扉を一つ開けて本を返す。返却口から出た鍵で灯室を開ける。","map":"region_5_f1","x":2,"y":5},
  {"n":17,"name":"用心棒の門火","place":"眠れる地下市場 1層。護衛の雇用所の東隣（3, 5）","effect":"第1巡に限り、味方の攻撃と防御が各10％上がる。護衛を雇っている間は各20％上がる。","source":"魔物追いの仲介人に赤い蜜1個を渡す。開いた横道で通行札を拾い、門火の錠に差す。","map":"region_6_f1","x":3,"y":5},
  {"n":18,"name":"潜水夫の釣鐘火台","place":"黒潮の沈没城 1層。西の縦通路、残存空気2の北隣（1, 12）","effect":"水中戦で1巡ごとの空気消費が2から1に減る。開戦時の2と移動分は変わらない。","source":"残存空気2の床で鐘の栓を拾う。逆さの鐘にはめると、内側に空気がたまり油皿を使える。","map":"region_7_f1","x":1,"y":12},
  {"n":19,"name":"鋼打ちの足踏み炉","place":"鉄胎の機関廟 1層。修復装置の東隣（5, 3）","effect":"防御を選ぶと次の巡の通常攻撃が1.5倍になる。別の行動を選ぶと蓄えた力は消える。","source":"移送系統に通電し、修復装置の横の踏み板を一度踏む。留め金が掛かり、以後は配電を変えても使える。","map":"region_8_f1","x":5,"y":3},
  {"n":20,"name":"東西二星の観測灯","place":"星欠けの地下観測所 1層。天球儀の南隣から東へ5マス（6, 3）","effect":"点火時に東星なら味方の命中率が15ポイント、西星なら素早さが15％上がる。点火後に星を替えても火は変わらない。","source":"天球儀を東星と西星に合わせ、それぞれの配置で観測灯を調べる。二枚のレンズがそろうと火口が開く。","map":"region_9_f1","x":6,"y":3},
];
export const sites=artificial;
export const siteOf=origin=>sites.find(a=>'site_'+a.n===origin);
export const placed=(s,n)=>s.firecraft?.sites?.[n];
const phase=s=>persistent(s,'region_9').terrain?.phase;
const loc=a=>({map:a.map,x:a.x,y:a.y});
const newSite=a=>({...loc(a),capacity:90,lit:false,fuel:0,effect:null});
function unlock(s,a){
  const f=progress(s),power=persistent(s,'region_8').power;
  switch(a.n){
    case 11:return persistent(s,'kagaribi').fires?.fixtures.crossroads_main?.lit&&f.spareDish;
    case 12:return f.chain;
    case 13:return f.crank;
    case 14:return f.herb;
    case 15:return f.seventh;
    case 16:return f.gateReturned;
    case 17:return f.pass;
    case 18:return f.plug;
    case 19:return power?.circuits.includes('circuit_1_1')&&!power.disconnected.includes('repair_1');
    case 20:return (phase(s)==='east'?f.westLens:f.eastLens);
  }
}
export function fixedEvidence(ctx,p){
  const f=kit(ctx.state).flags;
  if(p.portal.id==='mirror_1_1')f.choir=true;
  if(p.portal.id==='mirror_2_3'&&f.choir)f.seventh=true;
}
function parts(s,action){
  const f=progress(s),camp=s.expedition?.camps??{},here=(...args)=>at(s,...args);
  function part(n,ok,key,label){
    if(!ok||f[key]||placed(s,n))return;
    const q=siteOf('site_'+n);
    action('この場所で入手','part:'+key,label,q.name+' ／ '+q.source,'',g=>{kit(s).flags[key]=true;g.notify(label+'。次は'+q.place+'へ。');});
  }
  part(11,here('kagaribi_crossroads')&&persistent(s,'kagaribi').fires?.fixtures.crossroads_main?.lit,'spareDish','灯番から予備の燭皿を受け取る');
  part(12,here('region_1_canal_a',9,1)&&persistent(s,'region_1').water?.controls.upper_gate===false,'chain','水密扉の前で鎖を拾う');
  part(13,here('region_2_f7')&&camp.mine_hoist?.supply,'crank','整備棚から巻き手を取る');
  part(17,here('region_6_f1',1,4)&&persistent(s,'region_6').market?.paid.includes('barter_1'),'pass','横道で通行札を拾う');
  part(18,here('region_7_f1',1,13),'plug','空気溜まりで鐘の栓を拾う');
}
export function siteMarkers(s){
  if(!s.location)return [];
  return sites.filter(a=>a.map===s.location.map&&s.discovered[a.map]?.includes(a.x+','+a.y)).map(a=>({
    id:'site_'+a.n,name:a.name,x:a.x,y:a.y,kind:'brazier',glyph:placed(s,a.n)?.lit?'灯':'台',lit:!!placed(s,a.n)?.lit,inInteractionRange:same(a,s.location)
  }));
}
export function fixedLights(d,s){
  return sites.filter(a=>a.map===s.location?.map&&placed(s,a.n)?.lit).map(a=>({
    id:'site_'+a.n,...loc(a),z:0,...lightShape(d,s,placed(s,a.n),3,a)
  }));
}
function updateRange(d,v){
  const map=d.maps[v.map],r=lightShape(d,{},v,3,v).radius;
  v.reach=[];
  for(let y=v.y-r;y<=v.y+r;y++)for(let x=v.x-r;x<=v.x+r;x++){
    if(Math.hypot(x-v.x,y-v.y)<=r&&map.tiles[y]?.[x]==='.'&&lightReaches(map.tiles,{},v,x,y))v.reach.push(x+','+y);
  }
}
export function tickSites(g){
  const s=g.state;
  for(const v of Object.values(s.firecraft?.sites??{})){
    if(!v.lit||v.fuel===null)continue;
    v.fuel=Math.max(0,v.fuel-consumeFuel(v,s.location,trip(s).revisited,v.capacity));
    if(v.fuel===0){
      v.expired={effect:v.effect,flame:copyFire(v)};v.lit=false;v.effect=null;
      if(v.map===s.location.map)g.notify(sites.find(a=>same(a,v)).name+'が油切れで消えました。');
    }
  }
}
const explain=v=>[siteOf(v?.flame?.origin)?.name??v?.flame?.origin,oil(v?.flame?.oil)?.name,v?.flame?.phase==='west'?'西星':v?.flame?.phase==='east'?'東星':''].filter(Boolean).join(' ＋ ');
export function siteMenu(d,s,action,exchange){
  parts(s,action);
  for(const a of artificial){
    const v=placed(s,a.n),here=same(a,s.location),key='site:'+a.n+':',title=a.name+' ／ ';
    const detail=[a.place,a.effect,a.source].join('　');
    const stock=v?(v.lit?'点灯 '+explain(v):'消灯')+'　'+v.fuel+'/'+v.capacity:'未復旧';
    const ready=unlock(s,a);
    const pay=a.n===14?{medicinal_leaf:1}:{};
    if(!here||v)action('人工火台',key+'guide',title+stock,detail,here?'「足元の火台」から操作できます。':'現地で操作できます。');
    if(!here)continue;
    const section='足元の火台';
    if(!v){
      if(a.n===20&&!ready){
        const lens=phase(s)==='east'?'eastLens':'westLens',star=phase(s)==='east'?'東星':'西星';
        action(section,key+'lens',title+star+'のレンズを合わせる',detail,progress(s)[lens]?'天球儀でもう一方の星に合わせてください。':'',g=>{
          kit(s).flags[lens]=true;g.notify(star+'のレンズを固定。もう一方の星を合わせてください。');
        });
      }
      exchange(section,key+'restore',title+'復旧',detail,{cost:pay,reason:ready?'':a.source},g=>{
        (kit(s).sites??={})[a.n]=newSite(a);g.notify(a.name+'を復旧しました。油を選んでください。');
      });
      continue;
    }
    for(const o of [{id:'torch',name:'予備灯油'},...oils].filter(o=>s.inventory[o.id])){
      exchange(section,key+'fill:'+o.id,title+o.name+'で給油',stock+'　'+(v.lit?'現在の火はそのまま。':'')+'次回点火　'+(o.effect??'追加効果なし'),
        {cost:{[o.id]:1},reason:v.fuel===v.capacity&&v.oil===o.n?'同じ油で満タンです。':''},g=>{
          v.fuel=v.capacity;if(o.n)v.oil=o.n;else delete v.oil;g.notify(a.name+'に'+o.name+'を注ぎました。');
        });
    }
    if(s.expedition?.reserve>0&&v.fuel<v.capacity)action(section,key+'reserve','予備油を注ぐ',stock+'　'+Math.min(v.capacity-v.fuel,s.expedition.reserve)+'単位','',g=>{
      const amount=Math.min(v.capacity-v.fuel,s.expedition.reserve);
      s.expedition.reserve-=amount;v.fuel+=amount;delete v.oil;g.notify(amount+'単位給油しました。');
    });
    const reason=!v.fuel?'油を入れてください。':!s.members.some(id=>s.actors[id].hp>0&&!s.actors[id].statuses.includes('wet')&&hasFlint(s,id))?'火打石を使える隊員が必要です。':ignitionReason(d,s);
    action(section,key+'toggle',title+(v.lit?'消灯':'点火'),stock+'　次の点火　'+(oil(v.oil)?.name??'普通の油')+'　'+a.effect,v.lit?'':reason,g=>{
      if(v.lit){v.lit=false;v.effect=null;g.notify(a.name+'を消しました。');}
      else{
        if(!attemptIgnition(g))return;
        v.lit=true;v.effect=a.n===11?'ward':'ordinary';delete v.expired;
        lightFire(v,'site_'+a.n,a.n===20?{phase:phase(s)}:{});updateRange(d,v);
        g.eventCue('light');g.notify(explain(v)+'が灯りました。');
      }
      signalFieldChange(d,s,'light');
    });
  }
}
export function transferChoices(d,s,l){
  if(!s.location||!partyLamps(s).includes(l))return [];
  const rows=[],here=sites.find(a=>same(a,s.location)),v=here&&placed(s,here.n);
  const add=(key,label,description,reason,apply)=>rows.push({key,label,description,reason:reason||'',intent:{type:'firecraft',key,lamp:l.id},apply});
  const deny=l.lit?'先にこの灯具を消してください。':!l.fuel?'先に給油してください。':s.actors[l.owner].statuses.includes('wet')?'濡れを解除してください。':ignitionReason(d,s);
  function move(from,to){
    to.flame=copyFire(from);to.effect=from.effect??'ordinary';to.lit=true;delete to.expired;
    if(to.map)updateRange(d,to);
    signalFieldChange(d,s,'light');publishLamps(d,s);
  }
  if(v){
    const old=!v.lit&&v.expired&&hasOil(s,53),source=old?v.expired:v;
    if(v.lit||old)add('adopt:'+here.n,old?'残り火を採る':'火台から採火',explain(source)+' → '+lampItemName(s,l)+'。現在の油を燃料として使います。',deny,g=>{
      if(!attemptIgnition(g))return;
      move(source,l);if(old)delete v.expired;g.notify(explain(l)+'を灯具に移しました。');
    });
    if(!v.lit)add('give:'+here.n,'火台へ移火',lampItemName(s,l)+' → '+here.name+'。火の効果を引き継ぎます。',!l.lit?'点灯した灯具を選んでください。':!v.fuel?'火台を給油してください。':ignitionReason(d,s),g=>{
      if(!attemptIgnition(g))return;
      move(l,v);g.notify(here.name+'へ火を移しました。');
    });
  }
  if(!fireRun(d,s)){
    if(l.lit)add('saveEmber','種火を採る','種火を一つ保持します。前の種火とは入れ替えます。','',g=>{
      kit(s).ember={effect:l.effect,flame:copyFire(l)};g.notify('種火を採りました。');
    });
    const ember=s.firecraft?.ember;
    if(ember&&!l.lit)add('moveEmber','種火を移す',explain(ember)+' → '+lampItemName(s,l),deny,g=>{
      if(!attemptIgnition(g))return;
      move(ember,l);delete kit(s).ember;g.notify('種火を移しました。');
    });
  }
  return rows;
}
export function siteSaveErrors(s){
  const all=s.firecraft?.sites;if(all===undefined)return [];
  if(!all||typeof all!=='object'||Array.isArray(all))return ['火台の記録が不正です。'];
  for(const [id,v] of Object.entries(all)){
    const a=sites.find(a=>String(a.n)===id);
    if(!a||!same(a,v)||v.capacity!==90||!Number.isInteger(v.fuel)||v.fuel<0||v.fuel>90||typeof v.lit!=='boolean'||v.lit&&(!v.fuel||!v.flame||!Array.isArray(v.reach)))return ['火台の座標または燃料が不正です。'];
  }
  return [];
}
