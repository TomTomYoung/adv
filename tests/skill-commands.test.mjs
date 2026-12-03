import test from 'node:test';
import assert from 'node:assert/strict';
import {skillCommand,skillCommandFields,skillCommandGroups,skillCommandErrors} from '../src/core/skill-commands.js';
import {abilityCategory} from '../src/core/ability-category.js';
import {statusAbilityReason} from '../src/core/status-effects.js';
import {gridTestData as base,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {xpThreshold} from '../src/core/progression.js';
import {projectGame} from '../src/application/projection.js';
import {installDOM} from './view-dom.mjs';
import {replaceView} from '../src/view/view-layout.js';
import {handleGameKey} from '../src/view/keyboard.js';

function commandData(){
  const data=structuredClone(base);
  data.jobProfile.commandGroups={...data.jobProfile.commandGroups,sword_arts:{name:'剣技',order:10},magic:{name:'魔法',order:40},song:{name:'歌',order:20},unlearned:{name:'奥義',order:30}};
  data.jobProfile.personalCommands={...data.jobProfile.personalCommands,ada:{id:'ada_water',name:'水技',order:60},il:{id:'il_secrets',name:'秘術',order:60}};
  data.jobs.warrior.commandGroups=['sword_arts','magic','unlearned'];
  data.jobs.mage.commandGroups=['magic'];
  data.jobs.bard.commandGroups=['song'];
  for(const grant of data.jobs.warrior.grants)if(grant.api==='battle.skill')grant.commandGroup='sword_arts';
  for(const id of ['water_wall','water_edge','water_bash','twin_thunder'])delete data.skills[id].commandGroup;
  data.skills.fire.commandGroup='magic';
  data.jobs.warrior.grants.push({skill:'fire',level:1,api:'battle.skill',target:'enemy',maxTargets:1,lifetime:'equipped',commandGroup:'magic'});
  return data;
}
const stateFor=job=>({actors:{ada:{job},il:{job}}});

test('command definitions validate reserved/unknown references, duplicate personal IDs and malformed descriptors',()=>{
  const valid={actors:{ada:{},nio:{}},jobProfile:{commandGroups:{sword_arts:{name:'剣技',order:20}},personalCommands:{ada:{id:'personal_ada',name:'水技'}}},jobs:{warrior:{commandGroups:['sword_arts'],grants:[{commandGroup:'sword_arts'}]}},skills:{power:{commandGroup:'sword_arts'}}};
  assert.deepEqual(skillCommandErrors(valid),[]);
  for(const change of [
    data=>{data.jobProfile.commandGroups.items={name:'予約項'};},
    data=>{data.jobProfile.commandGroups.sword_arts.order=1.5;},
    data=>{data.jobProfile.personalCommands.nio={id:'personal_ada',name:'秘技'};},
    data=>{data.jobProfile.personalCommands.ada.extra=true;},
    data=>{data.jobs.warrior.commandGroups=['missing'];},
    data=>{data.jobs.warrior.grants[0].commandGroup='missing';},
    data=>{data.skills.power.commandGroup='missing';},
    data=>{data.jobs.warrior=null;}
  ]){const data=structuredClone(valid);change(data);assert.ok(skillCommandErrors(data).length);}
  assert.deepEqual(skillCommandErrors({jobs:{warrior:{grants:[]}},skills:{}}),[]);
});

test('command placement is separate from acquisition, equipment and mechanical magic category',()=>{
  const data=commandData(),state=stateFor('warrior');
  data.skills.weapon_example={...data.skills.power,commandGroup:'sword_arts',weaponTypes:['sword'],equippedItem:'iron_sword'};
  const saved=JSON.stringify([data,state]);
  assert.equal(skillCommand(data,state,'ada','weapon_example').id,'sword_arts');
  assert.equal(skillCommand(data,state,'ada','weapon_example',{grant:{commandGroup:'magic'}}).id,'magic');
  assert.equal(skillCommand(data,state,'ada','weapon_example',{grant:{commandGroup:'ada_water'}}).name,'水技');
  assert.deepEqual(data.skills.weapon_example.weaponTypes,['sword']);
  assert.equal(data.skills.weapon_example.equippedItem,'iron_sword');
  assert.equal(skillCommand(data,state,'ada','attack'),null);
  assert.equal(skillCommand(data,state,'ada','guard'),null);
  assert.equal(JSON.stringify([data,state]),saved);
  assert.equal(skillCommand(data,state,'ada','fire',{grant:{commandGroup:'sword_arts'}}).id,'sword_arts');
  assert.equal(abilityCategory('fire'),'magic');
  data.statuses.command_silence={name:'沈黙',blockedActions:['magic']};
  const actor={statuses:['command_silence']};
  assert.match(statusAbilityReason(data,state,actor,'fire'),/魔法/);
  assert.equal(statusAbilityReason(data,state,actor,'power'),'');
});

test('personal commands survive a job change and a spell may live in a personal command',()=>{
  const data=commandData(),state=stateFor('warrior');
  assert.equal(skillCommand(data,state,'ada','water_bash').name,'水技');
  state.actors.ada.job='mage';
  assert.equal(skillCommand(data,state,'ada','water_bash').id,'ada_water');
  assert.equal(skillCommand(data,state,'il','twin_thunder').id,'il_secrets');
  assert.equal(abilityCategory('twin_thunder'),'magic');
  assert.equal(skillCommand(data,state,'ada','fire').id,'magic');
});

test('a learned weapon skill uses its available grant instead of an unmet class grant for command placement',()=>{
  const data=commandData(),id='weapon_sword_cut';
  data.jobs.warrior.grants.push({skill:id,level:1,classLevel:2,api:'battle.skill',target:data.skills[id].target,maxTargets:1,lifetime:'equipped',commandGroup:'unlearned'});
  const game=new GameEngine(data,97);drain(game);
  const actor=game.state.actors.ada;actor.learnedSkills=[id];
  const command=()=>projectGame(game).party.find(actor=>actor.id==='ada').skills.find(skill=>skill.id===id).commandGroup;
  const before=game.save();
  assert.equal(command(),'sword_arts');
  assert.equal(game.save(),before);
  actor.classBattles.warrior=data.jobProfile.classProgression.battleThresholds[1];
  assert.equal(command(),'unlearned');
});

test('declared class and personal commands remain visible when empty and unavailable known skills remain grouped',()=>{
  const data=commandData(),state=stateFor('warrior');
  const skills=[{id:'attack'},...['power','water_bash'].map(id=>({id,...skillCommandFields(data,state,'ada',id),enabled:false}))];
  const groups=skillCommandGroups(data,state,'ada',skills);
  assert.deepEqual(groups.map(group=>group.name),['剣技','奥義','魔法','水技']);
  assert.deepEqual(groups.find(group=>group.id==='sword_arts').skills,['power']);
  assert.deepEqual(groups.find(group=>group.id==='unlearned').skills,[]);
  assert.equal(groups.find(group=>group.id==='ada_water').available,false);
  assert.ok(groups.every(group=>group.declared));
  assert.ok(!groups.some(group=>group.skills.includes('attack')));
  const repeated=skillCommandGroups(data,state,'ada',[skills[1],skills[1]]);
  assert.deepEqual(repeated.find(group=>group.id==='sword_arts').skills,['power']);
});

function commandGame(mode='classic'){
  const data=commandData(),game=new GameEngine(data,97);drain(game);
  game.award(0,xpThreshold(data,3),['ada']);
  game.state.actors.ada.classBattles={warrior:1000};
  game.startBattle('wild_pair_1',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true,naturalPreemptive:false});
  const battle=game.state.battle;
  delete battle.preemptive;
  battle.turnQueue=[...game.state.members.map(id=>'actor:'+id),...battle.enemies.map(enemy=>'enemy:'+enemy.instance)];battle.turnIndex=0;battle.acted=[];
  if(mode==='grid'){
    const place=(key,pos)=>{const other=Object.entries(battle.grid.positions).find(([id,p])=>id!==key&&p.x===pos.x&&p.y===pos.y);if(other)battle.grid.positions[other[0]]=battle.grid.positions[key];battle.grid.positions[key]=pos;};
    place('actor:ada',{x:2,y:3});place('enemy:enemy_0',{x:2,y:2});
  }
  return game;
}
function screen(layout,game){
  const dom=installDOM(),intents=[];let view;
  const dispatch=intent=>{intents.push(intent);const result=game.dispatch(intent);view.render(projectGame(game));return result;};
  view=replaceView(null,layout,dom.root,dispatch,{status(){},menu(){},help(){},soundEnabled:()=>false,effectsMode:()=> 'off'});
  view.render(projectGame(game));
  const element=key=>dom.root.querySelector(`[data-focus="${key}"]`);
  const click=key=>{const el=element(key);assert.ok(el,key);assert.ok(!el.disabled,key);el.focus();el.click();};
  const key=key=>handleGameKey({key,preventDefault(){}},{view,model:view.model,dispatch});
  return {...dom,game,intents,view,element,click,key,close(){view.destroy();dom.restore();}};
}

for(const layout of ['classic','scene'])for(const mode of ['classic','frontline','grid'])test(`${layout}/${mode}: class, magic and personal top-level commands support keyboard, mouse, back and one committed action`,()=>{
  const c=screen(layout,commandGame(mode));try{
    const saved=c.game.save(),group=c.view.model.battle.commandGroups.find(group=>group.id==='ada_water');
    assert.deepEqual(group.skills,['water_wall','water_edge','water_bash']);
    for(const id of ['sword_arts','magic','ada_water'])assert.ok(!c.element('battle-menu:'+id).disabled);
    assert.ok(c.element('battle-menu:unlearned').disabled);
    assert.equal(c.element('battle-menu:unlearned').title,'まだ習得していません。');
    assert.equal(c.element('battle-menu:skills'),null);
    c.element('battle-menu:ada_water').focus();c.key('Enter');
    assert.equal(c.root.querySelector('.battle-actions').getAttribute('aria-label'),'水技');
    assert.equal(c.element('skill:fire'),null);assert.equal(c.element('skill:power'),null);
    c.click('skill:water_bash');assert.ok(c.view.pendingBattleAction);assert.equal(c.game.save(),saved);
    c.key('Escape');assert.equal(c.document.activeElement.dataset.focus,'skill:water_bash');assert.equal(c.view.battleMenu,'ada_water');
    c.key('Escape');assert.equal(c.document.activeElement.dataset.focus,'battle-menu:ada_water');assert.equal(c.view.battleMenu,null);assert.equal(c.game.save(),saved);
    c.click('battle-menu:sword_arts');c.click('skill:power');
    if(mode==='grid'){
      const choice=c.view.model.battle.skills.find(skill=>skill.id==='power').choices.find(choice=>choice.enabled);
      assert.ok(choice);c.click('grid:choice:'+choice.id);assert.equal(c.intents.length,0);c.click('grid:confirm');
    }else c.click(mode==='frontline'?'front:choice:enemy:enemy_0':'target:enemy_0');
    assert.equal(c.intents.length,1);assert.equal(c.intents[0].skill,'power');
    assert.equal(c.view.pendingBattleAction,null);assert.equal(c.view.battleMenu,null);
    assert.notEqual(c.game.save(),saved);
  }finally{c.close();}
});

for(const layout of ['classic','scene'])test(`${layout}: unavailable skills expose reasons while empty commands stay disabled`,()=>{
  const game=commandGame();game.state.actors.ada.mp=0;const c=screen(layout,game);try{
    const saved=game.save();assert.ok(!c.element('battle-menu:ada_water').disabled);c.click('battle-menu:ada_water');
    assert.ok(c.element('skill:water_bash').disabled);assert.match(c.root.querySelector('.battle-skill-reason').textContent,/MP/);
    assert.equal(c.element('skill:water_bash').getAttribute('aria-describedby'),'battle-skill-reason-water_bash');
    assert.equal(game.save(),saved);assert.equal(c.intents.length,0);c.key('Escape');
    assert.equal(c.document.activeElement.dataset.focus,'battle-menu:ada_water');
  }finally{c.close();}
});

for(const layout of ['classic','scene'])test(`${layout}: changed actor/job command context discards a stale submenu and pending target`,()=>{
  const c=screen(layout,commandGame());try{
    c.click('battle-menu:ada_water');c.click('skill:water_bash');assert.ok(c.view.pendingBattleAction);
    const changed=structuredClone(c.view.model);changed.party.find(actor=>actor.id==='ada').job='bard';
    changed.battle.skills=changed.battle.skills.filter(skill=>['attack','guard'].includes(skill.id));
    changed.battle.commandGroups=[{id:'song',name:'歌',order:10,skills:[],available:false,declared:true}];
    c.view.render(changed);
    assert.equal(c.view.pendingBattleAction,null);assert.equal(c.view.battleMenu,null);assert.equal(c.view.gridChoice,null);
    assert.ok(c.element('battle-menu:song').disabled);assert.equal(c.element('skill:water_bash'),null);assert.equal(c.intents.length,0);
  }finally{c.close();}
});

test('profile projection names class progression separately and retains detached mechanical categories',()=>{
  const game=commandGame(),before=game.save(),model=projectGame(game),ada=model.party.find(actor=>actor.id==='ada');
  assert.equal(ada.classLevel,10);assert.equal(ada.classBattles,1000);
  assert.equal(ada.skills.find(skill=>skill.id==='fire').category,'magic');
  assert.equal(ada.skills.find(skill=>skill.id==='water_bash').commandName,'水技');
  assert.ok(ada.weaponProficiencies.some(entry=>entry.type==='sword'));
  model.battle.commandGroups.find(group=>group.id==='ada_water').skills.length=0;
  assert.ok(projectGame(game).battle.commandGroups.find(group=>group.id==='ada_water').skills.length>0);
  assert.equal(game.save(),before);
});
