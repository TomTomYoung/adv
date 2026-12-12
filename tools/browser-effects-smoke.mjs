// Real Chromium rendering/clock check; audio adapter is instrumented, not listened to.
import assert from 'node:assert/strict';
import {captureBattleMix} from './browser-battle-mix.mjs';
import {checkSceneSounds} from './browser-scene-sounds.mjs';
import {checkRegionalAmbience} from './browser-regional-ambience.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const root=path.resolve(import.meta.dirname,'..'),output=process.env.ADV_BROWSER_OUTPUT??'/tmp/adv-effects-browser';
await fs.mkdir(output,{recursive:true});
const types={'.html':'text/html','.ogg':'audio/ogg','.wav':'audio/wav','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{try{
  const url=decodeURI(req.url.split('?')[0]);
  if(url==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="src/view/style.css"><link rel="stylesheet" href="src/view/scene-style.css"><div id="app" data-view="scene"></div></html>');return;}
  const file=path.resolve(root,'.'+url);if(!file.startsWith(root+path.sep)){res.statusCode=403;res.end();return;}
  res.setHeader('Content-Type',types[path.extname(file)]??'application/octet-stream');res.end(await fs.readFile(file));
}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const errors=[],checks=[];
try{
  browser=await chromium.launch({executablePath:process.env.ADV_BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-gpu']});
  const page=await browser.newPage({viewport:{width:1280,height:856}});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(`${r.status()} ${r.url()}`);});
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.evaluate(async()=>{
    const {nextFormation}=await import('./src/core/battle-formation.js');
    const {loadContent}=await import('./src/core/loader.js'),{GameEngine}=await import('./src/core/engine.js'),{projectGame}=await import('./src/application/projection.js');
    const {SceneView}=await import('./src/view/scene-view.js'),{GameView}=await import('./src/view/view.js'),{GameAudio}=await import('./src/application/audio.js');
    const {handleGameKey}=await import('./src/view/keyboard.js');
    document.addEventListener('keydown',event=>handleGameKey(event,{view,model:view.model,dispatch}));
    const {applyTheme,THEME_DEFAULT}=await import('./src/view/theme.js');applyTheme(THEME_DEFAULT);const data=await loadContent();data.game.battle.gridEnabled=true;data.game.battle.frontlineEnabled=true;
    window.setup=async({actor='ada',mode='full',layout='scene',kill=false,battleMode='classic'}={})=>{
      window.view?.destroy();window.sound?.stopEffects();const g=new GameEngine(data,42);while(g.state.waiting?.type==='text')g.dispatch({type:'advance'});
      g.state.members=[actor];g.state.partyFormation=nextFormation(g.state.members,g.state.partyFormation);g.dispatch({type:'travel',dungeon:'kagaribi'});g.startBattle(kill?'wild_waterwheel_beaver':'wild_pair_1',{win:[],lose:[],escape:[]},{battleMode,naturalPreemptive:false});
      if(kill)g.state.battle.enemies[0].hp=1;
      const marks=[],voices=[],root=document.querySelector('#app');root.dataset.view=layout;
      const sound=new GameAudio({battleSound:null,createAudio:url=>({paused:true,volume:0,pause(){this.paused=true;},addEventListener(){},play(){this.paused=false;voices.push({url,at:performance.now()});return Promise.resolve();}})});sound.configure(true,1,1);
      const ui={status(){},menu(){},help(){},soundEnabled:()=>true,effectsMode:()=>mode,cancelFeedback:options=>sound.cancelFeedback(options)};
      const render=()=>{const m=projectGame(g);m.feedback.startedAt=performance.now();view.render(m);sound.sync(m);return m;};
      const dispatch=intent=>{const ok=g.dispatch(intent);window.last=render();return ok;};
      const view=new (layout==='scene'?SceneView:GameView)(root,dispatch,ui),damage=view.effects.damage.bind(view.effects);
      view.effects.damage=(target,m,source)=>{if(target.damage>0)marks.push({key:target.key,damage:target.damage,at:performance.now()});damage(target,m,source);};
      Object.assign(window,{g,view,sound,render,dispatch,marks,voices});render();
      await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      marks.length=0;voices.length=0;
    };
    window.afterPhase=(phase,offset=45)=>{
      const event=last.feedback.events.find(e=>e.phase===phase);
      return new Promise(resolve=>setTimeout(resolve,Math.max(0,last.feedback.startedAt+event.at+offset-performance.now())));
    };
    window.freeze=()=>{clearTimeout(view.playback.active?.timer);for(const a of document.getAnimations())a.pause();for(const timer of view.effects.timers)clearTimeout(timer);view.effects.timers.clear();};
  });
  for(const [skill,actor,pattern] of [['attack','ada','slash'],['power','ada','blunt'],['pierce','luka','pierce']]){
    await page.evaluate(options=>setup(options),{actor});
    const state=await page.evaluate(async skill=>{dispatch({type:'battle',action:'skill',skill,target:'enemy_0'});const state=g.save();await afterPhase('impact');freeze();return state;},skill);
    assert.equal(await page.locator('.fx-strike-'+pattern).count(),1);assert.ok(await page.locator('.fx-damage').count());
    assert.ok(await page.evaluate(()=>Number(getComputedStyle(document.querySelector('.fx-strike')).zIndex)>Number(getComputedStyle(document.querySelector('.fx-ghost')).zIndex)),'hit mark must paint above the moving enemy');
    const delta=await page.evaluate(()=>{const url=last.feedback.events.find(e=>e.phase==='impact').sound.url;const hit=voices.find(v=>v.url===url);return Math.abs(hit.at-marks[0].at);});assert.ok(delta<50,`impact/sound scheduling delta ${delta}ms`);
    const opening=await page.evaluate(()=>voices[0].url);
    assert.ok(opening.endsWith('/se_chip_ally.wav'));
    assert.equal(await page.evaluate(()=>g.save()),state);await page.screenshot({path:path.join(output,skill+'.png')});
    if(skill==='power'){
      const held=await page.evaluate(()=>{const a=document.getAnimations().find(a=>a.effect.getKeyframes().some(f=>f.transform?.includes('scale(1.12, 0.86)')));if(!a)return null;a.currentTime=50;const first=getComputedStyle(a.effect.target).transform;a.currentTime=85;return [first,getComputedStyle(a.effect.target).transform];});
      assert.ok(held);assert.equal(held[0],held[1]);
    }
  }
  for(const battleMode of ['classic','grid','frontline']){
    for(const layout of ['scene','classic']){
      await page.evaluate(options=>setup(options),{battleMode,layout});
      if(battleMode==='frontline')await page.waitForFunction(()=>document.querySelector('.frontline-stage')?.dataset.ready==='true');
      const observed=await page.evaluate(async()=>{
        const key='enemy:enemy_0',read=()=>[...document.querySelectorAll('[data-battle-vitals]')].find(n=>n.dataset.battleVitals===key&&n.dataset.vitalsKind==='text').textContent;
        const before=read(),hp=g.state.battle.enemies[0].hp;
        dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});
        const saved=g.save(),early=read(),active=Boolean(view.playback.active);
        await afterPhase('impact');
        const hit=last.feedback.events.find(e=>e.phase==='impact');
        const impacted=read();view.playback.finish();
        return {before,early,active,impacted,after:hit.targets[0].hpAfter,hp,unchanged:saved===g.save(),restored:!view.playback.active&&!document.querySelector('#app>[inert]')};
      });
      assert.equal(observed.early,observed.before);assert.ok(observed.active);assert.ok(observed.impacted.includes(String(observed.after)));assert.ok(observed.after<observed.hp);assert.ok(observed.unchanged&&observed.restored);
    }
  }
  checks.push('impact-aligned HP and skip without duplicate actions in all three battle modes and both views');
  for(const layout of ['scene','classic']){
    for(const input of ['mouse','keyboard']){
      await page.evaluate(options=>setup(options),{layout});
      const attack=page.locator('[data-focus="skill:attack"]');
      await attack.scrollIntoViewIfNeeded();
      const box=await attack.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
      if(input==='mouse'){
        await page.mouse.click(x,y);
        await page.mouse.click(x,y);
      }else{
        assert.equal(await page.locator(':focus').getAttribute('data-focus'),'skill:attack');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Enter');
      }
      assert.ok(await page.evaluate(()=>Boolean(view.playback.active)),'attack confirmation starts playback');
      const saved=await page.evaluate(()=>g.save());
      if(input==='mouse'){
        await page.mouse.click(x,y,{button:'right'});
        assert.ok(await page.evaluate(()=>Boolean(view.playback.active)));
        await page.mouse.click(x,y);
      }else await page.keyboard.press('Enter');
      assert.ok(await page.evaluate(()=>!view.playback.active&&view.model===last),'next input immediately settles playback');
      assert.equal(await page.evaluate(()=>g.save()),saved);
      assert.equal(await page.locator(':focus').getAttribute('data-focus'),'skill:attack');
      const nextTarget=await page.evaluate(()=>g.state.battle.enemies.find(enemy=>enemy.hp>0)?.instance);
      assert.ok(nextTarget,'the next attack must have a living enemy to select');
      if(input==='mouse')await page.mouse.click(x,y);
      else await page.keyboard.press('Enter');
      assert.equal(await page.locator(':focus').getAttribute('data-focus'),`target:${nextTarget}`);
      assert.equal(await page.evaluate(()=>g.save()),saved);
      assert.equal(await page.evaluate(()=>voices.filter(v=>v.url.endsWith('/se_chip_contact.wav')).length),1);
    }
  }
  checks.push('repeat left click at the attack position or press Enter to skip immediately in both layouts');
  checks.push('real engine attacks: three distinct physical patterns; sound adapter and damage/impact within 50ms; 50ms heavy hold; animation never changes saved game');
  for(const width of [1280,390]){
    await page.setViewportSize({width,height:856});await page.evaluate(()=>setup());
    await page.evaluate(async()=>{
      // Supply a direct attack so the incoming damage anchor is exercised on the first turn.
      for(const enemy of g.state.battle.enemies){
        delete enemy.habits;
        enemy.ai=[{priority:1,skill:'attack',target:'weakest'}];
      }
      dispatch({type:'battle',action:'skill',skill:'guard',target:'ada'});
      const event=last.feedback.events.find(e=>e.phase==='impact'&&e.source?.key.startsWith('enemy:')&&e.targets.some(t=>t.key==='actor:ada'&&t.damage>0));
      if(!event)throw new Error('The incoming attack must damage Ada');
      await new Promise(r=>setTimeout(r,Math.max(0,last.feedback.startedAt+event.at+30-performance.now())));
      freeze();
    });
    assert.ok(await page.locator('.fx-damage').count());
    const anchored=await page.evaluate(()=>{const a=view.effects.anchor({key:'actor:ada'}),n=document.querySelector('.fx-damage').getBoundingClientRect();return {width:a.rect.width,top:a.rect.top,numberTop:n.top,fallback:Boolean(a.element?.dataset.fxFallback)};});
    assert.ok(anchored.width>0);assert.ok(Math.abs(anchored.numberTop-anchored.top)<100);assert.equal(anchored.fallback,width===390);
    await page.screenshot({path:path.join(output,`enemy-hit-${width}.png`)});
    await page.evaluate(()=>render());assert.equal(await page.locator('.fx-overlay').count(),0);
  }
  checks.push('enemy anticipation and incoming damage in desktop and mobile layouts; hidden phone portraits fall back to visible cards; redraw removes overlays');
  await page.setViewportSize({width:1280,height:856});
  await page.evaluate(()=>setup({actor:'nio'}));
  await page.evaluate(async()=>{
    const bow=Object.values(g.data.items).find(i=>i.equipmentType==='bow');g.state.actors.nio.equipment.weapon=bow.id;
    dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});await afterPhase('flight',60);freeze();
  });
  assert.equal(await page.locator('.fx-projectile:not(.fx-trail)').count(),1);assert.equal(await page.locator('.fx-trail').count(),3);await page.screenshot({path:path.join(output,'bow-flight.png')});
  await page.evaluate(()=>setup({battleMode:'frontline'}));await page.waitForFunction(()=>document.querySelector('.frontline-stage')?.dataset.ready==='true');
  await page.evaluate(async()=>{dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});await afterPhase('impact');freeze();});
  assert.ok(await page.locator('.fx-ghost canvas').count());await page.screenshot({path:path.join(output,'frontline-hit.png')});
  await page.setViewportSize({width:1280,height:856});
  for(const mode of ['reduced','off']){
    await page.evaluate(mode=>setup({mode}),mode);
    await page.evaluate(async()=>{dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});await afterPhase('impact');freeze();});
    assert.equal(await page.locator('.fx-strike,.fx-ghost').count(),0);assert.equal(await page.locator('.fx-damage').count(),mode==='off'?0:1);
  }
  await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>setup());
  await page.evaluate(async()=>{dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});await afterPhase('impact');freeze();});
  assert.equal(await page.locator('.fx-strike,.fx-ghost').count(),0);await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>setup({layout:'classic'}));
  await page.evaluate(async()=>{dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});await afterPhase('impact');freeze();});
  assert.equal(await page.locator('.fx-strike-slash').count(),1);await page.screenshot({path:path.join(output,'classic-hit.png')});
  await page.evaluate(()=>setup({kill:true}));
  await page.evaluate(async()=>{dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});await afterPhase('impact');freeze();});
  assert.equal(await page.evaluate(()=>g.state.battle),null);assert.ok(await page.evaluate(()=>view.model.battle));assert.equal(await page.locator('.fx-strike-slash').count(),1);assert.equal(await page.locator('.fx-damage').count(),1);
  await page.evaluate(()=>setup());
  await page.evaluate(async()=>{dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});render();await new Promise(r=>setTimeout(r,950));});
  assert.equal(await page.locator('.fx-overlay').count(),0);
  checks.push('reduced/off/OS reduced motion, classic layout, final blow after enemy removal, and cancellation before impact');
  await page.evaluate(()=>setup());
  await page.evaluate(async()=>{const {applyStatus}=await import('./src/core/status-effects.js');applyStatus(g.data,g.state,g.state.actors.ada,'guaranteed_critical',{turns:2});dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});await afterPhase('impact');freeze();});
  assert.ok(await page.locator('.fx-accent-critical.fx-impact-particle').count());assert.ok(await page.locator('.fx-critical').count());await page.screenshot({path:path.join(output,'critical-enhanced.png')});
  assert.ok(await page.evaluate(()=>Number(getComputedStyle(document.querySelector('.fx-impact-ring')).zIndex)>Number(getComputedStyle(document.querySelector('.fx-ghost')).zIndex)),'critical light must appear above the recoil sprite');
  await page.evaluate(()=>setup({actor:'toma'}));
  await page.evaluate(async()=>{g.state.actors.toma.hp=Math.max(1,g.state.actors.toma.hp-8);render();dispatch({type:'battle',action:'skill',skill:'group_heal'});await afterPhase('impact');freeze();});
  assert.ok(await page.locator('.fx-accent-heal.fx-impact-particle').count());await page.screenshot({path:path.join(output,'heal-enhanced.png')});
  await page.evaluate(()=>setup({kill:true}));
  await page.evaluate(async()=>{dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});await afterPhase('defeat');freeze();});
  assert.ok(await page.locator('.fx-accent-defeat.fx-impact-particle').count());await page.screenshot({path:path.join(output,'defeat-enhanced.png')});
  await page.evaluate(()=>view.playback.finish());assert.equal(await page.locator('.fx-impact-ring,.fx-impact-particle').count(),0);
  for(const mode of ['reduced','off']){
    await page.evaluate(mode=>setup({mode}),mode);await page.evaluate(async()=>{const {applyStatus}=await import('./src/core/status-effects.js');applyStatus(g.data,g.state,g.state.actors.ada,'guaranteed_critical',{turns:2});dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'});await afterPhase('impact');freeze();});
    assert.equal(await page.locator('.fx-impact-ring,.fx-impact-particle').count(),0);
  }
  checks.push('critical sparks and shock ring, healing motes, defeat debris; skip cleans every overlay; reduced/off suppress moving accents');
  const sounds=await page.evaluate(async()=>{
    const {BattleSound}=await import('./src/application/battle-sound.js'),{loadContent}=await import('./src/core/loader.js'),data=await loadContent(),results=[];
    const cues=data.presentation.cues;
    for(const [kind,effects,extra,se] of [
      ['slash',['strike_slash'],{},cues.attack.sound],['pierce',['strike_pierce'],{},cues.pierce.sound],['heavy',['strike_blunt'],{},cues.power.sound],['critical',['strike_slash'],{critical:true},cues.attack.sound],
      ['guard',[],{guarded:true},cues.guard.sound],['heal',[],{damage:0,healing:8},cues.skill_heal.sound],['fire',['fire_burst'],{},cues.skill_fire.sound],['ice',['ice_shards'],{},cues.skill_ice.sound],['lightning',['lightning_arc'],{},cues.skill_bolt.sound],['defeat',[],{},'se_enemy_fall']
    ]){
      const c=new OfflineAudioContext(1,44100*2,44100),synth=new BattleSound({createContext:()=>c});synth.configure(true,1);
      const buffer=await c.decodeAudioData(await (await fetch(data.assets.audio[se])).arrayBuffer()),sample=c.createBufferSource(),gain=c.createGain();sample.buffer=buffer;gain.gain.value=data.sounds[se].gain*(kind==='defeat'?.55:1);sample.connect(gain);gain.connect(synth.limiter);sample.start();
      // Check the recording before another layer can mask a thin hit.
      let lowMidShare=null;
      if(!['guard','heal','defeat'].includes(kind)){
        const audio=buffer.getChannelData(0),pole=hz=>1-Math.exp(-2*Math.PI*hz/buffer.sampleRate);
        const lo=pole(80),hi=pole(550);
        let slow=0,fast=0,body=0,total=0;
        for(const x of audio.subarray(0,Math.round(.18*buffer.sampleRate))){
          slow+=lo*(x-slow);fast+=hi*(x-fast);
          body+=(fast-slow)**2;total+=x*x;
        }
        lowMidShare=body/total;
      }
      synth.play({phase:kind==='defeat'?'defeat':'impact',effects,targets:[{key:'enemy:enemy_0',damage:12,...extra}]});
      const rendered=await c.startRendering(),a=rendered.getChannelData(0);let sum=0,peak=0,signature=0;
      for(let i=0;i<a.length;i++){sum+=a[i]*a[i];peak=Math.max(peak,Math.abs(a[i]));signature+=a[i]*((i%97)-48);}
      results.push({kind,rms:Math.sqrt(sum/a.length),peak,signature,lowMidShare});synth.stop();
    }
    return results;
  });
  for(const result of sounds){assert.ok(result.rms>.0001,result.kind+' is silent');assert.ok(result.peak<.98,result.kind+' clips: '+result.peak);}
  for(const mix of sounds.filter(s=>s.lowMidShare!==null))assert.ok(mix.lowMidShare>.18,mix.kind+' lost its low-mid impact: '+mix.lowMidShare);
  assert.equal(new Set(sounds.map(s=>s.signature.toFixed(5))).size,sounds.length);
  checks.push('real OfflineAudioContext mixes 10 recorded+synthesized SE variants: all non-silent, distinct and below clipping; speaker listening is not claimed');
  await page.goto(`http://127.0.0.1:${server.address().port}/battle-presentation-editor.html`);
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('プリセットを選び'));
  assert.equal(await page.locator('#preset option').count(),Object.keys(JSON.parse(await fs.readFile(path.join(root,'config/battle-presentation.json'),'utf8')).profiles).length);
  assert.equal(await page.locator('#preset option[value$="_attack_start"]').count(),2);
  await page.selectOption('#preset','charge');await page.click('#play');
  await page.waitForFunction(()=>document.querySelector('#wave-status').textContent.includes('ピーク'));
  assert.equal(await page.locator('#status').getAttribute('data-error'),'false');await page.click('#stop');
  await page.selectOption('#preset','heavy');
  const originalHeavyGain=JSON.parse(await page.inputValue('#item-json')).voices[0].gain;
  await page.click('#capture-a');
  await page.getByLabel('音源1の音量',{exact:true}).fill('0.09');await page.getByLabel('音源1の音量',{exact:true}).dispatchEvent('change');
  assert.equal(JSON.parse(await page.inputValue('#item-json')).voices[0].gain,.09);
  await page.click('#play-a');assert.equal(JSON.parse(await page.inputValue('#item-json')).voices[0].gain,.09);await page.click('#restore-a');
  assert.equal(JSON.parse(await page.inputValue('#item-json')).voices[0].gain,originalHeavyGain);
  await page.locator('summary').click();const original=await page.inputValue('#document-json');
  // Paste the complete JSON like a user; simulated typing of thousands of newlines stalls Chromium.
  await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(page.url()).origin});
  for(const [text,invalid] of [[JSON.stringify({...JSON.parse(original),version:9}),true],[original,false]]){
    await page.evaluate(value=>navigator.clipboard.writeText(value),text);
    await page.locator('#document-json').focus();
    await page.keyboard.press('Control+a');await page.keyboard.press('Control+v');
    await page.waitForFunction(value=>document.querySelector('#document-json').value===value,text);
    await page.click('#apply-document');
    assert.equal(await page.locator('#status').getAttribute('data-error'),String(invalid));
  }
  const downloadPromise=page.waitForEvent('download');await page.click('#export');const download=await downloadPromise;const exportPath=path.join(output,'battle-presentation-export.json');await download.saveAs(exportPath);
  const exported=JSON.parse(await fs.readFile(exportPath,'utf8'));assert.equal(exported.version,1);assert.equal(exported.profiles.heavy.voices[0].gain,originalHeavyGain);
  exported.profiles.heavy.name='読込検証';await page.setInputFiles('#import',{name:'design.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))});await page.waitForFunction(()=>document.querySelector('#preset option[value=heavy]').textContent==='読込検証');
  await page.selectOption('#category','timelines');await page.selectOption('#preset','arc_demo');await page.click('#play');await page.waitForFunction(()=>document.querySelectorAll('.fx-trail').length===5);
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({fullPage:true,path:path.join(output,'presentation-editor-desktop.png')});await page.click('#stop');assert.equal(await page.locator('.fx-overlay').count(),0);
  await page.selectOption('#preset','beam_demo');await page.click('#play');await page.waitForFunction(()=>document.querySelector('.fx-beam'));await page.click('#stop');await page.waitForTimeout(300);assert.equal(await page.locator('.fx-overlay').count(),0);
  await page.selectOption('#motion','reduced');await page.click('#play');assert.equal(await page.locator('.fx-impact-particle,.fx-trail,.fx-beam').count(),0);await page.click('#stop');
  await page.selectOption('#motion','full');await page.setViewportSize({width:390,height:856});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.ok(await page.locator('#play').isVisible());assert.ok(await page.locator('#capture-a').isVisible());await page.evaluate(()=>scrollTo(0,0));await page.screenshot({fullPage:true,path:path.join(output,'presentation-editor-mobile.png')});
  const designAudio=await page.evaluate(async()=>{
    const {defaultPresentation}=await import('./src/presentation-presets.js'),{BattleSound}=await import('./src/application/battle-sound.js'),results=[];
    const rate=44100,windowFrames=Math.round(.040*rate);
    async function render(id,design,volume){
      const context=new OfflineAudioContext(2,2*rate,rate);
      const synth=new BattleSound({design,createContext:()=>context});
      synth.configure(true,volume);
      synth.play({synth:id,variationSeed:42,spatial:{pan:id==='charge'?-1:0}});
      const buffer=await context.startRendering(),left=buffer.getChannelData(0),rightChannel=buffer.getChannelData(1);
      let peak=0,windowEnergy=0,maxEnergy=0,right=0,tail=0;
      const history=new Float64Array(windowFrames);
      for(let i=0;i<buffer.length;i++){
        const l=left[i],r=rightChannel[i],power=(l*l+r*r)/2,slot=i%windowFrames;
        windowEnergy+=power-history[slot];history[slot]=power;
        maxEnergy=Math.max(maxEnergy,windowEnergy);peak=Math.max(peak,Math.abs(l),Math.abs(r));
        right+=r*r;if(i>.66*rate)tail+=power;
      }
      synth.stop();return {peak,right,tail,activeDb:10*Math.log10(maxEnergy/windowFrames)};
    }
    for(const [id,profile] of Object.entries(defaultPresentation.profiles)){
      for(const [variant,voices] of [profile.voices,...profile.variants??[]].entries()){
        const design={...defaultPresentation,profiles:{...defaultPresentation.profiles,[id]:{...profile,voices,variants:[]}}};
        const full=await render(id,design,1);
        const normal=await render(id,design,.5*.8);
        results.push({id,variant,peak:full.peak,right:full.right,tail:full.tail,activeDb:normal.activeDb});
      }
    }
    return results;
  });
  for(const r of designAudio){
    const floor=r.id.endsWith('_v1')?-35:r.id.startsWith('material_')?-31:-27;
    assert.ok(r.activeDb>=floor,r.id+' variant '+r.variant+' at default volume: '+r.activeDb+' dBFS over 40 ms');
    assert.ok(r.peak<.98,r.id+' clips at full volume: '+r.peak);
  }
  assert.ok(designAudio.find(r=>r.id==='charge').right<1e-10);assert.ok(designAudio.find(r=>r.id==='charge').tail>0);
  checks.push('presentation editor: JSON validation/import/export, A/B snapshots, waveform, arc/trail/beam previews, stop/reduced motion, desktop/mobile layout; all synthesized profiles rendered with echo tail and stereo checks');
  await page.goto(`http://127.0.0.1:${server.address().port}/sound-library.html`);
  await page.waitForFunction(()=>!document.querySelector('#attack').disabled);
  assert.equal(await page.locator('#source').getAttribute('href'),'assets/audio/se/se_chip_ally.wav');
  await page.selectOption('#kind','synth');
  await page.locator('.row').filter({hasText:'味方の攻撃開始'}).first().click();
  await page.click('#source');await page.waitForFunction(()=>document.querySelector('#preset')?.value==='ally_attack_start');
  await page.goBack();await page.waitForFunction(()=>!document.querySelector('#attack').disabled);
  await page.evaluate(async()=>{
    const {BattleSound}=await import('./src/application/battle-sound.js'),{GameAudio}=await import('./src/application/audio.js');
    window.audition=[];
    for(const [adapter,method] of [[BattleSound,'play'],[GameAudio,'playEffect']]){
      const original=adapter.prototype[method];
      adapter.prototype[method]=function(first,...rest){window.audition.push(typeof first==='string'?first:first.synth);return original.call(this,first,...rest);};
    }
  });
  for(const version of ['current','v3','v2','v1'])for(const side of ['ally','enemy'])for(const result of ['hit','miss']){
    await page.selectOption('#windup-version',version);
    await page.evaluate(()=>{window.audition.length=0;});
    await page.selectOption('#side',side);await page.selectOption('#result',result);await page.click('#attack');
    assert.match(await page.locator('#status').textContent(),new RegExp(side==='ally'?'味方':'敵'));
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('終了'));
    const heard=await page.evaluate(()=>window.audition);
    const start=version==='current'?'/se_chip_'+side+'.wav':version==='v3'?(side==='ally'?'/A03.wav':'/E07.wav'):side+'_attack_start'+(version==='v1'?'_v1':'');
    assert.ok(heard[0].endsWith(start),heard.join(', '));
    if(result==='miss')assert.equal(heard.length,1);
    else assert.ok(heard.some(id=>id.endsWith(version==='current'?'se_chip_contact.wav':version==='v3'?'01_atsuba.wav':'se_slash.ogg')));
    await page.click('#stop');
  }
  await page.locator('a[href*="search=se_skill_"]').click();
  const skillSoundCount=Object.keys(JSON.parse(await fs.readFile(path.join(root,'data/sounds.json'),'utf8'))).filter(id=>id.startsWith('se_skill_')).length;
  await page.waitForFunction(n=>document.querySelector('#count').textContent===n+'件',skillSoundCount);
  for(const row of await page.locator('.row').all()){
    await row.click();await page.click('#preview');
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('終了'));
  }
  await page.fill('#search','祓いの光');
  assert.equal(await page.locator('#identifier').textContent(),'se_skill_light');
  checks.push('all '+skillSoundCount+' skill and weapon WAVs play to completion and can be found by skill name');
  const sampleUrl=`http://127.0.0.1:${server.address().port}/sound-library.html?kind=sample&result=miss#catalog`;
  await page.goto(sampleUrl);await page.waitForFunction(()=>!document.querySelector('#attack').disabled);
  assert.equal(await page.locator('.row').count(),10);assert.equal(await page.inputValue('#result'),'miss');
  for(let i=0;i<10;i++){
    await page.locator('.row').nth(i).click();
    await page.click('#preview');
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('終了'));
  }
  await page.goto(sampleUrl.split('?')[0]);await page.waitForFunction(()=>!document.querySelector('#attack').disabled);
  await page.selectOption('#kind','bgm');assert.equal(await page.locator('.row').count(),7);
  await page.click('#preview');await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('exploration-v2.ogg')));await page.click('#stop');
  await page.fill('#search','explore_');
  assert.equal(await page.locator('.row').count(),3);
  for(const [i,id] of ['explore_border','explore_royal','explore_salome'].entries()){
    await page.locator('.row').nth(i).click();
    assert.equal(await page.locator('#identifier').textContent(),id);
    await page.click('#preview');
    await page.waitForFunction(id=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('/'+id+'.ogg')),id);
    await page.click('#stop');
  }
  await page.selectOption('#kind','se');await page.fill('#search','se_slash');assert.equal(await page.locator('.row').count(),1);
  await page.click('#preview');await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('終了'));
  await page.fill('#name','試聴用斬撃');await page.locator('#gain').evaluate(el=>{el.value='0.23';el.dispatchEvent(new Event('input'));});await page.getByRole('button',{name:'変更を保存'}).click();
  await page.reload();await page.fill('#search','試聴用斬撃');await page.waitForFunction(()=>document.querySelector('#identifier').textContent==='se_slash');
  assert.equal(await page.inputValue('#gain'),'0.23');
  const fileEvent=page.waitForEvent('download');await page.click('#export');const file=await fileEvent;
  const saved=JSON.parse(await fs.readFile(await file.path(),'utf8'));assert.equal(saved.sounds.se_slash.gain,.23);assert.ok(saved.sounds.se_slash.notes.length);
  await page.click('#reset');assert.equal(await page.locator('.row').count(),0);await page.fill('#search','');
  await page.fill('#search','存在しない音源');assert.equal(await page.locator('#detail').isVisible(),false);
  await page.fill('#search','');await page.selectOption('#kind','synth');await page.locator('.row').filter({hasText:'味方の攻撃開始'}).click();await page.click('#preview');
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('終了'));
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:856});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.screenshot({fullPage:true,path:path.join(output,`sound-library-${width}.png`)});
  }
  checks.push('sound library: sixteen chip/selected/v2/v1 attack previews, heavier windup spectral energy, ten archived WAVs, synth editor link, recorded/BGM playback controls, search, saved draft, export, reset, 390/1440 layout');
  const windupBass=await page.evaluate(async()=>{
    const {BattleSound}=await import('./src/application/battle-sound.js');
    const ratios={};
    for(const side of ['ally','enemy'])for(const suffix of ['','_v1']){
      const id=side+'_attack_start'+suffix,rate=44100;
      const context=new OfflineAudioContext(1,Math.round(rate*.25),rate);
      const synth=new BattleSound({createContext:()=>context});synth.configure(true,1);synth.play({synth:id});
      const samples=(await context.startRendering()).getChannelData(0);
      // Two cascaded 220 Hz low-pass stages. Divide by broadband energy to compare timbre at equal level.
      const weight=1-Math.exp(-2*Math.PI*220/rate);
      let first=0,second=0,low=0,full=0;
      for(const sample of samples){first+=weight*(sample-first);second+=weight*(first-second);low+=second*second;full+=sample*sample;}
      ratios[id]=low/full;synth.stop();
    }
    return ratios;
  });
  for(const side of ['ally','enemy']){
    const id=side+'_attack_start';
    assert.ok(windupBass[id]>windupBass[id+'_v1']+.07,JSON.stringify(windupBass));
  }
  await fs.writeFile(path.join(output,'windup-bass.json'),JSON.stringify(windupBass,null,2));
  await page.locator('a[href="assets/audio/auditions/windup-20/index.html"]').click();
  const windups=page.locator('.clips button');
  assert.equal(await windups.count(),20);
  for(const button of await windups.all()){
    const file=await button.getAttribute('data-file');
    await button.click();
    await page.waitForFunction(src=>{
      const player=document.querySelector('#player');
      return player.getAttribute('src')===src && player.ended;
    },file);
    assert.equal(await button.getAttribute('aria-pressed'),'false');
  }
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:856});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await page.evaluate(()=>{
    document.querySelector('[data-file="A10.wav"]').click();
    document.querySelector('[data-file="E10.wav"]').click();
  });
  assert.equal(await page.locator('#player').getAttribute('src'),'E10.wav');
  await page.click('#stop');
  assert.ok(await page.locator('#player').evaluate(player=>player.paused));
  assert.equal(await page.locator('.clip[aria-pressed="true"]').count(),0);
  checks.push('windup auditions: all twenty WAVs play to completion, fast side switch, stop, mobile and desktop layouts');
  await fs.writeFile(path.join(output,'design-audio.json'),JSON.stringify(designAudio,null,2)+'\n');
  await checkSceneSounds(browser,`http://127.0.0.1:${server.address().port}/`);
  checks.push('story sounds: one door crossing in the game, a silent reload, and seven recorded previews through media end');
  await checkRegionalAmbience(browser,`http://127.0.0.1:${server.address().port}/`);
  checks.push('seven field ambiences play alongside their local scores, stop on mute, leave the inn quiet, and loop in the sound library');
  const audioOutput=path.join(output,'battle-mix');
  await captureBattleMix(browser,`http://127.0.0.1:${server.address().port}/`,audioOutput,'game');
  checks.push('real index.html: both attack calls, both contact WAVs and battle BGM captured from the output in one turn');
  for(const [actor,skill,impactFile] of [['ada','power','se_skill_smash.wav'],['mica','ice','se_skill_ice.wav']]){
    await captureBattleMix(browser,`http://127.0.0.1:${server.address().port}/`,audioOutput,skill,{actor,skill,impactFile});
  }
  checks.push('real index.html skill menu: heavy strike and ice spell captured with battle BGM, physical windup or spell chant, skill impact and counterattack');
  if(process.env.ADV_COMPARE_PUBLISHED_AUDIO==='true'){
    try{
      await captureBattleMix(browser,'https://tomtomyoung.github.io/adv/',audioOutput,'published',{checkSelection:false});
    }catch(error){console.warn('Published audio comparison unavailable:',error.message);}
  }
  assert.deepEqual(errors,[]);await fs.writeFile(path.join(output,'results.json'),JSON.stringify({checks,sounds,errors},null,2)+'\n');console.log(JSON.stringify({passed:true,checks,errors},null,2));
}finally{await browser?.close();server.close();}
