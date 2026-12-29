import {lessonPrice} from '../core/expedition.js';
import {frontlineProfile} from '../core/frontline-targeting.js';
import {commandGroupDefinition} from '../core/skill-commands.js';
import {damageElementText,elementLabels} from './skill-effects.js';
import {torchTargetLabels} from './monster-catalog.js';
import {effectSection} from './ruleset-effects.js';
import {amountList,grantLevelText,percent,rangeText,section,targets,times,weapons,yesNo} from './ruleset-values.js';

const shapes={single:'単体',row:'狙った敵と同じ前衛・中衛・後衛の一列',column:'狙った対象と横位置が同じ前後の全員',side_all:'対象側の全体',cross4:'中心と上下左右の隣',around8:'中心と周囲8か所'};
const orders={front_to_back:'前衛から後衛。同じ列は左から',back_to_front:'後衛から前衛。同じ列は左から',left_to_right:'左から右。同じ横位置は前衛から',right_to_left:'右から左。同じ横位置は前衛から'};
const introductions={
 family_ogre_5_gate:'門扉の盾を構え、後ろの仲間をかばいます。',family_goblin_10_shield:'後ろの仲間を盾でかばいます。',family_orc_5_diviner:'占いで標的を決め、そこを攻撃した仲間を癒やします。',family_goblin_10_standard:'軍旗を掲げて魔物側の被害を軽減します。',family_orc_10_charcoal:'炭煙で後方の仲間を狙いにくくします。',family_goblin_15_snuffer:'灯りを消し、夜目の利かない者の命中率を下げます。',moth_whistle:'笛のような鳴き声で灯蛾を呼びます。',armadillo_rampage:'甲羅を転がし、敵味方を巻き込んで突進します。',
 thundercloud:'敵に雷を落とす攻撃魔法。',spear_sweep:'槍を横に振り、並んだ敵をまとめて薙ぎます。',attack:'装備している武器で攻撃します。',guard:'構えを固めて受けるダメージを減らします。',hamelin:'笛でネズミに命じ、ひとりに集中攻撃させます。',
 battle_disarm:'戦場にある罠をひとつ解除します。',trigger_trap:'戦場にある罠を選び、その場で発動させます。',trap_barb:'味方に直接攻撃を当てた相手に針で反撃します。',
 trap_net:'飛び道具を糸で絡め取り、射手の動きを止めます。',trap_siphon:'魔法を使った相手からMPを奪います。',trap_soot:'防御中の味方を殴った相手に煤で反撃します。',trap_snare:'同じ味方を続けて狙う相手の攻撃を止めます。',
 trap_ceiling:'同じ味方を襲った複数の敵に天井から反撃します。',trap_fireline:'引火した敵から周囲の油へ火を広げます。',trap_vise:'かばう動きを繰り返す相手の防御を崩します。',
 trap_coffin:'敵の仮死からの復活を封じ、味方のMPを回復します。',trap_treadle:'最初に直接攻撃を当てた者に打撃を返します。',trap_legacy:'毒にかかった敵が倒れると仲間へ毒を移します。',trap_ring:'分裂した敵同士で受けたダメージを分け合います。',
 trap_gutter:'敵が受けた回復の一部を味方へ渡します。',trap_fork:'連撃の途中で攻撃を仕掛けた側に打撃を返します。',trap_return:'敵に先に狙われた味方が反撃します。',trap_cup:'余った回復を蓄え、後で瀕死の味方を救います。',
 trap_beacon:'巡の終わりに指定した敵を自動で撃ちます。',trap_chime:'味方のMPが尽きた時などに次の魔法の費用を肩代わりします。',trap_lifeline:'致命傷を受ける味方を繭で保護します。',trap_pendulum:'敵味方へ交互に振れ、直接攻撃を空振りさせます。',trap_dummy:'囮の罠をまとめて置いて、本物の罠の解除を遅らせます。'
};
export const fieldApis={'map.reveal':'周囲の地形を地図に記録します。','inventory.convert':'材料を消費して道具を作ります。','fire.kindling':'探索中に火を使います。','wall.break':'壊せる壁に通路を開きます。','archive.unlock':'記録を読み解きます。','party.heal':'同行者のHPを回復します。','voxel.traverse':'段差を越えます。','water.traverse':'水中を進めるようにします。','party.dry':'仲間の濡れを取り除きます。','trap.disarm':'探索中に見つけた罠を解除します。','trap.detect':'周囲の隠された罠を探します。','party.ambush':'次の戦闘で味方が先手を取ります。','encounter.seek':'現在地の敵を探して戦闘に入ります。','party.patrol':'敵の先制を警戒します。','party.camouflage':'敵に遭遇しにくくします。','party.recon':'斥候を派遣して周囲を調べます。','party.oil_saving':'携行油を節約します。','camp.route':'給油設備までの道を調べます。','gear.wax':'装備を蝋で手入れします。'};
function brief(data,id,s){
  if(introductions[id])return introductions[id];
  if(s.api)return fieldApis[s.api];
  const e=s.effects[0];
  if(id.startsWith('trap_bell_'))return elementLabels[e.element]+'属性の攻撃から味方を守ります。';
  if(!e||id.startsWith('family_')){
    const first=s.description.split('。')[0];
    if(!/\d|％|%/.test(first))return first+'。';
    if(!e)return first+'。';
  }
  if(!e)return s.description;
  const verbs={damage:damageElementText(e)+'属性で攻撃します。',heal:'味方のHPを回復します。',status:(data.statuses[e.status]?.name??'状態変化')+'を付与します。',medicine:e.healRate?'副作用を伴う薬でHPを回復します。':'薬で対象の状態を変えます。',cleanse:'対象の状態異常を取り除きます。',buff:(data.buffs[e.buff]?.name??'強化')+'を付与します。',restore_mp:'味方のMPを回復します。',drain_mp:'相手のMPを減らします。',cover:'味方をかばって攻撃を引き受けます。',analyze:'魔物の能力と耐性を調べます。',stun:'相手の行動を止めます。',purge_undead:'光で攻撃し、不死者を祓います。',lay_to_rest:'仮死の敵にとどめを刺します。',repel:'火でくらがりを追い払います。'};
  return verbs[e.type]??s.description.split('。')[0]+'。';
}
export function growth(c,data){
  if(c.all||c.any)return '（'+(c.all??c.any).map(condition=>growth(condition,data)).join(c.all?' かつ ':' または ')+'）';
  const skill=id=>(data.skills[id]??data.fieldAbilities[id])?.name??id;
  switch(c.kind){
    case 'actor_level':return '人物Lv'+c.level+'以上';
    case 'uses':return (c.skill?skill(c.skill):'この技能')+'を'+c.count+'回使用';
    case 'training':return (c.skill?skill(c.skill):'この技能')+'を'+c.count+'回訓練';
    case 'weapon_uses':return data.items[c.weapon].name+'を'+c.count+'回使用';
    case 'weapon_proficiency':return weapons[c.weaponType]+'の関係行動'+c.count+'回';
    case 'class_level':return data.jobs[c.job].name+' クラスLv'+c.level+'以上';
    case 'class_battles':return data.jobs[c.job].name+'で'+c.count+'回戦闘';
    case 'skill':return skill(c.skill)+' 技能Lv'+(c.level??1)+'以上';
    case 'companion':return data.actors[c.actor].name+'が同行';
    case 'action_uses':return c.action+'を'+c.count+'回';
    case 'event':return 'イベント '+c.event+'を完了';
    case 'flag':return '条件 '+c.flag+'を満たす';
    case 'random':return (c.on==='skill'?skill(c.id):c.on==='weapon'?data.items[c.id].name:c.id)+'使用時に'+percent(c.chance);
    default:throw Error('未対応の成長条件 '+c.kind);
  }
}
function access(data,id,s,field){
  const g=section('習得・使用者'),api=field?s.api:'battle.skill',caps=new Set();
  const sources={},jobs=[];
  for(const [jobId,job] of Object.entries(data.jobs)){
    for(const grant of job.grants.filter(a=>a.skill===id&&a.api===api)){
      (sources.class??={})[jobId]=job.name;
      jobs.push(job.name+' '+grantLevelText(grant)+'（対象上限'+grant.maxTargets+'）');
      caps.add(grant.maxTargets);
    }
  }
  if(jobs.length)g.add('職業での習得',jobs.join('、'));
  if(!field&&data.jobProfile.commonSkills.includes(id)){sources.common={};g.add('共通習得','全職業・人物Lv1');caps.add(1);}
  const people=Object.entries(data.jobProfile.personalSkills).filter(([,skills])=>Object.hasOwn(skills,id)).map(([k,skills])=>{
    const name=data.actors[k].name;(sources.personal??={})[k]=name;
    return name+' 人物Lv'+skills[id];
  });
  if(people.length){g.add('人物固有の習得',people.join('、'));caps.add(s.maxTargets??1);}
  if(s.commandGroup)g.add('表示するコマンド',commandGroupDefinition(data,s.commandGroup).name);
  if(s.learn){
    const rule=s.learn,source=rule.weapon?data.items[rule.weapon].name:weapons[rule.weaponType];
    g.add('習得元',source);g.add('必要な使用経験',source+'の関係行動'+rule.uses+'回');
    if(rule.mode==='spark'){g.add('閃きの契機',rule.skills.map(skill=>data.skills[skill].name).join('・'));g.add('実行時の閃き確率',percent(rule.chance));g.add('確定習得','なし');}
    else g.add('習得方法','使用経験の条件を満たすと習得');
    caps.add(s.maxTargets??1);
  }
  const shop=data.expedition?.products[id];
  if(shop)sources.training=Object.fromEntries(shop.jobs.map(k=>[k,data.jobs[k].name]));
  const equipped=data.items[s.equippedItem];
  if(equipped?.slot==='weapon')sources.weapon={[s.equippedItem]:equipped.name};
  else if(s.weaponTypes?.length)sources.weapon=Object.fromEntries(s.weaponTypes.map(k=>[k,weapons[k]]));
  if(shop){g.add('教習所の対応職',shop.jobs.map(j=>data.jobs[j].name).join('、'));g.add('必要な設備',shop.tier===1?'給油設備を修理':'中継設備を起動');
    if(shop.unlockTier)g.add('篝火での解放条件',shop.unlockTier===1?'篝火4Fの給油設備を修理':'篝火7Fの給油設備を修理し中継を起動');
    if(shop.requiresCamp)g.add('指定キャンプ',data.expedition.camps.find(c=>c.id===shop.requiresCamp).name+(shop.requiresRelay?'の中継を起動':'の給油設備を修理'));
    g.add('技能Lvごとの追加購入費',[1,2,3].filter(level=>level===1||s.levels?.[level]).map(level=>'Lv'+level+' 宝石'+lessonPrice(shop,level)+'個').join('、'));caps.add(s.maxTargets??1);}
  const enemies=Object.values(data.enemies).filter(e=>e.classSkill===id||e.ai?.some(a=>a.skill===id));
  if(enemies.length)g.add('使用する魔物（行動表）',enemies.map(e=>e.name).join('、'));
  if(id.startsWith('medicine_'))g.add('使用する魔物（習性）','ゴブリン薬草師。トーマと同じ習得Lvで候補に追加');
  if(id.startsWith('trap_')||id==='trigger_trap')g.add('使用する魔物（習性）','ゴブリン罠師。ニオの習得Lvに応じて解放');
  const items=Object.values(data.items).filter(i=>i.battleSkill===id);if(items.length)g.add('この効果を使う道具',items.map(i=>i.name).join('、'));
  return {group:g,caps:[...caps].sort((a,b)=>a-b),sources};
}
export function targetLabels(id,s,p){
  let classic=targets[s.target],front=p.area.shape==='single'?classic:shapes[p.area.shape];
  if(s.effects.some(e=>e.type==='cover')){classic='自分以外の味方1人';front='前後または左右に隣接する味方1人';}
  if(s.effects.some(e=>e.type==='trigger_trap'))classic=front='敵味方を問わず本物の罠1基';
  if(torchTargetLabels[id])classic=front=torchTargetLabels[id];
  if(id==='armadillo_rampage')classic=front='一撃ごとに使用者以外の両陣営の生存者から無作為に1体';
  if(id==='hamelin')classic=front='笛吹きが号令を出し、行動できるネズミ全員が隊員1人を狙う';
  return {classic,front};
}
function targeting(data,id,s,p,caps){
  const g=section('対象・射程'),all=s.target.startsWith('all_'),ally=['ally','all_allies'].includes(s.target);
  const {classic,front}=targetLabels(id,s,p);
  g.add('対象',classic,front);
  g.add('選択方法',all?'対象の陣営を自動選択':s.target==='self'?'自分':'対象を選ぶ',p.aim==='cell'?'地点を選ぶ':p.area.shape==='side_all'?'対象の陣営全体':s.target==='self'?'自分':'対象を選ぶ');
  const n=s.maxTargets??(caps.length?caps.at(-1):null);
  const limit=n===null?(all?'該当する全員':'1体'):n+'体';
  g.add('技能・習得条件での対象上限',limit,p.maxAffected!==undefined?p.maxAffected+'体':limit);
  if(p.area.shape==='row'||p.area.shape==='column'){
    const slots=p.area.shape==='row'?5:ally?2:3;
    g.add('一度に巻き込める人数',limit,Math.min(p.maxAffected??n??slots,slots)+'体まで（'+(p.area.shape==='row'?'横一列':'同じ横位置の前後')+'）');
  }
  if(s.selection)g.add('対象の選び方',s.selection==='random_distinct'?'重複なしの無作為抽選':'残りHP割合の低い順');
  if(s.target!=='self'){
    const frontRange=id==='attack'?Object.entries(data.game.battle.frontlineWeaponRanges).map(([k,v])=>weapons[k]+' '+v.join('〜')).join('、'):rangeText(ally?p.allyRange:p.range);
    g.add(ally?'味方との段差':'敵への射程','距離制限なし',frontRange);
  }
  g.add('対象の状態',id==='lay_to_rest'||id==='trap_coffin'?'仮死':s.target==='enemy'?'生存または仮死':'生存',id==='lay_to_rest'||id==='trap_coffin'?'仮死':(p.targetStates??['alive']).map(v=>v==='alive'?'生存':'戦闘不能').join('・')+(s.target==='enemy'&&p.area.shape==='single'?'（味方が使用する時は仮死も選択可）':''));
  g.add('範囲の形',all?'対象陣営の全体':'単体',shapes[p.area.shape]);
  if(s.target==='self'||ally)g.add('敵への射程設定','距離判定なし',rangeText(p.range)+'（味方への使用では参照しない）');
  if(!ally)g.add('味方との段差の設定','段差判定なし',rangeText(p.allyRange)+(s.target==='self'?'（自分との段差は0）':'（敵への使用では参照しない）'));
  if(s.targeting?.trajectory)g.add('接触・迎撃判定で使う軌道',({direct:'直射',piercing:'貫通',indirect:'間接',lob:'山なり'})[s.targeting.trajectory]);
  const canHitAllies=['armadillo_rampage','torch_play'].includes(id);
  g.add('味方への巻き込み',yesNo(canHitAllies),yesNo(canHitAllies||p.friendlyFire));
  g.add('対象の処理順',s.selection==='lowest_hp_ratio'?'残りHP割合の低い順':all?(ally?'隊員順':'遭遇順'):'選択した対象',orders[p.order]+(s.selection==='lowest_hp_ratio'?'。残りHP割合を優先':''));
  g.add('命中処理','対象ごとに順次計算',p.resolution==='simultaneous'?'命中前に能力値を記録し、全対象の処理後に反応':'一撃ごとに結果と反応を処理');
  g.add('後続命中の再判定',s.hitCount?'連撃中に使用者か対象が倒れたら打ち切り':'隊列の再判定なし',p.resolution==='simultaneous'?'同時処理のため後続の再判定なし':p.reevaluate==='position'?'生存と位置を再確認':'対象の状態を再確認');
  return g;
}
function coreRows(data,id,s,field){
  const g=section('使用条件・消費');
  g.add('消費MP',s.mp);g.add('消費HP',s.hp??0);g.add('消費素材',amountList(data.items,s.materials));
  g.add('必要な武器',s.weaponTypes?s.weaponTypes.map(k=>weapons[k]).join('・'):'指定なし');
  if(s.equippedItem)g.add('必要な装備品',data.items[s.equippedItem].name);
  if(s.allowedJobs)g.add('使用できるクラス',s.allowedJobs.map(job=>data.jobs[job].name).join('・'));
  if(s.allowedActors)g.add('使用できる人物',s.allowedActors.map(actor=>data.actors[actor].name).join('・'));
  if(field){g.add('使用場所',s.modes.map(k=>k==='town'?'町':'迷宮').join('・'));g.add('戦闘中の使用','不可');}
  else{g.add('使用する手番','1手番');g.add('戦闘外での技能使用',s.fieldUse?'可':'不可');}
  if(s.requiresAnalyzed)g.add('事前条件','対象の魔物を解析済み');
  if(s.fireEffect)g.add('必要な火の作用',s.fireEffect==='ward'?'くらがりを退ける火':s.fireEffect);
  return g;
}
const fieldLabels={radius:['効果半径','マス'],difficulty:['解除可能な難度上限',''],hidden:['検出できる隠蔽度上限',''],actions:['先制時の行動回数','回'],duration:['効果の持続','歩'],returnSteps:['斥候が帰るまで','歩'],cells:['調査する未探索マスの上限','マス'],disarmCount:['派遣中の解除上限','基'],amount:['回復するHP','']};
function fieldSection(data,s){
  const g=section('探索効果');g.add('対象',targets[s.target]);g.add('効果',fieldApis[s.api]);
  for(const [k,[label,unit]] of Object.entries(fieldLabels))if(s[k]!==undefined)g.add(label,s[k]+unit);
  if(s.recover!==undefined)g.add('解除した罠を回収',yesNo(s.recover));
  if(s.rate!==undefined)g.add('通常遭遇率に掛ける係数',times(s.rate));
  if(s.output)g.add('生成する道具',amountList(data.items,s.output));
  if(s.effect)g.add('点火する火の作用',({ward:'くらがりを退ける',calm:'鎮める',lure:'おびき寄せる'})[s.effect]??s.effect);
  if(s.cue)g.add('演出',({light:'光',heal:'回復',unlock:'解放',item:'アイテム',guard:'防御'})[s.cue]);
  return g;
}
function statusApplications(data, effects, recipient){
  return (effects??[]).filter(effect=>effect.type==='status').map(effect=>{
    const name=data.statuses[effect.status].name;
    const level=(effect.level??1)>1?'Lv'+effect.level:'';
    return recipient+'に'+percent(effect.chance??1)+'の確率で'+name+level+'を付与';
  });
}

export function skillEntry(data,id,s,field=false){
  const {group,caps,sources}=access(data,id,s,field),groups=[];
  const levels=s.maxSkillLevel??(s.levels||s.levelUp?3:1);
  let current={...s},baseApplications=[];
  for(let n=1;n<=levels;n++){
    current={...current,...s.levels?.[n]};
    const spec=current,parts=[coreRows(data,id,spec,field)];
    if(field)parts.push(fieldSection(data,spec));
    else{
      const p=frontlineProfile(data,{equipment:{}},spec,id);
      const targetGroup=targeting(data,id,spec,p,caps);
      const recipient=['enemy','all_enemies'].includes(spec.target)?'命中した対象':targets[spec.target];
      const applications=[...statusApplications(data,spec.effects,recipient),...statusApplications(data,spec.selfEffects,'使用者自身')];
      if(n===1)baseApplications=applications;
      for(const rate of applications)targetGroup.add('状態付与率',rate);
      if(applications.length)targetGroup.add('状態付与の条件','付与を判定する時点で対象が生存し、その状態が有効であること。');
      parts.push(targetGroup);
      const hits=section('攻撃の設定');hits.add(id==='armadillo_rampage'?'1行動の打撃回数':'対象ごとの打撃回数',id==='armadillo_rampage'?'2回または3回（各50%）':spec.hitCount??1);
      hits.add('投射・投擲に該当',id==='attack'?'弓装備時。魔物は弩車の発射時':yesNo(spec.projectile));
      if(spec.effects.some(e=>e.type==='damage')){
        const series=p.damageSeries;hits.add('連続命中による係数の変化','一定',({constant:'一定',decrease:'一撃ごとに減少',increase:'一撃ごとに増加'})[series.mode]);
        const base=series.basis==='final'?'初撃の防御・耐性適用後のダメージ':'基礎式で参照する力・知力、または固定ダメージ量';
        hits.add('連続命中の係数を掛ける量','連続命中による補正なし',base);
        hits.add('次の命中で加減する係数幅','0',series.step);
      }
      if(spec.effects.some(e=>['damage','stun','drain_mp'].includes(e.type))||spec.projectile||spec.hitCount){
        hits.add('通常時の命中判定',id==='soot_beetle_dust'?'必中':'基本100%。状態・種族の命中補正を適用');
        parts.push(hits);
      }
      for(const [i,e] of spec.effects.entries())parts.push(effectSection(data,spec,e,'効果'+(i+1),p,id));
      for(const [i,e] of (spec.selfEffects??[]).entries())parts.push(effectSection(data,spec,e,'使用者への追加効果'+(i+1),p,id));
    }
    if(levels>1){for(const part of parts)part.title='技能Lv'+n+'　'+part.title;if(n>1&&s.levelUp?.[n])parts[0].add('この段階への成長条件',growth(s.levelUp[n],data));}
    groups.push(...parts);
  }
  const detail=brief(data,id,s);
  const scripted=field||!s.effects?.length||id.startsWith('family_')||!id.startsWith('medicine_')&&!id.startsWith('exp_')&&!s.effects?.some(e=>['set_trap','disarm_trap','trigger_trap','lay_to_rest','repel','analyze'].includes(e.type));
  if(scripted&&s.description&&(s.description!==detail||!s.effects?.length||id.startsWith('family_'))&&id!=='thundercloud'&&id!=='spear_sweep'&&id!=='purify'){
    const notes=section('固有の効果・発動条件');
    // Authored descriptions also contain scripted behaviour outside the generic effects array.
    for(const sentence of s.description.split('。').map(t=>t.trim()).filter(t=>t&&!/^MP\d+$/.test(t)))notes.add('固有の処理',sentence+'。');
    if(notes.rows.length)groups.push(notes);
  }
  if(id==='hamelin'){
    const h=section('笛吹きの号令');h.add('習性の発動Lv','ゴブリン笛吹き Lv12以上');h.add('参加条件','生存し行動できる煤ネズミ・疫病ネズミ');
    h.add('攻撃回数','参加したネズミにつき1回');h.add('煤ネズミの行動','通常攻撃');h.add('疫病ネズミの行動',data.skills.plague_bite.name);
    h.add('打ち切り','標的か笛吹きが倒れた時');h.add('ネズミ不在時',data.skills.family_goblin_5_piper.name);groups.push(h);
  }
  if(levels>1)group.add('技能レベル上限',levels);
  if(s.growthDisplay)group.add('成長情報の表示',s.growthDisplay==='full'?'全段階を表示':s.growthDisplay);
  group.add('識別ID',id);groups.push(group);
  const summary=baseApplications.length?detail+baseApplications.join('。')+'。':detail;
  return {id,name:s.name,detail:summary,groups,...(Object.keys(sources).length?{skillSources:sources}:{})};
}
