// Rare lamps are durable, unique items, kept separately from the initial torch.
export const lamps=[
  ["道糸の手提げ灯","今回の探索で歩いた跡に光の糸が残る。分岐では、初めて入ってきた側に結び目が付く。","篝火の迷宮4Fで交差路の中継篝火を灯し、1Fまで歩いて戻る。灯帰りの灯番組合で道案内役から譲り受ける。"],
  ["盗人の片面提灯","正面だけを照らす。未踏の床へ進むときの通常遭遇率が半分になるが、横道は暗い。","灯守の地下水道3Fの荷揚げ場で、交易回廊への道標の裏から片面の黒い提灯を拾う。灯帰りの道具屋で張り替えてもらう。"],
  ["坑夫の耳灯","壊せる壁に向けると炎が音を立てる。裏が行き止まりなら一度、別の通路に抜けるなら二度鳴る。","塩哭きの廃坑8Fで「割晶坑の作業記録」を読み、7F巻上詰所で記録にある番号の道具箱を開ける。"],
  ["種まき行燈","植床を照らすと、種や胞子を使う前に、育つまでの行動数と、成長後に効果が届く床が分かる。","根喰みの地下庭園4Fの苗床詰所で静謐苔を育てる。収穫した柔らかな植物繊維2束を庭師に渡し、苔紙を張ってもらう。"],
  ["裏映りの角灯","転移鏡を照らすと、向こう側の階で次に通常遭遇する魔物の種類と数が映る。鏡を見直しても編成は変わらない。","鏡沈みの礼拝堂1層の告解室の鏡から2層へ渡る。鏡越しにだけ見える取っ手を、着いた側で引く。"],
  ["赤入れの書見灯","借りた戦闘技能の消費MPが半減する。各戦闘で隊員ごとに初回のみ。端数は切り上げる。","灰時計の書庫1層で「借り物の聖光」を借り、戦闘で「祓いの光」を使って返す。空いた書架の奥から取る。"],
  ["帳場の算盤灯","雇った護衛の残り歩数を火の玉で示す。護衛中に通常戦に勝つと契約が5歩延びる。上限30歩。","眠れる地下市場1層で薬売りの足元に落ちた算盤の玉を拾う。護衛の雇用所で帳場の算盤にはめ、礼に古い灯具をもらう。"],
  ["潜り鐘の腰灯","水中で次の一歩を踏み出す前に、移動分と開戦分を引き、空気を切らさず何巡戦えるかを示す。","黒潮の沈没城1層で浮上装置を2基とも動かし、2基目の裏で鐘の形の外殻を拾う。旧王領の村の船大工に水密油1瓶と一緒に渡す。"],
  ["時計師の拍子灯","各巡のコマンドを選ぶ前に、最も早く動く敵と、その敵より先に通常攻撃できる味方を示す。","鉄胎の機関廟1層で門番機械を倒し、拍子車を拾う。時計師の町の作業場に拍子車と機関部品1個を持ち込む。"],
  ["留守番の二重行燈","階段に立つと、行き先の階に残した未開封の宝箱と未使用の回復地点の数が、内外二枚の火袋に映る。訪れた階だけが対象。","星欠けの地下観測所の1層と2層でそれぞれ東星と西星を観測する。1層に戻り、天球儀の二重底を開ける。"],
].map(([name,effect,source],i)=>({id:'relic_lamp_'+(i+1),n:i+1,name,effect,source}));
export const lampSpec=id=>lamps.find(l=>l.id===id);
export const rareItems=Object.fromEntries(lamps.map(l=>[l.id,{id:l.id,name:l.name,description:l.effect+'　'+l.source,type:'material'}]));
import {at,progress,kit,persistent,trip,hasLamp} from './flame.js';

export function rareActions(d,s,exchange){
  const f=progress(s),t=trip(s),here=(...p)=>at(s,...p),town=id=>s.townLocation===id||(!d.locations[id]&&s.townLocation==='hikarigaeri_guild');
  function claim(n,ok,label,cost={},prepare=null){
    const a=lamps[n-1],owned=f[a.id]||s.inventory[a.id];
    const show=owned?'入手済み':label,reason=owned?'入手済みの希少品です。':!ok?'入手条件と現在地を確認してください。':'';
    const handle=g=>{
      if(prepare){kit(s).flags[prepare]=true;g.notify(label+'。'+a.source);return;}
      g.give(a.id,1);kit(s).flags[a.id]=true;g.notify(a.name+'を共通の袋に入れました。「渡す」で隊員を選んでください。');
    };
    for(const key of (!reason?['この場所で入手','希少な灯具']:['希少な灯具']))exchange(key,'lamp:'+n,a.name+' ／ '+show,a.effect+'　'+a.source,{cost,reason},handle);
  }
  claim(1,town('hikarigaeri_guild')&&f.walkHome,'道案内役に帰路を報告');
  const sign=d.maps.region_1_landing?.objects.find(o=>o.name==='交易回廊への道標');
  if(!f.paper)claim(2,here('region_1_landing',sign?.x??9,sign?.y??1),'道標の裏の黒い提灯を拾う',{},'paper');
  else claim(2,town('hikarigaeri_shop'),'提灯を張り替える');
  if(!f.record)claim(3,here('region_2_f8',5,3),'作業記録で箱の番号を調べる',{},'record');
  else claim(3,here('region_2_f7'),'番号の合う箱を開ける');
  claim(4,here('region_3_f4')&&f.moss,'庭師に苔紙を張ってもらう',{soft_fiber:2});
  claim(5,here('region_4_f2',1,2)&&t.lastMirror==='mirror_1_2','鏡越しの取っ手を引く');
  claim(6,here('region_5_f1',1,5)&&f.holyReturned,'聖光の書架を調べる');
  if(!f.bead)claim(7,here('region_6_f1',3,3),'算盤の玉を拾う',{},'bead');
  else claim(7,here('region_6_f1',2,5),'雇用所で算盤を直す');
  const raised=persistent(s,'region_7').air?.raised??[];
  if(!f.shell)claim(8,here('region_7_f1',1,3)&&['float_1_0','float_1_1'].every(id=>raised.includes(id)),'二基目の裏で外殻を拾う',{},'shell');
  else claim(8,town('royal_shipyard'),'船大工に外殻を渡す',{oil_28:1});
  if(!f.pinTaken)claim(9,here('region_8_f1')&&f.pin,'門番の拍子車を拾う',{},'pinTaken');
  else claim(9,town('e2_q199_entry')||f.clockVisit&&town('hikarigaeri_guild'),'時計師に拍子車を渡す',{machine_part:1});
  claim(10,here('region_9_f1',1,2)&&f.stars1&&f.stars2,'天球儀の二重底を開ける');
}
export function rareEvidence(g){
  const s=g.state,t=trip(s),p=s.location;
  if(s.townLocation==='e2_q199_entry')kit(s).flags.clockVisit=true;
  if(!p)return;
  if(at(s,'kagaribi_crossroads',8,5)&&persistent(s,'kagaribi').fires?.fixtures.crossroads_main.lit)kit(s).trip.homeward=s.steps;
  if(at(s,'kagaribi_f1')&&t.homeward!=null&&s.steps>t.homeward)kit(s).flags.walkHome=true;
  if(at(s,'region_2_f8')&&s.events['region_2_f8/crystal_record'])kit(s).flags.record=true;
}
export function lampTiming(g){
  const s=g.state,b=s.battle;
  if(!b||!hasLamp(s,9))return '';
  const order=b.turnQueue??[],i=order.findIndex(k=>k.startsWith('enemy:')&&b.enemies.some(e=>e.hp>0&&'enemy:'+e.instance===k));
  if(i<0)return '';
  const first=b.enemies.find(e=>'enemy:'+e.instance===order[i]);
  const early=order.slice(0,i).filter(k=>k.startsWith('actor:')).map(k=>g.data.actors[k.slice(6)].name);
  return '拍子灯　最速の敵 '+first.name+' ／ 先に動ける味方 '+(early.join('・')||'なし');
}
export function lampCost(s,actor,id,skill,commit){
  if(!s.battle||actor.instance||!hasLamp(s,6)||s.battle.redInk?.[actor.id])return skill;
  const book=s.dungeons.active?.systems.library?.loans[actor.id]?.book;
  if(!book||id!==['read_path','holy_light','breathe'][book.split('_').at(-1)])return skill;
  if(commit)(s.battle.redInk??={})[actor.id]=true;
  return {...skill,mp:Math.ceil((skill.mp??0)/2)};
}
