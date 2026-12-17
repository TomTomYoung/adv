// Shared character-art checks for real story checkpoints, both renderers and widths.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
export async function runCharacterArtSmoke({fixtures,outcomes,group,folder}){
const require=createRequire(import.meta.url),{chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?`${process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES}/playwright`:'playwright');
const root=path.resolve(import.meta.dirname,'..'),output=process.env.ADV_BROWSER_OUTPUT??`/tmp/adv-${group}-art-browser`;await fs.mkdir(output,{recursive:true});
const shell='<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="src/view/style.css"><link rel="stylesheet" href="src/view/scene-style.css"><div id="app"></div></html>';
const types={'.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{try{
  const url=decodeURI(req.url.split('?')[0]);
  if(url==='/'){res.setHeader('content-type','text/html');res.end(shell);return;}
  if(url==='/fixtures.json'){res.setHeader('content-type','application/json');res.end(JSON.stringify(fixtures));return;}
  const file=path.join(root,url);res.setHeader('content-type',types[path.extname(file)]??'application/octet-stream');res.end(await fs.readFile(file));
}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const errors=[],checks=[];
try{
  browser=await chromium.launch({headless:true,executablePath:process.env.ADV_BROWSER_EXECUTABLE,args:['--no-sandbox']});
  const page=await browser.newPage();page.setDefaultTimeout(15000);
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(`${r.status()} ${r.url()}`);});
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.evaluate(async()=>{
    const {loadContent}=await import('/src/core/loader.js'),{GameEngine}=await import('/src/core/engine.js'),{projectGame}=await import('/src/application/projection.js'),{replaceView}=await import('/src/view/view-layout.js'),{applyTheme,THEME_DEFAULT}=await import('/src/view/theme.js');
    applyTheme(THEME_DEFAULT);const data=Object.fromEntries(await Promise.all(['e1','e2'].map(async edition=>[edition,await loadContent(undefined,{edition})]))),fixtures=await fetch('/fixtures.json').then(r=>r.json());let g,view;
    const render=()=>view.render(projectGame(g));
    window.h={get g(){return g;},get view(){return view;},
      start(index,layout){const f=fixtures[index];view?.destroy();g=new GameEngine(data[f.edition]);g.load(f.save);view=replaceView(null,layout,document.querySelector('#app'),intent=>{const accepted=g.dispatch(intent);render();return accepted;},{status(){},menu(){},help(){},soundEnabled:()=>false,effectsMode:()=> 'off'});render();},
      resume(){g.load(g.save());render();}
    };
  });
  for(const layout of ['scene','classic'])for(const width of [1440,390]){
    await page.setViewportSize({width,height:width===390?844:1000});
    for(const [index,f] of fixtures.entries()){
      const extension=f.imageExtension??'webp',textOnlyCast=f.textOnlyCast??[],portraitOnlyCast=f.portraitOnlyCast??[];
      const expectedImage=id=>f.imageExpectationsByLayout?.[layout]?.[id]??f.imageExpectations?.[id]??{src:`assets/images/characters/${folder}/${id}.${extension}`,size:[1024,1536]};
      assert.ok(textOnlyCast.every(id=>f.cast.includes(id)),'text-only roles must be in the scene cast');
      assert.ok(portraitOnlyCast.every(id=>f.cast.includes(id)&&!textOnlyCast.includes(id)),'portrait-only roles must have a scene image');
      await page.evaluate(({index,layout})=>h.start(index,layout),{index,layout});
      const before=await page.evaluate(()=>h.g.save());await page.evaluate(()=>h.resume());assert.equal(await page.evaluate(()=>h.g.save()),before);
      if(f.backdrop!==undefined){
        const image=page.locator('.dungeon-scene .field-backdrop');
        assert.equal(await image.count(),f.backdrop?1:0,`${f.quest}/${f.scene}/${f.variant}: field backdrop`);
        if(f.backdrop){
          await image.waitFor({state:'visible'});
          const details=await image.evaluate(async img=>{
            await img.decode();
            return [img.getAttribute('src'),img.naturalWidth,img.naturalHeight];
          });
          assert.deepEqual(details,[f.backdrop,1536,1024]);
        }
      }
      if(f.absentStoryScene){assert.deepEqual(f.cast,[]);assert.equal(await page.evaluate(()=>h.view.model.dialog.scene??null),null);}
      else assert.deepEqual(await page.evaluate(()=>h.view.model.dialog.scene.cast.map(c=>c.id)),f.cast);
      assert.equal(await page.locator('[data-character]').count(),f.cast.length,'only the scene cast is displayed');
      if(f.remoteCast){
        assert.deepEqual(await page.evaluate(()=>h.view.model.dialog.scene.cast.filter(c=>c.remote).map(c=>c.id)),f.remoteCast,'remote voice is separate from physical presence');
        for(const id of f.cast){
          const figure=page.locator(`[data-character="${id}"]`),remote=f.remoteCast.includes(id);
          assert.equal((await figure.getAttribute('class')).split(' ').includes('remote'),remote);
          assert.equal((await figure.locator('figcaption').textContent()).includes('（声）'),remote);
        }
      }
      if(f.townCast){
        assert.deepEqual(await page.evaluate(()=>h.view.model.town.cast.map(c=>c.id)),f.townCast,'town scene excludes remote speakers');
        if(layout==='classic')assert.deepEqual(await page.locator('.town-character').evaluateAll(images=>images.map(i=>i.getAttribute('src')).sort()),f.townCast.map(id=>f.imageExpectationsByLayout.scene[id].src).sort());
      }
      if(['oddland','chapel','sunken','machine','observatory','library'].includes(group)&&layout==='classic'&&await page.locator('.town-scene').count()){
        const shown=await page.locator('.town-character').evaluateAll(images=>images.map(i=>i.getAttribute('src')).sort());
        assert.deepEqual(shown,f.cast.filter(id=>!textOnlyCast.includes(id)&&!portraitOnlyCast.includes(id)).map(id=>expectedImage(id).src).sort(),'town backdrop must not reveal an offstage character');
      }
      const images=[];
      for(const id of f.cast){
        const figure=page.locator(`[data-character="${id}"]`),img=figure.locator('img');
        if(textOnlyCast.includes(id)){
          assert.equal(await img.count(),0);assert.ok((await figure.getAttribute('class')).includes('name-only'));
          assert.equal(await figure.locator('figcaption').textContent(),await page.evaluate(id=>h.g.data.characters[id].name,id));continue;
        }
        assert.equal(await img.count(),1);
        const info=await img.evaluate(async i=>{await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(i,0,0);return {src:i.getAttribute('src'),width:i.naturalWidth,height:i.naturalHeight,cornerAlpha:ctx.getImageData(0,0,1,1).data[3],cornerAlphas:[[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]].map(([x,y])=>ctx.getImageData(x,y,1,1).data[3]),bodyAlpha:ctx.getImageData(512,700,1,1).data[3]};});
        const expected=expectedImage(id);
        assert.equal(info.src,expected.src,`${f.quest}/${f.scene}/${f.variant}: ${layout} ${width} image`);assert.deepEqual([info.width,info.height],expected.size);
        if(expected.cornerAlphas)assert.deepEqual(info.cornerAlphas,expected.cornerAlphas,'preserved artwork matches its exact corner alpha values');
        else assert.ok(info.cornerAlphas.every(a=>a<=1),'all corners must be transparent to within one alpha level');
        assert.ok(info.bodyAlpha>240);
        assert.ok((await figure.textContent()).includes(await page.evaluate(id=>h.g.data.characters[id].name,id)));images.push({id,...info});
      }
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
      // A conditional sentence can span pages; inspect every rendered page before choices.
      const dialoguePages=f.expectedText?[await page.locator('.story-text').textContent()]:undefined;
      const blockedChoices=f.blockedChoices??(f.blockedChoice?[f.blockedChoice]:[]);
      if(blockedChoices.length||f.availableChoice){
        const target=blockedChoices[0]??f.availableChoice;
        const choice=page.locator(`[data-focus="choice:${target}"]`);
        for(let n=0;await choice.count()===0&&n<32;n++){
          await page.locator(layout==='scene'?'[data-focus="message:next"]':'.message-window .continue').click();
          if(dialoguePages)dialoguePages.push(await page.locator('.story-text').textContent());
        }
        assert.equal(await choice.count(),1);
        for(const id of blockedChoices){
          const blocked=page.locator(`[data-focus="choice:${id}"]`);
          assert.equal(await blocked.count(),1);assert.ok(await blocked.isDisabled());
          assert.equal(await page.evaluate(id=>h.g.dispatch({type:'choose',id}),id),false);
          assert.equal(await page.evaluate(()=>h.g.save()),before);
        }
        if(f.availableChoice){
          const allowed=page.locator(`[data-focus="choice:${f.availableChoice}"]`);
          assert.equal(await allowed.count(),1);assert.ok(await allowed.isEnabled());
        }
      }
      if(f.checkMobileChoiceFit&&layout==='scene'&&width===390){
        const clipped=await page.locator('.scene-message-actions').evaluate(panel=>{
          const initial=panel.scrollTop,missing=[];
          // Focusing the first enabled choice may have scrolled past a disabled one.
          panel.scrollTop=0;
          const top=panel.getBoundingClientRect().top+panel.clientTop,bottom=top+panel.clientHeight;
          for(const [index,button] of [...panel.querySelectorAll('[data-focus^="choice:"]')].entries()){
            if(index>0)panel.scrollTop+=Math.max(0,button.getBoundingClientRect().bottom-bottom);
            const rect=button.getBoundingClientRect();
            if(rect.top<top-1||rect.bottom>bottom+1)missing.push(button.textContent);
          }
          panel.scrollTop=initial;
          return missing;
        });
        assert.deepEqual(clipped,[],f.quest+'/'+f.scene+': show each mobile choice in full');
      }
      if(f.expectedText){
        const text=dialoguePages.join('');
        assert.ok(text.includes(f.expectedText),`missing conditional dialogue: ${f.expectedText}`);
        if(f.keepSentencesTogether)assert.ok(dialoguePages.every(line=>line.endsWith('。')),'keep each sentence on one page');
        if(f.keepClausesTogether)assert.ok(dialoguePages.slice(0,-1).every(line=>/[。、]$/u.test(line)),'break between the anchor dialogue clauses');
        if(f.absentText)assert.ok(!text.includes(f.absentText),`unexpected conditional dialogue: ${f.absentText}`);
      }
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
      // These central face regions belong to the reviewed character artwork. Sample
      // foreground alpha, since DOM presence alone cannot detect an obscured face.
      let faces;
      if(f.faces&&layout==='scene'){
        faces=await page.evaluate(({regions,clearOfHud})=>{
          const cast=[...document.querySelectorAll('[data-character]')].filter(figure=>figure.querySelector('img')).map(figure=>{
            const img=figure.querySelector('img'),r=img.getBoundingClientRect(),style=getComputedStyle(img);
            const scale=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight),position=style.objectPosition.split(' ').map(v=>parseFloat(v)/100);
            const x=r.x+(r.width-img.naturalWidth*scale)*position[0],y=r.y+(r.height-img.naturalHeight*scale)*position[1];
            const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
            return {id:figure.dataset.character,z:Number(getComputedStyle(figure).zIndex),x,y,scale,w:img.naturalWidth,h:img.naturalHeight,ctx};
          });
          const dock=document.querySelector('.scene-dock').getBoundingClientRect(),hud=document.querySelector('.scene-hud').getBoundingClientRect();
          return Object.entries(regions).map(([id,[x1,y1,x2,y2]])=>{
            const c=cast.find(c=>c.id===id),points=[];
            for(const u of [x1,(x1+x2)/2,x2])for(const v of [y1,(y1+y2)/2,y2]){
              const x=c.x+u*c.w*c.scale,y=c.y+v*c.h*c.scale;
              const covered=cast.filter(other=>other.z>c.z).some(other=>{
                const px=(x-other.x)/other.scale,py=(y-other.y)/other.scale;
                return px>=0&&py>=0&&px<other.w&&py<other.h&&other.ctx.getImageData(Math.floor(px),Math.floor(py),1,1).data[3]>64;
              });
              points.push({x,y,visible:x>=0&&x<innerWidth&&y>=0&&y<dock.top&&(!clearOfHud||y>=hud.bottom)&&!covered});
            }
            return {id,points};
          });
        },{regions:f.faces,clearOfHud:f.clearOfHud??false});
        assert.ok(faces.every(face=>face.points.every(p=>p.visible)),`occluded face: ${JSON.stringify(faces)}`);
      }
      const labels=[];
      for(const id of textOnlyCast){
        const label=page.locator(`[data-character="${id}"] figcaption`);
        assert.ok(await label.isVisible());
        const info=await label.evaluate(e=>{
          const r=e.getBoundingClientRect(),s=getComputedStyle(e),hud=document.querySelector('.scene-hud')?.getBoundingClientRect(),dock=document.querySelector('.scene-dock')?.getBoundingClientRect();
          const figure=e.closest('.scene-actor'),coveredBy=[];
          if(figure){
            const z=Number(getComputedStyle(figure).zIndex);
            for(const other of figure.parentElement.children){
              const img=other.querySelector('img'),style=getComputedStyle(other),otherZ=Number(style.zIndex);
              const inFront=otherZ>z||(otherZ===z&&Boolean(figure.compareDocumentPosition(other)&Node.DOCUMENT_POSITION_FOLLOWING));
              if(other===figure||!img||!inFront||Number(style.opacity)===0)continue;
              const box=img.getBoundingClientRect(),scale=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight),position=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100);
              const x=box.x+(box.width-img.naturalWidth*scale)*position[0],y=box.y+(box.height-img.naturalHeight*scale)*position[1];
              const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
              let covered=false;
              for(const u of [.1,.5,.9])for(const v of [.1,.5,.9]){
                const px=(r.left+r.width*u-x)/scale,py=(r.top+r.height*v-y)/scale;
                if(px>=0&&py>=0&&px<img.naturalWidth&&py<img.naturalHeight&&ctx.getImageData(Math.floor(px),Math.floor(py),1,1).data[3]*Number(style.opacity)>64)covered=true;
              }
              if(covered)coveredBy.push(other.dataset.character);
            }
          }
          return {text:e.textContent,left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,clip:s.clipPath,hudBottom:hud?.bottom,dockTop:dock?.top,viewport:innerWidth,coveredBy};
        });
        assert.ok(info.width>0&&info.height>0&&info.left>=0&&info.right<=info.viewport,'group label must fit the viewport');
        if(layout==='scene')assert.ok(info.clip==='none'&&info.top>=info.hudBottom&&info.bottom<=info.dockTop,'group label must remain between HUD and dialogue');
        assert.deepEqual(info.coveredBy,[],`group label must not be covered by portraits: ${f.quest}/${f.scene}/${id}/${layout}/${width}`);
        labels.push({id,...info});
      }
      for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){
        const a=labels[i],b=labels[j],apart=a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top;
        if(!apart)await page.screenshot({path:path.join(output,'overlapping-group-labels.png'),fullPage:true});
        assert.ok(apart,`group labels must not overlap: ${JSON.stringify({quest:f.quest,scene:f.scene,variant:f.variant,layout,width,a,b})}`);
      }
      const measure=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,height:innerHeight,pageHeight:document.documentElement.scrollHeight}));
      assert.ok(measure.document<=measure.viewport+1,'horizontal overflow');if(layout==='scene')assert.ok(measure.pageHeight<=measure.height+1,'Scene height');
      await page.screenshot({path:path.join(output,`${f.edition}-${layout}-${width}-${f.quest}-${f.scene}${f.variant?`-${f.variant}`:''}.png`),fullPage:true});
      checks.push({edition:f.edition,quest:f.quest,scene:f.scene,variant:f.variant,absentStoryScene:f.absentStoryScene,blockedChoice:f.blockedChoice,blockedChoices:f.blockedChoices,availableChoice:f.availableChoice,expectedText:f.expectedText,absentText:f.absentText,dialoguePages,layout,width,images,faces,...(labels.length?{labels}:{}),...measure});
    }
  }
  assert.deepEqual(errors,[]);console.log(JSON.stringify({checks:checks.length,outcomes:outcomes.length,errors,output}));
}finally{await fs.writeFile(path.join(output,`${group}-art-result.json`),JSON.stringify({checks,outcomes,errors},null,2));await browser?.close();await new Promise(r=>server.close(r));}
}
