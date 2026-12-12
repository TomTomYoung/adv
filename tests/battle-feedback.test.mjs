import {nextFormation} from '../src/core/battle-formation.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {data,newGame} from './helpers.mjs';
import {projectGame} from '../src/application/projection.js';
import {validatePresentation} from '../src/core/feedback-validation.js';
import {EffectsRenderer} from '../src/view/effects.js';
import {installDOM} from './view-dom.mjs';
import {freshFeedback,playBattleCue} from '../src/core/feedback.js';
import {decorateFeedback} from '../src/presentation-design.js';
import {defaultPresentation} from '../src/presentation-presets.js';
import {feedbackDelay} from '../src/feedback-timing.js';
import {GameAudio} from '../src/application/audio.js';
import {GameView} from '../src/view/view.js';
import {SceneView} from '../src/view/scene-view.js';

function battle(){const g=newGame(311);g.state.members=['ada'];g.state.partyFormation=nextFormation(g.state.members,g.state.partyFormation);g.startBattle('wild_pair_1',{win:[],lose:[],escape:[]},{naturalPreemptive:false});for(const e of g.state.battle.enemies){e.hp=1000;delete e.habits;e.ai=[{priority:1,skill:'attack',target:'weakest'}];}return g;}

test('view and audio delays share the render origin and never schedule in the past',()=>{
  assert.equal(100+feedbackDelay({startedAt:80},130,100),160+feedbackDelay({startedAt:80},130,160));
  assert.equal(feedbackDelay({startedAt:80},130,400),0);assert.equal(feedbackDelay({},130,400),130);
});

for(const View of [GameView,SceneView])test(`${View.name}: opening and cancelling an attack target with animations off preserves queued enemy sounds`,t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const dom=installDOM(),g=battle(),played=[];
  const audio=new GameAudio({createAudio:url=>({
    pause(){},addEventListener(){},play(){played.push(url);return Promise.resolve();}
  })});
  audio.configure(true,1);
  const view=new View(dom.root,()=>assert.fail('choosing a target menu must not commit an action'),{
    effectsMode:()=> 'off',cancelFeedback:options=>audio.cancelFeedback(options),soundEnabled:()=>true
  });
  t.after(()=>{audio.stopEffects();view.destroy();dom.restore();});
  g.dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});
  const model=projectGame(g);
  view.render(model);audio.sync(model);
  const starts=()=>played.filter(url=>url===data.assets.audio.se_chip_ally||url===data.assets.audio.se_chip_enemy);
  assert.deepEqual(starts(),[data.assets.audio.se_chip_ally]);
  dom.root.querySelector('[data-focus="skill:attack"]').click();
  assert.ok(view.pendingBattleAction);
  view.cancel();
  assert.equal(view.pendingBattleAction,null);
  t.mock.timers.tick(2000);
  assert.deepEqual(starts(),[data.assets.audio.se_chip_ally,data.assets.audio.se_chip_enemy,data.assets.audio.se_chip_enemy]);
});

test('one impact carries sound, recoil and the resolved damage; enemy advance precedes its own hit',()=>{
  const g=battle(),before=g.state.battle.enemies[0].hp;
  g.dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});
  const [windup,step,hit,enemyStart,advance,enemyHit]=g.feedback.events;
  assert.equal(step.at,100);assert.equal(enemyStart.at,hit.at+140);
  assert.equal(windup.phase,"windup");assert.equal(windup.at,0);assert.equal(windup.targets[0].key,"actor:ada");
  assert.equal(hit.at,230);assert.equal(hit.sound,'se_chip_contact');assert.deepEqual(hit.effects,['strike_slash','recoil_slash']);
  assert.equal(hit.targets[0].damage,before-g.state.battle.enemies[0].hp);assert.equal(hit.source.key,'actor:ada');
  assert.deepEqual(advance.effects,['enemy_advance']);assert.equal(enemyHit.at-advance.at,130);assert.equal(enemyHit.at-enemyStart.at,240);
  assert.equal(advance.targets[0].key,enemyHit.source.key);assert.equal(enemyHit.targets[0].key,'actor:ada');assert.ok(enemyHit.targets[0].damage>0);
  const projected=projectGame(g).feedback.events;
  const starts=decorateFeedback(projectGame(g).feedback,defaultPresentation,{sounds:data.sounds,soundAssets:data.assets.audio}).events.filter(e=>e.originalPhase==='windup');
  assert.deepEqual(starts.slice(0,2).map(e=>[e.at,e.sound.url]),[[0,data.assets.audio.se_chip_ally],[enemyStart.at,data.assets.audio.se_chip_enemy]]);
  assert.ok(projected[5].source.image.startsWith('assets/'));projected[2].targets[0].damage=9999;assert.notEqual(hit.targets[0].damage,9999);
});

test('each attacking side sounds once before contact even on a group miss, with shared windup for support and old designs',()=>{
  const ally={key:'actor:ada'},enemy={key:'enemy:preview'};
  const older=structuredClone(defaultPresentation);
  delete older.bindings.ally_attack_start;
  delete older.bindings.enemy_attack_start;
  for(const [source,opponent,start] of [[ally,enemy,'se_chip_ally'],[enemy,ally,'se_chip_enemy']]){
    const feedback=freshFeedback(),opponents=[opponent,{key:opponent.key+'2'}].map(target=>({...target,missed:true}));
    playBattleCue({data,feedback},'attack',source,opponents,true);
    const sounds=decorateFeedback(feedback,defaultPresentation,{sounds:data.sounds,soundAssets:data.assets.audio}).events.filter(e=>e.synth||e.sound);
    assert.deepEqual(sounds.map(e=>[e.at,e.sound.url]),[[0,data.assets.audio[start]]]);
    assert.equal(feedback.events.find(e=>e.phase==='impact').sound,null);
    assert.deepEqual(decorateFeedback(feedback,older).events.filter(e=>e.synth).map(e=>e.synth),['swing']);
    const support=freshFeedback();
    playBattleCue({data,feedback:support},'heal',source,[source],false);
    assert.equal(decorateFeedback(support,defaultPresentation).events.find(e=>e.originalPhase==='windup').synth,'swing');
  }
});

test('all-target enemy attacks use one sound and one anticipation with each target damage, healing has no damage number',()=>{
  const g=battle();g.state.members=['ada','sera'];g.state.partyFormation=nextFormation(g.state.members,g.state.partyFormation);g.state.battle.acted=['sera'];
  for(const e of g.state.battle.enemies)e.ai=[{priority:1,skill:'bone_rain',target:'weakest'}];
  g.dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});
  const hits=g.feedback.events.filter(e=>e.phase==='impact'&&e.source?.key.startsWith('enemy:'));
  assert.equal(hits.length,2);assert.equal(g.feedback.events.filter(e=>e.effects.includes('enemy_advance')).length,2);
  for(const hit of hits){assert.equal(hit.sound,'se_skill_smash');assert.equal(hit.targets.length,2);assert.ok(hit.targets.every(t=>t.damage>0));}
  const h=newGame();h.state.members=['toma','dora'];h.state.partyFormation=nextFormation(h.state.members,h.state.partyFormation);h.startBattle('wild_pair_1',{win:[],lose:[],escape:[]},{naturalPreemptive:false});h.dispatch({type:'battle',action:'skill',skill:'group_heal'});
  const heal=h.feedback.events.find(e=>e.sound==='se_skill_heal');assert.ok(heal.targets.every(t=>t.damage===undefined));
});

test('cover redirects the displayed hit to the defender, and overkill preserves the logged damage and image',()=>{
  const g=battle();g.state.members=['ada','sera'];g.state.partyFormation=nextFormation(g.state.members,g.state.partyFormation);g.state.actors.sera.hp=1;g.state.battle.acted=['sera'];
  g.state.battle.covers=[{target:'actor:sera',sourceActor:'ada',remaining:1}];
  g.dispatch({type:'battle',action:'skill',skill:'guard',target:'ada'});
  assert.ok(g.feedback.events.filter(e=>e.phase==='impact'&&e.source?.key.startsWith('enemy:')).every(e=>e.targets[0].key==='actor:ada'));
  const h=newGame();h.startBattle('wild_waterwheel_beaver',{win:[],lose:[],escape:[]});h.state.battle.enemies[0].hp=1;
  h.dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});
  const hit=h.feedback.events.find(e=>e.targets[0]?.damage);assert.ok(hit.targets[0].damage>1);assert.equal(hit.targets[0].image,'monster_waterwheel_beaver');assert.equal(h.state.battle,null);
  assert.equal(JSON.parse(h.save()).state.feedback,undefined);
});

test('physical patterns, direction flags and cue timing are validated',()=>{
  for(const mutate of [d=>d.effects.strike_slash.tracks[0].pattern='script',d=>d.effects.strike_pierce.tracks[0].color='url(x)',d=>d.effects.recoil_blunt.tracks[0].directed='yes',d=>d.presentation.cues.attack.battle.impact=-1,d=>d.presentation.cues.attack.battle.anticipation='missing']){
    const d=structuredClone(data);mutate(d);assert.ok(validatePresentation(d).length);
  }
  const e=data.effects.recoil_blunt,[a,b]=e.tracks[0].frames.slice(1,3);
  assert.equal(Math.round((b.at-a.at)*e.duration),50);assert.deepEqual({...a,at:0},{...b,at:0});
});

function renderer(t){
  t.mock.timers.enable({apis:['setTimeout']});const dom=installDOM(),animations=[];
  const proto=Object.getPrototypeOf(dom.root);proto.animate=function(frames,options){
    let resolve;const finished=new Promise(r=>resolve=r);const a={element:this,frames,options,finished,cancel(){this.cancelled=true;resolve();}};animations.push(a);return a;
  };
  const img=dom.document.createElement('img');img.dataset.fx='enemy:enemy_0';img.src='enemy.png';dom.root.append(img);
  const fx=new EffectsRenderer(dom.root),model={effects:data.effects,effectAssets:{},feedback:{session:1,revision:1,events:[{at:130,effects:['strike_slash','recoil_slash'],targets:[{key:'enemy:enemy_0',damage:24}]}]}};
  t.after(()=>{fx.destroy();dom.restore();});return {...dom,fx,model,img,animations};
}

test('renderer starts the mark, recoil and number together; rerender cancels pending impacts without replay',t=>{
  const c=renderer(t);c.fx.present(c.model);t.mock.timers.tick(129);assert.equal(c.animations.length,0);
  t.mock.timers.tick(1);assert.equal(c.document.body.querySelectorAll('.fx-strike').length,1);assert.equal(c.document.body.querySelector('.fx-damage').textContent,'24');assert.equal(c.img.style.visibility,'hidden');
  c.fx.present(c.model);assert.equal(c.document.body.querySelectorAll('.fx-damage').length,1);
  c.fx.capture();assert.equal(c.document.body.querySelectorAll('.fx-overlay').length,0);assert.notEqual(c.img.style.visibility,'hidden');
  c.model.feedback.revision++;c.fx.present(c.model);c.fx.capture();t.mock.timers.tick(1000);assert.equal(c.document.body.querySelectorAll('.fx-overlay').length,0);assert.equal(c.fx.numbers.size,0);
});

test('new motion replaces a previous recoil; damage numbers stack and all overlays clean up',t=>{
  const c=renderer(t);c.fx.present(c.model);t.mock.timers.tick(130);
  c.fx.play(data.effects.enemy_advance,{key:'enemy:enemy_0'},{},'full');
  assert.equal(c.document.body.querySelectorAll('.fx-ghost').length,1);
  c.fx.damage({key:'enemy:enemy_0',damage:12},'full');const numbers=c.document.body.querySelectorAll('.fx-damage');assert.equal(numbers.length,2);assert.notEqual(numbers[0].style.top,numbers[1].style.top);
  c.fx.stop();assert.equal(c.fx.motions.size,0);assert.equal(c.fx.numbers.size,0);assert.notEqual(c.img.style.visibility,'hidden');
});

test('reduced mode retains a still damage number; off mode shows no effects; hidden portraits use visible cards',t=>{
  const c=renderer(t),card=c.document.createElement('button');card.dataset.fxFallback='enemy:enemy_0';c.root.append(card);c.img.getBoundingClientRect=()=>({left:0,top:0,width:0,height:0});
  assert.equal(c.fx.anchor({key:'enemy:enemy_0',image:'enemy.png'}).element,card);
  c.fx.present(c.model,'reduced');t.mock.timers.tick(130);assert.equal(c.document.body.querySelectorAll('.fx-strike').length,0);
  const number=c.animations.find(a=>a.element.className.includes('fx-damage'));assert.ok(number);assert.ok(number.frames.every(f=>f.transform===undefined));
  c.fx.capture();c.model.feedback.revision++;c.fx.present(c.model,'off');t.mock.timers.tick(130);assert.equal(c.document.body.querySelectorAll('.fx-overlay').length,0);
});

test('ダメージ表示は攻撃者で会心と痛恨を区別し、防御中にも表示する',t=>{
  const c=renderer(t);
  for(const [key,label] of [['actor:ada','会心'],['enemy:enemy_0','痛恨']]){
    c.fx.damage({key:'enemy:enemy_0',damage:8,critical:true,guarded:true},'full',{key});
    assert.equal(c.document.body.querySelectorAll('.fx-damage small').at(-1).textContent,'防御・'+label);
  }
});

for(const mode of ['classic','frontline']){
  test(mode+' schedules one caster call and ring, with a separate sound on each spell hit',async()=>{
    const {instinctCast}=await import('../src/core/battle.js');
    const {beginFeedback}=await import('../src/core/feedback.js');
    const g=newGame(614);
    g.startBattle('wild_pair_1',{win:[],lose:[],escape:[]},{battleMode:mode,naturalPreemptive:false});
    assert.equal(g.state.battle.mode,mode);
    const actor=g.state.actors.ada,[enemy,other]=g.state.battle.enemies;
    for(const unit of [enemy,other])unit.hp=unit.maxHp=1000;
    const cast=(source,targets,id)=>{
      beginFeedback(g);
      instinctCast(g,source,targets,id,data.skills[id].name);
      return decorateFeedback(projectGame(g).feedback,defaultPresentation);
    };
    for(const [caster,targets,id,side,count] of [
      [actor,[enemy,other],'fire','ally',1],
      [actor,enemy,'class_magic_cryomancer_hail','ally',3],
      [enemy,actor,'ice','enemy',1],
      [actor,actor,'heal','ally',1]
    ]){
      const events=cast(caster,targets,id).events;
      const calls=events.filter(e=>e.synth===side+'_cast_start');
      assert.equal(calls.length,1);
      const charge=events.filter(e=>e.synth==='attack_spell_charge');
      assert.equal(charge.length,id==='heal'?0:1);
      if(charge.length)assert.deepEqual(charge[0].targets,calls[0].targets);
      const rings=events.filter(e=>e.particles===side+'_cast_start');
      assert.equal(rings.length,1);assert.equal(rings[0].targets[0].key,calls[0].targets[0].key);
      assert.equal(rings[0].at,calls[0].at);
      assert.equal(calls[0].targets[0].key,side==='ally'?'actor:ada':'enemy:'+enemy.instance);
      const hits=events.filter(e=>e.phase==='impact');
      assert.equal(hits.length,count);
      assert.ok(hits[0].at-calls[0].at>=113);
      assert.ok(hits.every(e=>e.sound?.url===data.assets.audio[data.presentation.cues[data.presentation.bindings.skills[id]].sound]));
      if(Array.isArray(targets))assert.equal(hits[0].targets.length,2);
    }
    // The same healing WAV is used for bandages and prayers.
    assert.ok(!cast(actor,actor,'ant_medic_dress').events.some(e=>e.castStart));
    const missed=freshFeedback();
    playBattleCue({data,feedback:missed},'skill_fire',{key:'actor:ada'},[{key:'enemy:enemy_0',missed:true}],true,'灯火の術',0,true);
    const sounds=decorateFeedback(missed,defaultPresentation).events.filter(e=>e.synth||e.sound);
    assert.deepEqual(sounds.map(e=>e.synth),['ally_cast_start','attack_spell_charge']);
    const oldDesign=structuredClone(defaultPresentation);
    delete oldDesign.bindings.ally_attack_cast_start;
    assert.deepEqual(decorateFeedback(missed,oldDesign).events.filter(e=>e.synth).map(e=>e.synth),['ally_cast_start']);
  });
}
