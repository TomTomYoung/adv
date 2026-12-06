import assert from 'node:assert/strict';
import test from 'node:test';
import {data,newGame} from './helpers.mjs';
import {applySkill,instinctCast} from '../src/core/battle.js';
import {bestiaryTurn} from '../src/core/bestiary-combat.js';
import {applyStatus} from '../src/core/status-effects.js';
import {beginFeedback} from '../src/core/feedback.js';
import {projectGame} from '../src/application/projection.js';
import {decorateFeedback} from '../src/presentation-design.js';
import {defaultPresentation} from '../src/presentation-presets.js';

function trial(mode,ids){
  const g=newGame(614,{...data,encounters:{...data.encounters,fx_trial:{enemies:ids,escape:true,text:'演出検査'}}});
  g.startBattle('fx_trial',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true,naturalPreemptive:false});
  g.random=()=>.4;
  beginFeedback(g);
  return g;
}
const events=g=>decorateFeedback(projectGame(g).feedback,defaultPresentation).events;
const marker=g=>projectGame(g).battle.enemies[0].marker;
const turn=(g,e)=>bestiaryTurn(g,e,(...args)=>instinctCast(g,...args));

for(const mode of ['classic','frontline']){
  test(mode+'：霜羽の二矢は解決した矢ごとに飛び、一射撃破では二射目が鳴らない',()=>{
    for(const fragile of [false,true]){
      const g=trial(mode,['rainmantle_archer_ant']),[archer]=g.state.battle.enemies,victim=g.state.actors.ada;
      applyStatus(g.data,g.state,victim,'wet');
      if(fragile)victim.hp=1;
      instinctCast(g,archer,victim,'ant_cold_fletch','霜羽の二矢');
      const result=events(g),count=fragile?1:2;
      assert.equal(result.filter(e=>e.synth==='arrow_impact').length,count);
      assert.equal(result.filter(e=>e.phase==='flight').length,count);
      assert.deepEqual(result.filter(e=>e.synth?.startsWith('frost_')).map(e=>e.synth),fragile?['frost_snap']:['frost_snap','frost_crack']);
      assert.ok(result.every(e=>!e.sound?.url?.includes('skill_smash')));
    }
  });
  test(mode+'：煤玉の印は再開後も残り、打撃と水は異なる着弾演出になる',()=>{
    for(const [skill,reaction] of [['power','soot_return'],['water_tail','soot_wash']]){
      const g=trial(mode,['kagaribi_chimney_rat']),rat=g.state.battle.enemies[0];
      turn(g,rat);
      assert.equal(marker(g).kind,'soot');
      assert.ok(events(g).some(e=>e.synth==='soot_scrape'));
      const save=g.save();g.load(save);assert.equal(marker(g).kind,'soot');
      assert.ok(!events(g).some(e=>e.synth==='soot_scrape'));
      beginFeedback(g);const target=g.state.battle.enemies[0];
      instinctCast(g,g.state.actors.ada,target,skill,'対処');
      const hit=g.feedback.events.find(e=>e.phase==='impact');
      assert.equal(hit.targets[0].reactions[0].timeline,reaction);
      assert.equal(marker(g),null);
    }
  });
  test(mode+'：流木の段階と濁流の向きは崩した側で決まる',()=>{
    for(const playerBreak of [true,false]){
      const g=trial(mode,['waterwheel_beaver','moss_beetle']),[beaver]=g.state.battle.enemies;
      turn(g,beaver);assert.equal(marker(g).count,1);assert.ok(events(g).some(e=>e.synth==='log_light'));
      turn(g,beaver);assert.equal(marker(g).count,2);assert.ok(events(g).some(e=>e.synth==='log_heavy'));
      beginFeedback(g);
      if(playerBreak)instinctCast(g,g.state.actors.ada,beaver,'attack','堰を崩す');
      else turn(g,beaver);
      const rush=events(g).find(e=>e.path==='water_rush');
      assert.ok(rush);assert.equal(rush.source.key,playerBreak?'actor:ada':'enemy:'+beaver.instance);
      assert.ok(rush.targets.every(t=>t.key.startsWith(playerBreak?'enemy:':'actor:')));
      assert.equal(marker(g),null);
    }
  });
  test(mode+'：混合属性の火が防がれた打点では灯芯が点火しない',()=>{
    const g=trial(mode,['kagaribi_wax_slime']),[wax]=g.state.battle.enemies;
    const fx={type:'damage',amount:4,powerType:'magic',components:[{element:'magic',weight:.5},{element:'fire',weight:.5}]};
    const cast=()=>{const hit={};applySkill(g,g.state.actors.ada,wax,{...g.data.skills.fire,effects:[fx]},'fire',false,null,false,null,1,hit);return hit;};
    applyStatus(g.data,g.state,wax,'water_ward');
    const blocked=cast();assert.deepEqual(blocked.blockedElements,['fire']);assert.equal(blocked.partialBlock,true);
    assert.equal(blocked.reactions,undefined);assert.equal(marker(g),null);
    assert.equal(cast().reactions[0].timeline,'wick_ignite');assert.equal(marker(g).count,2);
  });
  test(mode+'：雨矢・笛・煙幕は別の主音を使う',()=>{
    for(const [skill,sound,kind] of [['ant_rain_arrow','water_drop','attack'],['family_goblin_5_piper','piper_signal','self'],['hamelin','piper_call','self'],['throw_smoke','smoke_hiss','self']]){
      const g=trial(mode,['goblin_5_piper']),[enemy]=g.state.battle.enemies;
      instinctCast(g,enemy,kind==='self'?enemy:g.state.actors.ada,skill,g.data.skills[skill].name);
      assert.equal(events(g).filter(e=>e.synth===sound).length,1,skill);
      if(skill==='throw_smoke')assert.equal(marker(g).kind,'smoke');
    }
  });
}
