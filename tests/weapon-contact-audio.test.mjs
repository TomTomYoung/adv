import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {data,frontlineTestData,newGame} from './helpers.mjs';
import {nextFormation} from '../src/core/battle-formation.js';
import {projectGame} from '../src/application/projection.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const json=path=>JSON.parse(read(path));
const original=json('assets/source/audio/weapon-contact-v1.json');
const source=json('config/presentation.json');
const weapons=['dagger','spear','fist','staff','axe'];
const digest=buffer=>createHash('sha256').update(buffer).digest('hex');

for(const weapon of weapons){
  test(weapon+' attack plays its unique contact at the existing moment in both battle modes',()=>{
    const item=Object.keys(data.items).find(id=>data.items[id].equipmentType===weapon);
    assert.ok(item);
    const sound='se_skill_'+weapon;
    const oldCue=original.previousWeaponCues[weapon];
    const {sound:actual,...cue}=data.presentation.cues[data.presentation.bindings.weapons[weapon]];
    const {sound:oldSound,...common}=data.presentation.cues[oldCue];
    assert.equal(actual,sound);
    assert.equal(oldSound,original.previousCueSounds[oldCue]);
    assert.deepEqual(cue,common);
    assert.deepEqual(source.cues[source.bindings.weapons[weapon]],{...cue,sound});
    for(const mode of ['classic','frontline']){
      const g=newGame(311,frontlineTestData);
      g.state.members=['ada'];
      g.state.partyFormation=nextFormation(g.state.members,g.state.partyFormation);
      g.state.actors.ada.equipment.weapon=item;
      g.startBattle('wild_waterwheel_beaver',{win:[],lose:[],escape:[]},{battleMode:mode,naturalPreemptive:false});
      assert.equal(g.state.battle.mode,mode);
      assert.ok(g.dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'}),mode);
      const hit=projectGame(g).feedback.events.find(e=>e.phase==='impact'&&e.source?.key==='actor:ada');
      assert.ok(hit?.targets.some(t=>t.damage>0),mode);
      assert.equal(hit.sound.url,data.assets.audio[sound]);
      assert.ok(hit.effects.includes(weapon==='dagger'||weapon==='spear'?'strike_pierce':'strike_blunt'));
    }
  });
}

test('original shared contacts remain usable by skills; new sounds have supported PCM and catalog usage',()=>{
  for(const [id,clip] of Object.entries(original.clips)){
    assert.equal(digest(read(data.assets.audio['se_skill_'+id])),clip.sha256);
    assert.equal(data.sounds['se_skill_'+id].gain,clip.gain);
  }
  const catalog=json('asset-library/catalog.json');
  const distinct=new Set();
  for(const weapon of weapons){
    const id='se_skill_'+weapon,path=data.assets.audio[id],wave=read(path);
    distinct.add(digest(wave));
    assert.ok(catalog.items.some(row=>row.path===path&&row.refs.length>0),path);
    assert.equal(wave.toString('ascii',0,4),'RIFF');
    assert.equal(wave.toString('ascii',8,12),'WAVE');
    assert.equal(wave.readUInt16LE(22),1);
    assert.equal(wave.readUInt32LE(24),32000);
    assert.equal(wave.readUInt16LE(34),16);
    assert.ok(wave.length>6000&&wave.length<24000);
  }
  assert.equal(distinct.size,weapons.length);
});
