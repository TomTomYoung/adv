import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {newGame,frontlineTestData as data} from './helpers.mjs';
import {instinctCast} from '../src/core/battle.js';
import {beginFeedback,describeTarget,playBattleCue} from '../src/core/feedback.js';
import {markFeignedDeaths} from '../src/core/feigned-death.js';
import {projectGame} from '../src/application/projection.js';

const file = path => readFileSync(new URL('../'+path,import.meta.url));
const directory = 'assets/audio/battle-phrases/v1/';
const sounds = Object.entries(data.sounds).filter(([, sound]) => data.assets.audio[sound.asset].startsWith(directory));
const history = JSON.parse(file('asset-library/sound-history.json')).filter(entry => entry.asset.startsWith(directory));
const bindings = Object.entries(data.presentation.bindings.skills).filter(([, id]) => data.assets.audio[data.presentation.cues[id].sound]?.startsWith(directory));

function battle(mode){
  const g=newGame(311,data);
  g.startBattle('wild_waterwheel_beaver',{win:[],lose:[],escape:[]},{battleMode:mode,naturalPreemptive:false});
  assert.equal(g.state.battle.mode,mode);
  const enemy=g.state.battle.enemies[0];
  enemy.hp=enemy.stats.hp=999;enemy.mp=999;
  g.state.actors.ada.hp=999;
  g.random=()=>.35;
  beginFeedback(g);
  return {g,enemy,actor:g.state.actors.ada};
}

test('every battle phrase has unique PCM, a measured duration, an assigned use, and a playable previous recording',()=>{
  const catalog=JSON.parse(file('asset-library/catalog.json'));
  const hashes=new Set();
  assert.equal(sounds.length,38);
  for(const [id,s] of sounds){
    const path=data.assets.audio[id],wav=file(path);
    assert.equal(wav.toString('ascii',0,4),'RIFF',id);
    assert.equal(s.durationMs,Math.ceil(wav.readUInt32LE(40)*1000/wav.readUInt32LE(28)),id);
    const sha=createHash('sha256').update(wav).digest('hex');
    assert.ok(!hashes.has(sha),id);hashes.add(sha);
    const cards=history.filter(h=>h.asset===path);assert.ok(cards.length,id);
    for(const card of cards){
      assert.equal(card.versions.at(-1).sha256,sha);
      const previous=card.versions[0];assert.notEqual(previous.sha256,sha);
      assert.equal(createHash('sha256').update(file(previous.file)).digest('hex'),previous.sha256);
    }
    const row=catalog.items.find(r=>r.key===path);
    assert.equal(row.kind,'収録SE');assert.ok(row.refs.length,id);
  }
});
for (const mode of ['classic','frontline']){
  test(mode+' skill resolution selects each assigned phrase and plays a multi-hit phrase once',()=>{
    for(const [id,cue] of bindings){
      const {g,enemy,actor}=battle(mode),skill=data.skills[id];
      const target=['self','ally','all_allies'].includes(skill.target)?enemy:actor;
      instinctCast(g,enemy,target,id,skill.name);
      const expected=data.assets.audio[data.presentation.cues[cue].sound];
      const hits=projectGame(g).feedback.events.filter(e=>e.phase==='impact'&&e.sound?.url===expected);
      assert.equal(hits.length,1,id);
    }
  });
  test(mode+' ward interception and skeleton collapse have distinct outcome sounds',()=>{
    const {g,enemy,actor}=battle(mode);
    enemy.id='ogre_10_statue';
    instinctCast(g,enemy,actor,'attack','迎撃',null,true);
    assert.ok(g.feedback.events.some(e=>e.sound==='se_skill_parry_return'));
    beginFeedback(g);
    instinctCast(g,enemy,actor,'attack','通常打撃',null,false);
    assert.ok(!g.feedback.events.some(e=>e.sound==='se_skill_parry_return'));
    beginFeedback(g);
    actor.statuses.push('aegis_ward');instinctCast(g,enemy,actor,'volley','矢');
    assert.ok(g.feedback.events.some(e=>e.sound==='se_skill_ward_absorb'));
    beginFeedback(g);
    const origin=describeTarget(g,'actor:ada'),key='enemy:'+enemy.instance;
    enemy.id='skeleton_5_blades';enemy.hp=0;markFeignedDeaths(g);
    assert.equal(g.feedback.events.filter(e=>e.sound==='se_skill_bone_collapse').length,1);
    playBattleCue(g,'attack',origin,[{...describeTarget(g,key),damage:99,defeated:true}],true);
    const fall=g.feedback.events.filter(e=>e.sound==='se_skill_bone_collapse');
    assert.equal(fall.length,1);assert.ok(fall[0].at>g.feedback.events.find(e=>e.phase==='impact').at);
    assert.ok(!g.feedback.events.some(e=>e.sound==='se_enemy_fall'));
  });
}
