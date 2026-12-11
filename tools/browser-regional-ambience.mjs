import assert from 'node:assert/strict';
import {border,data,fresh,go} from '../tests/oddland-helpers.mjs';

function installMediaProbe(save) {
  if(save) {
    const prefix='lantern-archive:v1:';
    localStorage.setItem(prefix+'settings',JSON.stringify({scenarioEdition:'e2',sound:false,volume:.7,seVolume:.8}));
    localStorage.setItem(prefix+'scenario:saves',JSON.stringify({schemaVersion:1,preference:'e2',active:'e2',editions:{e2:{auto:save}}}));
  }
  const voices=new Set(),play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
    voices.add(this);
    return play.call(this);
  };
  window.activeLoops=()=>[...voices].filter(voice=>voice.loop&&!voice.paused&&voice.currentTime>0&&voice.volume>0);
}

function waitForLoops(page,files) {
  return page.waitForFunction(expected=>{
    const names=window.activeLoops().map(voice=>new URL(voice.currentSrc).pathname.split('/').pop()).sort();
    return JSON.stringify(names)===JSON.stringify(expected);
  },[...files].sort());
}

export async function checkRegionalAmbience(browser,base) {
  const borderGame=border(fresh()),salome=fresh();
  go(salome,{kind:'town',location:'e2_sakashita'});
  assert.ok(salome.dispatch({type:'world.cross',route:'salome_road_home'}));
  const routes=[
    [borderGame,'e2_trade_corridor','border','explore_border'],
    [borderGame,'oddland_market','market','explore_border'],
    [salome,'e2_salome_canal','canal','explore_salome'],
    [borderGame,'e2_royal_lakeshore','lakeshore','explore_royal'],
    [salome,'library_copy_room','archive','explore_salome'],
    [salome,'e2_q105_shop','workshop','exploration'],
    [salome,'e2_two_graves_cemetery','graveyard','exploration']
  ];
  for(const [game,place,ambient,music] of routes) {
    const destination=data.locations[place]?{kind:'town',location:place}
      :data.worldTravel.routes.flatMap(route=>[route.a,route.b]).find(end=>end.map===place);
    go(game,destination);
    const page=await browser.newPage();
    try {
      const bgm=data.assets.audio[music].split('/').pop(),loop='ambience_'+ambient+'.ogg';
      await page.addInitScript(installMediaProbe,game.save());
      await page.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});
      const toggle=page.locator('[data-audio-toggle]');
      await toggle.click();
      await waitForLoops(page,[bgm,loop]);
      if(ambient==='market') {
        await page.evaluate(()=>{window.marketBgm=window.activeLoops().find(voice=>voice.currentSrc.includes('explore_border'));});
        await page.getByRole('button',{name:'石橋の交易市の宿',exact:true}).click();
        await waitForLoops(page,[bgm]);
        await page.getByRole('button',{name:'石橋の交易市へ戻る',exact:true}).click();
        await waitForLoops(page,[bgm,loop]);
        assert.ok(await page.evaluate(()=>window.activeLoops().includes(window.marketBgm)));
      }
      await toggle.click();
      await waitForLoops(page,[]);
    } finally { await page.close(); }
  }
  const page=await browser.newPage();
  try {
    await page.addInitScript(installMediaProbe);
    await page.goto(new URL('sound-library.html?kind=ambience#catalog',base).href);
    await page.locator('.row').first().waitFor();
    assert.equal(await page.locator('.row').count(),routes.length);
    for(const [,,id] of routes) {
      const name='ambience_'+id;
      await page.fill('#search',name);
      assert.equal(await page.locator('#identifier').textContent(),name);
      await page.click('#preview');
      await waitForLoops(page,[name+'.ogg']);
      await page.click('#stop');
      await waitForLoops(page,[]);
    }
  } finally { await page.close(); }
}
