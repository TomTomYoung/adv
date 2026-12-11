import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {renderPCM,encodeWAV} from './vendor/AIMusic/src/audio.mjs';
import {regionalTracks} from '../../src/core/regional-music.js';

const root=new URL('../../',import.meta.url);
for(const id of Object.keys(regionalTracks)){
  const project=JSON.parse(readFileSync(new URL('assets/source/audio/'+id+'.music.json',root),'utf8'));
  const pcm=renderPCM(project,{sampleRate:44100,mode:'loop'});
  // Match the existing exploration mix, leaving headroom for effects and Vorbis peaks.
  const gain=Math.min(0.13/pcm.report.rms,0.73/pcm.report.peak);
  for(const channel of [pcm.left,pcm.right]){
    for(let i=0;i<channel.length;i++)channel[i]*=gain;
  }
  const output=fileURLToPath(new URL('assets/audio/'+id+'.ogg',root));
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i','pipe:0','-map_metadata','-1',
    '-fflags','+bitexact','-flags:a','+bitexact','-c:a','libvorbis','-q:a','3',output],{input:encodeWAV(pcm)});
  console.log(id,pcm.report.seconds.toFixed(2)+'s',pcm.report.notes+' notes');
}
