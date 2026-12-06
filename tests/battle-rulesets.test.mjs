import test from 'node:test';
import assert from 'node:assert/strict';
import {data,newGame} from './helpers.mjs';
import {equipGear} from '../src/core/equipment.js';
import {battleModes} from '../src/core/battle-modes.js';
import {battleSkillPlan,battleItemPlan} from '../src/core/battle.js';
import {battleRuleEntries} from '../src/application/battle-rulesets.js';
import {matrixKind,matrixSections,performanceMatrix} from '../src/application/battle-ruleset-matrix.js';
import {skillEntry} from '../src/application/ruleset-skills.js';
import {createTesterEngine,testerPreset} from '../src/application/battle-tester-model.js';

test('the adventure uses the saved player choice even for a scripted encounter with a different mode',()=>{
 assert.deepEqual(battleModes(data),['classic','frontline']);
 const g=newGame(123,structuredClone(data)),id='wild_pair_1';
 assert.equal(g.state.battleModePreference,'frontline');
 g.data.encounters[id].battleMode='classic';
 g.data.scripts.rule_trial={commands:[{op:'battle.start',encounter:id,battleMode:'classic',on_win:[],on_lose:[],on_escape:[]}]};
 g.run('rule_trial');assert.equal(g.state.battle.mode,'frontline');
 const field=structuredClone(g.state.battle);
 assert.ok(g.dispatch({type:'battle.mode.set',mode:'classic'}));assert.deepEqual(g.state.battle,field);
 const save=g.save();g.load(save);assert.equal(g.state.battleModePreference,'classic');assert.deepEqual(g.state.battle,field);
});

test('the same learned sweep and spell select different real targets, while a potion heals the same ally',()=>{
 for(const mode of ['classic','frontline']){
  const c=testerPreset(data,'cross');c.mode=mode;
  const g=createTesterEngine(data,c),actor=g.state.actors.ada;
  const job=g.data.jobs[actor.job];job.grants.push(...['thundercloud','spear_sweep'].map(skill=>({skill,level:1,api:'battle.skill',target:'all_enemies',maxTargets:8,lifetime:'equipped'})));
  job.equipment.weapon.push('spear');g.give('spear',1);equipGear(g.state,'ada','weapon','spear');
  g.state.inventory.spear--;actor.equipment.weapon='spear';
  const target=mode==='frontline'?'enemy:enemy_1':'enemy_1';
  for(const [skill,expected] of [['spear_sweep',['enemy_2','enemy_1','enemy_3']],['thundercloud',['enemy_0','enemy_1','enemy_4']]]){
   const checkpoint=g.save();
   const plan=battleSkillPlan(g,'ada',skill,target);assert.ok(plan.ok,plan.reason);
   assert.deepEqual(plan.targets.map(u=>u.instance),mode==='frontline'?expected:g.state.battle.enemies.map(e=>e.instance));
   const hp=g.state.battle.enemies.map(e=>e.hp);
   assert.ok(g.dispatch({type:'battle',action:'skill',skill,target}));
   assert.deepEqual(g.state.battle.enemies.filter((e,i)=>e.hp<hp[i]).map(e=>e.instance).sort(),plan.targets.map(e=>e.instance).sort());
   if(mode==='frontline'){
    const hits=g.state.battle.frontline.events.filter(e=>e.type==='hit'&&e.skill===skill);
    assert.equal(hits.length,expected.length);
    assert.ok(hits.every(e=>e.factor===(skill==='spear_sweep'?1.2:1.25)));
   }
   g.load(checkpoint);
  }
  const victim=g.state.actors.nio;victim.hp-=60;const before=victim.hp;
  g.state.inventory.potion=2;const ally=mode==='frontline'?'actor:nio':'nio';
  assert.ok(battleItemPlan(g,'ada','potion',ally).ok);
  assert.ok(g.dispatch({type:'battle',action:'item',item:'potion',target:ally}));
  assert.equal(victim.hp,before+45);assert.equal(g.state.inventory.potion,1);
 }
});

test('every species, item, battle skill and encounter is searchable under its shared ID',()=>{
 const rows=battleRuleEntries(data);
 for(const [db,kinds] of [[data.enemies,['enemy']],[data.items,['item']],[data.skills,['skill','magic']],[data.encounters,['encounter']],[data.fieldAbilities,['field-skill','field-magic']]]){
  const ids=new Set(rows.filter(e=>kinds.includes(e.category)).map(e=>e.id));
  for(const key of Object.keys(db))assert.ok(ids.has(key),key);
 }
 for(const entry of rows){
  assert.ok(entry.detail&&entry.groups.length,entry.id);
  for(const row of entry.groups.flatMap(g=>g.rows)){
   assert.ok(row.label&&row.classic&&row.frontline,entry.id);
   assert.doesNotMatch(row.classic+' '+row.frontline,/undefined|\[object Object\]|NaN/);
  }
 }
 const piperGroup=rows.find(e=>e.id.startsWith('band')&&e.detail.includes('ゴブリン笛吹き')&&e.detail.includes('疫病ネズミ'));
 const placement=piperGroup.groups[0].rows;
 assert.match(placement.find(r=>r.label==='初期配置・後衛').frontline,/ゴブリン笛吹き/);
 assert.match(placement.find(r=>r.label==='初期配置・前衛').frontline,/ネズミ/);
 assert.match(rows.find(e=>e.id==='move').name,/フロントライン専用/);
});

test('mode tables identify operands, costs and bounds, including inherited values at later skill levels',()=>{
 const entries=battleRuleEntries(data),entry=id=>entries.find(e=>e.id===id);
 const value=(id,label,group)=>entry(id).groups.filter(g=>!group||g.title===group).flatMap(g=>g.rows).find(r=>r.label===label);
 const same=(id,label,expected,group)=>{const r=value(id,label,group);assert.equal(r.classic,expected);assert.equal(r.frontline,expected);};
 same('thundercloud','消費MP','9');
 assert.equal(value('thundercloud','対象の防御に掛ける基礎式の係数'),undefined);
 same('thundercloud','基礎式に入れる対象の防御','物理成分には実際の防御。魔力・炎などの成分には0');
 const storm=value('thundercloud','基礎ダメージ式');
 assert.doesNotMatch(storm.classic,/1.25/);assert.match(storm.frontline,/使用者の知力 × 1.25/);
 assert.equal(value('spear_sweep','基礎式に入れる使用者の力の係数').frontline,'1.2倍');
 same('trap_barb','針1本の毒付与率','25%');same('medicine_echo','副作用で失うMP','6');
 same('exp_chain_flame','消費MP','8','技能Lv3　使用条件・消費');
 same('exp_chain_flame','使用者の知力に掛ける基礎式の係数','0.95','技能Lv3　効果1　ダメージ');
 same('trap_disarm','解除した罠を回収','あり','技能Lv3　探索効果');
});

test('skill references distinguish class level, character level, weapon learning and class/equipment permission',()=>{
 const entries=battleRuleEntries(data),rows=id=>entries.find(entry=>entry.id===id&&['skill','magic'].includes(entry.category)).groups.flatMap(group=>group.rows);
 const value=(id,label)=>rows(id).find(row=>row.label===label)?.classic;
 assert.match(value('class_rearguard','職業での習得'),/戦士 クラスLv2/);
 assert.match(value('water_wall','人物固有の習得'),/アダ 人物Lv3/);
 assert.equal(value('watergate_spellblade','使用できるクラス'),'魔法剣士');
 assert.equal(value('watergate_spellblade','必要な装備品'),data.items.exp_t2_sword.name);
 assert.equal(value('watergate_spellblade','表示するコマンド'),'剣技');
 assert.match(value('watergate_spellblade','必要な使用経験'),/20回/);
 assert.equal(value('spark_sword_flash','確定習得'),'なし');
 assert.equal(value('spark_sword_flash','実行時の閃き確率'),'4%');
});

test('every configured effect at every learned level has a labeled pair of cells, including its formula and self effects',()=>{
 const list=battleRuleEntries(data);
 for(const [id,base] of Object.entries(data.skills)){
  const groups=list.find(e=>['skill','magic'].includes(e.category)&&e.id===id).groups;
  const max=base.maxSkillLevel??(base.levelUp||base.levels?3:1);
  let skill={...base};
  for(let level=1;level<=max;level++){
   skill={...skill,...base.levels?.[level]};
   const prefix=max>1?'技能Lv'+level+'　':'';
   const cost=groups.find(g=>g.title===prefix+'使用条件・消費').rows.find(r=>r.label==='消費MP');
   assert.deepEqual([cost.classic,cost.frontline],[String(skill.mp),String(skill.mp)],id);
   for(const [kind,label] of [['effects','効果'],['selfEffects','使用者への追加効果']]){
    for(const [i,e] of (skill[kind]??[]).entries()){
     const group=groups.find(g=>g.title.startsWith(prefix+label+(i+1)+'　'));
     assert.ok(group?.rows.length,id+' '+kind+' '+i);
     if(e.formula)assert.ok(group.rows.some(r=>r.label.includes('基礎')&&r.classic&&r.frontline),id);
    }
   }
  }
 }
});

test('mode matrices align entities by performance, preserve repeated values and distinguish skill levels',()=>{
 const entries=battleRuleEntries(data);
 const weapons=entries.filter(entry=>matrixKind(entry)==='equipment');
 const sword=weapons.find(entry=>entry.id==='iron_sword');
 const potion=entries.find(entry=>matrixKind(entry)==='item'&&entry.id==='potion');
 assert.ok(sword&&potion);assert.equal(weapons.includes(potion),false);
 for(const [mode,range] of [['classic','距離制限なし'],['frontline','1〜2']]){
  const {rows,columns}=performanceMatrix(weapons,'equipment',mode);
  const row=rows.find(r=>r.entry===sword);
  assert.ok(columns.includes('装備で変わる力'));assert.deepEqual(row.values.get('装備で変わる力'),['＋5']);
  assert.deepEqual(row.values.get('通常攻撃の射程'),[range]);
 }
 const chain=entries.find(entry=>entry.id==='exp_chain_flame');
 assert.ok(matrixSections([chain]).includes('技能Lv3　使用条件・消費'));
 for(const [section,group] of [['','技能Lv1　使用条件・消費'],['技能Lv3　使用条件・消費','技能Lv3　使用条件・消費']]){
  const expected=chain.groups.find(g=>g.title===group).rows.find(r=>r.label==='消費MP').frontline;
  assert.deepEqual(performanceMatrix([chain],'magic','frontline',section).rows[0].values.get('消費MP'),[expected]);
 }
 const withNotes=entries.find(entry=>entry.groups.some(g=>g.title==='固有の効果・発動条件'&&g.rows.length>1));
 const notes=withNotes.groups.find(g=>g.title==='固有の効果・発動条件');
 assert.deepEqual(performanceMatrix([withNotes],matrixKind(withNotes),'classic',notes.title).rows[0].values.get('固有の処理'),notes.rows.map(r=>r.classic));
 assert.ok(entries.find(entry=>entry.id==='move').frontlineOnly);
 assert.ok(entries.some(entry=>entry.category==='encounter'&&entry.frontlineOnly));
});

test('status chances appear beside skill names in both mode overviews and in the comparison summary',()=>{
 const venom=data.skills.venom;
 const entries=[
  skillEntry(data,'venom',venom),
  skillEntry(data,'soot_combustion',data.skills.soot_combustion),
  skillEntry(data,'venom',{...venom,maxSkillLevel:2,levels:{2:{effects:[{type:'status',status:'poison',chance:0}]}}})
 ];
 assert.match(entries[0].detail,/命中した対象に80%の確率で毒を付与/);
 for(const mode of ['classic','frontline']){
  const table=performanceMatrix(entries,'skill',mode);
  assert.equal(table.columns[0],'状態付与率');
  assert.deepEqual(table.rows[0].values.get('状態付与率'),['命中した対象に80%の確率で毒を付与']);
  assert.deepEqual(table.rows[1].values.get('状態付与率'),[
   '命中した対象に100%の確率で毒を付与','命中した対象に100%の確率でくらやみを付与','使用者自身に100%の確率で煙幕を付与'
  ]);
  const level2=performanceMatrix([entries[2]],'skill',mode,'技能Lv2　対象・射程');
  assert.deepEqual(level2.rows[0].values.get('状態付与率'),['命中した対象に0%の確率で毒を付与']);
 }
});
