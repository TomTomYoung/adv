import test from 'node:test';
import assert from 'node:assert/strict';
import {installDOM} from './view-dom.mjs';
import {newGame,drain} from './helpers.mjs';
import {projectGame} from '../src/application/projection.js';
import {replaceView} from '../src/view/view-layout.js';
import {handleGameKey} from '../src/view/keyboard.js';
import {publishLamps} from '../src/core/personal-lights.js';

function field(map='kagaribi_f2'){
  const g=newGame();g.teleport(map,1,1);drain(g);
  return g;
}
function screen(g,layout,check){
  const dom=installDOM(),{root,document}=dom,intents=[];
  let view;
  try{
    const render=()=>view.render(projectGame(g));
    const dispatch=i=>{intents.push(i);g.dispatch(i);render();};
    view=replaceView(null,layout,root,dispatch,{status(){},soundEnabled:()=>false,effectsMode:()=> 'off'});
    render();
    const key=k=>handleGameKey({key:k,preventDefault(){this.defaultPrevented=true;}},{view,model:view.model,dispatch,activeElement:document.activeElement});
    const get=selector=>{const el=root.querySelector(selector);assert.ok(el,selector);return el;};
    const control=id=>get('[data-focus="lamp:'+id+'"]');
    check({root,view,get,control,document,key,intents,render});
  }finally{view?.destroy();dom.restore();}
}

for(const layout of ['scene','classic'])test(layout+': open next to light, operate one lamp and close without moving',()=>{
  const g=field(),s=g.state,l=s.personalLights[0];l.fuel=8;publishLamps(g.data,s);
  const before=g.save(),stock=s.inventory.torch;
  screen(g,layout,({view,get,control,document,key,intents,root})=>{
    const row=get('.map-light-row'),opener=get('.map-lamps');
    assert.match(row.children[0].textContent,/現在地の光量/);assert.equal(row.children[1],opener);
    opener.focus();opener.click();
    assert.ok(view.blocksGameInput());assert.equal(get('.lamp-dialog').getAttribute('aria-modal'),'true');
    assert.equal(document.activeElement,control('close'));
    for(const k of ['ArrowUp','w','1','Tab'])key(k);
    assert.deepEqual(intents,[]);assert.equal(g.save(),before);
    assert.match(get('.lamp-row').textContent,/燃料 8 \/ 90/);
    assert.equal(get('.lamp-row strong').textContent,'松明');
    control('1:fuel').click();assert.deepEqual(intents,[]);assert.equal(s.inventory.torch,stock);
    control('1:oil:shared').click();assert.equal(s.inventory.torch,stock-1);assert.equal(l.fuel,l.capacity);
    assert.equal(control('1:fuel').disabled,true);
    control('1:skill:guard:nio').click();assert.ok(!l.guard);assert.equal(intents.length,1);
    control('execute').click();assert.equal(l.guard,1);assert.doesNotMatch(get('.lamp-dialog').textContent,/アダの松明/);
    control('1:switch').click();assert.equal(l.lit,false);assert.equal(l.guard,undefined);
    assert.equal(document.activeElement,control('1:switch'));
    control('1:switch').click();assert.equal(l.lit,true);assert.equal(s.inventory.flint,1);
    assert.equal(get('.lamp-brightness').textContent,get('.map-light-row').children[0].textContent);
    key('Escape');assert.equal(root.querySelector('.lamp-dialog'),null);
    assert.equal(view.blocksGameInput(),false);assert.equal(document.activeElement,get('.map-lamps'));
  });
});

for(const layout of ['scene','classic']){
  test(layout+': party shortcuts retain the selected member, profile and return focus',()=>{
    const g=field();
    screen(g,layout,({view,get,render,control,document,key,root})=>{
      const button=id=>get('[data-focus="'+id+'"]');
      view.bagActor='sera';view.tab='party';render();
      const controls=get('.party-management'),picker=controls.parentElement;
      assert.equal(picker.children[1],button('front-formation:open'));
      assert.equal(picker.children[2],controls);
      assert.deepEqual([...controls.children].map(b=>b.textContent),['灯具管理','アイテム管理']);
      button('roster:party:nio').click();button('profile:party:items').click();
      button('party:lamps').focus();button('party:lamps').click();
      assert.equal(control('owner:nio').getAttribute('aria-pressed'),'true');
      assert.match(get('.lamp-body').textContent,/灯具なし/);control('owner:ada').click();
      control('1:transfer').click();control('1:to:nio').click();key('Escape');
      assert.equal(g.state.personalLights[0].owner,'nio');
      assert.equal(document.activeElement,button('party:lamps'));
      assert.equal(view.tab,'party');
      get('.party-card-list').scrollTop=32;
      button('party:items').focus();button('party:items').click();
      assert.equal(document.activeElement,button('inventory:holder:nio'));
      assert.equal(button('inventory:holder:nio').getAttribute('aria-pressed'),'true');
      button('inventory:holder:shared').click();
      button('inventory:transfer:potion').click();key('Escape');
      assert.equal(document.activeElement,button('inventory:transfer:potion'));
      const count=id=>view.model.inventoryHolders.find(h=>h.id===id).items.find(i=>i.id==='potion')?.count??0;
      const stock=count('shared');assert.ok(stock>1);
      button('inventory:transfer:potion').click();button('inventory:target:nio').click();
      assert.deepEqual([count('shared'),count('nio')],[stock-1,1]);
      button('inventory:transfer:potion').click();button('inventory:all:nio').click();
      assert.deepEqual([count('shared'),count('nio')],[0,stock]);
      if(layout==='classic')button('inventory:party').click();else get('.scene-window-close').click();
      assert.equal(view.tab,'party');assert.equal(view.bagActor,'sera');
      assert.equal(button('profile:party:items').getAttribute('aria-current'),'page');
      assert.equal(button('roster:party:nio').getAttribute('aria-pressed'),'true');
      assert.equal(get('.party-card-list').scrollTop,32);
      assert.equal(document.activeElement,button('party:items'));
      button('party:items').click();key('Escape');
      assert.equal(document.activeElement,button('party:items'));
      view.tab='bag';render();key('Escape');assert.equal(view.tab,'explore');
      assert.equal(root.querySelector('[data-focus="command:portable"]'),null);
    });
  });
  test(layout+': town lamps allow refuelling and handoff but no field actions',()=>{
    const g=newGame(),lamp=g.state.personalLights[0];lamp.fuel=8;publishLamps(g.data,g.state);
    screen(g,layout,({view,root,get,render,control})=>{
      view.tab='party';render();
      assert.equal(root.querySelectorAll('.party-management').length,1);
      get('[data-focus="party:lamps"]').click();
      assert.equal(control('1:switch').disabled,true);
      assert.equal(root.querySelector('.lamp-actions h3'),null);
      control('1:fuel').click();assert.equal(lamp.fuel,8);control('1:oil:shared').click();assert.equal(lamp.fuel,lamp.capacity);
      control('1:transfer').click();control('1:to:nio').click();
      assert.equal(lamp.owner,'nio');control('close').click();assert.equal(view.tab,'party');
      view.render({...projectGame(g),busy:true});
      for(const id of ['lamps','items'])assert.ok(get('[data-focus="party:'+id+'"]').disabled);
    });
  });
}

test('expanded map retains scroll position and returns focus after a lamp action',()=>{
  const g=field();
  screen(g,'scene',({get,control,key,document,view})=>{
    const expand=get('.map-expand');expand.focus();expand.click();
    const map=get('.map-dialog'),area=map.querySelector('.map-viewport');
    area.scrollLeft=59;area.scrollTop=72;
    map.querySelector('.map-lamps').click();control('1:switch').click();control('close').click();
    const restored=get('.map-dialog'),newArea=restored.querySelector('.map-viewport');
    assert.deepEqual([newArea.scrollLeft,newArea.scrollTop],[59,72]);
    assert.equal(document.activeElement,restored.querySelector('.map-lamps'));
    key('Escape');assert.equal(view.blocksGameInput(),false);assert.equal(document.activeElement,get('.map-expand'));
  });
});

test('duplicate torches keep their identity through transfer, refuel and save',()=>{
  const g=field(),s=g.state;
  g.give('hand_torch',1);
  const [a,b]=s.personalLights;a.fuel=17;b.fuel=25;
  publishLamps(g.data,s);
  screen(g,'scene',({get,control,intents})=>{
    get('.map-lamps').click();control('owner:shared').click();control('2:transfer').click();control('2:to:ada').click();
    assert.equal(b.owner,'ada');control('2:fuel').click();control('2:oil:shared').click();assert.deepEqual([a.fuel,b.fuel],[17,90]);
    control('2:transfer').click();control('2:to:nio').click();
    assert.deepEqual([a.owner,b.owner],['ada','nio']);
    assert.equal(g.dispatch(intents.at(-1)),false);
    assert.equal(a.owner,'ada');
    control('2:switch').click();control('2:skill:guard:nio').click();control('execute').click();control('2:transfer').click();control('2:to:shared').click();
    assert.deepEqual([b.lit,b.guard,b.owner],[false,undefined,'shared']);
  });
  g.load(g.save());assert.deepEqual(g.state.personalLights.map(l=>[l.owner,l.fuel]),[['ada',17],['shared',90]]);
});

for(const map of ['region_2_f1','kagaribi_f2'])test(map+': use only available reserve and leave bottles intact',()=>{
  const g=field(map),s=g.state,l=s.personalLights[0],stock=1;
  s.inventory.torch=stock;l.fuel=40;publishLamps(g.data,s);Object.assign(s.expedition,{managed:true,reserve:6});
  screen(g,'scene',({get,control})=>{
    get('.map-lamps').click();control('1:fuel').click();
    assert.match(control('1:oil:reserve').textContent,/予備油/);assert.equal(l.fuel,40);
    control('1:oil:reserve').click();
    assert.deepEqual([l.fuel,s.expedition.reserve,s.inventory.torch],[46,0,stock]);
    control('1:fuel').click();assert.match(control('1:oil:shared').textContent,/1瓶/);
  });
});

test('disabled actions explain wet, empty and out-of-stock states, and conversations block opening',()=>{
  const g=field(),s=g.state,l=s.personalLights[0];
  l.lit=false;l.fuel=10;publishLamps(g.data,s);s.actors.ada.statuses.push('wet');s.inventory.torch=0;
  screen(g,'scene',({get,control,view,render,intents})=>{
    get('.map-lamps').click();
    assert.match(get('.lamp-reasons').textContent,/濡れ/);assert.match(get('.lamp-reasons').textContent,/予備灯油/);
    for(const cmd of ['1:switch','1:fuel']){assert.ok(control(cmd).disabled);control(cmd).click();}
    assert.deepEqual(intents,[]);
    control('close').click();l.fuel=0;render();get('.map-lamps').click();assert.match(get('.lamp-reasons').textContent,/給油/);
    control('close').click();view.render({...projectGame(g),busy:true});assert.ok(get('.map-lamps').disabled);
    view.openLamps();assert.equal(view.blocksGameInput(),false);
  });
});

test('collect a ward ember before putting out a flame and transfer it to a second lantern',()=>{
  const g=field(),s=g.state;
  g.give('hand_lantern',1);
  g.dispatch({type:'inventory.transfer',item:'hand_lantern',from:'shared',to:'nio'});
  screen(g,'scene',({get,control})=>{
    get('.map-lamps').click();
    assert.match(get('.lamp-info').textContent,/普通の火/);
    assert.match(control('1:collect').textContent,/種火を採る/);
    control('1:collect').click();control('execute').click();
    assert.match(get('.lamp-ember').textContent,/くらがり除けの火/);
    control('1:switch').click();
    control('owner:nio').click();assert.match(control('2:transplant').textContent,/種火を移す/);
    control('2:transplant').click();control('execute').click();
    assert.deepEqual(s.personalLights.map(l=>l.lit),[false,true]);
    assert.equal(s.personalLights[1].effect,'ward');
    assert.match(get('.lamp-ember').textContent,/種火　なし/);
  });
});

test('a missing flint requires an explicit scout skill and consuming a carried oil bottle updates its actual holder',()=>{
  const g=field(),s=g.state,l=s.personalLights[0];
  s.inventory.flint=0;l.fuel=33;l.lit=false;publishLamps(g.data,s);
  assert.ok(g.dispatch({type:'inventory.transfer',item:'torch',from:'shared',to:'nio',count:s.inventory.torch}));
  const bottles=s.carried.nio.torch;
  screen(g,'scene',({get,control,intents})=>{
    get('.map-lamps').click();assert.ok(control('1:switch').disabled);
    control('1:skill:kindle:nio').click();assert.ok(!l.lit);assert.deepEqual(intents,[]);
    control('execute').click();assert.ok(l.lit);
    control('1:fuel').click();control('1:oil:nio').click();assert.equal(intents.at(-1).source,'nio');
    assert.equal(s.carried.nio.torch,bottles-1);
  });
});

test('キャラクターと灯具は別々に選択。選び直したら未実行の操作を捨てる',()=>{
  const g=field();g.give('hand_torch',1);
  g.dispatch({type:'inventory.transfer',item:'hand_torch',from:'shared',to:'ada',lamp:2});
  const [a,b]=g.state.personalLights;a.fuel=8;b.fuel=12;publishLamps(g.data,g.state);
  screen(g,'scene',({get,root,control,key,document,intents})=>{
    get('.map-lamps').click();
    const panel=get('.lamp-dialog');
    assert.doesNotMatch(panel.textContent,/アダの松明/);
    assert.equal(root.querySelectorAll('.lamp-row').length,2);
    assert.equal(root.querySelector('.lamp-actions button'),null);
    assert.match(control('select:1').textContent,/松明 #1/);
    assert.match(control('select:2').textContent,/松明 #2/);
    control('select:1').click();control('1:skill:guard:nio').click();
    assert.match(get('.lamp-detail').textContent,/消火を1回/);
    control('select:2').click();assert.equal(root.querySelector('[data-focus="lamp:execute"]'),null);
    control('2:fuel').click();control('owner:nio').click();
    assert.equal(root.querySelector('.lamp-options'),null);assert.equal(root.querySelector('.lamp-row'),null);
    assert.equal(root.querySelector('.lamp-actions button'),null);
    assert.deepEqual(intents,[]);
    control('owner:ada').click();control('select:2').click();get('.lamp-body').scrollTop=41;
    control('2:fuel').click();key('Escape');assert.equal(get('.lamp-body').scrollTop,41);
    assert.equal(document.activeElement,control('2:fuel'));assert.deepEqual(intents,[]);
    control('2:fuel').click();control('2:oil:shared').click();
    assert.deepEqual([a.fuel,b.fuel],[8,b.capacity]);assert.equal(intents.at(-1).lamp,2);
    assert.equal(control('select:2').getAttribute('aria-pressed'),'true');
    control('2:transfer').click();control('2:to:shared').click();
    assert.equal(control('owner:shared').getAttribute('aria-pressed'),'true');
    assert.ok(control('2:switch').disabled);assert.ok(control('2:fuel').disabled);
    assert.doesNotMatch(control('select:2').textContent,/#/);
    control('2:transfer').click();control('2:to:nio').click();
    assert.equal(b.owner,'nio');assert.ok(!control('2:switch').disabled);
  });
});

test('予備油と複数の瓶があっても、選んだ持ち主の油だけを消費する',()=>{
  const g=field(),s=g.state,l=s.personalLights[0];
  assert.ok(g.dispatch({type:'inventory.transfer',item:'torch',from:'shared',to:'nio'}));
  assert.ok(g.dispatch({type:'inventory.transfer',item:'torch',from:'shared',to:'ada'}));
  l.fuel=12;publishLamps(g.data,s);Object.assign(s.expedition,{managed:true,reserve:6,capacity:360});
  const stock=s.inventory.torch;
  screen(g,'scene',({get,control,intents,key})=>{
    get('.map-lamps').click();control('1:fuel').click();
    for(const id of ['shared','nio','ada','reserve'])assert.ok(!control('1:oil:'+id).disabled);
    key('Escape');assert.deepEqual(intents,[]);assert.equal(l.fuel,12);
    control('1:fuel').click();control('1:oil:nio').click();
    assert.equal(intents.length,1);assert.equal(intents[0].source,'nio');
    assert.deepEqual([l.fuel,s.inventory.torch,s.expedition.reserve,s.carried.ada.torch,s.carried.nio?.torch??0],[90,stock-1,6,1,0]);
    assert.doesNotMatch(get('.lamp-dialog').textContent,/アダの松明/);
  });
});

test('灯番の効果、消費MP、使用者を確認してから実行する。無効時と取消時に消費しない',()=>{
  const g=field(),s=g.state,l=s.personalLights[0];s.actors.nio.job='lantern_keeper';
  const mp=s.actors.nio.mp;l.effect='ordinary';publishLamps(g.data,s);
  screen(g,'scene',({get,control,intents,key,root})=>{
    get('.map-lamps').click();
    const before=g.save();
    control('1:skill:kindle_calm:nio').click();
    assert.match(get('.lamp-detail').textContent,/通常遭遇率を半分/);
    assert.ok(control('execute').disabled);control('execute').click();key('Escape');
    control('1:skill:kuragari_ward:nio').click();
    assert.match(get('.lamp-detail').textContent,/ニオ　消費MP 3/);
    assert.match(get('.lamp-detail').textContent,/くらがりを遠ざける/);
    control('back').click();assert.equal(g.save(),before);assert.deepEqual(intents,[]);
    control('1:skill:kuragari_ward:nio').click();assert.equal(g.save(),before);
    assert.equal(control('execute').textContent,'実行');control('execute').click();
    assert.equal(intents.length,1);assert.equal(intents[0].action,'skill');assert.equal(intents[0].actor,'nio');
    assert.equal(s.actors.nio.mp,mp-3);assert.equal(l.effect,'ward');
    assert.equal(root.querySelector('[data-focus="lamp:execute"]'),null);
    assert.doesNotMatch(get('.lamp-dialog').textContent,/アダの松明/);
  });
});
