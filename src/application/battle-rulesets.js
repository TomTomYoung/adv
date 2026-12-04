import {mechanicEntries} from './mechanic-tables.js';
import {frontlineWeaponRange,rangeDamageFactor} from '../core/frontline-targeting.js';
import {abilityKind} from '../core/ability-category.js';
import {enemyFormation} from '../core/battle-frontline.js';
import {encounterPortraits} from './encounter-portraits.js';
import {bandEncounters,roleFormation,rosterMinimumLevel} from '../core/encounter-groups.js';
import {MONSTER_HABITS} from '../core/monster-habits.js';
import {conditionText,targetText} from './monster-catalog.js';
import {statLabels,elementLabels} from './skill-effects.js';
import {skillEntry} from './ruleset-skills.js';
import {ranks,section,times,percent,weapons,yesNo} from './ruleset-values.js';

function itemEntry(data,id,item){
  const info=section('使用・装備'),groups=[info],type={consumable:'消耗品',material:'素材',equipment:'装備品',key:'重要品',dungeon_tool:'迷宮道具'};
  info.add('種類',type[item.type]??'特殊な道具');info.add('戦闘中に使う',yesNo(item.battleSkill));
  info.add('戦闘外で道具として使う',yesNo(item.field));let detail;
  if(item.battleSkill){
    const ability=skillEntry(data,item.battleSkill,data.skills[item.battleSkill]);
    detail=ability.detail;info.add('1回で消費する個数','1個');
    groups.push(...ability.groups.filter(g=>g.title!=='習得・使用者'&&g.title!=='使用条件・消費'));
  }else if(item.slot){
    info.add('装備箇所',({weapon:'武器',armor:'防具',charm:'護符'})[item.slot]);info.add('装備種別',weapons[item.equipmentType]);
    for(const [k,n] of Object.entries(item.stats??{}))info.add('装備で変わる'+statLabels[k],(n>0?'＋':'')+n);
    if(item.slot==='weapon'){
      const [low,high]=frontlineWeaponRange(data,item.equipmentType);
      info.add('通常攻撃の対象','敵1体');info.add('通常攻撃の射程','距離制限なし',low+'〜'+high);
      if(low<=2&&high>=2)info.add('距離2の通常攻撃ダメージ','100%',percent(rangeDamageFactor(item.equipmentType,2)));
    }
    detail=weapons[item.equipmentType]+'として装備します。';
  }else detail=item.description?.split('。')[0]+'。';
  if(item.description&&item.description!==detail)info.add('道具の用途',item.description);
  info.add('識別ID',id);return {id,name:item.name,detail,groups,equipment:item.type==='equipment'};
}
function enemyEntry(data,id,e){
  const base=section('能力・報酬'),actions=section('行動・習性');
  if(e.breed)base.add('種族',e.breed);
  if(e.levelBand)base.add('レベル帯',e.levelBand);
  if(e.minEncounterLevel)base.add('出現する最低Lv',e.minEncounterLevel);
  for(const [k,n] of Object.entries(e.stats))base.add(statLabels[k],n);
  for(const [k,name] of Object.entries(elementLabels))base.add(name+'属性の被ダメージ係数',times(e.resist?.[k]??1));
  base.add('経験値',e.rewards.xp);base.add('所持金',e.rewards.gold+' G');
  if(e.drop){base.add('落とすアイテム',data.items[e.drop.item].name);base.add('落とす確率',percent(e.drop.chance));}
  base.add('戦闘での配置','プレイヤーの攻撃に隊列の射程制限なし',e.combatRow==null?'編成の初期配置に従う':ranks[e.combatRow]+'が基本。編成指定が優先');
  if(e.undead)base.add('不死者','該当');
  if(e.frontlineDefeat==='remain')base.add('撃破後の位置','隊列の位置を占めない','戦場に残って位置を占める');
  if(e.role)actions.add('戦い方',e.role);
  for(const [i,a] of (e.ai??[]).entries()){
    const skill=data.skills[a.skill],label='行動候補'+(i+1)+'・';actions.add(label+'技',skill.name);actions.add(label+'優先度',a.priority);
    if(a.condition)actions.add(label+'条件',conditionText(a.condition,data));
    actions.add(label+'対象',targetText(a,skill));
  }
  for(const h of e.habits??[]){const habit=MONSTER_HABITS[h];actions.add('習性・'+habit.name,habit.description);}
  if(e.classSkill||e.skill)actions.add('固有技能',data.skills[e.classSkill??e.skill].name);
  base.add('識別ID',id);
  return {id,name:e.name,detail:e.appearance??e.description?.split('。')[0]??(e.breed?e.breed+'の一種。':e.name+'の能力と行動。'),groups:[base,actions]};
}
function encounterEntry(data,id,name,enc,positions,band,exclusive=false){
  const group=section('編成'),order=new Map();
  for(const enemy of enc.enemies)order.set(enemy,(order.get(enemy)??0)+1);
  const roster=[...order].map(([k,n])=>data.enemies[k].name+' × '+n).join('、');
  group.add('出現する敵',roster);group.add('合計',enc.enemies.length+'体');group.add('逃走',yesNo(enc.escape));
  if(band){group.add('レベル帯',band.minLevel>band.maxLevel?'この帯では出現しない':band.minLevel===band.maxLevel?'Lv'+band.minLevel:'Lv'+band.minLevel+'〜'+band.maxLevel);group.add('1体の基礎経験値',band.rewards.xp);group.add('1体の基礎所持金',band.rewards.gold+' G');}
  for(let depth=0;depth<3;depth++){
    const row=enc.enemies.map((k,i)=>({name:data.enemies[k].name,...positions[i]})).filter(e=>e.depth===depth).sort((a,b)=>a.lane-b.lane);
    group.add('初期配置・'+ranks[depth],'プレイヤーの攻撃に隊列の射程制限なし',row.map(e=>(e.lane+1)+'番 '+e.name).join('、')||'なし');
  }
  for(const [i,r] of (enc.reinforcements??[]).entries()){
    const ref=key=>data.enemies[enc.enemies[Number(key.split('_')[1])]].name,label='増援'+(i+1)+'・';
    group.add(label+'魔物',data.enemies[r.enemy].name);group.add(label+'登場する巡',r.round);
    if(r.afterDefeat)group.add(label+'倒れている必要がある敵',ref(r.afterDefeat));
    if(r.whileAlive)group.add(label+'生存が必要な敵',ref(r.whileAlive));
    if(r.position)group.add(label+'優先する登場位置','隊列の指定なし',ranks[2-r.position.y]+'・'+(r.position.x+1)+'番');
  }
  if (exclusive) {
    for (const row of group.rows) row.classic = '出現しない';
    group.add('対応する戦闘方式','出現しない','フロントライン専用');
  }
  group.add('識別ID',id);
  return {id,name,frontlineOnly:exclusive,portraits:encounterPortraits(data,enc.enemies,positions),detail:[...order.keys()].length===1?data.enemies[enc.enemies[0]].name+'の編成。':[...order.keys()].map(k=>data.enemies[k].name).join('・')+'の混成。',groups:[group]};
}
export function battleRuleEntries(data){
  const entries=[],add=(category,entry)=>entries.push({category,...entry});
  const move=section('使用条件・効果');move.add('使用可否','使用不可','フロントライン専用');move.add('消費する手番','該当なし','1手番');move.add('行き先','該当なし','味方の前衛または後衛');move.add('横位置','該当なし','原則維持。塞がっていれば一番近い空き位置（同距離は左）');
  add('command',{id:'move',name:'移動（フロントライン専用）',frontlineOnly:true,detail:'自分が立つ隊列を変えます。',groups:[move]});
  for(const [id,s] of Object.entries(data.skills))add(abilityKind(id),skillEntry(data,id,s));
  for(const [id,s] of Object.entries(data.fieldAbilities))add(abilityKind(id,true),skillEntry(data,id,s,true));
  for(const [id,item] of Object.entries(data.items))add('item',itemEntry(data,id,item));
  for(const [id,e] of Object.entries(data.enemies))if(!e.species||e.species===id||!data.enemies[e.species])add('enemy',enemyEntry(data,id,e));
  for(const [id,enc] of Object.entries(data.encounters))add('encounter',encounterEntry(data,id,enc.text||id,enc,enemyFormation(enc,data.enemies)));
  for(const band of data.encounterGroups.bands)for(const group of bandEncounters(band)){
    const {id,enemies:ids,from}=group;
    const enc={enemies:ids,escape:true},positions=group.positions??(ids.some(k=>data.enemies[k].family)?roleFormation(ids,data.enemies):enemyFormation(enc,data.enemies));
    const minLevel=Math.max(band.minLevel,rosterMinimumLevel(data,group.roster),from?rosterMinimumLevel(data,band.groups[from]):1);
    const name=group.name?group.name+'（フロントライン専用）':data.enemies[ids[0]].name+'の編成';
    add('encounter',encounterEntry(data,'band'+band.minLevel+'/'+id,'Lv'+minLevel+'　'+name,enc,positions,{...band,minLevel},Boolean(from)));
  }
  return entries.concat(mechanicEntries(data));
}
