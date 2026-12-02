import test from 'node:test';
import assert from 'node:assert/strict';
import {frontlineTestData as data} from './helpers.mjs';
import {testerPreset,createTesterEngine,testerCurrentUnit,createSkeletonTrial} from '../src/application/battle-tester-model.js';
import {frontPosition,frontlineUnits,prepareFrontlineRound,frontlineMovePlan,frontlineDefinitionErrors} from '../src/core/battle-frontline.js';
import {battleAlive,frontlineState,frontlineRows,knockbackFrontline,syncFrontlineDefeats} from '../src/core/frontline-lifecycle.js';
import {battleSkillPlan,applySkill} from '../src/core/battle.js';
import {validateSave} from '../src/core/save.js';
import {projectGame} from '../src/application/projection.js';
import {skillDefinitionErrors} from '../src/core/job-validation.js';
import {frontlineTargetingErrors} from '../src/core/frontline-targeting.js';
const setup=(name='ranks',change=()=>{},options)=>{const c=testerPreset(data,name);change(c);return createTesterEngine(data,c,options);};
const round=g=>{const r=g.state.battle.round;for(let i=0;i<80&&g.state.battle?.round===r;i++)assert.ok(g.dispatch({type:'battle.step'}));};
const cast=(g,skill,target)=>g.dispatch({type:'battle',action:'skill',skill,target});
const roundtrip=g=>{const saved=g.save();assert.deepEqual(validateSave(JSON.parse(saved),g.data),[]);g.load(saved);assert.equal(g.save(),saved);};
const state=(g,key)=>frontlineState(g.state,frontlineUnits(g.state).find(u=>(u.instance?'enemy:'+u.instance:'actor:'+u.id)===key));

test('a full downed allied front stays in place with all five lanes preserved',()=>{
 const g=setup('body_retreat'),f=g.state.battle.frontline,ids=g.state.members;
 const turns=f.events.filter(e=>e.type==='advance'&&e.side==='allies');
 assert.deepEqual(turns,[]);round(g);
 for(const [lane,id] of ids.slice(0,5).entries()){
  assert.equal(state(g,'actor:'+id),'down');
  assert.deepEqual(f.positions['actor:'+id],{depth:0,lane});
 }
 assert.deepEqual(f.positions['actor:'+ids[5]],{depth:1,lane:0});
 assert.deepEqual(f.removed,{});assert.equal(f.rows,2);roundtrip(g);
});
test('the skeleton trial rotates twice, then revives both front guards in the middle',()=>{
 const g=createSkeletonTrial(data,'frontline'),b=g.state.battle,[sword,shield,bow]=b.enemies;
 b.manualTurns=true;
 sword.hp=0;shield.hp=0;syncFrontlineDefeats(g);round(g);
 const turns=b.frontline.events.filter(e=>e.type==='advance'&&e.side==='enemies');
 assert.deepEqual(turns.map(e=>e.step),[1,2]);
 assert.deepEqual(turns.map(e=>b.enemies.map(u=>e.positions['enemy:'+u.instance].depth)),[[2,2,1],[1,1,0]]);
 assert.deepEqual(b.enemies.map(u=>frontPosition(g.state,u).lane),[2,1,2]);
 roundtrip(g);round(g);round(g);
 for(const u of g.state.battle.enemies.slice(0,2)){assert.ok(u.hp>0);assert.equal(frontPosition(g.state,u).depth,1);}
 assert.equal(frontPosition(g.state,bow).depth,0);roundtrip(g);
});
test('a rotation moves tethered partners together and triggers advance reactions only for survivors',()=>{
 const g=setup('ranks',c=>{
  c.enemies=c.enemies.slice(0,3);
  c.enemies.forEach((u,i)=>{u.depth=i;u.lane=1;u.remain=true;});
  c.enemies[2].id=Object.values(data.enemies).find(e=>e.habits?.includes('thread_tether')).id;
 });
 const b=g.state.battle,[fallen,middle,tether]=b.enemies;
 fallen.hp=0;tether.tactics.link=middle.instance;
 b.round++;const reactions=[];
 prepareFrontlineRound(g,u=>reactions.push(u));
 assert.deepEqual(reactions,[middle,tether]);assert.equal(tether.tactics.link,undefined);
 assert.deepEqual(b.enemies.map(u=>frontPosition(g.state,u)),[{depth:2,lane:1},{depth:0,lane:1},{depth:1,lane:1}]);
});
test('a living front holds its rank and rear casualties can be revived in place',()=>{
 const g=setup('revive_expand'),f=g.state.battle.frontline,ids=g.state.members,rear=g.state.actors[ids[5]];
 assert.equal(f.rows,2);assert.equal(f.events.filter(e=>e.type==='advance'&&e.side==='allies').length,0);
 const original={...frontPosition(g.state,rear)};
 assert.equal(original.depth,1);assert.equal(state(g,'actor:'+rear.id),'down');
 assert.ok(cast(g,'lab_revive','actor:'+rear.id));
 assert.ok(rear.hp>0);assert.deepEqual(frontPosition(g.state,rear),original);
 round(g);assert.ok(cast(g,'lab_corpse_mp','actor:'+ids[2]));assert.equal(state(g,'actor:'+ids[2]),'down');
 roundtrip(g);
});
test('retreat requires another living ally; rejection spends no RNG, MP, slot or state',()=>{
 const g=setup('rear_only',c=>c.allies[0].depth=0),before=g.save();assert.equal(frontlineRows(g.state),2);
 for(const depth of [1,2]){assert.equal(g.dispatch({type:'battle',action:'move',to:{depth}}),false);assert.equal(g.state.battle.turnIndex,0);}
 // Rejection may set a user notice, but no battle or resource fields change.
 assert.deepEqual(g.state.battle,JSON.parse(before).state.battle);assert.equal(g.state.rng,JSON.parse(before).state.rng);
 assert.ok(frontlineMovePlan(g.state,g.state.battle.enemies[0],{depth:2}).ok);
});
test('a push from the allied front enters the rear; the next push hits the edge',()=>{
 const g=setup('ranks'),u=g.state.actors[g.state.members[1]],hp=u.hp;
 assert.equal(frontlineRows(g.state),2);
 assert.equal(knockbackFrontline(g,u,{distance:1,collisionDamage:25}),0);
 assert.equal(frontPosition(g.state,u).depth,1);assert.equal(u.hp,hp);
 assert.equal(knockbackFrontline(g,u,{distance:1,collisionDamage:25}),25);
 assert.equal(frontPosition(g.state,u).depth,1);assert.equal(u.hp,hp-25);roundtrip(g);
});
test('knockback collides with bodies or objects, never displacing or damaging the blocker',()=>{
 for(const kind of ['body','object']){const g=setup('ranks',c=>{c.enemies=c.enemies.slice(0,2);c.enemies[0].lane=0;c.enemies[1].lane=kind==='body'?0:4;c.enemies[1].depth=1;c.enemies[1].remain=true;c.enemies[1].down=kind==='body';if(kind==='object')c.objects=[{id:'rock',side:'enemies',depth:1,lane:0}];});
 const [u,other]=g.state.battle.enemies,old={...frontPosition(g.state,other)},hp=other.hp;
 assert.equal(knockbackFrontline(g,u,{distance:2,collisionDamage:25}),25);assert.equal(frontPosition(g.state,u).depth,0);assert.deepEqual(frontPosition(g.state,other),old);assert.equal(other.hp,hp);
 assert.equal(g.state.battle.frontline.events.at(-1).collision.kind,kind==='body'?'unit':'object');roundtrip(g);}
});
test('enemy edge stays at three rows; reaching the rear is safe, pushing beyond it collides once',()=>{
 const g=setup('rear_only'),u=g.state.battle.enemies[0];assert.equal(knockbackFrontline(g,u,{distance:2,collisionDamage:25}),0);assert.equal(frontPosition(g.state,u).depth,2);
 assert.equal(knockbackFrontline(g,u,{distance:3,collisionDamage:25}),25);assert.equal(frontlineRows(g.state,true),3);
});
test('normal enemies are removed; designated enemies remain, retreat for survivors, and can be removed by a skill',()=>{
 const g=setup('zombies'),f=g.state.battle.frontline;assert.equal(state(g,'enemy:enemy_0'),'down');assert.equal(frontlineRows(g.state,true),3);assert.deepEqual(frontPosition(g.state,g.state.battle.enemies[0]),{depth:2,lane:0});
 assert.ok(cast(g,'lab_remove','enemy:enemy_0'));assert.equal(state(g,'enemy:enemy_0'),'removed');assert.equal(g.state.battle.enemies[0].hp,0);roundtrip(g);
 const normal=setup();normal.data.skills.lab_strike.effects=[{type:'damage',amount:9999}];assert.ok(cast(normal,'lab_strike','enemy:enemy_0'));assert.equal(state(normal,'enemy:enemy_0'),'removed');assert.equal(normal.state.battle.frontline.removed['enemy:enemy_0'],'defeated');roundtrip(normal);
 assert.ok(f.events.some(e=>e.type==='advance'&&e.side==='enemies'));
});
test('only down zombies remaining wins immediately, with no cleanup turn',()=>{
 const g=setup('ranks',c=>{c.enemies=c.enemies.slice(0,2);c.enemies.forEach(u=>u.remain=true);c.profile.area.shape='row';});
 const b=g.state.battle;g.data.skills.lab_strike.effects=[{type:'damage',amount:9999}];assert.ok(cast(g,'lab_strike','enemy:enemy_0'));assert.equal(g.state.battle,null);assert.ok(g.state.battleResult);assert.equal(b.round,1);assert.deepEqual(b.enemies.map(e=>e.hp),[0,0]);assert.deepEqual(b.frontline.removed,{});
});
test('direct removal preserves HP but removes turns, targeting, occupation and victory participation',()=>{
 const g=setup('ranks'),a=g.state.actors[g.state.members[1]],hp=a.hp;assert.ok(cast(g,'lab_exile','actor:'+a.id));assert.equal(a.hp,hp);assert.equal(state(g,'actor:'+a.id),'removed');assert.notEqual(testerCurrentUnit(g),'actor:'+a.id);assert.equal(battleSkillPlan(g,a.id,'guard','actor:'+a.id).ok,false);roundtrip(g);
 const b=g.state.battle;g.data.skills.lab_remove.frontlineTargeting.area.shape='side_all';g.data.skills.lab_remove.frontlineTargeting.maxAffected=30;round(g);assert.ok(cast(g,'lab_remove','enemy:enemy_0'));assert.equal(g.state.battle,null);assert.ok(g.state.battleResult);assert.ok(b.enemies.every(e=>e.hp>0));assert.equal(a.hp,hp);
 assert.ok(!g.state.battleResult.levels.some(row=>row.actor===a.id));
});
test('enemy direct removal of final ally ends battle without a living-HP scheduling loop',()=>{
 const g=setup('rear_only');g.state.battle.enemies[0].ai=[{skill:'lab_remove',priority:1,target:'weakest'}];assert.ok(g.dispatch({type:'battle.step'}));assert.ok(g.dispatch({type:'battle.step'}));assert.equal(g.state.battle,null);assert.equal(g.state.records.losses,1);
});
test('sequential revival and down-only non-removal effects respect target state',()=>{
 const g=setup('revive_expand'),id=g.state.members[1];g.data.skills.lab_revive.frontlineTargeting.resolution='sequential';assert.ok(cast(g,'lab_revive','actor:'+id));assert.ok(g.state.actors[id].hp>0);assert.equal(g.state.battle.frontline.rows,2);
 assert.equal(battleSkillPlan(g,g.state.members[0],'lab_revive','actor:'+id).ok,false);
});
test('state and row projections are read-only and expose casualties in every rank',()=>{
 const g=setup('revive_expand'),before=g.save(),m=projectGame(g);assert.equal(m.battle.frontline.rows,2);assert.equal(m.battle.frontline.units.filter(u=>u.state==='down').length,5);assert.equal(g.save(),before);
});
test('lifecycle save fields reject corrupt rows, overlaps, removal identities and objects atomically',()=>{
 const g=setup('revive_expand');for(const mutate of [f=>f.rows=0,f=>f.removed.unknown='skill',f=>f.removed['actor:'+g.state.members[0]]='defeated',f=>f.objects=[{id:'x',side:'allies',depth:3,lane:0}],f=>f.positions['actor:'+g.state.members[1]]=f.positions['actor:'+g.state.members[0]]]){
 const save=JSON.parse(g.save());mutate(save.state.battle.frontline);const before=g.save();assert.throws(()=>g.load(JSON.stringify(save)));assert.equal(g.save(),before);}
});
test('an old shortened battle reloads with two rows without restoring departures or replaying turns',()=>{
 const g=setup('revive_expand'),save=JSON.parse(g.save()),f=save.state.battle.frontline;
 f.rows=1;const rear=g.state.members[5];f.removed['actor:'+rear]='shrink';
 const expected=structuredClone(save);expected.state.battle.frontline.rows=2;
 g.load(JSON.stringify(save));assert.deepEqual(JSON.parse(g.save()),expected);roundtrip(g);
 const invalid=structuredClone(save);delete invalid.state.battle.frontline.removed['actor:'+rear];
 assert.throws(()=>g.load(JSON.stringify(invalid)));
});
test('old same-version Frontline save gains lifecycle without replay, moving only an overlapping body',()=>{
 const g=setup('ranks'),save=JSON.parse(g.save()),f=save.state.battle.frontline;delete f.rows;delete f.removed;delete f.objects;
 const [a,b]=save.state.members;save.state.actors[b].hp=0;f.positions['actor:'+b]={...f.positions['actor:'+a]};const serial=f.eventSerial,queue=structuredClone(save.state.battle.turnQueue);g.load(JSON.stringify(save));assert.equal(g.state.battle.frontline.rows,2);assert.equal(g.state.battle.frontline.eventSerial,serial);assert.deepEqual(g.state.battle.turnQueue,queue);assert.notDeepEqual(frontPosition(g.state,g.state.actors[a]),frontPosition(g.state,g.state.actors[b]));roundtrip(g);
});
test('new effect and definition validation rejects ambiguous or invalid targeting and collision values',()=>{
 const g=setup();assert.deepEqual(skillDefinitionErrors(g.data,g.data.skills.lab_push),[]);assert.ok(skillDefinitionErrors(g.data,{...g.data.skills.lab_push,effects:[{type:'frontline_knockback',distance:0,collisionDamage:25}]}).length);
 assert.ok(frontlineTargetingErrors({...g.data.skills.lab_remove.frontlineTargeting,targetStates:['removed']}).length);assert.ok(frontlineDefinitionErrors({...g.data,enemies:{bad:{frontlineDefeat:'zombie'}}}).length);
});
test('both tester engines share initial bodies, removal and rotation results before automatic turns',()=>{
 for(const preset of ['body_retreat','revive_expand','zombies']){const manual=setup(preset),normal=setup(preset,()=>{},{manualTurns:false});assert.deepEqual(projectGame(manual).battle.frontline.units,projectGame(normal).battle.frontline.units);assert.equal(frontlineRows(manual.state),frontlineRows(normal.state));roundtrip(normal);}
});

test('old middle and rear parties load into two ranks without replaying the enemy turn',()=>{
 const g=setup('ranks'),saved=JSON.parse(g.save()),s=saved.state,f=s.battle.frontline;
 f.rows=3;f.positions['actor:ada']={lane:2,depth:1};f.positions['actor:nio']={lane:2,depth:2};
 s.partyFrontlineFormation={ada:{lane:2,depth:1},nio:{lane:2,depth:2}};
 const oldQueue=structuredClone(s.battle.turnQueue),events=structuredClone(f.events),enemy={...f.positions['enemy:enemy_2']};
 g.load(JSON.stringify(saved));
 assert.deepEqual(g.state.partyFrontlineFormation,{ada:{lane:2,depth:1},nio:{lane:1,depth:1}});
 assert.deepEqual(frontPosition(g.state,g.state.actors.nio),{lane:1,depth:1});
 assert.deepEqual(g.state.battle.frontline.positions['enemy:enemy_2'],enemy);
 assert.deepEqual(g.state.battle.turnQueue,oldQueue);assert.deepEqual(g.state.battle.frontline.events,events);roundtrip(g);
});
