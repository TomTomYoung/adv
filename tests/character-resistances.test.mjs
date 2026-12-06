import test from 'node:test';
import assert from 'node:assert/strict';
import {classicTestData,newGame} from './helpers.mjs';
import {installDOM} from './view-dom.mjs';
import {projectActorResistances} from '../src/application/character-resistances.js';
import {projectGame} from '../src/application/projection.js';
import {replaceView} from '../src/view/view-layout.js';
import {DAMAGE_ELEMENTS} from '../src/core/damage-components.js';
import {addBuff} from '../src/core/buffs.js';
import {applyGuard} from '../src/core/battle-turns.js';
import {applySkill} from '../src/core/battle.js';

function game(){return newGame(42,structuredClone(classicTestData));}
function battle(g){
  g.startBattle('wild_pair_1',{win:[],lose:[],escape:[]},{battleMode:'classic',manualTurns:true,naturalPreemptive:false});
  g.data.system.criticalRate=0;g.random=()=>.99;
  return g.state.actors.ada;
}
const rates=profile=>Object.fromEntries(profile.elements.map(element=>[element.id,element.rate]));

test('profiles always include all ten damage attributes and the separate job damage modifier',()=>{
  const g=game(),saved=g.save(),model=projectGame(g),ada=model.party.find(actor=>actor.id==='ada');
  assert.deepEqual(ada.resistances.elements.map(element=>element.id),DAMAGE_ELEMENTS);
  assert.ok(ada.resistances.elements.every(element=>element.rate===1));
  assert.equal(ada.resistances.damageTaken,g.data.jobs[g.state.actors.ada.job].passives.damageTaken??1);
  assert.deepEqual(ada.resistances.statusImmunities,[]);
  assert.deepEqual(ada.resistances.conditional,[]);
  assert.deepEqual(model.roster.find(actor=>actor.id==='ada').resistances,ada.resistances);
  assert.ok(model.roster.every(actor=>actor.resistances.elements.length===10));
  assert.equal(g.save(),saved);
});

test('intrinsic and runtime resistance preserve immunity, weakness and explicit empty status immunity',()=>{
  const g=game(),a=g.state.actors.ada;
  g.data.actors.ada.resist={magic:0,fire:.5,earth:2};g.data.actors.ada.statusImmune=['poison'];
  g.data.items[a.equipment.armor].resist={fire:.1};
  let profile=projectActorResistances(g,'ada');
  assert.deepEqual(rates(profile),{physical:1,magic:0,fire:.5,ice:1,lightning:1,water:1,light:1,earth:2,wind:1,dark:1});
  assert.deepEqual(profile.statusImmunities,[{id:'poison',name:g.data.statuses.poison.name}]);
  a.resist={fire:.25};a.statusImmune=[];
  profile=projectActorResistances(g,'ada');
  assert.equal(rates(profile).fire,.25);assert.equal(rates(profile).magic,0);assert.equal(rates(profile).earth,2);
  assert.deepEqual(profile.statusImmunities,[]);
});

test('effective element rates use the strongest active buff and current wet and oil effects',()=>{
  const g=game(),a=battle(g),d=g.data;
  d.actors.ada.resist={physical:.5,magic:0,fire:2,ice:.75};
  d.buffs.profile_weak={id:'profile_weak',name:'弱い護り',turns:3,stats:{},resist:{physical:.8,fire:.5,ice:.8}};
  d.buffs.profile_strong={id:'profile_strong',name:'強い護り',turns:3,stats:{},resist:{physical:.6,fire:.25,ice:.5}};
  d.buffs.profile_expired={id:'profile_expired',name:'期限切れ',turns:3,stats:{},resist:{physical:0,fire:0}};
  for(const id of ['profile_weak','profile_strong','profile_expired'])addBuff(g,id,a,a,null);
  g.state.battle.buffs.find(entry=>entry.id==='profile_expired').remaining=0;
  addBuff(g,'profile_expired',g.state.actors.sera,a,null);
  a.statuses=['wet','oiled'];a.statusLevels={wet:2};
  const saved=g.save(),profile=projectActorResistances(g,'ada'),values=rates(profile);
  assert.equal(values.physical,.3);assert.equal(values.magic,0);assert.equal(values.fire,1);
  assert.equal(values.ice,.5625);assert.equal(values.lightning,1.5);
  const fire=profile.elements.find(element=>element.id==='fire');
  assert.equal(fire.buffRate,.25);assert.equal(fire.statusRate,2);
  assert.deepEqual(fire.sources.map(source=>source.name),['固有耐性','強い護り','油状態']);
  assert.equal(g.save(),saved);
  const source=g.state.battle.enemies[0];
  for(const element of ['physical','magic','ice','lightning','fire']){
    a.hp=g.stats('ada').hp;
    const before=a.hp;
    applySkill(g,source,a,{name:'耐性確認',target:'enemy',effects:[{type:'damage',amount:30,components:[{element,weight:1}],powerType:'magic'}]},null,true,null,false);
    assert.equal(before-a.hp,values[element]===0?0:Math.max(1,Math.floor(30*values[element]*profile.damageTaken)),element);
  }
  assert.ok(!a.statuses.includes('oiled'));
  assert.equal(rates(projectActorResistances(g,'ada')).fire,.5);
});

test('suppressed buffs and statuses do not appear as active resistance or protection',()=>{
  const g=game(),d=g.data;
  const dungeon=Object.values(d.dungeons).find(dungeon=>Object.values(dungeon.systems).some(system=>system.use==='suppression_zone'));
  const zone=Object.values(dungeon.systems).find(system=>system.use==='suppression_zone');
  zone.statuses.push('wet','oiled','water_ward','aegis_ward','smokescreen');zone.buffs.push('exp_magic80','exp_parry70');
  const point=zone.cells[0];g.teleport(point.map,point.x,point.y);
  const a=battle(g);a.statuses=['wet','oiled','water_ward','aegis_ward','smokescreen'];a.statusLevels={wet:3};
  addBuff(g,'exp_magic80',a,a,null);addBuff(g,'exp_parry70',a,a,null);
  const saved=g.save(),profile=projectActorResistances(g,'ada');
  assert.ok(profile.elements.every(element=>element.rate===1));
  assert.deepEqual(profile.conditional,[]);assert.equal(g.save(),saved);
});

test('guard, one-hit protection and status immunity stay visible without consuming or becoming permanent rates',()=>{
  const g=game(),a=battle(g);
  a.statuses=['water_ward','aegis_ward','smokescreen'];a.statusImmune=['poison','bleeding'];
  addBuff(g,'exp_parry80',a,a,null);addBuff(g,'exp_parry70',a,a,null);applyGuard(g.state.battle,a,2);
  const saved=g.save(),profile=projectActorResistances(g,'ada');
  assert.ok(profile.elements.every(element=>element.rate===1));
  assert.equal(profile.conditional.find(defense=>defense.id==='guarded').rate,.25);
  assert.equal(profile.conditional.find(defense=>defense.id==='physical_hit').rate,.7);
  for(const id of ['water_ward','aegis_ward','smokescreen'])assert.ok(profile.conditional.some(defense=>defense.id===id));
  assert.deepEqual(profile.statusImmunities.map(status=>status.id),['poison','bleeding']);
  assert.equal(g.save(),saved);
});

for(const layout of ['scene','classic']){
  test(`${layout}: town and party parameter pages show labeled resistance, weakness and immunity`,()=>{
    const dom=installDOM(),g=game();let view;
    try{
      g.data.actors.ada.resist={magic:0,fire:.5,ice:2};g.data.actors.ada.statusImmune=['poison'];
      view=replaceView(null,layout,dom.root,()=>{throw Error('reading a profile must not dispatch');},{status(){},soundEnabled:()=>false,effectsMode:()=> 'off'});
      const saved=g.save();
      for(const [tab,context] of [['profile','town'],['party','party']]){
        view.profileActor='ada';view.profilePage='overview';view.partySelection={party:'ada'};view.partyPages={party:'overview'};view.tab=tab;view.render(projectGame(g));
        const profile=dom.root.querySelector(`[data-profile="${context}"]`),panel=profile.querySelector('.profile-resistances');
        assert.equal(panel.getAttribute('aria-label'),'アダの耐性');
        assert.equal(panel.querySelectorAll('[data-element]').length,10);
        assert.equal(panel.querySelector('[data-element="magic"] .profile-resistance-value').textContent,'0倍（無効）');
        assert.equal(panel.querySelector('[data-element="fire"] .profile-resistance-value').textContent,'0.5倍（半減）');
        assert.equal(panel.querySelector('[data-element="ice"] .profile-resistance-value').textContent,'2倍（弱点）');
        assert.equal(panel.querySelector('[data-element="physical"] .profile-resistance-value').textContent,'1倍（等倍）');
        assert.match(panel.textContent,/被ダメージ倍率/);assert.match(panel.textContent,/職業の被ダメージ補正/);assert.match(panel.textContent,/別に計算/);
        assert.equal(panel.querySelector('.profile-status-immunities').textContent,g.data.statuses.poison.name);
      }
      assert.equal(g.save(),saved);
    }finally{view?.destroy();dom.restore();}
  });
  test(`${layout}: display rounding cannot turn a small resistance difference into immunity or neutrality`,()=>{
    const dom=installDOM(),g=game();let view;
    try{
      g.data.actors.ada.resist={magic:.99999,fire:1.00001,ice:.00001,lightning:.9999999999,water:.0000000001,light:5e-17,earth:0,wind:1.0000000001,dark:.8123456};
      view=replaceView(null,layout,dom.root,()=>{throw Error('reading a profile must not dispatch');},{status(){},soundEnabled:()=>false,effectsMode:()=> 'off'});
      view.profileActor='ada';view.tab='profile';view.render(projectGame(g));
      const panel=dom.root.querySelector('.profile-resistances'),value=element=>panel.querySelector(`[data-element="${element}"] .profile-resistance-value`).textContent;
      assert.equal(value('fire'),'1.00001倍（弱点）');
      assert.equal(value('ice'),'0.00001倍（99.999%軽減）');
      assert.equal(value('magic'),'0.99999倍（0.001%軽減）');
      assert.equal(value('lightning'),'0.9999999999倍（0.00000001%軽減）');
      assert.equal(value('water'),'0.0000000001倍（99.99999999%軽減）');
      assert.equal(value('light'),'5e-17倍（100%未満の軽減）');
      assert.equal(value('wind'),'1.0000000001倍（弱点）');
      assert.equal(value('earth'),'0倍（無効）');assert.equal(value('physical'),'1倍（等倍）');
      assert.equal(value('dark'),'0.8123倍（18.7654%軽減）');
      assert.equal(panel.querySelector('[data-element="fire"] .profile-resistance-sources').textContent,'固有耐性 1.00001倍');
    }finally{view?.destroy();dom.restore();}
  });
}
