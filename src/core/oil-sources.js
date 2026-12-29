import {statusLevel,removeStatus} from './status-effects.js';
import {at,kit,progress,trip,persistent,running,spec,same,airPockets,current,hasLamp,siteFire,saltiest} from './flame.js';
import {oil,oilId} from './oil-catalog.js';

// Purchases and local jobs are explicit actions, never rewards for displaying a page.
export const merchants={
  1:['hikarigaeri_shop',5],2:['e2_q106_bakery',8],3:['oddland_market_supply',0,'殻割りを手伝う'],
  4:['library_garden',0,'向日葵を収穫して搾る'],5:['library_market',9],6:['oddland_canteen',0,'仕込みを手伝う'],
  11:['hikarigaeri_tavern',6],12:['oddland_market_inn',0,'牛肉を切り分ける'],13:['e2_q121_entry',10],
  14:['e2_canal_cat_market',7],15:['e2_canal_cat_market',12,'鴨を注文する'],16:['oddland_plateau_inn',12],
  17:['royal_harbor',0,'網の小魚を選別する'],18:['royal_fishers',0,'網を補修する',{soft_fiber:2}],
  19:['e2_q126_district',0,'薬効葉を届ける',{medicinal_leaf:2}],20:['oddland_supply',16],
  21:['hikarigaeri_shop',8],27:['e2_q199_entry',0,'時計師に依頼する',{machine_part:1}],
  28:['royal_shipyard',0,'船大工と交換する',{soft_fiber:2}]
};
export const quarry=[
  ['kagaribi_oilstore','kagaribi_oil_wax'],['kagaribi_manifold','kagaribi_soot_moth'],
  ['region_1_f1','waterwheel_beaver'],['region_2_f1','drill_mole'],['region_3_f1','candle_bee','garden_nectar_bee'],
  ['region_4_f1','glass_jellyfish'],['region_5_f1','book_silverfish'],['region_7_f1','anchor_squid'],
  ['region_8_f1','battery_hermit'],['region_9_f1','compass_magpie']
];
export const recipes=[
  [21,4],[3,23],[6,'quiet_spores','quiet_spores'],[1,51],[6,35,'hard_thorn'],
  [31,15],[28,38],[29,34],[32,3,'red_nectar','red_nectar'],[36,55]
];
export function mature(d,s,id,species){
  const p=persistent(s,'region_3').garden?.plants[id];
  return p?.species===species&&p.age>=d.dungeons.region_3.systems.garden.species[species].growth;
}
export function markHarvest(ctx,p){
  const f=kit(ctx.state).flags;
  if(mature(ctx.data,ctx.state,p.plot.id,'cool_spore'))f.mushroom=true;
  for(const [id,species,key] of [['root_crossing','root_bridge','bridge'],['nursery_bed','quiet_moss','moss'],['nursery_bed','cool_spore','herb']]){
    if(p.plot.id===id&&mature(ctx.data,ctx.state,id,species))f[key]=true;
  }
}
export function recordVictory(g,b,result){
  const s=g.state,p=s.location;if(!p)return;
  if(result==='repel')kit(s).trip.shadow=current(s);
  if(result!=='win')return;
  if(siteFire(s,23)){
    const v=saltiest(s);
    if(v){v.salt--;g.log('塩晶の舌火が'+g.data.items[v.item].name+'の塩を1段階落とした。');}
  }
  if(siteFire(s,25))for(const id of s.members){
    const a=s.actors[id];if(a.hp<=0||!a.statuses.includes('poison'))continue;
    const level=statusLevel(a,'poison');
    if(level===1)removeStatus(a,'poison');
    else if(level===2){
      delete a.statusLevels.poison;
      if(!Object.keys(a.statusLevels).length)delete a.statusLevels;
    }else a.statusLevels.poison--;
    g.log('熱取り茸の冷火が'+g.data.actors[id].name+'の毒を1段階軽くした。');
  }
  const t=kit(s).trip;
  const market=running(s).market;
  if(b.normal&&market?.escort>0&&hasLamp(s,7))market.escort=Math.min(30,market.escort+5);
  quarry.forEach(([map,...types],i)=>{
    if(map===p.map&&b.enemies.some(e=>types.includes(e.id)&&e.hp<=0)){
      (t.harvest??={})[31+i]=current(s);
      g.log(oil(31+i).name+'を採れます。移動する前に灯具の「油と採集」を開いてください。');
    }
  });
  if(b.enemies.some(e=>e.id==='kagaribi_kiln_warden'))kit(s).flags.warden=true;
  if(b.encounter==='machine_sentry')kit(s).flags.pin=true;
}
export function routeEvidence(g){
  const {state:s,data:d}=g,p=s.location,t=trip(s),f=progress(s);
  if(s.townLocation&&Object.values(merchants).some(m=>m[0]===s.townLocation))kit(s).flags['visit_'+s.townLocation]=true;
  if(s.townLocation==='e2_q199_tower')kit(s).flags.tower=true;
  if(!p)return;
  if(mature(d,s,'root_crossing','root_bridge'))kit(s).flags.bridge=true;
  if(t.waterGhost&&airPockets(d,s).some(q=>same(q,p)))kit(s).flags.ghostSafe=true;
  if(t.depthMark&&at(s,'region_10_f1',1,1))kit(s).flags.home=true;
  if(f.patrol&&at(s,'kagaribi_f1',8,5))kit(s).flags.metPatrol=true;
}
export function offer(d,s,n){
  const m=merchants[n],f=progress(s),t=trip(s),camp=s.expedition?.camps??{},fires=persistent(s,'kagaribi').fires?.fixtures;
  const here=(...args)=>at(s,...args);
  const town=s.townLocation,local=(id)=>town===id||(!d.locations?.[id]&&town==='hikarigaeri_guild');
  const get=(ok,label='受け取る',cost={},gold=0,done)=>({label,cost,gold,done,reason:ok?'':oil(n).source});
  const stage=(ok,label,key,price=0,run=false)=>({...get(ok,label,{},price,()=>{
    (run?kit(s).trip:kit(s).flags)[key]=true;
  }),preparation:true});
  if(m){
    const [id,price,label,cost]=m;
    const available=local(id)||(town==='hikarigaeri_guild'&&(f['order'+n]||f['visit_'+id]));
    if(n===2&&!f.bread)return stage(available,'胡麻の丸パンを買う', 'bread',3);
    if(n===2&&!f.aroma)return stage(available,'香りの元を尋ねる','aroma');
    if(n===27&&!f.tower&&!d.locations.e2_q199_tower)return stage(available,'組合で大時計塔の記録を見る','tower');
    return get(available&&(n!==27||f.tower),label??'買う',cost,price,()=>{kit(s).flags['order'+n]=true;});
  }
  if(n>=31&&n<=40)return get(t.harvest?.[n]===current(s),'倒した魔物から採油',{},0,()=>{delete t.harvest[n];});
  if(n>=41&&n<=50){
    const cost={};
    for(const v of recipes[n-41]){const id=typeof v==='number'?oilId(v):v;cost[id]=(cost[id]??0)+1;}
    return get(true,n===47?'海図を広げて調合':n===50?'二枚の鏡を向かい合わせて調合':'調合する',cost);
  }
  const raised=persistent(s,'region_7').air?.raised??[];
  switch(n){
    case 7:return get(here('region_3_f4',3,1),'赤蜜花の種を搾る',{nectar_seed:2});
    case 8:return get(here('region_3_f4')&&(f.bridge||mature(d,s,'root_crossing','root_bridge')),'庭師に橋の完成を報告');
    case 9:return get(here('region_3_f7',3,1),'塞道茨の種を搾る',{thorn_seed:2});
    case 10:return get(here('region_3_f7')&&f.vine,'蔓を降りた結果を報告');
    case 22:return get(here('region_1_landing')&&persistent(s,'region_1').water?.controls.upper_gate===false,'補給係から買う',{},10);
    case 23:return get(here('region_2_f3')&&s.flags.mine?.supportSecured,'支柱の脇から汲む');
    case 24:return get(here('region_2_f7')&&camp.mine_hoist?.supply,'整備棚を調べる');
    case 25:return get(here('region_2_f4')&&camp.mine_sorting?.supply,'手入れ台を調べる');
    case 26:{const grid=persistent(s,'region_8').power;
      return get(here('region_8_f1',3,4)&&grid?.circuits.includes('circuit_1_0')&&!grid.disconnected.includes('door_1'),'動力扉の点検箱を開く');}
    case 29:return get(here('region_2_f9',3,1),'作業台で試料管を回収');
    case 30:return get(here('kagaribi_kilns',7,1)&&s.flags.kagaribi?.kilnGate,'搬出口の油樽から汲む');
    case 51:return get(!!t.shadow&&t.shadow===current(s),'足元の影を調べる',{},0,()=>{delete t.shadow;});
    case 52:return get(here('kagaribi_f1',8,5)&&f.patrol,'巡灯夫の幽霊に話す');
    case 53:return get(here('kagaribi_kilns',3,5)&&f.warden&&fires?.kiln_calm?.lit,'炉の鬼火を調べる');
    case 54:return get(here('kagaribi_ossuary',11,5)&&fires?.ossuary_lamp?.lit&&s.flags.kagaribi?.nameplateTaken,'名札と帳面を照合する');
    case 55:return get(here('region_4_f2',1,2)&&t.lastMirror==='mirror_1_2','入口の鏡の幽霊に話す');
    case 56:return get(here('region_5_f1')||here('region_5_f2')?f.breatheReturned:false,'司書の返却印を受け取る');
    case 57:{const paid=here('region_6_f1')&&persistent(s,'region_6').market?.paid.includes('toll_1');
      return f.coin?get(paid,'幽霊に硬貨を返す'):stage(paid,'幽霊の落とした硬貨を拾う','coin');}
    case 58:return f.ghostSafe?get(here('region_7_f1'),'水夫と別れる'):stage(here('region_7_f1')&&raised.includes('float_1_0')&&raised.includes('float_1_1')&&!t.waterGhost,'水夫を補給地点へ案内する','waterGhost',0,true);
    case 59:return get(here('region_9_f1',1,2)&&f.returnEast,'星を見届けた幽霊に話す');
    case 60:return f.home?get(here('region_10_f1',1,1),'入口の幽霊に話す'):stage(here('region_10_f1')&&Math.abs(s.location.x-15)+Math.abs(s.location.y-10)===1&&!t.depthMark,'階段の前に印を刻む','depthMark',0,true);
  }
}
