# 魔物一覧と戦闘画像

[ゲーム内の魔物図鑑を開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters)

作品版1.34.0。配布中の敵は327定義、遭遇編成は128定義、敵が参照する画像ファイルは326点です。敵の定義数と、独自の外見を持つ魔物の数は同じではありません。

敵・技能・画像・通常ロードのマップと迷宮・スクリプトから全文を生成します。数値を重ねて手書きせず、原稿を更新してから `npm run build:docs` で反映します。

[武器そのものの魔物](#武器そのものの魔物)：10定義。
[武具を装備する魔物](#武具を装備する魔物)：49定義。
[固有環境の敵](#固有環境の敵)：6定義。
[個別デザインの通常魔物](#個別デザインの通常魔物)：170定義。
[依頼に追加した敵](#依頼に追加した敵)：72定義。
[地域の迷宮獣と守護者](#地域の迷宮獣と守護者)：20定義。

## 現在の読み方

ダメージは図鑑の基礎能力で防御10の相手に命中したときの目安です。防御は物理成分だけに適用します。耐性・防御姿勢・クリティカルなどで変わります。

通常遭遇候補、仕掛けからの参照、スクリプトの戦闘開始命令を分けて記載します。参照は配置・命令の存在を示し、出現条件の成立や全分岐の到達を保証するものではありません。配布DBに残っていても、通常ロードのこれらの経路から呼ばれていない遭遇があります。

AIは優先度の高い順に、条件成立・MP充足・環境による使用許可を満たした最初の規則を使います。同順位は定義順です。「代表技能」だけでは回復・防御・毒牙・対象選択を説明できないため、以下には全規則を載せます。属性倍率は未指定なら1で、実ダメージには式・防御・環境なども作用します。

千変迷宮の出現階はフロントラインを基準に掲載しています。ゲーム内の魔物グループ表では両方式の編成を確認できます。くらがり、腐肉鬼、足跡の追跡者はそれぞれ固有の姿で出現します。魔物の習性欄には、予告・発動条件・効果を記載しています。

2026-09-25の素材更新第1便で、共通画像ID `slime`・`skeleton`・`construct` の3点を新しい魔物素材と同じタッチの透過WebPへ換装しました。同じIDを使う各敵も新画像へ切り替わります。[第1便の適用・透過検査記録](../../assets/source/monsters/refresh-2026-09-25-batch1.json)と[生成プロンプト](../../assets/source/monsters/refresh-2026-09-25-batch1-prompts.json)。

同日の第2便で残る `dragon` も換装し、このIDを共有する7定義へ反映しました。前日の `wraith` を含む共通5画像の更新が完了し、現行の敵が参照する旧共通PNGは0点です。旧PNGとAIPaint原稿は保持しています。[第2便の適用・透過検査記録](../../assets/source/monsters/refresh-2026-09-25-batch2.json)と[生成プロンプト](../../assets/source/monsters/refresh-2026-09-25-batch2-prompts.json)。

正常な1.25.0〜1.33.0のセーブを現行版へ検証後に移行し、その他の内容版や破損セーブは受け付けません。地域の迷宮獣・守護者は現行の依頼戦・通常遭遇から参照されているため残っています。保存方針は[SPEC.md](../SPEC.md)、調整と旧測定は[BALANCE_PLAN.md](BALANCE_PLAN.md)を参照してください。

## 編集元

[config/entities.json](../../config/entities.json)：個別デザイン20種の名称・発想・外見・数値・代表技能。AIの組立は[build-entities.mjs](../../tools/build-entities.mjs)です。参照した発想元は[RPGエンティティ生成モデル](https://app.notion.com/p/RPG-3d6c3c1966b380489592dbeafc72b9dd)と[魔物100](https://app.notion.com/p/3d6c3c1966b38172b0a6fd15e23be419)です。

[kagaribi-content.json](../../config/kagaribi-content.json)：くらがり、煤ネズミとその仲間を含む篝火の迷宮の通常魔物、炉守りの亡霊。[dungeon-content.json](../../config/dungeon-content.json)：水路の魚・ソルトイーター・境渡りの呪詠み。出現・特殊処理の設定は各 `config/dungeons/*.json` です。

[build-content.mjs](../../tools/build-content.mjs)：地域の迷宮獣・守護者。[build-scenarios.mjs](../../tools/build-scenarios.mjs)と `authoring/scenarios-*.mjs`：依頼ごとの追加敵。通常遭遇の原稿は[編集先の対応](../authoring/CONFIG_EDITOR_SOURCES.md)、画像IDと実ファイルの対応は[data/assets.json](../../data/assets.json)を確認してください。

## 武器そのものの魔物

<a id="monster-armament_outlaw_blade"></a>

### 外道だんびら (armament_outlaw_blade)

<img src="../../assets/images/monsters/armory/armament_outlaw_blade.webp" width="160" alt="外道だんびら">

画像ID：monster_armament_outlaw_blade。実ファイル：[assets/images/monsters/armory/armament_outlaw_blade.webp](../../assets/images/monsters/armory/armament_outlaw_blade.webp)。
画像共有：他の敵定義との共有なし。

外見：分厚い黒刃の刃こぼれから、黄目が傷口を探す。

習性：なし。

設計上の役割：出血中の隊員1人を重い斬撃で狙う。

基礎能力：HP 133 / MP 3 / STR 26 / VIT 13 / AGI 10 / INT 14。報酬：6G / 32EXP。
宝箱：青石の護符 1個 / 6.25％。
属性倍率：光 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 傷口狙い (armament_outlaw_blade_special)、MP0。優先度20、条件なし、対象は出血中の隊員1人（いなければ別の行動）。物理ダメージ（目安34）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15階。

<a id="monster-armament_asura_cleaver"></a>

### 修羅包丁 (armament_asura_cleaver)

<img src="../../assets/images/monsters/armory/armament_asura_cleaver.webp" width="160" alt="修羅包丁">

画像ID：monster_armament_asura_cleaver。実ファイル：[assets/images/monsters/armory/armament_asura_cleaver.webp](../../assets/images/monsters/armory/armament_asura_cleaver.webp)。
画像共有：他の敵定義との共有なし。

外見：紫の目が光る角型包丁。身を削られるほど速くなる。

習性：なし。

設計上の役割：残りHPが半分を切ると、現在HPが最も低い隊員に二連撃。

基礎能力：HP 149 / MP 3 / STR 29 / VIT 15 / AGI 11 / INT 16。報酬：6G / 32EXP。
宝箱：青石の護符 1個 / 6.25％。
属性倍率：光 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 修羅の二枚おろし (armament_asura_cleaver_special)、MP0。優先度20、自身のHPが50％未満、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安24）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安24）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下17階。

<a id="monster-armament_blood_bokken"></a>

### 血濡れ木刀 (armament_blood_bokken)

<img src="../../assets/images/monsters/armory/armament_blood_bokken.webp" width="160" alt="血濡れ木刀">

画像ID：monster_armament_blood_bokken。実ファイル：[assets/images/monsters/armory/armament_blood_bokken.webp](../../assets/images/monsters/armory/armament_blood_bokken.webp)。
画像共有：他の敵定義との共有なし。

外見：赤い組紐を巻いた木刀。打ち跡から血の雫がにじむ。

習性：なし。

設計上の役割：残りHPが半分を切ると、打ち据えた隊員に出血を付ける。

基礎能力：HP 101 / MP 3 / STR 21 / VIT 11 / AGI 9 / INT 11。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：炎 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 血染め返し (armament_blood_bokken_special)、MP0。優先度20、自身のHPが50％未満、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安16）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安16）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11階。

<a id="monster-armament_wrath_hammer"></a>

### 怒りかなづち (armament_wrath_hammer)

<img src="../../assets/images/monsters/armory/armament_wrath_hammer.webp" width="160" alt="怒りかなづち">

画像ID：monster_armament_wrath_hammer。実ファイル：[assets/images/monsters/armory/armament_wrath_hammer.webp](../../assets/images/monsters/armory/armament_wrath_hammer.webp)。
画像共有：他の敵定義との共有なし。

外見：鉄の角頭を震わせ、眉間の鋲を寄せて怒る。

習性：なし。

設計上の役割：残りHPが半分を切ると重い一撃。命中時に一手スタンさせる。

基礎能力：HP 132 / MP 4 / STR 20 / VIT 23 / AGI 7 / INT 14。報酬：6G / 32EXP。
宝箱：補修用の縄 1個 / 6.25％。
属性倍率：水 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 怒髪の一撃 (armament_wrath_hammer_special)、MP0。優先度20、自身のHPが50％未満、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安24）。続いて命中時100%でスタンさせ、行動機会を1回失わせる。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下13階。

<a id="monster-armament_oni_bat"></a>

### 鬼バット (armament_oni_bat)

<img src="../../assets/images/monsters/armory/armament_oni_bat.webp" width="160" alt="鬼バット">

画像ID：monster_armament_oni_bat。実ファイル：[assets/images/monsters/armory/armament_oni_bat.webp](../../assets/images/monsters/armory/armament_oni_bat.webp)。
画像共有：他の敵定義との共有なし。

外見：鬼の顔が浮いた紫のバット。三巡かけて大振りする。

習性：なし。

設計上の役割：3巡ごとに強打。フロントラインでは命中した相手を一列押し戻す。

基礎能力：HP 125 / MP 3 / STR 25 / VIT 13 / AGI 10 / INT 13。報酬：6G / 32EXP。
宝箱：青石の護符 1個 / 6.25％。
属性倍率：光 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鬼の場外打 (armament_oni_bat_special)、MP0。優先度20、第3ラウンドから3ラウンドごと、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安32）。続いてフロントラインで後方へ1列押す。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安20）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下14階。

<a id="monster-armament_nether_bamboo"></a>

### 魔界の竹槍 (armament_nether_bamboo)

<img src="../../assets/images/monsters/armory/armament_nether_bamboo.webp" width="160" alt="魔界の竹槍">

画像ID：monster_armament_nether_bamboo。実ファイル：[assets/images/monsters/armory/armament_nether_bamboo.webp](../../assets/images/monsters/armory/armament_nether_bamboo.webp)。
画像共有：他の敵定義との共有なし。

外見：紫の飾り紐を巻いた青竹。節が開いて目をのぞかせる。

習性：なし。

設計上の役割：初巡に防御を一部貫く突き。その後は通常攻撃。

基礎能力：HP 91 / MP 0 / STR 19 / VIT 11 / AGI 11 / INT 12。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：炎 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鬼門の一突き (armament_nether_bamboo_special)、MP0。優先度20、第1ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12階。

<a id="monster-armament_hell_shears"></a>

### 地獄バサミ (armament_hell_shears)

<img src="../../assets/images/monsters/armory/armament_hell_shears.webp" width="160" alt="地獄バサミ">

画像ID：monster_armament_hell_shears。実ファイル：[assets/images/monsters/armory/armament_hell_shears.webp](../../assets/images/monsters/armory/armament_hell_shears.webp)。
画像共有：他の敵定義との共有なし。

外見：左右の持ち手に目が一つずつある大鋏。開いては閉じる。

習性：なし。

設計上の役割：偶数巡に相手を深く切って出血させる。

基礎能力：HP 141 / MP 3 / STR 28 / VIT 14 / AGI 11 / INT 15。報酬：6G / 32EXP。
宝箱：補修用の縄 1個 / 6.25％。
属性倍率：水 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 地獄の裁ち落とし (armament_hell_shears_special)、MP0。優先度20、偶数ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安37）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下16階。

<a id="monster-armament_convict_kanabo"></a>

### 罪人金棒 (armament_convict_kanabo)

<img src="../../assets/images/monsters/armory/armament_convict_kanabo.webp" width="160" alt="罪人金棒">

画像ID：monster_armament_convict_kanabo。実ファイル：[assets/images/monsters/armory/armament_convict_kanabo.webp](../../assets/images/monsters/armory/armament_convict_kanabo.webp)。
画像共有：他の敵定義との共有なし。

外見：手枷と鎖を引きずる鋲付き金棒。固めた守りに鎖が鳴る。

習性：なし。

設計上の役割：防御中の隊員に防御崩し。防御を解除し、二手スタンさせて殴る。

基礎能力：HP 177 / MP 4 / STR 26 / VIT 30 / AGI 8 / INT 18。報酬：6G / 32EXP。
宝箱：青石の護符 1個 / 6.25％。
属性倍率：光 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 刑の執行 (armament_convict_kanabo_special)、MP0。優先度20、条件なし、対象は防御中の隊員1人（いなければ別の行動）。命中時100%でスタンさせ、行動機会を2回失わせる。続いて物理ダメージ（目安21）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下18階。

<a id="monster-armament_despair_star"></a>

### 絶望手裏剣 (armament_despair_star)

<img src="../../assets/images/monsters/armory/armament_despair_star.webp" width="160" alt="絶望手裏剣">

画像ID：monster_armament_despair_star。実ファイル：[assets/images/monsters/armory/armament_despair_star.webp](../../assets/images/monsters/armory/armament_despair_star.webp)。
画像共有：他の敵定義との共有なし。

外見：藍の目を中心に黒い四枚刃が回り、細かな影を飛ばす。

習性：なし。

設計上の役割：3巡ごとに影の手裏剣を一斉に投げ、命中した対象にくらやみを付ける。

基礎能力：HP 137 / MP 0 / STR 26 / VIT 15 / AGI 13 / INT 18。報酬：6G / 32EXP。
宝箱：青石の護符 1個 / 6.25％。
属性倍率：光 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 宵闇の流星 (armament_despair_star_special)、MP0。優先度20、第3ラウンドから3ラウンドごと、対象は探索隊の生存者全員。投射攻撃。物理ダメージ（目安18）。続いて命中時100%でくらやみLv1を付与（命中率×0.5、再付与で1段階上昇、最大Lv3）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下19階。

<a id="monster-armament_dragon_boomerang"></a>

### 竜骨ブーメラン (armament_dragon_boomerang)

<img src="../../assets/images/monsters/armory/armament_dragon_boomerang.webp" width="160" alt="竜骨ブーメラン">

画像ID：monster_armament_dragon_boomerang。実ファイル：[assets/images/monsters/armory/armament_dragon_boomerang.webp](../../assets/images/monsters/armory/armament_dragon_boomerang.webp)。
画像共有：他の敵定義との共有なし。

外見：白い竜骨の折れ目に髑髏があり、飛び去ると向きを変えて戻る。

習性：なし。

設計上の役割：偶数巡に同じ相手へ往路・復路の二度当たる飛び道具。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：炎 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 竜骨の往復 (armament_dragon_boomerang_special)、MP0。優先度20、偶数ラウンド、対象は探索隊の生存者からランダムに1人。投射攻撃。物理ダメージ（目安28）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20階。

## 武具を装備する魔物

<a id="monster-armed_iron_fan_bird"></a>

### 鉄扇鳥 (armed_iron_fan_bird)

<img src="../../assets/images/monsters/armory/armed_iron_fan_bird.webp" width="160" alt="鉄扇鳥">

画像ID：monster_armed_iron_fan_bird。実ファイル：[assets/images/monsters/armory/armed_iron_fan_bird.webp](../../assets/images/monsters/armory/armed_iron_fan_bird.webp)。
画像共有：他の敵定義との共有なし。

外見：群青の冠羽を逆立て、両翼の前で黒鉄扇を開く。

習性：黒鉄扇装備。黒鉄扇（鉄）を装備して出現。力＋5。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：偶数巡に鉄扇で探索隊を風で薙ぎ、命中した相手に50％で出血を付ける。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 6.25％。
属性倍率：雷 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鉄扇の吹き下ろし (armed_iron_fan_bird_special)、MP0。優先度20、自分の得物を装備中、かつ偶数ラウンド、対象は探索隊の生存者全員。物理60%＋風40%ダメージ（目安14）。続いて命中時50%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15階。

<a id="monster-armed_shield_turtle"></a>

### 盾亀 (armed_shield_turtle)

<img src="../../assets/images/monsters/armory/armed_shield_turtle.webp" width="160" alt="盾亀">

画像ID：monster_armed_shield_turtle。実ファイル：[assets/images/monsters/armory/armed_shield_turtle.webp](../../assets/images/monsters/armory/armed_shield_turtle.webp)。
画像共有：他の敵定義との共有なし。

外見：苔むした甲羅の前に、鋲の打たれた丸盾を抱える。

習性：円鉄盾装備。円鉄盾（鉄）を装備して出現。耐久＋12。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：防御中の隊員に盾を押し当て、防御を解除して一手スタンさせる。盾を失っても本体の甲羅は残る。

基礎能力：HP 123 / MP 4 / STR 19 / VIT 22 / AGI 6 / INT 13。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：氷 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 円盾押し (armed_shield_turtle_special)、MP0。優先度20、自分の得物を装備中、対象は防御中の隊員1人（いなければ別の行動）。命中時100%でスタンさせ、行動機会を1回失わせる。続いて物理ダメージ（目安14）。
2. 殻の体当たり (shell_roll)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12階。

<a id="monster-armed_telbuche"></a>

### テルビューチェ (armed_telbuche)

<img src="../../assets/images/monsters/armory/armed_telbuche.webp" width="160" alt="テルビューチェ">

画像ID：monster_armed_telbuche。実ファイル：[assets/images/monsters/armory/armed_telbuche.webp](../../assets/images/monsters/armory/armed_telbuche.webp)。
画像共有：他の敵定義との共有なし。

外見：青いサメが胸びれで波切剣を構え、血の匂いを追う。

習性：波切剣装備。波切剣（鉄）を装備して出現。力＋9。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：初巡に噛み傷を付け、出血中の隊員には波切剣で二連撃。

基礎能力：HP 149 / MP 3 / STR 29 / VIT 15 / AGI 11 / INT 16。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 6.25％。
属性倍率：雷 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鮫肌の追い太刀 (armed_telbuche_special)、MP0。優先度20、自分の得物を装備中、対象は出血中の隊員1人（いなければ別の行動）。物理ダメージ（目安24）。
2. 鮫の噛み傷 (reef_bite)、MP0。優先度10、第1ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安24）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安24）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下17階。

<a id="monster-armed_spiral_bee"></a>

### 螺旋蜂 (armed_spiral_bee)

<img src="../../assets/images/monsters/armory/armed_spiral_bee.webp" width="160" alt="螺旋蜂">

画像ID：monster_armed_spiral_bee。実ファイル：[assets/images/monsters/armory/armed_spiral_bee.webp](../../assets/images/monsters/armory/armed_spiral_bee.webp)。
画像共有：他の敵定義との共有なし。

外見：縞模様の腹の下に、ねじれた刃のナイフを抱えて飛ぶ。

習性：螺旋ナイフ装備。螺旋ナイフ（鉄）を装備して出現。力＋6。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：奇数巡に螺旋ナイフで防御を一部貫き、25％で毒を付ける。

基礎能力：HP 117 / MP 0 / STR 23 / VIT 13 / AGI 12 / INT 16。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：氷 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 螺旋刺し (armed_spiral_bee_special)、MP0。優先度20、自分の得物を装備中、かつ奇数ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安26）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下16階。

<a id="monster-armed_axe_crayfish"></a>

### 斧ザリガニ (armed_axe_crayfish)

<img src="../../assets/images/monsters/armory/armed_axe_crayfish.webp" width="160" alt="斧ザリガニ">

画像ID：monster_armed_axe_crayfish。実ファイル：[assets/images/monsters/armory/armed_axe_crayfish.webp](../../assets/images/monsters/armory/armed_axe_crayfish.webp)。
画像共有：他の敵定義との共有なし。

外見：赤い大鋏で片刃の鉄斧をつかみ、守りを固めた相手を待つ。

習性：片鋏斧装備。片鋏斧（鉄）を装備して出現。力＋8。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：防御中の隊員の防御を解除し、一手スタンさせて重い一撃を与える。

基礎能力：HP 132 / MP 4 / STR 20 / VIT 23 / AGI 7 / INT 14。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 6.25％。
属性倍率：雷 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 片鋏の盾割り (armed_axe_crayfish_special)、MP0。優先度20、自分の得物を装備中、対象は防御中の隊員1人（いなければ別の行動）。命中時100%でスタンさせ、行動機会を1回失わせる。続いて物理ダメージ（目安24）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下13階。

<a id="monster-armed_sickle_hare"></a>

### 月鎌ウサギ (armed_sickle_hare)

<img src="../../assets/images/monsters/armory/armed_sickle_hare.webp" width="160" alt="月鎌ウサギ">

画像ID：monster_armed_sickle_hare。実ファイル：[assets/images/monsters/armory/armed_sickle_hare.webp](../../assets/images/monsters/armory/armed_sickle_hare.webp)。
画像共有：他の敵定義との共有なし。

外見：白い野ウサギが、長い耳の間に三日月形の鎌を立てる。

習性：月牙鎌装備。月牙鎌（鉄）を装備して出現。素早さ＋5。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：初巡に現在HPが最も低い隊員を斬り、出血させる。

基礎能力：HP 85 / MP 0 / STR 18 / VIT 10 / AGI 11 / INT 12。報酬：6G / 32EXP。
宝箱：補修用の縄 1個 / 6.25％。
属性倍率：地 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 月牙の跳ね刈り (armed_sickle_hare_special)、MP0。優先度20、自分の得物を装備中、かつ第1ラウンド、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安13）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11階。

<a id="monster-armed_crossbow_bat"></a>

### 弩コウモリ (armed_crossbow_bat)

<img src="../../assets/images/monsters/armory/armed_crossbow_bat.webp" width="160" alt="弩コウモリ">

画像ID：monster_armed_crossbow_bat。実ファイル：[assets/images/monsters/armory/armed_crossbow_bat.webp](../../assets/images/monsters/armory/armed_crossbow_bat.webp)。
画像共有：他の敵定義との共有なし。

外見：枝の色をした木弩を後ろ足で支え、逆さに狙いを付ける。

習性：梢の小弩装備。梢の小弩（木）を装備して出現。力＋5。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：奇数巡に、現在HPが最も低い隊員を木弩の重い一射で狙う。

基礎能力：HP 104 / MP 0 / STR 21 / VIT 12 / AGI 12 / INT 14。報酬：6G / 32EXP。
宝箱：補修用の縄 1個 / 6.25％。
属性倍率：風 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 逆さ狙撃 (armed_crossbow_bat_special)、MP0。優先度20、自分の得物を装備中、かつ奇数ラウンド、対象は探索隊で現在HPの実数が最も低い1人。投射攻撃。物理ダメージ（目安25）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安16）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下14階。

<a id="monster-armed_lance_woodpecker"></a>

### 骨槍キツツキ (armed_lance_woodpecker)

<img src="../../assets/images/monsters/armory/armed_lance_woodpecker.webp" width="160" alt="骨槍キツツキ">

画像ID：monster_armed_lance_woodpecker。実ファイル：[assets/images/monsters/armory/armed_lance_woodpecker.webp](../../assets/images/monsters/armory/armed_lance_woodpecker.webp)。
画像共有：他の敵定義との共有なし。

外見：赤い冠羽を振り、白骨の長槍で岩を三拍子に叩く。

習性：白骨の長槍装備。白骨の長槍（骨）を装備して出現。力＋8。打撃で砕ける。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：3巡ごとに同じ隊員を槍で三度突く。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：6G / 32EXP。
宝箱：補修用の縄 1個 / 6.25％。
属性倍率：風 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 三拍子突き (armed_lance_woodpecker_special)、MP0。優先度20、自分の得物を装備中、かつ第3ラウンドから3ラウンドごと、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20階。

<a id="monster-armed_maul_pangolin"></a>

### 戦槌センザンコウ (armed_maul_pangolin)

<img src="../../assets/images/monsters/armory/armed_maul_pangolin.webp" width="160" alt="戦槌センザンコウ">

画像ID：monster_armed_maul_pangolin。実ファイル：[assets/images/monsters/armory/armed_maul_pangolin.webp](../../assets/images/monsters/armory/armed_maul_pangolin.webp)。
画像共有：他の敵定義との共有なし。

外見：金色の鱗に鉄帯の戦槌を隠し、体を開く勢いで振り出す。

習性：鉄帯の戦槌装備。鉄帯の戦槌（鉄）を装備して出現。力＋10。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：偶数巡に重い戦槌を振るい、一手スタンさせる。

基礎能力：HP 177 / MP 4 / STR 26 / VIT 30 / AGI 8 / INT 18。報酬：6G / 32EXP。
宝箱：補修用の縄 1個 / 6.25％。
属性倍率：水 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鱗返しの大槌 (armed_maul_pangolin_special)、MP0。優先度20、自分の得物を装備中、かつ偶数ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安34）。続いて命中時100%でスタンさせ、行動機会を1回失わせる。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下18階。

<a id="monster-armed_ring_octopus"></a>

### 輪刃ダコ (armed_ring_octopus)

<img src="../../assets/images/monsters/armory/armed_ring_octopus.webp" width="160" alt="輪刃ダコ">

画像ID：monster_armed_ring_octopus。実ファイル：[assets/images/monsters/armory/armed_ring_octopus.webp](../../assets/images/monsters/armory/armed_ring_octopus.webp)。
画像共有：他の敵定義との共有なし。

外見：二本の腕に輪刃を掛けた青いタコ。左右から時間差で投げる。

習性：潮輪二枚装備。潮輪二枚（鉄）を装備して出現。力＋6。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：偶数巡に同じ隊員へ二枚の輪刃を続けて投げる。

基礎能力：HP 165 / MP 3 / STR 32 / VIT 16 / AGI 12 / INT 17。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 6.25％。
属性倍率：雷 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 双潮輪 (armed_ring_octopus_special)、MP0。優先度20、自分の得物を装備中、かつ偶数ラウンド、対象は探索隊の生存者からランダムに1人。投射攻撃。物理ダメージ（目安27）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安27）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下19階。

<a id="monster-ashigaru_ant"></a>

### 足軽蟻 (ashigaru_ant)

<img src="../../assets/images/monsters/regiments/ashigaru_ant.webp" width="160" alt="足軽蟻">

画像ID：monster_ashigaru_ant。実ファイル：[assets/images/monsters/regiments/ashigaru_ant.webp](../../assets/images/monsters/regiments/ashigaru_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：竹柄の足軽槍装備。竹柄の足軽槍（木）を装備して出現。力＋4。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：ほかの蟻が生きている間は槍衾を組みます。最後の1体になると通常攻撃に戻ります。

基礎能力：HP 101 / MP 3 / STR 21 / VIT 11 / AGI 9 / INT 11。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 槍衾 (reg_pike_wall)、MP0。優先度30、自分の得物を装備中、かつほかに同じ種族の魔物が生きている、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安16）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜16階、地下26〜27階、地下29階。

<a id="monster-bulwark_ant"></a>

### 陣笠蟻 (bulwark_ant)

<img src="../../assets/images/monsters/regiments/bulwark_ant.webp" width="160" alt="陣笠蟻">

画像ID：monster_bulwark_ant。実ファイル：[assets/images/monsters/regiments/bulwark_ant.webp](../../assets/images/monsters/regiments/bulwark_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：陣笠の大盾装備。陣笠の大盾（木）を装備して出現。耐久＋10。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：奇数巡に大盾を構え、ほかの蟻への単体物理攻撃を引き受けます。受け流しが切れるか盾を落とすと護衛が終わります。

基礎能力：HP 123 / MP 4 / STR 19 / VIT 22 / AGI 6 / INT 13。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 盾列 (reg_guard_line)、MP0。優先度30、自分の得物を装備中、かつ奇数ラウンド、対象は自身。受け流し（物理1回）を付与（次の物理被害1回 ×0.8 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12〜16階、地下19階。

<a id="monster-bowyer_ant"></a>

### 弓取り蟻 (bowyer_ant)

<img src="../../assets/images/monsters/regiments/bowyer_ant.webp" width="160" alt="弓取り蟻">

画像ID：monster_bowyer_ant。実ファイル：[assets/images/monsters/regiments/bowyer_ant.webp](../../assets/images/monsters/regiments/bowyer_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：雁股の和弓装備。雁股の和弓（木）を装備して出現。力＋6。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：奇数巡に現在HPが最も低い隊員を雁股矢で射て、出血を付けます。兵隊蟻や赤備え蟻が傷口を狙います。

基礎能力：HP 117 / MP 3 / STR 24 / VIT 12 / AGI 10 / INT 13。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 雁股矢 (reg_bodkin)、MP0。優先度30、自分の得物を装備中、かつ奇数ラウンド、対象は探索隊で現在HPの実数が最も低い1人。投射攻撃。物理ダメージ（目安19）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下13〜18階、地下22〜23階。

<a id="monster-banner_ant"></a>

### 軍旗蟻 (banner_ant)

<img src="../../assets/images/monsters/regiments/banner_ant.webp" width="160" alt="軍旗蟻">

画像ID：monster_banner_ant。実ファイル：[assets/images/monsters/regiments/banner_ant.webp](../../assets/images/monsters/regiments/banner_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：藍染めの軍旗装備。藍染めの軍旗（木）を装備して出現。力＋3。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：第1巡と3の倍数の巡に軍旗を掲げ、魔物全員の力を20％上げます。軍旗を焼かれると号令が止まります。

基礎能力：HP 80 / MP 8 / STR 18 / VIT 9 / AGI 11 / INT 21。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 軍旗掲揚 (reg_standard)、MP0。優先度30、自分の得物を装備中、かつ第1ラウンド、または第3ラウンドから3ラウンドごと、対象は敵側の生存者全員。攻勢指揮を付与（力 ×1.2 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下14階、地下22〜23階。

<a id="monster-sapper_ant"></a>

### 工兵蟻 (sapper_ant)

<img src="../../assets/images/monsters/regiments/sapper_ant.webp" width="160" alt="工兵蟻">

画像ID：monster_sapper_ant。実ファイル：[assets/images/monsters/regiments/sapper_ant.webp](../../assets/images/monsters/regiments/sapper_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：塹壕鍬装備。塹壕鍬（鉄）を装備して出現。力＋6。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：隊員の罠があれば先に1基解除します。第1巡に解除する罠がなければ自分に返し針を設置。3巡ごとに塹壕で守りを固めます。

基礎能力：HP 168 / MP 4 / STR 25 / VIT 29 / AGI 7 / INT 17。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 罠解除 (battle_disarm)、MP2。優先度30、自分の得物を装備中、かつ隊員が設置した罠が残っている、対象は自身。戦場の罠を1基解除する。敵側を優先し、その陣営のダミーがあれば先に1基取り除く。ダミーが尽きると、最も古い本物を解除する。。
2. 返し針 (trap_barb)、MP0。優先度25、自分の得物を装備中、かつ第1ラウンド、対象は自身。1手で設置。相手の直接攻撃が味方に命中 → 針1本ごとに通常攻撃の30%で反撃し、25%で毒。発動後20%で破損し、3回目は必ず破損。同じ設置者が3本まで重ねられる。連撃は1行動。。
3. 塹壕固め (reg_bivouac)、MP0。優先度20、自分の得物を装備中、かつ第3ラウンドから3ラウンドごと、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。続いて不動の構えを付与（防御 ×1.3 / 持続 2ターン）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安20）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下17〜18階、地下26〜27階。

<a id="monster-iai_ant"></a>

### 抜刀蟻 (iai_ant)

<img src="../../assets/images/monsters/regiments/iai_ant.webp" width="160" alt="抜刀蟻">

画像ID：monster_iai_ant。実ファイル：[assets/images/monsters/regiments/iai_ant.webp](../../assets/images/monsters/regiments/iai_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：野太刀装備。野太刀（鉄）を装備して出現。力＋9。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：刀を構えて1手待ち、次の手番で現在HPが最も低い隊員を居合で狙います。構えを見て刀を落とせば抜き打ちを防げます。

基礎能力：HP 165 / MP 3 / STR 32 / VIT 16 / AGI 12 / INT 17。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 抜き打ち (reg_iai)、MP0。優先度30、自分の得物を装備中、かつ自身に「再起の呼吸（次の行動）」がある間、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安44）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 鯉口を切る (reg_sheathe)、MP0。優先度25、自分の得物を装備中、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。続いて再起の呼吸（次の行動）を付与（次の行動の物理威力 ×1.2 / 次の本人の行動機会に消費）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安27）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下19階。

<a id="monster-crimson_ant"></a>

### 赤備え蟻 (crimson_ant)

<img src="../../assets/images/monsters/regiments/crimson_ant.webp" width="160" alt="赤備え蟻">

画像ID：monster_crimson_ant。実ファイル：[assets/images/monsters/regiments/crimson_ant.webp](../../assets/images/monsters/regiments/crimson_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：朱塗り薙刀装備。朱塗り薙刀（鉄）を装備して出現。力＋9。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：出血した隊員を朱槍で2回突きます。出血中の隊員がいなければ、3巡ごとに自ら傷を付けます。

基礎能力：HP 189 / MP 3 / STR 36 / VIT 18 / AGI 12 / INT 19。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 朱槍の追い突き (reg_crimson)、MP0。優先度30、自分の得物を装備中、対象は出血中の隊員1人（いなければ別の行動）。物理ダメージ（目安31）。
2. 抜き打ち (reg_iai)、MP0。優先度25、自分の得物を装備中、かつ第3ラウンドから3ラウンドごと、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安51）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安31）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下22〜23階、地下32〜35階。

<a id="monster-rearguard_ant"></a>

### 殿軍蟻 (rearguard_ant)

<img src="../../assets/images/monsters/regiments/rearguard_ant.webp" width="160" alt="殿軍蟻">

画像ID：monster_rearguard_ant。実ファイル：[assets/images/monsters/regiments/rearguard_ant.webp](../../assets/images/monsters/regiments/rearguard_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：殿の長斧装備。殿の長斧（鉄）を装備して出現。力＋10。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：仲間が倒れるまでは奇数巡に防御。誰かが倒れた後は偶数巡に現在HPが最も低い隊員を強打し、次の行動を1回封じます。

基礎能力：HP 249 / MP 4 / STR 35 / VIT 42 / AGI 9 / INT 25。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 殿の足止め (reg_last_stand)、MP0。優先度30、自分の得物を装備中、かつ倒れた魔物がいる、かつ偶数ラウンド、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安49）。続いて命中時100%でスタンさせ、行動機会を1回失わせる。
2. 塹壕固め (reg_bivouac)、MP0。優先度25、自分の得物を装備中、かつ奇数ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。続いて不動の構えを付与（防御 ×1.3 / 持続 2ターン）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安30）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下26〜27階、地下29階、地下32〜33階。

<a id="monster-shogun_ant"></a>

### 蟻大将 (shogun_ant)

<img src="../../assets/images/monsters/regiments/shogun_ant.webp" width="160" alt="蟻大将">

画像ID：monster_shogun_ant。実ファイル：[assets/images/monsters/regiments/shogun_ant.webp](../../assets/images/monsters/regiments/shogun_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：大将の軍配装備。大将の軍配（木）を装備して出現。力＋5。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：一戦に1回、足軽蟻を呼びます。その後は奇数巡に軍配を返し、魔物全員の次の物理攻撃を強めます。

基礎能力：HP 170 / MP 8 / STR 35 / VIT 18 / AGI 16 / INT 43。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 軍配返し (reg_fan)、MP0。優先度30、自分の得物を装備中、かつ奇数ラウンド、対象は敵側の生存者全員。再起の呼吸（次の行動）を付与（次の行動の物理威力 ×1.3 / 次の本人の行動機会に消費）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安30）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下32〜33階。

<a id="monster-squire_bee"></a>

### 従騎蜂 (squire_bee)

<img src="../../assets/images/monsters/regiments/squire_bee.webp" width="160" alt="従騎蜂">

画像ID：monster_squire_bee。実ファイル：[assets/images/monsters/regiments/squire_bee.webp](../../assets/images/monsters/regiments/squire_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：従騎の小盾装備。従騎の小盾（木）を装備して出現。耐久＋5。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：負傷した仲間に駆け寄り、出血を止めてHPを回復します。HPが半分以下の仲間のうち、残りHP割合が最も低い1体を選びます。

基礎能力：HP 65 / MP 8 / STR 15 / VIT 8 / AGI 10 / INT 17。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 従騎の手当て (reg_squire)、MP2。優先度30、自分の得物を装備中、かつ生存する魔物にHPが半分以下の個体がいる、対象はHPが半分以下の魔物のうち、残りHPの割合が最も低い1体。次の順に、かかっている状態を1つ解除（出血）。続いてHPを回復（基礎回復量38、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安10）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜13階、地下16〜19階、地下23〜24階。

<a id="monster-pike_bee"></a>

### 長槍蜂 (pike_bee)

<img src="../../assets/images/monsters/regiments/pike_bee.webp" width="160" alt="長槍蜂">

画像ID：monster_pike_bee。実ファイル：[assets/images/monsters/regiments/pike_bee.webp](../../assets/images/monsters/regiments/pike_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：羽柄の長槍装備。羽柄の長槍（木）を装備して出現。力＋6。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：長柄の槍で現在HPが最も低い隊員を狙います。前後衛のどちらにも穂先が届きます。

基礎能力：HP 109 / MP 3 / STR 22 / VIT 11 / AGI 10 / INT 12。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 長柄突き (reg_longpike)、MP0。優先度30、自分の得物を装備中、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安25）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12〜14階、地下16〜19階、地下28〜29階。

<a id="monster-aegis_bee"></a>

### 盾騎蜂 (aegis_bee)

<img src="../../assets/images/monsters/regiments/aegis_bee.webp" width="160" alt="盾騎蜂">

画像ID：monster_aegis_bee。実ファイル：[assets/images/monsters/regiments/aegis_bee.webp](../../assets/images/monsters/regiments/aegis_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：蒼翼の騎士盾装備。蒼翼の騎士盾（鉄）を装備して出現。耐久＋12。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：仲間の蜂がいる間は青盾を構え、同族への単体物理攻撃を引き受けます。範囲攻撃や魔法なら後続を直接狙えます。最後の1体になると通常攻撃に移ります。

基礎能力：HP 141 / MP 4 / STR 21 / VIT 25 / AGI 7 / INT 15。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 盾列 (reg_guard_line)、MP0。優先度30、自分の得物を装備中、かつほかに同じ種族の魔物が生きている、対象は自身。受け流し（物理1回）を付与（次の物理被害1回 ×0.8 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安16）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下14階、地下25〜26階、地下28〜29階。

<a id="monster-lancer_bee"></a>

### 馬上槍蜂 (lancer_bee)

<img src="../../assets/images/monsters/regiments/lancer_bee.webp" width="160" alt="馬上槍蜂">

画像ID：monster_lancer_bee。実ファイル：[assets/images/monsters/regiments/lancer_bee.webp](../../assets/images/monsters/regiments/lancer_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：象牙の馬上槍装備。象牙の馬上槍（骨）を装備して出現。力＋10。打撃で砕ける。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：象牙槍を構えて1手後に突撃。防御中の隊員に当たると防御を崩して1回スタンさせます。

基礎能力：HP 159 / MP 4 / STR 24 / VIT 28 / AGI 7 / INT 16。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 騎槍突撃 (reg_lance)、MP0。優先度30、自分の得物を装備中、かつ自身に「再起の呼吸（次の行動）」がある間、対象は探索隊の生存者からランダムに1人。命中時100%でスタンさせ、行動機会を1回失わせる。続いて物理ダメージ（目安30）。
2. 突撃準備 (reg_charge)、MP0。優先度25、自分の得物を装備中、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。続いて再起の呼吸（次の行動）を付与（次の行動の物理威力 ×1.2 / 次の本人の行動機会に消費）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下16〜19階。

<a id="monster-pennon_bee"></a>

### 旗槍蜂 (pennon_bee)

<img src="../../assets/images/monsters/regiments/pennon_bee.webp" width="160" alt="旗槍蜂">

画像ID：monster_pennon_bee。実ファイル：[assets/images/monsters/regiments/pennon_bee.webp](../../assets/images/monsters/regiments/pennon_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：燕尾の旗槍装備。燕尾の旗槍（木）を装備して出現。力＋6。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：奇数巡に槍旗を振り、生存する魔物全員の素早さを上げます。先に動く槍兵が増えます。

基礎能力：HP 100 / MP 8 / STR 22 / VIT 11 / AGI 12 / INT 26。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 進軍の槍旗 (reg_pennon)、MP0。優先度30、自分の得物を装備中、かつ奇数ラウンド、対象は敵側の生存者全員。軽身を付与（速さ ×1.5 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下18〜24階。

<a id="monster-twinlance_bee"></a>

### 双槍蜂 (twinlance_bee)

<img src="../../assets/images/monsters/regiments/twinlance_bee.webp" width="160" alt="双槍蜂">

画像ID：monster_twinlance_bee。実ファイル：[assets/images/monsters/regiments/twinlance_bee.webp](../../assets/images/monsters/regiments/twinlance_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：交差短槍装備。交差短槍（鉄）を装備して出現。力＋8。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：仲間の蜂が生きている間は左右の槍で2連撃。現在HPが最も低い隊員を狙います。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 交差突き (reg_twin)、MP0。優先度30、自分の得物を装備中、かつほかに同じ種族の魔物が生きている、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安28）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜23階、地下32〜35階。

<a id="monster-billhook_bee"></a>

### 鉤槍蜂 (billhook_bee)

<img src="../../assets/images/monsters/regiments/billhook_bee.webp" width="160" alt="鉤槍蜂">

画像ID：monster_billhook_bee。実ファイル：[assets/images/monsters/regiments/billhook_bee.webp](../../assets/images/monsters/regiments/billhook_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：黒鉄の鉤槍装備。黒鉄の鉤槍（鉄）を装備して出現。力＋8。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：奇数巡に鉤槍を絡め、狙った隊員の素早さを35％下げます。旗槍蜂と組むと敵味方の行動順が大きく変わります。

基礎能力：HP 197 / MP 3 / STR 37 / VIT 19 / AGI 13 / INT 20。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鉤絡め (reg_hook)、MP0。優先度30、自分の得物を装備中、かつ奇数ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安43）。続いて足払いを付与（速さ ×0.65 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安32）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下23〜27階。

<a id="monster-blacklance_bee"></a>

### 黒槍蜂 (blacklance_bee)

<img src="../../assets/images/monsters/regiments/blacklance_bee.webp" width="160" alt="黒槍蜂">

画像ID：monster_blacklance_bee。実ファイル：[assets/images/monsters/regiments/blacklance_bee.webp](../../assets/images/monsters/regiments/blacklance_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：黒鉄の封魔槍装備。黒鉄の封魔槍（鉄）を装備して出現。力＋10。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：偶数巡に黒槍で貫き、刺した隊員の魔法を封じます。回復役に当たる前に槍を落とす手があります。

基礎能力：HP 176 / MP 0 / STR 33 / VIT 19 / AGI 15 / INT 23。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 黒槍の封印 (reg_black)、MP0。優先度30、自分の得物を装備中、かつ偶数ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安38）。続いて命中時100%で呪文封印Lv1を付与。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜26階、地下28〜29階。

<a id="monster-paladin_bee"></a>

### 聖槍蜂 (paladin_bee)

<img src="../../assets/images/monsters/regiments/paladin_bee.webp" width="160" alt="聖槍蜂">

画像ID：monster_paladin_bee。実ファイル：[assets/images/monsters/regiments/paladin_bee.webp](../../assets/images/monsters/regiments/paladin_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：陽紋の聖槍装備。陽紋の聖槍（鉄）を装備して出現。力＋8。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：第1巡と3の倍数の巡に生存する魔物全員を投射・投擲から1回守ります。それ以外は光で攻撃し、どちらもMPを消費します。

基礎能力：HP 150 / MP 8 / STR 31 / VIT 16 / AGI 15 / INT 38。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 聖槍の天蓋 (reg_holy)、MP4。優先度30、自分の得物を装備中、かつ第1ラウンド、または第3ラウンドから3ラウンドごと、対象は敵側の生存者全員。命中時100%で飛び道具の結界Lv1を付与（次に命中する投擲・投射を、付随する効果ごと1回防いで消えます。）。
2. 陽光の穂先 (reg_sun)、MP2。優先度25、自分の得物を装備中、対象は探索隊で現在HPの実数が最も低い1人。光ダメージ（目安64）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安26）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下28〜29階、地下32〜35階、地下38〜39階。

<a id="monster-marshal_bee"></a>

### 蜂騎士団長 (marshal_bee)

<img src="../../assets/images/monsters/regiments/marshal_bee.webp" width="160" alt="蜂騎士団長">

画像ID：monster_marshal_bee。実ファイル：[assets/images/monsters/regiments/marshal_bee.webp](../../assets/images/monsters/regiments/marshal_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：団長の羽飾槍装備。団長の羽飾槍（鉄）を装備して出現。力＋11。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：一戦に1回、長槍蜂を招集します。3巡ごとに槍で隊員全員を薙ぎ、それ以外は弱った隊員を長柄突きで狙います。

基礎能力：HP 285 / MP 3 / STR 52 / VIT 27 / AGI 16 / INT 28。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 騎士団突撃 (reg_sortie)、MP0。優先度30、自分の得物を装備中、かつ第3ラウンドから3ラウンドごと、対象は探索隊の生存者全員。物理ダメージ（目安41）。
2. 長柄突き (reg_longpike)、MP0。優先度25、自分の得物を装備中、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安62）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安47）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下34〜35階。

<a id="monster-wax_knight_bee"></a>

### 蜜蝋の白騎士 (wax_knight_bee)

<img src="../../assets/images/monsters/regiments/wax_knight_bee.webp" width="160" alt="蜜蝋の白騎士">

画像ID：monster_wax_knight_bee。実ファイル：[assets/images/monsters/regiments/wax_knight_bee.webp](../../assets/images/monsters/regiments/wax_knight_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：蜜蝋塗りの木盾装備。蜜蝋塗りの木盾（木）を装備して出現。耐久＋11。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：防御中の隊員を盾で打ち、防御を崩します。ほかの蜂がいれば盾列を構え、そちらに向かった単体物理攻撃を引き受けます。木芯の盾は火で焼き払えます。

基礎能力：HP 132 / MP 4 / STR 20 / VIT 23 / AGI 7 / INT 14。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 蜜蝋盾の押し返し (wax_shield_bash)、MP0。優先度40、自分の得物を装備中、対象は防御中の隊員1人（いなければ別の行動）。命中時100%でスタンさせ、行動機会を1回失わせる。続いて物理ダメージ（目安24）。
2. 盾列 (reg_guard_line)、MP0。優先度30、自分の得物を装備中、かつほかに同じ種族の魔物が生きている、対象は自身。受け流し（物理1回）を付与（次の物理被害1回 ×0.8 / 持続 2ターン）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下13〜14階。

<a id="monster-flower_errant_bee"></a>

### 花遍歴の槍騎士 (flower_errant_bee)

<img src="../../assets/images/monsters/regiments/flower_errant_bee.webp" width="160" alt="花遍歴の槍騎士">

画像ID：monster_flower_errant_bee。実ファイル：[assets/images/monsters/regiments/flower_errant_bee.webp](../../assets/images/monsters/regiments/flower_errant_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：花紋の長槍装備。花紋の長槍（木）を装備して出現。力＋9。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：一手使って槍を構え、次の手番に後衛まで届く急降下突きを放ちます。命中した隊員は出血します。構えた隙に槍を焼くと突撃を止められます。

基礎能力：HP 157 / MP 3 / STR 30 / VIT 15 / AGI 11 / INT 16。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 花槍の急降下 (flower_lance_dive)、MP0。優先度40、自分の得物を装備中、かつ自身に「再起の呼吸（次の行動）」がある間、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安35）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 突撃準備 (reg_charge)、MP0。優先度30、自分の得物を装備中、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。続いて再起の呼吸（次の行動）を付与（次の行動の物理威力 ×1.2 / 次の本人の行動機会に消費）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安25）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下18〜19階。

<a id="monster-needle_duelist_bee"></a>

### 針折りの決闘卿 (needle_duelist_bee)

<img src="../../assets/images/monsters/regiments/needle_duelist_bee.webp" width="160" alt="針折りの決闘卿">

画像ID：monster_needle_duelist_bee。実ファイル：[assets/images/monsters/regiments/needle_duelist_bee.webp](../../assets/images/monsters/regiments/needle_duelist_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：針折りの細剣装備。針折りの細剣（鉄）を装備して出現。素早さ＋6。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：初太刀で隊員1人を出血させます。すでに出血中の隊員がいれば、その隊員を狙って二度突きます。止血すると追撃の的から外れます。

基礎能力：HP 156 / MP 0 / STR 30 / VIT 17 / AGI 14 / INT 20。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 返しの二突き (needle_reprise)、MP0。優先度40、自分の得物を装備中、対象は出血中の隊員1人（いなければ別の行動）。物理ダメージ（目安25）。
2. 決闘の初太刀 (needle_first)、MP0。優先度30、自分の得物を装備中、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安25）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安25）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下22〜23階。

<a id="monster-amber_grail_bee"></a>

### 琥珀杯の聖騎士 (amber_grail_bee)

<img src="../../assets/images/monsters/regiments/amber_grail_bee.webp" width="160" alt="琥珀杯の聖騎士">

画像ID：monster_amber_grail_bee。実ファイル：[assets/images/monsters/regiments/amber_grail_bee.webp](../../assets/images/monsters/regiments/amber_grail_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：聖杯守の鎚装備。聖杯守の鎚（鉄）を装備して出現。力＋7。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：HPが半分以下の魔物のうち、残りHPの割合が最も低い1体に聖杯の蜜を飲ませます。毒と出血を消してHPを回復します。傷病者がいない間は鎚で戦います。

基礎能力：HP 150 / MP 8 / STR 31 / VIT 16 / AGI 15 / INT 38。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 琥珀杯の聖蜜 (amber_communion)、MP2。優先度40、自分の得物を装備中、かつ生存する魔物にHPが半分以下の個体がいる、対象はHPが半分以下の魔物のうち、残りHPの割合が最も低い1体。次の順に、かかっている状態を1つ解除（毒）。続いて次の順に、かかっている状態を1つ解除（出血）。続いてHPを回復（基礎回復量65、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安26）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下28〜29階。

<a id="monster-mourning_knight_bee"></a>

### 蜂后の喪章騎士 (mourning_knight_bee)

<img src="../../assets/images/monsters/regiments/mourning_knight_bee.webp" width="160" alt="蜂后の喪章騎士">

画像ID：monster_mourning_knight_bee。実ファイル：[assets/images/monsters/regiments/mourning_knight_bee.webp](../../assets/images/monsters/regiments/mourning_knight_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：喪章の大剣装備。喪章の大剣（鉄）を装備して出現。力＋12。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：奇数巡に防御して仲間を見守ります。仲間が1体でも倒れると、偶数巡に残りHPが最も低い隊員へ弔剣を振るい、次の行動を1回封じます。

基礎能力：HP 321 / MP 4 / STR 44 / VIT 53 / AGI 10 / INT 32。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 喪章の弔剣 (mourning_vow)、MP0。優先度40、自分の得物を装備中、かつ倒れた魔物がいる、かつ偶数ラウンド、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安64）。続いて命中時100%でスタンさせ、行動機会を1回失わせる。
2. 塹壕固め (reg_bivouac)、MP0。優先度30、自分の得物を装備中、かつ奇数ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。続いて不動の構えを付与（防御 ×1.3 / 持続 2ターン）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安39）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下34〜35階。

<a id="monster-gatewarden_bee"></a>

### 城門の大盾卿 (gatewarden_bee)

<img src="../../assets/images/monsters/regiments/gatewarden_bee.webp" width="160" alt="城門の大盾卿">

画像ID：monster_gatewarden_bee。実ファイル：[assets/images/monsters/regiments/gatewarden_bee.webp](../../assets/images/monsters/regiments/gatewarden_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：四連の城門盾装備。四連の城門盾（鉄）を装備して出現。耐久＋12。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：四枚の盾を組んで仲間への単体物理攻撃を肩代わりします。連撃は命中するたびに盾を1枚ずつ開きます。4枚とも開くと、残りの攻撃は元の標的に届きます。

基礎能力：HP 159 / MP 4 / STR 24 / VIT 28 / AGI 7 / INT 16。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 四枚城門 (gate_wall)、MP0。優先度30、城門盾をまだ組んでいない、対象は自身。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下16〜17階。

<a id="monster-battering_ram_bee"></a>

### 破城槌の突貫騎士 (battering_ram_bee)

<img src="../../assets/images/monsters/regiments/battering_ram_bee.webp" width="160" alt="破城槌の突貫騎士">

画像ID：monster_battering_ram_bee。実ファイル：[assets/images/monsters/regiments/battering_ram_bee.webp](../../assets/images/monsters/regiments/battering_ram_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：抱え式の破城槌装備。抱え式の破城槌（鉄）を装備して出現。力＋10。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：狙った隊員を予告し、次の手番にその隊員へ突撃します。標的が防御で受け止めると槌が食い込み、騎士は次の手番を引き抜きに費やします。

基礎能力：HP 204 / MP 4 / STR 30 / VIT 35 / AGI 8 / INT 21。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 破城の照準 (ram_brace)、MP0。優先度30、照準を合わせる前、対象は探索隊の生存者からランダムに1人。
2. 破城突貫 (ram_charge)、MP0。優先度30、隊員に照準を合わせた次の手番、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安41）。
3. 破城槌の引き抜き (ram_recover)、MP0。優先度30、突撃を防御で受け止められた後、対象は自身。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安25）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下21〜22階。

<a id="monster-vesper_knight_bee"></a>

### 晩鐘の重騎士 (vesper_knight_bee)

<img src="../../assets/images/monsters/regiments/vesper_knight_bee.webp" width="160" alt="晩鐘の重騎士">

画像ID：monster_vesper_knight_bee。実ファイル：[assets/images/monsters/regiments/vesper_knight_bee.webp](../../assets/images/monsters/regiments/vesper_knight_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：晩鐘の腕甲装備。晩鐘の腕甲（鉄）を装備して出現。耐久＋8。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：手番に鐘を1回鳴らします。直接攻撃でHPが減るたびにも1回鳴ります。3打目で自身を除く敵味方全員が次の行動を1回失います。弓や魔法なら鐘を鳴らさずに攻撃できます。

基礎能力：HP 249 / MP 4 / STR 35 / VIT 42 / AGI 9 / INT 25。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 晩鐘 (vesper_ring)、MP0。優先度30、晩鐘の腕甲を装備中、対象は自身。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安30）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下26〜27階。

<a id="monster-windlass_bee"></a>

### 巻き錨の鎖騎士 (windlass_bee)

<img src="../../assets/images/monsters/regiments/windlass_bee.webp" width="160" alt="巻き錨の鎖騎士">

画像ID：monster_windlass_bee。実ファイル：[assets/images/monsters/regiments/windlass_bee.webp](../../assets/images/monsters/regiments/windlass_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：巻き錨の鎖籠手装備。巻き錨の鎖籠手（鉄）を装備して出現。力＋8。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：隊員1人に錨鎖を掛け、次の手番に巻き取って殴ります。掛けられた隊員が先に騎士へ近接の通常攻撃を選ぶと、鎖をたどって射程を無視し、巻き取りを阻止できます。

基礎能力：HP 303 / MP 4 / STR 42 / VIT 50 / AGI 10 / INT 30。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 巻き錨 (anchor_cast)、MP0。優先度30、錨鎖を掛けた隊員がいない、対象は探索隊の生存者からランダムに1人。
2. 巻き取り殴打 (anchor_reel)、MP0。優先度30、錨鎖を掛けた隊員がいる、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安61）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安37）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下32〜33階。

<a id="monster-bellows_knight_bee"></a>

### 踏鞴の炉騎士 (bellows_knight_bee)

<img src="../../assets/images/monsters/regiments/bellows_knight_bee.webp" width="160" alt="踏鞴の炉騎士">

画像ID：monster_bellows_knight_bee。実ファイル：[assets/images/monsters/regiments/bellows_knight_bee.webp](../../assets/images/monsters/regiments/bellows_knight_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：双炉の耐火籠手装備。双炉の耐火籠手（耐火鋼）を装備して出現。力＋9。炎と水に耐える。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：脚のふいごを踏むか火属性でHPが減ると炉熱が1段上がります。2段で迎えた手番に、火属性の拳を同じ隊員へ2発放ちます。水属性でHPを減らすと炉熱をすべて消せます。

基礎能力：HP 357 / MP 4 / STR 49 / VIT 58 / AGI 11 / INT 35。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 踏鞴踏み (furnace_stoke)、MP0。優先度30、炉熱が2段未満、対象は自身。
2. 双炉拳 (furnace_fists)、MP0。優先度30、炉熱が2段、対象は探索隊の生存者からランダムに1人。物理60%＋炎40%ダメージ（目安46）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安44）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下38〜39階。

<a id="monster-rainmantle_archer_ant"></a>

### 雨蓑の陣弓侍 (rainmantle_archer_ant)

<img src="../../assets/images/monsters/regiments/rainmantle_archer_ant.webp" width="160" alt="雨蓑の陣弓侍">

画像ID：monster_rainmantle_archer_ant。実ファイル：[assets/images/monsters/regiments/rainmantle_archer_ant.webp](../../assets/images/monsters/regiments/rainmantle_archer_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：雨蓑の和弓装備。雨蓑の和弓（木）を装備して出現。素早さ＋4。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：雨呼び矢で隊員を濡らし、濡れた隊員がいる間は霜羽の二矢で氷弱点を突きます。弓を焼くと両方の矢を封じられます。 3巡目以降の雨矢で戦場の灯火を消す。

基礎能力：HP 85 / MP 3 / STR 18 / VIT 9 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 霜羽の二矢 (ant_cold_fletch)、MP0。優先度35、自分の得物を装備中、対象は濡れている隊員1人（いなければ別の行動）。投射攻撃。物理60%＋氷40%ダメージ（目安15）。
2. 雨呼び矢 (ant_rain_arrow)、MP0。優先度30、自分の得物を装備中、対象は探索隊の生存者からランダムに1人。投射攻撃。物理60%＋水40%ダメージ（目安15）。続いて命中時100%で濡れLv1を付与（Lv1では雷・氷被害1.2倍、雷・氷術使用時に最大HP2%反動。水のない場所で炎を使うと乾く。）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下9階、地下38〜39階。

<a id="monster-satchel_medic_ant"></a>

### 白鞄の衛生兵 (satchel_medic_ant)

<img src="../../assets/images/monsters/regiments/satchel_medic_ant.webp" width="160" alt="白鞄の衛生兵">

画像ID：monster_satchel_medic_ant。実ファイル：[assets/images/monsters/regiments/satchel_medic_ant.webp](../../assets/images/monsters/regiments/satchel_medic_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：白鞄の薬箱装備。白鞄の薬箱（木）を装備して出現。耐久＋4。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：毒または出血のある魔物を優先し、両方を全段解除してHPも戻します。次にHP半分以下の重傷者を選びます。初期MP8で包帯を2回使えます。

基礎能力：HP 70 / MP 8 / STR 16 / VIT 8 / AGI 10 / INT 18。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 白鞄の圧迫包帯 (ant_medic_dress)、MP4。優先度35、自分の得物を装備中、対象は敵側の生存者のうち、解除可能な状態異常を持つ1体（遭遇順）。次の順に、かかっている状態を1つ解除（出血）。続いて次の順に、かかっている状態を1つ解除（毒）。続いてHPを回復（基礎回復量39、最大HPまで）。
2. 白鞄の圧迫包帯 (ant_medic_dress)、MP4。優先度30、自分の得物を装備中、対象はHPが半分以下の魔物のうち、残りHPの割合が最も低い1体。次の順に、かかっている状態を1つ解除（出血）。続いて次の順に、かかっている状態を1つ解除（毒）。続いてHPを回復（基礎回復量39、最大HPまで）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12〜13階。

<a id="monster-nagamaki_ant"></a>

### 赤備えの長巻武者 (nagamaki_ant)

<img src="../../assets/images/monsters/regiments/nagamaki_ant.webp" width="160" alt="赤備えの長巻武者">

画像ID：monster_nagamaki_ant。実ファイル：[assets/images/monsters/regiments/nagamaki_ant.webp](../../assets/images/monsters/regiments/nagamaki_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：赤備えの長巻装備。赤備えの長巻（鉄）を装備して出現。力＋7。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：長巻を下段に構えて防御し、次の手番に大袖薙ぎを放ちます。薙がれた隊員は出血します。フロントラインでは同じ列の隊員がまとめて狙われます。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 大袖薙ぎ (ant_blade_sweep)、MP0。優先度35、自分の得物を装備中、かつ自身に「再起の呼吸（次の行動）」がある間、対象は探索隊の生存者全員。物理ダメージ（目安15）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 長巻の下段構え (ant_blade_set)、MP0。優先度30、自分の得物を装備中、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。続いて再起の呼吸（次の行動）を付与（次の行動の物理威力 ×1.2 / 次の本人の行動機会に消費）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜16階、地下18〜19階、地下38〜39階。

<a id="monster-jitte_officer_ant"></a>

### 鎖帷子の十手同心 (jitte_officer_ant)

<img src="../../assets/images/monsters/regiments/jitte_officer_ant.webp" width="160" alt="鎖帷子の十手同心">

画像ID：monster_jitte_officer_ant。実ファイル：[assets/images/monsters/regiments/jitte_officer_ant.webp](../../assets/images/monsters/regiments/jitte_officer_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：捕方の鉄十手装備。捕方の鉄十手（鉄）を装備して出現。素早さ＋6。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：防御中の隊員には十手で防御を崩し、次の一手を封じます。防御する者がいなければ奇数巡に早縄で隊員を足止めします。

基礎能力：HP 157 / MP 3 / STR 30 / VIT 15 / AGI 11 / INT 16。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 十手絡み (ant_jitte_bind)、MP0。優先度35、自分の得物を装備中、対象は防御中の隊員1人（いなければ別の行動）。命中時100%でスタンさせ、行動機会を1回失わせる。続いて足払いを付与（速さ ×0.65 / 持続 2ターン）。
2. 早縄 (ant_rope_catch)、MP0。優先度30、自分の得物を装備中、かつ奇数ラウンド、対象は探索隊の生存者からランダムに1人。根留めを付与（本人の移動を封じる。隊列交代には参加 / Classic命中率−10ポイント / 持続 1ターン）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安25）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下18〜19階。

<a id="monster-bayonet_rifle_ant"></a>

### 灰青外套の銃剣歩兵 (bayonet_rifle_ant)

<img src="../../assets/images/monsters/regiments/bayonet_rifle_ant.webp" width="160" alt="灰青外套の銃剣歩兵">

画像ID：monster_bayonet_rifle_ant。実ファイル：[assets/images/monsters/regiments/bayonet_rifle_ant.webp](../../assets/images/monsters/regiments/bayonet_rifle_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：灰青隊の歩兵銃装備。灰青隊の歩兵銃（鉄）を装備して出現。力＋6。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：装填姿勢で一手使い、次の手番に残りHPが最も少ない隊員を狙撃します。後衛も射程内です。装填中に銃を落とせば狙撃を止められます。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 狙撃 (ant_rifle_shot)、MP0。優先度35、自分の得物を装備中、かつ自身に「再起の呼吸（次の行動）」がある間、対象は探索隊で現在HPの実数が最も低い1人。投射攻撃。物理ダメージ（目安46）。
2. 装填姿勢 (ant_rifle_load)、MP0。優先度30、自分の得物を装備中、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。続いて再起の呼吸（次の行動）を付与（次の行動の物理威力 ×1.2 / 次の本人の行動機会に消費）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜21階、地下23〜24階、地下26〜27階、地下34〜35階。

<a id="monster-wire_signaller_ant"></a>

### 巻線の通信工兵 (wire_signaller_ant)

<img src="../../assets/images/monsters/regiments/wire_signaller_ant.webp" width="160" alt="巻線の通信工兵">

画像ID：monster_wire_signaller_ant。実ファイル：[assets/images/monsters/regiments/wire_signaller_ant.webp](../../assets/images/monsters/regiments/wire_signaller_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：野戦電話と巻線機装備。野戦電話と巻線機（鉄）を装備して出現。耐久＋7。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：生存中の魔物のHPが半分以下になると、電話で白鞄の衛生兵を一戦に1回呼びます。電話を落とすと呼べません。通常は奇数巡に残りHPの少ない隊員へ赤旗で印を付けます。

基礎能力：HP 222 / MP 4 / STR 32 / VIT 37 / AGI 8 / INT 22。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 赤旗の集中指示 (ant_field_signal)、MP0。優先度35、自分の得物を装備中、かつ奇数ラウンド、対象は探索隊で現在HPの実数が最も低い1人。狙いの印を付与（防御 ×0.75 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安27）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下23〜24階。

<a id="monster-shutter_lamp_ant"></a>

### 遮光灯の照明兵 (shutter_lamp_ant)

<img src="../../assets/images/monsters/regiments/shutter_lamp_ant.webp" width="160" alt="遮光灯の照明兵">

画像ID：monster_shutter_lamp_ant。実ファイル：[assets/images/monsters/regiments/shutter_lamp_ant.webp](../../assets/images/monsters/regiments/shutter_lamp_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：真鍮の遮光灯装備。真鍮の遮光灯（鉄）を装備して出現。耐久＋5。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：くらやみを受けた魔物がいると自軍全員のくらやみを消して必中を付けます。それ以外は奇数巡に隊員へ正面照射し、くらやみを重ねます。

基礎能力：HP 140 / MP 8 / STR 29 / VIT 15 / AGI 15 / INT 36。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 遮光灯の合図 (ant_lamp_clear)、MP0。優先度35、自分の得物を装備中、かつ生存中の魔物にくらやみの個体がいる、対象は敵側の生存者全員。次の順に、かかっている状態を1つ解除（くらやみ）。続いて命中時100%で必中Lv1を付与（1ターン）。
2. 正面照射 (ant_lamp_glare)、MP0。優先度30、自分の得物を装備中、かつ奇数ラウンド、対象は探索隊の生存者からランダムに1人。命中時100%でくらやみLv1を付与（命中率×0.5、再付与で1段階上昇、最大Lv3）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安24）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下26〜27階。

<a id="monster-conch_captain_ant"></a>

### 白陣羽織の法螺大将 (conch_captain_ant)

<img src="../../assets/images/monsters/regiments/conch_captain_ant.webp" width="160" alt="白陣羽織の法螺大将">

画像ID：monster_conch_captain_ant。実ファイル：[assets/images/monsters/regiments/conch_captain_ant.webp](../../assets/images/monsters/regiments/conch_captain_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：白陣の法螺貝装備。白陣の法螺貝（骨）を装備して出現。耐久＋8。打撃で砕ける。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：眠りか麻痺を受けた魔物がいると、自分の手番に法螺貝で自軍全員の眠りと麻痺を解きます。平時は同族がいれば3巡ごとに全軍の力を上げます。

基礎能力：HP 276 / MP 4 / STR 39 / VIT 46 / AGI 10 / INT 27。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 山越えの起こし貝 (ant_conch_wake)、MP0。優先度35、自分の得物を装備中、かつ生存中の魔物に睡眠または麻痺の個体がいる、対象は敵側の生存者全員。次の順に、かかっている状態を1つ解除（ねむり）。続いて次の順に、かかっている状態を1つ解除（まひ）。
2. 進めの二吹き (ant_conch_march)、MP0。優先度30、自分の得物を装備中、かつほかに同じ種族の魔物が生きている、かつ第3ラウンドから3ラウンドごと、対象は敵側の生存者全員。攻勢指揮を付与（力 ×1.2 / 持続 2ターン）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安34）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下29階。

<a id="monster-horo_courier_ant"></a>

### 黒母衣の早駆け武者 (horo_courier_ant)

<img src="../../assets/images/monsters/regiments/horo_courier_ant.webp" width="160" alt="黒母衣の早駆け武者">

画像ID：monster_horo_courier_ant。実ファイル：[assets/images/monsters/regiments/horo_courier_ant.webp](../../assets/images/monsters/regiments/horo_courier_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：黒母衣の伝令刀装備。黒母衣の伝令刀（鉄）を装備して出現。素早さ＋11。炎で赤熱して落下。水で補正が半減し、再び水を受けると壊れる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：仲間が倒れると遺令を届け、魔物全員の次の物理攻撃を1.3倍にします。MP8のうち6を使うので通常は一戦に1回です。

基礎能力：HP 180 / MP 8 / STR 37 / VIT 19 / AGI 17 / INT 46。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 遺令の早駆け (ant_last_orders)、MP6。優先度35、自分の得物を装備中、かつ倒れた魔物がいる、対象は敵側の生存者全員。再起の呼吸（次の行動）を付与（次の行動の物理威力 ×1.3 / 次の本人の行動機会に消費）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安32）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下34〜35階。

<a id="monster-trestle_pioneer_ant"></a>

### 折尺の架橋工兵 (trestle_pioneer_ant)

<img src="../../assets/images/monsters/regiments/trestle_pioneer_ant.webp" width="160" alt="折尺の架橋工兵">

画像ID：monster_trestle_pioneer_ant。実ファイル：[assets/images/monsters/regiments/trestle_pioneer_ant.webp](../../assets/images/monsters/regiments/trestle_pioneer_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：渡板と木槌装備。渡板と木槌（木）を装備して出現。力＋8。炎で燃え尽きる。スタンブレイクでも落とせる。装備を失うと専用技を使えない。

設計上の役割：隊員が罠を仕掛けると1基ずつ取り外し、自分への次の物理攻撃を軽減します。初巡に罠がなく同族がいれば、渡板を架けて魔物全員の素早さを上げます。

基礎能力：HP 357 / MP 4 / STR 49 / VIT 58 / AGI 11 / INT 35。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 渡板で罠外し (ant_bridge_clear)、MP0。優先度35、自分の得物を装備中、かつ隊員が設置した罠が残っている、対象は自身。探索隊の罠を1基解除し、自分への次の物理ダメージを20％軽減します。ダミーがあれば先に1基消費します。。続いて受け流し（物理1回）を付与（次の物理被害1回 ×0.8 / 持続 2ターン）。
2. 渡板の一斉前進 (ant_bridge_cross)、MP0。優先度30、自分の得物を装備中、かつほかに同じ種族の魔物が生きている、かつ第1ラウンド、対象は敵側の生存者全員。軽身を付与（速さ ×1.5 / 持続 2ターン）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安44）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下38〜39階。

## 固有環境の敵

<a id="monster-kuragari"></a>

### くらがり (kuragari)

<img src="../../assets/images/monsters/kuragari.webp" width="160" alt="くらがり">

画像ID：monster_kuragari。実ファイル：[assets/images/monsters/kuragari.webp](../../assets/images/monsters/kuragari.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

通常点灯の守りが届かないときは7成功歩ごとに基本22％で歩行抽選し、現状の候補はくらがり100％です。普通の火で通常魔物まで消えることはなく、通常遭遇の完全抑止は深火の効果です。q001の老人同行中は北・南の帰路配置で同じイベント戦闘を起こし、途中の通常抽選でくらがりに遭遇した場合も、その実セルで同じ戦闘と新人救援へ進みます。火切れだけでは即戦闘にせず、救援後は繰り返しません。撃退・救助による強制終了と撃破を区別します。[火と遭遇仕様](../dungeons/KAGARIBI_DUNGEON.md)。

基礎能力：HP 1800 / MP 0 / STR 130 / VIT 70 / AGI 15 / INT 90。報酬：0G / 0EXP。
宝箱：なし（確率0）。
属性倍率：物理 0.5 / 炎 1 / 光 1.5 / 闇 0。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安125）。

遭遇と参照先：

kuragari_hunt：くらがり×1。逃走可。
仕掛けからの参照：篝火の迷宮 / fires.threat.encounterPool.0.encounter。
戦闘開始命令：1スクリプト。q001.v11.outage。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-valley_hexer"></a>

### 境渡りの呪詠み (valley_hexer)

<img src="../../assets/images/monsters/valley_hexer.webp" width="160" alt="境渡りの呪詠み">

画像ID：monster_valley_hexer。実ファイル：[assets/images/monsters/valley_hexer.webp](../../assets/images/monsters/valley_hexer.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 112 / MP 8 / STR 28 / VIT 13 / AGI 15 / INT 26。報酬：20G / 30EXP。
宝箱：解毒薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 途切れぬ呪詠 (valley_curse)、MP2。優先度20、条件なし、対象は探索隊の生存者からランダムに1人。命中時100%で帰らぬ呪いLv1を付与（巡の終わりにHP−4、巡の終わりにMP−4、移動1歩でHP−2、移動1歩でMP−2）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下45〜69階。

valley_roamers：境渡りの呪詠み×1。逃走可。
通常遭遇候補：祈りの届かない谷 (prayerless_valley_f1)、重み50。
仕掛けからの参照：祈りの届かない谷 / boundary.threat.encounter。

<a id="monster-water_darter"></a>

### 水路の小魚 (water_darter)

<img src="../../assets/images/monsters/water_darter.webp" width="160" alt="水路の小魚">

画像ID：monster_water_darter。実ファイル：[assets/images/monsters/water_darter.webp](../../assets/images/monsters/water_darter.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

旧地下水道の水位に応じて使う魚です。現在の2D区画給排水はこの水位別遭遇を使用しません。敵と遭遇定義は配布DBに残っていますが、退避した旧水道の通常出現と現行の水路を混同しません。

基礎能力：HP 22 / MP 0 / STR 7 / VIT 3 / AGI 10 / INT 4。報酬：5G / 6EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度1、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安2）。

遭遇と参照先：

water_small：水路の小魚×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-water_predator"></a>

### 水路の牙魚 (water_predator)

<img src="../../assets/images/monsters/water_predator.webp" width="160" alt="水路の牙魚">

画像ID：monster_water_predator。実ファイル：[assets/images/monsters/water_predator.webp](../../assets/images/monsters/water_predator.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

旧地下水道の水位に応じて使う魚です。現在の2D区画給排水はこの水位別遭遇を使用しません。敵と遭遇定義は配布DBに残っていますが、退避した旧水道の通常出現と現行の水路を混同しません。

基礎能力：HP 55 / MP 0 / STR 13 / VIT 6 / AGI 9 / INT 8。報酬：12G / 15EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度1、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

water_predator：水路の牙魚×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-water_giant"></a>

### 大水喰い (water_giant)

<img src="../../assets/images/monsters/water_giant.webp" width="160" alt="大水喰い">

画像ID：monster_water_giant。実ファイル：[assets/images/monsters/water_giant.webp](../../assets/images/monsters/water_giant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

旧地下水道の水位に応じて使う魚です。現在の2D区画給排水はこの水位別遭遇を使用しません。敵と遭遇定義は配布DBに残っていますが、退避した旧水道の通常出現と現行の水路を混同しません。

基礎能力：HP 145 / MP 0 / STR 26 / VIT 12 / AGI 7 / INT 16。報酬：24G / 35EXP。
宝箱：野営糧食 1個 / 25％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度1、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

water_giant：大水喰い×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-salt_eater"></a>

### ソルトイーター (salt_eater)

<img src="../../assets/images/monsters/salt_eater.webp" width="160" alt="ソルトイーター">

画像ID：monster_salt_eater。実ファイル：[assets/images/monsters/salt_eater.webp](../../assets/images/monsters/salt_eater.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

塩の蓄積した装備個体があると、廃坑の腐食部品が遭遇候補を切り替えます。敵ラウンド開始時、この敵が生存していれば閾値以上で塩が最も多い装備個体を1個消失させます。これは下記AIの攻撃とは別の `corrosion.battleRound` 処理です。[塩の仕様](../dungeons/WATERWAYS_SALT_MINE.md)。

基礎能力：HP 35 / MP 0 / STR 7 / VIT 3 / AGI 8 / INT 4。報酬：9G / 10EXP。
宝箱：解毒薬 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度1、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安2）。

遭遇と参照先：

salt_eater_feeding：ソルトイーター×1。逃走可。
仕掛けからの参照：塩哭きの廃坑 / salt.eater.encounter。

## 個別デザインの通常魔物

<a id="monster-waterwheel_beaver"></a>

### 水車ビーバー (waterwheel_beaver)

<img src="../../assets/images/monsters/waterwheel_beaver.webp" width="160" alt="水車ビーバー">

画像ID：monster_waterwheel_beaver。実ファイル：[assets/images/monsters/waterwheel_beaver.webp](../../assets/images/monsters/waterwheel_beaver.webp)。
画像共有：他の敵定義との共有なし。

発想：ビーバー＋水車。参照：M006。地域分類：灯守の地下水道。

外見：丸い尾が木と鉄の水車。濡れた茶の毛と幅広い前歯。

習性：流木の堰。流木を1手に1本積む。2本積んだ次の手番に放水し、探索隊を濡らして水の尾で攻撃する。通常攻撃で堰を崩せる。2本積んでから崩すとビーバーとその後方の魔物が濡れる。

設計上の役割：流木を積んで堰を築き、水を放ちます。

基礎能力：HP 32 / MP 6 / STR 9 / VIT 7 / AGI 5 / INT 4。報酬：7G / 13EXP。
宝箱：補修用の縄 1個 / 12.5％。
属性倍率：水 0.6 / 雷 1.4。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 水車の尾 (water_tail)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理60%＋水40%ダメージ（目安9）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜24階。

wild_waterwheel_beaver：水車ビーバー×1。逃走可。
通常遭遇候補：灯守の地下水道・1F 入口操作室 (region_1_f1)、重み40 / 灯守の地下水道・6F 操作室 (region_1_f2)、重み40 / 灯守の地下水道・2F 第一水路 (region_1_canal_a)、重み40 / 灯守の地下水道・3F 荷揚げ場 (region_1_landing)、重み40 / 灯守の地下水道・4F 排水支路 (region_1_canal_b)、重み40 / 灯守の地下水道・5F 鐘と浮子の点検室 (region_1_inspection)、重み40 / 灯守の地下水道・10F 奥の水門詰所 (region_1_gatehouse)、重み40。

wild_pair_1：水車ビーバー×1・水門ワニ×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-sluice_crocodile"></a>

### 水門ワニ (sluice_crocodile)

<img src="../../assets/images/monsters/sluice_crocodile.webp" width="160" alt="水門ワニ">

画像ID：monster_sluice_crocodile。実ファイル：[assets/images/monsters/sluice_crocodile.webp](../../assets/images/monsters/sluice_crocodile.webp)。
画像共有：他の敵定義との共有なし。

発想：ワニ＋水門。参照：M024。地域分類：灯守の地下水道。

外見：背の板が縦に立つ水門。苔色の鱗と鉄の蝶番。

習性：なし。

設計上の役割：初手に背の門を閉じて防御する

基礎能力：HP 40 / MP 6 / STR 11 / VIT 9 / AGI 3 / INT 4。報酬：7G / 13EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：物理 0.8 / 炎 1.2。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度30、第1ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 水門落とし (gate_slam)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

wild_sluice_crocodile：水門ワニ×1。逃走可。
通常遭遇候補：灯守の地下水道・1F 入口操作室 (region_1_f1)、重み40 / 灯守の地下水道・2F 第一水路 (region_1_canal_a)、重み40 / 灯守の地下水道・3F 荷揚げ場 (region_1_landing)、重み40 / 灯守の地下水道・4F 排水支路 (region_1_canal_b)、重み40 / 灯守の地下水道・5F 鐘と浮子の点検室 (region_1_inspection)、重み40 / 灯守の地下水道・7F 給金箱の水路 (region_1_canal_c)、重み30 / 灯守の地下水道・10F 奥の水門詰所 (region_1_gatehouse)、重み40。

wild_pair_1：水車ビーバー×1・水門ワニ×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

waterway_croc_eel：水門ワニ×1・通電ウナギの幼体×1。逃走可。
通常遭遇候補：灯守の地下水道・7F 給金箱の水路 (region_1_canal_c)、重み70 / 灯守の地下水道・8F 棺の待避場 (region_1_lower_landing)、重み35。

<a id="monster-drill_mole"></a>

### ドリルモグラ (drill_mole)

<img src="../../assets/images/monsters/drill_mole.webp" width="160" alt="ドリルモグラ">

画像ID：monster_drill_mole。実ファイル：[assets/images/monsters/drill_mole.webp](../../assets/images/monsters/drill_mole.webp)。
画像共有：他の敵定義との共有なし。

発想：モグラ＋回転掘削器。参照：M002。地域分類：塩哭きの廃坑。

外見：鼻先の大きな螺旋ドリルと短い掘削爪。土色の毛。

習性：なし。

設計上の役割：防御の一部を無視する鼻先の突進

基礎能力：HP 43 / MP 8 / STR 13 / VIT 6 / AGI 9 / INT 4。報酬：9G / 16EXP。
宝箱：発破薬 1個 / 6.25％。
属性倍率：物理 1 / 氷 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 螺旋突進 (drill_thrust)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

wild_drill_mole：ドリルモグラ×1。逃走可。
通常遭遇候補：塩哭きの廃坑・地下1層 (region_2_f1)、重み40 / 塩哭きの廃坑・地下2層 (region_2_f2)、重み35 / 塩哭きの廃坑・3F 砕石場 (region_2_f3)、重み30 / 塩哭きの廃坑・4F 選鉱詰所 (region_2_f4)、重み40 / 塩哭きの廃坑・5F 塩の吹溜まり (region_2_f5)、重み40 / 塩哭きの廃坑・6F 旧運搬線 (region_2_f6)、重み70 / 塩哭きの廃坑・10F 大選鉱室 (region_2_f10)、重み40。

wild_pair_2：ドリルモグラ×1・陶器アルマジロ×1。逃走可。
通常遭遇候補：塩哭きの廃坑・地下2層 (region_2_f2)、重み10 / 塩哭きの廃坑・3F 砕石場 (region_2_f3)、重み20 / 塩哭きの廃坑・4F 選鉱詰所 (region_2_f4)、重み20 / 塩哭きの廃坑・5F 塩の吹溜まり (region_2_f5)、重み20 / 塩哭きの廃坑・7F 巻上詰所 (region_2_f7)、重み40 / 塩哭きの廃坑・10F 大選鉱室 (region_2_f10)、重み20。

mine_iron_foragers：鉄虫×1・ドリルモグラ×1。逃走可。
通常遭遇候補：塩哭きの廃坑・3F 砕石場 (region_2_f3)、重み10。

<a id="monster-ceramic_armadillo"></a>

### 陶器アルマジロ (ceramic_armadillo)

<img src="../../assets/images/monsters/ceramic_armadillo.webp" width="160" alt="陶器アルマジロ">

画像ID：monster_ceramic_armadillo。実ファイル：[assets/images/monsters/ceramic_armadillo.webp](../../assets/images/monsters/ceramic_armadillo.webp)。
画像共有：他の敵定義との共有なし。

発想：アルマジロ＋陶器。参照：M008。地域分類：塩哭きの廃坑。

外見：白い釉薬の鎧に藍の窯印、欠けた縁から柔らかな腹。

習性：なし。

設計上の役割：殻で物理に耐え、傷つくと丸まる

基礎能力：HP 50 / MP 0 / STR 10 / VIT 14 / AGI 4 / INT 3。報酬：9G / 16EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：物理 0.6 / 炎 1.4。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度30、偶数ラウンド、かつ自身のHPが50％未満、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 殻の体当たり (shell_roll)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安5）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安5）。

遭遇と参照先：

wild_ceramic_armadillo：陶器アルマジロ×1。逃走可。
通常遭遇候補：塩哭きの廃坑・地下1層 (region_2_f1)、重み40 / 塩哭きの廃坑・地下2層 (region_2_f2)、重み35 / 塩哭きの廃坑・3F 砕石場 (region_2_f3)、重み40 / 塩哭きの廃坑・4F 選鉱詰所 (region_2_f4)、重み40 / 塩哭きの廃坑・5F 塩の吹溜まり (region_2_f5)、重み40 / 塩哭きの廃坑・10F 大選鉱室 (region_2_f10)、重み40。

wild_pair_2：ドリルモグラ×1・陶器アルマジロ×1。逃走可。
通常遭遇候補：塩哭きの廃坑・地下2層 (region_2_f2)、重み10 / 塩哭きの廃坑・3F 砕石場 (region_2_f3)、重み20 / 塩哭きの廃坑・4F 選鉱詰所 (region_2_f4)、重み20 / 塩哭きの廃坑・5F 塩の吹溜まり (region_2_f5)、重み20 / 塩哭きの廃坑・7F 巻上詰所 (region_2_f7)、重み40 / 塩哭きの廃坑・10F 大選鉱室 (region_2_f10)、重み20。

<a id="monster-candle_bee"></a>

### 蜜蝋ランプバチ (candle_bee)

<img src="../../assets/images/monsters/candle_bee.webp" width="160" alt="蜜蝋ランプバチ">

画像ID：monster_candle_bee。実ファイル：[assets/images/monsters/candle_bee.webp](../../assets/images/monsters/candle_bee.webp)。
画像共有：他の敵定義との共有なし。

発想：ハチ＋蝋燭。参照：M042。地域分類：根喰みの地下庭園。

外見：蜜蝋の腹と小さな琥珀の火。薄い羽と黒い脚。

習性：なし。

設計上の役割：灯った蜜蝋を飛ばす高速の炎術役

基礎能力：HP 38 / MP 12 / STR 9 / VIT 5 / AGI 15 / INT 12。報酬：11G / 19EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：炎 0.65 / 氷 1.4。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 蜜蝋の火 (wax_flame)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。炎ダメージ（目安23）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

wild_candle_bee：蜜蝋ランプバチ×1。逃走可。
通常遭遇候補：根喰みの地下庭園・地下1層 (region_3_f1)、重み40 / 根喰みの地下庭園・地下2層 (region_3_f2)、重み35 / 根喰みの地下庭園・3F 灌漑溝 (region_3_f3)、重み35 / 根喰みの地下庭園・4F 苗床詰所 (region_3_f4)、重み35 / 根喰みの地下庭園・5F 絡み根の道 (region_3_f5)、重み35 / 根喰みの地下庭園・6F 蜜の回廊 (region_3_f6)、重み35 / 根喰みの地下庭園・7F 庭師の休憩所 (region_3_f7)、重み35 / 根喰みの地下庭園・8F 虫媒棚 (region_3_f8)、重み35 / 根喰みの地下庭園・9F 薬草温室 (region_3_f9)、重み35 / 根喰みの地下庭園・10F 根門前庭 (region_3_f10)、重み35。

wild_pair_3：蜜蝋ランプバチ×1・鋸刃カマキリ×1。逃走可。
通常遭遇候補：根喰みの地下庭園・地下2層 (region_3_f2)、重み10 / 根喰みの地下庭園・3F 灌漑溝 (region_3_f3)、重み30 / 根喰みの地下庭園・4F 苗床詰所 (region_3_f4)、重み30 / 根喰みの地下庭園・5F 絡み根の道 (region_3_f5)、重み30 / 根喰みの地下庭園・6F 蜜の回廊 (region_3_f6)、重み30 / 根喰みの地下庭園・7F 庭師の休憩所 (region_3_f7)、重み30 / 根喰みの地下庭園・8F 虫媒棚 (region_3_f8)、重み30 / 根喰みの地下庭園・9F 薬草温室 (region_3_f9)、重み30 / 根喰みの地下庭園・10F 根門前庭 (region_3_f10)、重み30。

<a id="monster-saw_mantis"></a>

### 鋸刃カマキリ (saw_mantis)

<img src="../../assets/images/monsters/saw_mantis.webp" width="160" alt="鋸刃カマキリ">

画像ID：monster_saw_mantis。実ファイル：[assets/images/monsters/saw_mantis.webp](../../assets/images/monsters/saw_mantis.webp)。
画像共有：他の敵定義との共有なし。

発想：カマキリ＋往復のこぎり。参照：M041。地域分類：根喰みの地下庭園。

外見：細かな鋸歯の長い鎌、葉に似た緑の胴。

習性：引き鋸・合わせ挽き。引き鋸で隊員1人に鎌を掛けて出血させる。次の自分の手番、または別の鋸刃カマキリの手番に、引き抜いて同じ相手に強打と出血。仲間の打撃で鎌が外れる。

設計上の役割：薄い守りと強打を持つ攻撃役

基礎能力：HP 49 / MP 9 / STR 16 / VIT 6 / AGI 12 / INT 5。報酬：11G / 19EXP。
宝箱：硬い茨 1個 / 12.5％。
属性倍率：物理 1 / 炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 引き鋸 (saw_cut)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下6〜10階、地下25〜44階。

wild_saw_mantis：鋸刃カマキリ×1。逃走可。
通常遭遇候補：根喰みの地下庭園・地下1層 (region_3_f1)、重み40 / 根喰みの地下庭園・地下2層 (region_3_f2)、重み35 / 根喰みの地下庭園・3F 灌漑溝 (region_3_f3)、重み35 / 根喰みの地下庭園・4F 苗床詰所 (region_3_f4)、重み35 / 根喰みの地下庭園・5F 絡み根の道 (region_3_f5)、重み35 / 根喰みの地下庭園・6F 蜜の回廊 (region_3_f6)、重み35 / 根喰みの地下庭園・7F 庭師の休憩所 (region_3_f7)、重み35 / 根喰みの地下庭園・8F 虫媒棚 (region_3_f8)、重み35 / 根喰みの地下庭園・9F 薬草温室 (region_3_f9)、重み35 / 根喰みの地下庭園・10F 根門前庭 (region_3_f10)、重み35。

wild_pair_3：蜜蝋ランプバチ×1・鋸刃カマキリ×1。逃走可。
通常遭遇候補：根喰みの地下庭園・地下2層 (region_3_f2)、重み10 / 根喰みの地下庭園・3F 灌漑溝 (region_3_f3)、重み30 / 根喰みの地下庭園・4F 苗床詰所 (region_3_f4)、重み30 / 根喰みの地下庭園・5F 絡み根の道 (region_3_f5)、重み30 / 根喰みの地下庭園・6F 蜜の回廊 (region_3_f6)、重み30 / 根喰みの地下庭園・7F 庭師の休憩所 (region_3_f7)、重み30 / 根喰みの地下庭園・8F 虫媒棚 (region_3_f8)、重み30 / 根喰みの地下庭園・9F 薬草温室 (region_3_f9)、重み30 / 根喰みの地下庭園・10F 根門前庭 (region_3_f10)、重み30。

garden_saw_pair：鋸刃カマキリ×2。逃走可。
通常遭遇候補：根喰みの地下庭園・4F 苗床詰所（フロントライン） (region_3_f4)、重み20 / 根喰みの地下庭園・5F 絡み根の道（フロントライン） (region_3_f5)、重み20。

<a id="monster-kaleidoscope_owl"></a>

### 万華鏡フクロウ (kaleidoscope_owl)

<img src="../../assets/images/monsters/kaleidoscope_owl.webp" width="160" alt="万華鏡フクロウ">

画像ID：monster_kaleidoscope_owl。実ファイル：[assets/images/monsters/kaleidoscope_owl.webp](../../assets/images/monsters/kaleidoscope_owl.webp)。
画像共有：他の敵定義との共有なし。

発想：フクロウ＋万華鏡。参照：M014。地域分類：鏡沈みの礼拝堂。

外見：紫灰の翼と幾何学的に光る二つの瞳。

習性：なし。

設計上の役割：光の術と翼の防御を交互に使う

基礎能力：HP 52 / MP 16 / STR 10 / VIT 7 / AGI 12 / INT 17。報酬：13G / 22EXP。
宝箱：青石の護符 1個 / 3.125％。
属性倍率：光 0.6 / 物理 1.15。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度30、偶数ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 虹彩光線 (iris_ray)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。光ダメージ（目安31）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安5）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜44階、地下70〜100階。

wild_kaleidoscope_owl：万華鏡フクロウ×1。逃走可。
通常遭遇候補：鏡沈みの礼拝堂・地下1層 (region_4_f1)、重み40 / 鏡沈みの礼拝堂・地下2層 (region_4_f2)、重み35。

wild_pair_4：万華鏡フクロウ×1・硝子クラゲ×1。逃走可。
通常遭遇候補：鏡沈みの礼拝堂・地下2層 (region_4_f2)、重み10。

<a id="monster-glass_jellyfish"></a>

### 硝子クラゲ (glass_jellyfish)

<img src="../../assets/images/monsters/glass_jellyfish.webp" width="160" alt="硝子クラゲ">

画像ID：monster_glass_jellyfish。実ファイル：[assets/images/monsters/glass_jellyfish.webp](../../assets/images/monsters/glass_jellyfish.webp)。
画像共有：他の敵定義との共有なし。

発想：クラゲ＋割れガラス。参照：M023。地域分類：鏡沈みの礼拝堂。

外見：亀裂の走る透明な傘と鋭い硝子の触手。

習性：なし。

設計上の役割：物理に強く炎に弱い硝子の刃

基礎能力：HP 58 / MP 9 / STR 13 / VIT 6 / AGI 6 / INT 14。報酬：13G / 22EXP。
宝箱：解毒薬 1個 / 12.5％。
属性倍率：物理 0.55 / 炎 1.5。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 硝子の刃 (glass_shards)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

wild_glass_jellyfish：硝子クラゲ×1。逃走可。
通常遭遇候補：鏡沈みの礼拝堂・地下1層 (region_4_f1)、重み40 / 鏡沈みの礼拝堂・地下2層 (region_4_f2)、重み35。

wild_pair_4：万華鏡フクロウ×1・硝子クラゲ×1。逃走可。
通常遭遇候補：鏡沈みの礼拝堂・地下2層 (region_4_f2)、重み10。

<a id="monster-type_porcupine"></a>

### 活字ヤマアラシ (type_porcupine)

<img src="../../assets/images/monsters/type_porcupine.webp" width="160" alt="活字ヤマアラシ">

画像ID：monster_type_porcupine。実ファイル：[assets/images/monsters/type_porcupine.webp](../../assets/images/monsters/type_porcupine.webp)。
画像共有：他の敵定義との共有なし。

発想：ヤマアラシ＋活字。参照：M011。地域分類：灰時計の書庫。

外見：針先に活字の角面、黒鉄の針と墨色の毛。

習性：活字の針。命中した針にその隊員が直前に使った技を刻む。同じ技を繰り返すと出血し、別の行動を取ると針が抜ける。書物のシミがいると針の墨を吸う。

設計上の役割：活字の針に隊員が使った技を刻みます。

基礎能力：HP 63 / MP 9 / STR 18 / VIT 12 / AGI 7 / INT 8。報酬：15G / 25EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：物理 0.8 / 炎 1.2。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 活字の針 (type_needles)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。投射攻撃。物理ダメージ（目安20）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。

遭遇と参照先：

wild_type_porcupine：活字ヤマアラシ×1。逃走可。
通常遭遇候補：灰時計の書庫・地下1層 (region_5_f1)、重み40 / 灰時計の書庫・地下2層 (region_5_f2)、重み35。

wild_pair_5：活字ヤマアラシ×1・書庫シミ×1。逃走可。
通常遭遇候補：灰時計の書庫・地下2層 (region_5_f2)、重み10。

<a id="monster-book_silverfish"></a>

### 書庫シミ (book_silverfish)

<img src="../../assets/images/monsters/book_silverfish.webp" width="160" alt="書庫シミ">

画像ID：monster_book_silverfish。実ファイル：[assets/images/monsters/book_silverfish.webp](../../assets/images/monsters/book_silverfish.webp)。
画像共有：他の敵定義との共有なし。

発想：紙を食べる虫＋書庫の索引。参照：M046。地域分類：灰時計の書庫。

外見：銀色の節と栞の背びれ、紙の薄片をかじる口。

習性：なし。

設計上の役割：墨の魔力を食べてMPを削る

基礎能力：HP 48 / MP 8 / STR 13 / VIT 6 / AGI 14 / INT 15。報酬：15G / 25EXP。
宝箱：静謐苔の胞子 1個 / 12.5％。
属性倍率：物理 1 / 炎 1.4。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 墨すすり (ink_sip)、MP2。優先度10、奇数ラウンド、対象は探索隊の生存者からランダムに1人。残りMPを最大4減らす。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

wild_book_silverfish：書庫シミ×1。逃走可。
通常遭遇候補：灰時計の書庫・地下1層 (region_5_f1)、重み40 / 灰時計の書庫・地下2層 (region_5_f2)、重み35。

wild_pair_5：活字ヤマアラシ×1・書庫シミ×1。逃走可。
通常遭遇候補：灰時計の書庫・地下2層 (region_5_f2)、重み10。

<a id="monster-vault_mouse"></a>

### 金庫ネズミ (vault_mouse)

<img src="../../assets/images/monsters/vault_mouse.webp" width="160" alt="金庫ネズミ">

画像ID：monster_vault_mouse。実ファイル：[assets/images/monsters/vault_mouse.webp](../../assets/images/monsters/vault_mouse.webp)。
画像共有：他の敵定義との共有なし。

発想：ネズミ＋金庫。参照：M013。地域分類：眠れる地下市場。

外見：両頬に真鍮の小さな金庫扉と鍵穴。

習性：金をくすねる・へそくり薬。噛みつきで所持金から最大10Gを奪い、次の手番に逃走を予告し、その次に逃げる。雷または撃破で全額回収。HP半分以下の魔物1体に1回だけ薬を使い、最大HPの30％を回復する。薬を使って次の手番までは物理耐性が消える。

設計上の役割：頬の金庫を閉じて耐える

基礎能力：HP 67 / MP 0 / STR 16 / VIT 17 / AGI 12 / INT 7。報酬：17G / 28EXP。
宝箱：鉄の剣 1個 / 3.125％。
属性倍率：物理 0.7 / 雷 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度30、第1ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 金庫の歯 (vault_bite)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。

遭遇と参照先：

wild_vault_mouse：金庫ネズミ×1。逃走可。
通常遭遇候補：眠れる地下市場・地下1層 (region_6_f1)、重み40 / 眠れる地下市場・地下2層 (region_6_f2)、重み35。

wild_pair_6：金庫ネズミ×1・裁縫ミノムシ×1。逃走可。
通常遭遇候補：眠れる地下市場・地下2層 (region_6_f2)、重み10。

<a id="monster-patchwork_bagworm"></a>

### 裁縫ミノムシ (patchwork_bagworm)

<img src="../../assets/images/monsters/patchwork_bagworm.webp" width="160" alt="裁縫ミノムシ">

画像ID：monster_patchwork_bagworm。実ファイル：[assets/images/monsters/patchwork_bagworm.webp](../../assets/images/monsters/patchwork_bagworm.webp)。
画像共有：他の敵定義との共有なし。

発想：ミノムシ＋裁縫。参照：M049。地域分類：眠れる地下市場。

外見：色の違う布を縫った袋、糸をつかむ短い脚。

習性：なし。

設計上の役割：傷つくと袋を縫い直して回復する

基礎能力：HP 83 / MP 12 / STR 14 / VIT 12 / AGI 5 / INT 15。報酬：17G / 28EXP。
宝箱：柔らかな植物繊維 1個 / 25％。
属性倍率：物理 0.85 / 炎 1.4。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 縫い直し (stitch_mend)、MP4。優先度30、自身のHPが55％未満、対象は自身。HPを回復（基礎回復量35、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

wild_patchwork_bagworm：裁縫ミノムシ×1。逃走可。
通常遭遇候補：眠れる地下市場・地下1層 (region_6_f1)、重み40 / 眠れる地下市場・地下2層 (region_6_f2)、重み35。

wild_pair_6：金庫ネズミ×1・裁縫ミノムシ×1。逃走可。
通常遭遇候補：眠れる地下市場・地下2層 (region_6_f2)、重み10。

<a id="monster-bone_whale"></a>

### 骨くじら (bone_whale)

<img src="../../assets/images/monsters/bone_whale.webp" width="160" alt="骨くじら">

画像ID：monster_bone_whale。実ファイル：[assets/images/monsters/bone_whale.webp](../../assets/images/monsters/bone_whale.webp)。
画像共有：他の敵定義との共有なし。

発想：クジラ＋骨格。参照：M001。地域分類：黒潮の沈没城。

外見：空洞の巨大な肋骨と尾びれ。青白く光る眼窩。

習性：なし。

設計上の役割：骨片を隊全体へ撒く大型の敵

基礎能力：HP 112 / MP 12 / STR 18 / VIT 10 / AGI 4 / INT 12。報酬：19G / 31EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：物理 0.85 / 光 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 肋骨の雨 (bone_rain)、MP4。優先度10、条件なし、対象は探索隊の生存者全員。投射攻撃。物理ダメージ（目安4）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。

遭遇と参照先：

wild_bone_whale：骨くじら×1。逃走可。
通常遭遇候補：黒潮の沈没城・地下1層 (region_7_f1)、重み40 / 黒潮の沈没城・地下2層 (region_7_f2)、重み35。

wild_pair_7：骨くじら×1・碇イカ×1。逃走可。
通常遭遇候補：黒潮の沈没城・地下2層 (region_7_f2)、重み10。

<a id="monster-anchor_squid"></a>

### 碇イカ (anchor_squid)

<img src="../../assets/images/monsters/anchor_squid.webp" width="160" alt="碇イカ">

画像ID：monster_anchor_squid。実ファイル：[assets/images/monsters/anchor_squid.webp](../../assets/images/monsters/anchor_squid.webp)。
画像共有：他の敵定義との共有なし。

発想：イカ＋錨。参照：M028。地域分類：黒潮の沈没城。

外見：二本の腕の先が錆びた錨、深紅の胴と垂れる触腕。

習性：なし。

設計上の役割：錨腕の強打と固定姿勢の防御

基礎能力：HP 98 / MP 9 / STR 22 / VIT 12 / AGI 5 / INT 8。報酬：19G / 31EXP。
宝箱：補修用の縄 1個 / 12.5％。
属性倍率：水 0.6 / 雷 1.4。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度30、偶数ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 碇打ち (anchor_strike)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安27）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。

遭遇と参照先：

wild_anchor_squid：碇イカ×1。逃走可。
通常遭遇候補：黒潮の沈没城・地下1層 (region_7_f1)、重み40 / 黒潮の沈没城・地下2層 (region_7_f2)、重み35。

wild_pair_7：骨くじら×1・碇イカ×1。逃走可。
通常遭遇候補：黒潮の沈没城・地下2層 (region_7_f2)、重み10。

<a id="monster-battery_hermit"></a>

### 蓄電ヤドカリ (battery_hermit)

<img src="../../assets/images/monsters/battery_hermit.webp" width="160" alt="蓄電ヤドカリ">

画像ID：monster_battery_hermit。実ファイル：[assets/images/monsters/battery_hermit.webp](../../assets/images/monsters/battery_hermit.webp)。
画像共有：他の敵定義との共有なし。

発想：ヤドカリ＋蓄電器。参照：M039。地域分類：鉄胎の機関廟。

外見：真鍮の殻に二本の電極、青い火花と銅の脚。

習性：殻を叩くと漏電。防御するたびに電荷を1つ蓄える（最大3）。次の放電は電荷の数だけ撃つ。打撃を受けると1つ抜け、他の魔物1体に雷が落ちる。

習性：帯電する殻。放電後、最初に直接攻撃を当てた者が帯電する。次の直接攻撃に雷ダメージが一度加わる。

設計上の役割：雷に耐え、放電の後は殻にこもる

基礎能力：HP 98 / MP 16 / STR 18 / VIT 14 / AGI 6 / INT 20。報酬：21G / 34EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：雷 0.4 / 氷 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度30、偶数ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 殻の放電 (discharge)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。雷ダメージ（目安36）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜24階、地下70〜100階。

wild_battery_hermit：蓄電ヤドカリ×1。逃走可。
通常遭遇候補：鉄胎の機関廟・地下1層 (region_8_f1)、重み40 / 鉄胎の機関廟・地下2層 (region_8_f2)、重み35。

wild_pair_8：蓄電ヤドカリ×1・脱線ムカデ×1。逃走可。
通常遭遇候補：鉄胎の機関廟・地下2層 (region_8_f2)、重み10。

<a id="monster-derail_centipede"></a>

### 脱線ムカデ (derail_centipede)

<img src="../../assets/images/monsters/derail_centipede.webp" width="160" alt="脱線ムカデ">

画像ID：monster_derail_centipede。実ファイル：[assets/images/monsters/derail_centipede.webp](../../assets/images/monsters/derail_centipede.webp)。
画像共有：他の敵定義との共有なし。

発想：ムカデ＋列車。参照：M052。地域分類：鉄胎の機関廟。

外見：車輪の脚が並ぶ鉄の節、先頭に小さな前照灯。

習性：なし。

設計上の役割：突進の次の手番は姿勢を立て直す

基礎能力：HP 107 / MP 12 / STR 25 / VIT 10 / AGI 14 / INT 6。報酬：21G / 34EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：物理 0.85 / 雷 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 姿勢を立て直す (recover_stance)、MP0。優先度30、偶数ラウンド、対象は自身。突進後の息継ぎで、この手番は休む。
2. 列車突進 (rail_charge)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安32）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安20）。

遭遇と参照先：

wild_derail_centipede：脱線ムカデ×1。逃走可。
通常遭遇候補：鉄胎の機関廟・地下1層 (region_8_f1)、重み40 / 鉄胎の機関廟・地下2層 (region_8_f2)、重み35。

wild_pair_8：蓄電ヤドカリ×1・脱線ムカデ×1。逃走可。
通常遭遇候補：鉄胎の機関廟・地下2層 (region_8_f2)、重み10。

<a id="monster-iris_butterfly"></a>

### 虹彩チョウ (iris_butterfly)

<img src="../../assets/images/monsters/iris_butterfly.webp" width="160" alt="虹彩チョウ">

画像ID：monster_iris_butterfly。実ファイル：[assets/images/monsters/iris_butterfly.webp](../../assets/images/monsters/iris_butterfly.webp)。
画像共有：他の敵定義との共有なし。

発想：チョウ＋虹彩絞り。参照：M050。地域分類：星欠けの地下観測所。

外見：翅の大きな目玉模様が絞り羽根になっている。

習性：絞り光線。翅を開いて全体に散光を放ち、次の光線を隊員1人に絞る。発射前に他の隊員が攻撃を当てると、その隊員に照準が移る。

設計上の役割：翅を開いて散光を放ち、照準を絞って一人を撃ちます。

基礎能力：HP 87 / MP 20 / STR 13 / VIT 7 / AGI 17 / INT 25。報酬：23G / 37EXP。
宝箱：静謐苔の胞子 1個 / 12.5％。
属性倍率：光 0.6 / 物理 1.2。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 虹彩光線 (iris_ray)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。光ダメージ（目安44）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下6〜11階。

wild_iris_butterfly：虹彩チョウ×1。逃走可。
通常遭遇候補：星欠けの地下観測所・地下1層 (region_9_f1)、重み40 / 星欠けの地下観測所・地下2層 (region_9_f2)、重み35。

wild_pair_9：虹彩チョウ×1・羅針盤カササギ×1。逃走可。
通常遭遇候補：星欠けの地下観測所・地下2層 (region_9_f2)、重み10。

<a id="monster-compass_magpie"></a>

### 羅針盤カササギ (compass_magpie)

<img src="../../assets/images/monsters/compass_magpie.webp" width="160" alt="羅針盤カササギ">

画像ID：monster_compass_magpie。実ファイル：[assets/images/monsters/compass_magpie.webp](../../assets/images/monsters/compass_magpie.webp)。
画像共有：他の敵定義との共有なし。

発想：カササギ＋方位磁針。参照：M015。地域分類：星欠けの地下観測所。

外見：黒白の翼、方位磁針のような尾、集めた金属の足輪。

習性：尾の方位針。隊員を1人指して狙いを予告し、次の手番に尾針で突く。予告中に雷を当てると針が反転し、魔物側を突く。

設計上の役割：尾針で守りの薄い相手を狙う

基礎能力：HP 98 / MP 12 / STR 24 / VIT 10 / AGI 19 / INT 12。報酬：23G / 37EXP。
宝箱：青石の護符 1個 / 3.125％。
属性倍率：物理 1 / 雷 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 尾針突き (needle_lunge)、MP4。優先度10、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安27）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

wild_compass_magpie：羅針盤カササギ×1。逃走可。
通常遭遇候補：星欠けの地下観測所・地下1層 (region_9_f1)、重み40 / 星欠けの地下観測所・地下2層 (region_9_f2)、重み35。

wild_pair_9：虹彩チョウ×1・羅針盤カササギ×1。逃走可。
通常遭遇候補：星欠けの地下観測所・地下2層 (region_9_f2)、重み10。

<a id="monster-moon_wolf"></a>

### 月輪オオカミ (moon_wolf)

<img src="../../assets/images/monsters/moon_wolf.webp" width="160" alt="月輪オオカミ">

画像ID：monster_moon_wolf。実ファイル：[assets/images/monsters/moon_wolf.webp](../../assets/images/monsters/moon_wolf.webp)。
画像共有：他の敵定義との共有なし。

発想：オオカミ＋環状の刃。参照：M012。地域分類：帰還者の深淵。

外見：灰色の狼の首に浮く細い銀の輪。

習性：傷追い。月輪払いで最も大きなダメージを受けて生き残った隊員に群れ全体が狙いを付ける。追撃前にその隊員のHPが回復すると空振りする。

設計上の役割：月輪払いで深手を負った者を群れで追います。

基礎能力：HP 117 / MP 12 / STR 26 / VIT 12 / AGI 17 / INT 10。報酬：25G / 40EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：物理 0.9 / 炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 月輪払い (moon_sweep)、MP4。優先度10、条件なし、対象は探索隊の生存者全員。物理ダメージ（目安9）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下70〜100階。

wild_moon_wolf：月輪オオカミ×1。逃走可。
通常遭遇候補：帰還者の深淵・地下1層 (region_10_f1)、重み40 / 帰還者の深淵・地下2層 (region_10_f2)、重み35 / 祈りの届かない谷 (prayerless_valley_f1)、重み40 / 巨獣上の移動集落 (moving_village_f1)、重み40。

wild_pair_10：月輪オオカミ×1・ジャックナイフ×1。逃走可。
通常遭遇候補：帰還者の深淵・地下2層 (region_10_f2)、重み10。

<a id="monster-jackknife"></a>

### ジャックナイフ (jackknife)

<img src="../../assets/images/monsters/jackknife.webp" width="160" alt="ジャックナイフ">

画像ID：monster_jackknife。実ファイル：[assets/images/monsters/jackknife.webp](../../assets/images/monsters/jackknife.webp)。
画像共有：他の敵定義との共有なし。

発想：ツバメ＋折り畳みナイフ。参照：M017。地域分類：帰還者の深淵。

外見：燕尾と紺の羽、翼の縁に開いた小さな銀刃。

習性：すれ違い斬り・刃を畳む。狙いを付けた隊員の次の直接攻撃に先回りして斬る。自身への一撃はかわす。交互に刃を畳み、最初の飛び道具を弾いたら次の手番に撃ち手を強打する。

習性：燕刃への変身。空の鞘ヤドカリがいると一戦に一度、鋼の燕刃に変じて地面に落ちる。刃の間は行動を休む。ジャックナイフ本体を倒せば装備中でも刃は消え、刃が壊れるか鞘ヤドカリが全滅すると、生き残った本体は元の行動に戻る。

設計上の役割：高速の単体斬撃。火力と薄い装甲

基礎能力：HP 93 / MP 12 / STR 28 / VIT 8 / AGI 22 / INT 8。報酬：25G / 40EXP。
宝箱：鋼の短剣 1個 / 3.125％。
属性倍率：物理 1.15 / 氷 1.35。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. すれ違い斬り (blade_pass)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安37）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下8階。

wild_jackknife：ジャックナイフ×1。逃走可。
通常遭遇候補：帰還者の深淵・地下1層 (region_10_f1)、重み40 / 帰還者の深淵・地下2層 (region_10_f2)、重み35 / 祈りの届かない谷 (prayerless_valley_f1)、重み40 / 巨獣上の移動集落 (moving_village_f1)、重み40。

wild_pair_10：月輪オオカミ×1・ジャックナイフ×1。逃走可。
通常遭遇候補：帰還者の深淵・地下2層 (region_10_f2)、重み10。

<a id="monster-garden_nectar_bee"></a>

### 蜜蝋ランプバチ (garden_nectar_bee)

<img src="../../assets/images/monsters/candle_bee.webp" width="160" alt="蜜蝋ランプバチ">

画像ID：monster_candle_bee。実ファイル：[assets/images/monsters/candle_bee.webp](../../assets/images/monsters/candle_bee.webp)。
画像共有：他の敵定義との共有なし。

発想：ハチ＋蝋燭。参照：M042。地域分類：根喰みの地下庭園。

外見：蜜蝋の腹と小さな琥珀の火。薄い羽と黒い脚。

習性：蜜蝋の手当。刃噛み中の大剪定虫がいると1手使い、最大HPの5％を回復して顎を直す。

設計上の役割：灯った蜜蝋を飛ばす高速の炎術役

基礎能力：HP 120 / MP 30 / STR 15 / VIT 9 / AGI 17 / INT 22。報酬：20G / 80EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：炎 0.65 / 氷 1.4。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 蜜蝋の火 (wax_flame)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。炎ダメージ（目安39）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安10）。

遭遇と参照先：

garden_root_guardian：大剪定虫×1・殻甲アルマジロ×1。逃走可。
有限増援予定：蜜蝋ランプバチ（最短3巡、enemy_1撃破後、enemy_0生存中）。初期配置には含めません。
戦闘開始命令：1スクリプト。garden.root_gate.10。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-moss_beetle"></a>

### 苔虫 (moss_beetle)

<img src="../../assets/images/monsters/moss_beetle.webp" width="160" alt="苔虫">

画像ID：monster_moss_beetle。実ファイル：[assets/images/monsters/moss_beetle.webp](../../assets/images/monsters/moss_beetle.webp)。
画像共有：他の敵定義との共有なし。

外見：丸い上翅に苔が二山に分かれて茂り、その間に褐色の継ぎ目が走っています。

習性：苔殻の転倒。打撃を当てると仰向けになる。放置すると次の手番を起き上がるために使う。先に追撃するとその勢いで元に戻る。

設計上の役割：硬い殻で体当たりします。打撃で転ぶと起き上がるのに一手かかります。

基礎能力：HP 17 / MP 0 / STR 8 / VIT 4 / AGI 5 / INT 4。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：物理 1 / 炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 殻の体当たり (shell_roll)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安3）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安3）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下1〜10階。

<a id="monster-tank_beaver"></a>

### 戦車ビーバー (tank_beaver)

<img src="../../assets/images/monsters/tank_beaver.webp" width="160" alt="戦車ビーバー">

画像ID：monster_tank_beaver。実ファイル：[assets/images/monsters/tank_beaver.webp](../../assets/images/monsters/tank_beaver.webp)。
画像共有：他の敵定義との共有なし。

外見：前歯の跡が残る木製の砲塔と履帯を背負い、後ろへ平たい尾を張り出しています。

習性：なし。

設計上の役割：偶数ラウンドに丸太砲で敵1体を狙います。木の装甲は物理に強く、火に弱いです。

基礎能力：HP 69 / MP 4 / STR 12 / VIT 14 / AGI 5 / INT 8。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：物理 0.85 / 炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 丸太砲 (beaver_log_shot)、MP2。優先度20、偶数ラウンド、対象は探索隊の生存者からランダムに1人。投射攻撃。物理ダメージ（目安10）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安7）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下6〜24階。

<a id="monster-goblin_5_slinger"></a>

### ゴブリン投石手 (goblin_5_slinger)

<img src="../../assets/images/monsters/families/goblin_5_slinger.webp" width="160" alt="ゴブリン投石手">

画像ID：monster_goblin_5_slinger。実ファイル：[assets/images/monsters/families/goblin_5_slinger.webp](../../assets/images/monsters/families/goblin_5_slinger.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_5_slinger)。

手番行動：爆弾岩投げ。Lv8から、生きた味方の石虫がいないとき、後列を優先して爆弾岩を投げ、相手1体に火属性ダメージを与える。

設計上の役割：後列を優先して投石。生きた味方の石虫がいれば1匹をつかんで石虫投げに切り替え、飛礫の2倍の基礎威力で投げる。石虫は死亡する。

基礎能力：HP 53 / MP 3 / STR 13 / VIT 6 / AGI 8 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 飛礫 (family_goblin_5_slinger)、MP0。後列を優先して投石。生きた味方の石虫がいれば1匹をつかんで石虫投げに切り替え、飛礫の2倍の基礎威力で投げる。石虫は死亡する。 通常の飛礫：投射攻撃。物理ダメージ（目安8）。 石虫投げ：投射攻撃。物理ダメージ（目安16）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜6階、地下8階。

<a id="monster-goblin_5_trapper"></a>

### ゴブリン罠師 (goblin_5_trapper)

<img src="../../assets/images/monsters/families/goblin_5_trapper.webp" width="160" alt="ゴブリン罠師">

画像ID：monster_goblin_5_trapper。実ファイル：[assets/images/monsters/families/goblin_5_trapper.webp](../../assets/images/monsters/families/goblin_5_trapper.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_5_trapper)。

習性：伏せ罠。敵先制のとき、ゴブリン罠師1体につき50％の確率で、習得済みの異なる罠2種を仕掛けた状態で戦闘に入る。先制の手番はそのまま使える。

設計上の役割：個体Lvに応じた罠を仕掛け、足くくりで相手1人の移動を封じる。相手の罠を解除することもある。Lv6から自分の罠をダミー3基で守り、Lv8から相手の罠を空撃ちさせたり、自陣の灯台を撃たせたりする。

基礎能力：HP 53 / MP 3 / STR 13 / VIT 6 / AGI 8 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 足くくり (family_goblin_5_trapper)、MP0。個体Lvに応じた罠を仕掛け、足くくりで相手1人の移動を封じる。相手の罠を解除することもある。Lv6から自分の罠をダミー3基で守り、Lv8から相手の罠を空撃ちさせたり、自陣の灯台を撃たせたりする。 根留めを付与（本人の移動を封じる。隊列交代には参加 / Classic命中率−10ポイント / 持続 1ターン）。 Lv2 返し針：1手で設置。相手の直接攻撃が味方に命中 → 針1本ごとに通常攻撃の30%で反撃し、25%で毒。発動後20%で破損し、3回目は必ず破損。同じ設置者が3本まで重ねられる。連撃は1行動。 Lv4 矢絡み糸：1手で設置。味方に相手の投射・投擲が命中してダメージが発生 → 初弾のダメージを75%軽減し、射手に1手分のスタンを追加。 設置者につき1基、1回発動。 Lv5 吸魔札：1手で設置。相手がMPを消費する魔法を唱え終える → 術者から消費MPの2倍（最低8、残りMPまで）を奪い、奪った分だけ設置者のMPを回復。 設置者につき1基、1回発動。 Lv7 煤かぶせ袋：1手で設置。指定した味方が防御中に直接攻撃を受ける → 攻撃者に通常攻撃の150%の威力で反撃し、くらやみLv2を付与（命中率×0.25。既にLv2ならLv3）。 設置者につき1基、1回発動。 Lv9 追い足縄：1手で設置。同じ相手が2行動続けて指定した味方を直接攻撃（連撃技は1行動） → 2回目の攻撃を連撃ごと中止し、さらに攻撃者に1手分のスタンを追加。 設置者につき1基、1回発動。 Lv12 逆巻き鈴・炎：1手で設置。炎属性の攻撃で味方にダメージが発生 → その1行動の炎属性ダメージを全員分、全段無効化。付随する状態異常は通常通り判定。 設置者につき1基、1回発動。 Lv12 逆巻き鈴・氷：1手で設置。氷属性の攻撃で味方にダメージが発生 → その1行動の氷属性ダメージを全員分、全段無効化。付随する状態異常は通常通り判定。 設置者につき1基、1回発動。 Lv12 逆巻き鈴・水：1手で設置。水属性の攻撃で味方にダメージが発生 → その1行動の水属性ダメージを全員分、全段無効化。付随する状態異常は通常通り判定。 防いだ行動の終了時、敵味方全員の油と火だるまを解除。 Lv12 逆巻き鈴・雷：1手で設置。雷属性の攻撃で味方にダメージが発生 → その1行動の雷属性ダメージを全員分、全段無効化。付随する状態異常は通常通り判定。 防いだ後、次に敵味方の誰かが唱える魔法のMPを最大6肩代わりする。翌巡末まで。 Lv15 吊り天井：1手で設置。同じ巡に異なる相手2体が指定した味方を直接攻撃 → 2体目の攻撃後、攻撃者2体それぞれに通常攻撃の250%の威力で打撃。 設置者につき1基、1回発動。 Lv18 火走り溝：1手で設置。油状態の相手が2体以上いる時に、そのうち1体の油に引火 → 他の油状態の相手全員に延焼。最初の1体を含め、火だるまになった相手全員に1手分のスタンを追加。 味方の油にも燃え移る。味方にはスタンを付けない。 Lv21 甲割り万力：1手で設置。同じ相手が防御を続けたまま2回かばう → 2回目のかばいを阻止。防御を解除し、3手分のスタンを追加して元の標的へ攻撃を通す。 設置者につき1基、1回発動。 Lv24 骨封じ棺：1手で設置。仮死の相手に設置し、その相手の復活前に別の相手を撃破 → 仮死の相手全員の復活を封じ、生存中の味方全員が最大MPの25%を回復（端数切り上げ）。設置対象が先に復活すると不発。 設置者につき1基、1回発動。 Lv8 踏み板罠：1手で設置。敵・味方を問わず、設置者を含む誰かが最初に直接物理攻撃を当てる → その攻撃者に設置者の通常攻撃の200%の威力で打撃。 設置者につき1基、1回発動。 Lv6 毒継ぎ札：1手で設置。三巡以内に札を付けた相手が毒のまま倒れる → 未感染で毒が効く同陣営の者を残りHP順に最大2体、1巡だけ毒Lv2にする。 Lv8 割れ目の留め輪：1手で設置。三巡以内に指定した相手が分裂し、片方だけが直接攻撃される → 実際に減ったHPの60%をもう片方にも与える。2行動まで。 Lv10 しずくの横樋：1手で設置。三巡以内に指定した相手が仲間からHP回復を受ける → 回復できた量の75%を、設置側で残りHP割合が最も低い者に渡す。1回。 Lv12 調子外れの音叉：1手で設置。二巡以内に相手が同じ者への連撃またはハーメルンを使う → 2・3発目を連撃者自身または笛吹きへ返す。1行動。 Lv15 折り返し札：1手で設置。指定した相手が二手続けて別々の味方一人を直接攻撃する → 一人目が二手目の後に通常攻撃で反撃する。三巡以内に1回。 Lv16 分け薬の受け皿：1手で設置。味方への単体HP回復が上限を超える → 余りの1.5倍を最大60蓄え、敵の一撃で残りHP35%以下になった生存者一人を即座に回復する。三巡以内。 Lv17 狙い書きの灯台：1手で設置。予備灯油1個で設置。巡の終わり → 指定した相手に通常攻撃の65%で自動射撃。魔物解析で標的・弱点属性を変更。4巡以内に3発。 Lv19 反動受けの小鐘：1手で設置。15Gで設置。指定した味方が有料の魔法でMPを使い切るか薬の副作用でMPを失う → 次の魔法の消費MPを最大12肩代わりする。四巡以内に1回。 Lv24 命綱の繭：1手で設置。補修用の縄と傷薬を1個ずつ使う。指定した味方が三巡以内に敵の攻撃で致命傷を受ける → HP1で耐え、同じ行動の残りの打撃を防ぐ。行動の最後にHP45回復。一人一戦1回。 Lv50 往復振り子：1手で設置。振り子の向いた陣営が相手一人を直接攻撃するか防御を選ぶ → 直接攻撃の初弾は空振り、防御なら普通に守る。その後反対陣営へ向きを変える。初めは相手向き。合計3回で壊れる。 Lv6 ダミー罠：1手で設置。自分の陣営の罠が解除対象になる → まとめて置いたダミー3基が、本物より先に1基ずつ解除される。残りは設置した巡を含む3巡目の終了時に消える。自分のダミーが残っている間は追加できない。 Lv8 罠誘発：敵味方どちらの罠でも1基選び、その場で1回発動させる。踏み手だけを狙う罠は誰にも当たらず1回分を消費する。すでに狙いが付いた相手や戦場全体には通常の効果が出る。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜6階、地下11〜29階、地下45〜100階。

<a id="monster-goblin_5_dagger"></a>

### ゴブリン短剣士 (goblin_5_dagger)

<img src="../../assets/images/monsters/families/goblin_5_dagger.webp" width="160" alt="ゴブリン短剣士">

画像ID：monster_goblin_5_dagger。実ファイル：[assets/images/monsters/families/goblin_5_dagger.webp](../../assets/images/monsters/families/goblin_5_dagger.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_5_dagger)。

習性：なし。

設計上の役割：仲間が直前に傷を負わせた相手へ短剣で追撃します。

基礎能力：HP 53 / MP 3 / STR 13 / VIT 6 / AGI 8 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 追い刃 (family_goblin_5_dagger)、MP0。仲間が直前に傷を負わせた相手へ短剣で追撃します。 物理ダメージ（目安8）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜6階。

<a id="monster-goblin_5_herbalist"></a>

### ゴブリン薬草師 (goblin_5_herbalist)

<img src="../../assets/images/monsters/families/goblin_5_herbalist.webp" width="160" alt="ゴブリン薬草師">

画像ID：monster_goblin_5_herbalist。実ファイル：[assets/images/monsters/families/goblin_5_herbalist.webp](../../assets/images/monsters/families/goblin_5_herbalist.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_5_herbalist)。

習性：なし。

設計上の役割：一戦に一度、個体Lvまでの薬を1体に投与。瀕死の仲間、治せる状態異常、負傷、MP不足の順に優先し、余裕があれば2巡目以降に強化薬を使う。

基礎能力：HP 35 / MP 8 / STR 9 / VIT 5 / AGI 8 / INT 10。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 薬草の手当 (family_goblin_5_herbalist)、MP0。一戦に一度、個体Lvまでの薬を1体に投与。瀕死の仲間、治せる状態異常、負傷、MP不足の順に優先し、余裕があれば2巡目以降に強化薬を使う。 Lv1 若葉の丸薬：最大HPの25%を回復。 副作用：速さが15%低下。2巡終了で解除。 Lv2 澄み露のしずく：MPを12回復。 副作用：速さ−15%（2巡）。 Lv3 蛇抜きの丸薬：劇毒、毒の順に、かかっているものを1種類、全段階解除。 副作用：力−15%（戦闘終了まで）。 Lv3 夜明けの目薬：暗闇を全段階解除。 副作用：服用から2回目の巡終了時にMPを6失う。 Lv4 目覚ましの嗅ぎ薬：眠りを全段階解除。 副作用：防御−15%（2巡）。 Lv5 火走りの強壮薬：力＋25%（2巡）。 副作用：防御−15%（2巡）。 Lv6 矢羽根の滴：速さ＋50%（2巡）。 副作用：力−15%（戦闘終了まで）。 Lv7 石皮の塗り薬：防御＋30%（2巡）。 副作用：速さ−15%（2巡）。 Lv8 琥珀の煎薬：最大HPの40%を回復。 副作用：力が15%低下。戦闘終了で解除。 Lv8 鎮熱の煎じ薬：病気を全段階解除。 副作用：次に魔法を使った時、追加でMPを8失う。 Lv9 雷ほどきの油：麻痺を全段階解除。 副作用：防御−15%（2巡）。 Lv10 思考の霊香：知力＋35%（3巡）。 副作用：次に魔法を使った時、追加でMPを8失う。 Lv11 舌ほどきの蜜：呪文封印を全段階解除。 副作用：服用から2回目の巡終了時にMPを6失う。 Lv12 返り咲きの薬：最大HPの55%を回復。 副作用：服用から2回目の巡終了時にMPを6失う。 Lv12 木霊鎮めの散薬：こんらん、暴発の順に、かかっているものを1種類、全段階解除。 副作用：速さ−15%（2巡）。 Lv13 的見の点眼液：必中（2巡）。 副作用：防御−15%（2巡）。 Lv14 水刃の滴：通常攻撃と物理技に水属性を付与（3巡）。 副作用：服用から2回目の巡終了時にMPを6失う。 Lv15 泡膜の乳液：次に命中する投射を付随効果ごと1回防ぐ。 副作用：速さ−15%（2巡）。 Lv16 氷雨の皮膜薬：油・火だるまをまとめて解除。どちらにもかかっていない時は、油・火だるまの付与か火属性ダメージを1回防ぐ。 副作用：力−15%（戦闘終了まで）。 Lv17 剛撃の噛み薬：次の行動の物理威力＋30%。攻撃以外の行動でも消費。 副作用：次に魔法を使った時、追加でMPを8失う。 Lv18 月露の霊薬：最大HPの75%を回復。 副作用：次に魔法を1回使うと、通常の消費に加えてMPを8失う。 Lv18 切先の銘酒：会心率＋50ポイント（3巡）。 副作用：防御−15%（2巡）。 Lv20 七色の護身薬：物理以外の属性被害−25%（2巡）。 副作用：次に魔法を使った時、追加でMPを8失う。 Lv24 命脈の秘薬：最大HPの100%を回復。 副作用：服用者の防御が永久に1低下する。累計5まで。 Lv24 星読みの秘薬：命中した攻撃が必ず会心（2巡）。 副作用：防御が永久に1低下。命脈の秘薬と合わせて1人につき累計5まで。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜6階、地下11〜29階。

<a id="monster-goblin_5_piper"></a>

### ゴブリン笛吹き (goblin_5_piper)

<img src="../../assets/images/monsters/families/goblin_5_piper.webp" width="160" alt="ゴブリン笛吹き">

画像ID：monster_goblin_5_piper。実ファイル：[assets/images/monsters/families/goblin_5_piper.webp](../../assets/images/monsters/families/goblin_5_piper.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv12　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_5_piper)。

習性：なし。

設計上の役割：ハーメルンで生存中の煤ネズミ・疫病ネズミに号令をかけ、隊員1人を一斉に襲わせます。ネズミがいないときは合図笛を使います。

基礎能力：HP 35 / MP 8 / STR 9 / VIT 5 / AGI 8 / INT 10。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 合図笛 (family_goblin_5_piper)、MP0。標的に笛を吹き、次のゴブリンの攻撃を集中させます。 Lv12 ハーメルン：ハーメルンで生存中の煤ネズミ・疫病ネズミに号令をかけ、隊員1人を一斉に襲わせます。ネズミがいないときは合図笛を使います。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12〜29階。

<a id="monster-orc_5_cleaver"></a>

### 鉈戦士オーク (orc_5_cleaver)

<img src="../../assets/images/monsters/families/orc_5_cleaver.webp" width="160" alt="鉈戦士オーク">

画像ID：monster_orc_5_cleaver。実ファイル：[assets/images/monsters/families/orc_5_cleaver.webp](../../assets/images/monsters/families/orc_5_cleaver.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ファングオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_5_cleaver)。

習性：なし。

設計上の役割：鉈を振りかぶった次の手番に強打します。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鉈おろし (family_orc_5_cleaver)、MP0。鉈を振りかぶった次の手番に強打します。 物理ダメージ（目安8）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下7〜8階。

<a id="monster-orc_5_hunter"></a>

### 猪狩りオーク (orc_5_hunter)

<img src="../../assets/images/monsters/families/orc_5_hunter.webp" width="160" alt="猪狩りオーク">

画像ID：monster_orc_5_hunter。実ファイル：[assets/images/monsters/families/orc_5_hunter.webp](../../assets/images/monsters/families/orc_5_hunter.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ファングオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_5_hunter)。

習性：退路狩り。探索隊員が後列へ退くと、その隊員を直ちに通常攻撃する。

設計上の役割：敵1体を狙って打つ。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 狩人の一撃 (family_orc_5_hunter)、MP0。敵1体を狙って打つ。 物理ダメージ（目安6）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下7〜8階。

<a id="monster-orc_5_drummer"></a>

### 骨太鼓オーク (orc_5_drummer)

<img src="../../assets/images/monsters/families/orc_5_drummer.webp" width="160" alt="骨太鼓オーク">

画像ID：monster_orc_5_drummer。実ファイル：[assets/images/monsters/families/orc_5_drummer.webp](../../assets/images/monsters/families/orc_5_drummer.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ファングオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_5_drummer)。

習性：なし。

設計上の役割：骨太鼓を叩くたびに、自分以外の生存する仲間全員の最大HP・最大MP・力・耐久・素早さ・知力が基礎値の20%ずつ上がります。戦闘終了まで最大3段。現在HP・MPはそのままで、太鼓を受けた仲間は手番に通常攻撃だけを行います。

基礎能力：HP 35 / MP 8 / STR 9 / VIT 5 / AGI 8 / INT 10。報酬：4G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 骨太鼓 (family_orc_5_drummer)、MP0。骨太鼓を叩くたびに、自分以外の生存する仲間全員の最大HP・最大MP・力・耐久・素早さ・知力が基礎値の20%ずつ上がります。戦闘終了まで最大3段。現在HP・MPはそのままで、太鼓を受けた仲間は手番に通常攻撃だけを行います。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下7〜8階。

<a id="monster-orc_5_cook"></a>

### 料理番オーク (orc_5_cook)

<img src="../../assets/images/monsters/families/orc_5_cook.webp" width="160" alt="料理番オーク">

画像ID：monster_orc_5_cook。実ファイル：[assets/images/monsters/families/orc_5_cook.webp](../../assets/images/monsters/families/orc_5_cook.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ファングオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_5_cook)。

習性：なし。

設計上の役割：一戦に一度、HP割合が最も低い魔物1体を干し肉で回復します。その後は自身が防御し、次の自分の手番まで受けるダメージを半減します。

基礎能力：HP 35 / MP 8 / STR 9 / VIT 5 / AGI 8 / INT 10。報酬：4G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 干し肉 (family_orc_5_cook)、MP0。一戦に一度、HP割合が最も低い魔物1体を干し肉で回復します。その後は自身が防御し、次の自分の手番まで受けるダメージを半減します。 HPを回復（基礎回復量29、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下7〜8階。

<a id="monster-orc_5_diviner"></a>

### 牙占いオーク (orc_5_diviner)

<img src="../../assets/images/monsters/families/orc_5_diviner.webp" width="160" alt="牙占いオーク">

画像ID：monster_orc_5_diviner。実ファイル：[assets/images/monsters/families/orc_5_diviner.webp](../../assets/images/monsters/families/orc_5_diviner.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ファングオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_5_diviner)。

習性：なし。

設計上の役割：探索隊の1人を占いの標的にします。次にその相手にダメージを与えた魔物は、自分の最大HPの20%（端数切り上げ）を回復し、占いが消えます。

基礎能力：HP 35 / MP 8 / STR 9 / VIT 5 / AGI 8 / INT 10。報酬：4G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 牙占い (family_orc_5_diviner)、MP0。探索隊の1人を占いの標的にします。次にその相手にダメージを与えた魔物は、自分の最大HPの20%（端数切り上げ）を回復し、占いが消えます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下7〜8階。

<a id="monster-ogre_5_club"></a>

### 棍棒オーガ (ogre_5_club)

<img src="../../assets/images/monsters/families/ogre_5_club.webp" width="160" alt="棍棒オーガ">

画像ID：monster_ogre_5_club。実ファイル：[assets/images/monsters/families/ogre_5_club.webp](../../assets/images/monsters/families/ogre_5_club.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ヤングオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_5_club)。

習性：なし。

設計上の役割：一手構え、次の手番に前列を薙ぎ払います。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 棍棒薙ぎ (family_ogre_5_club)、MP0。一手構え、次の手番に前列を薙ぎ払います。 物理ダメージ（目安4）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下9階。

<a id="monster-ogre_5_rock"></a>

### 岩投げオーガ (ogre_5_rock)

<img src="../../assets/images/monsters/families/ogre_5_rock.webp" width="160" alt="岩投げオーガ">

画像ID：monster_ogre_5_rock。実ファイル：[assets/images/monsters/families/ogre_5_rock.webp](../../assets/images/monsters/families/ogre_5_rock.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ヤングオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_5_rock)。

習性：なし。

設計上の役割：一度だけ後列へ大岩を投げ、以後は身軽になります。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 大岩投げ (family_ogre_5_rock)、MP0。一度だけ後列へ大岩を投げ、以後は身軽になります。 投射攻撃。物理ダメージ（目安8）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下9階。

<a id="monster-ogre_5_gate"></a>

### 門番オーガ (ogre_5_gate)

<img src="../../assets/images/monsters/families/ogre_5_gate.webp" width="160" alt="門番オーガ">

画像ID：monster_ogre_5_gate。実ファイル：[assets/images/monsters/families/ogre_5_gate.webp](../../assets/images/monsters/families/ogre_5_gate.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ヤングオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_5_gate)。

習性：なし。

設計上の役割：最も後ろにいる仲間1体に門扉の盾を構え、その仲間を狙う次の単体ダメージを1回引き受けます。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 扉の盾 (family_ogre_5_gate)、MP0。最も後ろにいる仲間1体に門扉の盾を構え、その仲間を狙う次の単体ダメージを1回引き受けます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下9階。

<a id="monster-ogre_5_wrestler"></a>

### 力士オーガ (ogre_5_wrestler)

<img src="../../assets/images/monsters/families/ogre_5_wrestler.webp" width="160" alt="力士オーガ">

画像ID：monster_ogre_5_wrestler。実ファイル：[assets/images/monsters/families/ogre_5_wrestler.webp](../../assets/images/monsters/families/ogre_5_wrestler.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ヤングオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_5_wrestler)。

習性：なし。

設計上の役割：最前列の相手1人を打ち、生き残った相手を1列後ろへ押します。自分は前列へ出ます。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 押し出し (family_ogre_5_wrestler)、MP0。最前列の相手1人を打ち、生き残った相手を1列後ろへ押します。自分は前列へ出ます。 物理ダメージ（目安6）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下9階。

<a id="monster-ogre_5_bell"></a>

### 鐘撞きオーガ (ogre_5_bell)

<img src="../../assets/images/monsters/families/ogre_5_bell.webp" width="160" alt="鐘撞きオーガ">

画像ID：monster_ogre_5_bell。実ファイル：[assets/images/monsters/families/ogre_5_bell.webp](../../assets/images/monsters/families/ogre_5_bell.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：ヤングオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_5_bell)。

習性：なし。

設計上の役割：一手かけて大鐘を据え、次に鳴らして敵全員をひるませます。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鐘の一撞き (family_ogre_5_bell)、MP0。一手かけて大鐘を据え、次に鳴らして敵全員をひるませます。 命中時100%でスタンさせ、行動機会を1回失わせる。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下9階。

<a id="monster-goblin_10_shield"></a>

### ゴブリン盾兵 (goblin_10_shield)

<img src="../../assets/images/monsters/families/goblin_10_shield.webp" width="160" alt="ゴブリン盾兵">

画像ID：monster_goblin_10_shield。実ファイル：[assets/images/monsters/families/goblin_10_shield.webp](../../assets/images/monsters/families/goblin_10_shield.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_10_shield)。

習性：なし。

設計上の役割：最も後ろにいる仲間1体を盾でかばい、その仲間を狙う次の単体ダメージを1回引き受けます。

基礎能力：HP 93 / MP 3 / STR 20 / VIT 10 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 盾構え (family_goblin_10_shield)、MP0。最も後ろにいる仲間1体を盾でかばい、その仲間を狙う次の単体ダメージを1回引き受けます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-goblin_10_spear"></a>

### ゴブリン槍兵 (goblin_10_spear)

<img src="../../assets/images/monsters/families/goblin_10_spear.webp" width="160" alt="ゴブリン槍兵">

画像ID：monster_goblin_10_spear。実ファイル：[assets/images/monsters/families/goblin_10_spear.webp](../../assets/images/monsters/families/goblin_10_spear.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_10_spear)。

習性：なし。

設計上の役割：仲間の背後から長槍で前列を突きます。

基礎能力：HP 93 / MP 3 / STR 20 / VIT 10 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 盾越しの長槍 (family_goblin_10_spear)、MP0。仲間の背後から長槍で前列を突きます。 物理ダメージ（目安22）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-goblin_10_standard"></a>

### ゴブリン旗手 (goblin_10_standard)

<img src="../../assets/images/monsters/families/goblin_10_standard.webp" width="160" alt="ゴブリン旗手">

画像ID：monster_goblin_10_standard。実ファイル：[assets/images/monsters/families/goblin_10_standard.webp](../../assets/images/monsters/families/goblin_10_standard.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_10_standard)。

習性：なし。

設計上の役割：軍旗を掲げます。旗手が生存し旗が立っている間、魔物側全員が受けるダメージは通常の75%になります。

基礎能力：HP 60 / MP 8 / STR 14 / VIT 7 / AGI 9 / INT 16。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 軍旗掲揚 (family_goblin_10_standard)、MP0。軍旗を掲げます。旗手が生存し旗が立っている間、魔物側全員が受けるダメージは通常の75%になります。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-goblin_10_sergeant"></a>

### ゴブリン軍曹 (goblin_10_sergeant)

<img src="../../assets/images/monsters/families/goblin_10_sergeant.webp" width="160" alt="ゴブリン軍曹">

画像ID：monster_goblin_10_sergeant。実ファイル：[assets/images/monsters/families/goblin_10_sergeant.webp](../../assets/images/monsters/families/goblin_10_sergeant.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_10_sergeant)。

習性：なし。

設計上の役割：押し出された兵を元の列へ戻します。

基礎能力：HP 60 / MP 8 / STR 14 / VIT 7 / AGI 9 / INT 16。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 整列号令 (family_goblin_10_sergeant)、MP0。押し出された兵を元の列へ戻します。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-goblin_10_engineer"></a>

### ゴブリン工兵 (goblin_10_engineer)

<img src="../../assets/images/monsters/families/goblin_10_engineer.webp" width="160" alt="ゴブリン工兵">

画像ID：monster_goblin_10_engineer。実ファイル：[assets/images/monsters/families/goblin_10_engineer.webp](../../assets/images/monsters/families/goblin_10_engineer.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_10_engineer)。

習性：工兵の救急袋。傷薬を1個携帯。HPが3分の1以下の生きた仲間のうち、残りHP割合が最も低い1体に使い、45回復する。使い切ると通常の工兵の行動に戻る。

設計上の役割：杭柵で槍兵を守り、追加の一突きをさせます。

基礎能力：HP 93 / MP 3 / STR 20 / VIT 10 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 杭柵づくり (family_goblin_10_engineer)、MP0。杭柵で槍兵を守り、追加の一突きをさせます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-orc_10_stoker"></a>

### 炉番オーク (orc_10_stoker)

<img src="../../assets/images/monsters/families/orc_10_stoker.webp" width="160" alt="炉番オーク">

画像ID：monster_orc_10_stoker。実ファイル：[assets/images/monsters/families/orc_10_stoker.webp](../../assets/images/monsters/families/orc_10_stoker.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：フォージオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_10_stoker)。

習性：なし。

設計上の役割：火かき棒を熱し、次の手番に熱傷を伴う一撃を放ちます。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 赤鉄突き (family_orc_10_stoker)、MP0。火かき棒を熱し、次の手番に熱傷を伴う一撃を放ちます。 炎ダメージ（目安21）。続いて命中時100%で火傷Lv1を付与（2ターン、巡の終わりにHP−3）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-orc_10_smith"></a>

### 鍛冶屋オーク (orc_10_smith)

<img src="../../assets/images/monsters/families/orc_10_smith.webp" width="160" alt="鍛冶屋オーク">

画像ID：monster_orc_10_smith。実ファイル：[assets/images/monsters/families/orc_10_smith.webp](../../assets/images/monsters/families/orc_10_smith.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：フォージオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_10_smith)。

習性：なし。

設計上の役割：武器の魔物か武具を持った仲間1体を打ち直し、戦闘終了まで武器に応じた鍛冶奥義を解禁します。奥義は次の手番から2巡に1回。武具を失うと使えません。対象がいなければ、戦闘中1回だけ血濡れ木刀を呼びます。

基礎能力：HP 60 / MP 8 / STR 14 / VIT 7 / AGI 9 / INT 16。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 刃の打ち直し (family_orc_10_smith)、MP0。武器の魔物か武具を持った仲間1体を打ち直し、戦闘終了まで武器に応じた鍛冶奥義を解禁します。奥義は次の手番から2巡に1回。武具を失うと使えません。対象がいなければ、戦闘中1回だけ血濡れ木刀を呼びます。 剣：鍛冶奥義・二枚おろし。同じ隊員に通常攻撃と同じ威力で2回斬りつけます。2巡に1回使えます。 盾・槌・棍杖：鍛冶奥義・鐘割り。隊員1人に強打。防御中なら先に防御を崩し、続く2回の行動を封じます。 槍・短剣：鍛冶奥義・縫い通し。隊員1人を貫いて出血を1段付けます。 弓・投擲武器・扇：鍛冶奥義・破片雨。打ち直した武具から破片を飛ばし、隊員全員に物理ダメージ。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-orc_10_shieldsmith"></a>

### 盾鍛冶オーク (orc_10_shieldsmith)

<img src="../../assets/images/monsters/families/orc_10_shieldsmith.webp" width="160" alt="盾鍛冶オーク">

画像ID：monster_orc_10_shieldsmith。実ファイル：[assets/images/monsters/families/orc_10_shieldsmith.webp](../../assets/images/monsters/families/orc_10_shieldsmith.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：フォージオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_10_shieldsmith)。

習性：なし。

設計上の役割：使い終えた仲間の盾を直し、再び攻撃を肩代わりできるようにします。

基礎能力：HP 60 / MP 8 / STR 14 / VIT 7 / AGI 9 / INT 16。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 盾修理 (family_orc_10_shieldsmith)、MP0。使い終えた仲間の盾を直し、再び攻撃を肩代わりできるようにします。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-orc_10_charcoal"></a>

### 炭焼きオーク (orc_10_charcoal)

<img src="../../assets/images/monsters/families/orc_10_charcoal.webp" width="160" alt="炭焼きオーク">

画像ID：monster_orc_10_charcoal。実ファイル：[assets/images/monsters/families/orc_10_charcoal.webp](../../assets/images/monsters/families/orc_10_charcoal.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：フォージオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_10_charcoal)。

習性：なし。

設計上の役割：この巡と次の巡は炭煙が中列・後列の魔物を隠し、その列を狙う攻撃の命中率が35ポイント下がります。

基礎能力：HP 60 / MP 8 / STR 14 / VIT 7 / AGI 9 / INT 16。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 炭煙 (family_orc_10_charcoal)、MP0。この巡と次の巡は炭煙が中列・後列の魔物を隠し、その列を狙う攻撃の命中率が35ポイント下がります。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-orc_10_cart"></a>

### トロッコオーク (orc_10_cart)

<img src="../../assets/images/monsters/families/orc_10_cart.webp" width="160" alt="トロッコオーク">

画像ID：monster_orc_10_cart。実ファイル：[assets/images/monsters/families/orc_10_cart.webp](../../assets/images/monsters/families/orc_10_cart.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：フォージオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_10_cart)。

習性：なし。

設計上の役割：満載のトロッコで一度突進し、その後は鉱石を投げます。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鉱車突進 (family_orc_10_cart)、MP0。満載のトロッコで一度突進し、その後は鉱石を投げます。 物理ダメージ（目安18）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜14階。

<a id="monster-ogre_10_quarry"></a>

### 石切りオーガ (ogre_10_quarry)

<img src="../../assets/images/monsters/families/ogre_10_quarry.webp" width="160" alt="石切りオーガ">

画像ID：monster_ogre_10_quarry。実ファイル：[assets/images/monsters/families/ogre_10_quarry.webp](../../assets/images/monsters/families/ogre_10_quarry.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ストーンバックオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_10_quarry)。

習性：なし。

設計上の役割：同じ相手を続けて狙い、二打目で防御を崩します。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 二度割り (family_ogre_10_quarry)、MP0。同じ相手を続けて狙い、二打目で防御を崩します。 物理ダメージ（目安18）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-ogre_10_roller"></a>

### 転がりオーガ (ogre_10_roller)

<img src="../../assets/images/monsters/families/ogre_10_roller.webp" width="160" alt="転がりオーガ">

画像ID：monster_ogre_10_roller。実ファイル：[assets/images/monsters/families/ogre_10_roller.webp](../../assets/images/monsters/families/ogre_10_roller.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ストーンバックオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_10_roller)。

習性：なし。

設計上の役割：体を丸めて前列を轢き、次の手番に起き上がります。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 岩転がり (family_ogre_10_roller)、MP0。体を丸めて前列を轢き、次の手番に起き上がります。 物理ダメージ（目安10）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-ogre_10_wall"></a>

### 石積みオーガ (ogre_10_wall)

<img src="../../assets/images/monsters/families/ogre_10_wall.webp" width="160" alt="石積みオーガ">

画像ID：monster_ogre_10_wall。実ファイル：[assets/images/monsters/families/ogre_10_wall.webp](../../assets/images/monsters/families/ogre_10_wall.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ストーンバックオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_10_wall)。

習性：なし。

設計上の役割：石壁を築き、仲間へ向かう一撃を遮ります。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 石壁 (family_ogre_10_wall)、MP0。石壁を築き、仲間へ向かう一撃を遮ります。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-ogre_10_statue"></a>

### 石像番オーガ (ogre_10_statue)

<img src="../../assets/images/monsters/families/ogre_10_statue.webp" width="160" alt="石像番オーガ">

画像ID：monster_ogre_10_statue。実ファイル：[assets/images/monsters/families/ogre_10_statue.webp](../../assets/images/monsters/families/ogre_10_statue.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ストーンバックオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_10_statue)。

習性：見張り反撃。見張りの構え中、探索隊員が仲間を傷つけると、構えを解いてその隊員に一度反撃する。

設計上の役割：その場に静止して、仲間の方を見張る。

基礎能力：HP 60 / MP 8 / STR 14 / VIT 7 / AGI 9 / INT 16。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 石像の構え (family_ogre_10_statue)、MP0。その場に静止して、仲間の方を見張る。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-ogre_10_flute"></a>

### 岩笛オーガ (ogre_10_flute)

<img src="../../assets/images/monsters/families/ogre_10_flute.webp" width="160" alt="岩笛オーガ">

画像ID：monster_ogre_10_flute。実ファイル：[assets/images/monsters/families/ogre_10_flute.webp](../../assets/images/monsters/families/ogre_10_flute.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ストーンバックオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_10_flute)。

習性：なし。

設計上の役割：背中の岩穴を鳴らし、転がった同族を即座に起こします。

基礎能力：HP 60 / MP 8 / STR 14 / VIT 7 / AGI 9 / INT 16。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 岩鳴らし (family_ogre_10_flute)、MP0。背中の岩穴を鳴らし、転がった同族を即座に起こします。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-goblin_15_snuffer"></a>

### ゴブリン灯消し (goblin_15_snuffer)

<img src="../../assets/images/monsters/families/goblin_15_snuffer.webp" width="160" alt="ゴブリン灯消し">

画像ID：monster_goblin_15_snuffer。実ファイル：[assets/images/monsters/families/goblin_15_snuffer.webp](../../assets/images/monsters/families/goblin_15_snuffer.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：ナイトアイゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_15_snuffer)。

習性：夜目。戦場の灯りが消えても、暗闇による命中低下を受けない。

設計上の役割：この巡と次の巡は戦場の灯りが消え、夜目を持たない攻撃者の命中率が35ポイント下がります。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 闇とばり (family_goblin_15_snuffer)、MP0。この巡と次の巡は戦場の灯りが消え、夜目を持たない攻撃者の命中率が35ポイント下がります。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-goblin_15_firefly"></a>

### ゴブリン蛍飼い (goblin_15_firefly)

<img src="../../assets/images/monsters/families/goblin_15_firefly.webp" width="160" alt="ゴブリン蛍飼い">

画像ID：monster_goblin_15_firefly。実ファイル：[assets/images/monsters/families/goblin_15_firefly.webp](../../assets/images/monsters/families/goblin_15_firefly.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：ナイトアイゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_15_firefly)。

習性：夜目。戦場の灯りが消えても、暗闇による命中低下を受けない。

設計上の役割：一人に蛍をまとわせ、暗闇でも仲間がその相手を外さず狙えます。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 蛍の目印 (family_goblin_15_firefly)、MP0。一人に蛍をまとわせ、暗闇でも仲間がその相手を外さず狙えます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-goblin_15_shadow"></a>

### ゴブリン影縫い (goblin_15_shadow)

<img src="../../assets/images/monsters/families/goblin_15_shadow.webp" width="160" alt="ゴブリン影縫い">

画像ID：monster_goblin_15_shadow。実ファイル：[assets/images/monsters/families/goblin_15_shadow.webp](../../assets/images/monsters/families/goblin_15_shadow.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：ナイトアイゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_15_shadow)。

習性：夜目。戦場の灯りが消えても、暗闇による命中低下を受けない。

設計上の役割：灯りが戻った瞬間に影を踏み、相手の列移動を封じます。

基礎能力：HP 133 / MP 3 / STR 26 / VIT 13 / AGI 10 / INT 14。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 影縫い (family_goblin_15_shadow)、MP0。灯りが戻った瞬間に影を踏み、相手の列移動を封じます。 根留めを付与（本人の移動を封じる。隊列交代には参加 / Classic命中率−10ポイント / 持続 1ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-goblin_15_thief"></a>

### ゴブリン夜盗 (goblin_15_thief)

<img src="../../assets/images/monsters/families/goblin_15_thief.webp" width="160" alt="ゴブリン夜盗">

画像ID：monster_goblin_15_thief。実ファイル：[assets/images/monsters/families/goblin_15_thief.webp](../../assets/images/monsters/families/goblin_15_thief.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：ナイトアイゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_15_thief)。

習性：得物さらい。一戦に一度、隊員が装備中の鉄の剣か鋼の短剣を盗んで装備。持ち主は素手になり、夜盗は盗んだ武器で斬る。炎やスタンブレイクで落とすか、夜盗を倒すと元の個体が持ち主に戻る。戦闘終了でも回収する。

習性：夜目。戦場の灯りが消えても、暗闇による命中低下を受けない。

設計上の役割：暗闇に紛れて後列へ忍び込み、背後から狙います。

基礎能力：HP 133 / MP 3 / STR 26 / VIT 13 / AGI 10 / INT 14。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 暗がりの奇襲 (family_goblin_15_thief)、MP0。暗闇に紛れて後列へ忍び込み、背後から狙います。 物理ダメージ（目安30）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-goblin_15_owl"></a>

### ゴブリン梟使い (goblin_15_owl)

<img src="../../assets/images/monsters/families/goblin_15_owl.webp" width="160" alt="ゴブリン梟使い">

画像ID：monster_goblin_15_owl。実ファイル：[assets/images/monsters/families/goblin_15_owl.webp](../../assets/images/monsters/families/goblin_15_owl.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：ナイトアイゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_15_owl)。

習性：夜目。戦場の灯りが消えても、暗闇による命中低下を受けない。

設計上の役割：梟の警戒声で仲間が単体攻撃を一度回避します。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 梟の見張り (family_goblin_15_owl)、MP0。梟の警戒声で仲間が単体攻撃を一度回避します。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-orc_15_mud"></a>

### 泥まきオーク (orc_15_mud)

<img src="../../assets/images/monsters/families/orc_15_mud.webp" width="160" alt="泥まきオーク">

画像ID：monster_orc_15_mud。実ファイル：[assets/images/monsters/families/orc_15_mud.webp](../../assets/images/monsters/families/orc_15_mud.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：マーシュオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_15_mud)。

習性：なし。

設計上の役割：一列をぬかるませ、そこにいる相手の行動を遅らせます。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 泥まき (family_orc_15_mud)、MP0。一列をぬかるませ、そこにいる相手の行動を遅らせます。 足払いを付与（速さ ×0.65 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-orc_15_harpoon"></a>

### 銛打ちオーク (orc_15_harpoon)

<img src="../../assets/images/monsters/families/orc_15_harpoon.webp" width="160" alt="銛打ちオーク">

画像ID：monster_orc_15_harpoon。実ファイル：[assets/images/monsters/families/orc_15_harpoon.webp](../../assets/images/monsters/families/orc_15_harpoon.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：マーシュオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_15_harpoon)。

習性：なし。

設計上の役割：後列の相手を銛で引き寄せ、手前のぬかるみへ引き込みます。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 引き銛 (family_orc_15_harpoon)、MP0。後列の相手を銛で引き寄せ、手前のぬかるみへ引き込みます。 投射攻撃。物理ダメージ（目安26）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-orc_15_hound"></a>

### 猟犬使いオーク (orc_15_hound)

<img src="../../assets/images/monsters/families/orc_15_hound.webp" width="160" alt="猟犬使いオーク">

画像ID：monster_orc_15_hound。実ファイル：[assets/images/monsters/families/orc_15_hound.webp](../../assets/images/monsters/families/orc_15_hound.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：マーシュオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_15_hound)。

習性：なし。

設計上の役割：ぬかるみに足を取られた相手へ猟犬を放ちます。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 猟犬放ち (family_orc_15_hound)、MP0。ぬかるみに足を取られた相手へ猟犬を放ちます。 物理ダメージ（目安29）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-orc_15_ferry"></a>

### 渡し守オーク (orc_15_ferry)

<img src="../../assets/images/monsters/families/orc_15_ferry.webp" width="160" alt="渡し守オーク">

画像ID：monster_orc_15_ferry。実ファイル：[assets/images/monsters/families/orc_15_ferry.webp](../../assets/images/monsters/families/orc_15_ferry.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：マーシュオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_15_ferry)。

習性：なし。

設計上の役割：平底舟で仲間一人を別の列へ運びます。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 渡し舟 (family_orc_15_ferry)、MP0。平底舟で仲間一人を別の列へ運びます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-orc_15_doctor"></a>

### 泥医者オーク (orc_15_doctor)

<img src="../../assets/images/monsters/families/orc_15_doctor.webp" width="160" alt="泥医者オーク">

画像ID：monster_orc_15_doctor。実ファイル：[assets/images/monsters/families/orc_15_doctor.webp](../../assets/images/monsters/families/orc_15_doctor.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：マーシュオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_15_doctor)。

習性：なし。

設計上の役割：仲間を薬泥で包み、一手休ませてHPを回復します。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 薬泥包み (family_orc_15_doctor)、MP0。仲間を薬泥で包み、一手休ませてHPを回復します。 HPを回復（基礎回復量44、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-ogre_15_charger"></a>

### 突撃オーガ (ogre_15_charger)

<img src="../../assets/images/monsters/families/ogre_15_charger.webp" width="160" alt="突撃オーガ">

画像ID：monster_ogre_15_charger。実ファイル：[assets/images/monsters/families/ogre_15_charger.webp](../../assets/images/monsters/families/ogre_15_charger.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：レッドホーンオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_15_charger)。

習性：赤角。被弾で怒りが一段階上がり、攻撃が強くなる。最大三段階。

設計上の役割：狙った列に角を向け、角が真紅に染まると列を貫きます。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 赤角突進 (family_ogre_15_charger)、MP0。狙った列に角を向け、角が真紅に染まると列を貫きます。 物理ダメージ（目安15）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-ogre_15_brawler"></a>

### 喧嘩屋オーガ (ogre_15_brawler)

<img src="../../assets/images/monsters/families/ogre_15_brawler.webp" width="160" alt="喧嘩屋オーガ">

画像ID：monster_ogre_15_brawler。実ファイル：[assets/images/monsters/families/ogre_15_brawler.webp](../../assets/images/monsters/families/ogre_15_brawler.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：レッドホーンオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_15_brawler)。

習性：赤角。被弾で怒りが一段階上がり、攻撃が強くなる。最大三段階。

設計上の役割：蓄えた怒りを拳に込め、単体を攻撃して怒りを使い切る。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 怒り拳 (family_ogre_15_brawler)、MP0。蓄えた怒りを拳に込め、単体を攻撃して怒りを使い切る。 物理ダメージ（目安18）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-ogre_15_breaker"></a>

### 盾割りオーガ (ogre_15_breaker)

<img src="../../assets/images/monsters/families/ogre_15_breaker.webp" width="160" alt="盾割りオーガ">

画像ID：monster_ogre_15_breaker。実ファイル：[assets/images/monsters/families/ogre_15_breaker.webp](../../assets/images/monsters/families/ogre_15_breaker.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：レッドホーンオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_15_breaker)。

習性：赤角。被弾で怒りが一段階上がり、攻撃が強くなる。最大三段階。

設計上の役割：防御中の相手に蓄えた怒りを叩きつけます。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 怒角の盾割り (family_ogre_15_breaker)、MP0。防御中の相手に蓄えた怒りを叩きつけます。 物理ダメージ（目安29）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-ogre_15_firewalker"></a>

### 火渡りオーガ (ogre_15_firewalker)

<img src="../../assets/images/monsters/families/ogre_15_firewalker.webp" width="160" alt="火渡りオーガ">

画像ID：monster_ogre_15_firewalker。実ファイル：[assets/images/monsters/families/ogre_15_firewalker.webp](../../assets/images/monsters/families/ogre_15_firewalker.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：レッドホーンオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_15_firewalker)。

習性：赤角。被弾で怒りが一段階上がり、攻撃が強くなる。最大三段階。

習性：炎怒り。火属性攻撃でダメージを受けると、怒りが一気に三段階まで上がる。

設計上の役割：単体に炎の一撃を放ち、蓄えた怒りを使い切る。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 火渡り (family_ogre_15_firewalker)、MP0。単体に炎の一撃を放ち、蓄えた怒りを使い切る。 炎ダメージ（目安28）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-ogre_15_peacemaker"></a>

### なだめ屋オーガ (ogre_15_peacemaker)

<img src="../../assets/images/monsters/families/ogre_15_peacemaker.webp" width="160" alt="なだめ屋オーガ">

画像ID：monster_ogre_15_peacemaker。実ファイル：[assets/images/monsters/families/ogre_15_peacemaker.webp](../../assets/images/monsters/families/ogre_15_peacemaker.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：レッドホーンオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_15_peacemaker)。

習性：赤角。被弾で怒りが一段階上がり、攻撃が強くなる。最大三段階。

設計上の役割：同族をなだめ、鎮めた怒りに応じてHPを回復します。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 怒り鎮め (family_ogre_15_peacemaker)、MP0。同族をなだめ、鎮めた怒りに応じてHPを回復します。 HPを回復（基礎回復量44、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-goblin_20_heavyshield"></a>

### ゴブリン重盾兵 (goblin_20_heavyshield)

<img src="../../assets/images/monsters/families/goblin_20_heavyshield.webp" width="160" alt="ゴブリン重盾兵">

画像ID：monster_goblin_20_heavyshield。実ファイル：[assets/images/monsters/families/goblin_20_heavyshield.webp](../../assets/images/monsters/families/goblin_20_heavyshield.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：アイアンマスクゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_20_heavyshield)。

習性：なし。

設計上の役割：後列の味方と位置を入れ替え、その味方を重盾でかばいます。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 重盾交代 (family_goblin_20_heavyshield)、MP0。後列の味方と位置を入れ替え、その味方を重盾でかばいます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-goblin_20_double"></a>

### ゴブリン影武者 (goblin_20_double)

<img src="../../assets/images/monsters/families/goblin_20_double.webp" width="160" alt="ゴブリン影武者">

画像ID：monster_goblin_20_double。実ファイル：[assets/images/monsters/families/goblin_20_double.webp](../../assets/images/monsters/families/goblin_20_double.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：アイアンマスクゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_20_double)。

習性：なし。

設計上の役割：傷ついた仲間の鉄仮面をかぶり、攻撃を一度引き受けます。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 替え面 (family_goblin_20_double)、MP0。傷ついた仲間の鉄仮面をかぶり、攻撃を一度引き受けます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-goblin_20_chain"></a>

### ゴブリン鎖使い (goblin_20_chain)

<img src="../../assets/images/monsters/families/goblin_20_chain.webp" width="160" alt="ゴブリン鎖使い">

画像ID：monster_goblin_20_chain。実ファイル：[assets/images/monsters/families/goblin_20_chain.webp](../../assets/images/monsters/families/goblin_20_chain.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：アイアンマスクゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_20_chain)。

習性：なし。

設計上の役割：相手二人を鎖で結び、一人が列を移るともう一人も引きずります。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 双鉤鎖 (family_goblin_20_chain)、MP0。相手二人を鎖で結び、一人が列を移るともう一人も引きずります。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-goblin_20_maskmaker"></a>

### ゴブリン仮面職人 (goblin_20_maskmaker)

<img src="../../assets/images/monsters/families/goblin_20_maskmaker.webp" width="160" alt="ゴブリン仮面職人">

画像ID：monster_goblin_20_maskmaker。実ファイル：[assets/images/monsters/families/goblin_20_maskmaker.webp](../../assets/images/monsters/families/goblin_20_maskmaker.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：アイアンマスクゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_20_maskmaker)。

習性：なし。

設計上の役割：割れた鉄仮面を直して影武者を再び働かせます。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 仮面修繕 (family_goblin_20_maskmaker)、MP0。割れた鉄仮面を直して影武者を再び働かせます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-goblin_20_cadence"></a>

### ゴブリン鼓手 (goblin_20_cadence)

<img src="../../assets/images/monsters/families/goblin_20_cadence.webp" width="160" alt="ゴブリン鼓手">

画像ID：monster_goblin_20_cadence。実ファイル：[assets/images/monsters/families/goblin_20_cadence.webp](../../assets/images/monsters/families/goblin_20_cadence.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：アイアンマスクゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_20_cadence)。

習性：なし。

設計上の役割：陣太鼓に合わせて味方の前後列を入れ替えます。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 陣替え太鼓 (family_goblin_20_cadence)、MP0。陣太鼓に合わせて味方の前後列を入れ替えます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-orc_20_greatshield"></a>

### 大盾オーク (orc_20_greatshield)

<img src="../../assets/images/monsters/families/orc_20_greatshield.webp" width="160" alt="大盾オーク">

画像ID：monster_orc_20_greatshield。実ファイル：[assets/images/monsters/families/orc_20_greatshield.webp](../../assets/images/monsters/families/orc_20_greatshield.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：ブラックプレートオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_20_greatshield)。

習性：なし。

設計上の役割：盾を据え、その列へ向かう最初の一撃を止めます。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 大盾設置 (family_orc_20_greatshield)、MP0。盾を据え、その列へ向かう最初の一撃を止めます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-orc_20_ram"></a>

### 破城槌オーク (orc_20_ram)

<img src="../../assets/images/monsters/families/orc_20_ram.webp" width="160" alt="破城槌オーク">

画像ID：monster_orc_20_ram。実ファイル：[assets/images/monsters/families/orc_20_ram.webp](../../assets/images/monsters/families/orc_20_ram.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：ブラックプレートオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_20_ram)。

習性：なし。

設計上の役割：一手助走し、一列の防御を崩して打ちます。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 破城突進 (family_orc_20_ram)、MP0。一手助走し、一列の防御を崩して打ちます。 物理ダメージ（目安20）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-orc_20_axe"></a>

### 戦斧オーク (orc_20_axe)

<img src="../../assets/images/monsters/families/orc_20_axe.webp" width="160" alt="戦斧オーク">

画像ID：monster_orc_20_axe。実ファイル：[assets/images/monsters/families/orc_20_axe.webp](../../assets/images/monsters/families/orc_20_axe.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：ブラックプレートオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_20_axe)。

習性：なし。

設計上の役割：守りを崩された相手に限り、戦斧を二度振り下ろします。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 戦斧連断 (family_orc_20_axe)、MP0。守りを崩された相手に限り、戦斧を二度振り下ろします。 物理ダメージ（目安37）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-orc_20_armorer"></a>

### 甲冑師オーク (orc_20_armorer)

<img src="../../assets/images/monsters/families/orc_20_armorer.webp" width="160" alt="甲冑師オーク">

画像ID：monster_orc_20_armorer。実ファイル：[assets/images/monsters/families/orc_20_armorer.webp](../../assets/images/monsters/families/orc_20_armorer.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：ブラックプレートオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_20_armorer)。

習性：なし。

設計上の役割：装甲を締め直し、味方の崩れた守りを回復します。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 装甲修理 (family_orc_20_armorer)、MP0。装甲を締め直し、味方の崩れた守りを回復します。 鉱脈の補強を付与（防御 ×1.3 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-orc_20_marshal"></a>

### オーク督戦官 (orc_20_marshal)

<img src="../../assets/images/monsters/families/orc_20_marshal.webp" width="160" alt="オーク督戦官">

画像ID：monster_orc_20_marshal。実ファイル：[assets/images/monsters/families/orc_20_marshal.webp](../../assets/images/monsters/families/orc_20_marshal.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：ブラックプレートオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_20_marshal)。

習性：なし。

設計上の役割：まだ行動していない兵を選び、その場で手番を取らせます。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 督戦 (family_orc_20_marshal)、MP0。まだ行動していない兵を選び、その場で手番を取らせます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-ogre_20_twinclubs"></a>

### 双棍オーガ (ogre_20_twinclubs)

<img src="../../assets/images/monsters/families/ogre_20_twinclubs.webp" width="160" alt="双棍オーガ">

画像ID：monster_ogre_20_twinclubs。実ファイル：[assets/images/monsters/families/ogre_20_twinclubs.webp](../../assets/images/monsters/families/ogre_20_twinclubs.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：黄土オーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_20_twinclubs)。

習性：なし。

設計上の役割：左の小振りと右の強打を同じ相手へ重ねます。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 左右打ち (family_ogre_20_twinclubs)、MP0。左の小振りと右の強打を同じ相手へ重ねます。 物理ダメージ（目安23）。続いて物理ダメージ（目安37）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-ogre_20_warden"></a>

### 双頭門衛オーガ (ogre_20_warden)

<img src="../../assets/images/monsters/families/ogre_20_warden.webp" width="160" alt="双頭門衛オーガ">

画像ID：monster_ogre_20_warden。実ファイル：[assets/images/monsters/families/ogre_20_warden.webp](../../assets/images/monsters/families/ogre_20_warden.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：黄土オーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_20_warden)。

習性：なし。

設計上の役割：片方の頭が敵をにらみ、もう片方が後方を見張ります。いちばん後ろの仲間への一撃を門扉の盾で受けます。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 双頭警戒 (family_ogre_20_warden)、MP0。片方の頭が敵をにらみ、もう片方が後方を見張ります。いちばん後ろの仲間への一撃を門扉の盾で受けます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-ogre_20_hex"></a>

### 呪い師オーガ (ogre_20_hex)

<img src="../../assets/images/monsters/families/ogre_20_hex.webp" width="160" alt="呪い師オーガ">

画像ID：monster_ogre_20_hex。実ファイル：[assets/images/monsters/families/ogre_20_hex.webp](../../assets/images/monsters/families/ogre_20_hex.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：黄土オーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_20_hex)。

習性：詠唱反撃。溜め動作中に探索隊員からダメージを受けると、その相手に通常攻撃で反撃する。

設計上の役割：棘杖に呪い紐を結び、次の手番に相手を呪う。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 結び呪い (family_ogre_20_hex)、MP0。棘杖に呪い紐を結び、次の手番に相手を呪う。 命中時100%で帰らぬ呪いLv1を付与（巡の終わりにHP−4、巡の終わりにMP−4、移動1歩でHP−2、移動1歩でMP−2）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-ogre_20_quarrel"></a>

### 灰撒きオーガ (ogre_20_quarrel)

<img src="../../assets/images/monsters/families/ogre_20_ashsack.webp" width="160" alt="灰撒きオーガ">

画像ID：monster_ogre_20_quarrel。実ファイル：[assets/images/monsters/families/ogre_20_ashsack.webp](../../assets/images/monsters/families/ogre_20_ashsack.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：黄土オーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_20_quarrel)。

習性：なし。

設計上の役割：最初の手番に、相手がいる最前列へ袋の灰を一度だけ撒いて「くらやみ」にします。袋が空になると通常攻撃に切り替えます。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 灰かぶせ (family_ogre_20_quarrel)、MP0。最初の手番に、相手がいる最前列へ袋の灰を一度だけ撒いて「くらやみ」にします。袋が空になると通常攻撃に切り替えます。 命中時100%でくらやみLv1を付与（命中率×0.5、再付与で1段階上昇、最大Lv3）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-ogre_20_singer"></a>

### 歌い手オーガ (ogre_20_singer)

<img src="../../assets/images/monsters/families/ogre_20_singer.webp" width="160" alt="歌い手オーガ">

画像ID：monster_ogre_20_singer。実ファイル：[assets/images/monsters/families/ogre_20_singer.webp](../../assets/images/monsters/families/ogre_20_singer.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：黄土オーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_20_singer)。

習性：なし。

設計上の役割：傷ついた仲間がいると竪琴を爪弾き、次の手番に独唱で味方全員のHPを回復します。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 癒やしの独唱 (family_ogre_20_singer)、MP0。傷ついた仲間がいると竪琴を爪弾き、次の手番に独唱で味方全員のHPを回復します。 HPを回復（基礎回復量26、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-goblin_25_king"></a>

### ゴブリン小王 (goblin_25_king)

<img src="../../assets/images/monsters/families/goblin_25_king.webp" width="160" alt="ゴブリン小王">

画像ID：monster_goblin_25_king。実ファイル：[assets/images/monsters/families/goblin_25_king.webp](../../assets/images/monsters/families/goblin_25_king.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：クラウンゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_25_king)。

習性：なし。

設計上の役割：王冠を掲げ、配下一人に追加行動を命じます。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 小王の号令 (family_goblin_25_king)、MP0。王冠を掲げ、配下一人に追加行動を命じます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-goblin_25_guard"></a>

### ゴブリン近衛兵 (goblin_25_guard)

<img src="../../assets/images/monsters/families/goblin_25_guard.webp" width="160" alt="ゴブリン近衛兵">

画像ID：monster_goblin_25_guard。実ファイル：[assets/images/monsters/families/goblin_25_guard.webp](../../assets/images/monsters/families/goblin_25_guard.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：クラウンゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_25_guard)。

習性：なし。

設計上の役割：今の王冠の持ち主を狙った攻撃を肩代わりします。

基礎能力：HP 213 / MP 3 / STR 40 / VIT 20 / AGI 13 / INT 22。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 王冠護衛 (family_goblin_25_guard)、MP0。今の王冠の持ち主を狙った攻撃を肩代わりします。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安35）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-goblin_25_herald"></a>

### ゴブリン伝令兵 (goblin_25_herald)

<img src="../../assets/images/monsters/families/goblin_25_herald.webp" width="160" alt="ゴブリン伝令兵">

画像ID：monster_goblin_25_herald。実ファイル：[assets/images/monsters/families/goblin_25_herald.webp](../../assets/images/monsters/families/goblin_25_herald.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：クラウンゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_25_herald)。

習性：なし。

設計上の役割：小王の直近の号令を別の兵にも伝え、続けて行動させます。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 号令伝達 (family_goblin_25_herald)、MP0。小王の直近の号令を別の兵にも伝え、続けて行動させます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-goblin_25_jester"></a>

### ゴブリン道化師 (goblin_25_jester)

<img src="../../assets/images/monsters/families/goblin_25_jester.webp" width="160" alt="ゴブリン道化師">

画像ID：monster_goblin_25_jester。実ファイル：[assets/images/monsters/families/goblin_25_jester.webp](../../assets/images/monsters/families/goblin_25_jester.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：クラウンゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_25_jester)。

習性：なし。

設計上の役割：偽の王冠で、近衛兵の護衛先を一時的に自分へ移します。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 偽の戴冠 (family_goblin_25_jester)、MP0。偽の王冠で、近衛兵の護衛先を一時的に自分へ移します。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-goblin_25_steward"></a>

### ゴブリン侍従長 (goblin_25_steward)

<img src="../../assets/images/monsters/families/goblin_25_steward.webp" width="160" alt="ゴブリン侍従長">

画像ID：monster_goblin_25_steward。実ファイル：[assets/images/monsters/families/goblin_25_steward.webp](../../assets/images/monsters/families/goblin_25_steward.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：クラウンゴブリン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/goblin/goblin_25_steward)。

習性：なし。

設計上の役割：王が倒れると冠を生き残った兵に渡し、新王に号令を引き継がせます。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 王冠継承 (family_goblin_25_steward)、MP0。王が倒れると冠を生き残った兵に渡し、新王に号令を引き継がせます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-orc_25_bonemask"></a>

### 骨面戦士オーク (orc_25_bonemask)

<img src="../../assets/images/monsters/families/orc_25_bonemask.webp" width="160" alt="骨面戦士オーク">

画像ID：monster_orc_25_bonemask。実ファイル：[assets/images/monsters/families/orc_25_bonemask.webp](../../assets/images/monsters/families/orc_25_bonemask.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：アンセストラルオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_25_bonemask)。

習性：なし。

設計上の役割：最初に倒れた仲間の攻撃技を継ぎ、その後も使い続けます。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 戦技継承 (family_orc_25_bonemask)、MP0。最初に倒れた仲間の攻撃技を継ぎ、その後も使い続けます。 物理ダメージ（目安29）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-orc_25_grave"></a>

### 墓守オーク (orc_25_grave)

<img src="../../assets/images/monsters/families/orc_25_grave.webp" width="160" alt="墓守オーク">

画像ID：monster_orc_25_grave。実ファイル：[assets/images/monsters/families/orc_25_grave.webp](../../assets/images/monsters/families/orc_25_grave.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：アンセストラルオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_25_grave)。

習性：なし。

設計上の役割：倒れた仲間に骨杭を立て、生き残った一人の防御を固めます。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 骨杭の守り (family_orc_25_grave)、MP0。倒れた仲間に骨杭を立て、生き残った一人の防御を固めます。 鉱脈の補強を付与（防御 ×1.3 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-orc_25_poet"></a>

### 戦詩人オーク (orc_25_poet)

<img src="../../assets/images/monsters/families/orc_25_poet.webp" width="160" alt="戦詩人オーク">

画像ID：monster_orc_25_poet。実ファイル：[assets/images/monsters/families/orc_25_poet.webp](../../assets/images/monsters/families/orc_25_poet.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：アンセストラルオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_25_poet)。

習性：なし。

設計上の役割：倒れた仲間が最後に放った大技を一度だけ再現します。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 最期の武勲 (family_orc_25_poet)、MP0。倒れた仲間が最後に放った大技を一度だけ再現します。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-orc_25_spirit"></a>

### 魂呼びオーク (orc_25_spirit)

<img src="../../assets/images/monsters/families/orc_25_spirit.webp" width="160" alt="魂呼びオーク">

画像ID：monster_orc_25_spirit。実ファイル：[assets/images/monsters/families/orc_25_spirit.webp](../../assets/images/monsters/families/orc_25_spirit.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：アンセストラルオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_25_spirit)。

習性：なし。

設計上の役割：戦死者の霊を呼び、最後の攻撃を一度だけさせます。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 魂呼び (family_orc_25_spirit)、MP0。戦死者の霊を呼び、最後の攻撃を一度だけさせます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-orc_25_chief"></a>

### オーク族長 (orc_25_chief)

<img src="../../assets/images/monsters/families/orc_25_chief.webp" width="160" alt="オーク族長">

画像ID：monster_orc_25_chief。実ファイル：[assets/images/monsters/families/orc_25_chief.webp](../../assets/images/monsters/families/orc_25_chief.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：アンセストラルオーク。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/orc/orc_25_chief)。

習性：大斧継承。開戦時にオークの仲間一体を後継者に指名する。自身が倒れると、その仲間の攻撃が強くなる。

設計上の役割：敵1体に大斧を振り下ろす。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 族長の大斧 (family_orc_25_chief)、MP0。敵1体に大斧を振り下ろす。 物理ダメージ（目安47）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-ogre_25_summit"></a>

### 峰砕きオーガ (ogre_25_summit)

<img src="../../assets/images/monsters/families/ogre_25_summit.webp" width="160" alt="峰砕きオーガ">

画像ID：monster_ogre_25_summit。実ファイル：[assets/images/monsters/families/ogre_25_summit.webp](../../assets/images/monsters/families/ogre_25_summit.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ハイランドオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_25_summit)。

習性：なし。

設計上の役割：地面にひびを入れ、次の手番に予告した列の足場を砕きます。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 峰砕き (family_ogre_25_summit)、MP0。地面にひびを入れ、次の手番に予告した列の足場を砕きます。 物理ダメージ（目安25）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-ogre_25_bridge"></a>

### 橋大工オーガ (ogre_25_bridge)

<img src="../../assets/images/monsters/families/ogre_25_bridge.webp" width="160" alt="橋大工オーガ">

画像ID：monster_ogre_25_bridge。実ファイル：[assets/images/monsters/families/ogre_25_bridge.webp](../../assets/images/monsters/families/ogre_25_bridge.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ハイランドオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_25_bridge)。

習性：なし。

設計上の役割：大木を渡し、続く仲間一人を敵後列へ攻め込ませます。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 丸太橋 (family_ogre_25_bridge)、MP0。大木を渡し、続く仲間一人を敵後列へ攻め込ませます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-ogre_25_avalanche"></a>

### 雪崩呼びオーガ (ogre_25_avalanche)

<img src="../../assets/images/monsters/families/ogre_25_avalanche.webp" width="160" alt="雪崩呼びオーガ">

画像ID：monster_ogre_25_avalanche。実ファイル：[assets/images/monsters/families/ogre_25_avalanche.webp](../../assets/images/monsters/families/ogre_25_avalanche.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ハイランドオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_25_avalanche)。

習性：なし。

設計上の役割：小石の落ちた列へ、次の手番に岩雪崩を起こします。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 岩雪崩 (family_ogre_25_avalanche)、MP0。小石の落ちた列へ、次の手番に岩雪崩を起こします。 物理ダメージ（目安25）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-ogre_25_greatbell"></a>

### 大鐘守オーガ (ogre_25_greatbell)

<img src="../../assets/images/monsters/families/ogre_25_greatbell.webp" width="160" alt="大鐘守オーガ">

画像ID：monster_ogre_25_greatbell。実ファイル：[assets/images/monsters/families/ogre_25_greatbell.webp](../../assets/images/monsters/families/ogre_25_greatbell.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ハイランドオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_25_greatbell)。

習性：なし。

設計上の役割：二度の予鈴のあと、防御を構えなかった全員を転倒させます。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 山鐘三打 (family_ogre_25_greatbell)、MP0。二度の予鈴のあと、防御を構えなかった全員を転倒させます。 命中時100%でスタンさせ、行動機会を1回失わせる。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-ogre_25_mountainking"></a>

### 山王オーガ (ogre_25_mountainking)

<img src="../../assets/images/monsters/families/ogre_25_mountainking.webp" width="160" alt="山王オーガ">

画像ID：monster_ogre_25_mountainking。実ファイル：[assets/images/monsters/families/ogre_25_mountainking.webp](../../assets/images/monsters/families/ogre_25_mountainking.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ハイランドオーガ。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/ogre/ogre_25_mountainking)。

習性：片足立ち。溜め動作中にダメージを受けると構えが崩れ、自分が一手スタンする。

設計上の役割：片足を上げ、次の手番に一列を踏みつける。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 山王踏み (family_ogre_25_mountainking)、MP0。片足を上げ、次の手番に一列を踏みつける。 物理ダメージ（目安25）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-stone_beetle"></a>

### 石虫 (stone_beetle)

<img src="../../assets/images/monsters/stone_beetle.webp" width="160" alt="石虫">

画像ID：monster_stone_beetle。実ファイル：[assets/images/monsters/stone_beetle.webp](../../assets/images/monsters/stone_beetle.webp)。
画像共有：他の敵定義との共有なし。

外見：平たい背中を覆う灰色の石板に、黄土色の鉱脈が一本走っています。短い六本脚の先には、岩場を踏ん張る鉤爪があります。

習性：なし。

設計上の役割：奇数ラウンドは脚を引っ込めて防御し、偶数ラウンドは岩殻突進で敵1体を狙います。石の殻は物理に強く、氷に弱いです。

基礎能力：HP 69 / MP 4 / STR 12 / VIT 14 / AGI 5 / INT 8。報酬：6G / 32EXP。
宝箱：青石の護符 1個 / 3.125％。
属性倍率：物理 0.85 / 氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度20、奇数ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 岩殻突進 (stone_beetle_charge)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安10）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安7）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下6〜14階。

<a id="monster-soot_beetle"></a>

### 煤虫 (soot_beetle)

<img src="../../assets/images/monsters/soot_beetle.webp" width="160" alt="煤虫">

画像ID：monster_soot_beetle。実ファイル：[assets/images/monsters/soot_beetle.webp](../../assets/images/monsters/soot_beetle.webp)。
画像共有：他の敵定義との共有なし。

外見：細長い黒い翅に灰色の筋が通り、橙色の小さな目が光ります。後脚の毛束には細かい煤がたまっています。

習性：なし。

設計上の役割：探索隊の1人に突撃して物理ダメージを与え、生き残った対象にくらやみを確実に1段階付与して自爆する。 水に弱い。

基礎能力：HP 45 / MP 3 / STR 12 / VIT 6 / AGI 7 / INT 6。報酬：4G / 32EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：水 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 煤の自爆突撃 (soot_beetle_dust)、MP0。優先度20、条件なし、対象は探索隊の生存者からランダムに1人。探索隊の1人に突撃して物理ダメージを与え、生き残った対象にくらやみを確実に1段階付与して自爆する。 物理ダメージ（目安7）。続いて命中時100%でくらやみLv1を付与（命中率×0.5、再付与で1段階上昇、最大Lv3）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安7）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下4〜9階。

<a id="monster-skeleton_5_blades"></a>

### スケルトン剣士 (skeleton_5_blades)

<img src="../../assets/images/monsters/families/skeleton_5_blades.webp" width="160" alt="スケルトン剣士">

画像ID：monster_skeleton_5_blades。実ファイル：[assets/images/monsters/families/skeleton_5_blades.webp](../../assets/images/monsters/families/skeleton_5_blades.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：スケルトン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_5_blades)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：ときどき剣腕が外れ、次の手番に逆手で剣腕ごと強打する。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 腕ごと強打 (family_skeleton_5_blades)、MP0。ときどき剣腕が外れ、次の手番に逆手で剣腕ごと強打する。 物理ダメージ（目安8）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜9階。

<a id="monster-skeleton_5_buckler"></a>

### スケルトン盾兵 (skeleton_5_buckler)

<img src="../../assets/images/monsters/families/skeleton_5_buckler.webp" width="160" alt="スケルトン盾兵">

画像ID：monster_skeleton_5_buckler。実ファイル：[assets/images/monsters/families/skeleton_5_buckler.webp](../../assets/images/monsters/families/skeleton_5_buckler.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：スケルトン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_5_buckler)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

習性：もろい盾腕。防御を崩されると盾腕が外れる。骨拾いに直してもらうまで盾腕で防御できない。

設計上の役割：盾腕で防御し、偶数巡か盾腕を失っている間は通常攻撃する。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 盾腕の構え (family_skeleton_5_buckler)、MP0。盾腕で防御し、偶数巡か盾腕を失っている間は通常攻撃する。 次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜9階。

<a id="monster-skeleton_5_ribbow"></a>

### スケルトン弓兵 (skeleton_5_ribbow)

<img src="../../assets/images/monsters/families/skeleton_5_ribbow.webp" width="160" alt="スケルトン弓兵">

画像ID：monster_skeleton_5_ribbow。実ファイル：[assets/images/monsters/families/skeleton_5_ribbow.webp](../../assets/images/monsters/families/skeleton_5_ribbow.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：スケルトン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_5_ribbow)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：後列へ肋骨を射る。三本までは射るたびに物理防御が落ちる。

基礎能力：HP 53 / MP 3 / STR 13 / VIT 6 / AGI 8 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 肋骨矢 (family_skeleton_5_ribbow)、MP0。後列へ肋骨を射る。三本までは射るたびに物理防御が落ちる。 投射攻撃。物理ダメージ（目安8）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜9階。

<a id="monster-skeleton_5_skullshot"></a>

### 髑髏投げ (skeleton_5_skullshot)

<img src="../../assets/images/monsters/families/skeleton_5_skullshot.webp" width="160" alt="髑髏投げ">

画像ID：monster_skeleton_5_skullshot。実ファイル：[assets/images/monsters/families/skeleton_5_skullshot.webp](../../assets/images/monsters/families/skeleton_5_skullshot.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：スケルトン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_5_skullshot)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：自分の頭を後衛へ投げる。頭を拾い直すまで命中が下がる。

基礎能力：HP 53 / MP 3 / STR 13 / VIT 6 / AGI 8 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 髑髏投げ (family_skeleton_5_skullshot)、MP0。自分の頭を後衛へ投げる。頭を拾い直すまで命中が下がる。 投射攻撃。物理ダメージ（目安8）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜9階。

<a id="monster-skeleton_5_collector"></a>

### 骨拾い (skeleton_5_collector)

<img src="../../assets/images/monsters/families/skeleton_5_collector.webp" width="160" alt="骨拾い">

画像ID：monster_skeleton_5_collector。実ファイル：[assets/images/monsters/families/skeleton_5_collector.webp](../../assets/images/monsters/families/skeleton_5_collector.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：スケルトン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_5_collector)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：外れた骨を回収し、仲間の盾腕、頭、肋骨を修理する。

基礎能力：HP 53 / MP 3 / STR 13 / VIT 6 / AGI 8 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 骨拾い (family_skeleton_5_collector)、MP0。外れた骨を回収し、仲間の盾腕、頭、肋骨を修理する。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜9階。

<a id="monster-skeleton_10_rustwall"></a>

### 赤錆番兵 (skeleton_10_rustwall)

<img src="../../assets/images/monsters/families/skeleton_10_rustwall.webp" width="160" alt="赤錆番兵">

画像ID：monster_skeleton_10_rustwall。実ファイル：[assets/images/monsters/families/skeleton_10_rustwall.webp](../../assets/images/monsters/families/skeleton_10_rustwall.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ラストボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_10_rustwall)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

習性：盾の割り込み。防御中、自分と同じ列か後ろにいる仲間を狙った単体攻撃を引き受ける。

習性：錆盾倒し。防御を崩されると、後ろの列にいる仲間一体もスタンする。

設計上の役割：二巡は防御し、三巡目は通常攻撃する。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 錆盾の構え (family_skeleton_10_rustwall)、MP0。二巡は防御し、三巡目は通常攻撃する。 次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-skeleton_10_chainpull"></a>

### 鎖引き骸骨 (skeleton_10_chainpull)

<img src="../../assets/images/monsters/families/skeleton_10_chainpull.webp" width="160" alt="鎖引き骸骨">

画像ID：monster_skeleton_10_chainpull。実ファイル：[assets/images/monsters/families/skeleton_10_chainpull.webp](../../assets/images/monsters/families/skeleton_10_chainpull.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ラストボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_10_chainpull)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：後列に鎖をかけ、次の手番で前列へ引く。スタンすると鎖が外れる。

基礎能力：HP 93 / MP 3 / STR 20 / VIT 10 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鎖の引き寄せ (family_skeleton_10_chainpull)、MP0。後列に鎖をかけ、次の手番で前列へ引く。スタンすると鎖が外れる。 物理ダメージ（目安15）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-skeleton_10_rustpike"></a>

### 錆槍兵 (skeleton_10_rustpike)

<img src="../../assets/images/monsters/families/skeleton_10_rustpike.webp" width="160" alt="錆槍兵">

画像ID：monster_skeleton_10_rustpike。実ファイル：[assets/images/monsters/families/skeleton_10_rustpike.webp](../../assets/images/monsters/families/skeleton_10_rustpike.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ラストボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_10_rustpike)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：自分より前に防御中の仲間がいると、その後ろから強打する。

基礎能力：HP 93 / MP 3 / STR 20 / VIT 10 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 盾越し突き (family_skeleton_10_rustpike)、MP0。自分より前に防御中の仲間がいると、その後ろから強打する。 物理ダメージ（目安24）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-skeleton_10_headless"></a>

### 首なし斧兵 (skeleton_10_headless)

<img src="../../assets/images/monsters/families/skeleton_10_headless.webp" width="160" alt="首なし斧兵">

画像ID：monster_skeleton_10_headless。実ファイル：[assets/images/monsters/families/skeleton_10_headless.webp](../../assets/images/monsters/families/skeleton_10_headless.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ラストボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_10_headless)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：最後に移動した相手を優先して斧を振るう。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 足音割り (family_skeleton_10_headless)、MP0。最後に移動した相手を優先して斧を振るう。 物理ダメージ（目安18）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-skeleton_10_keyring"></a>

### 鍵束番兵 (skeleton_10_keyring)

<img src="../../assets/images/monsters/families/skeleton_10_keyring.webp" width="160" alt="鍵束番兵">

画像ID：monster_skeleton_10_keyring。実ファイル：[assets/images/monsters/families/skeleton_10_keyring.webp](../../assets/images/monsters/families/skeleton_10_keyring.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：ラストボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_10_keyring)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：一戦に一度、鍵束を鳴らして赤錆番兵を一体呼ぶ。その後は持ち場で防御する。

基礎能力：HP 93 / MP 3 / STR 20 / VIT 10 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 巡回兵招集 (family_skeleton_10_keyring)、MP0。一戦に一度、鍵束を鳴らして赤錆番兵を一体呼ぶ。その後は持ち場で防御する。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜14階。

<a id="monster-skeleton_15_remnant"></a>

### 納骨堂残骸兵 (skeleton_15_remnant)

<img src="../../assets/images/monsters/families/skeleton_15_remnant.webp" width="160" alt="納骨堂残骸兵">

画像ID：monster_skeleton_15_remnant。実ファイル：[assets/images/monsters/families/skeleton_15_remnant.webp](../../assets/images/monsters/families/skeleton_15_remnant.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：グレイブボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_15_remnant)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：弱った相手を優先して打つ。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 骨打ち (family_skeleton_15_remnant)、MP0。弱った相手を優先して打つ。 物理ダメージ（目安18）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-skeleton_15_coffin"></a>

### 棺担ぎ (skeleton_15_coffin)

<img src="../../assets/images/monsters/families/skeleton_15_coffin.webp" width="160" alt="棺担ぎ">

画像ID：monster_skeleton_15_coffin。実ファイル：[assets/images/monsters/families/skeleton_15_coffin.webp](../../assets/images/monsters/families/skeleton_15_coffin.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：グレイブボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_15_coffin)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：仮死の骨を棺に収め、次の手番に組み直す。棺を閉じる前に倒すか鎮魂すれば阻止できる。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 棺収め (family_skeleton_15_coffin)、MP0。仮死の骨を棺に収め、次の手番に組み直す。棺を閉じる前に倒すか鎮魂すれば阻止できる。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-skeleton_15_stitcher"></a>

### 骨継ぎ師 (skeleton_15_stitcher)

<img src="../../assets/images/monsters/families/skeleton_15_stitcher.webp" width="160" alt="骨継ぎ師">

画像ID：monster_skeleton_15_stitcher。実ファイル：[assets/images/monsters/families/skeleton_15_stitcher.webp](../../assets/images/monsters/families/skeleton_15_stitcher.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：グレイブボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_15_stitcher)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：仮死の仲間二体を一体に継ぐ。片方が全快して強くなり、もう片方は復活を失う。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 骨継ぎ (family_skeleton_15_stitcher)、MP0。仮死の仲間二体を一体に継ぐ。片方が全快して強くなり、もう片方は復活を失う。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-skeleton_15_bell"></a>

### 墓鐘打ち (skeleton_15_bell)

<img src="../../assets/images/monsters/families/skeleton_15_bell.webp" width="160" alt="墓鐘打ち">

画像ID：monster_skeleton_15_bell。実ファイル：[assets/images/monsters/families/skeleton_15_bell.webp](../../assets/images/monsters/families/skeleton_15_bell.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：グレイブボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_15_bell)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：一回の仮死につき一度、残骸の腕を動かす。弓なら射撃、鎖なら引き寄せを行う。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 墓鐘 (family_skeleton_15_bell)、MP0。一回の仮死につき一度、残骸の腕を動かす。弓なら射撃、鎖なら引き寄せを行う。 物理ダメージ（目安14）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-skeleton_15_lantern"></a>

### 墓守灯兵 (skeleton_15_lantern)

<img src="../../assets/images/monsters/families/skeleton_15_lantern.webp" width="160" alt="墓守灯兵">

画像ID：monster_skeleton_15_lantern。実ファイル：[assets/images/monsters/families/skeleton_15_lantern.webp](../../assets/images/monsters/families/skeleton_15_lantern.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：グレイブボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_15_lantern)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：仮死の仲間を照らす。灯兵が次に動くと、その仲間を早く復活させる。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 墓守灯 (family_skeleton_15_lantern)、MP0。仮死の仲間を照らす。灯兵が次に動くと、その仲間を早く復活させる。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜19階。

<a id="monster-skeleton_20_fourarms"></a>

### 四腕剣士 (skeleton_20_fourarms)

<img src="../../assets/images/monsters/families/skeleton_20_fourarms.webp" width="160" alt="四腕剣士">

画像ID：monster_skeleton_20_fourarms。実ファイル：[assets/images/monsters/families/skeleton_20_fourarms.webp](../../assets/images/monsters/families/skeleton_20_fourarms.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：キメラボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_20_fourarms)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：四本の腕で連撃する。HPが四分の一減るたびに攻撃回数が減る。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 四腕連斬 (family_skeleton_20_fourarms)、MP0。四本の腕で連撃する。HPが四分の一減るたびに攻撃回数が減る。 物理ダメージ（目安19）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-skeleton_20_centipede"></a>

### 百足槍兵 (skeleton_20_centipede)

<img src="../../assets/images/monsters/families/skeleton_20_centipede.webp" width="160" alt="百足槍兵">

画像ID：monster_skeleton_20_centipede。実ファイル：[assets/images/monsters/families/skeleton_20_centipede.webp](../../assets/images/monsters/families/skeleton_20_centipede.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：キメラボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_20_centipede)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：胴を縮めた次の手番に、前列から後列まで各列一人を槍で貫く。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 百足貫き (family_skeleton_20_centipede)、MP0。胴を縮めた次の手番に、前列から後列まで各列一人を槍で貫く。 物理ダメージ（目安28）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-skeleton_20_bullshield"></a>

### 角盾獣 (skeleton_20_bullshield)

<img src="../../assets/images/monsters/families/skeleton_20_bullshield.webp" width="160" alt="角盾獣">

画像ID：monster_skeleton_20_bullshield。実ファイル：[assets/images/monsters/families/skeleton_20_bullshield.webp](../../assets/images/monsters/families/skeleton_20_bullshield.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：キメラボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_20_bullshield)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

習性：盾の割り込み。防御中、自分と同じ列か後ろにいる仲間を狙った単体攻撃を引き受ける。

設計上の役割：盾を構え、次の手番に角で相手を一列押し戻す。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：10G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 角盾の構え (family_skeleton_20_bullshield)、MP0。盾を構え、次の手番に角で相手を一列押し戻す。 次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-skeleton_20_wingbow"></a>

### 翼骨射手 (skeleton_20_wingbow)

<img src="../../assets/images/monsters/families/skeleton_20_wingbow.webp" width="160" alt="翼骨射手">

画像ID：monster_skeleton_20_wingbow。実ファイル：[assets/images/monsters/families/skeleton_20_wingbow.webp](../../assets/images/monsters/families/skeleton_20_wingbow.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：キメラボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_20_wingbow)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：翼で矢を射ち、翼を組み直して前列と後列を行き来する。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 翼骨矢 (family_skeleton_20_wingbow)、MP0。翼で矢を射ち、翼を組み直して前列と後列を行き来する。 投射攻撃。物理ダメージ（目安28）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-skeleton_20_twoheads"></a>

### 双頭呪術師 (skeleton_20_twoheads)

<img src="../../assets/images/monsters/families/skeleton_20_twoheads.webp" width="160" alt="双頭呪術師">

画像ID：monster_skeleton_20_twoheads。実ファイル：[assets/images/monsters/families/skeleton_20_twoheads.webp](../../assets/images/monsters/families/skeleton_20_twoheads.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：キメラボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_20_twoheads)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：光った頭が次の手番に火か氷を放つ。HP半分以下で氷の頭が落ちる。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 双頭詠唱 (family_skeleton_20_twoheads)、MP0。光った頭が次の手番に火か氷を放つ。HP半分以下で氷の頭が落ちる。 火の頭：魔力40%＋炎60%ダメージ（目安32）。 氷の頭：魔力40%＋氷60%ダメージ（目安32）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階。

<a id="monster-skeleton_25_royalguard"></a>

### 白骨近衛 (skeleton_25_royalguard)

<img src="../../assets/images/monsters/families/skeleton_25_royalguard.webp" width="160" alt="白骨近衛">

画像ID：monster_skeleton_25_royalguard。実ファイル：[assets/images/monsters/families/skeleton_25_royalguard.webp](../../assets/images/monsters/families/skeleton_25_royalguard.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ロイヤルボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_25_royalguard)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

習性：王冠守護。防御中、骸骨の王冠を持つ仲間を狙った単体攻撃を引き受ける。

設計上の役割：王冠をかぶった仲間がいる間は防御し、単独では通常攻撃する。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 近衛の構え (family_skeleton_25_royalguard)、MP0。王冠をかぶった仲間がいる間は防御し、単独では通常攻撃する。 次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-skeleton_25_standard"></a>

### 弔旗騎士 (skeleton_25_standard)

<img src="../../assets/images/monsters/families/skeleton_25_standard.webp" width="160" alt="弔旗騎士">

画像ID：monster_skeleton_25_standard。実ファイル：[assets/images/monsters/families/skeleton_25_standard.webp](../../assets/images/monsters/families/skeleton_25_standard.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ロイヤルボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_25_standard)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：黒旗を掲げ、次の手番に同じ列の骸骨を一列前進させる。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 弔旗進軍 (family_skeleton_25_standard)、MP0。黒旗を掲げ、次の手番に同じ列の骸骨を一列前進させる。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-skeleton_25_musician"></a>

### 宮廷骨楽師 (skeleton_25_musician)

<img src="../../assets/images/monsters/families/skeleton_25_musician.webp" width="160" alt="宮廷骨楽師">

画像ID：monster_skeleton_25_musician。実ファイル：[assets/images/monsters/families/skeleton_25_musician.webp](../../assets/images/monsters/families/skeleton_25_musician.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ロイヤルボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_25_musician)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

習性：乱れ拍子。肋骨で演奏している途中にダメージを受けると、それまでの音数を失う。

設計上の役割：手番ごとに肋骨を鳴らし、三音で近衛を追撃させる。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 肋骨三重奏 (family_skeleton_25_musician)、MP0。手番ごとに肋骨を鳴らし、三音で近衛を追撃させる。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-skeleton_25_headsman"></a>

### 骸骨処刑人 (skeleton_25_headsman)

<img src="../../assets/images/monsters/families/skeleton_25_headsman.webp" width="160" alt="骸骨処刑人">

画像ID：monster_skeleton_25_headsman。実ファイル：[assets/images/monsters/families/skeleton_25_headsman.webp](../../assets/images/monsters/families/skeleton_25_headsman.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ロイヤルボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_25_headsman)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

設計上の役割：一人の位置に印を刻み、次の手番にその位置へ大剣を振り下ろす。移動するとかわせる。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 処刑の印 (family_skeleton_25_headsman)、MP0。一人の位置に印を刻み、次の手番にその位置へ大剣を振り下ろす。移動するとかわせる。 物理ダメージ（目安47）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-skeleton_25_crowned"></a>

### 骸骨王 (skeleton_25_crowned)

<img src="../../assets/images/monsters/families/skeleton_25_crowned.webp" width="160" alt="骸骨王">

画像ID：monster_skeleton_25_crowned。実ファイル：[assets/images/monsters/families/skeleton_25_crowned.webp](../../assets/images/monsters/families/skeleton_25_crowned.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：ロイヤルボーン。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/skeleton/skeleton_25_crowned)。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

習性：王冠渡り。開戦時に王冠をかぶる。仮死になると一戦に一度、別の仮死の骸骨を復活させて王冠を渡す。

設計上の役割：弱った相手を優先して打つ。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 王杖打ち (family_skeleton_25_crowned)、MP0。弱った相手を優先して打つ。 物理ダメージ（目安23）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階。

<a id="monster-slime_5_drop"></a>

### おつゆ (slime_5_drop)

<img src="../../assets/images/monsters/families/slime_5_drop.webp" width="160" alt="おつゆ">

画像ID：monster_slime_5_drop。実ファイル：[assets/images/monsters/families/slime_5_drop.webp](../../assets/images/monsters/families/slime_5_drop.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：しずく種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_5_drop)。

手番行動：命のしずく。残りHPの割合が最も低い他の魔物が半分以下のとき、自身の命を使い、その1体の最大HPの40％を回復する。

手番行動：分裂。Lv8から、命のしずくと準備済みのしずく鞭を優先し、空きがあるときは手番に25％で分裂する。同じLvのおつゆがHP・MP全快で1体増え、次の巡から行動する。

設計上の役割：体当たりの後に長く伸び上がり、次の手番に鞭のように強打します。 体当たりなどが命中すると対象の灯具を各30％で消す。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. しずく鞭 (family_slime_5_drop)、MP0。体当たりの後に長く伸び上がり、次の手番に鞭のように強打します。 物理ダメージ（目安8）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜9階。

<a id="monster-slime_5_mochi"></a>

### おもち (slime_5_mochi)

<img src="../../assets/images/monsters/families/slime_5_mochi.webp" width="160" alt="おもち">

画像ID：monster_slime_5_mochi。実ファイル：[assets/images/monsters/families/slime_5_mochi.webp](../../assets/images/monsters/families/slime_5_mochi.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：しずく種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_5_mochi)。

習性：なし。

設計上の役割：平たく縮んだ次の手番に後列へ跳びます。防御で受け止められると床に貼りつき、一手休みます。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. もち跳び (family_slime_5_mochi)、MP0。平たく縮んだ次の手番に後列へ跳びます。防御で受け止められると床に貼りつき、一手休みます。 物理ダメージ（目安8）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜7階、地下34〜38階。

<a id="monster-slime_5_sticky"></a>

### チューインガム (slime_5_sticky)

<img src="../../assets/images/monsters/families/slime_5_sticky.webp" width="160" alt="チューインガム">

画像ID：monster_slime_5_sticky。実ファイル：[assets/images/monsters/families/slime_5_sticky.webp](../../assets/images/monsters/families/slime_5_sticky.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：しずく種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_5_sticky)。

習性：粘着肌。最初に直接物理攻撃を当てた探索隊員の武器に付着し、その隊員の手番を遅らせる。別の敵を通常攻撃すると外れ、同じダメージを受ける。

設計上の役割：敵1体に粘液をまとった体でぶつかる。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 粘液体当たり (family_slime_5_sticky)、MP0。敵1体に粘液をまとった体でぶつかる。 物理ダメージ（目安6）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下7階。

<a id="monster-slime_5_berry"></a>

### ベリーゼリー (slime_5_berry)

<img src="../../assets/images/monsters/families/slime_5_berry.webp" width="160" alt="ベリーゼリー">

画像ID：monster_slime_5_berry。実ファイル：[assets/images/monsters/families/slime_5_berry.webp](../../assets/images/monsters/families/slime_5_berry.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：しずく種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_5_berry)。

習性：なし。

設計上の役割：傷つくと一度だけ体内の赤い木の実で回復します。食べる前に倒すと実が手に入ります。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：赤い木の実 1個 / 100％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 木の実の消化 (family_slime_5_berry)、MP0。傷つくと一度だけ体内の赤い木の実で回復します。食べる前に倒すと実が手に入ります。 HPを回復（基礎回復量25、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下8階。

<a id="monster-slime_5_bubble"></a>

### シャボン玉 (slime_5_bubble)

<img src="../../assets/images/monsters/families/slime_5_bubble.webp" width="160" alt="シャボン玉">

画像ID：monster_slime_5_bubble。実ファイル：[assets/images/monsters/families/slime_5_bubble.webp](../../assets/images/monsters/families/slime_5_bubble.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：しずく種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_5_bubble)。

習性：なし。

設計上の役割：近くの仲間を大きな泡で包み、次に受ける一撃を防ぎます。連撃の二発目は通ります。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 泡のひと張り (family_slime_5_bubble)、MP0。近くの仲間を大きな泡で包み、次に受ける一撃を防ぎます。連撃の二発目は通ります。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下8階。

<a id="monster-slime_5_oil"></a>

### 油玉 (slime_5_oil)

<img src="../../assets/images/monsters/families/slime_5_oil.webp" width="160" alt="油玉">

画像ID：monster_slime_5_oil。実ファイル：[assets/images/monsters/families/slime_5_oil.webp](../../assets/images/monsters/families/slime_5_oil.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv5　種名：しずく種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_5_oil)。

習性：油膜。直接物理攻撃で触れた探索隊員と、自身の通常攻撃が命中してダメージを与えた相手に油が付く。

習性：易燃体。火属性ダメージを受けて生き残ると火だるまになる。火だるまのまま巡が終わると燃え尽きる。

設計上の役割：油まみれ体当たりで相手に油を付け、火だるまの手番には自爆を狙う。 偶数巡は燃料の多い灯具から10単位吸い取る。

基礎能力：HP 60 / MP 4 / STR 11 / VIT 12 / AGI 5 / INT 7。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：炎 2。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 油玉の自爆 (slime_burst)、MP0。優先度30、自身が火だるまの間、対象は探索隊の生存者全員。火だるまの油玉が燃え尽きる前に行動すると爆発し、相手全体に火属性ダメージを与えて倒れます。 炎ダメージ（目安15）。
2. 油まみれ体当たり (family_slime_5_oil)、MP0。優先度20、条件なし、対象は探索隊の生存者からランダムに1人。敵1体に体当たりし、油状態を付与する。 物理ダメージ（目安6）。続いて命中時100%で油状態Lv1を付与（3ターン、火属性ダメージを受けると、その一撃が2倍になり、油状態が火だるまに変わります。 自分が火属性攻撃を実行した場合も、攻撃後に油に引火して火だるまになります。）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下9階。

<a id="monster-slime_10_stones"></a>

### ガストロリス (slime_10_stones)

<img src="../../assets/images/monsters/families/slime_10_stones.webp" width="160" alt="ガストロリス">

画像ID：monster_slime_10_stones。実ファイル：[assets/images/monsters/families/slime_10_stones.webp](../../assets/images/monsters/families/slime_10_stones.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：呑み込み種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_10_stones)。

習性：なし。

設計上の役割：後列へ三つの石を順に吐きます。一つ吐くごとに素早くなり、最後は体当たりに切り替えます。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 腹石飛ばし (family_slime_10_stones)、MP0。後列へ三つの石を順に吐きます。一つ吐くごとに素早くなり、最後は体当たりに切り替えます。 投射攻撃。物理ダメージ（目安12）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10階。

<a id="monster-slime_10_bottle"></a>

### ラムネ (slime_10_bottle)

<img src="../../assets/images/monsters/families/slime_10_bottle.webp" width="160" alt="ラムネ">

画像ID：monster_slime_10_bottle。実ファイル：[assets/images/monsters/families/slime_10_bottle.webp](../../assets/images/monsters/families/slime_10_bottle.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：呑み込み種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_10_bottle)。

習性：ガラス瓶。瓶が割れるまで打撃以外の被害を半減する。打撃で割れると相手の列へ中身が飛び散り、以後の被害は1.5倍になる。

設計上の役割：敵1体へ転がってぶつかる。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 瓶転がり (family_slime_10_bottle)、MP0。敵1体へ転がってぶつかる。 物理ダメージ（目安12）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11階。

<a id="monster-slime_10_iron"></a>

### 磁性流体 (slime_10_iron)

<img src="../../assets/images/monsters/families/slime_10_iron.webp" width="160" alt="磁性流体">

画像ID：monster_slime_10_iron。実ファイル：[assets/images/monsters/families/slime_10_iron.webp](../../assets/images/monsters/families/slime_10_iron.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：呑み込み種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_10_iron)。

習性：砂鉄の鎧。砂鉄を放って丸裸の間、受けるダメージが1.5倍になる。

設計上の役割：砂鉄の針を撃ち、次の手番に床の砂鉄を集め直す。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 砂鉄針 (family_slime_10_iron)、MP0。砂鉄の針を撃ち、次の手番に床の砂鉄を集め直す。 投射攻撃。物理ダメージ（目安12）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12階、地下15〜18階。

<a id="monster-slime_10_wick"></a>

### キャンドルサービス (slime_10_wick)

<img src="../../assets/images/monsters/families/slime_10_wick.webp" width="160" alt="キャンドルサービス">

画像ID：monster_slime_10_wick。実ファイル：[assets/images/monsters/families/slime_10_wick.webp](../../assets/images/monsters/families/slime_10_wick.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：呑み込み種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_10_wick)。

習性：溶ける蝋。火属性ダメージで蝋が溶け、打撃の被害が2倍になる。

設計上の役割：通常攻撃する。蝋が溶けている手番には、熱い蝋を最前列へ浴びせる。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 熱蝋まき (family_slime_10_wick)、MP0。通常攻撃する。蝋が溶けている手番には、熱い蝋を最前列へ浴びせる。 炎ダメージ（目安21）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下13階。

<a id="monster-slime_10_chime"></a>

### 風鈴 (slime_10_chime)

<img src="../../assets/images/monsters/families/slime_10_chime.webp" width="160" alt="風鈴">

画像ID：monster_slime_10_chime。実ファイル：[assets/images/monsters/families/slime_10_chime.webp](../../assets/images/monsters/families/slime_10_chime.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv10　種名：呑み込み種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_10_chime)。

習性：目覚まし鈴。打撃を受けると、生存中の魔物全員が眠りから覚める。

設計上の役割：敵1体を鈴で打つ。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鈴打ち (family_slime_10_chime)、MP0。敵1体を鈴で打つ。 物理ダメージ（目安12）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下14階。

<a id="monster-slime_15_parasol"></a>

### アンブレラ (slime_15_parasol)

<img src="../../assets/images/monsters/families/slime_15_parasol.webp" width="160" alt="アンブレラ">

画像ID：monster_slime_15_parasol。実ファイル：[assets/images/monsters/families/slime_15_parasol.webp](../../assets/images/monsters/families/slime_15_parasol.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：変形種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_15_parasol)。

習性：傘受け。傘を差しかけた後ろの仲間への飛び道具を遮る。傘を開くと自身が受ける近接物理ダメージは1.75倍になる。

設計上の役割：後ろの仲間一体に傘を差しかけ、その間は通常攻撃する。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 傘開き (family_slime_15_parasol)、MP0。後ろの仲間一体に傘を差しかけ、その間は通常攻撃する。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15階。

<a id="monster-slime_15_rubber"></a>

### スーパーボール (slime_15_rubber)

<img src="../../assets/images/monsters/families/slime_15_rubber.webp" width="160" alt="スーパーボール">

画像ID：monster_slime_15_rubber。実ファイル：[assets/images/monsters/families/slime_15_rubber.webp](../../assets/images/monsters/families/slime_15_rubber.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：変形種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_15_rubber)。

習性：弾む体。打撃で一列下がる。移動先に仲間がいると衝突し、双方がダメージを受ける。

設計上の役割：敵1体に弾みをつけてぶつかる。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 弾み打ち (family_slime_15_rubber)、MP0。敵1体に弾みをつけてぶつかる。 物理ダメージ（目安18）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下16階、地下18〜21階。

<a id="monster-slime_15_thread"></a>

### 糸電話 (slime_15_thread)

<img src="../../assets/images/monsters/families/slime_15_thread.webp" width="160" alt="糸電話">

画像ID：monster_slime_15_thread。実ファイル：[assets/images/monsters/families/slime_15_thread.webp](../../assets/images/monsters/families/slime_15_thread.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：変形種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_15_thread)。

習性：糸づたい。糸で結んだ仲間が前の列へ動くと、糸が外れ、自分も同じだけ前へ引かれる。

設計上の役割：後ろの仲間一体と糸を結び、その間は通常攻撃する。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 糸つなぎ (family_slime_15_thread)、MP0。後ろの仲間一体と糸を結び、その間は通常攻撃する。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下17階。

<a id="monster-slime_15_mirror"></a>

### 魔鏡 (slime_15_mirror)

<img src="../../assets/images/monsters/families/slime_15_mirror.webp" width="160" alt="魔鏡">

画像ID：monster_slime_15_mirror。実ファイル：[assets/images/monsters/families/slime_15_mirror.webp](../../assets/images/monsters/families/slime_15_mirror.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：変形種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_15_mirror)。

習性：術返し。鏡面を張っている間、探索隊の単体攻撃魔法を一度反射する。物理攻撃を受けても鏡面は崩れる。

設計上の役割：表面を鏡のように張り、次の手番には解いて攻撃する。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鏡張り (family_slime_15_mirror)、MP0。表面を鏡のように張り、次の手番には解いて攻撃する。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下18階。

<a id="monster-slime_15_molt"></a>

### 湯葉 (slime_15_molt)

<img src="../../assets/images/monsters/families/slime_15_molt.webp" width="160" alt="湯葉">

画像ID：monster_slime_15_molt。実ファイル：[assets/images/monsters/families/slime_15_molt.webp](../../assets/images/monsters/families/slime_15_molt.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv15　種名：変形種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_15_molt)。

習性：脱皮逃れ。探索隊からの最初の一撃を外皮で受け流し、一列下がる。

設計上の役割：敵1体へ滑り込む。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 滑り込み (family_slime_15_molt)、MP0。敵1体へ滑り込む。 物理ダメージ（目安18）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下19階。

<a id="monster-slime_20_twins"></a>

### ジェミニ (slime_20_twins)

<img src="../../assets/images/monsters/families/slime_20_twins.webp" width="160" alt="ジェミニ">

画像ID：monster_slime_20_twins。実ファイル：[assets/images/monsters/families/slime_20_twins.webp](../../assets/images/monsters/families/slime_20_twins.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：群生種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_20_twins)。

習性：二核分裂。被弾後に残りHPが半分以下になると、一戦に一度だけ残りHPを二分し、前後に分裂する。

設計上の役割：敵1体を打つ。後列の分体は前列の分体が傷つくと回復する。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 双核打ち (family_slime_20_twins)、MP0。敵1体を打つ。後列の分体は前列の分体が傷つくと回復する。 打撃：物理ダメージ（目安23）。 後列の分体による回復：HPを回復（基礎回復量42、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20階。

<a id="monster-slime_20_bandage"></a>

### ナイチンゲール (slime_20_bandage)

<img src="../../assets/images/monsters/families/slime_20_bandage.webp" width="160" alt="ナイチンゲール">

画像ID：monster_slime_20_bandage。実ファイル：[assets/images/monsters/families/slime_20_bandage.webp](../../assets/images/monsters/families/slime_20_bandage.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：群生種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_20_bandage)。

習性：ほどけ包帯。仲間に巻きついている間は打撃の被害が2倍になり、打撃で包帯がほどける。

設計上の役割：傷ついた仲間一体に巻きつき、手番ごとに回復する。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 包帯巻き (family_slime_20_bandage)、MP0。傷ついた仲間一体に巻きつき、手番ごとに回復する。 HPを回復（基礎回復量42、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下21階。

<a id="monster-slime_20_beads"></a>

### すじこ (slime_20_beads)

<img src="../../assets/images/monsters/families/slime_20_beads.webp" width="160" alt="すじこ">

画像ID：monster_slime_20_beads。実ファイル：[assets/images/monsters/families/slime_20_beads.webp](../../assets/images/monsters/families/slime_20_beads.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：群生種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_20_beads)。

習性：こぼれ玉。ダメージを受けると自分の列に粒を落とす。次にその列へ移動した者はスタンする。

設計上の役割：敵1体に粒をぶつける。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 玉打ち (family_slime_20_beads)、MP0。敵1体に粒をぶつける。 物理ダメージ（目安23）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下22階。

<a id="monster-slime_20_balloon"></a>

### フーセンガム (slime_20_balloon)

<img src="../../assets/images/monsters/families/slime_20_balloon.webp" width="160" alt="フーセンガム">

画像ID：monster_slime_20_balloon。実ファイル：[assets/images/monsters/families/slime_20_balloon.webp](../../assets/images/monsters/families/slime_20_balloon.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：群生種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_20_balloon)。

習性：空気漏れ。膨張中に突き攻撃を受けると空気を失い、後ろにいる最寄りの仲間に衝撃が当たる。

設計上の役割：手番を使って三回吸気し、両陣営の最前列を吹き飛ばす。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 破裂風 (family_slime_20_balloon)、MP0。手番を使って三回吸気し、両陣営の最前列を吹き飛ばす。 物理ダメージ（目安20）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下23階。

<a id="monster-slime_20_porter"></a>

### アリエス (slime_20_porter)

<img src="../../assets/images/monsters/families/slime_20_porter.webp" width="160" alt="アリエス">

画像ID：monster_slime_20_porter。実ファイル：[assets/images/monsters/families/slime_20_porter.webp](../../assets/images/monsters/families/slime_20_porter.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv20　種名：群生種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_20_porter)。

習性：割れ壺。回復壺を運んでいる途中で倒れると、壺が割れて同じ列の敵味方が回復する。

設計上の役割：回復壺を傷ついた仲間へ運び、次の手番に一度だけ届ける。

基礎能力：HP 195 / MP 4 / STR 28 / VIT 33 / AGI 8 / INT 20。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 壺の配達 (family_slime_20_porter)、MP0。回復壺を傷ついた仲間へ運び、次の手番に一度だけ届ける。 HPを回復（基礎回復量42、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下24階。

<a id="monster-slime_25_strata"></a>

### ミルフィーユ (slime_25_strata)

<img src="../../assets/images/monsters/families/slime_25_strata.webp" width="160" alt="ミルフィーユ">

画像ID：monster_slime_25_strata。実ファイル：[assets/images/monsters/families/slime_25_strata.webp](../../assets/images/monsters/families/slime_25_strata.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：大粘体種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_25_strata)。

習性：なし。

設計上の役割：残りHPに応じて砂、粘土、水の順に層が剝がれ、最前列を目潰し、押し潰し、激流で襲います。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 地層崩し (family_slime_25_strata)、MP0。残りHPに応じて砂、粘土、水の順に層が剝がれ、最前列を目潰し、押し潰し、激流で襲います。 HPが2/3超：命中時100%でくらやみLv1を付与（命中率×0.5、再付与で1段階上昇、最大Lv3）。 HPが1/3超〜2/3：物理ダメージ（目安25）。 HPが1/3以下：水ダメージ（目安42）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25階。

<a id="monster-slime_25_gem"></a>

### ブルーハワイ (slime_25_gem)

<img src="../../assets/images/monsters/families/slime_25_gem.webp" width="160" alt="ブルーハワイ">

画像ID：monster_slime_25_gem。実ファイル：[assets/images/monsters/families/slime_25_gem.webp](../../assets/images/monsters/families/slime_25_gem.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：大粘体種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_25_gem)。

習性：硬い晶核。通常の被害を半減する。詠唱で核が露出すると軽減を失い、打撃の被害が2.5倍になって詠唱が中断する。

設計上の役割：青い核を浮かせて光を集め、次の手番に放射する。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 蒼晶放射 (family_slime_25_gem)、MP0。青い核を浮かせて光を集め、次の手番に放射する。 光ダメージ（目安42）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下26階。

<a id="monster-slime_25_pot"></a>

### 闇鍋 (slime_25_pot)

<img src="../../assets/images/monsters/families/slime_25_pot.webp" width="160" alt="闇鍋">

画像ID：monster_slime_25_pot。実ファイル：[assets/images/monsters/families/slime_25_pot.webp](../../assets/images/monsters/families/slime_25_pot.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：大粘体種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_25_pot)。

習性：煮こぼれ。赤または緑の薬を煮ている途中に打撃を受けると、釜が返ってその薬を自分で浴びる。

設計上の役割：赤い攻撃薬と緑の回復薬を交互に煮て使う。 3巡ごとにその巡の戦場を暗闇で覆う。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 煮え薬 (family_slime_25_pot)、MP0。赤い攻撃薬と緑の回復薬を交互に煮て使う。 赤い薬：炎ダメージ（目安42）。 緑の薬：HPを回復（基礎回復量47、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下27階。

<a id="monster-slime_25_falls"></a>

### 北斎 (slime_25_falls)

<img src="../../assets/images/monsters/families/slime_25_falls.webp" width="160" alt="北斎">

画像ID：monster_slime_25_falls。実ファイル：[assets/images/monsters/families/slime_25_falls.webp](../../assets/images/monsters/families/slime_25_falls.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：大粘体種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_25_falls)。

習性：露出した核。倒れ込んだ後、水たまりの姿でいる間は受けるダメージが2倍になる。

設計上の役割：狙った列へ次の手番で倒れ込み、一列押し流す。その次の手番に流れを集め直す。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 滝倒し (family_slime_25_falls)、MP0。狙った列へ次の手番で倒れ込み、一列押し流す。その次の手番に流れを集め直す。 水ダメージ（目安42）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下28階。

<a id="monster-slime_25_abyss"></a>

### 魔界の福袋 (slime_25_abyss)

<img src="../../assets/images/monsters/families/slime_25_abyss.webp" width="160" alt="魔界の福袋">

画像ID：monster_slime_25_abyss。実ファイル：[assets/images/monsters/families/slime_25_abyss.webp](../../assets/images/monsters/families/slime_25_abyss.webp)。
画像共有：他の敵定義との共有なし。

レベル帯：Lv25　種名：大粘体種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_25_abyss)。

習性：遺物こぼし。遺物が浮上しているときに重い一撃を受けると、その遺物を失う。

設計上の役割：剣、盾、杖を順に浮かせて使う。三つとも失うとのしかかる。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 遺物浮かし (family_slime_25_abyss)、MP0。剣、盾、杖を順に浮かせて使う。三つとも失うとのしかかる。 剣で最前列を攻撃：物理ダメージ（目安25）。 盾：次の自分の手番まで防御し、受けるダメージを50%にする。 杖で1体を攻撃：魔力40%＋光60%ダメージ（目安42）。 遺物を全て失った後：物理ダメージ（目安47）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下29階。

<a id="monster-iron_beetle"></a>

### 鉄虫 (iron_beetle)

<img src="../../assets/images/monsters/iron_beetle.webp" width="160" alt="鉄虫">

画像ID：monster_iron_beetle。実ファイル：[assets/images/monsters/iron_beetle.webp](../../assets/images/monsters/iron_beetle.webp)。
画像共有：他の敵定義との共有なし。

外見：鉄板状の黒い鞘翅を閉じ、六本の脚で低く踏ん張ります。

習性：鉄甲の盾。防御中、他の魔物1体を狙う飛び道具を代わりに受けます。鉄虫に雷でダメージを与えると防御が解けます。

設計上の役割：奇数巡に防御。防御中は他の魔物を狙った単体の飛び道具を引き受けます。雷が当たると防御が解けます。

基礎能力：HP 51 / MP 4 / STR 10 / VIT 11 / AGI 5 / INT 6。報酬：4G / 32EXP。
宝箱：機関部品 1個 / 6.25％。
属性倍率：物理 0.85 / 雷 1.5。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度20、奇数ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安5）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下4階、地下32〜36階。

mine_iron_foragers：鉄虫×1・ドリルモグラ×1。逃走可。
通常遭遇候補：塩哭きの廃坑・3F 砕石場 (region_2_f3)、重み10。

<a id="monster-glass_beetle"></a>

### ガラス虫 (glass_beetle)

<img src="../../assets/images/monsters/glass_beetle.webp" width="160" alt="ガラス虫">

画像ID：monster_glass_beetle。実ファイル：[assets/images/monsters/glass_beetle.webp](../../assets/images/monsters/glass_beetle.webp)。
画像共有：他の敵定義との共有なし。

外見：薄紅色の透明な翅に細い亀裂が走り、黒い脚が透けて見えます。

習性：薄玻璃の殻。殻がある間、打撃以外の直接攻撃を当てた者はガラス虫の力の半分だけHPを失います。打撃なら殻が割れ、他の魔物全員がガラス虫の力と同じ値のHPを失います。端数は切り上げ、殻は再生しません。

設計上の役割：殻が残る間、直接攻撃を当てた相手をガラスの刃で傷つけます。打撃で割ると破片が他の魔物すべてに飛びます。

基礎能力：HP 93 / MP 3 / STR 20 / VIT 10 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 0.85。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜11階、地下43〜46階。

<a id="monster-mine_beetle"></a>

### 地雷虫 (mine_beetle)

<img src="../../assets/images/monsters/mine_beetle.webp" width="160" alt="地雷虫">

画像ID：monster_mine_beetle。実ファイル：[assets/images/monsters/mine_beetle.webp](../../assets/images/monsters/mine_beetle.webp)。
画像共有：他の敵定義との共有なし。

外見：平たい黒い背に、橙色に光る三つの孔があります。前脚で抜け殻を土に埋めます。

習性：脱皮地雷。奇数巡に1手を使い、抜け殻を踏み板罠として1基設置します。最初に直接物理攻撃を当てた者が踏み、地雷虫の通常攻撃の2倍の威力で反撃を受けます。地雷虫自身も踏みます。罠解除で取り除け、罠誘発で空撃ちさせられます。

設計上の役割：奇数巡に抜け殻を踏み板罠として設置。敵味方のうち次に直接物理攻撃を当てた者が踏みます。

基礎能力：HP 123 / MP 4 / STR 19 / VIT 22 / AGI 6 / INT 13。報酬：10G / 32EXP。
宝箱：青石の護符 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12〜14階、地下51〜55階。

mine_molt_burrow：地雷虫×1・深掘りモグラ（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み10。

<a id="monster-snow_bug"></a>

### 雪虫 (snow_bug)

<img src="../../assets/images/monsters/snow_bug.webp" width="160" alt="雪虫">

画像ID：monster_snow_bug。実ファイル：[assets/images/monsters/snow_bug.webp](../../assets/images/monsters/snow_bug.webp)。
画像共有：他の敵定義との共有なし。

外見：白い綿毛が雪片のように舞う、小さな有翅の虫です。

習性：舞い雪。奇数巡に、濡れていない隊員1人を2巡の濡れにします。初めて雪虫に炎でダメージを与えると綿毛が溶け、魔物側全員が2巡の濡れになります。以後その雪虫は舞い雪を使えません。

設計上の役割：奇数巡に乾いた隊員1人を濡らします。最初に炎を当てると綿毛が溶け、魔物側が濡れます。

基礎能力：HP 90 / MP 8 / STR 20 / VIT 10 / AGI 11 / INT 23。報酬：10G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：炎 1.5 / 氷 0.75。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下16〜19階、地下22〜24階、地下86〜92階。

<a id="monster-ice_beetle"></a>

### 氷虫 (ice_beetle)

<img src="../../assets/images/monsters/ice_beetle.webp" width="160" alt="氷虫">

画像ID：monster_ice_beetle。実ファイル：[assets/images/monsters/ice_beetle.webp](../../assets/images/monsters/ice_beetle.webp)。
画像共有：他の敵定義との共有なし。

外見：濃青色の甲殻から、大きく湾曲した氷柱の大顎が伸びています。

習性：氷牙。濡れた隊員がいると1人を選び、氷属性の氷牙で攻撃します。氷牙でダメージを受けて生き残った隊員は濡れが消え、次の1手がスタンでつぶれます。乾いた隊員には通常攻撃を使います。

設計上の役割：濡れた隊員を氷牙で優先して狙います。命中すると濡れが消え、その隊員は1手スタンします。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：10G / 32EXP。
宝箱：解熱胞子の菌床 1個 / 6.25％。
属性倍率：炎 1.5 / 氷 0.5。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階、地下60〜64階、地下86〜92階。

<a id="monster-bone_beetle"></a>

### 骨虫 (bone_beetle)

<img src="../../assets/images/monsters/bone_beetle.webp" width="160" alt="骨虫">

画像ID：monster_bone_beetle。実ファイル：[assets/images/monsters/bone_beetle.webp](../../assets/images/monsters/bone_beetle.webp)。
画像共有：他の敵定義との共有なし。

外見：臙脂の甲に白い肋骨をまとい、大顎で椎骨を拾い運びます。

習性：骨運び。仮死のスケルトン1体の骨を拾います。次の手番まで仮死が続いていれば最大HPの半分で復活させます。準備中に骨虫へ打撃を当てると骨を落とし、スケルトンの自然復活だけが残ります。

設計上の役割：仮死のスケルトンを選び、次の手番で骨を組み直して早期復活させます。骨虫に打撃を当てると運んでいた骨を落とします。

基礎能力：HP 87 / MP 4 / STR 15 / VIT 16 / AGI 6 / INT 9。報酬：6G / 32EXP。
宝箱：青石の護符 1個 / 6.25％。
属性倍率：光 1.4。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安10）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下8階、地下27〜29階。

ossuary_bone_carrier：納骨堂の残骸兵×1・骨虫×1。逃走可。
通常遭遇候補：篝火の迷宮・9F 帰らずの納骨堂 (kagaribi_ossuary)、重み10。

<a id="monster-slime_5_zoni"></a>

### 雑煮 (slime_5_zoni)

<img src="../../assets/images/monsters/families/slime_5_zoni.webp" width="160" alt="雑煮">

画像ID：monster_slime_5_zoni。実ファイル：[assets/images/monsters/families/slime_5_zoni.webp](../../assets/images/monsters/families/slime_5_zoni.webp)。
画像共有：他の敵定義との共有なし。

外見：焼き目のついた餅と花形の人参が、だしの体に浮かんでいます。

レベル帯：Lv5　種名：雑煮種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_5_zoni)。

習性：なし。

設計上の役割：傷ついた魔物1体のHPを回復し、鈍重を解きます。おもちとおつゆを優先し、その中で残りHPの割合が最も低い相手を選びます。

基礎能力：HP 35 / MP 8 / STR 9 / VIT 5 / AGI 8 / INT 10。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. だしを注ぐ (family_slime_5_zoni)、MP0。傷ついた魔物1体のHPを回復し、鈍重を解きます。おもちとおつゆを優先し、その中で残りHPの割合が最も低い相手を選びます。 HPを回復（基礎回復量29、最大HPまで）。続いて次の順に、かかっている状態を1つ解除（鈍重）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5〜7階、地下34〜38階。

<a id="monster-slime_10_aspic"></a>

### にこごり (slime_10_aspic)

<img src="../../assets/images/monsters/families/slime_10_aspic.webp" width="160" alt="にこごり">

画像ID：monster_slime_10_aspic。実ファイル：[assets/images/monsters/families/slime_10_aspic.webp](../../assets/images/monsters/families/slime_10_aspic.webp)。
画像共有：他の敵定義との共有なし。

外見：煮汁が角形に固まり、中に魚の身が透けて見えます。

レベル帯：Lv10　種名：にこごり種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_10_aspic)。

習性：なし。

設計上の役割：HPが半分以下になった手番に一度だけ体を固め、HPを回復して防御します。炎で受けるダメージは1.5倍です。

基礎能力：HP 105 / MP 4 / STR 17 / VIT 19 / AGI 6 / INT 11。報酬：6G / 32EXP。
宝箱：赤い木の実 1個 / 100％。
属性倍率：炎 1.5 / 氷 0.5。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 冷やし固め (family_slime_10_aspic)、MP0。HPが半分以下になった手番に一度だけ体を固め、HPを回復して防御します。炎で受けるダメージは1.5倍です。 HPを回復（基礎回復量30、最大HPまで）。続いて次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜12階、地下34〜38階。

<a id="monster-slime_10_marmalade"></a>

### マーマレード (slime_10_marmalade)

<img src="../../assets/images/monsters/families/slime_10_marmalade.webp" width="160" alt="マーマレード">

画像ID：monster_slime_10_marmalade。実ファイル：[assets/images/monsters/families/slime_10_marmalade.webp](../../assets/images/monsters/families/slime_10_marmalade.webp)。
画像共有：他の敵定義との共有なし。

外見：橙色のゼリーの中を、巻いた柑橘の皮が巡ります。

レベル帯：Lv10　種名：マーマレード種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_10_marmalade)。

習性：なし。

設計上の役割：防御力が最も高い隊員に皮を飛ばし、物理ダメージを与えます。命中すると2巡の間、防御力が25％下がります。

基礎能力：HP 78 / MP 0 / STR 16 / VIT 9 / AGI 10 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 皮のつぶて (family_slime_10_marmalade)、MP0。防御力が最も高い隊員に皮を飛ばし、物理ダメージを与えます。命中すると2巡の間、防御力が25％下がります。 投射攻撃。物理ダメージ（目安11）。続いて狙いの印を付与（防御 ×0.75 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10〜12階、地下34〜38階。

<a id="monster-slime_10_lard"></a>

### ラード (slime_10_lard)

<img src="../../assets/images/monsters/families/slime_10_lard.webp" width="160" alt="ラード">

画像ID：monster_slime_10_lard。実ファイル：[assets/images/monsters/families/slime_10_lard.webp](../../assets/images/monsters/families/slime_10_lard.webp)。
画像共有：他の敵定義との共有なし。

外見：薄桃色の脂が渦を巻き、先端がくるりと反っています。

レベル帯：Lv10　種名：ラード種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_10_lard)。

習性：なし。

設計上の役割：まだ油状態でも火だるまでもない隊員が最前列にいると、その列の該当者全員に油を浴びせます。次に受ける炎ダメージが2倍になります。

基礎能力：HP 78 / MP 0 / STR 16 / VIT 9 / AGI 10 / INT 11。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：炎 1.5。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 脂はね (family_slime_10_lard)、MP0。まだ油状態でも火だるまでもない隊員が最前列にいると、その列の該当者全員に油を浴びせます。次に受ける炎ダメージが2倍になります。 命中時100%で油状態Lv1を付与（3ターン、火属性ダメージを受けると、その一撃が2倍になり、油状態が火だるまに変わります。 自分が火属性攻撃を実行した場合も、攻撃後に油に引火して火だるまになります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12〜14階。

<a id="monster-slime_15_tallow"></a>

### 牛脂 (slime_15_tallow)

<img src="../../assets/images/monsters/families/slime_15_tallow.webp" width="160" alt="牛脂">

画像ID：monster_slime_15_tallow。実ファイル：[assets/images/monsters/families/slime_15_tallow.webp](../../assets/images/monsters/families/slime_15_tallow.webp)。
画像共有：他の敵定義との共有なし。

外見：赤い筋の入った白い脂の塊が、太い腕をついて歩きます。

レベル帯：Lv15　種名：牛脂種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_15_tallow)。

習性：なし。

設計上の役割：傷ついた他の魔物のうち、残りHPの割合が最も低い1体を脂で覆い、2巡の間、防御力を30％上げます。すでに覆った相手は対象から外れます。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：炎 1.5。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 脂の鎧 (family_slime_15_tallow)、MP0。傷ついた他の魔物のうち、残りHPの割合が最も低い1体を脂で覆い、2巡の間、防御力を30％上げます。すでに覆った相手は対象から外れます。 不動の構えを付与（防御 ×1.3 / 持続 2ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜18階、地下20〜24階。

<a id="monster-slime_15_codliver"></a>

### 肝油 (slime_15_codliver)

<img src="../../assets/images/monsters/families/slime_15_codliver.webp" width="160" alt="肝油">

画像ID：monster_slime_15_codliver。実ファイル：[assets/images/monsters/families/slime_15_codliver.webp](../../assets/images/monsters/families/slime_15_codliver.webp)。
画像共有：他の敵定義との共有なし。

外見：金色の油滴が魚の形をとり、小さな尾を振っています。

レベル帯：Lv15　種名：肝油種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_15_codliver)。

習性：なし。

設計上の役割：くらやみの魔物1体を自分も含めて選び、くらやみを解き、この巡は必中にします。くらやみの仲間がいない手番は通常攻撃します。 偶数巡は燃料の多い灯具から10単位吸い取る。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 目利きの一滴 (family_slime_15_codliver)、MP0。くらやみの魔物1体を自分も含めて選び、くらやみを解き、この巡は必中にします。くらやみの仲間がいない手番は通常攻撃します。 次の順に、かかっている状態を1つ解除（くらやみ）。続いて命中時100%で必中Lv1を付与（1ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜18階、地下51〜55階。

<a id="monster-slime_25_asphalt"></a>

### アスファルト (slime_25_asphalt)

<img src="../../assets/images/monsters/families/slime_25_asphalt.webp" width="160" alt="アスファルト">

画像ID：monster_slime_25_asphalt。実ファイル：[assets/images/monsters/families/slime_25_asphalt.webp](../../assets/images/monsters/families/slime_25_asphalt.webp)。
画像共有：他の敵定義との共有なし。

外見：砂利を巻き込んだ黒い体が、路面を剝がすように進みます。

レベル帯：Lv25　種名：アスファルト種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_25_asphalt)。

習性：足裏のタール。戦闘中に一度、直接攻撃でダメージを与えた最初の隊員を鈍重にする。3巡の間、素早さが半分になる。

設計上の役割：最初に直接攻撃を当てた隊員の足にタールが絡み、3巡の間、素早さが半減します。自分の手番には鈍重の隊員を優先して押し潰します。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：炎 1.5。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 舗装ローラー (family_slime_25_asphalt)、MP0。最初に直接攻撃を当てた隊員の足にタールが絡み、3巡の間、素早さが半減します。自分の手番には鈍重の隊員を優先して押し潰します。 物理ダメージ（目安47）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階、地下51〜55階。

<a id="monster-slime_5_honey"></a>

### はちみつ (slime_5_honey)

<img src="../../assets/images/monsters/families/slime_5_honey.webp" width="160" alt="はちみつ">

画像ID：monster_slime_5_honey。実ファイル：[assets/images/monsters/families/slime_5_honey.webp](../../assets/images/monsters/families/slime_5_honey.webp)。
画像共有：他の敵定義との共有なし。

外見：琥珀色の体から六角形の蜜房がのぞいています。

レベル帯：Lv5　種名：はちみつ種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_5_honey)。

習性：なし。

設計上の役割：毒を受けた仲間1体（自分を含む）を解毒してHPを回復します。患者がいなければ、戦闘中1回だけ蜜運び蜂を呼びます。手負いの蜜喰い熊に食べられると戦闘から退場します。

基礎能力：HP 35 / MP 8 / STR 9 / VIT 5 / AGI 8 / INT 10。報酬：4G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 蜜の手当て (family_slime_5_honey)、MP0。毒を受けた仲間1体（自分を含む）を解毒してHPを回復します。患者がいなければ、戦闘中1回だけ蜜運び蜂を呼びます。手負いの蜜喰い熊に食べられると戦闘から退場します。 次の順に、かかっている状態を1つ解除（毒）。続いてHPを回復（基礎回復量29、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下7〜9階、地下20〜24階。

<a id="monster-slime_15_syrup"></a>

### みずあめ (slime_15_syrup)

<img src="../../assets/images/monsters/families/slime_15_syrup.webp" width="160" alt="みずあめ">

画像ID：monster_slime_15_syrup。実ファイル：[assets/images/monsters/families/slime_15_syrup.webp](../../assets/images/monsters/families/slime_15_syrup.webp)。
画像共有：他の敵定義との共有なし。

外見：青緑色の透明な飴が、細長くねじれながら伸びています。

レベル帯：Lv15　種名：みずあめ種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_15_syrup)。

習性：なし。

設計上の役割：鈍重になっていない隊員のうち最も素早い1人に飴糸を飛ばし、3巡の間、素早さを半減させます。全員が鈍重なら通常攻撃します。

基礎能力：HP 111 / MP 0 / STR 22 / VIT 12 / AGI 12 / INT 15。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 飴糸引き (family_slime_15_syrup)、MP0。鈍重になっていない隊員のうち最も素早い1人に飴糸を飛ばし、3巡の間、素早さを半減させます。全員が鈍重なら通常攻撃します。 投射攻撃。命中時100%で鈍重Lv1を付与（3ターン）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下18〜21階、地下25〜29階。

<a id="monster-slime_20_azuki"></a>

### 甘納豆 (slime_20_azuki)

<img src="../../assets/images/monsters/families/slime_20_azuki.webp" width="160" alt="甘納豆">

画像ID：monster_slime_20_azuki。実ファイル：[assets/images/monsters/families/slime_20_azuki.webp](../../assets/images/monsters/families/slime_20_azuki.webp)。
画像共有：他の敵定義との共有なし。

外見：砂糖をまぶした小豆の粒が寄り集まり、いちばん大きな粒に目が光ります。

レベル帯：Lv20　種名：甘納豆種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_20_azuki)。

習性：なし。

設計上の役割：最初の手番は別々の隊員に最大3発、次は2発、その次は1発の豆を飛ばします。各隊員への物理ダメージは1発分で、豆が尽きると通常攻撃します。

基礎能力：HP 173 / MP 3 / STR 33 / VIT 17 / AGI 12 / INT 18。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 豆つぶて (family_slime_20_azuki)、MP0。最初の手番は別々の隊員に最大3発、次は2発、その次は1発の豆を飛ばします。各隊員への物理ダメージは1発分で、豆が尽きると通常攻撃します。 投射攻撃。物理ダメージ（目安28）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20〜24階、地下51〜55階。

<a id="monster-slime_10_tapioca"></a>

### タピオカ (slime_10_tapioca)

<img src="../../assets/images/monsters/families/slime_10_tapioca.webp" width="160" alt="タピオカ">

画像ID：monster_slime_10_tapioca。実ファイル：[assets/images/monsters/families/slime_10_tapioca.webp](../../assets/images/monsters/families/slime_10_tapioca.webp)。
画像共有：他の敵定義との共有なし。

外見：ミルクティー色の体に、つやのある黒い粒が浮かんでいます。

レベル帯：Lv10　種名：タピオカ種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_10_tapioca)。

習性：こぼれる黒真珠。直接物理攻撃でダメージを受けるたび、手元の粒を1個落とす。飛び道具や魔法では粒を落とさない。

設計上の役割：戦闘開始時は黒い粒を3個持っています。手番に残りをすべて隊員1人へ飛ばし、1粒につき物理ダメージを1回与えます。粒がない手番は3個補充します。直接物理攻撃でダメージを与えるたび、発射前の粒を1個落とせます。

基礎能力：HP 93 / MP 3 / STR 20 / VIT 10 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 黒真珠の連弾 (family_slime_10_tapioca)、MP0。戦闘開始時は黒い粒を3個持っています。手番に残りをすべて隊員1人へ飛ばし、1粒につき物理ダメージを1回与えます。粒がない手番は3個補充します。直接物理攻撃でダメージを与えるたび、発射前の粒を1個落とせます。 投射攻撃。物理ダメージ（目安15）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜13階、地下39〜42階。

<a id="monster-slime_25_oilking"></a>

### 石油王 (slime_25_oilking)

<img src="../../assets/images/monsters/families/slime_25_oilking.webp" width="160" alt="石油王">

画像ID：monster_slime_25_oilking。実ファイル：[assets/images/monsters/families/slime_25_oilking.webp](../../assets/images/monsters/families/slime_25_oilking.webp)。
画像共有：他の敵定義との共有なし。

外見：小さな冠をかぶった黒い油の塊です。虹色の油膜の下に金貨が透けています。

レベル帯：Lv25　種名：石油王種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_25_oilking)。

手番行動：油の買い戻し。自分のHPが半分以下なら、油状態の生きている隊員全員から油を取り除く。回収した人数×最大HPの12.5％を回復し、その手番を終える。

設計上の役割：油状態でも火だるまでもない隊員1人に物理ダメージを与え、命中すると油状態にします。HPが半分以下で油状態の隊員がいれば、その全員から油を回収し、1人につき自分の最大HPの8分の1を回復します。 偶数巡は燃料の多い灯具から20単位吸い取る。

基礎能力：HP 240 / MP 4 / STR 34 / VIT 40 / AGI 9 / INT 24。報酬：18G / 32EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：炎 1.5。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 原油噴き (family_slime_25_oilking)、MP0。油状態でも火だるまでもない隊員1人に物理ダメージを与え、命中すると油状態にします。HPが半分以下で油状態の隊員がいれば、その全員から油を回収し、1人につき自分の最大HPの8分の1を回復します。 投射攻撃。物理ダメージ（目安29）。続いて命中時100%で油状態Lv1を付与（3ターン、火属性ダメージを受けると、その一撃が2倍になり、油状態が火だるまに変わります。 自分が火属性攻撃を実行した場合も、攻撃後に油に引火して火だるまになります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階、地下56〜59階。

<a id="monster-slime_15_glacage"></a>

### グラサージュ (slime_15_glacage)

<img src="../../assets/images/monsters/families/slime_15_glacage.webp" width="160" alt="グラサージュ">

画像ID：monster_slime_15_glacage。実ファイル：[assets/images/monsters/families/slime_15_glacage.webp](../../assets/images/monsters/families/slime_15_glacage.webp)。
画像共有：他の敵定義との共有なし。

外見：木苺色の艶やかな糖衣が、淡いムースを丸く覆っています。

レベル帯：Lv15　種名：グラサージュ種。[種別図鑑で開く](https://tomtomyoung.github.io/adv/labyrinth-guide.html#monsters/slime/slime_15_glacage)。

習性：なし。

設計上の役割：自分を含む傷ついた魔物のうち、まだ糖衣がなく残りHPの割合が最も低い1体を包みます。次に直接物理攻撃でダメージを受けて生き残ると、糖衣が割れて最大HPの4分の1を回復します。炎でダメージを受けると糖衣だけが溶けます。

基礎能力：HP 85 / MP 8 / STR 19 / VIT 10 / AGI 11 / INT 22。報酬：10G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 艶がけ (family_slime_15_glacage)、MP0。自分を含む傷ついた魔物のうち、まだ糖衣がなく残りHPの割合が最も低い1体を包みます。次に直接物理攻撃でダメージを受けて生き残ると、糖衣が割れて最大HPの4分の1を回復します。炎でダメージを受けると糖衣だけが溶けます。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下16〜19階、地下39〜42階。

## 依頼に追加した敵

<a id="monster-moor_wolf"></a>

### 荒野狼 (moor_wolf)

<img src="../../assets/images/monsters/moor_wolf.webp" width="160" alt="荒野狼">

画像ID：monster_moor_wolf。実ファイル：[assets/images/monsters/moor_wolf.webp](../../assets/images/monsters/moor_wolf.webp)。
画像共有：他の敵定義との共有なし。

習性：群れの狙い。狼が通常攻撃か毒牙を当てると獲物を指名。他の荒野狼は次の手番に同じ隊員へ飛びかかる。防御して受けると追った狼が1手スタンする。

基礎能力：HP 49 / MP 8 / STR 14 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜44階。

story_121：荒野狼×1。逃走可。
戦闘開始命令：1スクリプト。q121.scene.talk。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-valley_drake"></a>

### 谷の飛竜 (valley_drake)

<img src="../../assets/images/monsters/valley_drake.webp" width="160" alt="谷の飛竜">

画像ID：monster_valley_drake。実ファイル：[assets/images/monsters/valley_drake.webp](../../assets/images/monsters/valley_drake.webp)。
画像共有：他の敵定義との共有なし。

習性：さらい上げ・毒の吹き下ろし。隊員をつかんで飛び上がり、次の手番に落とす。防御で落下ダメージは半減し、飛び道具で早期救出可能。毒の隊員の上で旋回したら、次の手番に別の隊員へ毒を広げる。先に解毒すると空振りする。

基礎能力：HP 49 / MP 8 / STR 14 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

story_122：谷の飛竜×1。逃走可。
戦闘開始命令：1スクリプト。q122.scene.nest。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-carrion_ghoul"></a>

### 腐肉鬼 (carrion_ghoul)

<img src="../../assets/images/monsters/carrion_ghoul.webp" width="160" alt="腐肉鬼">

画像ID：monster_carrion_ghoul。実ファイル：[assets/images/monsters/carrion_ghoul.webp](../../assets/images/monsters/carrion_ghoul.webp)。
画像共有：他の敵定義との共有なし。

習性：死んだふり。HPが初めて半分以下になると2巡倒れ込む。追撃は有効。隊員がHP回復を受けるとすぐに起き、回復を受けた隊員に噛みつく。

習性：骨まで喰う。仮死のスケルトンを1手で食べ、自身の最大HPの30％を回復。その骨は復活しない。

基礎能力：HP 49 / MP 8 / STR 14 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：解毒薬 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下8階。

story_123：腐肉鬼×1。逃走可。
戦闘開始命令：1スクリプト。q123.scene.gate。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-thorn_stag"></a>

### 荊角獣 (thorn_stag)

<img src="../../assets/images/monsters/thorn_stag.webp" width="160" alt="荊角獣">

画像ID：monster_thorn_stag。実ファイル：[assets/images/monsters/thorn_stag.webp](../../assets/images/monsters/thorn_stag.webp)。
画像共有：他の敵定義との共有なし。

習性：荊の角。直接攻撃を受けると攻撃者を荊で絡める。その者が次に直接攻撃すると反動でHPが減る。先に荊角獣へ火を当てると荊がすべて焼け落ちる。

基礎能力：HP 49 / MP 8 / STR 14 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：硬い茨 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下45〜69階。

story_125：荊角獣×1。逃走可。
戦闘開始命令：6スクリプト。q125.scene.entry・q125.flow.entry・q125.flow.after・q125.flow.village・q126.scene.entry・q126.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-debt_golem"></a>

### 借証の泥人形 (debt_golem)

<img src="../../assets/images/monsters/debt_golem.webp" width="160" alt="借証の泥人形">

画像ID：monster_debt_golem。実ファイル：[assets/images/monsters/debt_golem.webp](../../assets/images/monsters/debt_golem.webp)。
画像共有：他の敵定義との共有なし。

習性：早貸し。MPの空きが6以上の隊員に6MPを貸す。その隊員の次の手番終了時に8MPを回収し、不足1MPにつきHP3を失う。貸主が倒れれば取り立ては消える。

習性：薬の差し押さえ。手を差し出して予告。次の手番までに探索隊が最初に使った薬か調合薬を横取りし、主作用と副作用を自分に受ける。

基礎能力：HP 49 / MP 8 / STR 14 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

story_127：借証の泥人形×1。逃走可。
戦闘開始命令：2スクリプト。q127.scene.entry・q127.scene.terms。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-iron_moth"></a>

### 鉄喰い蛾 (iron_moth)

<img src="../../assets/images/monsters/iron_moth.webp" width="160" alt="鉄喰い蛾">

画像ID：monster_iron_moth。実ファイル：[assets/images/monsters/iron_moth.webp](../../assets/images/monsters/iron_moth.webp)。
画像共有：他の敵定義との共有なし。

習性：針を喰う。敵味方の返し針かダミー罠を新しい順に1本かじる。針で最大HPの20％を回復。ダミーは空振りになり、以後は見破る。

習性：鉄粉の鱗粉。隊員1人と他の魔物1体に鉄粉を付ける。一方が雷でHPを失うと同量が他方にも流れ、両方の鉄粉が落ちる。

基礎能力：HP 49 / MP 8 / STR 14 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下6〜10階、地下70〜100階。

story_128：鉄喰い蛾×1。逃走可。
戦闘開始命令：2スクリプト。q128.scene.entry・q128.scene.test。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-last_fort_guard"></a>

### 砦の守護獣 (last_fort_guard)

<img src="../../assets/images/monsters/last_fort_guard.webp" width="160" alt="砦の守護獣">

画像ID：monster_last_fort_guard。実ファイル：[assets/images/monsters/last_fort_guard.webp](../../assets/images/monsters/last_fort_guard.webp)。
画像共有：他の敵定義との共有なし。

習性：門前の番・門返し。最初の直接攻撃者を狙って強打する。防御で受けると突進を予告。狙われた隊員が先に攻撃すると突進が割り込み、再度防御して突進を受けると守護獣が1手スタンする。

基礎能力：HP 49 / MP 8 / STR 14 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：鎖帷子 1個 / 3.125％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

story_129：砦の守護獣×1。逃走可。
戦闘開始命令：1スクリプト。q129.scene.plan。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-moss_crawler"></a>

### 苔冠の小魔 (moss_crawler)

<img src="../../assets/images/monsters/moss_crawler.webp" width="160" alt="苔冠の小魔">

画像ID：monster_moss_crawler。実ファイル：[assets/images/monsters/moss_crawler.webp](../../assets/images/monsters/moss_crawler.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 49 / MP 8 / STR 14 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11〜24階。

story_130：苔冠の小魔×1。逃走可。
戦闘開始命令：2スクリプト。q130.scene.entry・q130.scene.crown。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-watchbox_mimic"></a>

### 詰所の擬態箱 (watchbox_mimic)

<img src="../../assets/images/monsters/watchbox_mimic.webp" width="160" alt="詰所の擬態箱">

画像ID：monster_watchbox_mimic。実ファイル：[assets/images/monsters/watchbox_mimic.webp](../../assets/images/monsters/watchbox_mimic.webp)。
画像共有：他の敵定義との共有なし。

習性：武器を噛む・隠し底。口を開けて最初に直接攻撃してきた隊員の武器をくわえる。別の隊員の打撃か、次の噛みつきで離す。噛みつきを防御した後、次の手番までに別の隊員が直接攻撃すると戦闘中に1度、傷薬を1個取り出せる。

基礎能力：HP 58 / MP 8 / STR 16 / VIT 7 / AGI 9 / INT 14。報酬：13G / 20EXP。
宝箱：鉄の剣 1個 / 6.25％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安11）。
2. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。

遭遇と参照先：

story_132：詰所の擬態箱×1。逃走可。
戦闘開始命令：3スクリプト。q132.scene.entry・q132.scene.test・q132.scene.isolate。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-stone_eater"></a>

### 石喰い獣 (stone_eater)

<img src="../../assets/images/monsters/stone_eater.webp" width="160" alt="石喰い獣">

画像ID：monster_stone_eater。実ファイル：[assets/images/monsters/stone_eater.webp](../../assets/images/monsters/stone_eater.webp)。
画像共有：他の敵定義との共有なし。

習性：石の腹。石を2個持って出現。手番ごとに1個吐く。打撃を受けると1個が飛び出して他の魔物に当たる。空腹時は1手で2個拾う。

習性：石虫の丸呑み。防御した石虫を呑み、次の手番に隊員へ吐いて強打する。スタンさせると石虫が飛び出して魔物1体に岩殻突進する。

基礎能力：HP 85 / MP 8 / STR 22 / VIT 10 / AGI 12 / INT 20。報酬：19G / 29EXP。
宝箱：発破薬 1個 / 6.25％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安17）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下6階。

story_166：石喰い獣×1。逃走可。
戦闘開始命令：1スクリプト。q166.scene.trial。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-footstep_stalker"></a>

### 足跡の追跡者 (footstep_stalker)

<img src="../../assets/images/monsters/footstep_stalker.webp" width="160" alt="足跡の追跡者">

画像ID：monster_footstep_stalker。実ファイル：[assets/images/monsters/footstep_stalker.webp](../../assets/images/monsters/footstep_stalker.webp)。
画像共有：他の敵定義との共有なし。

習性：足跡を覚える・追い噛み。一度噛んだ隊員を追い、他の隊員に直接攻撃されると狙いを移す。獲物が他の魔物に直接攻撃を当てると、1巡に1度割り込んで噛む。この噛みつきで罠も踏む。

基礎能力：HP 94 / MP 8 / STR 24 / VIT 11 / AGI 13 / INT 22。報酬：21G / 32EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 0.85。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安19）。
2. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安30）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

story_171：足跡の追跡者×1。逃走可。
戦闘開始命令：1スクリプト。q171.scene.watch。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-mirror_fang"></a>

### 鏡牙獣 (mirror_fang)

<img src="../../assets/images/monsters/mirror_fang.webp" width="160" alt="鏡牙獣">

画像ID：monster_mirror_fang。実ファイル：[assets/images/monsters/mirror_fang.webp](../../assets/images/monsters/mirror_fang.webp)。
画像共有：他の敵定義との共有なし。

習性：最後の術を映す。牙を開いてから次の手番まで、探索隊が最後に使った単体魔法を記憶する。次の手番に術を唱えた本人へ返す。

習性：双子の映し身。開戦時に分身を1体作る。本体の通常攻撃と強打に追撃。単体攻撃に当たると消え、同じ範囲攻撃が本体と分身の双方に当たると破片で隊員全員が傷つく。

基礎能力：HP 94 / MP 8 / STR 24 / VIT 11 / AGI 13 / INT 22。報酬：21G / 32EXP。
宝箱：青石の護符 1個 / 3.125％。
属性倍率：炎 1 / 物理 0.85。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安19）。
2. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安30）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下43〜69階。

story_175：鏡牙獣×1。逃走可。
戦闘開始命令：3スクリプト。q175.scene.entry・q175.flow.hidden・q175.flow.warning。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-battlefield_bonebeast"></a>

### 戦場の骸骨獣 (battlefield_bonebeast)

<img src="../../assets/images/monsters/battlefield_bonebeast.webp" width="160" alt="戦場の骸骨獣">

画像ID：monster_battlefield_bonebeast。実ファイル：[assets/images/monsters/battlefield_bonebeast.webp](../../assets/images/monsters/battlefield_bonebeast.webp)。
画像共有：他の敵定義との共有なし。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

基礎能力：HP 103 / MP 8 / STR 26 / VIT 12 / AGI 14 / INT 24。報酬：23G / 35EXP。
宝箱：旅の槍 1個 / 3.125％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安21）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

story_190：戦場の骸骨獣×1。逃走可。
戦闘開始命令：1スクリプト。q190.scene.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-kagaribi_soot_rat"></a>

### 煤ネズミ (kagaribi_soot_rat)

<img src="../../assets/images/monsters/kagaribi_soot_rat.webp" width="160" alt="煤ネズミ">

画像ID：monster_kagaribi_soot_rat。実ファイル：[assets/images/monsters/kagaribi_soot_rat.webp](../../assets/images/monsters/kagaribi_soot_rat.webp)。
画像共有：他の敵定義との共有なし。

外見：額から背に乾いた煤がこびりつき、喉と脇腹には灰褐色の地毛がのぞきます。

習性：煤煙。Lv5から、攻撃でダメージを与えた相手、または自身にダメージを与えた相手に25%でくらやみを1段階付与する。致命傷では被弾時の抽選に代わり、とどめを刺した相手に必ず1段階付与する。毒などで倒れた時は生存中の探索隊員からランダムに1人。最大Lv3。

基礎能力：HP 27 / MP 0 / STR 8 / VIT 3 / AGI 8 / INT 3。報酬：4G / 9EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安3）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下1〜5階、地下12〜29階。

kagaribi_roaming：煤ネズミ×1。逃走可。
通常遭遇候補：篝火の迷宮・1F 灯番の巡回路 (kagaribi_f1)、重み40。

kagaribi_pests：煤ネズミ×1・燭蝋スライム×1。逃走可。
通常遭遇候補：篝火の迷宮・1F 灯番の巡回路 (kagaribi_f1)、重み15。
戦闘開始命令：1スクリプト。q205.v11.ash。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

kagaribi_manifold_pair：煤ネズミ×1・灯蛾×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-kagaribi_wax_slime"></a>

### 燭蝋スライム (kagaribi_wax_slime)

<img src="../../assets/images/monsters/kagaribi_wax_slime.webp" width="160" alt="燭蝋スライム">

画像ID：monster_kagaribi_wax_slime。実ファイル：[assets/images/monsters/kagaribi_wax_slime.webp](../../assets/images/monsters/kagaribi_wax_slime.webp)。
画像共有：他の敵定義との共有なし。

習性：灯芯。炎で一度だけ点火し、2巡の間は行動を休み、巡末に最大HPの4分の1ずつ溶ける。灯蛾は燃えている芯に体当たりする。

基礎能力：HP 31 / MP 0 / STR 9 / VIT 4 / AGI 4 / INT 5。報酬：5G / 11EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安4）。

遭遇と参照先：

kagaribi_wax：燭蝋スライム×1。逃走可。
通常遭遇候補：篝火の迷宮・1F 灯番の巡回路 (kagaribi_f1)、重み35。
戦闘開始命令：1スクリプト。q209.v11.challenge。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

kagaribi_pests：煤ネズミ×1・燭蝋スライム×1。逃走可。
通常遭遇候補：篝火の迷宮・1F 灯番の巡回路 (kagaribi_f1)、重み15。
戦闘開始命令：1スクリプト。q205.v11.ash。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

kagaribi_wick_moth：燭蝋スライム×1・灯蛾×1。逃走可。
通常遭遇候補：篝火の迷宮・5F 煤けた回廊 (kagaribi_f2)、重み10。

<a id="monster-kagaribi_ember_moth"></a>

### 灯蛾 (kagaribi_ember_moth)

<img src="../../assets/images/monsters/kagaribi_ember_moth.webp" width="160" alt="灯蛾">

画像ID：monster_kagaribi_ember_moth。実ファイル：[assets/images/monsters/kagaribi_ember_moth.webp](../../assets/images/monsters/kagaribi_ember_moth.webp)。
画像共有：他の敵定義との共有なし。

習性：引火爆弾。火属性の攻撃が命中すると即死する。散り際に爆ぜ、生存中の味方からランダムに1人を選び、灯火の術に相当する火属性ダメージを与える。

基礎能力：HP 42 / MP 8 / STR 11 / VIT 5 / AGI 12 / INT 10。報酬：7G / 17EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 灯火の術 (fire)、MP4。優先度10、自身のMPが4以上、対象は探索隊の生存者からランダムに1人。魔力40%＋炎60%ダメージ（目安20）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下1〜100階。

kagaribi_moths：灯蛾×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

kagaribi_patrol_pair：灯蛾×1・赤錆の番兵×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

kagaribi_manifold_pair：煤ネズミ×1・灯蛾×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

kagaribi_prankster_pair：火つけ小僧×1・灯蛾×1。逃走可。
通常遭遇候補：篝火の迷宮・4F 交差路の詰所前 (kagaribi_crossroads)、重み10。

kagaribi_oil_beetle_moth：油虫×1・灯蛾×1。逃走可。
通常遭遇候補：篝火の迷宮・4F 交差路の詰所前 (kagaribi_crossroads)、重み10。

kagaribi_wick_moth：燭蝋スライム×1・灯蛾×1。逃走可。
通常遭遇候補：篝火の迷宮・5F 煤けた回廊 (kagaribi_f2)、重み10。

<a id="monster-kagaribi_ash_guard"></a>

### 赤錆の番兵 (kagaribi_ash_guard)

<img src="../../assets/images/monsters/kagaribi_ash_guard.webp" width="160" alt="赤錆の番兵">

画像ID：monster_kagaribi_ash_guard。実ファイル：[assets/images/monsters/kagaribi_ash_guard.webp](../../assets/images/monsters/kagaribi_ash_guard.webp)。
画像共有：他の敵定義との共有なし。

習性：身の丈を超す大剣。鉄の番兵大剣を装備して出現。本体の力は基礎値の半分、大剣は力＋16。水で錆びて補正が半減し、もう一度で壊れる。炎で落とし、スタンブレイクでも叩き落とせる。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

基礎能力：HP 57 / MP 0 / STR 13 / VIT 8 / AGI 5 / INT 5。報酬：10G / 21EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下9階。

kagaribi_guards：赤錆の番兵×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

kagaribi_patrol_pair：灯蛾×1・赤錆の番兵×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-kagaribi_cinder_golem"></a>

### 灰積みゴーレム (kagaribi_cinder_golem)

<img src="../../assets/images/monsters/kagaribi_cinder_golem.webp" width="160" alt="灰積みゴーレム">

画像ID：monster_kagaribi_cinder_golem。実ファイル：[assets/images/monsters/kagaribi_cinder_golem.webp](../../assets/images/monsters/kagaribi_cinder_golem.webp)。
画像共有：他の敵定義との共有なし。

習性：三層の灰殻。打撃ごとに灰殻が1枚崩れ、攻撃者にくらやみを付ける。水で次の1枚が湿り、灰が舞わなくなる。炎で乾く。3枚崩すと次の手番を殻の積み直しに使う。

基礎能力：HP 70 / MP 0 / STR 14 / VIT 10 / AGI 3 / INT 5。報酬：12G / 25EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。

遭遇と参照先：

kagaribi_golem：灰積みゴーレム×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

kagaribi_deep_pair：鎖引き骸骨×1・灰積みゴーレム×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-kagaribi_chain_bone"></a>

### 鎖引き骸骨 (kagaribi_chain_bone)

<img src="../../assets/images/monsters/kagaribi_chain_bone.webp" width="160" alt="鎖引き骸骨">

画像ID：monster_kagaribi_chain_bone。実ファイル：[assets/images/monsters/kagaribi_chain_bone.webp](../../assets/images/monsters/kagaribi_chain_bone.webp)。
画像共有：他の敵定義との共有なし。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

基礎能力：HP 68 / MP 0 / STR 15 / VIT 9 / AGI 7 / INT 7。報酬：12G / 26EXP。
宝箱：補修用の縄 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安10）。

遭遇と参照先：

kagaribi_bones：鎖引き骸骨×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

kagaribi_deep_pair：鎖引き骸骨×1・灰積みゴーレム×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-kagaribi_kiln_warden"></a>

### 炉守りの亡霊 (kagaribi_kiln_warden)

<img src="../../assets/images/monsters/kagaribi_kiln_warden.webp" width="160" alt="炉守りの亡霊">

画像ID：monster_kagaribi_kiln_warden。実ファイル：[assets/images/monsters/kagaribi_kiln_warden.webp](../../assets/images/monsters/kagaribi_kiln_warden.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 95 / MP 8 / STR 16 / VIT 9 / AGI 8 / INT 14。報酬：20G / 48EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 灯火の術 (fire)、MP4。優先度10、自身のMPが4以上、対象は探索隊の生存者からランダムに1人。魔力40%＋炎60%ダメージ（目安26）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安11）。

遭遇と参照先：

kagaribi_kiln_guard：炉守りの亡霊×1。逃走可。
戦闘開始命令：1スクリプト。kagaribi.kiln_hunt。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-kagaribi_altar_keeper"></a>

### 祭壇の火守 (kagaribi_altar_keeper)

<img src="../../assets/images/monsters/kagaribi_altar_keeper.webp" width="160" alt="祭壇の火守">

画像ID：monster_kagaribi_altar_keeper。実ファイル：[assets/images/monsters/kagaribi_altar_keeper.webp](../../assets/images/monsters/kagaribi_altar_keeper.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 650 / MP 120 / STR 32 / VIT 20 / AGI 9 / INT 30。報酬：100G / 1200EXP。
宝箱：傷薬 1個 / 100％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 炎嵐 (firestorm)、MP9。優先度30、第3ラウンドから3ラウンドごと、対象は探索隊の生存者全員。魔力20%＋炎80%ダメージ（目安38）。
2. 灯火の術 (fire)、MP4。優先度20、第2ラウンドから3ラウンドごと、対象は探索隊の生存者からランダムに1人。魔力40%＋炎60%ダメージ（目安52）。
3. 防御 (guard)、MP0。優先度10、条件なし、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。

遭遇と参照先：

kagaribi_altar_guardian：祭壇の火守×1。逃走可。
戦闘開始命令：1スクリプト。kagaribi.altar_keeper。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-kagaribi_oil_rat"></a>

### 油染みの煤ネズミ (kagaribi_oil_rat)

<img src="../../assets/images/monsters/kagaribi_oil_rat.webp" width="160" alt="油染みの煤ネズミ">

画像ID：monster_kagaribi_oil_rat。実ファイル：[assets/images/monsters/kagaribi_oil_rat.webp](../../assets/images/monsters/kagaribi_oil_rat.webp)。
画像共有：他の敵定義との共有なし。

習性：油なすり・不完全燃焼。油をまとって出現。直接攻撃されると油を攻撃者に移し、油の付いた隊員を噛んで取り戻す。油状態で炎を受けると全隊員に煙で8ダメージ、毒Lv1とくらやみを付与し、自分に2巡の煙幕を張る。防御中の隊員は煙のダメージが半分になり、毒を防ぐ。

基礎能力：HP 54 / MP 0 / STR 10 / VIT 5 / AGI 8 / INT 3。報酬：12G / 50EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安5）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25〜29階、地下56〜59階。

kagaribi_oil_roaming：油染みの煤ネズミ×1。逃走可。
通常遭遇候補：篝火の迷宮・2F 油蔵 (kagaribi_oilstore)、重み35 / 篝火の迷宮・4F 交差路の詰所前 (kagaribi_crossroads)、重み20 / 篝火の迷宮・3F 配油分岐室 (kagaribi_manifold)、重み20。

kagaribi_oil_pair：油染みの煤ネズミ×1・油蔵の燭蝋スライム×1。逃走可。
通常遭遇候補：篝火の迷宮・2F 油蔵 (kagaribi_oilstore)、重み15 / 篝火の迷宮・4F 交差路の詰所前 (kagaribi_crossroads)、重み15 / 篝火の迷宮・3F 配油分岐室 (kagaribi_manifold)、重み60。

kagaribi_shallow_manifold_pair：油染みの煤ネズミ×1・煤けた灯蛾×1。逃走可。
通常遭遇候補：篝火の迷宮・3F 配油分岐室 (kagaribi_manifold)、重み40。

<a id="monster-kagaribi_oil_wax"></a>

### 油蔵の燭蝋スライム (kagaribi_oil_wax)

<img src="../../assets/images/monsters/kagaribi_oil_wax.webp" width="160" alt="油蔵の燭蝋スライム">

画像ID：monster_kagaribi_oil_wax。実ファイル：[assets/images/monsters/kagaribi_oil_wax.webp](../../assets/images/monsters/kagaribi_oil_wax.webp)。
画像共有：他の敵定義との共有なし。

習性：芯つなぎ・封蝋・油自爆。3巡目終了時に自爆し、全隊員に爆発で15ダメージを与え、生き残った隊員に油を付ける。芯でつないだ相手へ炎が一度移る。物理斬撃で芯を切断できる。封じられた隊員の道具袋は、道具を使うと1手消費して開く。スライムへの炎でも開く。

基礎能力：HP 65 / MP 0 / STR 11 / VIT 5 / AGI 4 / INT 5。報酬：14G / 60EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安6）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下56〜59階。

kagaribi_oil_slime：油蔵の燭蝋スライム×1。逃走可。
通常遭遇候補：篝火の迷宮・2F 油蔵 (kagaribi_oilstore)、重み35 / 篝火の迷宮・4F 交差路の詰所前 (kagaribi_crossroads)、重み35。

kagaribi_oil_pair：油染みの煤ネズミ×1・油蔵の燭蝋スライム×1。逃走可。
通常遭遇候補：篝火の迷宮・2F 油蔵 (kagaribi_oilstore)、重み15 / 篝火の迷宮・4F 交差路の詰所前 (kagaribi_crossroads)、重み15 / 篝火の迷宮・3F 配油分岐室 (kagaribi_manifold)、重み60。

<a id="monster-kagaribi_soot_moth"></a>

### 煤けた灯蛾 (kagaribi_soot_moth)

<img src="../../assets/images/monsters/kagaribi_soot_moth.webp" width="160" alt="煤けた灯蛾">

画像ID：monster_kagaribi_soot_moth。実ファイル：[assets/images/monsters/kagaribi_soot_moth.webp](../../assets/images/monsters/kagaribi_soot_moth.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 95 / MP 12 / STR 16 / VIT 7 / AGI 12 / INT 14。報酬：16G / 95EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 灯火の術 (fire)、MP4。優先度10、自身のMPが4以上、対象は探索隊の生存者からランダムに1人。魔力40%＋炎60%ダメージ（目安26）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安11）。

遭遇と参照先：

kagaribi_shallow_moths：煤けた灯蛾×1。逃走可。
通常遭遇候補：篝火の迷宮・5F 煤けた回廊 (kagaribi_f2)、重み40 / 篝火の迷宮・6F 旧炭焼き場 (kagaribi_kilns)、重み25 / 篝火の迷宮・7F 中継篝火の広間 (kagaribi_relay)、重み40。

kagaribi_shallow_patrol_pair：煤けた灯蛾×1・巡回路の赤錆番兵×1。逃走可。
通常遭遇候補：篝火の迷宮・5F 煤けた回廊 (kagaribi_f2)、重み15 / 篝火の迷宮・6F 旧炭焼き場 (kagaribi_kilns)、重み15 / 篝火の迷宮・7F 中継篝火の広間 (kagaribi_relay)、重み15。

kagaribi_shallow_manifold_pair：油染みの煤ネズミ×1・煤けた灯蛾×1。逃走可。
通常遭遇候補：篝火の迷宮・3F 配油分岐室 (kagaribi_manifold)、重み40。

<a id="monster-kagaribi_patrol_guard"></a>

### 巡回路の赤錆番兵 (kagaribi_patrol_guard)

<img src="../../assets/images/monsters/kagaribi_patrol_guard.webp" width="160" alt="巡回路の赤錆番兵">

画像ID：monster_kagaribi_patrol_guard。実ファイル：[assets/images/monsters/kagaribi_patrol_guard.webp](../../assets/images/monsters/kagaribi_patrol_guard.webp)。
画像共有：他の敵定義との共有なし。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

基礎能力：HP 125 / MP 0 / STR 18 / VIT 10 / AGI 5 / INT 5。報酬：22G / 110EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安13）。

遭遇と参照先：

kagaribi_shallow_guards：巡回路の赤錆番兵×1。逃走可。
通常遭遇候補：篝火の迷宮・5F 煤けた回廊 (kagaribi_f2)、重み35 / 篝火の迷宮・7F 中継篝火の広間 (kagaribi_relay)、重み35。

kagaribi_shallow_patrol_pair：煤けた灯蛾×1・巡回路の赤錆番兵×1。逃走可。
通常遭遇候補：篝火の迷宮・5F 煤けた回廊 (kagaribi_f2)、重み15 / 篝火の迷宮・6F 旧炭焼き場 (kagaribi_kilns)、重み15 / 篝火の迷宮・7F 中継篝火の広間 (kagaribi_relay)、重み15。

<a id="monster-kagaribi_kiln_golem"></a>

### 炭焼き場の灰積み (kagaribi_kiln_golem)

<img src="../../assets/images/monsters/kagaribi_kiln_golem.webp" width="160" alt="炭焼き場の灰積み">

画像ID：monster_kagaribi_kiln_golem。実ファイル：[assets/images/monsters/kagaribi_kiln_golem.webp](../../assets/images/monsters/kagaribi_kiln_golem.webp)。
画像共有：他の敵定義との共有なし。

習性：熾火投げ・火種渡し。炎を受けると熾火を1個蓄える（最大3個）。手番に1個ずつ隊員へ投げる。他の魔物がいると50％で1個をその魔物に渡し、次の直接攻撃を炎にする。油状態なら直ちに引火する。打撃で熾火が1個落ち、他の魔物に火が当たる。

基礎能力：HP 175 / MP 0 / STR 22 / VIT 13 / AGI 3 / INT 5。報酬：28G / 150EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安17）。

遭遇と参照先：

kagaribi_shallow_golem：炭焼き場の灰積み×1。逃走可。
通常遭遇候補：篝火の迷宮・10F 深火の祭壇 (kagaribi_f3)、重み35 / 篝火の迷宮・6F 旧炭焼き場 (kagaribi_kilns)、重み50 / 篝火の迷宮・8F 最後の巡回路 (kagaribi_last_patrol)、重み35 / 篝火の迷宮・9F 帰らずの納骨堂 (kagaribi_ossuary)、重み35。

kagaribi_shallow_deep_pair：納骨堂の鎖引き×1・炭焼き場の灰積み×1。逃走可。
通常遭遇候補：篝火の迷宮・10F 深火の祭壇 (kagaribi_f3)、重み15 / 篝火の迷宮・8F 最後の巡回路 (kagaribi_last_patrol)、重み15。

kagaribi_ossuary_deep_pair：納骨堂の残骸兵×1・炭焼き場の灰積み×1。逃走可。
通常遭遇候補：篝火の迷宮・9F 帰らずの納骨堂 (kagaribi_ossuary)、重み15。

<a id="monster-kagaribi_ossuary_bone"></a>

### 納骨堂の鎖引き (kagaribi_ossuary_bone)

<img src="../../assets/images/monsters/kagaribi_ossuary_bone.webp" width="160" alt="納骨堂の鎖引き">

画像ID：monster_kagaribi_ossuary_bone。実ファイル：[assets/images/monsters/kagaribi_ossuary_bone.webp](../../assets/images/monsters/kagaribi_ossuary_bone.webp)。
画像共有：他の敵定義との共有なし。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

基礎能力：HP 150 / MP 0 / STR 23 / VIT 11 / AGI 11 / INT 7。報酬：26G / 140EXP。
宝箱：補修用の縄 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安18）。

遭遇と参照先：

kagaribi_shallow_bones：納骨堂の鎖引き×1。逃走可。
通常遭遇候補：篝火の迷宮・10F 深火の祭壇 (kagaribi_f3)、重み50 / 篝火の迷宮・8F 最後の巡回路 (kagaribi_last_patrol)、重み50。

kagaribi_shallow_deep_pair：納骨堂の鎖引き×1・炭焼き場の灰積み×1。逃走可。
通常遭遇候補：篝火の迷宮・10F 深火の祭壇 (kagaribi_f3)、重み15 / 篝火の迷宮・8F 最後の巡回路 (kagaribi_last_patrol)、重み15。

<a id="monster-kagaribi_ossuary_remnant"></a>

### 納骨堂の残骸兵 (kagaribi_ossuary_remnant)

<img src="../../assets/images/monsters/kagaribi_ossuary_remnant.webp" width="160" alt="納骨堂の残骸兵">

画像ID：monster_kagaribi_ossuary_remnant。実ファイル：[assets/images/monsters/kagaribi_ossuary_remnant.webp](../../assets/images/monsters/kagaribi_ossuary_remnant.webp)。
画像共有：他の敵定義との共有なし。

習性：肋骨の大盾。骨の大盾を装備して出現し、耐久＋18。打撃を当てると一撃で砕ける。炎や水では変化しない。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

基礎能力：HP 150 / MP 0 / STR 23 / VIT 11 / AGI 11 / INT 7。報酬：26G / 140EXP。
宝箱：補修用の縄 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安18）。

遭遇と参照先：

kagaribi_ossuary_bones：納骨堂の残骸兵×1。逃走可。
通常遭遇候補：篝火の迷宮・9F 帰らずの納骨堂 (kagaribi_ossuary)、重み40。

kagaribi_ossuary_deep_pair：納骨堂の残骸兵×1・炭焼き場の灰積み×1。逃走可。
通常遭遇候補：篝火の迷宮・9F 帰らずの納骨堂 (kagaribi_ossuary)、重み15。

ossuary_bone_carrier：納骨堂の残骸兵×1・骨虫×1。逃走可。
通常遭遇候補：篝火の迷宮・9F 帰らずの納骨堂 (kagaribi_ossuary)、重み10。

<a id="monster-waterway_sluice_beast"></a>

### 水門獣 (waterway_sluice_beast)

<img src="../../assets/images/monsters/waterway_sluice_beast.webp" width="160" alt="水門獣">

画像ID：monster_waterway_sluice_beast。実ファイル：[assets/images/monsters/waterway_sluice_beast.webp](../../assets/images/monsters/waterway_sluice_beast.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 800 / MP 120 / STR 34 / VIT 24 / AGI 8 / INT 30。報酬：100G / 600EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：物理 1 / 水 0.6 / 雷 1.2。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度20、奇数ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 水門落とし (gate_slam)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安47）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。

遭遇と参照先：

waterway_sluice_guardian：水門獣×1。逃走可。
戦闘開始命令：1スクリプト。waterway.sluice_beast。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-mine_shellbreaker"></a>

### 殻砕き獣 (mine_shellbreaker)

<img src="../../assets/images/monsters/mine_shellbreaker.webp" width="160" alt="殻砕き獣">

画像ID：monster_mine_shellbreaker。実ファイル：[assets/images/monsters/mine_shellbreaker.webp](../../assets/images/monsters/mine_shellbreaker.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 850 / MP 0 / STR 40 / VIT 30 / AGI 8 / INT 18。報酬：110G / 650EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：物理 1 / 氷 1.2。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度30、第1ラウンドから3ラウンドごと、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 殻を開いて息継ぎ (mine_shell_recover)、MP0。優先度20、第3ラウンドから3ラウンドごと、対象は自身。殻を開いた息継ぎを付与（防御 ×0.7 / 持続 1ターン）。
3. 殻砕きの突進 (mine_shell_charge)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安58）。 行動後、自身に開いた殻を付与（防御 ×0.7 / 持続 2ターン）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安35）。

遭遇と参照先：

mine_shell_guardian：殻砕き獣×1。逃走可。
戦闘開始命令：1スクリプト。mine.shellbreaker.10。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-garden_great_pruner"></a>

### 大剪定虫 (garden_great_pruner)

<img src="../../assets/images/monsters/garden_great_pruner.webp" width="160" alt="大剪定虫">

画像ID：monster_garden_great_pruner。実ファイル：[assets/images/monsters/garden_great_pruner.webp](../../assets/images/monsters/garden_great_pruner.webp)。
画像共有：他の敵定義との共有なし。

習性：伸びた枝を刈る・刃噛み。最後に強化を受けた隊員を大枝刈りで狙い、命中するとその強化を解除する。防御で受けると顎が噛み合い、次の手番は通常攻撃になる。蜜蝋ランプバチは蜜蝋で顎を直せる。

基礎能力：HP 760 / MP 0 / STR 38 / VIT 20 / AGI 15 / INT 28。報酬：100G / 700EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：物理 1 / 炎 1.1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 大枝刈り (garden_prune)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安54）。

遭遇と参照先：

garden_root_guardian：大剪定虫×1・殻甲アルマジロ×1。逃走可。
有限増援予定：蜜蝋ランプバチ（最短3巡、enemy_1撃破後、enemy_0生存中）。初期配置には含めません。
戦闘開始命令：1スクリプト。garden.root_gate.10。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-garden_root_shell"></a>

### 殻甲アルマジロ (garden_root_shell)

<img src="../../assets/images/monsters/garden_root_shell.webp" width="160" alt="殻甲アルマジロ">

画像ID：monster_garden_root_shell。実ファイル：[assets/images/monsters/garden_root_shell.webp](../../assets/images/monsters/garden_root_shell.webp)。
画像共有：他の敵定義との共有なし。

習性：転がり甲羅。防御中、仲間を狙った単体の物理攻撃に転がり込んで引き受ける。各巡1回。

手番行動：乱転がり。Lv8から、防御中に手番を迎えると2〜3回転がって攻撃する。攻撃ごとに、自分を除く敵味方の生存者から1体を等確率で選ぶ。同じ相手に続けて当たることもある。

基礎能力：HP 160 / MP 0 / STR 24 / VIT 18 / AGI 7 / INT 8。報酬：24G / 100EXP。
宝箱：柔らかな植物繊維 1個 / 12.5％。
属性倍率：物理 0.8 / 炎 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度10、連続防御が2手番未満、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下4〜13階、地下45〜69階。

garden_root_guardian：大剪定虫×1・殻甲アルマジロ×1。逃走可。
有限増援予定：蜜蝋ランプバチ（最短3巡、enemy_1撃破後、enemy_0生存中）。初期配置には含めません。
戦闘開始命令：1スクリプト。garden.root_gate.10。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-waterway_young_eel"></a>

### 通電ウナギの幼体 (waterway_young_eel)

<img src="../../assets/images/monsters/waterway_young_eel.webp" width="160" alt="通電ウナギの幼体">

画像ID：monster_waterway_young_eel。実ファイル：[assets/images/monsters/waterway_young_eel.webp](../../assets/images/monsters/waterway_young_eel.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：6〜7Fの単体雷術役。MP切れは弱い遠隔攻撃。

基礎能力：HP 38 / MP 12 / STR 9 / VIT 5 / AGI 10 / INT 13。報酬：8G / 20EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：雷 0.6 / 氷 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 水路の放電 (waterway_spark)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。魔力40%＋雷60%ダメージ（目安14）。
2. 細い水弾 (waterway_spit)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。投射攻撃。物理ダメージ（目安3）。

遭遇と参照先：

waterway_eel_lesson：通電ウナギの幼体×1。逃走可。
通常遭遇候補：灯守の地下水道・6F 操作室 (region_1_f2)、重み60。

waterway_croc_eel：水門ワニ×1・通電ウナギの幼体×1。逃走可。
通常遭遇候補：灯守の地下水道・7F 給金箱の水路 (region_1_canal_c)、重み70 / 灯守の地下水道・8F 棺の待避場 (region_1_lower_landing)、重み35。

<a id="monster-waterway_low_crocodile"></a>

### 深水門ワニ（低位） (waterway_low_crocodile)

<img src="../../assets/images/monsters/waterway_low_crocodile.webp" width="160" alt="深水門ワニ（低位）">

画像ID：monster_waterway_low_crocodile。実ファイル：[assets/images/monsters/waterway_low_crocodile.webp](../../assets/images/monsters/waterway_low_crocodile.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：初回だけ防御する前衛。火が弱点。

基礎能力：HP 115 / MP 12 / STR 24 / VIT 25 / AGI 6 / INT 7。報酬：12G / 45EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：物理 0.8 / 炎 1.2。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度30、第1ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

waterway_shallow_a：深水門ワニ（低位）×2・通電ウナギ（低位）×1。逃走可。
通常遭遇候補：灯守の地下水道・8F 棺の待避場 (region_1_lower_landing)、重み65 / 灯守の地下水道・9F 避難水路 (region_1_canal_d)、重み40。

waterway_shallow_b：深水門ワニ（低位）×1・大水車ビーバー（低位）×1・通電ウナギ（低位）×1・泥濾し貝（低位）×1。逃走可。
通常遭遇候補：灯守の地下水道・9F 避難水路 (region_1_canal_d)、重み60。

<a id="monster-waterway_low_beaver"></a>

### 大水車ビーバー（低位） (waterway_low_beaver)

<img src="../../assets/images/monsters/waterway_low_beaver.webp" width="160" alt="大水車ビーバー（低位）">

画像ID：monster_waterway_low_beaver。実ファイル：[assets/images/monsters/waterway_low_beaver.webp](../../assets/images/monsters/waterway_low_beaver.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：2・5・8…巡目に尾を構え、次の攻撃が強打になる。防御・妨害・先行撃破で対処。

基礎能力：HP 79 / MP 18 / STR 31 / VIT 14 / AGI 11 / INT 9。報酬：12G / 40EXP。
宝箱：柔らかな植物繊維 1個 / 12.5％。
属性倍率：水 0.7 / 雷 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 尾を引く構え（次は強打） (waterway_tail_ready)、MP0。優先度20、第2ラウンドから3ラウンドごと、対象は自身。尾の構え（次の攻撃は強打）を付与（次の行動の物理威力 ×1.6 / 次の本人の行動機会に消費）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安26）。

遭遇と参照先：

waterway_shallow_b：深水門ワニ（低位）×1・大水車ビーバー（低位）×1・通電ウナギ（低位）×1・泥濾し貝（低位）×1。逃走可。
通常遭遇候補：灯守の地下水道・9F 避難水路 (region_1_canal_d)、重み60。

<a id="monster-waterway_low_eel"></a>

### 通電ウナギ（低位） (waterway_low_eel)

<img src="../../assets/images/monsters/waterway_low_eel.webp" width="160" alt="通電ウナギ（低位）">

画像ID：monster_waterway_low_eel。実ファイル：[assets/images/monsters/waterway_low_eel.webp](../../assets/images/monsters/waterway_low_eel.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：中列から単体雷術。濡れは付けず、MP切れは弱い遠隔攻撃。

基礎能力：HP 60 / MP 36 / STR 16 / VIT 12 / AGI 16 / INT 28。報酬：12G / 40EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：雷 0.6 / 氷 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 水路の放電 (waterway_spark)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。魔力40%＋雷60%ダメージ（目安26）。
2. 細い水弾 (waterway_spit)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。投射攻撃。物理ダメージ（目安8）。

遭遇と参照先：

waterway_shallow_a：深水門ワニ（低位）×2・通電ウナギ（低位）×1。逃走可。
通常遭遇候補：灯守の地下水道・8F 棺の待避場 (region_1_lower_landing)、重み65 / 灯守の地下水道・9F 避難水路 (region_1_canal_d)、重み40。

waterway_shallow_b：深水門ワニ（低位）×1・大水車ビーバー（低位）×1・通電ウナギ（低位）×1・泥濾し貝（低位）×1。逃走可。
通常遭遇候補：灯守の地下水道・9F 避難水路 (region_1_canal_d)、重み60。

<a id="monster-waterway_low_clam"></a>

### 泥濾し貝（低位） (waterway_low_clam)

<img src="../../assets/images/monsters/waterway_low_clam.webp" width="160" alt="泥濾し貝（低位）">

画像ID：monster_waterway_low_clam。実ファイル：[assets/images/monsters/waterway_low_clam.webp](../../assets/images/monsters/waterway_low_clam.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：偶数巡だけ、生存する仲間一体の通常状態異常を一つ解除。回復はしない。

基礎能力：HP 63 / MP 32 / STR 15 / VIT 12 / AGI 9 / INT 24。報酬：10G / 35EXP。
宝箱：柔らかな植物繊維 1個 / 12.5％。
属性倍率：水 0.7。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 泥濾し (waterway_filter)、MP4。優先度20、偶数ラウンド、対象は敵側の生存者のうち、解除可能な状態異常を持つ1体（遭遇順）。次の順に、かかっている状態を1つ解除（毒・帰らぬ呪い・濡れ・衰弱・重度衰弱・魔力障害・劇毒・呪毒・まひ・くらやみ・呪文封印・スキル封印・アイテム封印・こんらん・ねむり・鈍重・狂暴化・暴発・被クリティカルアップ・被確定クリティカル）。
2. 細い水弾 (waterway_spit)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。投射攻撃。物理ダメージ（目安7）。

遭遇と参照先：

waterway_shallow_b：深水門ワニ（低位）×1・大水車ビーバー（低位）×1・通電ウナギ（低位）×1・泥濾し貝（低位）×1。逃走可。
通常遭遇候補：灯守の地下水道・9F 避難水路 (region_1_canal_d)、重み60。

<a id="monster-mine_low_armadillo"></a>

### 厚殻アルマジロ（低位） (mine_low_armadillo)

<img src="../../assets/images/monsters/mine_low_armadillo.webp" width="160" alt="厚殻アルマジロ（低位）">

画像ID：monster_mine_low_armadillo。実ファイル：[assets/images/monsters/mine_low_armadillo.webp](../../assets/images/monsters/mine_low_armadillo.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：初回だけ防御。硬い殻には火が有効。

基礎能力：HP 115 / MP 12 / STR 24 / VIT 25 / AGI 6 / INT 7。報酬：12G / 45EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：物理 0.6 / 炎 1.4。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度30、第1ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下16〜19階、地下25〜44階。

mine_shallow_a：厚殻アルマジロ（低位）×1・深掘りモグラ（低位）×1・塩噴き蟹（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・7F 巻上詰所 (region_2_f7)、重み60 / 塩哭きの廃坑・8F 割晶坑 (region_2_f8)、重み40。

mine_shallow_b：厚殻アルマジロ（低位）×2・塩噴き蟹（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・8F 割晶坑 (region_2_f8)、重み60 / 塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み30。

<a id="monster-mine_low_mole"></a>

### 深掘りモグラ（低位） (mine_low_mole)

<img src="../../assets/images/monsters/mine_low_mole.webp" width="160" alt="深掘りモグラ（低位）">

画像ID：monster_mine_low_mole。実ファイル：[assets/images/monsters/mine_low_mole.webp](../../assets/images/monsters/mine_low_mole.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：2・5・8…巡目に構え、次の行動で防御の一部を貫く突進。防御行動は有効。突進後は次巡まで自身の防御が低下。

基礎能力：HP 79 / MP 18 / STR 31 / VIT 14 / AGI 11 / INT 9。報酬：12G / 40EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：氷 1.3。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 低位の貫通突進 (mine_drill_charge)、MP0。優先度30、自身に「低い構え（次は貫通突進）」がある間、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安44）。 行動後、自身に突進後の隙を付与（防御 ×0.7 / 持続 2ターン）。
2. 低く身構える（次は突進） (mine_drill_ready)、MP0。優先度20、第2ラウンドから3ラウンドごと、対象は自身。この手番は攻撃せず、次の行動に貫通突進を準備する。スタンで構えを妨げるか、準備後の手番を止めると突進を使わない。 低い構え（次は貫通突進）を付与（次の行動の物理威力 ×1 / 次の本人の行動機会に消費）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安26）。

遭遇と参照先：

mine_mole_lesson：深掘りモグラ（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・6F 旧運搬線 (region_2_f6)、重み30。

mine_shallow_a：厚殻アルマジロ（低位）×1・深掘りモグラ（低位）×1・塩噴き蟹（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・7F 巻上詰所 (region_2_f7)、重み60 / 塩哭きの廃坑・8F 割晶坑 (region_2_f8)、重み40。

mine_shallow_c：深掘りモグラ（低位）×1・結晶ハサミ（低位）×1・塩噴き蟹（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み60。

mine_molt_burrow：地雷虫×1・深掘りモグラ（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み10。

<a id="monster-mine_low_crab"></a>

### 塩噴き蟹（低位） (mine_low_crab)

<img src="../../assets/images/monsters/mine_low_crab.webp" width="160" alt="塩噴き蟹（低位）">

画像ID：monster_mine_low_crab。実ファイル：[assets/images/monsters/mine_low_crab.webp](../../assets/images/monsters/mine_low_crab.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：中列から単体の土術。MP切れは弱い晶片投げ。装備の塩は戦闘開始時以外に増やさない。

基礎能力：HP 60 / MP 36 / STR 16 / VIT 12 / AGI 16 / INT 28。報酬：12G / 40EXP。
宝箱：機関部品 1個 / 12.5％。
属性倍率：氷 1.2。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 塩晶弾 (mine_salt_bolt)、MP4。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。投射攻撃。魔力40%＋地60%ダメージ（目安26）。
2. 細い晶片投げ (mine_shard_shot)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。投射攻撃。物理ダメージ（目安8）。

遭遇と参照先：

mine_shallow_a：厚殻アルマジロ（低位）×1・深掘りモグラ（低位）×1・塩噴き蟹（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・7F 巻上詰所 (region_2_f7)、重み60 / 塩哭きの廃坑・8F 割晶坑 (region_2_f8)、重み40。

mine_shallow_b：厚殻アルマジロ（低位）×2・塩噴き蟹（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・8F 割晶坑 (region_2_f8)、重み60 / 塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み30。

mine_shallow_c：深掘りモグラ（低位）×1・結晶ハサミ（低位）×1・塩噴き蟹（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み60。

<a id="monster-mine_low_sentinel"></a>

### 鉱脈の見張り（低位） (mine_low_sentinel)

<img src="../../assets/images/monsters/mine_low_sentinel.webp" width="160" alt="鉱脈の見張り（低位）">

画像ID：monster_mine_low_sentinel。実ファイル：[assets/images/monsters/mine_low_sentinel.webp](../../assets/images/monsters/mine_low_sentinel.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：奇数巡に未補強の生存者一体へ2巡の防御補助。同じ補助は重複せず、対象がなければ晶片投げ。

基礎能力：HP 63 / MP 32 / STR 15 / VIT 12 / AGI 9 / INT 24。報酬：10G / 35EXP。
宝箱：柔らかな植物繊維 1個 / 12.5％。
属性倍率：炎 1.2。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 鉱脈の補強 (mine_vein_ward)、MP4。優先度20、奇数ラウンド、対象は敵側の生存者のうち、技能が付ける補助を持たない1体（遭遇順）。鉱脈の補強を付与（防御 ×1.3 / 持続 2ターン）。
2. 細い晶片投げ (mine_shard_shot)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。投射攻撃。物理ダメージ（目安7）。

遭遇と参照先：

mine_shallow_b：厚殻アルマジロ（低位）×2・塩噴き蟹（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・8F 割晶坑 (region_2_f8)、重み60 / 塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み30。

mine_shallow_c：深掘りモグラ（低位）×1・結晶ハサミ（低位）×1・塩噴き蟹（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み60。

mine_molt_burrow：地雷虫×1・深掘りモグラ（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み10。

<a id="monster-mine_low_scissors"></a>

### 結晶ハサミ（低位） (mine_low_scissors)

<img src="../../assets/images/monsters/mine_low_scissors.webp" width="160" alt="結晶ハサミ（低位）">

画像ID：monster_mine_low_scissors。実ファイル：[assets/images/monsters/mine_low_scissors.webp](../../assets/images/monsters/mine_low_scissors.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：奇数巡は単体強打、偶数巡は弱い爪。装備を壊さず、塩を追加しない。

基礎能力：HP 60 / MP 24 / STR 27 / VIT 11 / AGI 19 / INT 14。報酬：12G / 40EXP。
宝箱：柔らかな植物繊維 1個 / 12.5％。
属性倍率：物理 0.9。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 結晶の強爪 (mine_crystal_claw)、MP0。優先度10、奇数ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安28）。
2. 結晶の小爪 (mine_light_claw)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

mine_shallow_c：深掘りモグラ（低位）×1・結晶ハサミ（低位）×1・塩噴き蟹（低位）×1・鉱脈の見張り（低位）×1。逃走可。
通常遭遇候補：塩哭きの廃坑・9F 試錐場 (region_2_f9)、重み60。

<a id="monster-kagaribi_chimney_rat"></a>

### 煤ネズミ（煙突掃除屋） (kagaribi_chimney_rat)

<img src="../../assets/images/monsters/kagaribi_chimney_rat.webp" width="160" alt="煤ネズミ（煙突掃除屋）">

画像ID：monster_kagaribi_chimney_rat。実ファイル：[assets/images/monsters/kagaribi_chimney_rat.webp](../../assets/images/monsters/kagaribi_chimney_rat.webp)。
画像共有：他の敵定義との共有なし。

外見：細い身体を低く構えています。高く反った尾の先には、煙突をこすって煤を集めるブラシ状の毛束があります。

習性：尾の煤玉。尾に煤玉を集め、次の手番に残りHPが最も低い隊員を攻撃してくらやみにする。打撃で煙突掃除屋へ跳ね返せる。水を当てると煤が流れる。

基礎能力：HP 92 / MP 0 / STR 16 / VIT 7 / AGI 16 / INT 3。報酬：16G / 95EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安11）。

遭遇と参照先：

kagaribi_chimney_rat_solo：煤ネズミ（煙突掃除屋）×1。逃走可。
通常遭遇候補：篝火の迷宮・6F 旧炭焼き場 (kagaribi_kilns)、重み10。

<a id="monster-kagaribi_soot_ball"></a>

### 煤ネズミ（煤玉） (kagaribi_soot_ball)

<img src="../../assets/images/monsters/kagaribi_soot_ball.webp" width="160" alt="煤ネズミ（煤玉）">

画像ID：monster_kagaribi_soot_ball。実ファイル：[assets/images/monsters/kagaribi_soot_ball.webp](../../assets/images/monsters/kagaribi_soot_ball.webp)。
画像共有：他の敵定義との共有なし。

外見：丸い煤まみれの毛玉から大きな耳が突き出ています。前足でよくぬぐう両頬だけは白く見えます。

習性：なし。

基礎能力：HP 27 / MP 0 / STR 8 / VIT 4 / AGI 7 / INT 3。報酬：4G / 9EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度10、第1ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安3）。

遭遇と参照先：

kagaribi_soot_ball_solo：煤ネズミ（煤玉）×1。逃走可。
通常遭遇候補：篝火の迷宮・1F 灯番の巡回路 (kagaribi_f1)、重み10。

<a id="monster-kagaribi_torch_thief"></a>

### 煤ネズミ（松明泥棒） (kagaribi_torch_thief)

<img src="../../assets/images/monsters/kagaribi_torch_thief.webp" width="160" alt="煤ネズミ（松明泥棒）">

画像ID：monster_kagaribi_torch_thief。実ファイル：[assets/images/monsters/kagaribi_torch_thief.webp](../../assets/images/monsters/kagaribi_torch_thief.webp)。
画像共有：他の敵定義との共有なし。

外見：鼻先と目の周りを煤で黒くしたネズミです。燃えさしの松明を両前足で抱え、肩越しに振り返ります。

習性：松明を落とす・暗がりへ逃走。最初の直接攻撃で松明が攻撃者に渡り、その隊員の次の直接攻撃に炎が付く。松明を持つままHP半分以下になると次の手番に逃げる。水で松明が消えて逃走をやめ、スタンでも逃走を阻止できる。

基礎能力：HP 54 / MP 0 / STR 10 / VIT 5 / AGI 10 / INT 3。報酬：12G / 50EXP。
宝箱：燃えさしの松明 1個 / 100％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安5）。

遭遇と参照先：

kagaribi_torch_thief_solo：煤ネズミ（松明泥棒）×1。逃走可。
通常遭遇候補：篝火の迷宮・4F 交差路の詰所前 (kagaribi_crossroads)、重み10。

<a id="monster-kagaribi_torch_prankster"></a>

### 火つけ小僧 (kagaribi_torch_prankster)

<img src="../../assets/images/monsters/torch_prankster.webp" width="160" alt="火つけ小僧">

画像ID：monster_kagaribi_torch_prankster。実ファイル：[assets/images/monsters/torch_prankster.webp](../../assets/images/monsters/torch_prankster.webp)。
画像共有：他の敵定義との共有なし。

尾の先で松明を抱えた小さな火トカゲ。腹ばいで忍び寄り、よそを向いたまま火先だけをそっと突き出します。

習性：なし。

基礎能力：HP 56 / MP 0 / STR 11 / VIT 6 / AGI 13 / INT 6。報酬：12G / 54EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：炎 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 火遊び (torch_play)、MP0。優先度1、条件なし、対象は敵味方の生存者全員からランダムに1体（使用者を含む）。炎ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下3〜100階。

kagaribi_prankster_pair：火つけ小僧×1・灯蛾×1。逃走可。
通常遭遇候補：篝火の迷宮・4F 交差路の詰所前 (kagaribi_crossroads)、重み10。

<a id="monster-kagaribi_torch_ringleader"></a>

### 火つけ大将 (kagaribi_torch_ringleader)

<img src="../../assets/images/monsters/torch_ringleader.webp" width="160" alt="火つけ大将">

画像ID：monster_kagaribi_torch_ringleader。実ファイル：[assets/images/monsters/torch_ringleader.webp](../../assets/images/monsters/torch_ringleader.webp)。
画像共有：他の敵定義との共有なし。

太い尾で松明を持ち上げる、大きな火トカゲ。喉袋を膨らませてひと声鳴くと、灯蛾が火のまわりに集まります。

習性：なし。

基礎能力：HP 124 / MP 0 / STR 18 / VIT 10 / AGI 14 / INT 10。報酬：22G / 115EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：炎 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 集合笛 (moth_whistle)、MP0。優先度3、条件なし、対象は自身の松明に灯蛾を2〜3体呼ぶ（各大将につき1戦1回）。喉袋を震わせ、笛のような鳴き声で灯蛾を2〜3体呼びます。各大将につき1戦1回。
2. 火祭り (torch_festival)、MP0。優先度2、条件なし、対象は集合笛の後、生き残った灯蛾すべて。炎ダメージ（目安12）。
3. 火遊び (torch_play)、MP0。優先度1、条件なし、対象は敵味方の生存者全員からランダムに1体（使用者を含む）。炎ダメージ（目安8）。

遭遇と参照先：

kagaribi_ringleader：火つけ大将×1。逃走可。
通常遭遇候補：篝火の迷宮・7F 中継篝火の広間 (kagaribi_relay)、重み10。

<a id="monster-kagaribi_oil_beetle"></a>

### 油虫 (kagaribi_oil_beetle)

<img src="../../assets/images/monsters/oil_beetle.webp" width="160" alt="油虫">

画像ID：monster_oil_beetle。実ファイル：[assets/images/monsters/oil_beetle.webp](../../assets/images/monsters/oil_beetle.webp)。
画像共有：他の敵定義との共有なし。

壺そっくりの腹を六本脚で支える甲虫。身をかがめると、腹にためた琥珀色の油を口からひと吹きします。油を浴びた相手は、火属性の一撃で2倍のダメージを受け、火だるまになります。

習性：燃え尽き。火属性の攻撃が命中すると、その個体だけが燃え尽きて即死する。

基礎能力：HP 48 / MP 6 / STR 9 / VIT 7 / AGI 13 / INT 3。報酬：9G / 42EXP。
宝箱：予備灯油 1個 / 12.5％。
属性倍率：炎 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 油吹き (oil_spray)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。命中時100%で油状態Lv1を付与（3ターン、火属性ダメージを受けると、その一撃が2倍になり、油状態が火だるまに変わります。 自分が火属性攻撃を実行した場合も、攻撃後に油に引火して火だるまになります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下3〜100階。

kagaribi_oil_beetle_solo：油虫×1。逃走可。
通常遭遇候補：篝火の迷宮・2F 油蔵 (kagaribi_oilstore)、重み15。

kagaribi_oil_beetle_moth：油虫×1・灯蛾×1。逃走可。
通常遭遇候補：篝火の迷宮・4F 交差路の詰所前 (kagaribi_crossroads)、重み10。

<a id="monster-plague_rat"></a>

### 疫病ネズミ (plague_rat)

<img src="../../assets/images/monsters/plague_rat.webp" width="160" alt="疫病ネズミ">

画像ID：monster_plague_rat。実ファイル：[assets/images/monsters/plague_rat.webp](../../assets/images/monsters/plague_rat.webp)。
画像共有：他の敵定義との共有なし。

外見：黄ばんだ毛皮の下で背骨が浮き、尖った前歯で相手に噛みつきます。

習性：なし。

基礎能力：HP 72 / MP 0 / STR 17 / VIT 7 / AGI 12 / INT 4。報酬：6G / 32EXP。
宝箱：薬効葉 1個 / 12.5％。
属性倍率：物理 1 / 炎 1 / 光 1 / 闇 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 病牙 (plague_bite)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。続いて命中時35%で病気Lv1を付与（再付与で1段階上昇、最大Lv3、力・防御・速さ・知力が10／20／30%低下し、行動時に10／20／30%で一手休む。解除まで続く。）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下8〜29階。

<a id="monster-scabbard_hermit"></a>

### 鞘ヤドカリ (scabbard_hermit)

<img src="../../assets/images/monsters/scabbard_hermit.webp" width="160" alt="鞘ヤドカリ">

画像ID：monster_scabbard_hermit。実ファイル：[assets/images/monsters/scabbard_hermit.webp](../../assets/images/monsters/scabbard_hermit.webp)。
画像共有：他の敵定義との共有なし。

外見：割れた鞘を背負い、口金から赤い眼をのぞかせます。

習性：空鞘の居合。素手では鞘を開いて防御する。地面の剣を拾うのに1手使い、次の手番から抜刀返しで強打する。赤熱した剣はその巡は拾えない。剣を落とすか壊すと待機に戻る。

設計上の役割：空鞘を開いて剣を待ちます。拾う手番と抜刀する手番の間に、剣か変身した本体を狙えます。

基礎能力：HP 44 / MP 0 / STR 5 / VIT 9 / AGI 5 / INT 3。報酬：6G / 32EXP。
宝箱：補修用の縄 1個 / 6.25％。
属性倍率：すべて1倍。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 防御 (guard)、MP0。優先度0、条件なし、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。

遭遇と参照先：

千変の迷宮の通常遭遇：地下8〜9階。

<a id="monster-porter_ant"></a>

### 荷運び蟻 (porter_ant)

<img src="../../assets/images/monsters/colony/porter_ant.webp" width="160" alt="荷運び蟻">

画像ID：monster_porter_ant。実ファイル：[assets/images/monsters/colony/porter_ant.webp](../../assets/images/monsters/colony/porter_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：仲間のHPが半分以下になると、運んできた種でHPが最も減った仲間を手当てします。

基礎能力：HP 45 / MP 3 / STR 12 / VIT 6 / AGI 7 / INT 6。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度20、生存する魔物にHPが半分以下の個体がいる、対象はHPが半分以下の魔物のうち、残りHPの割合が最も低い1体。HPを回復（基礎回復量23、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安7）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下4階、地下6〜7階、地下18階。

<a id="monster-leaf_ant"></a>

### 葉切り蟻 (leaf_ant)

<img src="../../assets/images/monsters/colony/leaf_ant.webp" width="160" alt="葉切り蟻">

画像ID：monster_leaf_ant。実ファイル：[assets/images/monsters/colony/leaf_ant.webp](../../assets/images/monsters/colony/leaf_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：奇数巡に隊員1人を切り、出血を1段付けます。

基礎能力：HP 61 / MP 3 / STR 14 / VIT 7 / AGI 8 / INT 7。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 掛け刃 (saw_catch)、MP0。優先度20、奇数ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下6〜7階、地下10階。

<a id="monster-soldier_ant"></a>

### 兵隊蟻 (soldier_ant)

<img src="../../assets/images/monsters/colony/soldier_ant.webp" width="160" alt="兵隊蟻">

画像ID：monster_soldier_ant。実ファイル：[assets/images/monsters/colony/soldier_ant.webp](../../assets/images/monsters/colony/soldier_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：出血中の隊員を強打します。葉切り蟻の切り傷を狙います。

基礎能力：HP 69 / MP 3 / STR 16 / VIT 8 / AGI 8 / INT 8。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 強打 (power)、MP3。優先度20、条件なし、対象は出血中の隊員1人（いなければ別の行動）。物理ダメージ（目安17）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下7〜9階、地下12階。

<a id="monster-honeypot_ant"></a>

### 蜜壺蟻 (honeypot_ant)

<img src="../../assets/images/monsters/colony/honeypot_ant.webp" width="160" alt="蜜壺蟻">

画像ID：monster_honeypot_ant。実ファイル：[assets/images/monsters/colony/honeypot_ant.webp](../../assets/images/monsters/colony/honeypot_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：自分のHPが半分を切ると、腹に蓄えた蜜で魔物全員を回復します。

基礎能力：HP 50 / MP 8 / STR 12 / VIT 6 / AGI 9 / INT 13。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 薬草の霧 (group_heal)、MP8。優先度20、自身のHPが50％未満、対象は敵側の生存者全員。HPを回復（基礎回復量16、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安7）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下8階、地下13階。

<a id="monster-herald_ant"></a>

### 呼子蟻 (herald_ant)

<img src="../../assets/images/monsters/colony/herald_ant.webp" width="160" alt="呼子蟻">

画像ID：monster_herald_ant。実ファイル：[assets/images/monsters/colony/herald_ant.webp](../../assets/images/monsters/colony/herald_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：最初の手番に兵隊蟻を1体呼びます。以降は3巡ごとに貫通突き。

基礎能力：HP 93 / MP 3 / STR 20 / VIT 10 / AGI 9 / INT 10。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 貫通突き (pierce)、MP4。優先度20、第3ラウンドから3ラウンドごと、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安22）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下10階。

<a id="monster-salvage_ant"></a>

### 回収蟻 (salvage_ant)

<img src="../../assets/images/monsters/colony/salvage_ant.webp" width="160" alt="回収蟻">

画像ID：monster_salvage_ant。実ファイル：[assets/images/monsters/colony/salvage_ant.webp](../../assets/images/monsters/colony/salvage_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：隊員が仕掛けた罠を見つけると、攻撃をやめて1基取り除きます。ダミー罠を優先します。

基礎能力：HP 123 / MP 4 / STR 19 / VIT 22 / AGI 6 / INT 13。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 罠解除 (battle_disarm)、MP2。優先度20、隊員が設置した罠が残っている、対象は自身。戦場の罠を1基解除する。敵側を優先し、その陣営のダミーがあれば先に1基取り除く。ダミーが尽きると、最も古い本物を解除する。。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12階、地下24階。

<a id="monster-door_ant"></a>

### 門番蟻 (door_ant)

<img src="../../assets/images/monsters/colony/door_ant.webp" width="160" alt="門番蟻">

画像ID：monster_door_ant。実ファイル：[assets/images/monsters/colony/door_ant.webp](../../assets/images/monsters/colony/door_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：奇数巡に門のような頭で防御し、偶数巡に攻撃します。

基礎能力：HP 132 / MP 4 / STR 20 / VIT 23 / AGI 7 / INT 14。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 巣門を閉じる (colony_guard)、MP0。優先度20、奇数ラウンド、対象は自身。次の自分の手番まで防御し、受けるダメージを50%にする。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下13階、地下15階、地下20〜21階、地下23〜24階。

<a id="monster-acid_ant"></a>

### 酸吹き蟻 (acid_ant)

<img src="../../assets/images/monsters/colony/acid_ant.webp" width="160" alt="酸吹き蟻">

画像ID：monster_acid_ant。実ファイル：[assets/images/monsters/colony/acid_ant.webp](../../assets/images/monsters/colony/acid_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：偶数巡に隊員1人へ蟻酸を飛ばし、物理ダメージと弱体を与えます。

基礎能力：HP 111 / MP 0 / STR 22 / VIT 12 / AGI 12 / INT 15。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 蟻酸飛ばし (colony_acid)、MP0。優先度20、偶数ラウンド、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。続いて命中時100%で衰弱Lv1を付与（3ターン、Lv1は力と防御が75%。12歩または3ターンで解除。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15階、地下18階。

<a id="monster-undertaker_ant"></a>

### 葬列蟻 (undertaker_ant)

<img src="../../assets/images/monsters/colony/undertaker_ant.webp" width="160" alt="葬列蟻">

画像ID：monster_undertaker_ant。実ファイル：[assets/images/monsters/colony/undertaker_ant.webp](../../assets/images/monsters/colony/undertaker_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：仲間が1体でも倒れると、現在HPが最も低い隊員を2回噛みます。

基礎能力：HP 157 / MP 3 / STR 30 / VIT 15 / AGI 11 / INT 16。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 弔い挟み (colony_mandible)、MP0。優先度20、倒れた魔物がいる、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安25）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安25）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下18階。

<a id="monster-queen_ant"></a>

### 女王蟻 (queen_ant)

<img src="../../assets/images/monsters/colony/queen_ant.webp" width="160" alt="女王蟻">

画像ID：monster_queen_ant。実ファイル：[assets/images/monsters/colony/queen_ant.webp](../../assets/images/monsters/colony/queen_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：兵隊蟻を1体呼び、仲間のHPが半分以下になると巣全体を回復します。

基礎能力：HP 130 / MP 8 / STR 27 / VIT 14 / AGI 14 / INT 33。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 薬草の霧 (group_heal)、MP8。優先度20、生存する魔物にHPが半分以下の個体がいる、対象は敵側の生存者全員。HPを回復（基礎回復量29、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安22）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下24階。

<a id="monster-nectar_bee"></a>

### 蜜運び蜂 (nectar_bee)

<img src="../../assets/images/monsters/colony/nectar_bee.webp" width="160" alt="蜜運び蜂">

画像ID：monster_nectar_bee。実ファイル：[assets/images/monsters/colony/nectar_bee.webp](../../assets/images/monsters/colony/nectar_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：仲間のHPが半分以下になると花蜜で手当てします。はちみつに呼ばれて現れます。

基礎能力：HP 35 / MP 8 / STR 9 / VIT 5 / AGI 8 / INT 10。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度20、生存する魔物にHPが半分以下の個体がいる、対象はHPが半分以下の魔物のうち、残りHPの割合が最も低い1体。HPを回復（基礎回復量29、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安4）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下5階、地下7階、地下11〜12階、地下14階。

<a id="monster-barb_bee"></a>

### 返し針蜂 (barb_bee)

<img src="../../assets/images/monsters/colony/barb_bee.webp" width="160" alt="返し針蜂">

画像ID：monster_barb_bee。実ファイル：[assets/images/monsters/colony/barb_bee.webp](../../assets/images/monsters/colony/barb_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：最初に刺した隊員1人に針を残して毒と出血を付け、以後は通常攻撃します。

基礎能力：HP 59 / MP 0 / STR 13 / VIT 7 / AGI 9 / INT 8。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 置き針 (colony_barb)、MP0。優先度20、返し針をまだ使っていない、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。続いて命中時100%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。続いて命中時100%で出血Lv1を付与（2ターン、再付与で1段階上昇、最大Lv3、巡末に最大HPの3％・6％・9％を失います。再付与で最大3段階まで深まり、残りが2巡に戻ります。防御するとその巡の出血が1段浅くなります。）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下7階、地下9階、地下11階。

<a id="monster-gale_bee"></a>

### 風切り蜂 (gale_bee)

<img src="../../assets/images/monsters/colony/gale_bee.webp" width="160" alt="風切り蜂">

画像ID：monster_gale_bee。実ファイル：[assets/images/monsters/colony/gale_bee.webp](../../assets/images/monsters/colony/gale_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：奇数巡に風の魔法を使い、命中した隊員の煙幕を吹き払います。

基礎能力：HP 55 / MP 8 / STR 13 / VIT 7 / AGI 9 / INT 15。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 風払い (gust_spell)、MP3。優先度20、奇数ラウンド、対象は探索隊の生存者からランダムに1人。魔力40%＋風60%ダメージ（目安28）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下9階、地下16階、地下20階。

<a id="monster-stitch_bee"></a>

### 縫い針蜂 (stitch_bee)

<img src="../../assets/images/monsters/colony/stitch_bee.webp" width="160" alt="縫い針蜂">

画像ID：monster_stitch_bee。実ファイル：[assets/images/monsters/colony/stitch_bee.webp](../../assets/images/monsters/colony/stitch_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：出血した仲間を優先して縫い、出血を止めて回復します。

基礎能力：HP 65 / MP 8 / STR 15 / VIT 8 / AGI 10 / INT 17。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 針縫い (colony_stitch)、MP0。優先度20、条件なし、対象は敵側の生存者のうち、解除可能な状態異常を持つ1体（遭遇順）。次の順に、かかっている状態を1つ解除（出血）。続いてHPを回復（基礎回復量38、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安10）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下11階、地下17階、地下25〜27階。

<a id="monster-spark_bee"></a>

### 火花蜂 (spark_bee)

<img src="../../assets/images/monsters/colony/spark_bee.webp" width="160" alt="火花蜂">

画像ID：monster_spark_bee。実ファイル：[assets/images/monsters/colony/spark_bee.webp](../../assets/images/monsters/colony/spark_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：偶数巡に火の魔法を放ちます。油状態の隊員に当たると火だるまにします。

基礎能力：HP 70 / MP 8 / STR 16 / VIT 8 / AGI 10 / INT 18。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 灯火の術 (fire)、MP4。優先度20、偶数ラウンド、対象は探索隊の生存者からランダムに1人。魔力40%＋炎60%ダメージ（目安32）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下12階。

<a id="monster-frost_bee"></a>

### 氷蜜蜂 (frost_bee)

<img src="../../assets/images/monsters/colony/frost_bee.webp" width="160" alt="氷蜜蜂">

画像ID：monster_frost_bee。実ファイル：[assets/images/monsters/colony/frost_bee.webp](../../assets/images/monsters/colony/frost_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：奇数巡に氷の魔法で現在HPが最も低い隊員を狙います。

基礎能力：HP 80 / MP 8 / STR 18 / VIT 9 / AGI 11 / INT 21。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 氷の符 (ice)、MP4。優先度20、奇数ラウンド、対象は探索隊で現在HPの実数が最も低い1人。魔力40%＋氷60%ダメージ（目安37）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下14階。

<a id="monster-drowsy_bee"></a>

### 眠粉蜂 (drowsy_bee)

<img src="../../assets/images/monsters/colony/drowsy_bee.webp" width="160" alt="眠粉蜂">

画像ID：monster_drowsy_bee。実ファイル：[assets/images/monsters/colony/drowsy_bee.webp](../../assets/images/monsters/colony/drowsy_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：3巡ごとに隊員1人へ眠り花粉を振ります。

基礎能力：HP 117 / MP 0 / STR 23 / VIT 13 / AGI 12 / INT 16。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 眠り花粉 (colony_sleep)、MP0。優先度20、第3ラウンドから3ラウンドごと、対象は探索隊の生存者からランダムに1人。命中時100%でねむりLv1を付与。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下16階。

<a id="monster-plate_bee"></a>

### 鎧蜂 (plate_bee)

<img src="../../assets/images/monsters/colony/plate_bee.webp" width="160" alt="鎧蜂">

画像ID：monster_plate_bee。実ファイル：[assets/images/monsters/colony/plate_bee.webp](../../assets/images/monsters/colony/plate_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：防御した隊員を優先し、防御を崩して2回分の行動を封じます。

基礎能力：HP 168 / MP 4 / STR 25 / VIT 29 / AGI 7 / INT 17。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. スタンブレイク (stun_break)、MP3。優先度20、条件なし、対象は防御中の隊員1人（いなければ別の行動）。命中時100%でスタンさせ、行動機会を2回失わせる。続いて物理ダメージ（目安20）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安20）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下17階、地下25階。

<a id="monster-thunder_bee"></a>

### 雷鳴蜂 (thunder_bee)

<img src="../../assets/images/monsters/colony/thunder_bee.webp" width="160" alt="雷鳴蜂">

画像ID：monster_thunder_bee。実ファイル：[assets/images/monsters/colony/thunder_bee.webp](../../assets/images/monsters/colony/thunder_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：偶数巡に雷の魔法を放ちます。濡れた隊員は雷に弱くなります。

基礎能力：HP 110 / MP 8 / STR 24 / VIT 12 / AGI 13 / INT 28。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 雷の符 (lightning)、MP4。優先度20、偶数ラウンド、対象は探索隊の生存者からランダムに1人。魔力40%＋雷60%ダメージ（目安48）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下20階。

<a id="monster-queen_bee"></a>

### 女王蜂 (queen_bee)

<img src="../../assets/images/monsters/colony/queen_bee.webp" width="160" alt="女王蜂">

画像ID：monster_queen_bee。実ファイル：[assets/images/monsters/colony/queen_bee.webp](../../assets/images/monsters/colony/queen_bee.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：返し針蜂を1体呼び、3巡ごとに隊員全員をなぎ払います。

基礎能力：HP 135 / MP 8 / STR 28 / VIT 15 / AGI 14 / INT 35。報酬：6G / 32EXP。
宝箱：柔らかな植物繊維 1個 / 6.25％。
属性倍率：氷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 大薙ぎ (sweep)、MP7。優先度20、第3ラウンドから3ラウンドごと、対象は探索隊の生存者全員。物理ダメージ（目安20）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下25階、地下34〜35階。

<a id="monster-honey_bear"></a>

### 蜜喰い熊 (honey_bear)

<img src="../../assets/images/monsters/colony/honey_bear.webp" width="160" alt="蜜喰い熊">

画像ID：monster_honey_bear。実ファイル：[assets/images/monsters/colony/honey_bear.webp](../../assets/images/monsters/colony/honey_bear.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

設計上の役割：HPが半分以下になると仲間のはちみつを1体丸ごと食べ、最大HPの50%を回復します。

基礎能力：HP 87 / MP 4 / STR 15 / VIT 16 / AGI 6 / INT 9。報酬：6G / 32EXP。
宝箱：補修用の縄 1個 / 6.25％。
属性倍率：雷 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 強打 (power)、MP3。優先度20、第3ラウンドから3ラウンドごと、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。
2. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安10）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下8階。

<a id="monster-ration_ant"></a>

### 糧秣蟻 (ration_ant)

<img src="../../assets/images/monsters/regiments/ration_ant.webp" width="160" alt="糧秣蟻">

画像ID：monster_ration_ant。実ファイル：[assets/images/monsters/regiments/ration_ant.webp](../../assets/images/monsters/regiments/ration_ant.webp)。
画像共有：他の敵定義との共有なし。

習性：工兵の救急袋。傷薬を1個携帯。HPが3分の1以下の生きた仲間のうち、残りHP割合が最も低い1体に使い、45回復する。使い切ると通常の工兵の行動に戻る。

設計上の役割：救急袋に傷薬を1個持っています。HPが3分の1以下になった仲間のうち残りHP割合が最も低い1体を選び、45回復します。

基礎能力：HP 150 / MP 4 / STR 23 / VIT 26 / AGI 7 / INT 15。報酬：6G / 32EXP。
宝箱：硬い茨 1個 / 6.25％。
属性倍率：炎 1.25。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

千変の迷宮の通常遭遇：地下15〜16階、地下19階。

## 地域の迷宮獣と守護者

<a id="monster-guard_1"></a>

### 灯守の地下水道の迷宮獣 (guard_1)

<img src="../../assets/images/monsters/slime.webp" width="160" alt="灯守の地下水道の迷宮獣">

画像ID：slime。実ファイル：[assets/images/monsters/slime.webp](../../assets/images/monsters/slime.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 31 / MP 8 / STR 10 / VIT 4 / AGI 6 / INT 8。報酬：7G / 11EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安5）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安5）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安5）。

遭遇と参照先：

roaming_1：灯守の地下水道の迷宮獣×1。逃走可。
通常遭遇候補：灯守の地下水道・1F 入口操作室 (region_1_f1)、重み20 / 灯守の地下水道・2F 第一水路 (region_1_canal_a)、重み20 / 灯守の地下水道・3F 荷揚げ場 (region_1_landing)、重み20 / 灯守の地下水道・4F 排水支路 (region_1_canal_b)、重み20 / 灯守の地下水道・5F 鐘と浮子の点検室 (region_1_inspection)、重み20 / 灯守の地下水道・10F 奥の水門詰所 (region_1_gatehouse)、重み20。

guard_1：灯守の地下水道の迷宮獣×2。逃走可。
戦闘開始命令：18スクリプト。q002.v11.entry・q004.v11.force_entry・q005.decision・q005.review・q006.decision・q006.review ほか12件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_1：灯守の地下水道の守護者×1・灯守の地下水道の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q010.decision・q010.review・q010.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_1_elite"></a>

### 灯守の地下水道の守護者 (guard_1_elite)

<img src="../../assets/images/monsters/guard_1_elite.webp" width="160" alt="灯守の地下水道の守護者">

画像ID：monster_guard_1_elite。実ファイル：[assets/images/monsters/guard_1_elite.webp](../../assets/images/monsters/guard_1_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 74 / MP 20 / STR 13 / VIT 4 / AGI 6 / INT 8。報酬：7G / 11EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量26、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安8）。
3. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安8）。

遭遇と参照先：

boss_1：灯守の地下水道の守護者×1・灯守の地下水道の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q010.decision・q010.review・q010.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_2"></a>

### 塩哭きの廃坑の迷宮獣 (guard_2)

<img src="../../assets/images/monsters/guard_2.webp" width="160" alt="塩哭きの廃坑の迷宮獣">

画像ID：monster_guard_2。実ファイル：[assets/images/monsters/guard_2.webp](../../assets/images/monsters/guard_2.webp)。
画像共有：他の敵定義との共有なし。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

基礎能力：HP 40 / MP 8 / STR 12 / VIT 5 / AGI 7 / INT 10。報酬：9G / 14EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安7）。
2. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安10）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安7）。

遭遇と参照先：

roaming_2：塩哭きの廃坑の迷宮獣×1。逃走可。
通常遭遇候補：塩哭きの廃坑・地下1層 (region_2_f1)、重み20 / 塩哭きの廃坑・地下2層 (region_2_f2)、重み20。

guard_2：塩哭きの廃坑の迷宮獣×2。逃走可。
戦闘開始命令：23スクリプト。q011.decision・q011.review・q012.decision・q012.review・q013.decision・q013.review ほか17件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_2：塩哭きの廃坑の守護者×1・塩哭きの廃坑の迷宮獣×1。逃走不可。
戦闘開始命令：4スクリプト。q020.decision・q020.review・q020.flow.entry・q020.catalog1.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_2_elite"></a>

### 塩哭きの廃坑の守護者 (guard_2_elite)

<img src="../../assets/images/monsters/guard_2_elite.webp" width="160" alt="塩哭きの廃坑の守護者">

画像ID：monster_guard_2_elite。実ファイル：[assets/images/monsters/guard_2_elite.webp](../../assets/images/monsters/guard_2_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：骨の再生。HPが0になると仮死になり、3巡後に最大HPの半分で復活する。仮死中は鎮魂でとどめを刺せる。

基礎能力：HP 96 / MP 20 / STR 15 / VIT 5 / AGI 7 / INT 10。報酬：9G / 14EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量29、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安10）。
3. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安10）。

遭遇と参照先：

boss_2：塩哭きの廃坑の守護者×1・塩哭きの廃坑の迷宮獣×1。逃走不可。
戦闘開始命令：4スクリプト。q020.decision・q020.review・q020.flow.entry・q020.catalog1.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_3"></a>

### 根喰みの地下庭園の迷宮獣 (guard_3)

<img src="../../assets/images/monsters/guard_3.webp" width="160" alt="根喰みの地下庭園の迷宮獣">

画像ID：monster_guard_3。実ファイル：[assets/images/monsters/guard_3.webp](../../assets/images/monsters/guard_3.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 49 / MP 8 / STR 14 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安9）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安9）。

遭遇と参照先：

roaming_3：根喰みの地下庭園の迷宮獣×1。逃走可。
通常遭遇候補：根喰みの地下庭園・地下1層 (region_3_f1)、重み20 / 根喰みの地下庭園・地下2層 (region_3_f2)、重み20。

guard_3：根喰みの地下庭園の迷宮獣×2。逃走可。
戦闘開始命令：21スクリプト。q021.decision・q021.review・q021.flow.entry・q022.decision・q022.review・q022.flow.entry ほか15件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_3：根喰みの地下庭園の守護者×1・根喰みの地下庭園の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q030.decision・q030.review・q030.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_3_elite"></a>

### 根喰みの地下庭園の守護者 (guard_3_elite)

<img src="../../assets/images/monsters/guard_3_elite.webp" width="160" alt="根喰みの地下庭園の守護者">

画像ID：monster_guard_3_elite。実ファイル：[assets/images/monsters/guard_3_elite.webp](../../assets/images/monsters/guard_3_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 118 / MP 20 / STR 17 / VIT 6 / AGI 8 / INT 12。報酬：11G / 17EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1.3 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量31、最大HPまで）。
2. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安12）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
3. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安12）。

遭遇と参照先：

boss_3：根喰みの地下庭園の守護者×1・根喰みの地下庭園の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q030.decision・q030.review・q030.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_4"></a>

### 鏡沈みの礼拝堂の迷宮獣 (guard_4)

<img src="../../assets/images/monsters/guard_4.webp" width="160" alt="鏡沈みの礼拝堂の迷宮獣">

画像ID：monster_guard_4。実ファイル：[assets/images/monsters/guard_4.webp](../../assets/images/monsters/guard_4.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 58 / MP 8 / STR 16 / VIT 7 / AGI 9 / INT 14。報酬：13G / 20EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安11）。
2. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安11）。

遭遇と参照先：

roaming_4：鏡沈みの礼拝堂の迷宮獣×1。逃走可。
通常遭遇候補：鏡沈みの礼拝堂・地下1層 (region_4_f1)、重み20 / 鏡沈みの礼拝堂・地下2層 (region_4_f2)、重み20。

guard_4：鏡沈みの礼拝堂の迷宮獣×2。逃走可。
戦闘開始命令：20スクリプト。q031.decision・q031.review・q032.decision・q032.review・q033.decision・q033.review ほか14件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_4：鏡沈みの礼拝堂の守護者×1・鏡沈みの礼拝堂の迷宮獣×1。逃走不可。
戦闘開始命令：5スクリプト。q040.decision・q040.review・q040.flow.entry・q040.flow.witness・q040.flow.shadow。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_4_elite"></a>

### 鏡沈みの礼拝堂の守護者 (guard_4_elite)

<img src="../../assets/images/monsters/guard_4_elite.webp" width="160" alt="鏡沈みの礼拝堂の守護者">

画像ID：monster_guard_4_elite。実ファイル：[assets/images/monsters/guard_4_elite.webp](../../assets/images/monsters/guard_4_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 139 / MP 20 / STR 19 / VIT 7 / AGI 9 / INT 14。報酬：13G / 20EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量34、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安14）。
3. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安22）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安14）。

遭遇と参照先：

boss_4：鏡沈みの礼拝堂の守護者×1・鏡沈みの礼拝堂の迷宮獣×1。逃走不可。
戦闘開始命令：5スクリプト。q040.decision・q040.review・q040.flow.entry・q040.flow.witness・q040.flow.shadow。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_5"></a>

### 灰時計の書庫の迷宮獣 (guard_5)

<img src="../../assets/images/monsters/guard_5.webp" width="160" alt="灰時計の書庫の迷宮獣">

画像ID：monster_guard_5。実ファイル：[assets/images/monsters/guard_5.webp](../../assets/images/monsters/guard_5.webp)。
画像共有：他の敵定義との共有なし。

習性：灰の栞。自分か守護者の現在HPに栞を挟み、次の手番に記録したHPまで回復させる。使い手にスタンを与えると栞が落ち、倒れた相手は戻らない。

基礎能力：HP 67 / MP 8 / STR 18 / VIT 8 / AGI 10 / INT 16。報酬：15G / 23EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安13）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安13）。

遭遇と参照先：

roaming_5：灰時計の書庫の迷宮獣×1。逃走可。
通常遭遇候補：灰時計の書庫・地下1層 (region_5_f1)、重み20 / 灰時計の書庫・地下2層 (region_5_f2)、重み20。

guard_5：灰時計の書庫の迷宮獣×2。逃走可。
戦闘開始命令：18スクリプト。q041.decision・q041.review・q042.decision・q042.review・q043.decision・q043.review ほか12件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_5：灰時計の書庫の守護者×1・灰時計の書庫の迷宮獣×1。逃走不可。
戦闘開始命令：2スクリプト。q050.decision・q050.review。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_5_elite"></a>

### 灰時計の書庫の守護者 (guard_5_elite)

<img src="../../assets/images/monsters/guard_5_elite.webp" width="160" alt="灰時計の書庫の守護者">

画像ID：monster_guard_5_elite。実ファイル：[assets/images/monsters/guard_5_elite.webp](../../assets/images/monsters/guard_5_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：返し頁。探索隊が最後に魔物へ与えた一撃を記録し、次の手番にその隊員へ同じ量のダメージを返す。予告を見て防御すると軽減できる。

基礎能力：HP 161 / MP 20 / STR 21 / VIT 8 / AGI 10 / INT 16。報酬：15G / 23EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量36、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安16）。
3. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安16）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安16）。

遭遇と参照先：

boss_5：灰時計の書庫の守護者×1・灰時計の書庫の迷宮獣×1。逃走不可。
戦闘開始命令：2スクリプト。q050.decision・q050.review。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_6"></a>

### 眠れる地下市場の迷宮獣 (guard_6)

<img src="../../assets/images/monsters/guard_6.webp" width="160" alt="眠れる地下市場の迷宮獣">

画像ID：monster_guard_6。実ファイル：[assets/images/monsters/guard_6.webp](../../assets/images/monsters/guard_6.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 76 / MP 8 / STR 20 / VIT 9 / AGI 11 / INT 18。報酬：17G / 26EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 0.85。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安15）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安24）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安15）。

遭遇と参照先：

roaming_6：眠れる地下市場の迷宮獣×1。逃走可。
通常遭遇候補：眠れる地下市場・地下1層 (region_6_f1)、重み20 / 眠れる地下市場・地下2層 (region_6_f2)、重み20。

guard_6：眠れる地下市場の迷宮獣×2。逃走可。
戦闘開始命令：23スクリプト。q051.decision・q051.review・q052.decision・q052.review・q053.decision・q053.review ほか17件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_6：眠れる地下市場の守護者×1・眠れる地下市場の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q060.decision・q060.review・q060.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

market_enforcers：眠れる地下市場の迷宮獣×2。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-guard_6_elite"></a>

### 眠れる地下市場の守護者 (guard_6_elite)

<img src="../../assets/images/monsters/guard_6_elite.webp" width="160" alt="眠れる地下市場の守護者">

画像ID：monster_guard_6_elite。実ファイル：[assets/images/monsters/guard_6_elite.webp](../../assets/images/monsters/guard_6_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 182 / MP 20 / STR 23 / VIT 9 / AGI 11 / INT 18。報酬：17G / 26EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1 / 物理 0.85。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量39、最大HPまで）。
2. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安18）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
3. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安29）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安18）。

遭遇と参照先：

boss_6：眠れる地下市場の守護者×1・眠れる地下市場の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q060.decision・q060.review・q060.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_7"></a>

### 黒潮の沈没城の迷宮獣 (guard_7)

<img src="../../assets/images/monsters/guard_7.webp" width="160" alt="黒潮の沈没城の迷宮獣">

画像ID：monster_guard_7。実ファイル：[assets/images/monsters/guard_7.webp](../../assets/images/monsters/guard_7.webp)。
画像共有：他の敵定義との共有なし。

習性：錨鎖。隊員1人に錨鎖を掛け、次の手番に引き噛みする。迷宮獣への剣・大剣・刀・短剣・斧の直接攻撃で鎖を切れる。鎖が掛かっている間は守護者の大波をしのげる。

基礎能力：HP 85 / MP 8 / STR 22 / VIT 10 / AGI 12 / INT 20。報酬：19G / 29EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安17）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安17）。

遭遇と参照先：

roaming_7：黒潮の沈没城の迷宮獣×1。逃走可。
通常遭遇候補：黒潮の沈没城・地下1層 (region_7_f1)、重み20 / 黒潮の沈没城・地下2層 (region_7_f2)、重み20。

guard_7：黒潮の沈没城の迷宮獣×2。逃走可。
戦闘開始命令：20スクリプト。q061.decision・q061.review・q062.decision・q062.review・q063.decision・q063.review ほか14件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_7：黒潮の沈没城の守護者×1・黒潮の沈没城の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q070.decision・q070.review・q070.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_7_elite"></a>

### 黒潮の沈没城の守護者 (guard_7_elite)

<img src="../../assets/images/monsters/guard_7_elite.webp" width="160" alt="黒潮の沈没城の守護者">

画像ID：monster_guard_7_elite。実ファイル：[assets/images/monsters/guard_7_elite.webp](../../assets/images/monsters/guard_7_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：引き潮と大波。引き潮の次の手番に、探索隊へ大波を放つ。迷宮獣の錨鎖が掛かった隊員は流されない。

基礎能力：HP 204 / MP 20 / STR 25 / VIT 10 / AGI 12 / INT 20。報酬：19G / 29EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量42、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安20）。
3. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安20）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安20）。

遭遇と参照先：

boss_7：黒潮の沈没城の守護者×1・黒潮の沈没城の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q070.decision・q070.review・q070.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_8"></a>

### 鉄胎の機関廟の迷宮獣 (guard_8)

<img src="../../assets/images/monsters/guard_8.webp" width="160" alt="鉄胎の機関廟の迷宮獣">

画像ID：monster_guard_8。実ファイル：[assets/images/monsters/guard_8.webp](../../assets/images/monsters/guard_8.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 94 / MP 8 / STR 24 / VIT 11 / AGI 13 / INT 22。報酬：21G / 32EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 0.85。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安19）。
2. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安30）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安19）。

遭遇と参照先：

roaming_8：鉄胎の機関廟の迷宮獣×1。逃走可。
通常遭遇候補：鉄胎の機関廟・地下1層 (region_8_f1)、重み20 / 鉄胎の機関廟・地下2層 (region_8_f2)、重み20。

guard_8：鉄胎の機関廟の迷宮獣×2。逃走可。
戦闘開始命令：23スクリプト。q071.decision・q071.review・q071.flow.entry・q072.decision・q072.review・q073.decision ほか17件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_8：鉄胎の機関廟の守護者×1・鉄胎の機関廟の迷宮獣×1。逃走不可。
戦闘開始命令：5スクリプト。q080.decision・q080.review・q080.flow.entry・q175.scene.entry・q175.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

machine_sentry：鉄胎の機関廟の迷宮獣×1。逃走可。
通常ロードのマップ候補・有効な仕掛け・戦闘開始命令からの参照なし。遭遇定義のみ保持しています。

<a id="monster-guard_8_elite"></a>

### 鉄胎の機関廟の守護者 (guard_8_elite)

<img src="../../assets/images/monsters/guard_8_elite.webp" width="160" alt="鉄胎の機関廟の守護者">

画像ID：monster_guard_8_elite。実ファイル：[assets/images/monsters/guard_8_elite.webp](../../assets/images/monsters/guard_8_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 226 / MP 20 / STR 27 / VIT 11 / AGI 13 / INT 22。報酬：21G / 32EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1 / 物理 0.85。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量44、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安22）。
3. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安35）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安22）。

遭遇と参照先：

boss_8：鉄胎の機関廟の守護者×1・鉄胎の機関廟の迷宮獣×1。逃走不可。
戦闘開始命令：5スクリプト。q080.decision・q080.review・q080.flow.entry・q175.scene.entry・q175.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_9"></a>

### 星欠けの地下観測所の迷宮獣 (guard_9)

<img src="../../assets/images/monsters/guard_9.webp" width="160" alt="星欠けの地下観測所の迷宮獣">

画像ID：monster_guard_9。実ファイル：[assets/images/monsters/guard_9.webp](../../assets/images/monsters/guard_9.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 103 / MP 8 / STR 26 / VIT 12 / AGI 14 / INT 24。報酬：23G / 35EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安21）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
2. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安21）。

遭遇と参照先：

roaming_9：星欠けの地下観測所の迷宮獣×1。逃走可。
通常遭遇候補：星欠けの地下観測所・地下1層 (region_9_f1)、重み20 / 星欠けの地下観測所・地下2層 (region_9_f2)、重み20。

guard_9：星欠けの地下観測所の迷宮獣×2。逃走可。
戦闘開始命令：21スクリプト。q081.decision・q081.review・q082.decision・q082.review・q083.decision・q083.review ほか15件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_9：星欠けの地下観測所の守護者×1・星欠けの地下観測所の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q090.decision・q090.review・q090.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_9_elite"></a>

### 星欠けの地下観測所の守護者 (guard_9_elite)

<img src="../../assets/images/monsters/guard_9_elite.webp" width="160" alt="星欠けの地下観測所の守護者">

画像ID：monster_guard_9_elite。実ファイル：[assets/images/monsters/guard_9_elite.webp](../../assets/images/monsters/guard_9_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 247 / MP 20 / STR 29 / VIT 12 / AGI 14 / INT 24。報酬：23G / 35EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量47、最大HPまで）。
2. 毒牙 (poison_bite)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安24）。続いて命中時25%で毒Lv1を付与（巡の終わりにHP−3、移動1歩でHP−1）。
3. 攻撃 (attack)、MP0。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安24）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安24）。

遭遇と参照先：

boss_9：星欠けの地下観測所の守護者×1・星欠けの地下観測所の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q090.decision・q090.review・q090.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_10"></a>

### 帰還者の深淵の迷宮獣 (guard_10)

<img src="../../assets/images/monsters/guard_10.webp" width="160" alt="帰還者の深淵の迷宮獣">

画像ID：monster_guard_10。実ファイル：[assets/images/monsters/guard_10.webp](../../assets/images/monsters/guard_10.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 112 / MP 8 / STR 28 / VIT 13 / AGI 15 / INT 26。報酬：25G / 38EXP。
宝箱：傷薬 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安23）。
2. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安37）。
3. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安23）。

遭遇と参照先：

roaming_10：帰還者の深淵の迷宮獣×1。逃走可。
通常遭遇候補：帰還者の深淵・地下1層 (region_10_f1)、重み20 / 帰還者の深淵・地下2層 (region_10_f2)、重み20 / 巨獣上の移動集落 (moving_village_f1)、重み20。

guard_10：帰還者の深淵の迷宮獣×2。逃走可。
戦闘開始命令：24スクリプト。q091.decision・q091.review・q092.decision・q092.review・q092.flow.entry・q093.decision ほか18件。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

boss_10：帰還者の深淵の守護者×1・帰還者の深淵の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q100.decision・q100.review・q100.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。

<a id="monster-guard_10_elite"></a>

### 帰還者の深淵の守護者 (guard_10_elite)

<img src="../../assets/images/monsters/guard_10_elite.webp" width="160" alt="帰還者の深淵の守護者">

画像ID：monster_guard_10_elite。実ファイル：[assets/images/monsters/guard_10_elite.webp](../../assets/images/monsters/guard_10_elite.webp)。
画像共有：他の敵定義との共有なし。

習性：なし。

基礎能力：HP 269 / MP 20 / STR 31 / VIT 13 / AGI 15 / INT 26。報酬：25G / 38EXP。
宝箱：野営糧食 1個 / 12.5％。
属性倍率：炎 1 / 物理 1。未設定の属性は1倍。

行動と使用条件（AIの選択順）：

1. 手当の祈り (heal)、MP4。優先度30、自身のHPが30％未満、対象は自身。HPを回復（基礎回復量49、最大HPまで）。
2. 攻撃 (attack)、MP0。優先度20、自身のHPが100％と等しい、対象は探索隊で現在HPの実数が最も低い1人。物理ダメージ（目安26）。
3. 強打 (power)、MP3。優先度10、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安42）。
4. 攻撃 (attack)、MP0。優先度0、条件なし、対象は探索隊の生存者からランダムに1人。物理ダメージ（目安26）。

遭遇と参照先：

boss_10：帰還者の深淵の守護者×1・帰還者の深淵の迷宮獣×1。逃走不可。
戦闘開始命令：3スクリプト。q100.decision・q100.review・q100.flow.entry。全配置の照合は[イベント一覧](../scenarios/EVENT_CATALOG.md)を参照してください。
