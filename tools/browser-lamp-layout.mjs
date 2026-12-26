// Optional Playwright check. Run with node tools/browser-lamp-layout.mjs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import path from 'node:path';
import {loadPlayableContent} from '../src/core/loader.js';
import {GameEngine} from '../src/core/engine.js';

const {chromium}=createRequire(import.meta.url)('playwright');
const root=path.resolve(import.meta.dirname,'..'),base='http://127.0.0.1/';
const data=await loadPlayableContent(p=>readFile(path.join(root,p),'utf8').then(JSON.parse),{edition:'e2'});
function save(count){
  const g=new GameEngine(data,4567);
  while(g.state.waiting?.type==='text')g.dispatch({type:'advance'});
  g.teleport('kagaribi_f3',45,33,'west');g.reveal(5);
  g.state.personalLights[0].fuel=8;
  if(count>1)g.give('hand_lantern',count-1);
  return g.save();
}
const browser=await chromium.launch({executablePath:process.env.ADV_BROWSER_EXECUTABLE,headless:true,ignoreDefaultArgs:['--hide-scrollbars']});
try{
  for(const [layout,width,height,count] of [['scene',320,568,8],['scene',600,360,1],['scene',720,360,1],['scene',1366,768,3],['scene',1920,1080,1],['scene',1024,768,3],['classic',1280,800,1],['scene',390,844,3]]){
    const page=await browser.newPage({viewport:{width,height},hasTouch:width===390}),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route(base+'**',route=>{
      const file=new URL(route.request().url()).pathname.slice(1)||'index.html';
      return route.fulfill({path:path.join(root,file)});
    });
    await page.addInitScript(({auto,viewLayout})=>{
      localStorage.setItem('lantern-archive:v1:settings',JSON.stringify({viewLayout}));
      localStorage.setItem('lantern-archive:v1:scenario:saves',JSON.stringify({schemaVersion:1,preference:'e2',active:'e2',editions:{e2:{auto}}}));
    },{auto:save(count),viewLayout:layout});
    await page.goto(base);
    const key=id=>page.locator('[data-focus="lamp:'+id+'"]');
    const mobile=width<=760;
    // Use the actual party frame as the reference, including the close button.
    const frame=async panel=>page.locator(panel).evaluate(el=>{
      const box=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height];};
      return [box(el),box(el.querySelector('.scene-window-close,.map-dialog-close'))];
    });
    let reference;
    if(layout==='scene'){
      for(const tab of ['party','bag','journal']){
        await page.locator('.scene-toolbar [data-panel="'+tab+'"]').click();
        const measured=await frame('.scene-window');
        reference??=measured;
        assert.deepEqual(measured,reference,tab+' window at '+width);
        if(tab==='party'){
          const shortcuts=page.locator('.party-management button');
          const positions=()=>shortcuts.evaluateAll(buttons=>buttons.map(b=>{
            const {x,y,width,height}=b.getBoundingClientRect();
            return [x,y,width,height];
          }));
          const initial=await positions();
          assert.equal(initial.length,2);
          assert.ok(initial.every(([x,y,w,h])=>x>=0&&x+w<=width&&y>=0&&y+h<=height&&h>=44));
          await shortcuts.first().click();
          assert.deepEqual(await frame('.lamp-dialog'),reference,'party lamps at '+width);
          await key('close').click();
          await shortcuts.last().click();
          assert.deepEqual(await frame('.scene-window'),reference,'party inventory at '+width);
          await page.locator('[data-focus="inventory:holder:shared"]').click();
          await page.locator('[data-focus="inventory:transfer:potion"]').click();
          assert.deepEqual(await frame('.scene-window'),reference,'recipients at '+width);
          await page.keyboard.press('Escape');
          await page.locator('.scene-window-close').click();
          assert.deepEqual(await positions(),initial,'party controls at '+width);
          const formation=page.locator('[data-focus="front-formation:open"]');
          if(await formation.count()){
            await formation.click();
            assert.deepEqual(await frame('.scene-window'),reference,'formation at '+width);
          }
        }
        await page.locator('.scene-window-close').click();
      }
      if(width===1366)assert.deepEqual(reference[0],[123,31,1120,706]);
    }
    if(mobile){
      await page.locator('[data-focus="map:toolbar"]').click();
      assert.deepEqual((await frame('.map-dialog'))[0],reference[0],'expanded map at '+width);
    }
    const opener=page.locator('.map-lamps:visible').first();
    await opener.click();
    await key('close').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const measure=()=>page.evaluate(()=>{
      const box=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height];};
      const panel=document.querySelector('.lamp-dialog');
      const slots='.map-dialog-header,.lamp-stock,.lamp-roster,.lamp-body,.lamp-actions,.lamp-detail,.lamp-result,.map-dialog-close';
      return {
        controls:[panel,...panel.querySelectorAll(slots)].map(box),
        overflow:[...panel.querySelectorAll('button,.lamp-stage,.lamp-content,.lamp-detail,.lamp-work,.lamp-info,.lamp-options')]
          .filter(e=>e.scrollWidth>e.clientWidth+1||e.tagName==='BUTTON'&&e.scrollHeight>e.clientHeight+1)
          .map(e=>e.dataset.focus??e.className)
      };
    });
    const picture=async name=>{
      if(process.env.ADV_BROWSER_OUTPUT)await page.screenshot({path:path.join(process.env.ADV_BROWSER_OUTPUT,'lamps-'+width+'-'+name+'.png')});
    };
    await picture('list');
    if(reference)assert.deepEqual(await frame('.lamp-dialog'),reference,'lamp frame and close button at '+width);
    const first=await measure();
    assert.deepEqual(first.overflow,[]);
    assert.equal(first.controls.length,9);
    async function check(id){
      if(id==='Escape')await page.keyboard.press(id);
      else await key(id).click();
      assert.deepEqual(await measure(),first,layout+' '+width+' × '+height+' '+id);
    }
    await check('owner:nio');
    assert.equal(await page.locator('.lamp-row').count(),0);
    await check('owner:ada');await check('select:1');
    assert.equal(await page.locator('.lamp-row strong').innerText(),'松明');
    const commands=()=>page.locator('.lamp-actions button').evaluateAll(nodes=>nodes.map(e=>[e.offsetTop,e.offsetHeight,e.offsetWidth]));
    const original=await commands();
    await check('1:fuel');await picture('oil');
    assert.match(await key('select:1').innerText(),/8 \/ 90/);
    await check('Escape');await check('1:skill:guard:nio');await picture('skill');
    assert.equal(await page.locator('.lamp-protection').count(),0);
    await check('execute');await page.locator('.lamp-protection').waitFor();
    await check('1:skill:guard:nio');assert.ok(await key('execute').isDisabled());
    for(const id of ['back','1:fuel','1:oil:shared','1:collect','execute','1:switch','1:transplant','execute','1:switch','1:switch'])await check(id);
    assert.ok(await key('1:fuel').isDisabled());
    assert.deepEqual(await commands(),original);
    await check('1:transfer');await picture('recipients');await check('back');
    await check('1:transfer');await check('1:to:nio');
    assert.equal(await key('owner:nio').getAttribute('aria-pressed'),'true');
    if(count>1){
      await check('owner:shared');
      assert.equal(await page.locator('.lamp-row').count(),count-1);
      await check('select:'+count);
      assert.ok(await key(count+':switch').isDisabled());
      for(const id of ['transfer','to:nio','switch','transfer','to:shared'])await check(count+':'+id);
      assert.equal(await key('select:'+count).getAttribute('aria-pressed'),'true');
    }
    assert.doesNotMatch(await page.locator('.lamp-dialog').innerText(),/アダの松明/);
    await key('close').click();
    await opener.waitFor();
    assert.deepEqual(errors,[]);
    console.log(layout,width,height,count,'stable');
    await page.close();
  }
}finally{await browser.close();}
