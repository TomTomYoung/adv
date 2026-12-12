// Run from any directory with Playwright available, as for browser-effects-smoke.mjs.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createServer} from 'node:http';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {needs} from '../asset-library/needs.js';
const root=path.resolve(import.meta.dirname,'..'),require=createRequire(import.meta.url);
const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright':'playwright');
const catalog=JSON.parse(await fs.readFile(path.join(root,'asset-library/catalog.json'),'utf8'));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.ogg':'audio/ogg','.wav':'audio/wav','.mp4':'video/mp4','.png':'image/png','.webp':'image/webp'};
const server=createServer(async(req,res)=>{
  try{
    const p=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
    if(!p.startsWith(root+path.sep))throw Error('path');
    res.setHeader('Content-Type',types[path.extname(p)]??'application/octet-stream');
    res.end(await fs.readFile(p));
  }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.ADV_BROWSER_EXECUTABLE,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  const page=await browser.newPage();
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/asset-library.html');
  await page.waitForSelector('#list button');
  const results=await page.evaluate(async items=>{
    const read=async p=>{const r=await fetch(p);if(!r.ok)throw Error(p+' '+r.status);return r;};
    const json=async p=>(await read(p)).json();
    const [assets,sounds,design]=await Promise.all(['data/assets.json','data/sounds.json','config/battle-presentation.json'].map(json));
    const {BattleSound}=await import('/src/application/battle-sound.js');
    const {profileDuration,timelineEvents}=await import('/src/presentation-design.js');
    const rate=44100,decoder=new OfflineAudioContext(2,1,rate),recordings=new Map(),results={};
    const db=x=>Math.round(20*Math.log10(Math.max(1e-8,x))*10)/10;
    // Two Butterworth biquads isolate the 300–4500 Hz band. Use both stereo channels.
    function section(hz,highpass) {
      const w=2*Math.PI*hz/rate,c=Math.cos(w),a=1+Math.sin(w)/Math.sqrt(2);
      const b=(1+(highpass?c:-c))/(2*a),b1=highpass?-2*b:2*b;
      const a1=-2*c/a,a2=(2-a)/a;
      let z1=0,z2=0;
      return x=>{const y=b*x+z1;z1=b1*x-a1*y+z2;z2=b*x-a2*y;return y;};
    }
    function measure(buffer,gain=1) {
      const count=buffer.numberOfChannels,chs=Array.from({length:count},(_,i)=>buffer.getChannelData(i));
      const hip=chs.map(()=>section(300,true)),lop=chs.map(()=>section(4500,false));
      const n=Math.min(buffer.length,Math.round(rate*.040)),a=new Float64Array(n),b=new Float64Array(n);
      let p=0,e=0,f=0,max=0,mid=0;
      for(let i=0;i<buffer.length;i++){
        let raw=0,band=0;
        for(let ch=0;ch<count;ch++){const sample=chs[ch][i]*gain,v=lop[ch](hip[ch](sample));p=Math.max(p,Math.abs(sample));raw+=sample*sample/count;band+=v*v/count;}
        const j=i%n;e+=raw-a[j];f+=band-b[j];a[j]=raw;b[j]=band;max=Math.max(max,e);mid=Math.max(mid,f);
      }
      return {level:db(Math.sqrt(max/n)),band:db(Math.sqrt(mid/n)),peak:db(p)};
    }
    async function decode(p){return decoder.decodeAudioData(await (await read(p)).arrayBuffer());}
    // Files are also opened by the actual HTML media element to verify playback and duration.
    async function playFile(row){
      const media=document.createElement(row.kind==='比較動画'?'video':'audio');
      media.preload='auto';media.src=row.path;media.volume=.6;
      try{await media.play();if(!(media.duration>0))throw Error('duration');}
      finally{media.pause();media.removeAttribute('src');media.load();}
    }
    for(const row of items.filter(r=>r.path)){
      const p=row.path;
      try{
        if(/\.(ogg|wav|mp4)$/i.test(p)){
          await playFile(row);const buf=await decode(p);
          const id=row.ids.find(k=>sounds[k]);if(id)recordings.set(p,buf);
          const gain=id?sounds[id].gain*.4:row.kind==='BGM'?.5:row.kind==='環境音'?.2:.6;
          const r=measure(buf,gain),raw=measure(buf),preview=measure(buf,.6);
          if(r.level < (p.startsWith('assets/audio/auditions/history/') ? -85 : -60)||!Number.isFinite(r.band))throw Error('silent');
          results[row.key]={check:'media',seconds:Math.round(buf.duration*1000)/1000,...r,previewLevel:preview.level,previewBand:preview.band,sourcePeak:raw.peak};
        }else if(/\.(png|webp|svg)$/i.test(p)){
          const img=new Image();img.src=p;await img.decode();
          if(!img.naturalWidth||!img.naturalHeight)throw Error('dimensions');
          results[row.key]={check:'image',width:img.naturalWidth,height:img.naturalHeight};
        }else if(/\.json$/.test(p)){
          const data=await json(p);if(data==null)throw Error('empty JSON');results[row.key]={check:'json'};
        }else if(/\.html$/.test(p)){
          const doc=new DOMParser().parseFromString(await (await read(p)).text(),'text/html');
          if(!doc.title||!doc.body.textContent.trim())throw Error('empty HTML');results[row.key]={check:'html'};
        }else if(/\.zip$/.test(p)){results[row.key]={check:'zip'};}
        else throw Error('unhandled file');
      }catch(error){throw Error(p+' '+error.message);}
    }
    const source={key:'actor:preview'},targets=[{key:'enemy:enemy_0'}];
    async function render(events,preset,volume){
      const seconds=Math.max(.1,...events.map(e=>e.at/1000+Math.max(
        e.sound?recordings.get(e.sound.url).duration:0,e.synth?profileDuration(preset.profiles[e.synth])/1000:0)))+.06;
      const ctx=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate);
      const synth=new BattleSound({design:preset,createContext:()=>ctx});synth.configure(true,volume);
      const groups=new Map();
      for(const e of events){
        if(e.sound){
          const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
          src.buffer=recordings.get(e.sound.url);
          gain.gain.value=volume*e.sound.gain/(1+(e.spatial?.distance??0));pan.pan.value=e.spatial?.pan??0;
          src.connect(gain).connect(pan).connect(synth.limiter);src.start(e.at/1000);
        }
        if(e.synth){
          const frame=Math.floor(e.at*rate/1000/128)*128;
          if(!groups.has(frame))groups.set(frame,[]);groups.get(frame).push(e);
        }
      }
      const play=group=>group.forEach(e=>synth.play({...e,variationSeed:42}));
      play(groups.get(0)??[]);groups.delete(0);
      const waits=[...groups].map(([frame,g])=>ctx.suspend(frame/rate).then(()=>{play(g);return ctx.resume();}));
      const output=await ctx.startRendering();await Promise.all(waits);synth.stop();
      return measure(output);
    }
    async function mix(plans){
      const samples=[];
      for(const {events,preset} of plans){
        const preview=await render(events,preset,.6);
        samples.push({...await render(events,preset,.4),previewLevel:preview.level,previewBand:preview.band,sourcePeak:(await render(events,preset,1)).peak});
      }
      const result={check:'mix',cases:samples.length};
      for(const field of ['level','band','previewLevel','previewBand'])result[field]=Math.min(...samples.map(x=>x[field]));
      for(const field of ['peak','sourcePeak'])result[field]=Math.max(...samples.map(x=>x[field]));
      return result;
    }
    for(const row of items.filter(r=>!r.path)){
      const [group,id]=row.key.split('/');
      if(group==='profiles'){
        const p=design.profiles[id];
        results[row.key]=await mix([p.voices,...p.variants??[]].map(voices=>({events:[{at:0,synth:id}],preset:{...design,profiles:{...design.profiles,[id]:{...p,voices,variants:[]}}}})));
      }else if(group==='timelines'){
        // Exercise each recorded alternative in every repeat position without multiplying independent variations.
        const tl=design.timelines[id],cases=Math.max(1,...tl.tracks.map(t=>1+(t.alternates?.length??0)));
        const plans=Array.from({length:cases},(_,index)=>{
          const tracks=tl.tracks.map(t=>t.kind==='sound'?{...t,sound:[t.sound,...t.alternates??[]][index%(1+(t.alternates?.length??0))],alternates:[]}:t);
          const preset={...design,timelines:{...design.timelines,[id]:{...tl,tracks}}};
          return {preset,events:timelineEvents(preset,id,{source,targets,sounds,soundAssets:assets.audio})};
        });
        results[row.key]=await mix(plans);
      }else results[row.key]={check:'visual'};
    }
    return results;
  },catalog.items);
  for(const item of catalog.items.filter(r=>!r.path)){
    await page.evaluate(key=>location.hash='asset='+encodeURIComponent(key),item.key);
    await page.waitForFunction(key=>document.querySelector('#source a')?.hash==='#asset='+encodeURIComponent(key),item.key);
    await page.locator('#preview button.primary').click();
    await page.waitForFunction(()=>/再生中|再生が終了/.test(document.querySelector('#play-state').textContent),{},{timeout:5000});
  }
  for(const item of catalog.items.filter(r=>r.path?.endsWith('.zip'))){
    execFileSync('python3',['-c','import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.namelist() and z.testzip() is None',path.join(root,item.path)]);
  }
  const identifiers=new Set(catalog.items.flatMap(r=>[r.key,...r.ids]));
  for(const [,name,,,related] of needs)for(const ref of related)assert(identifiers.has(ref),name+' '+ref);
  assert.deepEqual(errors,[]);assert.equal(Object.keys(results).length,catalog.items.length);
  // Historical volume comparisons keep their original mix. Evaluate them for silence and clipping too.
  const originals=new Set(['assets/audio/auditions/wall-contact/previous.ogg','assets/audio/battle.ogg','assets/audio/exploration.ogg','profiles/ally_attack_start_v1','profiles/enemy_attack_start_v1']);
  const ambiences=new Set(catalog.items.filter(item=>item.kind==='環境音').map(item=>item.key));
  for(const [key,row] of Object.entries(results)){
    if(!['mix','media'].includes(row.check))continue;
    assert(row.sourcePeak<0,key+' clips at maximum level: '+row.sourcePeak);
    // Archival snapshots retain the actual old mix, including versions corrected for near-silence.
    const minimum=key.startsWith('assets/audio/auditions/history/') ? -85 : -45;
    assert(row.level>minimum&&row.band>minimum,key+' is inaudible');
    if(key==='assets/audio/se/se_scene_step_far.wav'){
      // The distant take of the same two steps loses both level and upper frequencies.
      const near=results['assets/audio/se/se_scene_step_near.wav'];
      const attenuation=near.level-row.level;
      assert(attenuation>=6 && near.band-row.band>=attenuation+3,'Near and far footsteps lack distance contrast');
    }else if(!originals.has(key)&&!key.startsWith('assets/audio/auditions/history/')){
      // Inspect the source clarity of quiet field loops at the library's audition level.
      const band=ambiences.has(key)?row.previewBand:row.band;
      assert(band>=-34,key+' has a weak 300–4500 Hz band: '+band);
    }
  }
  const measured=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());
  const report={version:1,measured,needs:needs.length,items:results};
  const file=process.argv[2]??path.join(root,'asset-library/inspection.json');
  await fs.writeFile(file,'{"version":1,"measured":'+JSON.stringify(measured)+',"needs":'+report.needs+',"items":{\n'+Object.entries(results).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}}\n');
  console.log('Checked '+Object.keys(results).length+' catalog entries and '+needs.length+' requirements.');
}finally{await browser?.close();server.close();}
