// Record the output of the real game in Chromium. No game audio adapter is replaced.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {newGame} from '../tests/helpers.mjs';
import {abilityCategory} from '../src/core/ability-category.js';
import {nextFormation} from '../src/core/battle-formation.js';
import {projectGame} from '../src/application/projection.js';

function installRecorder(save){
  localStorage.setItem('lantern-archive:v1:scenario:saves',JSON.stringify({schemaVersion:1,preference:'e1',active:'e1',editions:{e1:{auto:save}}}));
  localStorage.setItem('lantern-archive:v1:settings',JSON.stringify({sound:false,viewLayout:'scene',scenarioEdition:'e1',volume:.5,seVolume:.8}));
  let ctx,tap,recording=false,pcm=[];
  const played=[],ended=[];
  const connect=AudioNode.prototype.connect;
  const NativeContext=window.AudioContext;
  window.AudioContext=class extends NativeContext {
    constructor(...args){
      super(...args);
      ctx=this;
      tap=this.createScriptProcessor(1024,2,1);
      tap.onaudioprocess=event=>{
        if(!recording)return;
        const left=event.inputBuffer.getChannelData(0),right=event.inputBuffer.getChannelData(1);
        for(let i=0;i<left.length;i++)pcm.push(left[i],right[i]);
      };
      // The recorder's output is silent. Normal game connections still go to the speakers.
      connect.call(tap,this.destination);
    }
  };
  AudioNode.prototype.connect=function(target,...args){
    if(ctx && target===ctx.destination && this!==tap)connect.call(this,tap);
    return connect.call(this,target,...args);
  };
  const play=HTMLMediaElement.prototype.play;
  const music=new WeakMap();
  HTMLMediaElement.prototype.play=function(){
    // BGM normally plays directly from its HTML element. Mirror it at unity, retaining
    // its actual volume and the game's ducking envelope, so the capture includes it.
    if(this.loop && ctx && !music.has(this)){
      const source=ctx.createMediaElementSource(this);
      source.connect(ctx.destination);
      music.set(this,source);
    }
    this.addEventListener('playing',()=>{
      played.push({file:new URL(this.currentSrc||this.src,location.href).pathname.split('/').pop(),time:ctx?.currentTime??0});
    },{once:true});
    this.addEventListener('ended',()=>ended.push(new URL(this.currentSrc||this.src,location.href).pathname.split('/').pop()),{once:true});
    return play.call(this);
  };
  window.battleCapture={
    played,ended,
    begin(){pcm=[];recording=true;},
    end(){
      recording=false;
      const samples=pcm.map(v=>Math.round(Math.max(-1,Math.min(1,v))*32767));
      return {pcm:samples,rate:ctx.sampleRate,played};
    }
  };
}

function waveFile(samples,rate){
  const wav=Buffer.alloc(44+samples.length*2);
  wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);
  wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);
  wav.write('data',36);wav.writeUInt32LE(samples.length*2,40);
  for(let i=0;i<samples.length;i++)wav.writeInt16LE(samples[i],44+2*i);
  return wav;
}

export async function captureBattleMix(browser,base,output,name,{checkSelection=true,actor='ada',skill='attack',impactFile='se_chip_contact.wav'}={}){
  const spell=abilityCategory(skill)==='magic';
  const engine=newGame(7311);
  engine.state.members=[actor];
  engine.state.partyFormation=nextFormation(engine.state.members,engine.state.partyFormation);
  engine.dispatch({type:'travel',dungeon:'kagaribi'});
  // This opponent survives each recorded skill and answers with a normal attack.
  engine.startBattle('roaming_3',{win:[],lose:[],escape:[]},{battleMode:'classic',naturalPreemptive:false});
  const page=await browser.newPage({viewport:{width:1100,height:850}});
  page.setDefaultTimeout(150000);
  try{
    await page.addInitScript(installRecorder,engine.save());
    await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});
    await page.locator('[data-focus="skill:attack"]').waitFor();
    await page.locator('[data-audio-toggle]').click();
    await page.waitForFunction(()=>battleCapture.played.some(e=>e.file==='battle-v2.ogg'));
    if(checkSelection&&spell)await page.evaluate(async()=>{
      const {BattleSound}=await import('./src/application/battle-sound.js');
      const play=BattleSound.prototype.play;
      BattleSound.prototype.play=function(event){
        const sounded=play.call(this,event);
        if(sounded&&event.synth==='ally_cast_start')battleCapture.played.push({file:event.synth,time:this.context.currentTime});
        return sounded;
      };
    });
    if(skill!=='attack'){
      const group=projectGame(engine).battle.commandGroups.find(group=>group.skills.includes(skill));
      assert.ok(group,skill);
      await page.locator(`[data-focus="battle-menu:${group.id}"]`).click();
    }
    await page.locator(`[data-focus="skill:${skill}"]`).click();
    await page.evaluate(()=>battleCapture.begin());
    await page.waitForTimeout(350);
    await page.locator('[data-focus="target:enemy_0"]').click();
    await page.waitForFunction(()=>battleCapture.played.some(e=>e.file==='se_chip_enemy.wav')&&battleCapture.played.at(-1)?.file==='se_chip_contact.wav');
    await page.waitForTimeout(550);
    const {pcm,rate,played}=await page.evaluate(()=>battleCapture.end());
    const events=played.filter(e=>e.file.endsWith('.wav')||e.file==='ally_cast_start');
    if(checkSelection){
      assert.deepEqual(events.map(e=>e.file),[spell?'ally_cast_start':'se_chip_ally.wav',impactFile,'se_chip_enemy.wav','se_chip_contact.wav']);
      for(const [start,hit] of [[0,1],[2,3]])assert.ok(events[hit].time-events[start].time>.12 && events[hit].time-events[start].time<.4,JSON.stringify(events));
    }
    assert.ok(pcm.length>rate*2 && pcm.some(v=>Math.abs(v)>600),'recorded mix is empty or silent');
    await fs.mkdir(output,{recursive:true});
    await fs.writeFile(path.join(output,name+'.wav'),waveFile(pcm,rate));
    await fs.writeFile(path.join(output,name+'.json'),JSON.stringify({rate,played},null,2));
    if(checkSelection&&skill==='attack'){
      // Reload the same encounter and cut on confirmation, before any impact timer can fire.
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator('[data-focus="skill:attack"]').waitFor();
      await page.locator('[data-audio-toggle]').click();
      await page.locator('[data-focus="skill:attack"]').click();
      await page.locator('[data-focus="target:enemy_0"]').evaluate(target=>{
        target.click();
        document.querySelector('[data-focus="battle:skip"]').click();
        document.querySelector('[data-focus="skill:attack"]').click();
      });
      await page.waitForFunction(file=>battleCapture.ended.includes(file),impactFile,{timeout:10000});
      const played=await page.evaluate(()=>battleCapture.played.map(e=>e.file));
      assert.equal(played.filter(file=>file===impactFile).length,1);
      assert.ok(!played.includes('se_chip_enemy.wav'));
    }
  }finally{await page.close();}
}
