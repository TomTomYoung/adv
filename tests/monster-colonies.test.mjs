import test from 'node:test';
import assert from 'node:assert/strict';
import {data,drain} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {floorEncounterGroups} from '../src/core/encounter-groups.js';
import {applyGuard} from '../src/core/battle-turns.js';
import {battleAction,battleSkillPlan,instinctCast,stepBattle} from '../src/core/battle.js';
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
test('蟻30種と蜂30種を収録し、螺旋蜂は蜂と武器＋生き物の両ページに載る',()=>{
  const enemies=Object.values(data.enemies);
  for(const [category,count] of [['ant',30],['bee',30]]){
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

const knightFloors = {wax_knight_bee:13,flower_errant_bee:18,needle_duelist_bee:22,amber_grail_bee:28,mourning_knight_bee:34,
  gatewarden_bee:16,battering_ram_bee:21,vesper_knight_bee:26,windlass_bee:32,bellows_knight_bee:38};
test('蜂騎士は通常遭遇に加わり、フロントラインには複数列の専用編成がある',()=>{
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

for (const mode of ['classic','frontline']) {
  test(mode+' 城門盾を五連撃で開け、五発目が元の標的に届く',()=>{
    const g=game(mode,['gatewarden_bee','pike_bee']);
    turn(g,0);
    const [gate,ally]=reload(g),ada=g.state.actors.ada;
    assert.equal(gate.gatePlates,4);
    const hp=ally.hp,shieldHp=gate.hp;
    g.data={...g.data,skills:{...g.data.skills,trial_combo:{...g.data.skills.reg_twin,hitCount:5}}};
    instinctCast(g,ada,ally,'trial_combo','試験の五連撃');
    assert.equal(gate.gatePlates,0);assert.ok(gate.hp<shieldHp);assert.ok(ally.hp<hp);
    assert.equal(g.state.battle.log.filter(l=>l.includes('試験の五連撃') && l.includes(ally.name)).length,1);
    turn(g,0);assert.equal(gate.gatePlates,0);
  });
  test(mode+' 破城槌は予告した隊員に突撃し、防御された時だけ引き抜きに一手使う',()=>{
    for(const guard of [true,false]){
      const g=game(mode,['battering_ram_bee']);turn(g,0);
      const [ram]=reload(g),b=g.state.battle,target=g.state.actors[ram.ramTarget];
      assert.ok(target);
      if(guard)applyGuard(b,target);
      const hp=target.hp;turn(g,0);
      assert.ok(target.hp<hp);assert.equal(!!ram.ramRecovery,guard);
      assert.equal(ram.ramTarget,undefined);
      const after=target.hp;turn(g,0);
      assert.equal(target.hp,after);assert.equal(ram.ramRecovery,undefined);assert.equal(!!ram.ramTarget,!guard);
    }
  });
  test(mode+' 晩鐘は弓と術を数えず、三打目で敵味方が一手ずつ失う',()=>{
    const g=game(mode,['vesper_knight_bee','pike_bee']);turn(g,0);
    const [bell,ally]=reload(g),b=g.state.battle,ada=g.state.actors.ada;
    g.data={...g.data,skills:{...g.data.skills,trial_arrow:{...g.data.skills.reg_longpike,projectile:true}}};
    instinctCast(g,ada,bell,'trial_arrow','試験の矢');
    instinctCast(g,ada,bell,'ice','試験の氷');
    assert.equal(bell.bellCount,1);
    instinctCast(g,ada,bell,'attack','一打');assert.equal(bell.bellCount,2);
    instinctCast(g,ada,bell,'attack','二打');assert.equal(bell.bellCount,0);
    assert.equal(b.stuns[unitKey(bell)],undefined);assert.equal(b.stuns[unitKey(ally)],1);
    for(const id of g.state.members)assert.equal(b.stuns[unitKey(g.state.actors[id])],1);
    turn(g,1);assert.equal(b.stuns[unitKey(ally)],undefined);
  });
  test(mode+' 錨鎖で後列から騎士を殴れる。反撃しなければ予告した隊員だけを殴る',()=>{
    const g=game(mode,['pike_bee','windlass_bee']);turn(g,1);
    const [ally,knight]=reload(g),s=g.state,b=s.battle,actor=s.actors[knight.anchorTarget];
    if(mode==='frontline'){
      b.frontline.positions[unitKey(actor)].depth=1;
      b.frontline.positions[unitKey(knight)].depth=2;
    }
    const plan=battleSkillPlan(g,actor.id,'attack',knight.instance);
    assert.ok(plan.ok);if(mode==='frontline')assert.equal(plan.requiredRange,1);
    const hp=knight.hp;b.acted=[];b.turnQueue=[unitKey(actor),unitKey(ally)];b.turnIndex=0;
    assert.ok(battleAction(g,{action:'skill',skill:'attack',target:knight.instance}));
    assert.ok(knight.hp<hp);assert.equal(knight.anchorTarget,undefined);
    if(mode==='frontline')assert.equal(battleSkillPlan(g,actor.id,'attack',knight.instance).ok,false);
    turn(g,1);assert.ok(knight.anchorTarget);const marked=s.actors[knight.anchorTarget],before=marked.hp;
    turn(g,1);assert.ok(marked.hp<before);assert.equal(knight.anchorTarget,undefined);
  });
  test(mode+' 鎖の相手が倒れるか籠手を落とすと巻き取れない',()=>{
    const g=game(mode,['windlass_bee','pike_bee']);turn(g,0);
    const [knight]=g.state.battle.enemies,actor=g.state.actors[knight.anchorTarget];
    instinctCast(g,actor,knight,'fire','錨鎖を落とす');assert.equal(knight.anchorTarget,undefined);
    const h=game(mode,['windlass_bee','pike_bee']);turn(h,0);
    const [holder,soldier]=h.state.battle.enemies,victim=h.state.actors[holder.anchorTarget];
    victim.hp=1;instinctCast(h,soldier,victim,'attack','とどめ');assert.equal(holder.anchorTarget,undefined);
  });
  test(mode+' 踏鞴と被火で炉熱2、水で全消去、双炉拳を二発放って空になる',()=>{
    const g=game(mode,['bellows_knight_bee']);turn(g,0);
    const [furnace]=reload(g),b=g.state.battle,ada=g.state.actors.ada;
    assert.equal(furnace.furnaceHeat,1);
    instinctCast(g,ada,furnace,'fire','炉に火を入れる');assert.equal(furnace.furnaceHeat,2);
    instinctCast(g,ada,furnace,'water_bash','炉を冷ます');assert.equal(furnace.furnaceHeat,0);
    turn(g,0);assert.equal(furnace.furnaceHeat,1);
    turn(g,0);assert.equal(furnace.furnaceHeat,2);
    for(const id of g.state.members)g.state.actors[id].hp=500;
    turn(g,0);assert.equal(furnace.furnaceHeat,0);
    assert.equal(b.log.filter(l=>l.includes('の双炉拳。')).length,2);
  });
}

const companyFloors = {
  rainmantle_archer_ant:9,satchel_medic_ant:12,nagamaki_ant:15,jitte_officer_ant:18,
  bayonet_rifle_ant:20,wire_signaller_ant:23,shutter_lamp_ant:26,conch_captain_ant:29,
  horo_courier_ant:34,trestle_pioneer_ant:38
};
test('蟻兵十種は各出現階の両遭遇表に入り、専用画像と装備を持つ',()=>{
  const d={...data,enemies:{...data.enemies},encounters:{...data.encounters}};
  for(const [id,floor] of Object.entries(companyFloors)){
    const def=d.enemies[id];
    assert.equal(def.minEncounterLevel,floor);
    assert.ok(monsterInCategory(def,'ant') && monsterInCategory(def,'weapon-creature'));
    assert.ok(d.assets.images[def.sprite].endsWith('/'+id+'.webp'));
    const pool=floorEncounterGroups(d,{id:'company_trial',dungeon:'shifting_labyrinth',floor,recommendedLevel:floor});
    assert.ok(!pool.encounter.endsWith('_company_'+id));
    assert.ok(pool.encounterPool.some(g=>g.weight>0 && g.encounter.endsWith('_company_'+id)));
    const group=pool.frontlineEncounterPool.find(g=>g.weight>0 && g.encounter.endsWith('_fl_company_'+id));
    const encounter=d.encounters[group.encounter];
    const i=encounter.enemies.findIndex(k=>d.enemies[k].species===id);
    assert.equal(encounter.frontlinePositions[i].depth,def.combatRow);
    assert.ok(new Set(encounter.frontlinePositions.map(p=>p.depth)).size>1);
  }
});
for(const mode of ['classic','frontline']){
  test(mode+' 雨呼び矢の濡れを霜羽が二度狙い、和弓を失うと射てない',()=>{
    const g=game(mode,['rainmantle_archer_ant','soldier_ant']),b=g.state.battle;
    turn(g,0);const victim=g.state.members.map(k=>g.state.actors[k]).find(a=>a.statuses.includes('wet'));
    assert.ok(victim);victim.hp=500;turn(g,0);
    assert.equal(b.log.filter(l=>l.includes('霜羽の二矢。')).length,2);
    assert.ok(victim.hp<500);
    instinctCast(g,victim,b.enemies[0],'fire','和弓を焼く');turn(g,0);
    assert.equal(b.log.filter(l=>l.includes('霜羽の二矢。')).length,2);
  });
  test(mode+' 長巻は一手構え、同じ列をまとめて出血させる',()=>{
    const g=game(mode,['nagamaki_ant']),b=g.state.battle;
    turn(g,0);reload(g);
    const actors=g.state.members.map(k=>g.state.actors[k]);
    assert.ok(actors.length>=2);
    if(mode==='frontline')actors.forEach((a,i)=>{g.state.battle.frontline.positions[unitKey(a)]={depth:i===actors.length-1?1:0,lane:i};});
    actors.forEach(a=>{a.hp=500;});
    turn(g,0);const hit=actors.filter(a=>a.statuses.includes('bleeding'));
    assert.ok(hit.length>0);
    if(mode==='classic')assert.equal(hit.length,actors.length);
    else{
      const pos=g.state.battle.frontline.positions,depth=pos[unitKey(hit[0])].depth;
      assert.deepEqual(hit,actors.filter(a=>pos[unitKey(a)].depth===depth));
    }
  });
  test(mode+' 歩兵は装填後に最もHPの少ない相手を狙撃し、十手は防御中の隊員を捕らえる',()=>{
    const g=game(mode,['bayonet_rifle_ant','jitte_officer_ant']),b=g.state.battle;
    const team=g.state.members.map(k=>g.state.actors[k]),victim=team.at(-1);
    team.forEach(a=>{a.hp=501;});victim.hp=450;
    turn(g,0);assert.ok(b.buffs.some(x=>x.sourceSkill==='ant_rifle_load'));
    turn(g,0);assert.ok(victim.hp<450);
    applyGuard(b,victim);turn(g,1);assert.equal(b.stuns[unitKey(victim)],1);assert.ok(!b.guards.includes(victim.id));
    assert.ok(b.buffs.some(x=>x.id==='trip'&&x.target===unitKey(victim)));
  });
  test(mode+' 通信工兵が負傷時だけ衛生兵を一度呼び、衛生兵の包帯は二回使える',()=>{
    const g=game(mode,['wire_signaller_ant','bayonet_rifle_ant']),b=g.state.battle;
    turn(g,0);assert.equal(b.enemies.length,2);
    const patient=b.enemies[1];patient.hp=1;turn(g,0);
    const [caller,wounded,medic]=reload(g);
    assert.equal(medic.id,'satchel_medic_ant');
    assert.equal(callMonsterAlly(g,caller),false);
    wounded.statuses.push('poison','bleeding');turn(g,2);
    assert.ok(wounded.hp>1 && !wounded.statuses.includes('bleeding') && !wounded.statuses.includes('poison'));
    assert.equal(medic.mp,4);wounded.hp=1;turn(g,2);assert.equal(medic.mp,0);
    wounded.hp=1;turn(g,2);assert.equal(wounded.hp,1);
    const broken=game(mode,['wire_signaller_ant','soldier_ant']),lost=broken.state.battle.enemies[0];
    instinctCast(broken,broken.state.actors.ada,lost,'fire','電話を落とす');lost.hp=1;turn(broken,0);
    assert.equal(broken.state.battle.enemies.length,2);
  });
  test(mode+' 法螺は複数の味方を起こし、遮光灯は味方のくらやみを消して必中を付ける',()=>{
    const g=game(mode,['conch_captain_ant','shutter_lamp_ant','ashigaru_ant']),b=g.state.battle;
    const [captain,lamp,soldier]=b.enemies;
    lamp.statuses.push('sleep');soldier.statuses.push('paralysis','blindness');
    turn(g,0);assert.ok(!lamp.statuses.includes('sleep')&&!soldier.statuses.includes('paralysis'));
    turn(g,1);assert.ok(!soldier.statuses.includes('blindness'));
    for(const u of [captain,lamp,soldier])assert.ok(u.statuses.includes('sure_hit'));
    b.round=3;turn(g,0);assert.equal(b.buffs.filter(x=>x.sourceSkill==='ant_conch_march').length,3);
  });
  test(mode+' 黒母衣は損害が出るまで遺令を温存し、架橋工兵の渡板と罠外しは状況で切り替わる',()=>{
    const g=game(mode,['horo_courier_ant','trestle_pioneer_ant','ashigaru_ant']),b=g.state.battle;
    turn(g,0);assert.equal(b.enemies[0].mp,8);
    turn(g,1);assert.equal(b.buffs.filter(x=>x.sourceSkill==='ant_bridge_cross').length,3);
    b.enemies[2].hp=0;turn(g,0);assert.equal(b.enemies[0].mp,2);
    assert.ok(b.buffs.some(x=>x.id==='exp_breath30'&&x.target===unitKey(b.enemies[1])));
    const actor=g.state.actors.ada;instinctCast(g,actor,actor,'trap_dummy','偽の踏板');
    const dummy=b.traps.find(t=>t.skill==='trap_dummy'),count=dummy.remaining;
    turn(g,1);assert.equal(dummy.remaining,count-1);
    assert.ok(b.buffs.some(x=>x.sourceSkill==='ant_bridge_clear'&&x.target===unitKey(b.enemies[1])));
  });
}
