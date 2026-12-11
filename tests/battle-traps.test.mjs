import assert from 'node:assert/strict';
import test from 'node:test';
import {gridTestData as data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {applySkill,battleSkillPlan} from '../src/core/battle.js';
import {applyStatus,removeStatus,statusLevel} from '../src/core/status-effects.js';
import {applyGuard} from '../src/core/battle-turns.js';
import {unitKey} from '../src/core/buffs.js';
import {xpThreshold} from '../src/core/progression.js';
import {validateSave} from '../src/core/save.js';
import {recordDefeated} from '../src/core/records.js';
import {reviveBones} from '../src/core/feigned-death.js';
import {shiftingDungeonData} from '../src/core/shifting-dungeon.js';
import {setBattleTrap} from '../src/core/battle-traps.js';
import {beginFeedback} from '../src/core/feedback.js';
import {projectGame} from '../src/application/projection.js';
import {trapRoundEnd} from '../src/core/battle-trap-effects.js';
import {trapSkillChoices} from '../src/core/trap-skills.js';

const beetle='stone_beetle',slinger='goblin_5_slinger',trapper='goblin_5_trapper',dummy='kagaribi_soot_rat';
const follow={win:[],lose:[],escape:[]};
const pureElementSkill=(skill,element)=>({...skill,effects:skill.effects.map(effect=>
  effect.type==='damage'?{...effect,components:[{element,weight:1}]}:effect)});
function trial(mode,roster,skill='attack') {
  const d={...data,enemies:{...data.enemies},encounters:{...data.encounters,trial:{id:'trial',text:'罠の試験',enemies:roster,escape:true}}};
  d.enemies[dummy]={...d.enemies[dummy],stats:{hp:500,mp:50,str:28,vit:5,int:20,agi:4},ai:[{priority:0,skill,target:'random'}]};
  const g=new GameEngine(d,71);drain(g);
  g.award(0,xpThreshold(data,24-1),['nio']);
  for(const id of g.state.members)if(id!=='nio')g.state.actors[id].hp=0;
  g.startBattle('trial',follow,{battleMode:mode,manualTurns:true});
  g.random=()=>.75;return g;
}
// Keep the ordinary skill/AI entry points and target validation; select the next diagnostic turn.
function next(g,unit) {
  const s=g.state,b=s.battle;
  delete b.preemptive;b.acted=[];
  const keys=[...s.members.map(id=>s.actors[id]),...b.enemies].filter(u=>u.hp>0).map(unitKey);
  b.turnQueue=[unitKey(unit),...keys.filter(k=>k!==unitKey(unit))];b.turnIndex=0;
}
function nioCast(g,skill,target) {
  next(g,g.state.actors.nio);
  const id=target?(g.state.battle.mode==='classic'||!g.state.battle.mode?target.instance??target.id:unitKey(target)):undefined;
  assert.ok(g.dispatch({type:'battle',action:'skill',skill,target:id}),g.state.notice);
}
function enemyTurn(g,u) {next(g,u);assert.ok(g.dispatch({type:'battle.step'}));}
function reload(g) {
  const save=g.save();assert.deepEqual(validateSave(JSON.parse(save),g.data),[]);
  g.load(save);g.random=()=>.75;
}

test('ニオ自身とゴブリン罠師の習得段階が一致し、高位罠は低Lvで選べない',()=>{
  const g=new GameEngine(data,7);
  for(const level of [1,2,4,5,7,9,12,15,18,21,24]){
    g.award(0,xpThreshold(data,level-1)-g.state.actors.nio.xp,['nio']);
    const skills=trapSkillChoices(data,level);
    assert.deepEqual(new Set(g.skills('nio').filter(id=>id.startsWith('trap_'))),new Set(skills));
    assert.ok(!g.skills('ada').some(id=>id.startsWith('trap_')));
    assert.equal(skills.includes('trap_coffin'),level>=24);
    assert.equal(skills.includes('trap_ceiling'),level>=15);
  }
});

for(const mode of ['classic','grid','frontline']){
  test(mode+' 石虫投げは1匹を消費して2倍の威力。結界で止めても石虫は復帰しない',()=>{
    function incoming(roster,ward=false){
      const g=trial(mode,roster),b=g.state.battle,nio=g.state.actors.nio;
      if(ward)applyStatus(g.data,g.state,nio,'aegis_ward');
      const before=nio.hp;enemyTurn(g,b.enemies[0]);
      return {g,b,nio,damage:before-nio.hp};
    }
    const normal=incoming([slinger,dummy]);
    const strong=incoming([slinger,beetle,beetle]);
    assert.ok(normal.damage>0);assert.equal(strong.damage,2*normal.damage);
    assert.equal(strong.b.enemies[1].hp,0);assert.ok(strong.b.enemies[2].hp>0);
    assert.equal(strong.g.state.records.kills[beetle],1);
    const blocked=incoming([slinger,beetle],true);
    assert.equal(blocked.damage,0);assert.ok(!blocked.nio.statuses.includes('aegis_ward'));
    reload(blocked.g);
    enemyTurn(blocked.g,blocked.g.state.battle.enemies[0]);
    assert.equal(blocked.g.state.records.kills[beetle],1);
    assert.match(blocked.g.state.battle.log.at(-1),/飛礫/);
  });
  test(mode+' ニオの設置は1手で1基。罠師も設置し、次は足くくりを使う',()=>{
    const g=trial(mode,[trapper,dummy]),s=g.state;
    nioCast(g,'trap_barb');assert.deepEqual(s.battle.traps[0],{owner:'actor:nio',target:'actor:nio',skill:'trap_barb',needles:[3]});
    nioCast(g,'trap_soot',s.actors.nio);assert.equal(s.battle.traps.length,1);assert.equal(s.battle.traps[0].skill,'trap_soot');
    const gob=s.battle.enemies[0];enemyTurn(g,gob);
    const theirs=s.battle.traps.find(t=>t.owner===unitKey(gob));assert.ok(trapSkillChoices(data,5).includes(theirs.skill));
    reload(g);enemyTurn(g,g.state.battle.enemies[0]);
    assert.ok(g.state.battle.buffs.some(e=>e.id==='exp_rooted'&&e.target==='actor:nio'));
  });
}

test('返し針は三回まで発動し、反撃・投射軽減・有料魔法後のMPを処理する',()=>{
  const g=trial('classic',[dummy]),s=g.state,nio=s.actors.nio,foe=s.battle.enemies[0];
  nioCast(g,'trap_barb');let before=foe.hp;enemyTurn(g,foe);
  assert.ok(foe.hp<before);assert.deepEqual(s.battle.traps[0].needles,[2]);
  before=foe.hp;enemyTurn(g,foe);assert.ok(foe.hp<before);enemyTurn(g,foe);assert.ok(!s.battle.traps);
  const arrows=trial('classic',[slinger]),a=arrows.state;
  // Use a known 40-point physical base so the net's 75% reduction is visible
  // above the minimum positive hit of 1 against a level-24 defender.
  a.battle.enemies[0].stats.str=Math.floor(arrows.stats('nio').vit/2)+40;
  let hp=a.actors.nio.hp;enemyTurn(arrows,a.battle.enemies[0]);const full=hp-a.actors.nio.hp;
  assert.equal(full,40);
  nioCast(arrows,'trap_net');hp=a.actors.nio.hp;enemyTurn(arrows,a.battle.enemies[0]);
  assert.equal(hp-a.actors.nio.hp,Math.floor(full*.25));assert.ok(!a.battle.traps);
  assert.equal(a.battle.stuns[unitKey(a.battle.enemies[0])],1);
  hp=a.actors.nio.hp;enemyTurn(arrows,a.battle.enemies[0]);assert.equal(a.actors.nio.hp,hp);
  const caster=trial('classic',[dummy],'heal'),mage=caster.state.battle.enemies[0];
  mage.hp--;caster.state.actors.nio.mp=0;nioCast(caster,'trap_siphon');const mp=mage.mp;enemyTurn(caster,mage);
  const drain=Math.max(8,2*data.skills.heal.mp);assert.equal(mage.mp,mp-data.skills.heal.mp-drain);assert.equal(caster.state.actors.nio.mp,drain);assert.ok(!caster.state.battle.traps);
});

test('煤袋は防御中、追い足縄は同じ相手の2行動目、吊り天井は同巡の異なる2体で発動',()=>{
  const g=trial('classic',[dummy,dummy]),s=g.state,nio=s.actors.nio;
  let [a,b]=s.battle.enemies;
  nioCast(g,'trap_soot',nio);enemyTurn(g,a);assert.ok(s.battle.traps);
  applyGuard(s.battle,nio);enemyTurn(g,a);assert.equal(statusLevel(a,'blindness'),2);removeStatus(a,'blindness');
  nioCast(g,'trap_snare',nio);enemyTurn(g,a);reload(g);
  [a,b]=g.state.battle.enemies;const target=g.state.actors.nio,hp=target.hp;
  enemyTurn(g,a);assert.equal(target.hp,hp);assert.ok(!g.state.battle.traps);
  assert.equal(g.state.battle.stuns[unitKey(a)],1);enemyTurn(g,a);assert.equal(target.hp,hp);
  nioCast(g,'trap_ceiling',target);const initial=[a.hp,b.hp];enemyTurn(g,a);enemyTurn(g,a);
  assert.deepEqual([a.hp,b.hp],initial);enemyTurn(g,b);
  assert.ok(a.hp<initial[0]&&b.hp<initial[1]);assert.ok(!g.state.battle.traps);
});

test('逆巻き鈴は指定属性だけを防ぎ、火走り溝は油のある相手にだけ引火させる',()=>{
  const g=trial('classic',[dummy,dummy,dummy],'fire'),s=g.state,nio=s.actors.nio,[a,b,c]=s.battle.enemies;
  // The complete-block case is pure elemental fire, like a natural flame.
  g.data.skills={...g.data.skills,fire:pureElementSkill(data.skills.fire,'fire')};
  nioCast(g,'trap_bell_ice');let hp=nio.hp;enemyTurn(g,a);const full=hp-nio.hp;
  const spellBase=Math.max(3,a.stats.int*1.6+4); // Nonphysical damage uses VIT=0.
  assert.equal(full,Math.floor(spellBase));assert.ok(s.battle.traps);nioCast(g,'trap_bell_fire');hp=nio.hp;enemyTurn(g,a);
  assert.equal(hp-nio.hp,0);
  // The authored spell also has 40% magic force, which a fire bell cannot stop.
  g.data.skills.fire=data.skills.fire;
  nioCast(g,'trap_bell_fire');hp=nio.hp;enemyTurn(g,a);
  assert.equal(hp-nio.hp,Math.floor(spellBase*.4));assert.ok(!s.battle.traps);
  nioCast(g,'trap_fireline');applyStatus(g.data,s,a,'oiled');applyStatus(g.data,s,b,'oiled');
  applySkill(g,nio,a,{name:'点火',effects:[{type:'damage',element:'fire',amount:1}]},'fire',false,null,false);
  assert.ok(a.statuses.includes('ablaze')&&b.statuses.includes('ablaze'));
  assert.ok(!b.statuses.includes('oiled')&&!c.statuses.includes('ablaze')&&!s.battle.traps);
  assert.deepEqual(s.battle.stuns,{[unitKey(a)]:1,[unitKey(b)]:1});
});

test('甲割り万力は2度目のかばいを解除して本来の標的に命中させる',()=>{
  const g=trial('classic',['garden_root_shell',dummy]),s=g.state,[shell,target]=s.battle.enemies;
  nioCast(g,'trap_vise');applyGuard(s.battle,shell);const before=target.hp;
  nioCast(g,'attack',target);assert.equal(target.hp,before);
  s.battle.round++;nioCast(g,'attack',target);assert.ok(target.hp<before);
  assert.ok(!shell.guard&&!s.battle.traps);assert.equal(s.battle.stuns[unitKey(shell)],3);
});

test('骨封じ棺は仮死の敵だけを選べて、他の敵の撃破で封印、先に復活した時は消える',()=>{
  for(const revive of [true,false]){
    const g=trial('classic',['guard_2',dummy,dummy]),s=g.state,[bones,other]=s.battle.enemies;
    assert.ok(!battleSkillPlan(g,'nio','trap_coffin',bones.instance).ok);
    bones.hp=0;recordDefeated(g);assert.ok(bones.reviveRound);
    nioCast(g,'trap_coffin',bones);reload(g);
    const [restored,victim]=g.state.battle.enemies;
    if(revive){assert.ok(reviveBones(g,restored));assert.ok(!restored.sealed);}
    else{victim.hp=0;recordDefeated(g,false,g.state.actors.nio);assert.ok(restored.sealed);assert.equal(g.state.records.kills.guard_2,1);}
    assert.ok(!g.state.battle.traps);
  }
});

test('千変地下6階の通常遭遇と高層の罠師が実戦の個体Lvを持つ',()=>{
  const d=shiftingDungeonData(data);
  const pair=d.maps.shifting_labyrinth_f6.encounterPool.find(e=>e.encounter.endsWith('_stone_sling'));
  assert.ok(pair.weight>0);assert.deepEqual(d.encounters[pair.encounter].enemies.map(id=>d.enemies[id].species),[slinger,beetle]);
  const high=d.maps.shifting_labyrinth_f24.encounterPool.find(e=>e.encounter.endsWith('_trapper_patrol'));
  assert.ok(high.weight>0);assert.equal(d.enemies[d.encounters[high.encounter].enemies[0]].level,24);
});

test('逆巻き鈴は範囲攻撃の全対象から炎成分だけを防ぎ、次の攻撃には残らない',()=>{
  const g=trial('classic',[dummy],'firestorm'),s=g.state,caster=s.battle.enemies[0],ids=['nio','ada'];
  g.data.skills={...g.data.skills,firestorm:pureElementSkill(data.skills.firestorm,'fire')};
  caster.mp=caster.stats.mp=100;
  g.award(0,xpThreshold(data,23),['ada']);
  const fire=()=>{for(const id of ids)s.actors[id].hp=g.stats(id).hp;const before=ids.map(id=>s.actors[id].hp);enemyTurn(g,caster);return ids.map((id,i)=>before[i]-s.actors[id].hp);};
  const spellBase=Math.max(3,caster.stats.int*1.15+4); // Both nonphysical shares ignore VIT.
  const full=fire();assert.deepEqual(full,ids.map(()=>Math.floor(spellBase)));
  nioCast(g,'trap_bell_fire');assert.deepEqual(fire(),full.map(()=>0));assert.deepEqual(fire(),full);
  g.data.skills.firestorm=data.skills.firestorm;
  nioCast(g,'trap_bell_fire');assert.deepEqual(fire(),ids.map(()=>Math.floor(spellBase*.2)));
  assert.deepEqual(fire(),full);
});

test('追い足縄は二連撃を1行動と数え、保存後の次の二連撃を丸ごと止める',()=>{
  const g=trial('classic',[dummy],'white_fang'),s=g.state;
  nioCast(g,'trap_snare',s.actors.nio);
  enemyTurn(g,s.battle.enemies[0]);assert.equal(s.battle.traps[0].followers.length,1);
  assert.equal(s.battle.log.filter(line=>line.includes('ホワイトファング。')).length,2);
  reload(g);const hp=g.state.actors.nio.hp;enemyTurn(g,g.state.battle.enemies[0]);
  assert.equal(g.state.actors.nio.hp,hp);assert.ok(!g.state.battle.traps);
});

test('罠のない旧戦闘を読み込めて、設置者の重複・別陣営への設置・実在しない追跡先は拒否する',()=>{
  const g=trial('classic',[dummy]);reload(g);
  nioCast(g,'trap_snare',g.state.actors.nio);
  const good=g.save();for(const spoil of [
    ts=>ts.push({...ts[0]}),ts=>{ts[0].target='enemy:enemy_0';},ts=>{ts[0].followers=['enemy:enemy_42'];},
    ts=>{ts[0].skill='attack';}
  ]){
    const bad=JSON.parse(good);spoil(bad.state.battle.traps);assert.ok(validateSave(bad,g.data).length);assert.throws(()=>g.load(JSON.stringify(bad)));assert.equal(g.save(),good);
  }
});

test('設置に使う1手に対して、返し針30%、自分も踏む踏み板200%、吊り天井は2体に各250%を返す',()=>{
  for(const [id,rate] of [['trap_barb',.3],['trap_treadle',2],['trap_ceiling',2.5]]){
    const g=trial('classic',[dummy,dummy]),s=g.state,nio=s.actors.nio,[a,b]=s.battle.enemies;
    const hp=a.hp;nioCast(g,'attack',a);const normal=hp-a.hp;
    assert.ok(normal>0);a.hp=hp;
    nioCast(g,id,id==='trap_ceiling'?nio:undefined);
    assert.equal(a.hp,hp);enemyTurn(g,a);
    if(id==='trap_ceiling'){
      assert.equal(a.hp,hp);enemyTurn(g,b);
      assert.equal(b.hp,hp-Math.floor(normal*rate));
    }
    assert.equal(a.hp,hp-Math.floor(normal*rate),id);
    if(id==='trap_barb')assert.deepEqual(s.battle.traps[0].needles,[2]);else assert.ok(!s.battle.traps);
  }
});

test('吸魔札は高額魔法で吸収量が増え、相手の残りMPと設置者の空きを超えない',()=>{
  const g=trial('classic',[dummy],'firestorm'),s=g.state,foe=s.battle.enemies[0],nio=s.actors.nio;
  const cost=data.skills.firestorm.mp,max=g.stats('nio').mp;
  assert.ok(cost>4);
  for(const [initial,remaining] of [[0,30],[max-1,3]]){
    foe.mp=cost+remaining;nio.mp=initial;nio.hp=g.stats('nio').hp;
    nioCast(g,'trap_siphon');enemyTurn(g,foe);
    const lost=Math.min(remaining,cost*2);
    assert.equal(foe.mp,remaining-lost);assert.equal(nio.mp,Math.min(max,initial+lost));
  }
});

for(const mode of ['classic','grid','frontline']){
  test(mode+' 骨封じ棺で仮死の2体を同時に封印し、生存者のMPを戦闘終了後まで回復する',()=>{
    const g=trial(mode,['guard_2','guard_2',dummy]),s=g.state,[a,b]=s.battle.enemies;
    s.actors.ada.hp=g.stats('ada').hp;s.actors.ada.mp=g.stats('ada').mp-1;
    s.actors.nio.mp=0;const fallen=s.members.find(id=>s.actors[id].hp===0);
    if(fallen)s.actors[fallen].mp=0;
    a.hp=b.hp=0;recordDefeated(g);
    nioCast(g,'trap_coffin',a);reload(g);
    const live=g.state,roster=live.battle.enemies;
    roster[2].hp=0;recordDefeated(g);
    assert.ok(roster[0].sealed && roster[1].sealed && !live.battle.traps);
    assert.equal(live.records.kills.guard_2,2);
    const recovered=Math.ceil(g.stats('nio').mp/4);
    assert.equal(live.actors.nio.mp,recovered);assert.equal(live.actors.ada.mp,g.stats('ada').mp);
    if(fallen)assert.equal(live.actors[fallen].mp,0);
    recordDefeated(g);assert.equal(live.actors.nio.mp,recovered);
    assert.ok(g.dispatch({type:'battle.step'}));assert.ok(!live.battle);assert.equal(live.actors.nio.mp,recovered);
  });
}

test('敵陣の逆巻き鈴も同属性の全段を防ぎ、着火時に即死する魔物を守る。別属性と付随状態は通る',()=>{
  const g=trial('classic',[trapper,'kagaribi_ember_moth']),s=g.state,[gob,moth]=s.battle.enemies,source=s.actors.nio;
  setBattleTrap(g,gob,gob,'trap_bell_fire');
  const action={},hp=moth.hp,multi={name:'混合攻撃',effects:[
    {type:'damage',amount:8,element:'fire'}, {type:'damage',amount:6,element:'ice'},
    {type:'damage',amount:10,element:'fire'}, {type:'status',status:'blindness'}
  ]};
  const hit=(unit,skill)=>applySkill(g,source,unit,skill,'fire',false,null,true,null,1,null,null,action);
  hit(moth,multi);
  assert.ok(moth.hp>0 && moth.hp<hp);assert.ok(moth.statuses.includes('blindness'));assert.ok(!s.battle.traps);
  const hpGob=gob.hp;hit(gob,{name:'炎の後段',effects:[multi.effects[0]]});assert.equal(gob.hp,hpGob);
  applySkill(g,source,moth,{name:'次の炎',effects:[multi.effects[0]]},'fire');assert.equal(moth.hp,0);
});

test('返し針三本は独立して壊れ、四本目の設置と新旧セーブでの回数不正を防ぐ',()=>{
  const g=trial('classic',[dummy]),s=g.state,foe=s.battle.enemies[0];
  for(let i=0;i<3;i++)nioCast(g,'trap_barb');
  assert.deepEqual(s.battle.traps[0].needles,[3,3,3]);assert.ok(!battleSkillPlan(g,'nio','trap_barb').ok);
  const legacy=JSON.parse(g.save());delete legacy.state.battle.traps[0].needles;
  assert.deepEqual(validateSave(legacy,g.data),[]);
  for(const invalid of [[0],[4],[3,3,3,3],[]]){
    const bad=JSON.parse(g.save());bad.state.battle.traps[0].needles=invalid;assert.ok(validateSave(bad,g.data).length);
  }
  g.random=()=>0;enemyTurn(g,foe);assert.equal(statusLevel(foe,'poison'),1);assert.ok(!s.battle.traps);
});
test('毒継ぎ札は撃破時に毒が通る二体に限り一巡の毒を付ける',()=>{
  const g=trial('classic',[dummy,dummy,dummy,dummy]),s=g.state,[a,b,c,d]=s.battle.enemies;
  d.statusImmune=['poison'];nioCast(g,'trap_legacy',a);applyStatus(g.data,s,a,'poison');a.hp=1;
  nioCast(g,'attack',a);assert.ok(!s.battle.traps);
  for(const foe of [b,c]){assert.equal(statusLevel(foe,'poison'),2);assert.deepEqual(foe.statusDurations.poison,{turns:1});}
  assert.ok(!d.statuses.includes('poison'));
});
test('留め輪は分裂時に本体と分体を結び、連撃合計の六割を二行動まで返す',async()=>{
  const {tryDropDivision}=await import('../src/core/battle-reinforcements.js');
  const g=trial('classic',['slime_5_drop',dummy]),s=g.state,parent=s.battle.enemies[0];
  nioCast(g,'trap_ring',parent);g.random=()=>0;
  assert.ok(tryDropDivision(g,parent));const child=s.battle.enemies.at(-1);
  assert.equal(s.battle.traps[0].partner,unitKey(child));
  // Let both members survive two full attack actions.
  parent.hp=child.hp=500;g.random=()=>.99;
  for(let i=0;i<2;i++){
    const start=parent.hp,other=child.hp;nioCast(g,'white_fang',parent);
    assert.equal(other-child.hp,Math.floor((start-parent.hp)*.6));
  }
  assert.ok(!s.battle.traps);
});
test('しずくの横樋は外部からの回復75%を奪い、受け皿は傷薬の余りを連撃中に使う',()=>{
  const g=trial('classic',[dummy,dummy]),s=g.state,[a,b]=s.battle.enemies,n=s.actors.nio;
  nioCast(g,'trap_gutter',a);n.hp-=50;a.hp-=80;
  const old=n.hp;applySkill(g,b,a,g.data.skills.potion,'potion',true,'potion');
  assert.equal(n.hp-old,33);assert.equal(a.hp,500-80+12);assert.ok(!s.battle.traps);
  nioCast(g,'trap_cup');n.hp=g.stats('nio').hp-15;
  applySkill(g,n,n,g.data.skills.potion,'potion',false,'potion');assert.equal(s.battle.traps[0].reserve,45);
  n.hp=20;applySkill(g,a,n,{name:'試験',effects:[{type:'damage',amount:5,element:'physical'}]},'attack',true,null,false);
  assert.equal(n.hp,60);assert.ok(!s.battle.traps);
});
test('折り返し札は二人目を攻撃した後だけ一人目の反撃を通す',()=>{
  const g=trial('classic',[dummy,dummy]),s=g.state,[a,b]=s.battle.enemies,n=s.actors.nio;
  setBattleTrap(g,a,n,'trap_return');nioCast(g,'attack',a);
  assert.equal(s.battle.traps[0].previous,unitKey(a));
  nioCast(g,'guard',n);assert.equal(s.battle.traps[0].previous,undefined);
  nioCast(g,'attack',a);const hp=n.hp;nioCast(g,'attack',b);
  assert.ok(n.hp<hp);assert.ok(!s.battle.traps);
});
test('命綱の繭は素材を一度払い、同じ二連撃の残りを防いで45回復し、同一戦で二度救えない',()=>{
  const g=trial('classic',[dummy],'white_fang'),s=g.state,n=s.actors.nio;
  s.inventory.rope=1;s.inventory.potion=1;nioCast(g,'trap_lifeline',n);
  assert.equal(s.inventory.rope,0);assert.equal(s.inventory.potion,0);n.hp=1;enemyTurn(g,s.battle.enemies[0]);
  assert.equal(n.hp,46);assert.deepEqual(s.battle.cocoonSaved,['actor:nio']);assert.ok(!s.battle.traps);
  s.inventory.rope=1;s.inventory.potion=1;reload(g);
  assert.ok(!battleSkillPlan(g,'nio','trap_lifeline','nio').ok);
});
test('小鐘は副作用によるMP減少で鳴り、持ち金と次の魔法の支払いを一度だけ処理する',async()=>{
  const {tickStatuses}=await import('../src/core/status-effects.js');
  const g=trial('classic',[dummy]),s=g.state,n=s.actors.nio,foe=s.battle.enemies[0];
  s.gold=14;assert.ok(!battleSkillPlan(g,'nio','trap_chime','nio').ok);s.gold=15;
  nioCast(g,'trap_chime',n);assert.equal(s.gold,0);
  n.mp=6;applyStatus(g.data,s,n,'drug_rebound');tickStatuses(g.data,s,n,'turns');tickStatuses(g.data,s,n,'turns');
  assert.equal(n.mp,0);assert.equal(s.battle.traps[0].charged,true);
  const {trapSpellCost}=await import('../src/core/battle-trap-effects.js');
  assert.equal(trapSpellCost(g,n,'firestorm',g.data.skills.firestorm).mp,0);assert.equal(s.battle.traps[0].charged,true);
  setBattleTrap(g,foe,foe,'trap_chime');foe.mp=0;s.battle.traps.at(-1).charged=true;
  foe.ai=[{priority:0,skill:'firestorm',target:'random'}];enemyTurn(g,foe);
  assert.equal(foe.mp,0);assert.equal(s.battle.traps.length,1);assert.equal(s.battle.traps[0].owner,'actor:nio');
  assert.deepEqual(s.battle.trapExpenses[unitKey(foe)],['chime']);
});
test('水の鈴は両陣営を洗い、雷の鈴はどちらの陣営の次の有料魔法にも使える',()=>{
  const g=trial('classic',[dummy,dummy],'lightning'),s=g.state,[a,b]=s.battle.enemies,n=s.actors.nio;
  nioCast(g,'trap_bell_lightning');enemyTurn(g,a);assert.ok(s.battle.traps[0].charged);
  const mp=b.mp;enemyTurn(g,b);assert.equal(b.mp,mp);assert.ok(!s.battle.traps);
  nioCast(g,'trap_bell_water');applyStatus(g.data,s,n,'oiled');applyStatus(g.data,s,a,'ablaze');
  const water=Object.keys(g.data.skills).find(id=>g.data.skills[id].effects.some(e=>e.type==='damage'&&e.element==='water')&&g.data.skills[id].target==='enemy');
  a.ai=[{priority:0,skill:water,target:'random'}];enemyTurn(g,a);
  assert.ok(!n.statuses.includes('oiled'));assert.ok(!a.statuses.includes('ablaze'));assert.ok(!s.battle.traps);
});

test('振り子の空振りは二連撃の初弾だけ。音叉が返す二打目には元の攻撃者の能力を使う',()=>{
  const g=trial('classic',[dummy]),s=g.state,n=s.actors.nio,enemy=s.battle.enemies[0];
  let hp=enemy.hp;nioCast(g,'white_fang',enemy);const normal=(hp-enemy.hp)/2;
  setBattleTrap(g,enemy,enemy,'trap_pendulum');hp=enemy.hp;nioCast(g,'white_fang',enemy);
  assert.equal(hp-enemy.hp,normal);assert.equal(s.battle.traps[0].remaining,2);
  setBattleTrap(g,enemy,enemy,'trap_fork');hp=enemy.hp;const own=n.hp;nioCast(g,'white_fang',enemy);
  assert.equal(hp-enemy.hp,normal);assert.ok(n.hp<own);assert.ok(!s.battle.traps);
});

function induce(g,trap) {
  next(g,g.state.actors.nio);
  return g.dispatch({type:'battle',action:'skill',skill:'trigger_trap',target:trap.owner+'/'+trap.skill});
}

for(const mode of ['classic','grid','frontline']){
  test(mode+' 設置・発動・解除の音は処理成立時だけ鳴り、試聴WAVに解決される',()=>{
    const g=trial(mode,[dummy]),s=g.state,nio=s.actors.nio;
    function assertCue(kind){
      const events=projectGame(g).feedback.events.filter(e=>e.phase==='trap');
      if(!kind){assert.deepEqual(events,[]);return;}
      assert.equal(events.length,1);
      assert.equal(events[0].sound.url,'assets/audio/se/se_skill_trap_'+kind+'.wav');
      assert.deepEqual(events[0].targets.map(t=>t.key),['actor:nio']);
    }
    nioCast(g,'trap_barb');assertCue('set');
    const trap=s.battle.traps[0];
    enemyTurn(g,s.battle.enemies[0]);assertCue('trigger');assert.deepEqual(trap.needles,[2]);
    assert.ok(induce(g,trap));assertCue('trigger');assert.deepEqual(trap.needles,[1]);
    assert.ok(induce(g,trap));assertCue('trigger');assert.equal(s.battle.traps,undefined);
    assert.equal(induce(g,trap),false);assertCue(null);
    nioCast(g,'trap_dummy');assertCue('set');
    next(g,nio);assert.equal(g.dispatch({type:'battle',action:'skill',skill:'trap_dummy'}),false);assertCue(null);
    reload(g);assertCue(null);
    for(let left=2;left>=0;left--){nioCast(g,'battle_disarm');assertCue('disarm');}
    next(g,g.state.actors.nio);assert.equal(g.dispatch({type:'battle',action:'skill',skill:'battle_disarm'}),false);assertCue(null);
  });
  test(mode+' 罠誘発で選んだ返し針だけが空振りし、水の鈴を選ぶと敵味方の油が消える',()=>{
    const g=trial(mode,[dummy]),s=g.state,nio=s.actors.nio,foe=s.battle.enemies[0];
    setBattleTrap(g,foe,foe,'trap_barb');setBattleTrap(g,foe,foe,'trap_barb');
    setBattleTrap(g,nio,nio,'trap_bell_water');
    const [needles,bell]=s.battle.traps;
    const hp=[nio.hp,foe.hp],mp=nio.mp;
    applyStatus(g.data,s,nio,'oiled');applyStatus(g.data,s,foe,'oiled');
    assert.ok(induce(g,needles));assert.deepEqual(needles.needles,[2,2]);assert.deepEqual([nio.hp,foe.hp],hp);
    assert.equal(nio.mp,mp-3);assert.ok(nio.statuses.includes('oiled'));assert.ok(foe.statuses.includes('oiled'));
    assert.ok(induce(g,bell));assert.deepEqual(s.battle.traps,[needles]);
    assert.ok(!nio.statuses.includes('oiled')&&!foe.statuses.includes('oiled'));
    next(g,nio);const before=g.save();assert.equal(induce(g,bell),false);
    assert.equal(nio.mp,mp-6);assert.deepEqual(JSON.parse(g.save()).state.battle,JSON.parse(before).state.battle);
  });
  test(mode+' ダミー3基と本物が共存し、解除1回につきダミーが1基ずつ減る',()=>{
    const g=trial(mode,[trapper]),s=g.state,b=s.battle,nio=s.actors.nio,foe=b.enemies[0];
    nioCast(g,'trap_dummy');nioCast(g,'trap_barb');setBattleTrap(g,foe,foe,'trap_net');setBattleTrap(g,foe,foe,'trap_dummy');
    assert.equal(b.traps.length,4);
    assert.equal(battleSkillPlan(g,'nio','trap_dummy').ok,false);
    const fake=b.traps.find(t=>t.owner===unitKey(foe)&&t.skill==='trap_dummy');
    assert.equal(battleSkillPlan(g,'nio','trigger_trap',fake.owner+'/'+fake.skill).ok,false);
    for(const expected of [2,1,0]){
      nioCast(g,'battle_disarm');
      assert.equal(b.traps.find(t=>t.owner===unitKey(foe)&&t.skill==='trap_dummy')?.remaining??0,expected);
      assert.ok(b.traps.some(t=>t.skill==='trap_net'));
      assert.deepEqual(validateSave(JSON.parse(g.save()),g.data),[]);
    }
    reload(g);nioCast(g,'battle_disarm');
    assert.deepEqual(g.state.battle.traps.map(t=>t.skill),['trap_dummy','trap_barb']);
  });
}

test('誘発で灯台の標的・残弾、振り子の向き、受け皿の蓄えを引き継ぐ',()=>{
  const g=trial('classic',[dummy]),s=g.state,b=s.battle,nio=s.actors.nio,foe=b.enemies[0];
  setBattleTrap(g,nio,foe,'trap_beacon');
  const beacon=b.traps[0],hp=foe.hp;
  assert.ok(induce(g,beacon));assert.ok(foe.hp<hp);assert.equal(beacon.remaining,2);
  assert.ok(induce(g,beacon));assert.ok(induce(g,beacon));assert.equal(b.traps,undefined);
  setBattleTrap(g,nio,nio,'trap_pendulum');
  const swing=b.traps[0];assert.ok(induce(g,swing));assert.equal(swing.towardEnemy,false);assert.equal(swing.remaining,2);
  setBattleTrap(g,nio,nio,'trap_cup');
  const cup=b.traps[0];cup.reserve=30;nio.hp-=50;const wounded=nio.hp;
  assert.ok(induce(g,cup));assert.equal(nio.hp,wounded+30);assert.equal(b.traps,undefined);
});

test('ダミーだけなら罠誘発は使えず、残数や期限の破損した保存記録は拒否する',()=>{
  const g=trial('classic',[dummy]),nio=g.state.actors.nio;
  nioCast(g,'trap_dummy');const saved=JSON.parse(g.save());
  assert.equal(battleSkillPlan(g,'nio','trigger_trap').ok,false);
  for(const edit of [t=>t[0].remaining=4,t=>t[0].remaining=0,t=>t[0].expires+=1,t=>t.push({...t[0]}),t=>t[0].prepared=true]){
    const copy=structuredClone(saved);edit(copy.state.battle.traps);assert.ok(validateSave(copy,g.data).length);
  }
  reload(g);assert.equal(g.state.battle.traps[0].remaining,3);
});

test('ゴブリン罠師は本物の前にダミーを解除し、高Lvでは自分の罠を守って相手の針を空撃ちさせる',()=>{
  const g=trial('classic',[trapper]),s=g.state,nio=s.actors.nio,gob=s.battle.enemies[0];
  setBattleTrap(g,nio,nio,'trap_barb');setBattleTrap(g,nio,nio,'trap_dummy');
  setBattleTrap(g,gob,gob,'trap_net');
  const [barb,fakes,net]=s.battle.traps;
  g.random=()=>.1;
  enemyTurn(g,gob);
  assert.equal(fakes.remaining,2);assert.deepEqual(barb.needles,[3]);

  g.data.enemies[trapper]={...g.data.enemies[trapper],level:8};gob.mp=12;
  const hp=[gob.hp,nio.hp];enemyTurn(g,gob);
  assert.deepEqual([gob.hp,nio.hp],hp);assert.equal(fakes.remaining,2);
  assert.match(s.battle.log.join(' '),/空撃ち|誰にも当たらず/);
  assert.ok(!s.battle.traps.includes(barb)); // 20%の破損判定も通常どおり。
  enemyTurn(g,gob);
  assert.ok(s.battle.traps.includes(net));
  assert.equal(s.battle.traps.find(t=>t.owner===unitKey(gob)&&t.skill==='trap_dummy')?.remaining,3);
});

test('罠の上書き・期限切れは解除音を出さず、同時設置は両方の位置を1音にまとめる',()=>{
  const g=trial('classic',[dummy]),a=g.state.actors.nio,e=g.state.battle.enemies[0];
  beginFeedback(g);
  setBattleTrap(g,a,a,'trap_barb');setBattleTrap(g,e,e,'trap_dummy');
  const cues=()=>g.feedback.events.filter(v=>v.phase==='trap');
  assert.equal(cues().length,1);
  assert.deepEqual(cues()[0].targets.map(t=>t.key),[unitKey(a),unitKey(e)]);
  beginFeedback(g);setBattleTrap(g,a,a,'trap_net');
  assert.deepEqual(cues().map(v=>v.sound),['se_skill_trap_set']);
  beginFeedback(g);g.state.battle.traps.find(t=>t.skill==='trap_dummy').expires=g.state.battle.round;
  trapRoundEnd(g,()=>{});assert.deepEqual(cues(),[]);
});
