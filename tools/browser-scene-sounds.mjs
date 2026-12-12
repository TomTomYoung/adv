import assert from 'node:assert/strict';
import {ready,start,choose} from '../tests/machine-helpers.mjs';

const ids=['step_near','step_far','well','mirror','door','procession','stage'].map(id=>'se_scene_'+id);

function recordSounds(save){
  if(save&&!sessionStorage.sceneSoundSeeded){
    localStorage.setItem('lantern-archive:v1:settings',JSON.stringify({scenarioEdition:'e2',viewLayout:'classic',sound:false,volume:.7,seVolume:.8}));
    localStorage.setItem('lantern-archive:v1:scenario:saves',JSON.stringify({schemaVersion:1,preference:'e2',active:'e2',editions:{e2:{auto:save}}}));
    sessionStorage.sceneSoundSeeded='1';
  }
  window.sceneSounds=[];
  const original=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
    const id=new URL(this.src,document.baseURI).pathname.split('/').at(-1).replace(/\.wav$/,'');
    if(id.startsWith('se_scene_')){
      const record={id,loop:this.loop,played:false,ended:false};
      window.sceneSounds.push(record);
      this.addEventListener('playing',()=>{record.played=true;},{once:true});
      this.addEventListener('ended',()=>{record.ended=true;},{once:true});
    }
    return original.call(this);
  };
}

export async function checkSceneSounds(browser,base){
  const game=ready();
  start(game,'q178');
  choose(game,'q178','test');
  choose(game,'q178','player');
  const page=await browser.newPage();
  try{
    await page.addInitScript(recordSounds,game.save());
    await page.goto(new URL('index.html',base).href);
    await page.locator('[data-audio-toggle]').click();
    const cross=page.locator('[data-focus="choice:cross"]');
    await cross.waitFor();
    assert.deepEqual(await page.evaluate(()=>window.sceneSounds),[]);
    await cross.click();
    await page.waitForFunction(()=>window.sceneSounds.some(sound=>sound.played&&sound.ended));
    assert.deepEqual(await page.evaluate(()=>window.sceneSounds),[{id:'se_scene_door',loop:false,played:true,ended:true}]);
    await page.reload();
    await page.locator('[data-audio-toggle]').waitFor();
    const saved=await page.evaluate(()=>JSON.parse(JSON.parse(localStorage.getItem('lantern-archive:v1:scenario:saves')).editions.e2.auto));
    assert.equal(saved.state.journey?.action,'player_door_cross');
    assert.deepEqual(await page.evaluate(()=>window.sceneSounds),[]);
  }finally{
    await page.close();
  }
  const catalog=await browser.newPage();
  try{
    await catalog.addInitScript(recordSounds);
    await catalog.goto(new URL('sound-library.html?kind=se&search=se_scene_#catalog',base).href);
    await catalog.waitForFunction(()=>document.querySelector('#count').textContent==='7件');
    for(const id of ids){
      await catalog.fill('#search',id);
      assert.equal(await catalog.locator('#identifier').textContent(),id);
      await catalog.click('#preview');
      await catalog.waitForFunction(expected=>window.sceneSounds.some(sound=>sound.id===expected&&sound.ended),id);
    }
    assert.deepEqual(await catalog.evaluate(()=>window.sceneSounds),ids.map(id=>({id,loop:false,played:true,ended:true})));
  }finally{
    await catalog.close();
  }
}
