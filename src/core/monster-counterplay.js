import {hitHasElement} from './damage-components.js';
import {describeTarget,showBattleTell} from './feedback.js';
import {unitKey} from './buffs.js';
import {battleAlive} from './frontline-lifecycle.js';
import {guardDamageRate,guardLevel} from './battle-turns.js';
import {name} from './battle-trap-state.js';
import {applyStatus,wakeOnDamage} from './status-effects.js';
import {recordDefeated} from './records.js';
import {depth} from './monster-family-field.js';
import {hasMonsterHabit} from './monster-habits.js';

const alive=(g,u)=>battleAlive(g.state,u);
const has=(g,u,id)=>!u?.mirrorOf && u?.habits?.includes(id) && hasMonsterHabit(g.data,u,id);
const foes=g=>g.state.members.map(id=>g.state.actors[id]).filter(u=>alive(g,u));
const living=(g,id)=>g.state.battle.enemies.filter(e=>alive(g,e)&&has(g,e,id));
const memory=u=>u.instinct??={};
const log=(g,text)=>g.state.battle.log.push(text);
const choose=(g,list)=>list[Math.floor(g.random()*list.length)];
const species=(g,u)=>g.data.enemies[u.id]?.species??u.id;

function wet(g,units){
  for(const u of units)if(applyStatus(g.data,g.state,u,'wet',{turns:2,steps:8}))log(g,name(g,u)+'が濁流で濡れた。');
}

function bookmark(g,e,cast){
  const st=memory(e);
  if(st.bookmark){
    const {key,hp}=st.bookmark;
    delete st.bookmark;
    const target=g.state.battle.enemies.find(u=>unitKey(u)===key);
    if(alive(g,target)){
      const restored=Math.max(0,hp-target.hp);
      target.hp+=restored;
      log(g,target.name+'は栞の頁に戻り、HPが'+restored+'回復した。');
    }
    cast(e,choose(g,foes(g)),'attack','頁めくりの爪');
  }else{
    const target=choose(g,[e,...living(g,'return_page')]);
    st.bookmark={key:unitKey(target),hp:target.hp};
    log(g,e.name+'が'+target.name+'のHP'+target.hp+'に栞を挟んだ。スタンで栞が落ちる。');
  }
}

function returnPage(g,e){
  const st=memory(e);
  if(st.openPage){
    const {actor,damage}=st.openPage,target=g.state.actors[actor];
    delete st.openPage;
    if(alive(g,target)){
      const loss=Math.min(target.hp,Math.floor(damage*guardDamageRate(g.data,guardLevel(g.state.battle,target))));
      target.hp-=loss;
      log(g,e.name+'が記録した一撃を返した。'+name(g,target)+'に'+loss+'ダメージ。');
      if(loss){wakeOnDamage(g,target);recordDefeated(g,false,e);}
    }
    return true;
  }
  if(!st.lastBlow)return false;
  st.openPage=st.lastBlow;
  delete st.lastBlow;
  log(g,e.name+'が'+name(g,g.state.actors[st.openPage.actor])+'の一撃を記録した。次の手番に'+st.openPage.damage+'を返す。');
  return true;
}

function inkMeal(g,e){
  for(const porcupine of g.state.battle.enemies){
    const marks=porcupine.instinct?.printed;
    const target=foes(g).find(u=>marks?.[u.id]);
    if(target){
      log(g,e.name+'は'+name(g,target)+'の針から「'+g.data.skills[marks[target.id]].name+'」の墨を吸った。');
      delete marks[target.id];
      return true;
    }
  }
  return false;
}

function hitReaction(g,result,timeline,source,targets){
  if(!result||!targets.length)return;
  (result.reactions??=[]).push({timeline,source:describeTarget(g,unitKey(source)),
    targets:targets.map(unit=>describeTarget(g,unitKey(unit)))});
}

export function counterplayTurn(g,e,cast){
  const st=e.instinct??{};
  if(st.burnTurns){log(g,e.name+'は燭台になって燃えている。');return true;}
  if(species(g,e)==='kagaribi_ember_moth'){
    const wick=living(g,'candle_wick').find(u=>u.instinct?.burnTurns);
    if(wick){cast(e,wick,'attack','灯芯への体当たり');return true;}
  }
  if(has(g,e,'soot_brush')){
    if(st.sootBall){
      delete st.sootBall;
      const target=foes(g).sort((a,b)=>a.hp-b.hp)[0];
      const hits=cast(e,target,'attack','煤払い')||[];
      for(const hit of hits)if(hit.hit){
        const victim=foes(g).find(u=>unitKey(u)===hit.key);
        if(victim&&applyStatus(g.data,g.state,victim,'blindness'))log(g,name(g,victim)+'は煤でくらやみになった。');
      }
    }else{
      memory(e).sootBall=true;
      showBattleTell(g,'soot_gather',unitKey(e),undefined,'尾に煤玉');
      log(g,e.name+'が床の煤を尾に集めた。打撃で跳ね返せる。');
    }
    return true;
  }
  if(has(g,e,'ash_bookmark')){bookmark(g,e,cast);return true;}
  if(has(g,e,'return_page'))return returnPage(g,e);
  if(has(g,e,'sunken_anchor')){
    if(st.moored){
      const target=g.state.actors[st.moored];
      delete st.moored;
      if(alive(g,target))cast(e,target,'power','錨鎖の引き噛み');
    }else{
      const target=choose(g,foes(g));
      if(!target)return false;
      memory(e).moored=target.id;
      log(g,e.name+'が'+name(g,target)+'に錨鎖を掛けた。迷宮獣への斬撃で切れる。');
    }
    return true;
  }
  if(has(g,e,'castle_tide')){
    if(st.ebb){
      delete st.ebb;
      const anchors=living(g,'sunken_anchor');
      const exposed=foes(g).filter(u=>{
        if(!anchors.some(a=>a.instinct?.moored===u.id))return true;
        log(g,name(g,u)+'は錨鎖で大波をやり過ごした。');return false;
      });
      if(exposed.length)cast(e,exposed,'slime_wave','沈没城の大波');
    }else{memory(e).ebb=true;log(g,'城内の水が引いた。次の守護者の手番に大波が来る。');}
    return true;
  }
  if(st.woundAim||st.lostScent){
    const target=g.state.actors[st.woundAim];
    delete st.woundAim;delete st.lostScent;
    if(alive(g,target))cast(e,target,'power','傷追いの牙');
    else log(g,e.name+'は血の跡を見失い、空振りした。');
    return true;
  }
  if(species(g,e)==='book_silverfish'&&inkMeal(g,e))return true;
  if(has(g,e,'log_dam')){
    if(st.rebuildDam){delete st.rebuildDam;return false;}
    if(st.damLogs===2){
      delete st.damLogs;
      log(g,e.name+'が尾で堰を壊した。濁流が探索隊へ流れ込む。');
      const victims=foes(g);
      showBattleTell(g,'dam_rush',unitKey(e),victims.map(unitKey),'堰が決壊');
      wet(g,victims);cast(e,victims,'water_tail','放水の尾');
    }else{
      const logs=(st.damLogs??0)+1;memory(e).damLogs=logs;
      showBattleTell(g,logs===1?'dam_first':'dam_second',unitKey(e),undefined,'流木'+logs+'本');
      log(g,e.name+(logs===1?'が流木を一本積んだ。通常攻撃で堰を崩せる。':'が二本目を積んだ。今崩せば魔物側へ水が返る。'));
    }
    return true;
  }
  if(has(g,e,'iris_shutter')){
    if(st.beamAim){
      const target=g.state.actors[st.beamAim];delete st.beamAim;
      if(alive(g,target))cast(e,target,'iris_ray','絞り光線');
    }else{
      cast(e,foes(g),{id:'iris_ray',effects:[{type:'damage',formula:'spread',powerType:'magic',components:[{element:'light',weight:1}]}]},'開翅の散光');
      const targets=foes(g);
      if(alive(g,e)&&targets.length){
        const target=choose(g,targets);memory(e).beamAim=target.id;
        log(g,e.name+'が翅を絞り、'+name(g,target)+'に照準を合わせた。攻撃を当てると狙いが移る。');
      }
    }
    return true;
  }
  if(st.overturned){delete st.overturned;log(g,e.name+'は一手かけて起き上がった。');return true;}
  return false;
}

export function counterplayRoundEnd(g){
  for(const wax of living(g,'candle_wick')){
    const st=wax.instinct;
    if(!st?.burnTurns)continue;
    const loss=Math.min(wax.hp,Math.ceil(wax.stats.hp/4));
    wax.hp-=loss;
    log(g,wax.name+'の蝋が溶け、HPが'+loss+'減った。');
    if(!--st.burnTurns){delete st.burnTurns;log(g,wax.name+'の芯が燃え尽きた。');}
  }
}

export function breakLogDam(g,source,target,skillId,result){
  const logs=target.instinct?.damLogs;
  if(!logs||source.instance||skillId!=='attack')return false;
  delete target.instinct.damLogs;
  target.instinct.rebuildDam=true;
  log(g,name(g,source)+'が流木'+logs+'本の堰を崩した。');
  hitReaction(g,result,'dam_break',source,[target]);
  if(logs===2){
    const b=g.state.battle,ranked=b.frontline||b.grid||b.familyField;
    const victims=b.enemies.filter(u=>alive(g,u)&&(u===target||!ranked||depth(g.state,u)>depth(g.state,target)));
    wet(g,victims);
    hitReaction(g,result,'dam_rush',source,victims);
  }
  return true;
}

export function counterplayHit(g,source,target,hit,result){
  const st=target.instinct;
  if(has(g,target,'candle_wick')&&hitHasElement(hit,'fire')&&alive(g,target)&&!st?.wickSpent){
    Object.assign(memory(target),{burnTurns:2,wickSpent:true});
    hitReaction(g,result,'wick_ignite',source,[target]);
    log(g,target.name+'の芯に火がついた。灯蛾が寄ってくる。');
  }
  if(st?.sootBall&&(hitHasElement(hit,'water')||hit.blunt)){
    delete st.sootBall;
    hitReaction(g,result,hitHasElement(hit,'water')?'soot_wash':'soot_return',source,[target]);
    if(hitHasElement(hit,'water'))log(g,'尾先の煤が水で流れた。');
    else{applyStatus(g.data,g.state,target,'blindness');log(g,'煤玉が跳ね返り、煙突掃除屋は自分の顔に煤をかぶった。');}
  }
  if(source.instance||!target.instance)return;
  for(const guardian of living(g,'return_page'))memory(guardian).lastBlow={actor:source.id,damage:hit.loss};
  if(st?.moored&&hit.contact&&['sword','greatsword','katana','dagger','axe'].includes(g.data.items[source.equipment?.weapon]?.equipmentType)){
    delete st.moored;log(g,'迷宮獣の錨鎖が切れた。');
  }
  if(st?.beamAim&&st.beamAim!==source.id&&alive(g,target)){
    st.beamAim=source.id;log(g,'虹彩光線の照準が'+name(g,source)+'へ移った。');
  }
  if(has(g,target,'moss_shell')&&alive(g,target)){
    if(st?.overturned){delete st.overturned;log(g,target.name+'は一撃の勢いで元に戻った。');}
    else if(hit.blunt){memory(target).overturned=true;log(g,target.name+'が仰向けにひっくり返った。');}
  }
}

export function counterplayAfterAttack(g,source,results,id){
  if(!has(g,source,'wound_hunt')||id!=='moon_sweep')return;
  let marked,largest=0;
  for(const hit of results){
    const u=foes(g).find(a=>unitKey(a)===hit.key),loss=hit.hpBefore-hit.hpAfter;
    if(u&&hit.hit&&loss>largest){marked=u;largest=loss;}
  }
  if(!marked)return;
  for(const wolf of living(g,'wound_hunt')){
    const st=memory(wolf);delete st.lostScent;st.woundAim=marked.id;
  }
  log(g,name(g,marked)+'の足元に銀の足跡が残った。HPを回復すると血の跡が消える。');
}

export function eraseScent(g,target){
  if(target.instance||!g.state.battle?.bestiary)return;
  for(const wolf of living(g,'wound_hunt'))if(wolf.instinct?.woundAim===target.id){
    delete wolf.instinct.woundAim;wolf.instinct.lostScent=true;
    log(g,wolf.name+'が追っていた血の跡が消えた。');
  }
}

export function printAction(g,actor,skillId){
  for(const enemy of g.state.battle.enemies){
    if(!has(g,enemy,'type_imprint'))continue;
    const st=memory(enemy),printed=st.printed?.[actor.id];
    if(printed){
      if(printed===skillId&&applyStatus(g.data,g.state,actor,'bleeding'))log(g,'同じ技で活字の針が食い込み、'+name(g,actor)+'が出血した。');
      else log(g,name(g,actor)+'から活字の針が抜けた。');
      delete st.printed[actor.id];
    }
    if(alive(g,enemy)){
      const moves=st.lastMoves??={};
      if(skillId)moves[actor.id]=skillId;else delete moves[actor.id];
    }
  }
}

export function imprintHit(g,source,target,id){
  if(id!=='type_needles'||target.instance||!alive(g,target)||!has(g,source,'type_imprint'))return;
  const skill=source.instinct?.lastMoves?.[target.id];
  if(!skill)return;
  (source.instinct.printed??={})[target.id]=skill;
  log(g,name(g,target)+'に「'+g.data.skills[skill].name+'」の針が刺さった。');
}

export function counterplayLabels(g,u){
  const st=u.instinct??{},out=[];
  if(st.sootBall)out.push('尾に煤玉・打撃か水で崩す');
  if(st.burnTurns)out.push('灯芯・残り'+st.burnTurns+'巡');
  if(st.bookmark){
    const target=g.state.battle.enemies.find(e=>unitKey(e)===st.bookmark.key);
    if(target)out.push('栞・'+target.name+' HP'+st.bookmark.hp);
  }
  if(st.openPage)out.push('返す一撃・'+g.data.actors[st.openPage.actor].name+'に'+st.openPage.damage);
  if(st.moored)out.push('錨鎖・'+g.data.actors[st.moored].name);
  if(st.ebb)out.push('引き潮・次の手番に大波');
  if(st.woundAim)out.push('傷追い・'+g.data.actors[st.woundAim].name);
  if(st.lostScent)out.push('血の跡を見失った');
  if(st.damLogs)out.push('流木'+st.damLogs+'本・通常攻撃で堰を崩す');
  if(st.beamAim)out.push('照準・'+g.data.actors[st.beamAim].name);
  if(st.overturned)out.push('仰向け・次の手番で起きる');
  for(const enemy of g.state.battle.enemies){
    const mark=enemy.instinct;
    if(!mark)continue;
    if(!u.instance&&mark.printed?.[u.id])out.push('活字の針・'+g.data.skills[mark.printed[u.id]].name);
    if(!alive(g,enemy))continue;
    if(mark.moored===u.id)out.push('錨鎖・大波から保護');
    if(mark.beamAim===u.id)out.push('絞り光線の照準');
    if(mark.woundAim===u.id&&!out.includes('銀の足跡'))out.push('銀の足跡');
    if(mark.bookmark?.key===unitKey(u))out.push('記録HP '+mark.bookmark.hp);
  }
  return out;
}

export function counterplayFields(data,state){
  const actor=id=>state.members.includes(id);
  const positive=n=>Number.isSafeInteger(n)&&n>0;
  const flag=v=>v===true;
  const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const blow=v=>record(v)&&Object.keys(v).length===2&&actor(v.actor)&&positive(v.damage);
  const moves=v=>record(v)&&Object.entries(v).every(([id,skill])=>actor(id)&&typeof skill==='string'&&Object.hasOwn(data.skills,skill));
  return {
    sootBall:['soot_brush',flag],burnTurns:['candle_wick',v=>v===1||v===2],wickSpent:['candle_wick',flag],
    bookmark:['ash_bookmark',v=>record(v)&&Object.keys(v).length===2&&positive(v.hp)&&state.battle.enemies.some(e=>e&&unitKey(e)===v.key&&v.hp<=e.stats.hp)],
    lastBlow:['return_page',blow],openPage:['return_page',blow],moored:['sunken_anchor',actor],ebb:['castle_tide',flag],
    woundAim:['wound_hunt',actor],lostScent:['wound_hunt',flag],printed:['type_imprint',moves],lastMoves:['type_imprint',moves],
    rebuildDam:['log_dam',flag],damLogs:['log_dam',v=>v===1||v===2],beamAim:['iris_shutter',actor],overturned:['moss_shell',flag]
  };
}
