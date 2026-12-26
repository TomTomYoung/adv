import {incidentNotice} from './incident-notice.js';
import {battleVitals} from './battle-playback.js';
import {mapSection} from './minimap.js';
import {GameView} from './view.js';
import {messagePages,pageAtOffset} from './message-pages.js';
import {captureFocus} from './focus.js';
const make=(tag,className,text)=>{const e=document.createElement(tag);if(className)e.className=className;if(text!==undefined)e.textContent=text;return e;};
const button=(text,fn,className='')=>{const e=make('button',className,text);e.type='button';e.addEventListener('click',fn);return e;};
const panelNames={profile:'キャラクタープロフィール',bag:'旅支度',shop:'ショップ',skills:'スキル屋',supply:'補給・容器改修',party:'隊の状態',journal:'冒険手帳',quests:'依頼掲示板',regions:'迷宮へ',map:'測量図'};
const focusable='button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], summary';

export class SceneView extends GameView{
  constructor(...args){super(...args);this.messageKey=null;this.page=0;this.pages=[''];this.sceneKey=null;this.windowsHidden=false;this.fontsChanged=()=>{const snapshot=captureFocus(this.root);if(this.measureMessage(true))this.finishInput(snapshot);};document.fonts?.addEventListener('loadingdone',this.fontsChanged);}
  destroy(){this.resizeObserver?.disconnect();globalThis.cancelAnimationFrame?.(this.measureFrame);document.fonts?.removeEventListener('loadingdone',this.fontsChanged);super.destroy();}
  blocksGameInput(){return super.blocksGameInput()||Boolean(this.root.querySelector('.scene-window'));}
  explorationDefault(){return this.windowsHidden?this.root.querySelector('[data-focus="dungeon-window-toggle"]')??super.explorationDefault():super.explorationDefault();}
  toggleDungeonWindows(){
    if(!this.model?.dungeon||this.model.busy||this.model.dialog||this.model.battle||this.tab!=='explore')return false;
    this.windowsHidden=!this.windowsHidden;this.render(this.model);return true;
  }
  canChoose(){return this.page===this.pages.length-1;}
  advanceText(){if(!this.canChoose())this.setPage(this.page+1);else if(this.messageNodes?.dialog.type!=='description')super.advanceText();}
  setPage(page){this.page=Math.max(0,Math.min(page,this.pages.length-1));this.refreshMessage();this.finishInput(captureFocus(this.root));}
  cancel(options){
    if(!this.blocksGameInput()){
      if(this.windowsHidden){this.toggleDungeonWindows();return;}
      const dialog=this.model.dialog;
      if(dialog&&!dialog.cancelId&&!dialog.cancelAdvance){
        if(this.page>0){this.setPage(this.page-1);return;}
        if(!this.canChoose())return;
      }
    }
    super.cancel(options);
  }
  inputScope(){if(!this.blocksGameInput()&&!this.model.dialog&&this.model.town)return this.root.querySelector('.scene-dock')??super.inputScope();return super.inputScope();}
  openPanel(tab){this.inventoryAction=null;if(tab==='map'){this.openMap();return;}this.tab=tab;this.render(this.model);}
  closePanel(){this.inventoryAction=null;this.tab=this.model.mode==='town'?'location':'explore';this.render(this.model);}
  commandWindow(parent,commands){
    super.commandWindow(parent,commands);
    if(!commands)return;
    const window=parent.lastElementChild,actions=window.querySelector('.explore-actions');
    window.classList.add('scene-dungeon-controls');
    // The movement handler dispatches synchronously. Only an actual Forward click
    // that opened a Frontline encounter can guard clicks in the new command pane.
    window.querySelector('.movement-pad .forward')?.addEventListener('click',event=>{
      if(event.detail && this.model.battle?.frontline)this.guardForwardRepeat(event);
    });
    // Only actions scroll; the movement pad keeps its screen position.
    for(const extra of [...window.children].filter(e=>e!==actions&&!e.classList.contains('movement-pad')))actions.append(extra);
  }
  guardForwardRepeat({clientX,clientY,pointerId}){
    const commands=this.root.querySelector('.battle-panel[data-mode="frontline"] .battle-commands');
    if(!commands)return;
    const guard=new AbortController(),options={signal:guard.signal,capture:true};
    // Native click coordinates can be integers while pointermove keeps subpixels.
    const x=Math.floor(clientX),y=Math.floor(clientY);
    const moved=event=>Math.floor(event.clientX)!==x||Math.floor(event.clientY)!==y||event.pointerId!==pointerId;
    let previousClick=performance.now();
    commands.addEventListener('pointermove',event=>{if(moved(event))guard.abort();},options);
    commands.addEventListener('keydown',()=>guard.abort(),options);
    commands.addEventListener('contextmenu',()=>guard.abort(),options);
    commands.addEventListener('click',event=>{
      if(!event.detail||moved(event)||event.timeStamp-previousClick>400){guard.abort();return;}
      previousClick=event.timeStamp;
      event.preventDefault();event.stopPropagation();
    },options);
  }
  handleKey(event){
    if(super.handleKey(event))return true;
    const panel=this.root.querySelector('.scene-window');
    if(!panel)return false;
    if(event.key==='Tab'){
      const nodes=[...panel.querySelectorAll(focusable)].filter(e=>e.getClientRects().length);
      const first=nodes[0],last=nodes.at(-1),current=document.activeElement;
      if(event.shiftKey&&current===first){event.preventDefault();last?.focus();}
      else if(!event.shiftKey&&current===last){event.preventDefault();first?.focus();}
    }
    return true;
  }
  dialog(parent,d){
    const key=JSON.stringify([this.model.feedback?.session,this.model.feedback?.revision,d.type,d.speaker,d.text,d.scene?.title,d.options]);
    const revealsChoices=this.lastDialog?.type==='text'&&d.type==='choice'&&this.lastDialog.text===d.text&&this.lastDialog.speaker===d.speaker&&this.canChoose();
    if(key!==this.messageKey){this.messageKey=key;if(!revealsChoices){this.page=0;this.pages=messagePages(d.text);}}
    this.lastDialog=d;
    const description=d.type==='description',window=make('section',description?'scene-description':'story-window message-window scene-message');
    window.setAttribute('aria-label','メッセージウィンドウ');if(d.rewardPhase){window.dataset.rewardPhase=d.rewardPhase;window.classList.add(`reward-${d.rewardPhase}`);}
    const body=make('div','scene-message-body');
    if(d.fieldScene?.title||d.scene?.title)body.append(make('p','story-place',d.fieldScene?.title??d.scene.title));
    if(!description)body.append(make('span','eyebrow',d.speaker||(d.type==='choice'?'あなたの判断':'灯の下で')));
    const viewport=make('div','scene-text-viewport'),text=make('p','story-text'),paging=make('div','scene-paging');viewport.append(text);
    const previous=button('前のページ',()=>this.setPage(this.page-1)),counter=make('span','scene-page-count');previous.dataset.focus='message:previous';
    paging.append(previous,counter);body.append(viewport,paging);window.append(body);
    const actions=description?null:make('div','scene-message-actions');
    if(actions){
      if(this.model.commands){
        const controls=make('div','scene-dungeon-controls');controls.setAttribute('aria-label','イベント操作');
        controls.append(this.movementPad(this.model.commands,true),actions);window.append(controls);
      }else window.append(actions);
    }
    parent.append(window);this.messageNodes={dialog:d,window,body,viewport,text,paging,previous,counter,actions,measureKey:null};this.refreshMessage();
  }
  refreshMessage(){
    const n=this.messageNodes;if(!n)return;
    n.text.textContent=this.pages[this.page];n.previous.disabled=this.page===0;n.paging.hidden=this.pages.length===1;
    n.counter.textContent=`${this.page+1} / ${this.pages.length}`;
    if(n.dialog.type==='description'){
      n.paging.querySelector('.continue')?.remove();if(!this.canChoose()){const next=button('次のページ',()=>this.advanceText(),'continue');next.dataset.focus='message:next';n.paging.append(next);}return;
    }
    n.actions.replaceChildren();
    if(n.dialog.type==='presentation'){n.paging.hidden=true;return;}
    if(this.canChoose()&&n.dialog.type==='choice'){
      n.actions.append(this.dialogChoices(n.dialog));
    }else{const next=button(this.canChoose()?'続きを読む　›':'次のページ　›',()=>this.advanceText(),'primary continue');next.dataset.focus='message:next';n.actions.append(next);}
  }
  measureMessage(force=false){
    const n=this.messageNodes;if(!n?.window.isConnected||!n.viewport.clientWidth||!n.viewport.clientHeight)return false;
    // Reserve the paging footer even when measuring a currently single-page message.
    n.paging.hidden=false;
    const key=[n.viewport.clientWidth,n.viewport.clientHeight,globalThis.getComputedStyle?.(n.text).font].join('/');
    if(!force&&key===n.measureKey){n.paging.hidden=this.pages.length===1;return false;}n.measureKey=key;
    const offset=this.pages.slice(0,this.page).join('').length;
    this.pages=messagePages(n.dialog.text,value=>{n.text.textContent=value;return n.text.scrollHeight<=n.viewport.clientHeight;});
    this.page=pageAtOffset(this.pages,offset);this.refreshMessage();return true;
  }
  render(model,feedbackOptions){
    model=this.playback.resolve(model);if(this.playback.present(model,feedbackOptions))return;
    this.closeMap({restore:false});
    const snapshot=captureFocus(this.root),oldPanel=this.root.querySelector('.scene-window-body');
    const scrollTop=oldPanel?.scrollTop??0,hadPanel=Boolean(oldPanel),oldTab=this.model?this.renderedTab:null;
    const key=JSON.stringify([model.mode,model.town?.id,model.dungeon?.location,model.dialog,model.battle?.event]);
    if(this.sceneKey!==null&&this.sceneKey!==key)this.tab=model.mode==='town'?'location':'explore';
    this.sceneKey=key;this.model=model;
    const allowed=[...(model.mode==='town'?['profile']:[]),'bag','party','journal',...(model.town?.shop?['shop']:[]),...(model.expedition?.shop?['supply']:[]),...(model.expedition?.skillShop?['skills']:[]),...(model.dungeon?['map']:[]),...(model.town?.quests?['quests']:[]),...(model.town?.dungeons.length?['regions']:[])];
    if(!allowed.includes(this.tab))this.tab=model.mode==='town'?'location':'explore';
    if(model.mode!=='dungeon'||model.busy||model.dialog||model.battle||this.tab!=='explore')this.windowsHidden=false;
    if(this.inventoryAction&&(this.inventoryAction.kind==='buy'?this.tab!=='shop'||!model.shop.some(item=>item.id===this.inventoryAction.item):this.tab!=='bag'))this.inventoryAction=null;
    this.renderedTab=this.tab;
    this.effects.capture();this.root.replaceChildren();this.messageNodes=null;
    const stage=make('main','scene-stage');stage.dataset.mode=model.mode;stage.dataset.state=model.battle?'battle':model.dialog?'dialog':'idle';stage.classList.toggle('scene-windows-hidden',Boolean(model.dungeon&&this.windowsHidden));stage.setAttribute('aria-label',model.title);this.root.append(stage);
    if(model.battle||model.dungeon)stage.dataset.dockMode=model.battle?.mode??model.battleModePreference;
    const world=make('div','scene-world');world.dataset.fx='screen';stage.append(world);
    const hud=make('div','scene-hud'),dock=make('div','scene-dock');stage.append(hud,dock);
    const header=make('header','scene-header'),place=make('div','scene-place');
    place.append(make('span','eyebrow',model.town?.headingPath??model.town?.breadcrumbs.map(p=>p.name).join(' / ')??`${model.dungeon?.name??''} / ${model.dungeon?.outdoor?'屋外':`${model.dungeon?.floor??''}階`}`),make('span','scene-title',model.town?.name??model.dungeon?.name??model.title));
    if(model.worldTravel&&(!model.town?.homeDistricts||model.worldTravel.returnAnchor!==model.worldTravel.settlement))place.append(make('span','world-travel-status',`${model.worldTravel.country} ／ 帰還先：${model.worldTravel.returnAnchor}`));
    const toolbar=make('nav','scene-toolbar');toolbar.setAttribute('aria-label','管理メニュー');
    for(const [id,label] of [['journal','手帳'],['bag','旅支度'],['party','隊'],...(model.dungeon?[['map','地図']]:[])]){
      const b=button(label,()=>this.openPanel(id));b.dataset.panel=id;if(id==='map'){b.dataset.focus='map:toolbar';b.setAttribute('aria-label','地図を拡大');b.setAttribute('aria-haspopup','dialog');}toolbar.append(b);
    }
    toolbar.append(button('記録',()=>this.ui.menu()),this.soundButton(),button('遊び方',()=>this.ui.help()));
    if(model.dungeon){
      const toggle=button(this.windowsHidden?'ウィンドウを戻す':'ウィンドウを消す',()=>this.toggleDungeonWindows(),'scene-window-toggle');
      toggle.dataset.focus='dungeon-window-toggle';toggle.setAttribute('aria-pressed',String(this.windowsHidden));toolbar.append(toggle);
    }
    header.append(place,toolbar);hud.append(header);
    const status=make('div','scene-status');
    // Air must remain readable without adding a page to the exploration commands.
    if(model.dungeon?.airStatus&&!model.battle)status.append(make('span','scene-air',model.dungeon.airStatus));
    status.append(make('span','',`${model.gold} G`));if(model.expedition)status.append(make('span','',`技能宝石 ${model.expedition.gems}`));
    if(model.tracked){const q=button(`${model.tracked.title}：${model.tracked.destination?.label??''}`,()=>this.openPanel('journal'),'scene-objective');status.append(q);}hud.append(status);
    if(model.battle){
      const holder=make('div');super.battle(holder,model);
      world.append(holder.querySelector('.dungeon-scene'));dock.append(...holder.children);
    }else{
      if(model.town)super.townScene(world,{...model,town:{...model.town,cast:[]}});else if(model.dungeon)super.scene(world,model);
      if(model.dialog){this.dialog(dock,model.dialog);}
      else if(model.town){
        const holder=make('div');super.location(holder,model);const content=holder.firstElementChild;
        this.dialog(dock,{type:'description',text:content.querySelector('.location-description').textContent});
        const commands=content.querySelector('.location-choices');commands.classList.add('scene-town-commands');dock.append(commands);
      }else{
        const text=[model.dungeon.here.map(o=>o.name).join(' / ')||'灯の届く通路が続いている。',model.dungeon.surfaceNotice?.text].filter(Boolean).join('\n');
        this.dialog(dock,{type:'description',text});this.commandWindow(dock,model.commands);
      }
    }
    if(!this.messageNodes){this.messageKey=null;this.page=0;this.pages=[''];}
    this.castRenderer.render(world,model.dialog?.scene??(model.town?{mode:'stage',cast:model.town.cast.map(c=>({...c,display:{x:c.x,...c.display}}))}:null),model.castCue,this.ui.effectsMode?.()??'full',model.feedback?.session);
    if(!model.battle?.frontline)this.compactParty(hud,model);
    if(model.dungeon&&!model.battle){const map=make('div','scene-minimap');this.mapPanel(map,model,true);hud.append(map);}
    const displayedMessage=this.messageNodes?.dialog.text??model.dialog?.text;
    if(model.dungeon?.incidents?.message||model.dungeon?.incidents?.objective) hud.append(incidentNotice(model,'scene-notice'));
    else if(model.notice&&model.notice!==displayedMessage){const notice=make('div','scene-notice',model.notice);notice.setAttribute('role','status');hud.append(notice);}
    if(panelNames[this.tab]){
      world.inert=true;hud.inert=true;dock.inert=true;
      const overlay=make('div','scene-overlay'),panel=make('section','scene-window');panel.dataset.panel=this.tab;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','scene-window-title');
      const head=make('header','scene-window-header'),title=make('h2','',this.tab==='shop'?(model.town?.shopLabel??panelNames.shop):panelNames[this.tab]);title.id='scene-window-title';
      const close=button('閉じる',()=>this.closePanel());close.className='scene-window-close';head.append(title);
      const body=make('div','scene-window-body');panel.append(head,body,close);overlay.append(panel);stage.append(overlay);
      if(this.tab==='map')this.mapPanel(body,model);else super[this.tab](body,model);
      if(hadPanel&&oldTab===this.tab)body.scrollTop=scrollTop;
    }
    this.resizeObserver?.disconnect();
    const measure=(refocus=true,force=false)=>{
      if(!stage.isConnected)return;
      const top=hud.getBoundingClientRect().height,bottom=dock.getBoundingClientRect().height,height=stage.getBoundingClientRect().height;
      if(model.dialog && stage.dataset.dockMode==='frontline' && world.querySelector('.scene-actor img') && globalThis.getComputedStyle){
        // Cast positions were composed above the story dock. Fit that visible span
        // to the battle dock with the HUD as its fixed upper edge.
        const css=getComputedStyle(stage),sceneHeight=stage.clientHeight;
        const storyDock=Math.max(sceneHeight*Number(css.getPropertyValue('--story-dock-fraction')),parseFloat(css.getPropertyValue('--story-dock-min')));
        const storySpan=sceneHeight-top-storyDock;
        const gutter=parseFloat(getComputedStyle(dock).paddingTop);
        const scale=bottom>storyDock&&storySpan>0?Math.max(0,(sceneHeight-top-bottom-gutter)/storySpan):1;
        stage.style.setProperty('--cast-scale',String(scale));
        stage.style.setProperty('--cast-top',top*(1-scale)+'px');
        stage.style.setProperty('--cast-bottom',(sceneHeight-top)*(1-scale)+'px');
      }
      if(model.dialog?.scene?.backdrop||model.dungeon?.machine){
        // On short screens the party cards can sit just outside the HUD.
        const cards=hud.querySelector('.scene-party')?.getBoundingClientRect();
        const notice=model.dungeon?.machine&&stage.clientWidth<761?hud.querySelector('.scene-notice')?.getBoundingClientRect():null;
        const overlap=Math.max(0,Math.max(cards?.bottom??0,notice?.bottom??0)-hud.getBoundingClientRect().bottom);
        stage.style.setProperty('--field-party-overlap',overlap+'px');
      }
      if(model.dialog){
        const fuelRows=hud.querySelectorAll('.lamp-fuel');
        const fuelHeight=Math.max(0,...Array.from(fuelRows,row=>row.getBoundingClientRect().height));
        stage.style.setProperty('--scene-lamp-height',fuelHeight+'px');
      }
      stage.style.setProperty('--scene-hud-height',`${top}px`);stage.style.setProperty('--scene-dock-height',`${bottom}px`);stage.style.setProperty('--scene-play-height',`${Math.max(60,height-top-bottom)}px`);
      const before=captureFocus(this.root);if(this.measureMessage(force)&&refocus)this.finishInput(before);
      this.ui.layoutChanged?.();
    };
    if(globalThis.ResizeObserver){this.resizeObserver=new ResizeObserver(()=>{globalThis.cancelAnimationFrame?.(this.measureFrame);this.measureFrame=requestAnimationFrame(()=>measure());});for(const node of [hud,dock,stage,...(this.messageNodes?[this.messageNodes.viewport,this.messageNodes.text]:[])])this.resizeObserver.observe(node);}measure(false);
    document.fonts?.ready.then(()=>measure(true,true));
    this.effects.present(model,this.ui.effectsMode?.()??'full');
    this.finishInput(snapshot);
    this.ui.layoutChanged?.();
  }
  compactParty(parent,m){
    const party=make('div','scene-party');party.dataset.fx='party';
    for(const a of m.party){const b=button('',()=>m.mode==='town'?this.openCharacter(a.id):(this.partySelection={...this.partySelection,party:a.id},this.openPanel('party')),'scene-member'+(a.hp<=0?' fallen':''));
      b.dataset.focus=`character:${a.id}`;b.dataset.fxFallback=`actor:${a.id}`;b.append(this.portrait(a,'scene-member-portrait'),make('span','',a.name),battleVitals(make('span','scene-member-values',`HP ${a.hp}/${a.maxHp}${m.battle?' / MP '+a.mp+'/'+a.maxMp:''}`),`actor:${a.id}`,a,'text',Boolean(m.battle)));
      b.append(make('span','scene-member-values lamp-fuel',(a.lamps??[]).join(' ／ ')||'灯具なし'));
      if(a.statuses.length)b.append(make('span','scene-member-status',a.statuses.join('・')));party.append(b);
    }parent.append(party);
  }
  mapPanel(parent,m,compact=false){
    parent.append(mapSection(m,{compact,onExpand:()=>this.openMap(),onLamps:()=>this.openLamps()}));
  }
}
