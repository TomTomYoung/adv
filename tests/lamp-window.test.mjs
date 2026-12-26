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
    control('1:fuel').click();assert.equal(s.inventory.torch,stock-1);assert.equal(l.fuel,l.capacity);
    assert.equal(control('1:fuel').disabled,true);
    control('1:guard').click();assert.equal(l.guard,1);
    control('1:switch').click();assert.equal(l.lit,false);assert.equal(l.guard,undefined);
    assert.equal(document.activeElement,control('1:switch'));
    control('1:switch').click();assert.equal(l.lit,true);assert.equal(s.inventory.flint,1);
    assert.equal(get('.lamp-brightness').textContent,get('.map-light-row').children[0].textContent);
    key('Escape');assert.equal(root.querySelector('.lamp-dialog'),null);
    assert.equal(view.blocksGameInput(),false);assert.equal(document.activeElement,get('.map-lamps'));
  });
});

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
    get('.map-lamps').click();control('2:transfer').click();control('2:to:ada').click();
    assert.equal(b.owner,'ada');control('2:fuel').click();assert.deepEqual([a.fuel,b.fuel],[17,90]);
    control('2:transfer').click();control('2:to:nio').click();
    assert.deepEqual([a.owner,b.owner],['ada','nio']);
    assert.equal(g.dispatch(intents.at(-1)),false);
    assert.equal(a.owner,'ada');
    control('2:switch').click();control('2:guard').click();control('2:transfer').click();control('2:to:shared').click();
    assert.deepEqual([b.lit,b.guard,b.owner],[false,undefined,'shared']);
  });
  g.load(g.save());assert.deepEqual(g.state.personalLights.map(l=>[l.owner,l.fuel]),[['ada',17],['shared',90]]);
});

for(const map of ['region_2_f1','kagaribi_f2'])test(map+': use only available reserve and leave bottles intact',()=>{
  const g=field(map),s=g.state,l=s.personalLights[0],stock=1;
  s.inventory.torch=stock;l.fuel=40;publishLamps(g.data,s);Object.assign(s.expedition,{managed:true,reserve:6});
  screen(g,'scene',({get,control})=>{
    get('.map-lamps').click();assert.match(control('1:fuel').textContent,/予備油/);
    control('1:fuel').click();
    assert.deepEqual([l.fuel,s.expedition.reserve,s.inventory.torch],[46,0,stock]);
    assert.match(control('1:fuel').textContent,/1瓶/);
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
    assert.match(get('.lamp-result').textContent,/普通の火/);
    control('1:special').click();
    assert.match(control('1:special-0').textContent,/種火を採る/);
    control('1:special-0').click();
    assert.match(get('.lamp-ember').textContent,/くらがり除けの火/);
    control('1:switch').click();
    control('2:special').click();
    assert.match(control('2:special-0').textContent,/種火を移す/);
    control('2:special-0').click();
    assert.deepEqual(s.personalLights.map(l=>l.lit),[false,true]);
    assert.equal(s.personalLights[1].effect,'ward');
    assert.match(get('.lamp-ember').textContent,/種火　なし/);
  });
});

test('a missing flint uses a scout and consuming a carried oil bottle updates its actual holder',()=>{
  const g=field(),s=g.state,l=s.personalLights[0];
  s.inventory.flint=0;l.fuel=33;l.lit=false;publishLamps(g.data,s);
  assert.ok(g.dispatch({type:'inventory.transfer',item:'torch',from:'shared',to:'nio',count:s.inventory.torch}));
  const bottles=s.carried.nio.torch;
  screen(g,'scene',({get,control,intents})=>{
    get('.map-lamps').click();assert.match(control('1:switch').textContent,/斥候/);
    control('1:switch').click();assert.ok(l.lit);
    control('1:fuel').click();assert.equal(intents.at(-1).source,'nio');
    assert.equal(s.carried.nio.torch,bottles-1);
  });
});

test('command slots keep their order when unavailable and cancel restores the same row',()=>{
  const g=field();g.give('hand_light',1);
  screen(g,'scene',({get,control,key,document,intents})=>{
    get('.map-lamps').click();
    const body=get('.lamp-body');
    const slots=()=>get('.lamp-body').querySelectorAll('.lamp-actions').map(a=>a.children.map(b=>b.dataset.lampAction));
    const order=['switch','guard','fuel','special','transfer'];
    assert.deepEqual(slots(),[order,order]);
    assert.ok(control('2:switch').disabled);
    for(const action of ['1:special','2:transfer']){
      body.scrollTop=41;
      control(action).click();assert.ok(body.inert);
      assert.equal(get('.lamp-picker').parentElement,body.parentElement);
      key('Escape');assert.ok(!body.inert);assert.equal(body.scrollTop,41);
      assert.equal(document.activeElement,control(action));
    }
    assert.deepEqual(intents,[]);
    control('1:guard').click();assert.ok(control('1:guard').disabled);assert.deepEqual(slots(),[order,order]);
    control('1:switch').click();assert.ok(control('1:guard').disabled);assert.deepEqual(slots(),[order,order]);
    control('2:transfer').click();control('2:to:ada').click();
    assert.ok(!control('2:switch').disabled);assert.deepEqual(slots(),[order,order]);
  });
});
