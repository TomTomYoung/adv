import {damageElementText,damageFormulaForElement,elementLabels,statLabels} from './skill-effects.js';
import {damageComponents,damagePowerType,effectHasElement} from '../core/damage-components.js';
import {guardDamageRate} from '../core/battle-turns.js';
import {CRITICAL_DAMAGE_MULTIPLIER} from '../core/status-effects.js';
import {trapParameters,induction} from './ruleset-traps.js';
import {TRAP_DURATION} from '../core/trap-skills.js';
import {expression,formulaParameters,percent,section,times,yesNo} from './ruleset-values.js';

export const effects={damage:'ダメージ',heal:'HP回復',restore_mp:'MP回復',drain_mp:'MP減少',status:'状態付与',cleanse:'状態解除',buff:'戦闘中の能力変化',guard:'防御',cover:'かばう',analyze:'魔物解析',repel:'くらがりを撃退',purge_undead:'不死者を祓う',lay_to_rest:'仮死からの復活を阻止',stun:'スタン',set_trap:'罠を設置',disarm_trap:'罠を解除',trigger_trap:'罠を誘発',medicine:'薬の作用',frontline_knockback:'後方へ押し戻す'};
const statusValues={
  evadesAttacks:['使用者が攻撃を回避',yesNo],dispelMagicElement:['命中判定前に解除する魔法の属性',k=>elementLabels[k]],refreshOnReapply:['再付与で残り巡数を初期値に戻す',yesNo],
  stepDamage:['1歩ごとのHP減少'],turnDamage:['1巡ごとのHP減少'],stepMpDamage:['1歩ごとのMP減少'],turnMpDamage:['1巡ごとのMP減少'],
  stepHpRate:['1歩ごとに失う最大HPの割合',percent],turnHpRate:['1巡ごとに失う最大HPの割合',percent],
  actionFailureChance:['手番を失う確率',percent],accuracyRate:['命中率に掛ける係数',times],
  confusionChance:['混乱行動の確率',percent],misfireChance:['暴発する確率',percent],damageWakeChance:['被弾で目覚める確率',percent],
  criticalChance:['会心発生率の加算',percent],criticalTakenChance:['被会心率の加算',percent],
  fireDamageTaken:['炎ダメージに掛ける係数',times],wetDamageScale:['濡れによる雷・氷の被ダメージ係数',times],wetBacklashRate:['雷・氷の術の反動（最大HP比）',percent],
  stackOnReapply:['再付与で段階上昇',yesNo],actionDisabled:['行動不能',yesNo],battleOnly:['戦闘終了時に解除',yesNo],beneficial:['有利な状態',yesNo],sureHit:['必中',yesNo],forcedAttack:['通常攻撃を強制',yesNo],guaranteedCritical:['会心が必ず発生',yesNo],guaranteedCriticalTaken:['必ず会心を受ける',yesNo],
};
export function statusRows(g,status,prefix=''){
  for(const [key,[name,format=String]] of Object.entries(statusValues))if(status[key]!==undefined)g.add(prefix+name,format(status[key]));
  for(const [stat,value] of Object.entries(status.stats??{}))g.add(prefix+statLabels[stat]+'に掛ける係数',times(value));
  for(const [unit,value] of Object.entries(status.duration??{}))g.add(prefix+({steps:'歩数での持続',turns:'戦闘での持続'}[unit]),value+(unit==='steps'?'歩':'巡'));
  if(status.category)g.add(prefix+'状態の種類',{parameter:'能力変化',physical:'身体',magic:'魔法'}[status.category]);
  if(status.blockedActions)g.add(prefix+'禁止される行動',status.blockedActions.map(k=>({magic:'魔法',skills:'スキル',items:'アイテム'}[k])).join('、'));
  if(status.recovery){g.add(prefix+'自然回復の初回確率',percent(status.recovery.initialChance));g.add(prefix+'自然回復率の巡ごとの加算',Number((status.recovery.increment*100).toFixed(3))+'ポイント');}
  if(status.medicineTrigger){g.add(prefix+'副作用の発動時期',status.medicineTrigger.on==='expiry'?'持続終了時':'次に魔法を使った時');g.add(prefix+'副作用で失うMP',status.medicineTrigger.mpLoss);}
}
function statusDetail(g,data,id){
  const s=data.statuses[id];g.add('状態名',s.name);
  if(s.description)g.add('状態の作用',s.description);
  statusRows(g,s);
  for(const [lv,delta] of Object.entries(s.levels??{}))statusRows(g,{...s,...delta},'状態Lv'+lv+'・');
}
export function buffDetail(g,data,id){
  const b=data.buffs[id];g.add('付与する効果',b.name);
  for(const [k,v] of Object.entries(b.stats??{}))g.add(statLabels[k]+'に掛ける係数',times(v));
  for(const [k,v] of Object.entries(b.resist??{}))g.add(elementLabels[k]+'属性の被ダメージ係数',times(v));
  if(b.turns!==undefined)g.add('持続',b.turns+'巡');
  if(b.consume)g.add('消費条件',b.consume==='next_action'?'次の本人の行動機会':b.consume);
  if(b.physicalPower!==undefined)g.add('次の物理攻撃のダメージ係数',times(b.physicalPower));
  if(b.physicalTaken!==undefined)g.add('次に受ける物理ダメージの係数',times(b.physicalTaken));
  if(b.blocksMovement)g.add('自発的な隊列移動','該当なし','禁止');
  if(b.classicAccuracyPenalty)g.add('命中率の低下',Number((b.classicAccuracyPenalty*100).toFixed(2))+'ポイント','なし');
}
const trapLimits={barb:'同じ設置者の針束に3本まで',pendulum:'戦場に1基まで',beacon:'各陣営に1基まで',dummy:'同じ設置者のダミーが残っている間は再設置不可',legacy:'相手が2体以上',return:'味方が2人以上',lifeline:'同じ対象には同時に1基。救命は対象ごとに1戦1回'};
function trapRows(g,skill,e){
  const kind=e.trap;
  const [condition,outcome]=skill.description.replace(/^1手で設置。\s*/,'').split(/\s*→\s*/);
  g.add('設置に使う手番','1手');
  g.add('発動条件',condition);
  if(outcome)g.add('発動時の処理',outcome);
  g.add('設置枠',kind==='dummy'?'本物と別枠。一度に3基':'通常は設置者1人につき本物1基。別の本物を設置すると交換');
  if(trapLimits[kind])g.add('設置の制限',trapLimits[kind]);
  if(TRAP_DURATION[kind])g.add('設置した巡を含む有効期間',TRAP_DURATION[kind]+'巡');
  g.add('戦場から消える条件','設置者が倒れる、戦闘終了、解除、または罠ごとの破損・消費');
  for(const [label,value] of trapParameters[kind]??[])g.add(label,value);
  if(skill.effects[0].element==='lightning'&&kind==='bell')g.add('次の魔法で肩代わりするMP','最大6、翌巡の終わりまで');
  g.add('罠誘発で起こること',induction['trap_'+kind+(kind==='bell'?'_'+e.element:'')]);

}
export function effectSection(data,skill,e,title,profile,id){
  const g=section(title+'　'+effects[e.type]),series=profile.damageSeries;
  const factor=series.basis==='power'?series.start:1;
  const components=e.type==='damage'?damageComponents(e):[];
  if(e.type==='damage')g.add('属性配合',damageElementText(e,true));
  else if(e.element)g.add('属性',elementLabels[e.element]);
  if(e.formula||e.amount!==undefined){
    const formula=e.formula?data.formulas[e.formula]:null;
    const damageFormula=power=>components.map(({element,weight})=>{
      const base=formula?expression(damageFormulaForElement(formula,element),power):String(e.amount)+(power===1?'':' × '+power);
      return components.length>1?elementLabels[element]+' '+percent(weight)+' × （'+base+'）':base;
    }).join(' ＋ ');
    const base=e.type==='damage'?damageFormula(1):formula?expression(formula):String(e.amount);
    const front=e.type==='damage'?damageFormula(factor):formula?expression(formula,factor):factor===1?base:base+' × '+factor;
    g.add(({damage:'基礎ダメージ式',heal:'基礎HP回復量',restore_mp:'基礎MP回復量',drain_mp:'基礎MP減少量'})[e.type]??'基礎値',base,front);
    if(formula)formulaParameters(g,e.type==='damage'&&!effectHasElement(e,'physical')?damageFormulaForElement(formula,'magic'):formula);
    if(e.type==='damage'){
      const refs=JSON.stringify(formula??{}),stats=['str','int'].filter(k=>refs.includes('source.stats.'+k)).map(k=>'使用者の'+statLabels[k]);
      g.add('基礎式に入れる対象の防御','物理成分には実際の防御。魔力・炎などの成分には0');
      g.add('威力補正の区分',damagePowerType(e)==='physical'?'物理威力':'魔法威力');
      if(series.basis==='final')g.add('初撃の防御・耐性適用後ダメージに掛ける係数','各対象のダメージを個別に計算',times(series.start));
      else for(const stat of formula?stats:['固定ダメージ量'])g.add('基礎式に入れる'+stat+'の係数',times(1),times(factor));
      g.add('通常時の会心・痛恨率',id==='soot_beetle_dust'?'判定なし':percent(data.system.criticalRate)+'（状態により変動）');g.add('会心・痛恨時のダメージ係数',times(CRITICAL_DAMAGE_MULTIPLIER));
      g.add('ダメージの端数処理','基礎式を成分ごとに0以上にする。配合率・各補正を掛けて合算し、最後に1回切り捨てる。基礎式内の切り捨てはそのまま適用');
      g.add('使用者の職業によるダメージ補正',(damagePowerType(e)==='physical'?'物理威力':'魔法威力')+'の職業特性 × 成分ごとの属性威力特性（未補正は各1倍）');
      g.add('迷宮の属性ダメージ係数','成分ごとに現在の迷宮の対応属性への補正。未補正は1倍');
      g.add('対象の防御姿勢によるダメージ係数',[0,1,2,3].map(l=>(l?'防御Lv'+l:'通常')+' '+times(guardDamageRate(data,l))).join('、'));
      g.add('対象の属性耐性によるダメージ係数','成分ごとに対象固有の耐性 × 戦闘中の耐性補正 × 濡れによる耐性補正（未設定は各1倍）。魔力耐性は魔力成分だけに適用');
      g.add('対象の職業による被ダメージ係数','対象の被ダメージ特性。魔物と特性のない味方は1倍');
      g.add('種族・形態によるダメージ係数','種族の戦場効果 × スライムの形態・攻撃相性。未補正は各1倍');
      g.add('通常命中時の最低ダメージ','合計が正なら1 HP。全成分無効または防御Lv3は0 HP');
      if(effectHasElement(e,'fire'))g.add('炎ダメージの追加判定','炎成分だけに水の加護や油などの被ダメージ係数を適用し、ほかの成分は残す');
      if(effectHasElement(e,'physical'))g.add('物理ダメージの追加判定','物理成分にだけ物理被害の軽減を適用。属性付与では物理成分の指定割合を付与属性へ変える');
      g.add('HPを減らす直前の処理','罠の軽減・致命傷保護を適用。実際に失うHPは対象の残りHPまで');
    }
    if(e.type==='heal'){g.add('回復に使う補正',e.itemHealing||id==='potion'?'使用者のアイテム回復補正':'使用者の回復技能補正');g.add('基礎回復量と回復補正の積に掛ける係数',times(e.scale??1));g.add('回復量の上限','端数を切り捨て、対象の最大HPまで');}
    if(e.type==='restore_mp')g.add('回復量の上限','対象の最大MPまで');
    if(e.type==='drain_mp')g.add('減少量の上限','対象の残りMPまで');
  }
  if(e.chance!==undefined||e.type==='status'||e.type==='stun')g.add('付与判定の確率',percent(e.chance??1));
  if(e.type==='status')g.add('付与する段階','Lv'+(e.level??1));
  if(e.type==='medicine'&&e.healRate){g.add('最大HPに掛ける回復係数',times(e.healRate));g.add('HP回復量','対象の最大HP × '+e.healRate+' を切り上げ、最大HPまで');}
  if(e.permanentVitLoss){g.add('永続的に失う防御',e.permanentVitLoss);g.add('同じ対象の累計低下上限',5);}
  if(e.status&&e.type!=='cleanse')statusDetail(g,data,e.status);
  if(e.buff)buffDetail(g,data,e.buff);
  if(e.type==='cleanse')g.add('解除する状態',e.statuses?e.statuses.map(k=>data.statuses[k].name).join(' → ')+' の順で1種類、全段階':e.status?data.statuses[e.status].name:'対象の全状態');
  if(e.type==='stun'){if(e.breakGuard)g.add('スタンが成立する条件','対象が防御中');g.add('失う行動回数',(e.count??1)+'回');g.add('防御を解除',yesNo(e.breakGuard));}
  if(e.type==='guard'){g.add('防御段階',e.level??1);g.add('防御中に受けるダメージの係数',times(guardDamageRate(data,e.level??1)));}
  if(e.type==='cover')g.add('肩代わりする攻撃','指定した味方への単体攻撃1回');
  if(e.type==='frontline_knockback'){
    g.add('押し戻す距離','なし',e.distance+'列');
    g.add('衝突時の追加ダメージ',0,e.collisionDamage);
  }
  if(e.type==='purge_undead')g.add('除去できる敵','仮死の敵','仮死の敵と戦場に残った戦闘不能の不死者');
  if(e.type==='set_trap')trapRows(g,skill,e);
  if(['analyze','repel','disarm_trap','trigger_trap','lay_to_rest'].includes(e.type))g.add('発動時の処理',skill.description);
  return g;
}
