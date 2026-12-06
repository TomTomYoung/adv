import {durationText,modifierKind,statusLevelText} from '../src/application/status-description.js';
import {BATTLE_STATUS_DEFINITIONS,guardDamageRate} from '../src/core/battle-turns.js';

const statLabels={str:'力',vit:'防御',agi:'速さ',int:'知力'};
const elementLabels={physical:'物理',magic:'魔力',fire:'炎',ice:'氷',lightning:'雷',water:'水',light:'光',earth:'地',wind:'風',dark:'闇'};
const categoryLabels={parameter:'パラメータ異常',magic:'魔術系',physical:'身体異常'};
const trapSources={weakened:['針','矢'],enfeebled:['ガス'],arcane_malaise:['魔法陣']};

const buffEffect=def=>{
  const parts=[];
  for(const [key,n] of Object.entries(def.stats??{}))parts.push(`${statLabels[key]??key}×${n}`);
  for(const [element,n] of Object.entries(def.resist??{}))parts.push(`${elementLabels[element]??element}被ダメージ×${n}`);
  if(def.physicalPower!==undefined)parts.push(`次の行動の物理威力×${def.physicalPower}`);
  if(def.physicalTaken!==undefined)parts.push(`次の物理被害1回×${def.physicalTaken}`);
  if(def.blocksMovement)parts.push('本人の移動を封じる。隊列交代には参加');
  if(def.classicAccuracyPenalty)parts.push(`Classic命中率−${def.classicAccuracyPenalty*100}ポイント`);
  return parts.join(' / ')||'数値補正なし';
};
const buffSources=(data,id)=>{
  const out=[];
  for(const [skillId,skill] of Object.entries(data.skills??{})){
    const effects=[...(skill.effects??[]),...(skill.selfEffects??[]),...Object.values(skill.levels??{}).flatMap(v=>[...(v.effects??[]),...(v.selfEffects??[])])];
    if(effects.some(e=>e.type==='buff'&&e.buff===id))out.push(`${skill.name} (${skillId})`);
  }
  return out;
};
function modifierCatalog(data,kind,{date}={}){
  const entries=Object.entries(data.buffs??{}).filter(([,def])=>modifierKind(def)===kind);
  const title=kind==='buff'?'バフ一覧':'デバフ一覧',lines=[`# ${title}`,'',`更新日: ${date??'未記録'}。作品版${data.game.version}。全${entries.length}件。`,'',
    '正本は [data/buffs.json](../data/buffs.json)。戦闘中だけ存在する一時補正で、状態異常とは別系統です。同じ能力について強化は最も強い倍率1つ、弱体は最も強い倍率1つを採用します。持続の1ターンは、敵味方の混合AGIキューが一巡する全体ターンです。使用者だけの手番ではなく、全体ターン終了時に残り回数を1減らします。移動阻止は次の巡の自動前進を判定した直後、行動キュー開始前に減らします。強制移動・戦闘不能者の退避は対象外です。先制の各行動では減らしません。next_action補正だけは全体ターンで減らさず、付与後の次の本人の行動機会に消費します。physical_hit補正は正の物理被害を受けた1回で消費し、被害0や魔法では消費しません。',''];
  for(const [id,def] of entries){
    lines.push(`## ${def.name} (${id})`,'',`分類：${kind==='buff'?'バフ':'デバフ'}。`,`効果：${buffEffect(def)}。`,`持続：${def.consume==='next_action'?'次の本人の行動機会まで（移動・防御・行動不能でも消費）':`${def.turns}ターン${def.consume==='physical_hit'?'以内の物理被害1回':''}`}。`,`付与元：${buffSources(data,id).join(' / ')||'直接定義'}。`,'');
  }
  return lines.join('\n').trimEnd()+'\n';
}
export const buffCatalog=(data,options)=>modifierCatalog(data,'buff',options);
export const debuffCatalog=(data,options)=>modifierCatalog(data,'debuff',options);

const statusSkillSources=(data,id)=>Object.entries(data.skills??{}).filter(([,skill])=>[...(skill.effects??[]),...(skill.selfEffects??[]),...Object.values(skill.levels??{}).flatMap(v=>[...(v.effects??[]),...(v.selfEffects??[])])].some(e=>e.type==='status'&&e.status===id)).map(([skillId,skill])=>`${skill.name} (${skillId})`);
export function statusCatalog(data,{date}={}){
  const entries=Object.entries(data.statuses??{}),lines=['# 状態異常一覧','',`更新日: ${date??'未記録'}。作品版${data.game.version}。共通管理の状態${entries.length}件（うち戦闘限定${entries.filter(([,e])=>e.battleOnly).length}件）＋防御・スタン2件。`,'',
    '状態異常Lvは全種類でLv1〜Lv3固定、Lv3が上限です。Lv未指定はLv1。全種類のLv1〜Lv3を設定済みです。ねむり・必中・鈍重・狂暴化・暴発・クリティカル関連4種の数値と持続・解除条件は2026-10-13時点の暫定値です。クリティカルは通常0%、発生時ダメージ2倍で、必中とは独立します。','',
    '## 共通管理の状態',''];
  for(const [id,def] of entries){
    const sources=[...statusSkillSources(data,id),...(trapSources[id]??[]).map(v=>`標準トラップ：${v}`)];
    if (id === 'blindness') sources.push('魔物の習性「煤煙」（Lv5以上）');
    if (id === 'ablaze') sources.push('油状態で火属性ダメージを受けたとき');
    lines.push(`### ${def.name} (${id})`,'',`分類：${categoryLabels[def.category]??'身体・環境状態'}${def.beneficial?'・有利な状態':''}${def.battleOnly?'・戦闘限定':''}。`,`持続：${def.battleOnly?'各Lvの持続、または戦闘終了まで':durationText(def.duration)}。`,`付与元：${sources.join(' / ')||'環境・スクリプト'}。`,'');
    if(def.stackOnReapply)lines.push('再付与が成功すると1段階上昇し、最大Lv3。解除後は初回の付与Lvから始まります。','');
    for(let level=1;level<=3;level++)lines.push(`#### Lv${level}`,'',def.levels?.[level]||level===1?`効果：${statusLevelText(id,def,level)}。`:'効果：未設定。','');
  }
  const guard=BATTLE_STATUS_DEFINITIONS.guarded,stun=BATTLE_STATUS_DEFINITIONS.stun;
  lines.push('## 戦闘限定状態','',`### ${guard.name} (${guard.id})`,'','分類：有利な戦闘限定状態。防御技能・盾の壁で付与。','');
  for(let level=1;level<=3;level++)lines.push(`#### Lv${level}`,'',`効果：1ターン、防御状態。受けるダメージ×${guardDamageRate(data,level)}。`,'');
  lines.push(
    `### ${stun.name} (${stun.id})`,'','分類：不利な戦闘限定状態。戦闘終了時に消える。','','#### Lv1','','効果：次の行動機会を1回失う。','','#### Lv2','','効果：次の行動機会を2回失う。','','#### Lv3','','効果：次の行動機会を3回失う。','');
  const feign=BATTLE_STATUS_DEFINITIONS.feigned_death;
  lines.push('### '+feign.name+' ('+feign.id+')','','習性「骨の再生」を持つ魔物はHPが0になると共通の骨の山の絵に変わり、仮死の対象として残ります。通常は'+feign.rounds+'巡後に最大HPの半分で復活します。セラと祈祷師はLv8の鎮魂でとどめを刺せます。全員が死亡・仮死なら直ちに勝利します。','');
  return lines.join('\n').trimEnd()+'\n';
}
