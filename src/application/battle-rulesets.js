import {abilityCategory} from '../core/ability-category.js';
import {enemyFormation} from '../core/battle-frontline.js';
import {roleFormation} from '../core/encounter-groups.js';
import {frontlineProfile} from '../core/frontline-targeting.js';

const targets={self:'自分',enemy:'敵1体',ally:'味方1人',all_enemies:'敵全体',all_allies:'味方全体'};
const areas={single:'選んだ1体',row:'選んだ対象と同じ列',column:'選んだ対象と同じ横位置の前後の列',cross4:'選んだ対象と上下左右の隣',around8:'選んだ対象と周囲8マス',side_all:'対象の陣営全体'};
const ranks=['前衛','中衛','後衛'];
const distance=r=>r.min===r.max?String(r.min):r.min+'〜'+r.max;
function skillRules(data,id,skill){
 const target=targets[skill.target],p=frontlineProfile(data,{equipment:{}},skill,id);
 if(id==='attack')return ['選んだ敵1体を装備武器で攻撃。','装備武器の射程内から敵1体を選ぶ。剣・槍・弓などの射程はアイテム欄に掲載。'];
 if(skill.effects.some(e=>e.type==='cover'))return ['自分以外の味方1人への単体攻撃を引き受ける。','前後または左右に隣り合う味方1人への単体攻撃を引き受ける。'];
 if(skill.effects.some(e=>e.type==='trigger_trap'))return ['設置済みの罠を1基選んで誘発する。','設置済みの罠を1基選んで誘発する。'];
 if(skill.target==='self')return ['自分に使用。','自分に使用。'];
 const ally=skill.target.includes('allies')||skill.target==='ally',range=ally?p.allyRange:p.range;
 const cap=skill.maxTargets?'最大'+skill.maxTargets+'体':'';
 const pick=skill.selection==='random_distinct'?'異なる相手を無作為に選ぶ':skill.selection==='lowest_hp_ratio'?'残りHP割合の低い順に選ぶ':'';
 const classic=[target,cap,pick||((skill.target.startsWith('all_')&&cap)?(ally?'隊員順':'遭遇順'):'')].filter(Boolean).join('・')+'。';
 const area=p.area.shape==='single'?target:areas[p.area.shape];
 const limit=p.maxAffected?'最大'+p.maxAffected+'体':cap;
 const rule=[area,limit,pick].filter(Boolean).join('・')+'。';
 const constrained=range.min>(ally?0:1)||range.max<(ally?1:4);
 const aim=constrained?(ally?'味方との段差':'射程')+distance(range)+'。':'';
 const factor=p.damageSeries.start===1?'':'威力'+p.damageSeries.start+'倍。';
 return [classic,rule+aim+factor];
}

function groupRule(ids,positions,data){
 return ranks.map((name,depth)=>{
  const names=ids.map((id,i)=>({name:data.enemies[id].name,...positions[i]}))
   .filter(u=>u.depth===depth).sort((a,b)=>a.lane-b.lane).map(u=>u.name);
  return names.length?name+'：'+names.join('、'):'';
 }).filter(Boolean).join(' ／ ');
}
export function battleRuleEntries(data){
 const out=[],add=(category,id,name,detail,classic,frontline)=>out.push({category,id,name,detail,classic,frontline});
 add('command','move','移動（フロントライン専用）','味方の隊列を変える行動。','使用できません。','1手番で前衛・後衛を移動。味方は自動交代しません。');
 for(const [id,s] of Object.entries(data.skills)){
  const condition=s.effects.find(e=>e.type==='status');
  const detail=s.description??data.items[id]?.description??(condition?'対象に「'+data.statuses[condition.status].name+'」を付与。':'');
  add(abilityCategory(id)==='magic'?'magic':'skill',id,s.name,detail,...skillRules(data,id,s));
 }
 for(const [id,item] of Object.entries(data.items)){
  let classic,frontline;
  if(item.battleSkill){
   [classic,frontline]=skillRules(data,item.battleSkill,data.skills[item.battleSkill]);
   classic+='1個消費。';frontline+='1個消費。';
  }else if(item.slot==='weapon'){
   classic='装備の性能を適用。通常攻撃は敵1体を選ぶ。';
   const [min,max]=data.game.battle.frontlineWeaponRanges[item.equipmentType]??[1,1];
   frontline='装備の性能を適用。通常攻撃の射程は'+distance({min,max})+'。';
  }else if(item.type==='equipment')classic=frontline='装備中の性能と補正を適用。';
  else classic=frontline='戦闘のアイテム欄では使用できません。';
  add('item',id,item.name,item.description??'',classic,frontline);
 }
 for(const [id,e] of Object.entries(data.enemies)){
  // Floor-scaled copies use the species' behaviour and appear with their exact level in encounters.
  if(e.species&&e.species!==id&&data.enemies[e.species])continue;
  const actions=[...new Set([...(e.ai??[]).map(a=>a.skill),e.classSkill].filter(Boolean))].map(k=>data.skills[k]?.name??k);
  const shared=[e.role,actions.length?'行動候補：'+actions.join('・')+'。':''].filter(Boolean).join(' ');
  add('enemy',id,e.name,shared,'習性・行動候補は共通。通常攻撃は列による射程制限を受けません。',
   (e.combatRow==null?'初期位置は編成欄に掲載。':'基本配置は'+ranks[e.combatRow]+'。')+'通常攻撃と技能は射程に従い、固有行動はそれぞれの発動条件に従います。');
 }
 const addGroup=(id,name,enc,positions)=>{
  const roster=enc.enemies.map(k=>data.enemies[k].name).join('、');
  add('encounter',id,name,roster,'この顔ぶれで出現。プレイヤーは列を指定せずに攻撃します。',groupRule(enc.enemies,positions,data));
 };
 for(const [id,enc] of Object.entries(data.encounters)){
  addGroup(id,enc.text||id,enc,enemyFormation(enc,data.enemies));
 }
 for(const band of data.encounterGroups.bands)for(const [id,group] of Object.entries(band.groups)){
  const ids=Object.entries(group).flatMap(([k,n])=>Array(n).fill(k));
  const enc={enemies:ids},position=ids.some(k=>data.enemies[k].family)?roleFormation(ids,data.enemies):enemyFormation(enc,data.enemies);
  addGroup('band'+band.minLevel+'/'+id,'Lv'+band.minLevel+'〜'+band.maxLevel+'　'+data.enemies[ids[0]].name+'の編成',enc,position);
 }
 return out;
}
