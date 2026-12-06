import {counterplayTurn,counterplayAfterAttack,counterplayLabels,counterplayFields} from './monster-counterplay.js';
import {hitHasElement} from './damage-components.js';
import {beginRegionalMonster,settleRegionalMonster,regionalStunned,regionalTurn,regionalLabels,regionalFields} from './regional-monsters.js';
import {hasMonsterHabit} from './monster-habits.js';
import {battleAlive,battleDeparture} from './frontline-lifecycle.js';
import {unitKey} from './buffs.js';
import {feigning,sealBones,reviveBones} from './feigned-death.js';
import {applyStun,guarded,clearGuard} from './battle-turns.js';
import {remove,traps,name} from './battle-trap-state.js';
import {recordDefeated} from './records.js';
import {wakeOnDamage,applyStatus,hasActiveStatus,removeStatus} from './status-effects.js';
import {frontlineProfile} from './frontline-targeting.js';
import {abilityCategory} from './ability-category.js';
import {spawnMirrorImage} from './battle-reinforcements.js';

const has = (g,u,id) => !u?.mirrorOf && hasMonsterHabit(g.data,u,id);
const memory = u => u.instinct ??= {};
const log = (g,text) => g.state.battle.log.push(text);
const alive = (g,u) => battleAlive(g.state,u);
const party = g => g.state.members.map(id=>g.state.actors[id]).filter(u=>alive(g,u));
const others = (g,u) => g.state.battle.enemies.filter(e=>e!==u && alive(g,e));
const find = (g,key) => key?.startsWith('actor:') ? g.state.actors[key.slice(6)] : g.state.battle.enemies.find(e=>unitKey(e)===key);
const pick = (g,list) => list.length ? list[Math.floor(g.random()*list.length)] : null;
const heal = (g,u,rate) => {
  const amount=Math.min(u.stats.hp-u.hp,Math.ceil(u.stats.hp*rate));
  u.hp+=amount;log(g,u.name+'のHPが'+amount+'回復した。');
};
const harm = (g,u,n,label,source) => {
  if(!alive(g,u))return 0;
  const loss=Math.min(u.hp,Math.max(1,Math.floor(n)));
  u.hp-=loss;log(g,label+'で'+name(g,u)+'に'+loss+'ダメージ。');
  wakeOnDamage(g,u);recordDefeated(g,false,source);return loss;
};
function conduct(g,target,loss) {
  for(const moth of g.state.battle.enemies){
    const dust=moth.instinct?.dust;
    if(!dust?.includes(unitKey(target)))continue;
    delete moth.instinct.dust;
    const other=find(g,dust.find(key=>key!==unitKey(target)));
    if(other)harm(g,other,loss,'鉄粉の通電',moth);
  }
}
function shock(g,target,amount,label,source){
  const loss=harm(g,target,amount,label,source);
  if(loss)conduct(g,target,loss);
}
export function beginBestiary(g) {
  for(const enemy of [...g.state.battle.enemies]){
    beginRegionalMonster(g,enemy);
    if(has(g,enemy,'mirror_double'))spawnMirrorImage(g,enemy);
    if(has(g,enemy,'stone_belly'))memory(enemy).stones=2;
  }
}
export function settleBestiaryBodies(g){
  const battle=g.state.battle;
  for(const u of battle.enemies){
    settleRegionalMonster(g,u);
    if(has(g,u,'play_dead')&&alive(g,u)&&u.hp*2<=u.stats.hp&&!u.instinct?.feigned){
      const st=memory(u);st.feigned=true;st.rise=battle.round+2;log(g,u.name+'が倒れ込んだ。まだ息がある。');
    }
    if(!u.mirrorOf && !u.swallowedBy)continue;
    const owner=battle.enemies.find(e=>e.instance===(u.mirrorOf??u.swallowedBy));
    if(owner?.hp>0 && !battleDeparture(battle,unitKey(owner)))continue;
    if(u.mirrorOf)u.hp=0;
    else delete u.swallowedBy;
  }
}
function releaseBeetle(g,e){
  const bug=g.state.battle.enemies.find(u=>u.swallowedBy===e.instance);
  if(bug)delete bug.swallowedBy;
  return bug;
}
export function bestiaryStunned(g,e,cast){
  if(!e.instance)return;
  regionalStunned(g,e);
  if(e.instinct?.bookmark){delete e.instinct.bookmark;log(g,e.name+'の栞が落ちた。');}
  const bug=releaseBeetle(g,e);
  if(!bug)return;
  log(g,e.name+'は石虫を魔物側に吐き落とした。');
  const victim=pick(g,others(g,bug));
  if(victim)cast(bug,victim,'stone_beetle_charge','岩殻突進');
}
function stoneTurn(g,e,cast){
  const state=memory(e),foe=pick(g,party(g));
  if(!foe)return;
  const held=releaseBeetle(g,e);
  if(held){cast(e,foe,'family_ogre_5_rock','石虫吐き');return;}
  const bug=others(g,e).find(u=>(g.data.enemies[u.id].species??u.id)==='stone_beetle' && u.guard);
  if(bug){
    clearGuard(g.state.battle,bug);bug.swallowedBy=e.instance;
    log(g,e.name+'は防御した石虫を丸呑みにした。スタンさせると吐き落とす。');return;
  }
  state.stones??=2;
  if(state.stones){state.stones--;cast(e,foe,'family_slime_10_stones','吐石');}
  else{state.stones=2;log(g,e.name+'は石を2個拾って頬に詰めた。');}
}
function mothTurn(g,e){
  const st=memory(e);
  const trap=traps(g.state).findLast(t=>t.skill==='trap_barb'||t.skill==='trap_dummy'&&!st.knowsDummy);
  if(trap){
    if(trap.skill==='trap_barb'){
      trap.needles.pop();if(!trap.needles.length)remove(g.state,trap);
      log(g,e.name+'は返し針を1本喰った。');heal(g,e,.2);
    }else{
      if(--trap.remaining===0)remove(g.state,trap);
      st.knowsDummy=true;log(g,e.name+'はダミーをかじって空振りした。以後は見破る。');
    }
    return true;
  }
  if(st.dust?.every(k=>alive(g,find(g,k))))return false;
  delete st.dust;
  const other=pick(g,others(g,e)),foe=other&&pick(g,party(g));
  if(!foe)return false;
  st.dust=[unitKey(foe),unitKey(other)];
  log(g,e.name+'の鉄粉が'+name(g,foe)+'と'+other.name+'をつないだ。');return true;
}
function debtTurn(g,e){
  const st=memory(e);
  if(st.claim){delete st.claim;return false;}
  if(!st.lastLoan && !st.debtor){
    const candidate=party(g).filter(a=>g.stats(a.id).mp-a.mp>=6);
    const borrower=pick(g,candidate);
    if(borrower){
      st.debtor=borrower.id;st.lastLoan=true;borrower.mp+=6;
      log(g,e.name+'は'+name(g,borrower)+'に6MP貸した。次の手番終了時に8MPを取り立てる。');return true;
    }
  }
  delete st.lastLoan;st.claim=true;
  log(g,e.name+'が空の手を差し出した。次に使う薬を差し押さえる。');return true;
}
export function collectLoans(g,actor){
  for(const lender of g.state.battle.enemies){
    if(lender.instinct?.debtor!==actor.id)continue;
    delete lender.instinct.debtor;
    if(!alive(g,lender)||!alive(g,actor))continue;
    const paid=Math.min(actor.mp,8);actor.mp-=paid;
    log(g,lender.name+'が'+name(g,actor)+'から'+paid+'MPを取り立てた。');
    if(paid<8)harm(g,actor,(8-paid)*3,'不足分の取り立て',lender);
  }
}
export function claimedMedicine(g,source,skill,itemId){
  if(source.instance || !(skill.effects.some(e=>e.type==='medicine') ||
      itemId && skill.effects.some(e=>['heal','cleanse','restore_mp'].includes(e.type))))return;
  const lender=g.state.battle.enemies.find(e=>e.instinct?.claim&&alive(g,e));
  if(lender){delete lender.instinct.claim;log(g,lender.name+'は'+skill.name+'を横取りして自分に使った。');}
  return lender;
}
export function rememberSpell(g,source,skill,id,item){
  if(source.instance||item||abilityCategory(id)!=='magic'||!['ally','enemy','self'].includes(skill.target)||
      skill.selection==='random_distinct'||g.state.battle.mode==='frontline'&&frontlineProfile(g.data,source,skill,id).area.shape!=='single')return;
  for(const mirror of g.state.battle.enemies)if(mirror.instinct?.open&&alive(g,mirror)){
    mirror.instinct.spell=id;mirror.instinct.caster=source.id;
    log(g,mirror.name+'の牙に'+skill.name+'が映った。');
  }
}
function wetUnit(g,u){
  if(!alive(g,u)||hasActiveStatus(g.data,g.state,u,'wet'))return;
  if(applyStatus(g.data,g.state,u,'wet',{turns:2,steps:8}))log(g,name(g,u)+'が2巡の濡れになった。');
}
function carryBones(g,e){
  const st=memory(e);
  if(st.carriedBone){
    const bone=find(g,st.carriedBone);delete st.carriedBone;
    if(feigning(bone)&&reviveBones(g,bone))return true;
  }
  const bone=g.state.battle.enemies.find(u=>feigning(u)&&!g.state.battle.enemies.some(other=>alive(g,other)&&other.instinct?.carriedBone===unitKey(u)));
  if(!bone)return false;
  st.carriedBone=unitKey(bone);
  log(g,e.name+'は'+bone.name+'の骨を拾った。次の手番で組み直す。');
  return true;
}
export function ironIntercept(g,source,targets,skill,id,projectile){
  if(!projectile||source.instance||targets.length!==1||!targets[0].instance||skill.target!=='enemy'||
      !skill.effects.some(effect=>effect.type==='damage')||skill.selection==='random_distinct')return targets;
  const shape=g.state.battle.mode==='frontline'?frontlineProfile(g.data,source,skill,id).area.shape:skill.targeting?.area?.shape;
  if(shape&&shape!=='single')return targets;
  const shield=g.state.battle.enemies.find(u=>alive(g,u)&&has(g,u,'iron_screen')&&u.guard);
  if(!shield||shield===targets[0])return targets;
  log(g,shield.name+'が'+targets[0].name+'の前に出て飛び道具を引き受けた。');
  return [shield];
}
export function bestiaryTurn(g,e,cast){
  if(counterplayTurn(g,e,cast)||regionalTurn(g,e,cast))return true;
  const odd=g.state.battle.round%2===1;
  if(has(g,e,'stitch_bones'))return carryBones(g,e);
  if(has(g,e,'mine_molt')&&odd&&!traps(g.state).some(t=>t.owner===unitKey(e))){
    cast(e,e,'trap_treadle','脱皮地雷');return true;
  }
  if(has(g,e,'snow_dust')&&odd&&!e.instinct?.melted){
    const target=pick(g,party(g).filter(u=>!hasActiveStatus(g.data,g.state,u,'wet')));
    if(target){log(g,e.name+'が'+name(g,target)+'に雪を降らせた。');wetUnit(g,target);return true;}
  }
  if(has(g,e,'freeze_wet')){
    const target=pick(g,party(g).filter(u=>hasActiveStatus(g.data,g.state,u,'wet')));
    if(target){cast(e,target,'skeleton_frost','氷牙');return true;}
  }
  if(e.mirrorOf)return true; // An image only follows its parent's bite.
  if(has(g,e,'stone_belly')){stoneTurn(g,e,cast);return true;}
  if(has(g,e,'eat_needles'))return mothTurn(g,e);
  if(has(g,e,'quick_loan'))return debtTurn(g,e);
  if(has(g,e,'play_dead')){
    const st=memory(e);
    if(st.rise){
      if(g.state.battle.round<st.rise){log(g,e.name+'は倒れたまま様子をうかがっている。');return true;}
      delete st.rise;log(g,e.name+'が起き上がった。');
    }
    const bone=g.state.battle.enemies.find(feigning);
    if(bone){sealBones(g,bone);recordDefeated(g,false,e);log(g,e.name+'は'+bone.name+'の骨を食べ尽くした。');heal(g,e,.3);return true;}
  }
  if(has(g,e,'spell_imprint')){
    const st=memory(e);
    if(st.open){
      const target=g.state.actors[st.caster],id=st.spell;delete st.open;delete st.caster;delete st.spell;st.bite=true;
      if(id&&alive(g,target)){cast(e,target,id,'牙に映った'+g.data.skills[id].name,target.id);return true;}
      return false;
    }
    if(st.bite){delete st.bite;return false;}
    st.open=true;log(g,e.name+'が鏡の牙を開いた。最後の単体魔法を映す。');return true;
  }
  if(has(g,e,'pack_hunt') && e.instinct?.prey){
    const target=g.state.actors[e.instinct.prey];delete e.instinct.prey;
    if(alive(g,target)){
      cast(e,target,'attack','群れの飛びかかり');
      if(guarded(g.state.battle,target)){applyStun(g,e,{});log(g,e.name+'は防御に阻まれ、体勢を崩した。');}return true;
    }
  }
  if(has(g,e,'compass_pin')){
    const st=memory(e);
    if(!st.aim){const foe=pick(g,party(g));if(!foe)return false;st.aim=foe.id;log(g,e.name+'の尾針が'+name(g,foe)+'を指した。');return true;}
    const target=st.reverse?(pick(g,others(g,e))??e):g.state.actors[st.aim];
    delete st.aim;delete st.reverse;
    if(alive(g,target))cast(e,target,'needle_lunge','方位針突き');return true;
  }
  return false;
}
export function bestiaryHit(g,source,target,hit){
  const {contact,blunt,loss,skillId}=hit,element=hit;
  if(!loss)return;
  if(has(g,target,'iron_screen')&&target.guard&&hitHasElement(element,'lightning')){
    clearGuard(g.state.battle,target);log(g,target.name+'の鉄甲が雷で開き、防御が解けた。');
  }
  if(has(g,target,'glass_carapace')&&contact&&!target.instinct?.cracked){
    if(blunt){
      memory(target).cracked=true;log(g,target.name+'の殻が割れ、破片が魔物側へ飛んだ。');
      for(const other of others(g,target))harm(g,other,target.stats.str,'ガラスの破片',source);
    }else harm(g,source,Math.ceil(target.stats.str/2),'ガラスの縁',target);
  }
  if(has(g,target,'snow_dust')&&hitHasElement(element,'fire')&&!target.instinct?.melted){
    memory(target).melted=true;log(g,target.name+'の綿毛が溶けて魔物側に降り注いだ。');
    for(const u of g.state.battle.enemies)wetUnit(g,u);
  }
  if(has(g,source,'freeze_wet')&&skillId==='skeleton_frost'&&hitHasElement(element,'ice')&&alive(g,target)&&hasActiveStatus(g.data,g.state,target,'wet')){
    removeStatus(target,'wet');applyStun(g,target,{});log(g,name(g,target)+'の水滴が凍り、次の1手がスタンした。');
  }
  if(blunt&&target.instinct?.carriedBone){
    delete target.instinct.carriedBone;log(g,target.name+'は運んでいた骨を落とした。');
  }
  if(hitHasElement(element,'lightning')){
    conduct(g,target,hit.lossByElement?.lightning??loss);
    if(has(g,target,'compass_pin')&&target.instinct?.aim){target.instinct.reverse=true;log(g,target.name+'の尾針が魔物側へ反転した。');}
  }
  if(contact){
    for(const hermit of g.state.battle.enemies){
      const st=hermit.instinct;
      if(st?.carriers?.includes(unitKey(source))){st.carriers=st.carriers.filter(k=>k!==unitKey(source));shock(g,target,Math.ceil(hermit.stats.int/2),'帯電の一撃',source);}
    }
    if(has(g,target,'live_shell')&&target.instinct?.live){
      delete target.instinct.live;const carriers=target.instinct.carriers??=[];if(!carriers.includes(unitKey(source)))carriers.push(unitKey(source));log(g,name(g,source)+'が帯電した。');
    }
    for(const stag of g.state.battle.enemies){
      const hooks=stag.instinct?.thorns;
      if(hooks?.includes(unitKey(source))&&alive(g,stag)){
        stag.instinct.thorns=hooks.filter(k=>k!==unitKey(source));harm(g,source,Math.ceil(stag.stats.str/2),'荊の返し',stag);
      }
    }
    if(has(g,target,'thorn_rack')&&alive(g,target)){
      const hooks=memory(target).thorns??=[];if(!hooks.includes(unitKey(source)))hooks.push(unitKey(source));
      log(g,name(g,source)+'に荊が絡んだ。');
    }
  }
  if(hitHasElement(element,'fire') && target.instinct?.thorns?.length){delete target.instinct.thorns;log(g,target.name+'の荊が焼け落ちた。');}
  if(blunt && has(g,target,'stone_belly')){
    const st=memory(target);st.stones??=2;
    if(st.stones>0){st.stones--;const other=pick(g,others(g,target));log(g,target.name+'の頬から石が1個飛び出した。');if(other)harm(g,other,target.stats.str,'飛び石',source);}
  }
  if(blunt && has(g,target,'shell_capacitor') && target.instinct?.charge){
    target.instinct.charge--;const other=pick(g,others(g,target));log(g,target.name+'の殻から電荷が1つ抜けた。');
    if(other)shock(g,other,target.stats.int,'漏電',source);
  }
  if(has(g,source,'pack_hunt')&&!target.instance){
    for(const wolf of others(g,source).filter(u=>has(g,u,'pack_hunt')))memory(wolf).prey=target.id;
  }
}
export function onPartyHealed(g,target,cast){
  if(target.instance||!alive(g,target))return;
  for(const ghoul of g.state.battle.enemies)if(ghoul.instinct?.rise&&alive(g,ghoul)){
    delete ghoul.instinct.rise;log(g,ghoul.name+'が跳ね起き、'+name(g,target)+'に噛みついた。');
    if(alive(g,target))cast(ghoul,target,'attack','死んだふりからの噛みつき');
  }
}
export function afterBestiaryAttack(g,source,results,id,reaction,cast){
  counterplayAfterAttack(g,source,results,id);
  const b=g.state.battle;
  const hit=results.filter(r=>r.hit).map(r=>find(g,r.key));
  for(const image of b.enemies.filter(u=>u.mirrorOf)){
    const parent=b.enemies.find(u=>u.instance===image.mirrorOf);
    if(hit.includes(image)){
      image.hp=0;log(g,'鏡牙獣の映し身が割れた。');
      if(hit.includes(parent))for(const a of party(g))harm(g,a,Math.ceil(parent.stats.str/2),'鏡の破片',parent);
      recordDefeated(g);
    }else if(source===parent && !reaction && ['attack','power'].includes(id)&&alive(g,image)){
      const t=hit.find(u=>!u.instance&&alive(g,u));if(t)cast(image,t,'attack','映し身の追撃');
    }
  }
}
export function bestiaryLabels(g,u){
  const st=u.instinct??{},labels=[...regionalLabels(g,u),...counterplayLabels(g,u)];
  if(st.cracked)labels.push('ガラス殻が破損');
  if(st.melted)labels.push('綿毛が溶けた');
  if(st.carriedBone)labels.push('骨を組み直す・'+name(g,find(g,st.carriedBone)));
  if(u.mirrorOf)labels.push('映し身');
  if(u.swallowedBy)labels.push('丸呑み');
  if(has(g,u,'stone_belly'))labels.push('腹の石 '+(st.stones??2)+'個');
  if(st.claim)labels.push('薬を差し押さえ');
  if(st.debtor)labels.push('貸付先 '+g.data.actors[st.debtor].name);
  if(st.open)labels.push(st.spell?'映した術 '+g.data.skills[st.spell].name:'単体魔法を映す');
  if(st.rise)labels.push('死んだふり・残り'+Math.max(0,st.rise-g.state.battle.round)+'巡');
  if(has(g,u,'shell_capacitor'))labels.push('電荷 '+(st.charge??0));
  if(st.live)labels.push('殻が帯電');
  if(st.prey)labels.push('狙い '+g.data.actors[st.prey].name);
  if(st.aim)labels.push(st.reverse?'尾針が反転':'尾針の狙い '+g.data.actors[st.aim].name);
  for(const e of g.state.battle.enemies){
    if(e.instinct?.dust?.includes(unitKey(u)))labels.push('鉄粉');
    if(e.instinct?.carriers?.includes(unitKey(u)))labels.push('帯電');
    if(e.hp>0&&e.instinct?.thorns?.includes(unitKey(u)))labels.push('荊');
  }
  return labels;
}

export function validBestiaryState(data,state) {
  const b=state.battle, members=state.members, initial=data.encounters[b.encounter]?.enemies.length??0;
  if(b.bestiary===undefined)return b.enemies.every(u=>u&&u.instinct===undefined&&u.mirrorOf===undefined&&u.swallowedBy===undefined)&&!b.reinforcements?.some(r=>r.kind==='image');
  if(b.bestiary!==true)return false;
  const liveKey=k=>typeof k==='string'&&(members.some(id=>'actor:'+id===k)||b.enemies.some(u=>'enemy:'+u?.instance===k));
  const flag=v=>v===true;
  const count=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  const fields={
    ...regionalFields(data,state,liveKey),
    ...counterplayFields(data,state),
    cracked:['glass_carapace',flag],melted:['snow_dust',flag],
    carriedBone:['stitch_bones',k=>b.enemies.some(u=>u&&unitKey(u)===k&&hasMonsterHabit(data,u,'bone_revival'))],
    stones:['stone_belly',v=>count(v,2)],knowsDummy:['eat_needles',flag],
    dust:['iron_dust',v=>Array.isArray(v)&&v.length===2&&liveKey(v[0])&&v[0].startsWith('actor:')&&liveKey(v[1])&&v[1].startsWith('enemy:')],
    debtor:['quick_loan',v=>members.includes(v)],lastLoan:['quick_loan',flag],claim:['confiscate_drug',flag],
    feigned:['play_dead',flag],rise:['play_dead',v=>Number.isInteger(v)&&v>0&&v<=b.round+2],
    open:['spell_imprint',flag],bite:['spell_imprint',flag],spell:['spell_imprint',v=>typeof v==='string'&&Boolean(data.skills[v])&&abilityCategory(v)==='magic'],
    caster:['spell_imprint',v=>members.includes(v)],live:['live_shell',flag],charge:['shell_capacitor',v=>count(v,3)],carriers:['live_shell',v=>Array.isArray(v)&&v.every(liveKey)&&new Set(v).size===v.length],
    prey:['pack_hunt',v=>members.includes(v)],thorns:['thorn_rack',v=>Array.isArray(v)&&v.length<=b.enemies.length+members.length&&v.every(liveKey)&&new Set(v).size===v.length],
    aim:['compass_pin',v=>members.includes(v)],reverse:['compass_pin',flag]
  };
  return b.enemies.every((u,i)=>{
    if(!u)return false;
    const record=b.reinforcements?.[i-initial],image=record?.kind==='image';
    if(image?u.mirrorOf!==record.caller:u.mirrorOf!==undefined)return false;
    if(u.swallowedBy!==undefined){
      const owner=b.enemies.find(e=>e?.instance===u.swallowedBy);
      if((data.enemies[u.id]?.species??u.id)!=='stone_beetle'||!owner||!hasMonsterHabit(data,owner,'swallow_beetle')||
          b.enemies.filter(e=>e?.swallowedBy===u.swallowedBy).length!==1)return false;
    }
    const t=u.instinct;
    if(t===undefined)return true;
    return !image&&t!==null&&typeof t==='object'&&!Array.isArray(t)&&Object.entries(t).every(([k,v])=>{
      const field=Object.hasOwn(fields,k)&&fields[k];return field&&[field[0]].flat().some(id=>hasMonsterHabit(data,u,id))&&field[1](v);
    }) && (!t.spell&&!t.caster || Boolean(t.open&&t.spell&&t.caster)) && (!t.rise||t.feigned) && (!t.reverse||Boolean(t.aim));
  });
}
