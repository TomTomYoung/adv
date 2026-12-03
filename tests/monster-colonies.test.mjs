import test from 'node:test';
import assert from 'node:assert/strict';
import {data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {floorEncounterGroups} from '../src/core/encounter-groups.js';
import {instinctCast,stepBattle} from '../src/core/battle.js';
import {unitKey} from '../src/core/buffs.js';
import {monsterInCategory} from '../src/application/monster-catalog.js';
import {drumStats} from '../src/core/monster-workshop.js';
import {callMonsterAlly,reinforcementRoster} from '../src/core/battle-reinforcements.js';

function game(mode,ids) {
  const encounters={...data.encounters,colony_trial:{enemies:ids,escape:true,text:'巣の戦闘'}};
  const g=new GameEngine({...data,encounters},495);
  drain(g);
  g.startBattle('colony_trial',{win:[],lose:[],escape:[]},{battleMode:mode,manualTurns:true,naturalPreemptive:false});
  g.random=()=>0.5;
  return g;
}
function turn(g,index) {
  const b=g.state.battle;
  b.acted=[];
  b.turnQueue=[unitKey(b.enemies[index]),unitKey(g.state.actors.ada)];
  b.turnIndex=0;
  assert.ok(stepBattle(g));
}
function reload(g) {
  const saved=g.save();
  g.load(saved);
  assert.equal(g.save(),saved);
  return g.state.battle.enemies;
}

for(const mode of ['classic','frontline']){
  test(mode+' 鍛冶屋が武器を呼び、打ち直した個体だけが奥義を使える',()=>{
    const g=game(mode,['orc_10_smith']);
    turn(g,0);
    assert.equal(reload(g)[1].id,'armament_blood_bokken');
    turn(g,0);
    assert.equal(g.state.battle.enemies[1].forgedBy,'enemy_0');
    turn(g,1);
    assert.equal(g.state.battle.enemies[1].forgeRound,1);
    turn(g,0);
    assert.equal(reload(g).length,2);
  });
  test(mode+' 武具を落とした個体は打ち直した奥義を使えない',()=>{
    const g=game(mode,['orc_10_smith','armed_spiral_bee']);
    turn(g,0);
    const bee=g.state.battle.enemies[1];
    assert.equal(bee.forgedBy,'enemy_0');
    bee.monsterKit.piece.at='floor';
    turn(g,1);
    assert.equal(bee.forgeRound,undefined);
  });
  test(mode+' 骨太鼓は全員の6能力を3段まで上げ、鍛冶と治療を止める',()=>{
    const g=game(mode,['orc_5_drummer','orc_10_smith','slime_5_honey']);
    const base={...g.state.battle.enemies[2].stats};
    for(let index=0;index<4;index++) turn(g,0);
    const units=reload(g), honey=units[2];
    assert.deepEqual(honey.stats,drumStats(base,3));
    assert.equal(honey.hp,base.hp);
    assert.equal(honey.drumStacks,3);
    assert.equal(units[0].drumStacks,undefined);
    turn(g,1);turn(g,2);
    assert.equal(g.state.battle.enemies.length,3);
    assert.equal(g.state.battle.reinforcements?.length??0,0);
  });
  test(mode+' はちみつが蜂を1体だけ呼び、熊が食べて回復する',()=>{
    const g=game(mode,['honey_bear','slime_5_honey']);
    turn(g,1);turn(g,1);
    const [bear,honey,bee]=reload(g);
    assert.equal(bee.id,'nectar_bee');
    assert.equal(g.state.battle.enemies.length,3);
    const low=Math.floor(bear.stats.hp/2)-1;
    bear.hp=low;
    turn(g,0);
    assert.equal(honey.hp,0);
    assert.equal(bear.hp,low+Math.ceil(bear.stats.hp/2));
    reload(g);
  });
  test(mode+' 蜂の女王が呼んだ返し針蜂も最初の一刺しで針を失う',()=>{
    const g=game(mode,['queen_bee']);
    turn(g,0);
    const bee=g.state.battle.enemies[1];
    assert.equal(bee.id,'barb_bee');
    turn(g,1);
    assert.equal(bee.barbSpent,true);
    assert.ok(g.state.members.some(id=>g.state.actors[id].statuses.includes('bleeding')));
    reload(g);
  });
  test(mode+' 蜜運び蜂が負傷者を選び、回収蟻は隊員の罠を外す',()=>{
    const g=game(mode,['nectar_bee','salvage_ant','door_ant']);
    const b=g.state.battle,patient=b.enemies[2];
    patient.hp=1;
    turn(g,0);
    assert.ok(patient.hp>1);
    b.traps=[{owner:'actor:nio',target:'actor:nio',skill:'trap_dummy',remaining:2}];
    turn(g,1);
    assert.equal(b.traps[0].remaining,1);
  });
  test(mode+' 女王の増援は満員なら待ち、不正な呼び主を復元しない',()=>{
    const ids=['queen_bee','stitch_bee','door_ant','honey_bear','soldier_ant'];
    const g=game(mode,ids);
    assert.equal(callMonsterAlly(g,g.state.battle.enemies[0]),false);
    assert.equal(reinforcementRoster({enemies:ids},[{kind:'ally_call',caller:'enemy_4',round:1}],1,data.enemies),null);
  });
}
test('蟻20種と蜂25種を収録し、螺旋蜂は蜂と武器＋生き物の両ページに載る',()=>{
  const enemies=Object.values(data.enemies);
  for(const [category,count] of [['ant',20],['bee',25]]){
    const colony=enemies.filter(e=>e.ecology===category);
    assert.equal(colony.length,count);
    assert.equal(new Set(colony.map(e=>data.assets.images[e.sprite])).size,count);
    for(const e of colony)assert.ok(monsterInCategory(e,category));
  }
  for(const category of ['bee','weapon-creature'])assert.ok(monsterInCategory(data.enemies.armed_spiral_bee,category));
  assert.ok(monsterInCategory(data.enemies.jackknife,'weapon'));
  assert.ok(!monsterInCategory(data.enemies.armed_spiral_bee,'weapon'));
});


const regimentIds = {
  ant:['ashigaru','bulwark','bowyer','banner','ration','sapper','iai','crimson','rearguard','shogun'],
  bee:['squire','pike','aegis','lancer','pennon','twinlance','billhook','blacklance','paladin','marshal']
};
test('軍蟻10種と騎士蜂10種は両方式で抽選でき、兵科に応じた列と個別画像を持つ',()=>{
  const d={...data,enemies:{...data.enemies},encounters:{...data.encounters}},sprites=new Set();
  for(const [kind,prefixes] of Object.entries(regimentIds))for(const prefix of prefixes){
    const id=prefix+'_'+kind,def=data.enemies[id],floor=def.minEncounterLevel;
    assert.ok(monsterInCategory(def,kind),id);
    const sprite=data.assets.images[def.sprite];
    assert.ok(sprite && !sprites.has(sprite),id);
    sprites.add(sprite);
    const pools=floorEncounterGroups(d,{id:'regiment_trial',dungeon:'shifting_labyrinth',floor,recommendedLevel:floor});
    for(const pool of [pools.encounterPool,pools.frontlineEncounterPool]){
      const group=pool.find(row=>row.encounter.endsWith('_regiment_'+id));
      assert.ok(group?.weight>0,id);
      assert.ok(d.encounters[group.encounter].enemies.some(e=>d.enemies[e].species===id),id);
    }
    assert.ok([0,1,2].includes(def.combatRow));
    if(id!=='ration_ant')assert.ok(monsterInCategory(def,'weapon-creature'),id);
  }
  assert.equal(sprites.size,20);
});
for(const mode of ['classic','frontline']){
  test(mode+' 槍衾は同族がいる時だけ、居合は構えの後だけ使える',()=>{
    const g=game(mode,['ashigaru_ant','iai_ant','squire_bee']),b=g.state.battle;
    turn(g,0);assert.ok(b.log.some(x=>x.includes('槍衾')));
    turn(g,1);assert.ok(b.buffs.some(e=>e.sourceSkill==='reg_sheathe'));
    reload(g);
    turn(g,1);assert.ok(g.state.battle.log.some(x=>x.includes('抜き打ち')));
    const solo=game(mode,['ashigaru_ant','squire_bee']);turn(solo,0);
    assert.ok(!solo.state.battle.log.some(x=>x.includes('槍衾')));
  });
  test(mode+' 盾列は同族への物理単体攻撃を受け流し、盾を失うと割り込めない',()=>{
    for(const [guardId,friend] of [['bulwark_ant','ashigaru_ant'],['aegis_bee','pike_bee']]){
      const g=game(mode,[guardId,friend]);turn(g,0);
      const [guard,other]=reload(g),ada=g.state.actors.ada,otherHp=other.hp;
      instinctCast(g,ada,other,'attack','試験の単体攻撃');
      assert.equal(other.hp,otherHp);
      assert.ok(guard.hp<guard.stats.hp);
      assert.ok(!g.state.battle.buffs.some(e=>e.sourceSkill==='reg_guard_line'));
      turn(g,0);
      instinctCast(g,ada,guard,'fire','試験の火');
      assert.notEqual(guard.monsterKit.piece.at,guard.instance);
      instinctCast(g,ada,other,'attack','試験の単体攻撃');
      assert.ok(other.hp<otherHp);
    }
  });
  test(mode+' 盾騎蜂だけになったら護衛から通常攻撃に移る',()=>{
    const g=game(mode,['aegis_bee']);
    turn(g,0);
    assert.ok(g.state.battle.log.some(line=>line.includes('攻撃')));
    assert.equal(g.state.battle.buffs.length,0);
  });
  test(mode+' 工兵は返し針を設置し、旗は装備している間だけ部隊を強化する',()=>{
    const g=game(mode,['sapper_ant','banner_ant','ashigaru_ant']);
    turn(g,0);assert.equal(g.state.battle.traps[0].skill,'trap_barb');
    turn(g,1);assert.equal(g.state.battle.buffs.filter(e=>e.sourceSkill==='reg_standard').length,3);
    reload(g);
    const lone=game(mode,['banner_ant','ashigaru_ant']),flag=lone.state.battle.enemies[0];
    instinctCast(lone,lone.state.actors.ada,flag,'fire','旗を焼く');
    assert.equal(flag.monsterKit.piece.at,'spent');turn(lone,0);
    assert.ok(!lone.state.battle.buffs.some(e=>e.sourceSkill==='reg_standard'));
  });
  test(mode+' 軍配と騎士団長は一戦に一度だけ自軍の兵を呼ぶ',()=>{
    for(const [leader,troop] of [['shogun_ant','ashigaru_ant'],['marshal_bee','pike_bee']]){
      const g=game(mode,[leader]);turn(g,0);
      assert.equal(reload(g)[1].id,troop);
      turn(g,0);assert.equal(g.state.battle.enemies.length,2);
    }
  });
}

const knightFloors = {wax_knight_bee:13,flower_errant_bee:18,needle_duelist_bee:22,amber_grail_bee:28,mourning_knight_bee:34};
test('五騎は通常遭遇に加わり、フロントラインには複数列の専用編成がある',()=>{
  const d={...data,enemies:{...data.enemies},encounters:{...data.encounters}};
  for(const [id,floor] of Object.entries(knightFloors)){
    const def=data.enemies[id];
    assert.equal(def.minEncounterLevel,floor);
    assert.ok(monsterInCategory(def,'bee') && monsterInCategory(def,'weapon-creature'));
    const pool=floorEncounterGroups(d,{id:'knight_trial',dungeon:'shifting_labyrinth',floor,recommendedLevel:floor});
    assert.ok(!pool.encounter.endsWith('_order_'+id));
    assert.ok(pool.encounterPool.some(e=>e.weight>0 && e.encounter.endsWith('_order_'+id)));
    const ranked=pool.frontlineEncounterPool.find(e=>e.weight>0 && e.encounter.endsWith('_fl_order_'+id));
    const encounter=d.encounters[ranked.encounter];
    const index=encounter.enemies.findIndex(key=>d.enemies[key].species===id);
    assert.equal(encounter.frontlinePositions[index].depth,def.combatRow);
    assert.ok(new Set(encounter.frontlinePositions.map(p=>p.depth)).size>1);
  }
});
for(const mode of ['classic','frontline']){
  test(mode+' 蜜蝋の盾は蜂をかばい、火で焼くと護衛できない',()=>{
    const g=game(mode,['wax_knight_bee','pike_bee']);
    turn(g,0);
    const [guard,ally]=g.state.battle.enemies,ada=g.state.actors.ada,hp=ally.hp;
    instinctCast(g,ada,ally,'attack','盾を試す');assert.equal(ally.hp,hp);
    assert.ok(guard.hp<guard.stats.hp);
    instinctCast(g,ada,guard,'fire','盾を焼く');assert.equal(guard.monsterKit.piece.at,'spent');
    turn(g,0);instinctCast(g,ada,ally,'attack','もう一度突く');assert.ok(ally.hp<hp);
  });
  test(mode+' 花槍は構えた次の手番に出血を与え、決闘卿は出血中の隊員を狙う',()=>{
    const g=game(mode,['flower_errant_bee','needle_duelist_bee']);
    for(const id of g.state.members)g.state.actors[id].hp=500;
    turn(g,0);assert.ok(g.state.battle.buffs.some(b=>b.sourceSkill==='reg_charge'));
    turn(g,0);const target=g.state.members.map(id=>g.state.actors[id]).find(u=>u.statuses.includes('bleeding'));
    assert.ok(target);const hp=target.hp;
    turn(g,1);assert.ok(target.hp<hp);
    assert.ok(g.state.battle.log.some(l=>l.includes('返しの二突き')));
  });
  test(mode+' 琥珀杯は負傷した魔物を治療し、喪章騎士は仲間の戦死後に弔剣を使う',()=>{
    const g=game(mode,['amber_grail_bee','mourning_knight_bee','pike_bee']);
    const b=g.state.battle,patient=b.enemies[2];patient.hp=1;
    patient.statuses.push('poison','bleeding');
    turn(g,0);assert.ok(patient.hp>1);assert.ok(!patient.statuses.includes('poison') && !patient.statuses.includes('bleeding'));
    b.round=2;turn(g,1);assert.ok(!b.log.some(l=>l.includes('喪章の弔剣')));
    patient.hp=0;turn(g,1);assert.ok(b.log.some(l=>l.includes('喪章の弔剣')));
  });
}
