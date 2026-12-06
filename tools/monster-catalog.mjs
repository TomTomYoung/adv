import {damageExampleNote, elementLabels, monsterActionEffects} from '../src/application/skill-effects.js';
import {MONSTER_HABITS} from '../src/core/monster-habits.js';
import {guideBands, monsterFloorText} from '../src/application/labyrinth-guide.js';
import {conditionText, monsterGroups, targetText} from '../src/application/monster-catalog.js';

// Catalogs describe loaded definitions and references, not proven playthrough reachability.
export function encounterReferences(data) {
  const refs=Object.fromEntries(Object.keys(data.encounters).map(id=>[id,{maps:[],systems:[],scripts:[]}]));
  const walk=(value,visit,path=[])=>{
    if(!value||typeof value!=='object')return;
    visit(value,path);
    for(const [key,child] of Object.entries(value))walk(child,visit,[...path,key]);
  };
  for(const map of Object.values(data.maps))for(const entry of map.encounterPool?.length?map.encounterPool:[{encounter:map.encounter,weight:null}]){
    if(refs[entry.encounter])refs[entry.encounter].maps.push({id:map.id,name:map.name,weight:entry.weight});
  }
  for(const map of Object.values(data.maps))for(const entry of map.frontlineEncounterPool??[]){
    if(!map.encounterPool?.some(row=>row.encounter===entry.encounter)&&refs[entry.encounter])
      refs[entry.encounter].maps.push({id:map.id,name:map.name+'（フロントライン）',weight:entry.weight});
  }
  for(const dungeon of Object.values(data.dungeons))for(const [id,system] of Object.entries(dungeon.systems)){
    if(system.enabled===false)continue;
    walk(system,(value,path)=>{
      if(typeof value.encounter==='string'&&refs[value.encounter])refs[value.encounter].systems.push(`${dungeon.name} / ${id}.${[...path,'encounter'].join('.')}`);
    });
  }
  for(const dungeon of Object.values(data.dungeons))for(const event of dungeon.fieldEvents??[]){
    if(event.action.type==='battle'&&refs[event.action.encounter])refs[event.action.encounter].systems.push(`${dungeon.name} / fieldEvents.${event.id}`);
  }
  for(const [id,script] of Object.entries(data.scripts))walk(script,value=>{
    if(value.op==='battle.start'&&refs[value.encounter]&&!refs[value.encounter].scripts.includes(id))refs[value.encounter].scripts.push(id);
  });
  return refs;
}

const shortList=values=>values.length?values.slice(0,6).join('・')+(values.length>6?` ほか${values.length-6}件`:''):'なし';
const stats=value=>Object.entries(value).map(([key,n])=>`${key.toUpperCase()} ${n}`).join(' / ');
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');

export function monsterCatalog(data) {
  const enemies=Object.values(data.enemies),refs=encounterReferences(data);
  const idsIn=encounter=>[...encounter.enemies.map(e=>typeof e==='string'?e:e.id??e.enemy),...(encounter.reinforcements??[]).map(r=>r.enemy)];
  const groups = monsterGroups(enemies);
  const shiftingBands = guideBands(data, false, 'frontline');
  const imageUsers=new Map();
  for(const e of enemies){const file=data.assets.images[e.sprite];if(!imageUsers.has(file))imageUsers.set(file,[]);imageUsers.get(file).push(e.name);}
  const out=['# 魔物一覧と戦闘画像','','[ゲーム内の魔物図鑑を開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters)','',
    `作品版${data.game.version}。配布中の敵は${enemies.length}定義、遭遇編成は${Object.keys(data.encounters).length}定義、敵が参照する画像ファイルは${imageUsers.size}点です。敵の定義数と、独自の外見を持つ魔物の数は同じではありません。`,'',
    '敵・技能・画像・通常ロードのマップと迷宮・スクリプトから全文を生成します。数値を重ねて手書きせず、原稿を更新してから `npm run build:docs` で反映します。','',
    ...groups.map(([title,list])=>`[${title}](#${title})：${list.length}定義。`),'',
    '## 現在の読み方','',damageExampleNote,'',
    '通常遭遇候補、仕掛けからの参照、スクリプトの戦闘開始命令を分けて記載します。参照は配置・命令の存在を示し、出現条件の成立や全分岐の到達を保証するものではありません。配布DBに残っていても、通常ロードのこれらの経路から呼ばれていない遭遇があります。','',
    'AIは優先度の高い順に、条件成立・MP充足・環境による使用許可を満たした最初の規則を使います。同順位は定義順です。「代表技能」だけでは回復・防御・毒牙・対象選択を説明できないため、以下には全規則を載せます。属性倍率は未指定なら1で、実ダメージには式・防御・環境なども作用します。','',
    '千変迷宮の出現階はフロントラインを基準に掲載しています。ゲーム内の魔物グループ表では両方式の編成を確認できます。くらがり、腐肉鬼、足跡の追跡者はそれぞれ固有の姿で出現します。魔物の習性欄には、予告・発動条件・効果を記載しています。','',
    '2026-09-25の素材更新第1便で、共通画像ID `slime`・`skeleton`・`construct` の3点を新しい魔物素材と同じタッチの透過WebPへ換装しました。同じIDを使う各敵も新画像へ切り替わります。[第1便の適用・透過検査記録](../assets/source/monsters/refresh-2026-09-25-batch1.json)と[生成プロンプト](../assets/source/monsters/refresh-2026-09-25-batch1-prompts.json)。','',
    '同日の第2便で残る `dragon` も換装し、このIDを共有する7定義へ反映しました。前日の `wraith` を含む共通5画像の更新が完了し、現行の敵が参照する旧共通PNGは0点です。旧PNGとAIPaint原稿は保持しています。[第2便の適用・透過検査記録](../assets/source/monsters/refresh-2026-09-25-batch2.json)と[生成プロンプト](../assets/source/monsters/refresh-2026-09-25-batch2-prompts.json)。','',
    '正常な1.25.0〜1.33.0のセーブを現行版へ検証後に移行し、その他の内容版や破損セーブは受け付けません。地域の迷宮獣・守護者は現行の依頼戦・通常遭遇から参照されているため残っています。保存方針は[SPEC.md](SPEC.md)、調整と旧測定は[BALANCE_PLAN.md](BALANCE_PLAN.md)を参照してください。','',
    '## 編集元','',
    '[config/entities.json](../config/entities.json)：個別デザイン20種の名称・発想・外見・数値・代表技能。AIの組立は[build-entities.mjs](../tools/build-entities.mjs)です。参照した発想元は[RPGエンティティ生成モデル](https://app.notion.com/p/RPG-3d6c3c1966b380489592dbeafc72b9dd)と[魔物100](https://app.notion.com/p/3d6c3c1966b38172b0a6fd15e23be419)です。','',
    '[kagaribi-content.json](../config/kagaribi-content.json)：くらがり、煤ネズミとその仲間を含む篝火の迷宮の通常魔物、炉守りの亡霊。[dungeon-content.json](../config/dungeon-content.json)：水路の魚・ソルトイーター・境渡りの呪詠み。出現・特殊処理の設定は各 `config/dungeons/*.json` です。','',
    '[build-content.mjs](../tools/build-content.mjs)：地域の迷宮獣・守護者。[build-scenarios.mjs](../tools/build-scenarios.mjs)と `authoring/scenarios-*.mjs`：依頼ごとの追加敵。通常遭遇の原稿は[編集先の対応](CONFIG_EDITOR_SOURCES.md)、画像IDと実ファイルの対応は[data/assets.json](../data/assets.json)を確認してください。','',
    ];
  for(const [title,list] of groups){
    out.push(`## ${title}`,'');
    for(const e of list){
      const file=data.assets.images[e.sprite],shared=imageUsers.get(file).filter(name=>name!==e.name);
      out.push(`<a id="monster-${e.id}"></a>`,'',`### ${e.name} (${e.id})`,'',`<img src="../${file}" width="160" alt="${escape(e.name)}">`,'',`画像ID：${e.sprite}。実ファイル：[${file}](../${file})。`,
        `画像共有：${shared.length?shared.join('・'):'他の敵定義との共有なし'}。`,'');
      if(e.description)out.push(e.description,'');
      if(e.ideas)out.push(`発想：${e.ideas.join('＋')}。参照：${e.source}。地域分類：${data.regions.find(r=>r.id===e.region)?.name??e.region}。`,'');
      if(e.appearance)out.push(`外見：${e.appearance}`,'');
      if(e.family)out.push(`レベル帯：Lv${e.levelBand}　種名：${e.breed}。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/${e.family}/${e.id})。`, '');
      if(!e.habits?.length)out.push('習性：なし。','');
      for(const id of e.habits??[]){const habit=MONSTER_HABITS[id];out.push(`${habit.onTurn?'手番行動':'習性'}：${habit.name}。${habit.description}`,'');}
      if(e.role)out.push(`設計上の役割：${e.role}`,'');
      if(e.id==='kuragari')out.push('通常点灯の守りが届かないときは7成功歩ごとに基本22％で歩行抽選し、現状の候補はくらがり100％です。普通の火で通常魔物まで消えることはなく、通常遭遇の完全抑止は深火の効果です。q001の老人同行中は北・南の帰路配置で同じイベント戦闘を起こし、途中の通常抽選でくらがりに遭遇した場合も、その実セルで同じ戦闘と新人救援へ進みます。火切れだけでは即戦闘にせず、救援後は繰り返しません。撃退・救助による強制終了と撃破を区別します。[火と遭遇仕様](KAGARIBI_DUNGEON.md)。','');
      if(e.id==='salt_eater')out.push('塩の蓄積した装備個体があると、廃坑の腐食部品が遭遇候補を切り替えます。敵ラウンド開始時、この敵が生存していれば閾値以上で塩が最も多い装備個体を1個消失させます。これは下記AIの攻撃とは別の `corrosion.battleRound` 処理です。[塩の仕様](WATERWAYS_SALT_MINE.md)。','');
      if(e.id.startsWith('water_'))out.push('旧地下水道の水位に応じて使う魚です。現在の2D区画給排水はこの水位別遭遇を使用しません。敵と遭遇定義は配布DBに残っていますが、退避した旧水道の通常出現と現行の水路を混同しません。','');
      out.push(`基礎能力：${stats(e.stats)}。報酬：${e.rewards.gold}G / ${e.rewards.xp}EXP。`,
        `宝箱：${e.drop?.chance?`${data.items[e.drop.item].name} 1個 / ${e.drop.chance*100}％`:'なし（確率0）'}。`,
        `属性倍率：${Object.entries(e.resist??{}).map(([key,n])=>`${elementLabels[key]??key} ${n}`).join(' / ')||'すべて1倍'}。未設定の属性は1倍。`,'','行動と使用条件（AIの選択順）：','');
      for(const [i,rule] of [...e.ai].sort((a,b)=>b.priority-a.priority).entries()){
        const skill=data.skills[rule.skill];
        const scripted = rule.skill === e.classSkill && e.actionMode !== 'rules';
        const selection = scripted ? '' : `優先度${rule.priority}、${conditionText(rule.condition, data)}、対象は${targetText(rule,skill)}。`;
        out.push(`${i+1}. ${skill.name} (${rule.skill})、MP${skill.mp}。${selection}${monsterActionEffects(data,e,rule.skill).join(' ')}`);
      }
      out.push('','遭遇と参照先：','');
      const floors = monsterFloorText(shiftingBands, e.id);
      if (floors) out.push('千変の迷宮の通常遭遇：' + floors + '。', '');
      for(const [id,encounter] of Object.entries(data.encounters).filter(([,c])=>idsIn(c).includes(e.id))){
        const r=refs[id],members=encounter.enemies,formation=[...new Set(members)].map(id=>`${data.enemies[id].name}×${members.filter(x=>x===id).length}`).join('・');
        out.push(`${id}：${formation}。逃走${encounter.escape?'可':'不可'}。`);
        if(encounter.reinforcements)out.push(`有限増援予定：${encounter.reinforcements.map(row=>`${data.enemies[row.enemy].name}（最短${row.round}巡${row.afterDefeat?`、${row.afterDefeat}撃破後`:''}${row.whileAlive?`、${row.whileAlive}生存中`:''}）`).join(' / ')}。初期配置には含めません。`);
        if(r.maps.length)out.push(`通常遭遇候補：${r.maps.map(m=>`${m.name} (${m.id})、${m.weight===null?'単一候補':`重み${m.weight}`}`).join(' / ')}。`);
        if(r.systems.length)out.push(`仕掛けからの参照：${r.systems.join(' / ')}。`);
        if(r.scripts.length)out.push(`戦闘開始命令：${r.scripts.length}スクリプト。${shortList(r.scripts)}。全配置の照合は[イベント一覧](EVENT_CATALOG.md)を参照してください。`);
        if(!r.maps.length&&!r.systems.length&&!r.scripts.length)out.push('通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。');
        out.push('');
      }
    }
  }
  return out.join('\n').trimEnd()+'\n';
}
