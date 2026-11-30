import test from 'node:test';
import assert from 'node:assert/strict';
import {gridTestData as data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {applySkill} from '../src/core/battle.js';
import {battleTrapLabels,disarmBattleTrap,settleTrapDeaths} from '../src/core/battle-traps.js';
import {projectGame} from '../src/application/projection.js';
import {validateSave} from '../src/core/save.js';

const trapper='goblin_5_trapper';
function opening({mode='classic',roster=[trapper],rolls=[],preemptive,patrol=false,level}={}){
  const encounter={...data.encounters.wild_pair_1,enemies:roster,preemptive};
  const enemies={...data.enemies};
  if(level)enemies[trapper]={...enemies[trapper],level};
  const g=new GameEngine({...data,enemies,encounters:{...data.encounters,wild_pair_1:encounter}});
  drain(g);
  if(patrol)g.state.scouting={traps:{},effects:{patrol:{remaining:10}}};
  g.random=()=>rolls.shift()??.75;
  g.startBattle('wild_pair_1',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true});
  return g;
}
const enemyOpening={side:'enemies',actions:1};

test('自然先制は一度だけ抽選する。哨戒と遭遇の先制指定を尊重する',()=>{
  for(const [roll,side] of [[0,'allies'],[.04999,'allies'],[.05,'enemies'],[.09999,'enemies'],[.1,undefined],[.999,undefined]]){
    const b=opening({rolls:[roll]}).state.battle;
    assert.equal(b.preemptive?.side,side);
    if(side)assert.equal(b.preemptive.remaining,1);
    assert.equal(b.traps,undefined);
  }
  assert.equal(opening({rolls:[.05,0],patrol:true}).state.battle.preemptive,undefined);
  assert.equal(opening({rolls:[0],patrol:true}).state.battle.preemptive.side,'allies');
  assert.equal(opening({preemptive:{...enemyOpening,chance:0},rolls:[0,0]}).state.battle.preemptive,undefined);
  assert.equal(opening({preemptive:{side:'allies',actions:2},rolls:[0]}).state.battle.traps,undefined);
  assert.equal(opening({preemptive:enemyOpening,rolls:[.5]}).state.battle.traps,undefined);
  assert.equal(opening({preemptive:enemyOpening,roster:['goblin_5_slinger'],rolls:[0]}).state.battle.traps,undefined);
});

for(const mode of ['classic','grid','frontline']){
  test(mode+' 敵の先制行動前に異なる罠2基があり、ロードしても増えず、1基ずつ解除できる',()=>{
    const g=opening({mode,rolls:[.05,.49999,0,0,0,0,0,0]});
    let b=g.state.battle;
    assert.deepEqual(b.traps.map(t=>t.skill),['trap_barb','trap_net']);
    assert.ok(b.traps.every(t=>t.prepared&&t.owner==='enemy:enemy_0'));
    assert.equal(battleTrapLabels(g).length,2);
    assert.deepEqual(b.preemptive,{side:'enemies',remaining:1});
    assert.match(b.log.join('\n'),/敵が先制.*\n.*伏せ罠.*\n.*返し針.*\n.*矢絡み糸/);
    const saved=g.save();
    assert.deepEqual(validateSave(JSON.parse(saved),g.data),[]);
    g.random=()=>{throw Error('読込中に抽選した');};
    g.load(saved);assert.equal(g.save(),saved);
    g.random=()=>.75;b=g.state.battle;
    assert.ok(g.dispatch({type:'battle.step'}));
    assert.equal(b.preemptive,undefined);
    assert.equal(b.round,1);
    assert.equal(projectGame(g).battle.openingSide,'enemies');
    assert.equal(b.traps.length,2);
    disarmBattleTrap(g,g.state.actors.nio);
    assert.deepEqual(b.traps.map(t=>t.skill),['trap_net']);
    assert.deepEqual(validateSave(JSON.parse(g.save()),g.data),[]);
    b.enemies[0].hp=0;settleTrapDeaths(g);assert.equal(b.traps,undefined);
  });
}
test('各罠師が独立に伏せ罠を仕掛け、習得Lv・個数・同種の重複を保存時にも検査する',()=>{
  const g=opening({preemptive:enemyOpening,roster:[trapper,trapper,trapper],rolls:[0,0,0,0,0,0,0,.5,0,0,0,0,0,0,0]});
  const saved=JSON.parse(g.save()),traps=saved.state.battle.traps;
  assert.deepEqual(traps.map(t=>t.owner),['enemy:enemy_0','enemy:enemy_0','enemy:enemy_2','enemy:enemy_2']);
  assert.deepEqual(validateSave(saved,g.data),[]);
  for(const change of [
    t=>t.push({...t[0],skill:'trap_siphon'}),
    t=>Object.assign(t[1],t[0]),
    t=>{delete t[0].prepared;},
    t=>{t[0].skill='trap_soot';},
    t=>{t[0].owner='actor:nio';}
  ]){
    const invalid=structuredClone(saved);change(invalid.state.battle.traps);
    assert.ok(validateSave(invalid,g.data).length);
  }
});
test('通常の会心・痛恨は命中した攻撃の5％で2倍。対象と陣営が同じ場合も攻撃者で呼び分ける',()=>{
  const g=opening({rolls:[.5]});
  const ally=g.state.actors.ada,enemy=g.state.battle.enemies[0];
  const skill={name:'試験攻撃',effects:[{type:'damage',amount:5,element:'physical'}]};
  for(const [source,target,foe,label] of [[ally,enemy,false,'会心'],[enemy,ally,true,'痛恨'],[enemy,enemy,true,'痛恨']]){
    for(const [roll,total] of [[.05,5],[.049999,10]]){
      const hit={};g.random=()=>roll;
      assert.equal(applySkill(g,source,target,skill,'attack',foe,null,true,null,1,hit),total);
      assert.equal(hit.critical,roll<.05);
      assert.equal(g.state.battle.log.at(-1).includes(label+'の一撃！'),roll<.05);
    }
  }
});

test('伏せ罠は初手から機能し、通常攻撃を返し針で反撃しても矢絡み糸を消費しない',()=>{
  const g=opening({preemptive:enemyOpening,rolls:[0,0,0,0,0,0,0]});
  const b=g.state.battle;
  g.random=()=>.99;
  assert.ok(g.dispatch({type:'battle.step'}));
  const ada=g.state.actors.ada;
  b.turnQueue=['actor:ada',...b.turnQueue.filter(key=>key!=='actor:ada')];b.turnIndex=0;
  const hp=ada.hp;
  assert.ok(g.dispatch({type:'battle',action:'skill',skill:'attack',target:'enemy_0'}));
  assert.ok(ada.hp<hp);
  assert.deepEqual(b.traps.map(t=>[t.skill,t.needles]),[['trap_barb',[2]],['trap_net',undefined]]);
});
test('高Lvの伏せ罠でもMP・持参品は支払い、使った持参品は設置後も消費済みになる',()=>{
  let mpPaid=false,supplyPaid=false;
  for(let i=0;i<50&&!(mpPaid&&supplyPaid);i++){
    const g=opening({level:50,preemptive:enemyOpening,rolls:[0,i/50,0,0,.5,0,0]});
    const b=g.state.battle,owner=b.enemies[0],skills=b.traps.map(t=>g.data.skills[t.skill]);
    const cost=skills.reduce((n,skill)=>n+skill.mp,0);
    assert.equal(owner.mp,owner.stats.mp-cost);
    mpPaid||=cost>0;
    for(const skill of skills.filter(s=>s.materials||s.effects[0].trap==='chime')){
      assert.ok(b.trapExpenses['enemy:enemy_0'].includes(skill.effects[0].trap));
      supplyPaid=true;
    }
    assert.deepEqual(validateSave(JSON.parse(g.save()),g.data),[]);
  }
  assert.ok(mpPaid&&supplyPaid);
});
