# 職業システムと職業一覧

状態異常の共通処理は [STATUS_EFFECTS.md](STATUS_EFFECTS.md) を参照してください。戦闘技能・トラップ・探索の解除は同じ状態を扱います。

2026-12-03: [技能の習得・武器熟練度・クラスLvと戦闘コマンド](SKILL_ACQUISITION_AND_COMMANDS.md)を追加しました。職業技能の段階をクラスごとの参加戦闘回数から判定し、クラス項と本人固有項を戦闘の最上位コマンドへ配置します。人物Lv・技能Lv・武器回数は別に保持します。

2026-10-13: [斥候の7技能](SCOUT_SKILLS.md)、盗賊の罠解除、[技能Lvと成長条件](SKILL_LEVELS.md)、スタン・先制を実装しました。同版セーブを継続でき、人物ごとの技能Lvは転職後も保持します。使用権限は現在職のままです。

初版の確認日: 2026-09-25（作品版1.20.0）。現行確認日: 2026-10-20、作品版1.26.0。30職と、転職・技能・バフ・装備制限・履歴成長の仕様です。検証状況は[PROGRESS.md](../development/PROGRESS.md)を参照してください。

2026-10-11: 灯番の新しい採用仕様は[灯番：油と種火のクラス仕様](LANTERN_KEEPER.md)へまとめています。油攻撃、MP・HP・地形条件などによる油の回復や生成、敵種別の油取得、油不要のMP種火を扱います。以下の灯番の技能一覧・節約特性は現行実装の記録であり、新仕様の実装済み一覧ではありません。

参照：[RPG職業・ジョブ・クラス生成モデル v1.0](https://app.notion.com/p/3d6c3c1966b381da8284e6cca487b9eb)。モデルの「限定された操作権限」「人物と職業の分離」「付与元と寿命」「支払い前後の検査」を、このゲームのターン制と探索へ適用します。参照ページは設計モデルであり、以下の数値は本作向けの初期調整値です。

2026-10-15: 給油設備の復旧で解放する[技能教習所](../dungeons/EXPEDITION_IMPLEMENTATION.md)を追加しました。隊共通の技能宝石で人物別に12技能を習得し、うち9技能はLv3まで購入できます。購入履歴と技能Lvは保持し、使用時には現在職・武器などの許可を確認します。既存の職業技能を買い直す仕組みではありません。

## 基本方針

30職すべてを開始時から酒場で選べます。主職は1つ、転職は無料で、町の非会話・非戦闘時のみ行います。待機中の仲間も変更できます。個人の肖像・素の能力・負傷・毒・所持品は保持します。職業由来の使用許可は現職に従い、副職は採用しません。武器の関係行動回数・クラスごとの参加戦闘回数・習得記録・技能Lvは転職後も保持します。

人物Lv・EXPは個人単位で保存し、職業の技能段階は `grant.classLevel` とクラスごとの参加戦闘回数で判定します。クラスLvは戦闘数だけから求め、人物Lv・EXP・敵の強さ・技能使用回数で増加させません。本人固有技能の `personalSkills` は人物Lvで判定します。共通技能は攻撃・防御、共通の道具使用と逃走は既存の条件に従います。職業由来の技能は現在の職業・必要クラスLv・装備・MP・HP・材料・対象を検査してから使います。旧セーブで既に許可されていた職業技能は `legacyJobSkills` で保持し、記録のない過去の戦闘数は補充しません。

成長は仲間ごとの職業履歴へ「どの職で何回Lvが上がったか」を記録します。経験値獲得時に生存している出撃メンバーだけが成長し、酒場の待機者には経験値も成長もありません。[経験値と報酬](PROGRESSION_AND_REWARDS.md)。能力値は素の値に、履歴から求めた成長（各能力について合算後切捨て）、現在職の加算補正、腐食・効果停止を反映した装備補正を加えます。整数化と下限処理の後、ダンジョンの能力補正、戦闘バフの順に適用します。最大HPは1以上、他能力は0以上です。転職では過去の成長を再配分しません。HP・MPは新しい上限まで切り詰めるだけで回復しません。

装備は武器・防具・護符の3枠を維持し、種類を追加します。転職後に装備できない品は袋へ戻します。戻し先が99個を超えると転職全体を不成立にし、職・HP・MP・在庫を変更しません。標準の旅装でも共通攻撃は使用できます。

## 対応する処理と境界

fieldUseを許可した回復技能は人物画面の該当コマンド項から戦闘外でも使えます。戦闘では魔法・歌・剣技などのクラス項と本人固有項を最上位に表示します。表示先は使用許可と独立しています。セラの解毒は毒だけ、清浄の祈りは全状態異常を取り除きます。本人の職業・技能ごとに必要な人物LvまたはクラスLv・MP・材料・生存対象・環境の制限を満たす必要があり、回復不要なら消費しません。

戦闘技能は既存のダメージ・回復・防御・毒・解毒・MP操作を利用し、能力補正、かばう、魔物解析を追加しています。職業JSONのgrantsは技能ID・API・対象種別・最大対象数・装備中という寿命を一つの許可節として束ねます。別の職の許可節を寄せ集めません。未実装API、未習得技能、未知の補正項目は登録時・使用時に拒否します。任意JavaScriptは実行しません。

かばうは生存する味方一人への単体攻撃だけを、被弾前に引き受けます。全体攻撃は対象外、引受けから別の引受けへの連鎖は行いません。複数候補は隊員順で一人に決めます。付与した全体ターンの終了時に失効します。GridとFrontlineでは、発動時と被弾時にそれぞれの方式の隣接条件も満たす必要があります。

戦闘バフ・デバフは、味方なら技能の発動者と職業、敵なら敵個体IDとAIに登録された技能を付与元に持ち、指定した全体ターン数だけ有効です。敵の補正も対象陣営・効果・期限を保存検証し、敵の自己効果は3戦闘方式で共通の効果処理を使います。[廃坑の主](../dungeons/MINE_TEN_FLOORS.md)で使用しています。敵味方の混合AGIキューが一巡するたびに残り回数を減らし、先制の各行動では減らしません。同種を再使用すると同じ対象の期限を更新します。異種の補正は能力ごとに最大の強化と最大の弱体を各一つ採用し、無制限に重なりません。属性防護も一番強いものを採用します。戦闘終了時に削除します。未処理の敵味方の順番は速さに応じて再評価しますが、一巡の行動回数は増えません。

薬師の増幅は本人が戦闘で使う傷薬だけです。散布は携行薬箱と傷薬一個、MP4を必要とし、生存する味方のHP割合が低い順（同率は隊員順）で最大三人へ、floor(45×1.25×0.5)=28ずつ回復します。共有の薬定義は変更しません。探索中の通常道具は従来の効能です。錬金術師の調合は傷薬2＋解毒薬1＋MP2を野営糧食1へ変換し、全材料と出力先を確認して一括決済します。

測量は現在階・現在地の半径内の地形だけを明らかにします。魔物解析はこの戦闘の対象一体の能力・耐性だけを記録します。未解析の耐性をViewModelへ先渡ししません。敵の次の行動予知、召喚、盗品移転、物語の鍵を無視する解錠は実装範囲に含めません。

探索・購入の隊効果は参加中かつ生存中の仲間だけから算出し、同種は最良値一つを採用します。灯番は通算成功歩数の3の倍数で灯油消費を省きます。商人は店の購入額を10%割引（端数切上げ）、巡礼者は帰還印の救援費を半減します。敗北時の費用は変えません。罠軽減は罠イベントのactor.damageだけへ適用し、戦闘や血術の代償へ流用しません。

## JSONとファイル構成

原稿はconfig/jobs.json。配布データはjobs.json / job-profile.json / buffs.json / field-abilities.json。人物にはinitialJob、装備にはequipmentTypeを付けます。技能の追加も原稿にまとめ、既存の表示演出・SEへ割り当てます。viewは職業選択・比較・使用不能理由をViewModelだけから描きます。

JobSpecとactor.job / actor.growthHistoryを分離します。職業変更はjob.change意図、探索特技はjob.action意図で要求します。スクリプト側も同名命令から同じ条件検査を通します。移動・装備・戦闘と同様、一般変数setによる自由書込みは許可しません。

現行の内容版1.34.0と、対応する旧内容版1.25.0〜1.33.0の正常なセーブを扱います。既存の内容版移行に加え、クラス戦闘数を記録していないセーブには空の `classBattles` と旧習得許可の `legacyJobSkills` を追加します。人物Lvから過去の戦闘数を作らず、旧技能の使用許可を保持します。職業・能力成長履歴・装備個体・戦闘補正・継続位置も検証し、未対応版や不正な保存内容は読み込みを拒否します。

## 検証方針

30職すべてに転職し、人物Lvによる能力成長とクラスLvの閾値による習得を分け、許可装備・実行・旧許可の保持を検査します。通常資源による本編100クエストの回帰試験を維持します。単発遭遇と職業差し替えの測定条件、および1.3.0の旧測定値は[BALANCE_PLAN.md](BALANCE_PLAN.md)を参照してください。単職一人で全域を攻略できる保証はしません。

未習得、媒体不足、対象不正、MP不足、HP不足、材料不足、袋満杯、職業変更連打、かばう競合、バフ期限、薬の漏出、保存再開を境界テストにします。習得・技能成長の乱数は指定した実行契機だけで消費し、人物Lvの能力成長・演出・表示・保存・読込を抽選契機にしません。閃き専用技には確定経路を設けません。異なる補正の付与元が混ざらないこと、失敗時に一部だけ消費しないことも検査します。実ブラウザの表示・操作確認は別の検証として記録します。

## 固有環境との接続

探索特技は13定義です。火3種、岩砕き、書庫の開門、回復祈祷、測量、3種の調合・加工に、水中行軍・乾かしの火・登攀誘導を含みます。旧地下水道・立体地形向けの技能は通常2Dで常に使えるわけではなく、対象環境の条件を検査します。書庫は自分の技能を一つ封じて未習得技能を貸し出し、退場で返却します。谷は指定技能・魔法・道具効果を停止し、深淵の衰弱と塩坑の装備腐食は能力計算へ作用します。使用可否は付与元と環境を合わせて判定します。

## 過去の検証

1.3.0導入時の測定と限定的なブラウザ試験は[旧実装記録](../legacy/2026-09-14/JOB_IMPLEMENTATION.md)へ保存しました。現行の検証結果とは区別してください。

<!-- generated:jobs -->

## 現行30職の定義

作品版1.34.0の data/jobs.json から生成。習得Lv・API・材料のある技能は使用時に個別検査します。

### 戦士 (warrior)

構えで力を高め、強打で硬い相手を崩す。

人物Lvごとの成長：HP 8 / MP 1.5 / STR 2.4 / VIT 1.2 / AGI 0.2 / INT 1。現在職の加算：なし。
装備：weapon＝sword・axe / armor＝heavy・light / charm＝charm。
習得：クラスLv1 強打 (battle.skill) / クラスLv5 戦意高揚 (battle.skill) / クラスLv10 大薙ぎ (battle.skill) / クラスLv1 岩砕き (wall.break) / クラスLv1 柄頭打ち (battle.skill) / クラスLv2 踏み留まり (battle.skill) / クラスLv3 裂甲斬り (battle.skill) / クラスLv4 陣頭の大喝 (battle.skill) / クラスLv5 肩当て返し (battle.skill) / クラスLv6 車輪薙ぎ (battle.skill) / クラスLv7 刃こぼし (battle.skill) / クラスLv8 鬨の拍子 (battle.skill) / クラスLv9 兜割り (battle.skill) / クラスLv10 旗手の突貫 (battle.skill) / クラスLv2 後詰め (battle.skill)。
特性：{"physicalPower":1.05}。術と回復は仲間に頼ります。

### 騎士 (knight)

守る相手を指定し、単体攻撃を引き受けて立て直す。

人物Lvごとの成長：HP 9 / MP 1.5 / STR 1.8 / VIT 1.5 / AGI 0.1 / INT 1。現在職の加算：なし。
装備：weapon＝sword・spear / armor＝heavy / charm＝charm。
習得：クラスLv1 強打 (battle.skill) / クラスLv1 かばう (battle.skill) / クラスLv1 盾の壁 (battle.skill) / クラスLv5 不動の構え (battle.skill) / クラスLv1 盾受け (battle.skill) / クラスLv2 隣盾 (battle.skill) / クラスLv3 石突止め (battle.skill) / クラスLv4 救護交代 (battle.skill) / クラスLv5 盾列前進 (battle.skill) / クラスLv6 懲戒突き (battle.skill) / クラスLv7 門衛の一喝 (battle.skill) / クラスLv8 灯下の見張り (party.patrol) / クラスLv9 双盾の誓い (battle.skill) / クラスLv10 城門の構え (battle.skill) / クラスLv2 後詰め (battle.skill)。
特性：{"damageTaken":0.95}。全体攻撃はかばえません。

### 狂戦士 (berserker)

強烈な一撃で削り、自身の守りが落ちる時間を仲間に託す。

人物Lvごとの成長：HP 9 / MP 1 / STR 2.8 / VIT 0.8 / AGI 0.3 / INT 0.8。現在職の加算：なし。
装備：weapon＝axe・sword / armor＝light / charm＝charm。
習得：クラスLv1 強打 (battle.skill) / クラスLv5 捨て身の一撃 (battle.skill) / クラスLv10 戦意高揚 (battle.skill) / クラスLv1 荒駆け (battle.skill) / クラスLv2 牙鳴らし (battle.skill) / クラスLv3 傷裂き (battle.skill) / クラスLv4 山崩しの咆哮 (battle.skill) / クラスLv5 血気の呼吸 (battle.skill) / クラスLv6 破城の振り下ろし (battle.skill) / クラスLv7 双牙落とし (battle.skill) / クラスLv8 血煙払い (battle.skill) / クラスLv9 赤眼の構え (battle.skill) / クラスLv10 雪崩大断 (battle.skill)。
特性：{"physicalPower":1.12,"damageTaken":1.1}。被害が増し、長期戦では消耗します。

### 決闘士 (duelist)

速度を整え、身のこなしを用いた一撃を狙う。

人物Lvごとの成長：HP 6.5 / MP 2 / STR 1.9 / VIT 0.9 / AGI 0.8 / INT 1.2。現在職の加算：なし。
装備：weapon＝sword・dagger / armor＝light / charm＝charm。
習得：クラスLv1 流星突き (battle.skill) / クラスLv5 軽身の構え (battle.skill) / クラスLv10 貫通突き (battle.skill) / クラスLv1 踏込みの小突き (battle.skill) / クラスLv2 空の切先 (battle.skill) / クラスLv3 礼式の受け (battle.skill) / クラスLv4 袖口裂き (battle.skill) / クラスLv5 返しの一刺し (battle.skill) / クラスLv6 拍子外し (battle.skill) / クラスLv7 介添えの剣 (battle.skill) / クラスLv8 縫い止め突き (battle.skill) / クラスLv9 間合い見切り (battle.skill) / クラスLv10 三節の剣礼 (battle.skill)。
特性：{"physicalPower":1.04}。重装が使えず、集団戦は不得意です。

### 槍使い (lancer)

単体には貫通、複数には槍を装備して横薙ぎを選ぶ。

人物Lvごとの成長：HP 7.5 / MP 1.8 / STR 2.3 / VIT 1 / AGI 0.5 / INT 1。現在職の加算：なし。
装備：weapon＝spear / armor＝light・heavy / charm＝charm。
習得：クラスLv1 貫通突き (battle.skill) / クラスLv5 槍の横薙ぎ (battle.skill) / クラスLv10 不動の構え (battle.skill) / クラスLv1 返し石突 (battle.skill) / クラスLv2 横槍止め (battle.skill) / クラスLv3 穂先据え (battle.skill) / クラスLv4 二枚抜き (battle.skill) / クラスLv5 鉤槍払い (battle.skill) / クラスLv6 槍衾の番 (battle.skill) / クラスLv7 串留め (battle.skill) / クラスLv8 投げ槍の合図 (battle.skill) / クラスLv9 関抜き (battle.skill) / クラスLv10 風車大回し (battle.skill)。
特性：{"physicalPower":1.04}。横薙ぎは槍が必要です。

### 拳闘士 (monk)

掌打で攻め、呼吸で自分を治療して前線に残る。

人物Lvごとの成長：HP 8 / MP 1.5 / STR 2.2 / VIT 1.1 / AGI 0.6 / INT 1。現在職の加算：なし。
装備：weapon＝fist / armor＝light / charm＝charm。
習得：クラスLv1 崩し掌 (battle.skill) / クラスLv5 調息 (battle.skill) / クラスLv10 軽身の構え (battle.skill) / クラスLv1 岩砕き (wall.break) / クラスLv1 指虎突き (battle.skill) / クラスLv2 沈身 (battle.skill) / クラスLv3 拍子掌 (battle.skill) / クラスLv4 丹田息 (battle.skill) / クラスLv5 活法止血 (battle.skill) / クラスLv6 踏割り肘 (battle.skill) / クラスLv7 双輪拳 (battle.skill) / クラスLv8 山座の呼吸 (battle.skill) / クラスLv9 遠当て (battle.skill) / クラスLv10 鐘楼崩し (battle.skill)。
特性：{"healingPower":1.08}。味方全体の救命はできません。

### 狩人 (ranger)

周囲を読み、弓で標的の防御を落として集中攻撃する。

人物Lvごとの成長：HP 7 / MP 1.8 / STR 2.1 / VIT 0.9 / AGI 0.7 / INT 1.2。現在職の加算：なし。
装備：weapon＝bow・dagger / armor＝light / charm＝charm。
習得：クラスLv1 貫通突き (battle.skill) / クラスLv5 狙いの矢 (battle.skill) / クラスLv10 一斉射撃 (battle.skill) / クラスLv1 登攀誘導 (voxel.traverse) / クラスLv1 羽根縫い (battle.skill) / クラスLv2 獣道読み (map.reveal) / クラスLv3 茨の鏃 (battle.skill) / クラスLv4 葉隠れの歩み (party.camouflage) / クラスLv5 鳴鏑落とし (battle.skill) / クラスLv6 扇矢 (battle.skill) / クラスLv7 満月引き (battle.skill) / クラスLv8 追い矢 (battle.skill) / クラスLv9 茂みの誘導 (battle.skill) / クラスLv10 白羽貫き (battle.skill)。
特性：{"revealRadius":2}。印と一斉射撃には弓が必要です。

### 盗賊 (rogue)

罠を解除し、敵の攻撃力を削って損失を減らす。

人物Lvごとの成長：HP 6.5 / MP 2 / STR 1.9 / VIT 0.8 / AGI 0.8 / INT 1.3。現在職の加算：なし。
装備：weapon＝dagger・sword / armor＝light / charm＝charm。
習得：クラスLv1 毒の刃 (battle.skill) / クラスLv5 武器落とし (battle.skill) / クラスLv10 軽身の構え (battle.skill) / クラスLv1 罠解除 (trap.disarm) / クラスLv1 罠解除 (battle.skill) / クラスLv1 砂払い (battle.skill) / クラスLv2 袈裟抜き (battle.skill) / クラスLv3 細糸探り (trap.detect) / クラスLv4 袖の仕込み (battle.skill) / クラスLv5 足絡め糸 (battle.skill) / クラスLv6 蛇牙返し (battle.skill) / クラスLv7 喉元押さえ (battle.skill) / クラスLv8 罠金具外し (trap.disarm) / クラスLv9 路地裏の身代わり (battle.skill) / クラスLv10 鍵穴通し (battle.skill)。
特性：{"trapDamage":0.7}。鍵や物語条件を無視する解錠・盗品複製は行いません。

### 暗殺者 (assassin)

確実な毒を与え、素早い一撃と継続損耗を重ねる。

人物Lvごとの成長：HP 6 / MP 2 / STR 2.3 / VIT 0.7 / AGI 0.8 / INT 1.3。現在職の加算：なし。
装備：weapon＝dagger / armor＝light / charm＝charm。
習得：クラスLv1 毒の刃 (battle.skill) / クラスLv5 毒針の急所 (battle.skill) / クラスLv10 流星突き (battle.skill) / クラスLv1 逆手鉤 (battle.skill) / クラスLv2 袖煙 (battle.skill) / クラスLv3 無音歩法 (party.camouflage) / クラスLv4 眠り針 (battle.skill) / クラスLv5 腱切り (battle.skill) / クラスLv6 宵闇の投刃 (battle.skill) / クラスLv7 封声の針 (battle.skill) / クラスLv8 二蛇の咬み (battle.skill) / クラスLv9 死角取り (battle.skill) / クラスLv10 月蝕刺し (battle.skill)。
特性：{"physicalPower":1.06}。防御成長が低く、毒が効かない敵に弱いです。

### 斥候 (scout)

罠と未探索域を調べ、敵との接触順を整えて隊を導く。 火起こしで仲間の灯具を点灯し、火覆いで消火を1回防ぐ。

人物Lvごとの成長：HP 6.5 / MP 2 / STR 1.8 / VIT 0.9 / AGI 0.8 / INT 1.3。現在職の加算：なし。
装備：weapon＝dagger・bow / armor＝light / charm＝charm。
習得：クラスLv3 煙幕 (battle.skill) / クラスLv1 毒の刃 (battle.skill) / クラスLv5 足払い (battle.skill) / クラスLv10 周辺測量 (map.reveal) / クラスLv1 登攀誘導 (voxel.traverse) / クラスLv1 罠解除 (trap.disarm) / クラスLv1 罠発見 (trap.detect) / クラスLv5 奇襲 (party.ambush) / クラスLv1 索敵 (encounter.seek) / クラスLv1 哨戒 (party.patrol) / クラスLv5 迷彩 (party.camouflage) / クラスLv10 偵察 (party.recon) / クラスLv1 罠解除 (battle.skill) / クラスLv1 鳥笛の警戒 (party.patrol) / クラスLv2 反射鏡の合図 (battle.skill) / クラスLv3 先遣の標旗 (party.ambush) / クラスLv4 脚絆狙い (battle.skill) / クラスLv5 墨玉散らし (battle.skill) / クラスLv6 撤収路確保 (battle.skill) / クラスLv7 長竿の検分 (trap.detect) / クラスLv8 草陰からの一矢 (battle.skill) / クラスLv9 挟撃の口笛 (party.ambush) / クラスLv10 夜光信号弾 (battle.skill)。
特性：{"encounterRate":0.9,"escapeBonus":0.08}。直接火力より行軍の安全を重視します。

### 魔術師 (mage)

相手に合う属性を選び、MPを配分しながら攻める。

人物Lvごとの成長：HP 5.5 / MP 3 / STR 1 / VIT 0.7 / AGI 0.3 / INT 2.8。現在職の加算：なし。
装備：weapon＝staff / armor＝robe / charm＝charm。
習得：クラスLv1 風払い (battle.skill) / クラスLv1 灯火の術 (battle.skill) / クラスLv5 氷の符 (battle.skill) / クラスLv10 雷の符 (battle.skill) / クラスLv1 乾かしの火 (party.dry) / クラスLv1 晶片弾 (battle.skill) / クラスLv2 薄明の結界 (battle.skill) / クラスLv3 水煙の輪 (battle.skill) / クラスLv4 火氷の連珠 (battle.skill) / クラスLv5 風切りの頁 (battle.skill) / クラスLv6 気息詠唱 (battle.skill) / クラスLv7 星図の投影 (map.reveal) / クラスLv8 虚空の漏斗 (battle.skill) / クラスLv9 分光障壁 (battle.skill) / クラスLv10 天球落とし (battle.skill)。
特性：{"magicPower":1.04}。物理防御とHPの成長が低めです。

### 火術師 (pyromancer)

単体炎術で節約し、敵が多いときに炎嵐へ切り替える。

人物Lvごとの成長：HP 5.5 / MP 3 / STR 1 / VIT 0.7 / AGI 0.3 / INT 2.8。現在職の加算：なし。
装備：weapon＝staff / armor＝robe / charm＝charm。
習得：クラスLv1 灯火の術 (battle.skill) / クラスLv5 炎嵐 (battle.skill) / クラスLv10 戦意高揚 (battle.skill) / クラスLv1 乾かしの火 (party.dry) / クラスLv1 火ばさみ (battle.skill) / クラスLv2 燃えさしの帳 (battle.skill) / クラスLv3 閃光芯 (battle.skill) / クラスLv4 導火の列 (battle.skill) / クラスLv5 炉壁の護り (battle.skill) / クラスLv6 炭火の掌 (battle.skill) / クラスLv7 灰吹雪 (battle.skill) / クラスLv8 火勢借り (battle.skill) / クラスLv9 灼印弾 (battle.skill) / クラスLv10 紅蓮冠 (battle.skill)。
特性：{"elementPower":{"fire":1.15}}。炎耐性の相手には効率が落ちます。

### 氷術師 (cryomancer)

氷で攻撃力を落とし、守りを維持して消耗を抑える。

人物Lvごとの成長：HP 6 / MP 2.8 / STR 1 / VIT 0.9 / AGI 0.3 / INT 2.5。現在職の加算：なし。
装備：weapon＝staff / armor＝robe / charm＝charm。
習得：クラスLv1 氷の符 (battle.skill) / クラスLv5 氷縛 (battle.skill) / クラスLv10 護甲刻印 (battle.skill) / クラスLv1 霜縫い (battle.skill) / クラスLv2 氷鏡の衣 (battle.skill) / クラスLv3 雪道測り (trap.detect) / クラスLv4 凍み渡り (battle.skill) / クラスLv5 みぞれ打ち (battle.skill) / クラスLv6 凍息 (battle.skill) / クラスLv7 雪室の休息 (battle.skill) / クラスLv8 白霜の帷 (battle.skill) / クラスLv9 雹の三連星 (battle.skill) / クラスLv10 冬至の封輪 (battle.skill)。
特性：{"elementPower":{"ice":1.12}}。拘束は行動停止ではなく能力低下です。

### 雷術師 (stormcaller)

雷を一点へ落とすか、雷雲を敵全員へ広げるか選ぶ。

人物Lvごとの成長：HP 5.5 / MP 3 / STR 1 / VIT 0.7 / AGI 0.5 / INT 2.6。現在職の加算：なし。
装備：weapon＝staff / armor＝robe / charm＝charm。
習得：クラスLv1 雷の符 (battle.skill) / クラスLv5 雷雲 (battle.skill) / クラスLv10 軽身の構え (battle.skill) / クラスLv1 電弧の糸 (battle.skill) / クラスLv2 起動の脈 (battle.skill) / クラスLv3 遠雷の耳 (trap.detect) / クラスLv4 避雷の楔 (battle.skill) / クラスLv5 分岐放電 (battle.skill) / クラスLv6 突風返し (battle.skill) / クラスLv7 雷鼓一打 (battle.skill) / クラスLv8 雷脈渡し (battle.skill) / クラスLv9 電光歩 (battle.skill) / クラスLv10 九天の雷網 (battle.skill)。
特性：{"elementPower":{"lightning":1.12}}。範囲術はMP消費が大きくなります。

### 魔法剣士 (spellblade)

剣を装備して力と知力を一撃へ合わせ、炎を載せる。

人物Lvごとの成長：HP 7 / MP 2.3 / STR 1.9 / VIT 1 / AGI 0.3 / INT 1.9。現在職の加算：なし。
装備：weapon＝sword / armor＝light・heavy / charm＝charm。
習得：クラスLv1 灯火の術 (battle.skill) / クラスLv1 強打 (battle.skill) / クラスLv5 灯火の魔法剣 (battle.skill) / クラスLv10 護甲刻印 (battle.skill) / クラスLv1 露払いの水剣 (battle.skill) / クラスLv2 鍔の守印 (battle.skill) / クラスLv3 霜牙斬り (battle.skill) / クラスLv4 火花受け (battle.skill) / クラスLv5 雷渡りの刃 (battle.skill) / クラスLv6 宵刃の吸気 (battle.skill) / クラスLv7 旋風の抜刀 (battle.skill) / クラスLv8 暁の研ぎ (battle.skill) / クラスLv9 陽炎二段 (battle.skill) / クラスLv10 極光断ち (battle.skill)。
特性：{"magicPower":1.04}。魔法剣には剣が必要で、特化職ほど一軸は伸びません。

### 祈祷師 (priest)

生存者の傷と毒を見て、単体治療と全体治療を選ぶ。

人物Lvごとの成長：HP 6.5 / MP 2.8 / STR 1 / VIT 1 / AGI 0.2 / INT 2.5。現在職の加算：なし。
装備：weapon＝staff・tool / armor＝robe・light / charm＝charm。
習得：クラスLv1 手当の祈り (battle.skill) / クラスLv1 解毒 (battle.skill) / クラスLv5 救護の祈り (battle.skill) / クラスLv10 清浄の祈り (battle.skill) / クラスLv1 旅の回復祈祷 (party.heal) / クラスLv8 鎮魂 (battle.skill) / クラスLv1 指先の祝福 (battle.skill) / クラスLv2 旅人の守札 (battle.skill) / クラスLv3 癒泉の招き (party.heal) / クラスLv4 澄声の祈り (battle.skill) / クラスLv5 数珠の光弾 (battle.skill) / クラスLv6 枕辺の徹夜 (battle.skill) / クラスLv7 返唱の祈り (battle.skill) / クラスLv8 暁鐘 (battle.skill) / クラスLv9 魂送りの燈 (battle.skill) / クラスLv10 大聖堂の庇護 (battle.skill)。
特性：{"healingPower":1.08}。戦闘中の蘇生には対応しません。

### 聖騎士 (paladin)

庇う相手を治療し、隊の守りを整えながら光で反撃する。

人物Lvごとの成長：HP 8 / MP 2 / STR 1.7 / VIT 1.3 / AGI 0.1 / INT 1.6。現在職の加算：なし。
装備：weapon＝sword・spear / armor＝heavy / charm＝charm。
習得：クラスLv1 手当の祈り (battle.skill) / クラスLv1 かばう (battle.skill) / クラスLv5 聖護の祈り (battle.skill) / クラスLv10 祓いの光 (battle.skill) / クラスLv1 誓盾 (battle.skill) / クラスLv2 白光突き (battle.skill) / クラスLv3 従騎士の手当 (battle.skill) / クラスLv4 清杯 (battle.skill) / クラスLv5 旗槍の一列 (battle.skill) / クラスLv6 黒霧払い (battle.skill) / クラスLv7 城壁の加護 (battle.skill) / クラスLv8 断罪の眩光 (battle.skill) / クラスLv9 聖印の護送 (battle.skill) / クラスLv10 白昼の聖剣 (battle.skill) / クラスLv2 後詰め (battle.skill)。
特性：{"damageTaken":0.97,"healingPower":1.04}。攻撃・回復の専業よりMP効率を抑えています。

### 薬師 (apothecary)

傷薬を一人へ増幅投与するか、薬箱で最大三人へ分ける。

人物Lvごとの成長：HP 6.5 / MP 2.6 / STR 1 / VIT 1 / AGI 0.5 / INT 2.2。現在職の加算：なし。
装備：weapon＝tool・dagger / armor＝robe・light / charm＝charm。
習得：クラスLv1 手当の祈り (battle.skill) / クラスLv1 薬草の霧 (battle.skill) / クラスLv1 解毒 (battle.skill) / クラスLv5 傷薬散布 (battle.skill) / クラスLv10 救護の祈り (battle.skill) / クラスLv1 冷布手当 (battle.skill) / クラスLv2 苦味の気付け (battle.skill) / クラスLv3 痺れ粉筒 (battle.skill) / クラスLv4 止血帯 (battle.skill) / クラスLv5 行軍用の湿布 (party.heal) / クラスLv6 点眼水 (battle.skill) / クラスLv7 麻酔の煙筒 (battle.skill) / クラスLv8 清毒の煎薬 (battle.skill) / クラスLv9 力湧きの薬香 (battle.skill) / クラスLv10 野戦救急箱 (battle.skill)。
特性：{"itemHealing":1.25}。増幅は本人の戦闘中の傷薬使用だけです。散布は薬箱と傷薬が必要です。

### 錬金術師 (alchemist)

探索中に薬と解毒薬から糧食を調合し、戦闘では灯油を炎へ使う。

人物Lvごとの成長：HP 6 / MP 2.7 / STR 1.2 / VIT 0.9 / AGI 0.4 / INT 2.4。現在職の加算：なし。
装備：weapon＝tool・staff / armor＝robe / charm＝charm。
習得：クラスLv1 灯火の術 (battle.skill) / クラスLv1 携行食の調合 (inventory.convert) / クラスLv5 爆炎調合 (battle.skill) / クラスLv10 解毒 (battle.skill) / クラスLv1 庭園薬の調合 (inventory.convert) / クラスLv1 植物繊維の縄編み (inventory.convert) / クラスLv1 腐刻の小瓶 (battle.skill) / クラスLv2 油引き刷毛 (battle.skill) / クラスLv3 旅先の蒸留 (inventory.convert) / クラスLv4 着火フラスコ (battle.skill) / クラスLv5 冷却塩溶液 (battle.skill) / クラスLv6 濾過の包帯 (battle.skill) / クラスLv7 急冷の雨 (battle.skill) / クラスLv8 硝子撒き (battle.skill) / クラスLv9 解呪の溶媒 (battle.skill) / クラスLv10 坩堝の奔流 (battle.skill)。
特性：{"itemHealing":1.1}。材料・MPを消費します。売却や無料生成はありません。

### 吟遊詩人 (bard)

味方のMPを補い、歌の効果が切れる前後で支援を切り替える。

人物Lvごとの成長：HP 6.5 / MP 2.6 / STR 1.3 / VIT 0.9 / AGI 0.6 / INT 1.9。現在職の加算：なし。
装備：weapon＝instrument・dagger / armor＝light・robe / charm＝charm。
習得：クラスLv1 気付けの節 (battle.skill) / クラスLv1 手当の祈り (battle.skill) / クラスLv5 勇戦歌 (battle.skill) / クラスLv10 行進歌 (battle.skill) / クラスLv1 鼻歌の拍子 (battle.skill) / クラスLv2 子守の一節 (battle.skill) / クラスLv3 旅宿の小夜曲 (party.heal) / クラスLv4 二重唱 (battle.skill) / クラスLv5 靴音のカノン (party.patrol) / クラスLv6 不協和の弦 (battle.skill) / クラスLv7 返しの囃子 (battle.skill) / クラスLv8 星待ちの夜想曲 (battle.skill) / クラスLv9 休符の檻 (battle.skill) / クラスLv10 帰還の大合唱 (battle.skill)。
特性：{"healingPower":1.04}。MP補給は消費より少なく、魔力を増殖できません。

### 軍師 (tactician)

味方の力や速さを引き上げ、未行動の仲間の順番を整える。

人物Lvごとの成長：HP 6.5 / MP 2.5 / STR 1.4 / VIT 1 / AGI 0.5 / INT 2。現在職の加算：なし。
装備：weapon＝sword・tool / armor＝light / charm＝charm。
習得：クラスLv1 奮起の指示 (battle.skill) / クラスLv5 攻勢指揮 (battle.skill) / クラスLv10 魔物解析 (battle.skill) / クラスLv1 指示棒の先 (battle.skill) / クラスLv2 隊列の号令 (battle.skill) / クラスLv3 陽動の旗 (battle.skill) / クラスLv4 包囲の下図 (map.reveal) / クラスLv5 待ち伏せ令 (party.ambush) / クラスLv6 突撃点呼 (battle.skill) / クラスLv7 伏兵崩し (battle.skill) / クラスLv8 予備隊投入 (battle.skill) / クラスLv9 指揮系統攪乱 (battle.skill) / クラスLv10 決戦の軍配 (battle.skill)。
特性：{"revealRadius":2}。行動回数は増えず、仲間に未習得の術を命じられません。

### 測量士 (surveyor)

現在地の周囲を測り、地図を広げて守りや経路を考える。

人物Lvごとの成長：HP 6.5 / MP 2 / STR 1.5 / VIT 1 / AGI 0.6 / INT 1.8。現在職の加算：なし。
装備：weapon＝tool・bow / armor＝light / charm＝charm。
習得：クラスLv1 周辺測量 (map.reveal) / クラスLv5 地形を読む (battle.skill) / クラスLv10 貫通突き (battle.skill) / クラスLv1 白墨の目印 (battle.skill) / クラスLv2 鉛錘打ち (battle.skill) / クラスLv3 足跡図写 (map.reveal) / クラスLv4 測竿捌き (battle.skill) / クラスLv5 足場の選定 (battle.skill) / クラスLv6 地脈の罠見 (trap.detect) / クラスLv7 三角標の信号 (battle.skill) / クラスLv8 断層狙い (battle.skill) / クラスLv9 遠望測図 (map.reveal) / クラスLv10 崩落点指示 (battle.skill)。
特性：{"revealRadius":2}。遠隔移動や依頼の真相・鍵の取得はできません。

### 灯番 (lantern_keeper)

灯と隊を守る。篝火の迷宮では携帯松明や台座を点火し、くらがりを撃退する。 仲間の灯具も点灯でき、護灯で消火を2回防ぐ。

人物Lvごとの成長：HP 7 / MP 2.4 / STR 1.4 / VIT 1.1 / AGI 0.2 / INT 2。現在職の加算：なし。
装備：weapon＝tool・staff / armor＝light・robe / charm＝charm。
習得：クラスLv1 手当の祈り (battle.skill) / クラスLv5 灯下の庇護 (battle.skill) / クラスLv10 祓いの光 (battle.skill) / クラスLv1 くらがり除けの火 (fire.kindling) / クラスLv5 鎮めの火 (fire.kindling) / クラスLv10 呼び寄せの火 (fire.kindling) / クラスLv1 くらがり除けの火 (battle.skill) / クラスLv1 芯切り鎌 (battle.skill) / クラスLv2 灯皿の反射 (battle.skill) / クラスLv3 灯輪の見回り (party.patrol) / クラスLv4 覆い火の歩み (party.camouflage) / クラスLv5 熾火寄せ (battle.skill) / クラスLv6 防火の外套 (battle.skill) / クラスLv7 油壺返し (battle.skill) / クラスLv8 夜道の照覧 (trap.detect) / クラスLv9 灯台の射光 (battle.skill) / クラスLv10 常夜灯の陣 (battle.skill)。
特性：{"lightSaveEvery":3}。節約は成功した移動だけに適用され、灯油は増えません。

### 商人 (merchant)

生存した状態で隊に加わり、割引価格で補給して旅を支える。

人物Lvごとの成長：HP 7 / MP 2 / STR 1.5 / VIT 1 / AGI 0.4 / INT 1.8。現在職の加算：なし。
装備：weapon＝tool・dagger / armor＝light / charm＝charm。
習得：クラスLv1 応急配給 (battle.skill) / クラスLv5 奮起の指示 (battle.skill) / クラスLv10 解毒 (battle.skill) / クラスLv1 釣銭弾き (battle.skill) / クラスLv2 商隊の包帯 (battle.skill) / クラスLv3 品定め (battle.skill) / クラスLv4 乾物の小分け (inventory.convert) / クラスLv5 夜警の交代札 (party.patrol) / クラスLv6 荷袋受け (battle.skill) / クラスLv7 値切りの口上 (battle.skill) / クラスLv8 気付けの試供品 (battle.skill) / クラスLv9 信用の肩代わり (battle.skill) / クラスLv10 大商隊の炊き出し (party.heal)。
特性：{"shopDiscount":0.1}。割引は店の購入だけで、重複せず、換金手段もありません。

### 学者 (scholar)

敵を解析して耐性を記録し、解析済みの敵の守りを崩す。

人物Lvごとの成長：HP 5.5 / MP 3 / STR 1 / VIT 0.8 / AGI 0.4 / INT 2.6。現在職の加算：なし。
装備：weapon＝staff・tool / armor＝robe / charm＝charm。
習得：クラスLv1 魔物解析 (battle.skill) / クラスLv1 灯火の術 (battle.skill) / クラスLv5 弱点注記 (battle.skill) / クラスLv10 周辺測量 (map.reveal) / クラスLv1 標本の照合 (battle.skill) / クラスLv2 余白の術式 (battle.skill) / クラスLv3 遺構の拓本 (trap.detect) / クラスLv4 誤差の指摘 (battle.skill) / クラスLv5 解毒の註解 (battle.skill) / クラスLv6 反響測定 (trap.detect) / クラスLv7 集光レンズ (battle.skill) / クラスLv8 相互検算 (battle.skill) / クラスLv9 禁則の朱線 (battle.skill) / クラスLv10 星辰の証明 (battle.skill)。
特性：{"magicPower":1.03}。弱点注記には先行する解析が必要です。

### 祓魔師 (exorcist)

光で攻め、毒を隊全体から取り除いて立て直す。

人物Lvごとの成長：HP 6 / MP 2.8 / STR 1.1 / VIT 0.9 / AGI 0.3 / INT 2.4。現在職の加算：なし。
装備：weapon＝staff・sword / armor＝robe・light / charm＝charm。
習得：クラスLv1 祓いの光 (battle.skill) / クラスLv1 解毒 (battle.skill) / クラスLv5 清浄の祈り (battle.skill) / クラスLv10 聖護の祈り (battle.skill) / クラスLv1 清め塩 (battle.skill) / クラスLv2 鈴振り (battle.skill) / クラスLv3 祓串の護符 (battle.skill) / クラスLv4 念珠の輪 (battle.skill) / クラスLv5 送り香 (party.camouflage) / クラスLv6 白木の杭 (battle.skill) / クラスLv7 夜明けの勤行 (party.heal) / クラスLv8 八咫の小鏡 (battle.skill) / クラスLv9 祓詞の連唱 (battle.skill) / クラスLv10 日輪結界 (battle.skill)。
特性：{"elementPower":{"light":1.12}}。光耐性の相手には通常攻撃などへ切り替えます。

### 樹術師 (druid)

毒と根の弱体化で敵の勢いを削り、回復を挟む。

人物Lvごとの成長：HP 6.5 / MP 2.6 / STR 1.2 / VIT 1 / AGI 0.3 / INT 2.2。現在職の加算：なし。
装備：weapon＝staff・tool / armor＝robe・light / charm＝charm。
習得：クラスLv1 毒の刃 (battle.skill) / クラスLv1 手当の祈り (battle.skill) / クラスLv5 根の拘束 (battle.skill) / クラスLv10 救護の祈り (battle.skill) / クラスLv1 水中行軍 (water.traverse) / クラスLv1 樹液の膏薬 (battle.skill) / クラスLv2 眠り花の種 (battle.skill) / クラスLv3 羊歯の隠れ路 (party.camouflage) / クラスLv4 棘垣の芽吹き (battle.skill) / クラスLv5 樹皮の鎧 (battle.skill) / クラスLv6 若葉の雨 (battle.skill) / クラスLv7 胞子の靄 (battle.skill) / クラスLv8 接ぎ木の養生 (party.heal) / クラスLv9 深根の楔 (battle.skill) / クラスLv10 鎮守の森 (battle.skill)。
特性：{"healingPower":1.06}。即時火力や重装には向きません。

### 刻印師 (runesmith)

氷と雷を使い分け、刻印で味方の防御と雷耐性を補う。

人物Lvごとの成長：HP 7 / MP 2.4 / STR 1.5 / VIT 1.2 / AGI 0.1 / INT 1.8。現在職の加算：なし。
装備：weapon＝tool・staff / armor＝heavy・robe / charm＝charm。
習得：クラスLv1 氷の符 (battle.skill) / クラスLv1 雷の符 (battle.skill) / クラスLv5 護甲刻印 (battle.skill) / クラスLv10 不動の構え (battle.skill) / クラスLv1 鑿の一打 (battle.skill) / クラスLv2 石板の盾印 (battle.skill) / クラスLv3 霜刻線 (battle.skill) / クラスLv4 継ぎ目探し (trap.disarm) / クラスLv5 重心の刻印 (battle.skill) / クラスLv6 稲妻の鋲 (battle.skill) / クラスLv7 封字の槌 (battle.skill) / クラスLv8 磨紋 (battle.skill) / クラスLv9 二重護符 (battle.skill) / クラスLv10 要石の大印 (battle.skill)。
特性：{"damageTaken":0.97}。刻印の重ね掛けで倍率は増殖しません。

### 血術師 (bloodmage)

自分のHPを先払いして闇の術を撃ち、少量を自己回復する。

人物Lvごとの成長：HP 7 / MP 2.8 / STR 1 / VIT 0.8 / AGI 0.2 / INT 2.5。現在職の加算：なし。
装備：weapon＝staff・dagger / armor＝robe / charm＝charm。
習得：クラスLv1 灯火の術 (battle.skill) / クラスLv5 血の灯 (battle.skill) / クラスLv10 祓いの光 (battle.skill) / クラスLv1 血脈探知 (battle.skill) / クラスLv2 紅滴の矢 (battle.skill) / クラスLv3 赤糸の縛り (battle.skill) / クラスLv4 血糸の縫合 (battle.skill) / クラスLv5 渇きの呼気 (battle.skill) / クラスLv6 紅衣の幕 (battle.skill) / クラスLv7 血棘の列 (battle.skill) / クラスLv8 紅の鼓動 (battle.skill) / クラスLv9 欠け月の刃 (battle.skill) / クラスLv10 緋潮の満ち (battle.skill)。
特性：{"magicPower":1.07}。HPが代償以下なら発動できず、MPも必要です。

### 巡礼者 (pilgrim)

傷を癒やし、隊が消耗したら帰還印の救援費を抑えて戻る。

人物Lvごとの成長：HP 7 / MP 2.3 / STR 1.4 / VIT 1.1 / AGI 0.4 / INT 1.7。現在職の加算：なし。
装備：weapon＝staff・tool / armor＝light・robe / charm＝charm。
習得：クラスLv1 手当の祈り (battle.skill) / クラスLv5 帰路の祈り (battle.skill) / クラスLv10 解毒 (battle.skill) / クラスLv1 旅の回復祈祷 (party.heal) / クラスLv1 杖先のいなし (battle.skill) / クラスLv2 水筒の分け前 (battle.skill) / クラスLv3 路傍の道標 (party.patrol) / クラスLv4 草鞋の結び直し (battle.skill) / クラスLv5 霧除けの巡礼鈴 (party.patrol) / クラスLv6 旅衣の庇護 (battle.skill) / クラスLv7 石仏前の休息 (party.heal) / クラスLv8 朝拝の息 (battle.skill) / クラスLv9 白道照らし (battle.skill) / クラスLv10 結願の宿り (battle.skill)。
特性：{"retreatCost":0.5}。割引は帰還印のみで、敗北時の救援費は変わりません。

## 探索特技62定義

### 周辺測量 (survey)

MP2。現在地の周囲3マスの地形を記録します。鍵・依頼の真相は取得しません。 API: map.reveal。使用場所: dungeon。

### 携行食の調合 (prepare_ration)

MP2と傷薬2個・解毒薬1個を野営糧食1個へ変換します。 API: inventory.convert。使用場所: town / dungeon。

### くらがり除けの火 (kuragari_ward)

篝火の迷宮で携帯松明にくらがり除けの火を灯す。消灯した台座の配置セルでも点火できる。壁面の台座はそのセルで設置面を向いて扱う。 API: fire.kindling。使用場所: dungeon。

### 鎮めの火 (kindle_calm)

篝火の迷宮で携帯松明に鎮めの火を灯す。消灯した台座の配置セルでも点火できる。壁面の台座はそのセルで設置面を向いて扱う。 API: fire.kindling。使用場所: dungeon。

### 呼び寄せの火 (kindle_lure)

篝火の迷宮で携帯松明に呼び寄せの火を灯す。消灯した台座の配置セルでも点火できる。壁面の台座はそのセルで設置面を向いて扱う。 API: fire.kindling。使用場所: dungeon。

### 岩砕き (break_rock)

MP3。正面にある対応する破壊壁を崩し、通路を開きます。 API: wall.break。使用場所: dungeon。

### 余白の開門 (read_path)

MP3。書庫の本から借り、正面の封印に隠れた通路を開きます。 API: archive.unlock。使用場所: dungeon。

### 旅の回復祈祷 (field_prayer)

MP5。生存する隊員全員のHPを18回復。谷の遮断区域では使用できません。 API: party.heal。使用場所: dungeon。

### 庭園薬の調合 (garden_medicine)

MP1と薬効葉2枚・赤い蜜1個から、傷薬2個を作ります。 API: inventory.convert。使用場所: town / dungeon。

### 植物繊維の縄編み (weave_rope)

MP1と植物繊維3個から補修用の縄1個を作ります。 API: inventory.convert。使用場所: town / dungeon。

### 登攀誘導 (climb_route)

立体地形の指定経路で、仲間全員を渡り綱に沿って誘導します。密・閉じた境界・完全水没は通過できません。 API: voxel.traverse。使用場所: dungeon。

### 水中行軍 (water_breath)

MP4。地下水道の探索中、隊全員の移動と呼吸を水没度10まで確保する。 API: water.traverse。使用場所: dungeon。

### 乾かしの火 (dry_clothes)

MP2。水没していない場所で炎を使い、隊全員の濡れを解除する。 API: party.dry。使用場所: town / dungeon。

### 罠解除 (trap_disarm)

既知の床罠・向いている壁面罠を解除する。技能Lv2から回収可能な罠の部品を拾える。 戦闘中は罠を1基解除する。 API: trap.disarm。使用場所: dungeon。
技能Lv：1〜3。人物Lvによる習得条件とは独立。
技能Lv2の変更：{"difficulty":2,"recover":true}。
技能Lv3の変更：{"difficulty":3}。
技能Lv2の成長条件：{"any":[{"kind":"uses","count":5},{"kind":"training","count":1}]}。
技能Lv3の成長条件：{"all":[{"kind":"actor_level","level":10},{"any":[{"kind":"uses","count":15},{"kind":"training","count":2}]}]}。

### 罠発見 (trap_detect)

周囲3×3の罠を地図へ記録する。技能Lv2で5×5、Lv3で7×7。 API: trap.detect。使用場所: dungeon。
技能Lv：1〜3。人物Lvによる習得条件とは独立。
技能Lv2の変更：{"radius":2,"hidden":2}。
技能Lv3の変更：{"radius":3,"hidden":3}。
技能Lv2の成長条件：{"any":[{"kind":"uses","count":5},{"kind":"training","count":1}]}。
技能Lv3の成長条件：{"all":[{"kind":"actor_level","level":10},{"any":[{"kind":"uses","count":15},{"kind":"training","count":2}]}]}。

### 奇襲 (ambush)

40歩以内の次の戦闘に味方先制を予約する。技能Lvごとに先制回数が増える。 API: party.ambush。使用場所: dungeon。
技能Lv：1〜3。人物Lvによる習得条件とは独立。
技能Lv2の変更：{"actions":2,"duration":60}。
技能Lv3の変更：{"actions":3,"duration":80}。
技能Lv2の成長条件：{"any":[{"kind":"uses","count":5},{"kind":"training","count":1}]}。
技能Lv3の成長条件：{"all":[{"kind":"actor_level","level":10},{"any":[{"kind":"uses","count":15},{"kind":"training","count":2}]}]}。

### 索敵 (seek_enemy)

同じフロアの通常遭遇候補と戦う。固定戦闘・依頼専用の戦闘は呼び寄せない。 API: encounter.seek。使用場所: dungeon。
技能Lv：1〜3。人物Lvによる習得条件とは独立。
技能Lv2の変更：{"mp":1}。
技能Lv3の変更：{"mp":0}。
技能Lv2の成長条件：{"any":[{"kind":"uses","count":5},{"kind":"training","count":1}]}。
技能Lv3の成長条件：{"all":[{"kind":"actor_level","level":10},{"any":[{"kind":"uses","count":15},{"kind":"training","count":2}]}]}。

### 哨戒 (patrol)

30歩の間、敵側の先制を防ぐ。味方の先制は別に用意する。 API: party.patrol。使用場所: dungeon。
技能Lv：1〜3。人物Lvによる習得条件とは独立。
技能Lv2の変更：{"duration":50}。
技能Lv3の変更：{"duration":80}。
技能Lv2の成長条件：{"any":[{"kind":"uses","count":5},{"kind":"training","count":1}]}。
技能Lv3の成長条件：{"all":[{"kind":"actor_level","level":10},{"any":[{"kind":"uses","count":15},{"kind":"training","count":2}]}]}。

### 迷彩 (camouflage)

30歩の間、通常遭遇率を0.6倍にする。固定イベントの戦闘は影響を受けない。 API: party.camouflage。使用場所: dungeon。
技能Lv：1〜3。人物Lvによる習得条件とは独立。
技能Lv2の変更：{"duration":50,"rate":0.4}。
技能Lv3の変更：{"duration":80,"rate":0.2}。
技能Lv2の成長条件：{"any":[{"kind":"uses","count":5},{"kind":"training","count":1}]}。
技能Lv3の成長条件：{"all":[{"kind":"actor_level","level":10},{"any":[{"kind":"uses","count":15},{"kind":"training","count":2}]}]}。

### 偵察 (recon)

隊から一時離脱し、周囲の未探索域と罠を調べて6歩後に復帰する。技能Lv3では最大2件を解除する。 API: party.recon。使用場所: dungeon。
技能Lv：1〜3。人物Lvによる習得条件とは独立。
技能Lv2の変更：{"radius":6,"hidden":2,"difficulty":2,"cells":16,"returnSteps":5}。
技能Lv3の変更：{"radius":8,"hidden":3,"difficulty":3,"cells":24,"returnSteps":4,"disarmCount":2}。
技能Lv2の成長条件：{"any":[{"kind":"uses","count":5},{"kind":"training","count":1}]}。
技能Lv3の成長条件：{"all":[{"kind":"actor_level","level":10},{"any":[{"kind":"uses","count":15},{"kind":"training","count":2}]}]}。

### 節油の種火 (exp_oil_spark)

次の60歩、携行灯・携帯松明の油を2歩に1回節約する。灯番の節油とは有利な方だけを適用。火の種類は変えず、再使用は60歩へ更新。町への帰還で終了。 API: party.oil_saving。使用場所: dungeon。

### 帰路測定 (exp_route_survey)

発見済みで通行可能な道から、最寄りの修理済み給油設備への経路と歩数を測る。未知・閉鎖中の扉は通らない。移動に合わせて残り歩数を更新し、経路外・通行条件の変化時は再測定する。平面の迷宮で使用。 API: camp.route。使用場所: dungeon。

### 封蝋手当 (exp_wax_care)

選んだ装備1個体を封蝋し、次の塩蓄積を1回だけ防ぐ。袋の装備も選べる。同名の別個体には広がらず、既に蓄積した塩は洗浄が必要。封蝋済みの個体への重ね掛けはできない。 API: gear.wax。使用場所: dungeon。

### 灯下の見張り (class_skill_knight_lantern)

MP5。65歩の間、敵側の先制を防ぐ。 API: party.patrol。使用場所: dungeon。

### 獣道読み (class_skill_ranger_trail)

MP3。現在地の周囲4マスを地図に記録。 API: map.reveal。使用場所: dungeon。

### 葉隠れの歩み (class_skill_ranger_hide)

MP4。36歩の間、通常遭遇率を0.65倍にする。 API: party.camouflage。使用場所: dungeon。

### 細糸探り (class_skill_rogue_wire)

MP3。半径2マスの隠蔽度3以下の罠を記録。 API: trap.detect。使用場所: dungeon。

### 罠金具外し (class_skill_rogue_salvage)

MP5。発見済みの難度6以下の罠を解除する。2回の解除で技能Lv2になり、以後は回収可能な罠から部品を拾える。 API: trap.disarm。使用場所: dungeon。
技能Lv：1〜2。人物Lvによる習得条件とは独立。
技能Lv2の変更：{"recover":true}。
技能Lv2の成長条件：{"kind":"uses","count":2}。

### 無音歩法 (class_skill_assassin_hush)

MP3。30歩の間、通常遭遇率を0.5倍にする。 API: party.camouflage。使用場所: dungeon。

### 鳥笛の警戒 (class_skill_scout_signal)

MP2。45歩の間、敵側の先制を防ぐ。 API: party.patrol。使用場所: dungeon。

### 先遣の標旗 (class_skill_scout_flag)

MP3。24歩以内に始まる先制可能な戦闘で味方が1回先制行動。 API: party.ambush。使用場所: dungeon。

### 長竿の検分 (class_skill_scout_probe)

MP5。半径4マスの隠蔽度5以下の罠を記録。 API: trap.detect。使用場所: dungeon。

### 挟撃の口笛 (class_skill_scout_raid)

MP7。30歩以内に始まる先制可能な戦闘で味方が2回先制行動。 API: party.ambush。使用場所: dungeon。

### 星図の投影 (class_magic_mage_globe)

MP5。現在地の周囲6マスを地図に記録。 API: map.reveal。使用場所: dungeon。

### 雪道測り (class_magic_cryomancer_drift)

MP3。半径2マスの隠蔽度4以下の罠を記録。 API: trap.detect。使用場所: dungeon。

### 遠雷の耳 (class_magic_stormcaller_rumble)

MP3。半径4マスの隠蔽度2以下の罠を記録。 API: trap.detect。使用場所: dungeon。

### 癒泉の招き (class_magic_priest_spring)

MP5。生存している隊員全員のHPを25回復。 API: party.heal。使用場所: dungeon。

### 行軍用の湿布 (class_skill_apothecary_poultice)

MP4。生存している隊員全員のHPを22回復。 API: party.heal。使用場所: dungeon。

### 旅先の蒸留 (class_skill_alchemist_still)

MP3。薬効葉2個から解毒薬1個を作る。 API: inventory.convert。使用場所: town / dungeon。

### 旅宿の小夜曲 (class_skill_bard_rest)

MP4。生存している隊員全員のHPを20回復。 API: party.heal。使用場所: dungeon。

### 靴音のカノン (class_skill_bard_march)

MP4。65歩の間、敵側の先制を防ぐ。 API: party.patrol。使用場所: dungeon。

### 包囲の下図 (class_skill_tactician_flank)

MP4。現在地の周囲5マスを地図に記録。 API: map.reveal。使用場所: dungeon。

### 待ち伏せ令 (class_skill_tactician_timing)

MP5。32歩以内に始まる先制可能な戦闘で味方が1回先制行動。 API: party.ambush。使用場所: dungeon。

### 足跡図写 (class_skill_surveyor_trace)

MP3。現在地の周囲5マスを地図に記録。 API: map.reveal。使用場所: dungeon。

### 地脈の罠見 (class_skill_surveyor_scan)

MP4。半径3マスの隠蔽度4以下の罠を記録。 API: trap.detect。使用場所: dungeon。

### 遠望測図 (class_skill_surveyor_chart)

MP7。現在地の周囲8マスを地図に記録。 API: map.reveal。使用場所: dungeon。

### 灯輪の見回り (class_skill_lantern_keeper_circle)

MP3。60歩の間、敵側の先制を防ぐ。 API: party.patrol。使用場所: dungeon。

### 覆い火の歩み (class_skill_lantern_keeper_hood)

MP4。50歩の間、通常遭遇率を0.7倍にする。 API: party.camouflage。使用場所: dungeon。

### 夜道の照覧 (class_skill_lantern_keeper_light)

MP5。半径5マスの隠蔽度3以下の罠を記録。 API: trap.detect。使用場所: dungeon。

### 乾物の小分け (class_skill_merchant_ration)

MP4。野営糧食1個から傷薬1個を作る。 API: inventory.convert。使用場所: town / dungeon。

### 夜警の交代札 (class_skill_merchant_watch)

MP4。70歩の間、敵側の先制を防ぐ。 API: party.patrol。使用場所: dungeon。

### 大商隊の炊き出し (class_skill_merchant_caravan)

MP11・野営糧食1個。生存している隊員全員のHPを75回復。 API: party.heal。使用場所: dungeon。

### 遺構の拓本 (class_skill_scholar_survey)

MP4。半径2マスの隠蔽度7以下の罠を記録。 API: trap.detect。使用場所: dungeon。

### 反響測定 (class_skill_scholar_echo)

MP5。半径3マスの隠蔽度3以下の罠を記録。 API: trap.detect。使用場所: dungeon。

### 送り香 (class_magic_exorcist_incense)

MP5。40歩の間、通常遭遇率を0.55倍にする。 API: party.camouflage。使用場所: dungeon。

### 夜明けの勤行 (class_magic_exorcist_vigil)

MP6。生存している隊員全員のHPを42回復。 API: party.heal。使用場所: dungeon。

### 羊歯の隠れ路 (class_skill_druid_fern)

MP4。45歩の間、通常遭遇率を0.6倍にする。 API: party.camouflage。使用場所: dungeon。

### 接ぎ木の養生 (class_magic_druid_graft)

MP6。生存している隊員全員のHPを46回復。 API: party.heal。使用場所: dungeon。

### 継ぎ目探し (class_skill_runesmith_hinge)

MP4。難度4以下の発見済みの罠を解除。 API: trap.disarm。使用場所: dungeon。

### 路傍の道標 (class_skill_pilgrim_waymark)

MP3。38歩の間、敵側の先制を防ぐ。 API: party.patrol。使用場所: dungeon。

### 霧除けの巡礼鈴 (class_magic_pilgrim_bell)

MP4。75歩の間、敵側の先制を防ぐ。 API: party.patrol。使用場所: dungeon。

### 石仏前の休息 (class_magic_pilgrim_rest)

MP6。生存している隊員全員のHPを44回復。 API: party.heal。使用場所: dungeon。

<!-- /generated:jobs -->

## 1.8.0の登攀誘導

探索特技は11種です。斥候と狩人はLv1でclimb_route（登攀誘導）を使えます。APIはvoxel.traverse、対象はlocation、使用は探索中に限り、MP3を支払う技能者が隊全員を指定経路の終点へ誘導します。経路の空間、境界、水没、終点の足場を検査してから消費します。自由飛行や完全水没の通過を許可する技能ではありません。移動手段と掘削の接続は[立方体地形の仕様](../dungeons/VOXEL_TERRAIN_AND_WATER.md)を参照してください。
