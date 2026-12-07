import {EffectsRenderer} from '../src/view/effects.js';
import {GameAudio} from '../src/application/audio.js';
import {defaultPresentation as design} from '../src/presentation-presets.js';
import {feedbackDuration,timelineEvents} from '../src/presentation-design.js';

let pending;
async function create(){
  const [assets,sounds,effects]=await Promise.all(['assets','sounds','effects'].map(async id=>{
    const r=await fetch('data/'+id+'.json');if(!r.ok)throw Error(id);return r.json();
  }));
  const audio=new GameAudio();
  let renderer,timer,revision=0;
  function stop(){clearTimeout(timer);renderer?.destroy();renderer=null;audio.stopEffects();}
  function play(row,host,volume,onEnd){
    stop();
    const [group,id]=row.key.split('/');
    const source={key:'actor:preview'},targets=[{key:'enemy:enemy_0'}];
    const params={source,targets,sounds,soundAssets:assets.audio};
    const event={at:0,phase:'presentation',effects:[],source,targets,decorated:true};
    const events=group==='timelines'?timelineEvents(design,id,params):[{
      ...event,...({profiles:{synth:id},effects:{effects:[id]},particles:{particles:id},paths:{path:id}}[group])
    }];
    const feedback={session:'catalog',revision:++revision,startedAt:performance.now(),decorated:true,events};
    const model={effects,effectAssets:assets.images,sounds,soundAssets:assets.audio,feedback,music:null};
    if(group!=='profiles'){renderer=new EffectsRenderer(host);renderer.present(model,'full');}
    if(events.some(e=>e.sound||e.synth)){
      audio.configure(true,volume,1);
      if(volume&&events.some(e=>e.synth)&&!audio.battleSound.context)throw Error('合成音源');
      audio.sync(model);
    }
    timer=setTimeout(onEnd,feedbackDuration(feedback,design,effects)+80);
  }
  function setVolume(volume){if(audio.enabled)audio.configure(true,volume,1);}
  return {play,stop,setVolume};
}
export function getPlayer(){return pending??=create().catch(e=>{pending=null;throw e;});}
