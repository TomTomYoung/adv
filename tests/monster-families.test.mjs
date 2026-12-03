import assert from 'node:assert/strict';
import test from 'node:test';
import {gridTestData as data, drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {shiftingDungeonData, SHIFTING_DUNGEON} from '../src/core/shifting-dungeon.js';
import {xpThreshold} from '../src/core/progression.js';
import {validateSave} from '../src/core/save.js';
import {guideBands,monsterFloorText} from '../src/application/labyrinth-guide.js';

const playable=shiftingDungeonData(data), classes=Object.values(data.enemies).filter(e=>e.family);
test('five bestiary families include 39 slime species and a distinct sprite for every class',()=>{
  assert.equal(classes.length,139);
  assert.equal(new Set(classes.map(e=>data.assets.images[e.sprite])).size,139);
  const sections=guideBands(data,false);
  const sharedFloors={
    slime_5_drop:'地下5〜9階', slime_5_mochi:'地下5〜7階、地下34〜38階',
    slime_10_iron:'地下12階、地下15〜18階', slime_15_rubber:'地下16階、地下18〜21階'
  };
  assert.equal(monsterFloorText(sections,'goblin_5_piper'),'地下12〜29階');
  for(const family of ['goblin','orc','ogre','skeleton','slime'])for(const lv of [5,10,15,20,25]){
    const entries=classes.filter(e=>e.family===family&&e.levelBand===lv);
    assert.equal(entries.length,family==='slime'?{5:8,10:9,15:9,20:6,25:7}[lv]:family==='goblin'&&lv===5?4:5);
    for(const e of entries){
      const floors = monsterFloorText(sections,e.id);
      assert.ok(floors, e.id);
      if (family==='skeleton' || (family!=='slime' && lv>=15))
        assert.equal(floors,'地下'+lv+'〜'+(lv+4)+'階');
      if (sharedFloors[e.id]) assert.equal(floors,sharedFloors[e.id]);
      else if (family==='slime' && !e.minEncounterLevel) assert.match(floors,/^地下\d+階$/, e.id);
      if(e.id==='slime_25_abyss')assert.equal(e.name,'魔界の福袋');
      else assert.equal(e.name.includes('の'),false,e.name);
      if(family==='goblin')assert.ok(e.name.startsWith('ゴブリン'),e.name);
      assert.ok(data.skills[e.classSkill]?.description,e.name);
    }
  }
});

for(const mode of ['classic','grid','frontline'])test(mode+' runs each class in its real floor encounter, including a saved combat round',()=>{
  const encountered=new Set();
  const g=new GameEngine(playable,713);drain(g);
  g.award(0,1000000,['ada']);g.state.actors.ada.hp=g.stats('ada').hp;
  assert.ok(g.dispatch({type:'travel',dungeon:SHIFTING_DUNGEON}));
  for(let lv=5;lv<=29;lv++){
    const map=g.data.maps[g.data.dungeons[SHIFTING_DUNGEON].maps[lv-1]];
    g.teleport(map.id,map.entrance.x,map.entrance.y,map.entrance.facing);
    const checkpoint=g.save();
    for(const entry of map.encounterPool){
      const roster=g.data.encounters[entry.encounter].enemies.map(id=>g.data.enemies[id]);
      if(!roster.some(e=>e.classSkill&&!encountered.has(e.classSkill)))continue;
      g.startBattle(entry.encounter,{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true});
      const b=g.state.battle;
      for(const unit of b.enemies)if(unit.classSkill)encountered.add(unit.classSkill);
      let steps=0;
      while(g.state.battle===b&&b.round<=4){
        assert.ok(g.dispatch({type:'battle.step'}),'step '+entry.encounter);
        assert.ok(++steps<100);
      }
      assert.ok(steps>=4);
      if(g.state.battle===b){
        const saved=g.save();
        assert.deepEqual(validateSave(JSON.parse(saved),g.data),[],entry.encounter);
        g.load(saved);
        assert.deepEqual(g.state.battle,b);
      }
      g.load(checkpoint);
    }
  }
  assert.equal(encountered.size,classes.length);
});

function stage(lv, group) {
  const game=new GameEngine(playable,17);
  drain(game);
  game.award(0,xpThreshold(game.data,lv-1),['ada']);
  game.state.actors.ada.hp=game.stats('ada').hp;
  game.dispatch({type:'travel',dungeon:SHIFTING_DUNGEON});
  const map=game.data.maps[game.data.dungeons[SHIFTING_DUNGEON].maps[lv-1]];
  game.teleport(map.id,map.entrance.x,map.entrance.y,map.entrance.facing);
  const encounter=map.encounterPool.find(row=>row.encounter.endsWith('_'+group)).encounter;
  game.startBattle(encounter,{win:[],lose:[],escape:[]},{manualTurns:true,naturalPreemptive:false});
  return game;
}

test('royal guard redirects an attack on the king and a steward crowns a survivor after his defeat',()=>{
  const g=stage(25,'goblin_squad_3'),b=g.state.battle;
  const [king,guard]=b.enemies;
  const strike=()=>g.dispatch({type:'battle',action:'skill',skill:'attack',target:king.instance});
  const full=king.hp;guard.hp=1;
  assert.ok(strike());
  assert.equal(king.hp,full);
  assert.equal(guard.hp,0);
  while(b.turnQueue[b.turnIndex]!=='actor:ada')assert.ok(g.dispatch({type:'battle.step'}));
  king.hp=1;
  assert.ok(strike());
  assert.equal(king.hp,0);
  for(let i=0;i<20&&b.familyField.crown===king.instance;i++)assert.ok(g.dispatch({type:'battle.step'}));
  assert.ok(b.enemies.some(e=>e.instance===b.familyField.crown&&e.hp>0));
  const saved=g.save();g.load(saved);
  assert.equal(g.state.battle.familyField.crown,b.familyField.crown);
});

test('a mountain king winding up can be interrupted by a hit before the stomp',()=>{
  const g=stage(25,'ogre_squad_2'),b=g.state.battle;
  const king=b.enemies.find(e=>e.classSkill==='family_ogre_25_mountainking');
  for(let i=0;i<20&&!(king.tactics.windup&&b.turnQueue[b.turnIndex]==='actor:ada');i++)assert.ok(g.dispatch({type:'battle.step'}));
  assert.ok(king.tactics.windup);
  assert.ok(g.dispatch({type:'battle',action:'skill',skill:'attack',target:king.instance}));
  assert.equal(king.tactics.windup,undefined);
  assert.ok((b.stuns?.['enemy:'+king.instance]??0)>0);
});

test('a saved challenge becomes a single ash throw against the foremost occupied row',()=>{
  const game=stage(20,'ogre_squad_1');
  const save=JSON.parse(game.save());
  const id='family_ogre_20_quarrel';
  for(const enemy of save.state.battle.enemies) enemy.breed='ツインヘッドオーガ';
  const old=save.state.battle.enemies.find(e=>e.classSkill===id);
  old.name='口喧嘩オーガ Lv20';
  old.ai[0].target='self';
  old.tactics.challenged=['ada','nio'];
  old.tactics.replies=['ada'];
  old.hp--;

  const resumed=new GameEngine(data);
  resumed.load(JSON.stringify(save));
  const thrower=()=>resumed.state.battle.enemies.find(e=>e.classSkill===id);
  assert.equal(thrower().name,'灰撒きオーガ Lv20');
  assert.equal(thrower().hp,old.hp);
  assert.equal(thrower().tactics.challenged,undefined);
  assert.equal(thrower().tactics.replies,undefined);
  resumed.random=()=>0.5;
  const takeTurn=()=>{
    const b=resumed.state.battle;
    for(let i=0;b.turnQueue[b.turnIndex]!=='enemy:'+thrower().instance;i++){
      assert.ok(i<20);
      assert.ok(resumed.dispatch({type:'battle.step'}));
    }
    assert.ok(resumed.dispatch({type:'battle.step'}));
  };
  takeTurn();
  assert.deepEqual(resumed.state.members.filter(id=>resumed.state.actors[id].statuses.includes('blindness')),['ada','nio']);
  assert.equal(thrower().tactics.spent,true);
  resumed.load(resumed.save());
  takeTurn();
  assert.equal(thrower().tactics.lastAttack,'attack');
});
