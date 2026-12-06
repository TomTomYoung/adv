import {hitHasElement} from './damage-components.js';
import {unitKey} from './buffs.js';
import {battleAlive,removeFrontline} from './frontline-lifecycle.js';
import {applyStatus,removeStatus,hasActiveStatus,statusLevel} from './status-effects.js';
import {guarded,applyStun,stunned} from './battle-turns.js';
import {name} from './battle-trap-state.js';
import {hasMonsterHabit} from './monster-habits.js';

// An encounter already in an old save retains the habits it started with.
const has=(g,u,id)=>u?.habits?.includes(id)&&!u.mirrorOf&&hasMonsterHabit(g.data,u,id);
const alive=(g,u)=>battleAlive(g.state,u);
const members=g=>g.state.members.map(id=>g.state.actors[id]).filter(u=>alive(g,u));
const allies=(g,e)=>g.state.battle.enemies.filter(u=>u!==e&&alive(g,u));
const actor=(g,id)=>g.state.actors[id];
const find=(g,key)=>[...members(g),...g.state.battle.enemies].find(u=>unitKey(u)===key);
const mem=u=>u.instinct??={};
const log=(g,t)=>g.state.battle.log.push(t);
const pick=(g,list)=>list.length?list[Math.floor(g.random()*list.length)]:undefined;
const active=(g,u,id)=>hasActiveStatus(g.data,g.state,u,id);
const tagged=(g,id)=>g.state.battle.enemies.filter(u=>alive(g,u)&&has(g,u,id));
function status(g,u,id){
  if(applyStatus(g.data,g.state,u,id))log(g,name(g,u)+'に'+g.data.statuses[id].name+'（Lv'+statusLevel(u,id)+'）。');
}
function transferOil(g,from,to){
  if(!active(g,from,'oiled')||!alive(g,to))return;
  removeStatus(from,'oiled');status(g,to,'oiled');
  log(g,name(g,from)+'の油が'+name(g,to)+'に移った。');
}
function heal(g,u,fraction,label){
  const amount=Math.min(u.stats.hp-u.hp,Math.ceil(u.stats.hp*fraction));u.hp+=amount;
  log(g,label+'で'+u.name+'のHPが'+amount+'回復した。');
}
function leave(g,e){
  const b=g.state.battle;mem(e).ran=true;
  if(b.mode==='frontline')removeFrontline(g,e,'skill');
  else (b.departures??={})[unitKey(e)]='skill';
  log(g,e.name+'が逃げ去った。');
}
function refund(g,e){
  const st=e.instinct;
  if(!st?.coins||st.ran)return;
  g.state.gold+=st.coins;log(g,e.name+'が落とした'+st.coins+'Gを取り戻した。');
  delete st.coins;delete st.flee;
}
export function settleRegionalMonster(g,e){
  if(e.hp<=0)refund(g,e);
}
export function beginRegionalMonster(g,e){
  if(has(g,e,'oil_rat'))status(g,e,'oiled');
  if(has(g,e,'wax_fuse')){mem(e).fuse=3;log(g,e.name+'の油自爆まで3巡。');}
  if(has(g,e,'ash_layers'))mem(e).ash=3;
}
export function regionalRoundEnd(g,burst){
  for(const e of tagged(g,'wax_fuse')){
    const st=mem(e);if(st.fuse==null)continue;
    if(--st.fuse>0){log(g,e.name+'の油自爆まで'+st.fuse+'巡。');continue;}
    delete st.fuse;burst(e,'oil_blast');e.hp=0;log(g,e.name+'は油自爆で砕けた。');
  }
}
export function regionalStopBleeding(g,u){
  if(!active(g,u,'bleeding')||!guarded(g.state.battle,u))return;
  const level=statusLevel(u,'bleeding');
  if(level===1)removeStatus(u,'bleeding');
  else if(level===2){delete u.statusLevels.bleeding;if(!Object.keys(u.statusLevels).length)delete u.statusLevels;}
  else u.statusLevels.bleeding=level-1;
  log(g,name(g,u)+'は防御して止血した。');
}
function castAt(g,cast,e,u,id,label){
  if(!alive(g,u))return [];
  return cast(e,u,id,label)||[];
}
function sawTurn(g,e,cast){
  const st=mem(e);
  const other=allies(g,e).find(u=>has(g,u,'saw_hook')&&alive(g,actor(g,u.instinct?.caught)));
  const owner=st.caught?e:other;
  if(owner){
    const victim=actor(g,owner.instinct.caught);delete owner.instinct.caught;
    castAt(g,cast,e,victim,'saw_cut',owner===e?'引き鋸・引き抜き':'合わせ挽き');return true;
  }
  castAt(g,cast,e,pick(g,members(g)),'saw_catch','引き鋸・掛け刃');return true;
}
function waxTurn(g,e){
  const st=mem(e),party=members(g);
  if(!st.sealNext){
    const options=[...allies(g,e),...party];
    const target=pick(g,options.filter(u=>active(g,u,'oiled')))??pick(g,party);
    if(target){st.wick=unitKey(target);log(g,e.name+'が'+name(g,target)+'と芯をつないだ。斬撃で切れる。');}
    st.sealNext=true;
  }else{
    delete st.sealNext;const target=pick(g,party);
    if(target){st.waxBag=target.id;log(g,e.name+'が'+name(g,target)+'の道具袋に封蝋した。');}
  }
  return true;
}
function moneyTurn(g,e,cast){
  const st=mem(e);delete st.cheek;
  if(st.flee){leave(g,e);return true;}
  if(st.coins){st.flee=true;log(g,e.name+'は金をくわえて逃げる構え。雷で落とせる。');return true;}
  const hurt=[e,...allies(g,e)].find(u=>u.hp*2<=u.stats.hp);
  if(hurt&&!st.usedPotion){st.usedPotion=true;st.cheek=true;heal(g,hurt,.3,'へそくり薬');return true;}
  castAt(g,cast,e,pick(g,members(g)),'vault_bite','金庫の歯');return true;
}
function drakeTurn(g,e,cast){
  const st=mem(e),party=members(g);
  if(st.airborne){const u=actor(g,st.airborne);delete st.airborne;castAt(g,cast,e,u,'power','落とし込み');return true;}
  if(st.poisonAim){
    const u=actor(g,st.poisonAim);delete st.poisonAim;st.liftNext=true;
    const other=pick(g,party.filter(a=>a!==u&&!active(g,a,'poison')));
    if(alive(g,u)&&active(g,u,'poison')&&other)status(g,other,'poison');
    else log(g,'毒の吹き下ろしは空振りした。');return true;
  }
  const poison=party.find(u=>active(g,u,'poison'));
  if(poison&&!st.liftNext){st.poisonAim=poison.id;log(g,e.name+'が'+name(g,poison)+'の毒を狙って旋回した。');return true;}
  if(st.liftNext||!st.bitLast){delete st.liftNext;st.bitLast=true;const u=pick(g,party);if(u){st.airborne=u.id;log(g,e.name+'が'+name(g,u)+'をさらい上げた。防御か飛び道具で備えられる。');}return true;}
  delete st.bitLast;castAt(g,cast,e,pick(g,party),'poison_bite','毒牙');return true;
}
function rush(g,e,cast,canStun=true){
  const st=e.instinct,u=actor(g,st.rush);delete st.rush;delete st.intruder;
  const result=castAt(g,cast,e,u,'power','門返し');
  if(canStun&&result.some(r=>r.hit)&&guarded(g.state.battle,u)){applyStun(g,e,{});log(g,e.name+'は門に激突した。');}
}
export function regionalTurn(g,e,cast){
  const st=e.instinct??{},party=members(g),foe=()=>pick(g,party);
  if(has(g,e,'oil_rat')){castAt(g,cast,e,pick(g,party.filter(u=>active(g,u,'oiled')))??foe(),'attack','油かじり');return true;}
  if(has(g,e,'wax_fuse'))return waxTurn(g,e);
  if(has(g,e,'saw_hook'))return sawTurn(g,e,cast);
  if(has(g,e,'folded_knife')){
    const m=mem(e);delete m.knifeAim;delete m.folded;
    if(m.shooter){const u=actor(g,m.shooter);delete m.shooter;castAt(g,cast,e,u,'power','撃ち手への強打');}
    else if(m.foldNext){delete m.foldNext;m.folded=true;log(g,e.name+'は刃を畳み、飛び道具を待った。');}
    else{const u=foe();if(u){m.knifeAim=u.id;m.foldNext=true;log(g,e.name+'は'+name(g,u)+'とすれ違う構え。');}}
    return true;
  }
  if(has(g,e,'track_steps')){castAt(g,cast,e,alive(g,actor(g,st.trail))?actor(g,st.trail):foe(),'attack','追跡者の噛みつき');return true;}
  if(has(g,e,'mimic_jaws')){
    const m=mem(e);delete m.cacheGuard;
    if(m.mouth||m.grip){const u=actor(g,m.grip);delete m.mouth;delete m.grip;castAt(g,cast,e,alive(g,u)?u:foe(),'attack','擬態箱の噛みつき');}
    else{m.mouth=true;log(g,e.name+'が口を開け、武器を待ち構えた。');}return true;
  }
  if(has(g,e,'coin_purse'))return moneyTurn(g,e,cast);
  if(has(g,e,'torch_runner')&&st.torchFlee){leave(g,e);return true;}
  if(has(g,e,'drake_carry'))return drakeTurn(g,e,cast);
  if(has(g,e,'gate_beast')){
    if(st.rush){rush(g,e,cast);return true;}
    const u=actor(g,st.intruder);
    if(alive(g,u)){const results=castAt(g,cast,e,u,'power','門前の強打');
      if(results.some(r=>r.hit)&&guarded(g.state.battle,u)){st.rush=u.id;log(g,e.name+'が'+name(g,u)+'に突進を予告した。');}
      return true;}
  }
  if(has(g,e,'ash_layers')&&st.ash===0){st.ash=3;log(g,e.name+'は灰殻を3枚積み直した。');return true;}
  if(has(g,e,'coal_heap')&&st.coals){
    const friend=pick(g,allies(g,e));
    if(friend&&!st.ember&&g.random()<.5){
      st.coals--;st.ember=unitKey(friend);log(g,e.name+'が'+friend.name+'へ火種を渡した。');
      if(active(g,friend,'oiled')){delete st.ember;removeStatus(friend,'oiled');status(g,friend,'ablaze');}
    }else{const shots=st.coals;st.coals=0;for(let n=0;n<shots&&alive(g,e);n++)castAt(g,cast,e,pick(g,members(g)),'wax_flame','熾火投げ');}
    return true;
  }
  if(has(g,e,'wax_repair')){
    const pruner=allies(g,e).find(u=>u.instinct?.jam);
    if(pruner){delete pruner.instinct.jam;heal(g,pruner,.05,'蜜蝋の手当');return true;}
  }
  if(has(g,e,'pruning_jaws')){
    const m=mem(e),u=actor(g,m.pruneTarget);
    if(m.jam){delete m.jam;castAt(g,cast,e,foe(),'attack','刃噛み中の通常攻撃');return true;}
    castAt(g,cast,e,alive(g,u)?u:foe(),'garden_prune','大枝刈り');return true;
  }
  return false;
}
export function regionalBuff(g,u,id){
  const def=g.data.buffs[id];
  if(u.instance||def.blocksMovement||def.classicAccuracyPenalty||Object.values(def.stats??{}).some(n=>n<1))return;
  for(const e of tagged(g,'pruning_jaws')){const st=mem(e);st.pruneTarget=u.id;st.pruneBuff=id;log(g,e.name+'が'+name(g,u)+'の'+def.name+'を狙った。');}
}
export function regionalStunned(g,e){
  if(e.instinct?.torchFlee){delete e.instinct.torchFlee;mem(e).lostFlight=true;log(g,e.name+'は逃げ足を止めた。');}
}
export function regionalRestriction(g,u,weapon){
  for(const e of g.state.battle.enemies){
    if(!alive(g,e))continue;
    if(e.instinct?.airborne===u.id)return '飛竜につかまっています。防御できます。';
    if(weapon&&e.instinct?.grip===u.id)return '擬態箱が武器をくわえています。仲間の打撃で外せます。';
  }
  return '';
}
export function breakWaxSeal(g,u){
  const wax=tagged(g,'wax_fuse').find(e=>e.instinct?.waxBag===u.id);
  if(!wax)return false;
  delete wax.instinct.waxBag;log(g,name(g,u)+'は封蝋を破った。道具は消費しなかった。');return true;
}
export function regionalIntercept(g,source,targets,direct,attacks,cast){
  if(source.instance||!attacks)return targets;
  let result=targets;
  for(const e of g.state.battle.enemies){
    if(!alive(g,e)||stunned(g.state.battle,e))continue;
    if(e.instinct?.rush===source.id)rush(g,e,cast,false);
    if(!alive(g,source))return [];
    if(direct&&e.instinct?.knifeAim===source.id){
      delete e.instinct.knifeAim;castAt(g,cast,e,source,'blade_pass','すれ違い斬り');
      if(!alive(g,source))return [];
      if(result.includes(e)){result=result.filter(u=>u!==e);log(g,e.name+'は一撃をかわした。');}
    }
  }
  return result;
}
export function regionalDeflect(g,source,target,projectile){
  if(!projectile||!target.instinct?.folded||source.instance)return false;
  delete target.instinct.folded;target.instinct.shooter=source.id;
  log(g,target.name+'が飛び道具を弾き、'+name(g,source)+'を狙った。');return true;
}
export function takeEmber(g,source){
  for(const owner of g.state.battle.enemies){
    const st=owner.instinct;
    if(st?.ember===unitKey(source)){delete st.ember;return true;}
    if(!source.instance&&st?.torchHolder===source.id){delete st.torchHolder;return true;}
  }
  return false;
}
export function regionalGuardHit(g,source,target,skillId){
  if(target.instance||!guarded(g.state.battle,target))return;
  if(has(g,source,'mimic_jaws'))mem(source).cacheGuard=target.id;
  if(has(g,source,'pruning_jaws')&&skillId==='garden_prune'){
    mem(source).jam=true;log(g,source.name+'の顎が噛み合った。');
  }
}
export function regionalHit(g,source,target,hit,cast,burst,flame){
  const {contact,blunt,projectile,skillId}=hit,b=g.state.battle,element=hit;
  const wasOiled=active(g,target,'oiled');
  if(has(g,target,'oil_rat')&&wasOiled){
    if(hitHasElement(element,'fire')){removeStatus(target,'oiled');burst(target,'soot_combustion');}
    else if(contact)transferOil(g,target,source);
  }
  if(has(g,source,'oil_rat')&&contact&&wasOiled)transferOil(g,target,source);
  if(has(g,target,'wax_fuse')){
    const st=mem(target);
    if(hitHasElement(element,'fire')){delete st.waxBag;const other=find(g,st.wick);delete st.wick;
      if(alive(g,other))flame(target,other,'芯を伝う火');}
    else if(st.wick&&contact&&['sword','dagger','axe','greatsword','katana'].includes(g.data.items[source.equipment?.weapon]?.equipmentType)){
      delete st.wick;log(g,'芯が切れた。');
    }
  }
  if(has(g,source,'saw_hook')&&skillId==='saw_catch'&&!target.instance&&alive(g,target)){
    mem(source).caught=target.id;log(g,source.name+'が'+name(g,target)+'に鎌を掛けた。');
  }
  if(blunt&&target.instinct?.caught&&target.instinct.caught!==source.id){delete target.instinct.caught;log(g,'打撃で鎌が外れた。');}
  if(has(g,source,'track_steps')&&!target.instance)mem(source).trail=target.id;
  if(has(g,target,'track_steps')&&contact&&!source.instance)mem(target).trail=source.id;
  if(contact&&!source.instance&&target.instance){
    for(const e of tagged(g,'track_steps')){
      const st=e.instinct;
      if(e!==target&&st?.trail===source.id&&st.chased!==b.round&&!stunned(b,e)){
        st.chased=b.round;castAt(g,cast,e,source,'attack','背後からの追い噛み');
      }
    }
  }
  if(has(g,target,'mimic_jaws')&&contact&&!source.instance){
    const st=mem(target);
    if(st.cacheGuard&&st.cacheGuard!==source.id&&!b.enemies.some(e=>e.instinct?.looted)&&(g.state.inventory.potion??0)<g.data.system.maxStack){
      st.looted=true;g.give('potion',1);log(g,'隠し底から傷薬を1個取り出した。');
    }
    if(st.grip&&st.grip!==source.id&&blunt){delete st.grip;log(g,'擬態箱が武器を離した。');}
    if(st.mouth&&source.equipment?.weapon){delete st.mouth;st.grip=source.id;log(g,target.name+'が'+name(g,source)+'の武器を噛んだ。');}
  }
  if(has(g,source,'coin_purse')&&skillId==='vault_bite'&&!target.instance&&!source.instinct?.stole&&g.state.gold){
    const st=mem(source);st.stole=true;st.coins=Math.min(10,g.state.gold);g.state.gold-=st.coins;log(g,source.name+'が'+st.coins+'Gを奪った。');
  }
  if(hitHasElement(element,'lightning')&&has(g,target,'coin_purse'))refund(g,target);
  if(has(g,target,'torch_runner')){
    const st=mem(target);
    if(hitHasElement(element,'water')&&!st.torchTaken){st.doused=true;delete st.torchFlee;log(g,'松明の火が消えた。');}
    if(contact&&!source.instance&&!st.torchTaken&&!st.doused){st.torchHolder=source.id;st.torchTaken=true;delete st.torchFlee;log(g,name(g,source)+'が燃えた松明を奪った。');}
    if(target.hp>0&&target.hp*2<=target.stats.hp&&!st.torchTaken&&!st.doused&&!st.lostFlight&&!st.torchFlee){
      st.torchFlee=true;log(g,target.name+'は暗がりへ逃げる構え。');}
  }
  if(projectile&&target.instinct?.airborne){delete target.instinct.airborne;log(g,'飛び道具で隊員を救い出した。');}
  if(has(g,target,'gate_beast')&&contact&&!source.instance&&!target.instinct?.intruder)mem(target).intruder=source.id;
  if(has(g,target,'ash_layers')){
    const st=mem(target);
    if(hitHasElement(element,'water'))st.damp=true;
    if(hitHasElement(element,'fire'))delete st.damp;
    if(blunt&&(st.ash??3)>0){st.ash=(st.ash??3)-1;if(!st.damp)status(g,source,'blindness');delete st.damp;log(g,'残った灰殻は'+st.ash+'枚。');}
  }
  if(has(g,target,'coal_heap')){
    const st=mem(target);
    if(hitHasElement(element,'fire'))st.coals=Math.min(3,(st.coals??0)+1);
    if(blunt&&st.coals){st.coals--;const other=pick(g,allies(g,target));if(other)flame(target,other,'こぼれた熾火');}
  }
  if(has(g,source,'pruning_jaws')&&skillId==='garden_prune'){
    const st=mem(source);
    if(st.pruneTarget===target.id){
      b.buffs=b.buffs.filter(x=>!(x.target===unitKey(target)&&x.id===st.pruneBuff));delete st.pruneTarget;delete st.pruneBuff;
    }
  }
}


export function regionalFields(data,state,validKey){
  const member=id=>state.members.includes(id),flag=v=>v===true;
  const count=limit=>v=>Number.isInteger(v)&&v>=0&&v<=limit;
  const fields={};
  function add(habit,test,keys){for(const key of keys.split(' '))fields[key]=[habit,test];}
  add('wax_fuse',count(3),'fuse');add('wax_fuse',validKey,'wick');add('wax_fuse',member,'waxBag');add('wax_fuse',flag,'sealNext');
  add('saw_hook',member,'caught');
  add('folded_knife',flag,'folded foldNext');add('folded_knife',member,'knifeAim shooter');
  add('track_steps',member,'trail');add('track_steps',count(state.battle.round),'chased');
  add('mimic_jaws',member,'grip cacheGuard');add('mimic_jaws',flag,'mouth looted');
  add('coin_purse',count(10),'coins');add('coin_purse',flag,'stole flee cheek usedPotion');
  add('torch_runner',member,'torchHolder');add('torch_runner',flag,'doused torchTaken torchFlee lostFlight');
  fields.ran=[['coin_purse','torch_runner'],flag];
  add('drake_carry',member,'airborne poisonAim');add('drake_carry',flag,'liftNext bitLast');
  add('gate_beast',member,'intruder rush');
  add('ash_layers',count(3),'ash');add('ash_layers',flag,'damp');
  add('coal_heap',count(3),'coals');add('coal_heap',validKey,'ember');
  add('pruning_jaws',member,'pruneTarget');add('pruning_jaws',id=>Object.hasOwn(data.buffs,id),'pruneBuff');add('pruning_jaws',flag,'jam');
  return fields;
}

export function regionalLabels(g,u){
  const st=u.instinct??{},labels=[];
  if(st.fuse)labels.push('油自爆まで'+st.fuse+'巡');
  if(st.ash!==undefined)labels.push('灰殻'+st.ash+'枚'+(st.damp?'・湿り':''));
  if(st.coals)labels.push('熾火'+st.coals+'個');
  if(st.wick){const t=find(g,st.wick);if(t)labels.push('芯の先 '+name(g,t));}
  if(st.coins)labels.push('奪った金 '+st.coins+'G');
  if(st.flee||st.torchFlee)labels.push('次の手番に逃走');
  if(st.cheek)labels.push('頬が開いている');
  if(st.folded)labels.push('飛び道具を待つ');
  if(st.mouth)labels.push('口を開けている');
  if(st.jam)labels.push('刃噛み');
  for(const [field,label] of Object.entries({caught:'掛け刃',knifeAim:'すれ違い斬り',shooter:'反撃',trail:'追跡',grip:'武器を拘束',cacheGuard:'隠し底',poisonAim:'毒の吹き下ろし',airborne:'さらい上げ',intruder:'侵入者',rush:'門返し',pruneTarget:'大枝刈り',waxBag:'封蝋'})){
    if(st[field])labels.push(label+'・'+g.data.actors[st[field]].name);
  }
  for(const e of g.state.battle.enemies){
    const m=e.instinct;if(!m)continue;
    if(m.torchHolder===u.id||m.ember===unitKey(u))labels.push('次の直接攻撃に炎');
    if(u.instance||!alive(g,e))continue;
    if(m.waxBag===u.id)labels.push('道具袋に封蝋');
    if(m.airborne===u.id)labels.push('さらわれている');
    if(m.caught===u.id)labels.push('鎌が掛かっている');
    if(m.grip===u.id)labels.push('武器を噛まれている');
  }
  return labels;
}
