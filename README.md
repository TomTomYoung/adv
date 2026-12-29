# 灯帰りの迷宮

[キャラ図鑑](labyrinth-guide.html#allies) ／ [魔物図鑑](labyrinth-guide.html#monsters) ／ [魔物編成](labyrinth-guide.html#enemies) ／ [クラス図鑑](labyrinth-guide.html#classes) ／ [武器図鑑](labyrinth-guide.html#weapons) ／ [スキル図鑑](labyrinth-guide.html#skills)

武器図鑑では初期装備・購入・製作・魔物の宝箱から入手先を探せます。スキル図鑑では「仲間が習得」で魔物専用技や借りるだけの術を除外できます。[水切り剣](labyrinth-guide.html#weapons/exp_t2_sword)と[水門の魔法剣](labyrinth-guide.html#skills/watergate_spellblade)のように、武器と技の間を行き来できます。

[クエスト攻略パーティー試遊](quest-party-playtest.html) ／ [想定と操作方法](doc/battle/QUEST_PARTY_PLAYTEST.md)。

[バトルテスター](battle-tester.html) ／ [操作・設定](doc/battle/FRONTLINE_BATTLE.md)。

灯を持ち、仲間を連れ、迷宮から帰る。古典的なダンジョン探索と文章・選択肢のADVを組み合わせたブラウザRPGです。

[設定JSONの編集画面](config/index.html) ／ [編集・出力の使い方](doc/authoring/CONFIG_EDITORS.md)。

作品版1.34.0（現行説明の照合日: 2026-10-25）。町12か所・ダンジョン室内3か所・13ダンジョン・56件の2Dマップを接続しています。篝火の迷宮は既存9区画のIDと依頼位置を維持して3F配油分岐室を追加し、1〜10Fへ接続しました。4・7・10Fの中継出発、10Fの主、武器18種を追加しています。地下水道も既存10区画を1〜10Fへ接続し、4/7/10F設備と10F水門獣に加え、6〜9Fの術役・低位混成5種/4編成と9Fの修理材を接続しました。[水道の現行台帳](doc/dungeons/WATERWAY_TEN_FLOORS.md)。廃坑も既存1/2Fを残して3〜10F、洗浄点、4/7/10F設備、10F殻砕き獣、2本の帰路、6〜9Fの低位5種/4編成と9F修理材を追加しました。[廃坑の現行台帳](doc/dungeons/MINE_TEN_FLOORS.md)。庭園には3〜10F地形・8植床・4/7F設備・固定帰路を追加しました。10Fの大剪定虫・有限増援・種床設備・根留めも接続しました。[庭園の現行台帳](doc/dungeons/GARDEN_SHALLOW_ROUTES.md)。[ダンジョンカタログと専用ページ](doc/dungeons/DUNGEON_CATALOG.md) ／ [篝火の迷宮の拡張](doc/dungeons/KAGARIBI_EXPANSION.md) ／ [現状](doc/CURRENT_STATUS.md) ／ [シナリオ・クエスト文書](doc/scenarios/README.md)。

[素材リスト・使用先](asset-library.html) ／ [画像の新旧比較](asset-library.html#inventory&kind=画像&q=レガシー) ／ [必要素材・制作候補](asset-library.html#needs)。素材または割り当てを変更した際は `npm run build:assets` で台帳を更新できます。

## 遊ぶ

[迷宮ごとの難易度・各階の床面積と依頼イベントの移動一覧](doc/dungeons/FLOOR_PROGRESSION.md)。広い階では周辺図が隊を追います。拡大すると現在地を起点に全体図を確認できます。拡張前に迷宮で保存した場合は、町へ帰還すると新配置に切り替わります。

「記録」でシナリオの初版と第2版を切り替えられます。新規開始の初期値は最新版（第2版）、旧セーブは初版として再開し、版ごとに進行と保存枠を保持します。第2版はq001をGAMEBOOKモデルv1.2bで改稿し、礼拝堂20件・沈没城20件・観測所20件の現場・同行・受渡しを接続し、残る149件を初版から継承します。仲間連作80件と国境宿場10件を含む300件・80マップを収録します。保存改訂2の進行は維持し、受注済みの礼拝堂後半10件・沈没城20件・観測所20件は旧経路で続行できます。沈没城と観測所は旧王領の村から出発・帰還します。更新前から探索中の記録は元の灯帰りへの帰路を保持します。[仕様と原稿](doc/scenarios/SCENARIO_EDITIONS.md)。

[公開版を開く](https://tomtomyoung.github.io/adv/)。手元で配信する場合はリポジトリのルートをHTTPで配信します。実行時のnpm依存、外部CDN、APIキー、サーバー側処理はありません。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

ブラウザで `http://127.0.0.1:8000/` を開きます。Windowsでは `python` でも実行できます。`file://` での直開きはJSON・ES Modulesの読込制約があるため対象外です。

GitHub Pagesはこの公開リポジトリの `master` のルートを配信しています。最新の配信結果は[Actions](https://github.com/TomTomYoung/adv/actions)で確認できます。

起動時は最新の `runtime.json` を確認し、JavaScriptの依存先・CSS・JSON・画像・音声を配信更新ID付きのURLから読み込みます。通常の再読み込みで新しい公開版へ切り替わり、作品内容版のセーブ互換性とは独立して更新します。配信途中のJS・CSS・JSONの不一致は整合性検証で停止し、保存を上書きしません。「記録」で更新IDを確認できます。コード・配布データ・素材を変更したら `npm run build:runtime` を実行してください。CIは生成忘れを検出します。[配信の保守手順](doc/development/README.md#配信とキャッシュ)。

最初は掲示板で「帰らない灯番」を受注し、その場で「迷宮の入口へ向かう（篝火の迷宮）」を押します。広場へ戻る必要はありません。町では矢印でコマンドを選び、Enterで決定します。ダンジョン探索中は↑/↓で前進・後退、←/→で方向転換し、Enterで配置セルの対象を調べます。壁灯はそのセルで設置面を向きます。W/S/A/DとEも補助キーとして使えます。新人・老人のイベントは指定セルを踏むと自動開始します。会話・選択肢・戦闘もEnterと矢印で進められます。メインクエストと手帳に次の目的地が出ます。

初期表示は背景内ビューです。「記録 → 画面配置」で従来表示へ切り替えられます。道具・隊・手帳は背景内に開き、Escapeまたは「閉じる」で戻ります。長文の「次のページ」は表示だけを送り、最後の「続きを読む」で物語を進めます。装備対象・転職先・記録画面の設定も共通の選択・決定・キャンセルで操作できます。「記録 → キー設定」で主キー・副キーを変更し、適用・破棄・初期値復帰ができます。キャンセルを重ねると町では広場、ダンジョンでは探索画面へ戻ります。[表示仕様](doc/ui/IN_SCENE_VIEW.md)、[キー操作](doc/ui/KEYBOARD_CONTROLS.md)。

「隊の状態」の「隊列変更」の下に「灯具管理」と「アイテム管理」があります。町では灯具の確認、給油、受け渡しができます。「アイテム管理」は選択中の隊員の持ち物から始まり、共通の袋や仲間との受け渡し、使用、装備変更ができます。

探索中はミニマップの「現在地の光量」の右、または拡大地図の「灯具」からも開けます。持ち主、灯具の順に選び、「給油」では予備油か使う瓶を選びます。スキルは説明と消費MPを確認して「実行」で発動します。閉じると元の画面に戻ります。

音は初期設定ではオフです。右上の「音：切」を押し、「音：再生中」を確認してください。「記録」で音量を調整できます。「音：再生待ち」「音：再試行」の場合はボタンをもう一度押します。音の設定は次回にも保存されます。

## 人物の所在を追うシナリオ

q001〜q010とq201〜q210はシナリオモデル v1.1 で作成しています。人物と物品の所在、介助、受け渡し、油の残量、救助人数を状態として保存し、行為と結末の成立条件を検査します。既存36人のNPC肖像と旧AIPaint素材を保存しています。追加10編の専用NPC20人は名前で登場し、専用肖像・立ち絵は未制作です。会話にはその場にいる人物を表示します。伝声管や面会窓越しの人物には「声」と表示します。

[改稿全文](doc/scenarios/QUEST_CATALOG.md#q001-帰らない灯番) ／ [人物一覧・画像](doc/scenarios/CHARACTERS.md) ／ [モデル・保存互換性](doc/scenarios/SCENARIO_MODEL_V11.md)

## 個別に進む依頼を遊ぶ

初版・第2版とも、迷宮ごとに「最初の依頼」を1件受けると、その迷宮のほかの依頼を受けられます。最初の依頼の完了は不要です。地域の依頼を3件完了するなどの個別条件は残ります。受注中の依頼は、別の町へ移動しても冒険手帳で追跡できます。

第2版の灯番組合では、篝火の迷宮「帰らない灯番」、灯守の地下水道「骨の荷札」、塩哭きの廃坑「塩の花嫁」が最初の依頼です。町で進む仲間の依頼には迷宮の条件がありません。地下庭園・地下市場・深淵などの依頼は[地下街の各受付](doc/world/UNDERGROUND_CITY.md)へ移りました。

依頼一覧から選び、追跡欄の「相談・調査」地点を調べてください。資材・所持金が不足する作業では、その作業専用の不足経路から探索へ戻ります。補給後は現場で再開できます。完了後は同じ場所で後日談を読めます。追加分の完了数は本編q100の解放を代替しません。

篝火迷宮には追加10編（表示002〜011、固定ID q201〜q210）があります。「帰らない灯番」を受けると順不同で受注できます。[人物・分岐・編集元](doc/scenarios/KAGARIBI_TEN_QUESTS.md)。

内部IDと表示順は分離されており、追加10編は表示002〜011、従来のq002は表示012です。物語内の全行動を実移動へ接続したのはq001〜q004・q201〜q210で、q005〜q200の接続は続く工程です。

[現行シナリオの設計](doc/scenarios/SCENARIO_DESIGN.md) に、参照したNotion原稿、ゲーム化の範囲、保存互換性を記載しています。

## 職業を変える

町のキャラクターカードからプロフィールの「転職」を開き、30職から転職先を選んで確定します。能力・成長・習得段階・袋へ戻る装備を確認できます。転職は無料ですが回復はせず、過去の成長は保持します。測量・調合はプロフィールの「スキル」、祈祷・点火などは「魔法」ページから使用します。「隊の状態」は左上にパーティーのカードと待機、左下に酒場のカードと加入、各右側に選択した人物のプロフィールを表示します。[プロフィールと編成](doc/ui/CHARACTER_PROFILES.md)。

詳細は [職業システム・30職一覧](doc/battle/JOB_SYSTEM.md) と [現在の検証結果](doc/development/PROGRESS.md) を参照してください。

## 給油・中継出発と技能教習

技能の購入は篝火広場の独立施設「スキル屋」、品物の購入は旅道具店の「ショップ」、容器改修・保管油の受け取りは旅道具店の「補給・工房」から行います。商品・技能一覧はそれぞれの画面内でスクロールできます。[店舗と旅支度の操作](doc/ui/SHOP_AND_PREPARATIONS.md)。

「帰らない灯番」完了後、篝火・地下水道・廃坑・庭園の21設備を修理し、無料給油と中継出発を解放できます。油の隊共通容量は180から270へ増え、戦闘・初回修理・追加10依頼の技能宝石で人物別19技能を購入できます。うち11技能はLv3まで購入可能です。[操作と現在の実装範囲](doc/dungeons/EXPEDITION_IMPLEMENTATION.md)。篝火は1〜10F、10F主、T1/T2武器18種まで接続済みです。通常遭遇・依頼6件・購入を含む18条件で10F復旧後Lv15〜16を確認しました。別経路・編成の消耗調整と4迷宮各20Fへの拡張は続く実装です。

## 戦闘方式

本編では「記録 → 戦闘方式」からクラシックとフロントラインを選べます。[魔法・スキル・アイテム・魔物・敵編成の方式別一覧](doc/battle/BATTLE_RULESETS.html)。Gridは凍結中です。[現行の戦闘進行と割り込み](doc/battle/BATTLE_SYSTEM.md) ／ [前中後衛の保存互換と復帰手順](doc/battle/FRONTLINE_BATTLE.md) ／ [Gridの保存互換と復帰手順](doc/battle/GRID_BATTLE.md)

## 内容

1. 10地域・13ダンジョン、合計56件の2Dマップ。疑似3Dの通路と探索済み地図。
1. 210件の日本語クエスト、634場面・659結末。救助後の再捜索、作業順による損失、実験、交渉、待機、帰還後の応答など、依頼ごとに進行を定義。
1. 4人で開始。酒場「帰り火亭」で10人から最大5人を編成。ターン制戦闘、攻撃・術・防御・回復・毒・逃走、経験値と装備。
1. 町、店、宿、無料の施療所、補給箱、施錠扉、鍵、罠、泉、階段、帰還印。
1. 自動保存、3つの手動記録、JSONファイル書き出し・読込。会話・選択・戦闘中の継続位置も保存。
1. 66の敵定義。追加依頼用13体は既存画像・地域相当の能力を使い、篝火拡張で7体を追加。共通5画像、新種20体の個別画像と仲間10人の肖像を収録。
1. AIPaintの背景・初期魔物、AIMusicの探索・戦闘ループ曲。BGMは音量を調整した新版を収録。
1. 28種のSEと、JSON式の動き・8コマ画像アニメーション・フィールド効果を含む31の演出定義。

最終依頼「百の帰還」は元のq001〜q099の完了で解放されます。全滅後は町で回復して再挑戦できます。通常の依頼・手掛かりは保持し、q001の救援前だけは共通チェックポイントで未完了区間を巻き戻して老人との再遭遇から進めます。

## シナリオと画面を作る

作品定義は [data/game.json](data/game.json)、個別クエストは [data/quests](data/quests)、マップは [data/maps](data/maps) にあります。JSONだけで本文、分岐、報酬、戦闘、敵AI、計算式、道具、イベントを変更できます。正式な入力形式はJSONです。

[view-preview.html](view-preview.html) は画面だけをデザインする独立ページです。11種類のサンプル画面を選べ、テーマをJSONへ書き出せます。ゲーム本番の「記録 → 画面テーマを読み込む」で適用します。より大きな構成変更も `src/view/` だけで行えます。

[フィールド・戦闘中イベント一覧](doc/scenarios/EVENT_CATALOG.md) / [セルの明るさ](doc/dungeons/FIELD_LIGHTING.md)

[仕様・進捗・引き継ぎ](doc/README.md) / [UIの根本方針と現状](doc/ui/PHILOSOPHY_AND_STATUS.md) / [JSON命令リファレンス](doc/scenarios/SCRIPT_REFERENCE.md) / [ビュー契約](doc/ui/VIEW_CONTRACT.md) / [210件の索引](doc/scenarios/QUEST_CATALOG.md) / [素材の来歴](assets/PROVENANCE.md)

[魔物一覧・画像](doc/battle/MONSTER_CATALOG.md) / [戦闘バランス計画・実測](doc/battle/BALANCE_PLAN.md) / [仲間一覧・肖像](doc/battle/COMPANION_CATALOG.md)

[SE一覧・音源](doc/ui/SE_CATALOG.md) / [戦闘・フィールド演出一覧](doc/ui/EFFECT_CATALOG.md)

「記録」でSE音量と演出の通常・軽減・オフを選べます。ビュー用プレビューでは効果を再生し、SEを個別に試聴できます。演出とSEの原稿は `config/presentation.json`、素材の再作成は `node tools/assets/generate-effects.mjs`、定義の更新は `node tools/build-presentation.mjs` です。

[くぼみ6種類の表示確認](depression-preview.html)では、連結形状・見る方向・照度を切り替えられます。[くぼみの仕様](doc/dungeons/FLOOR_DEPRESSIONS.md)。

## 開発確認

Node.js 22以上。依存のインストールは不要です。

```sh
node tools/validate.mjs
node tools/check-static.mjs
node --test tests/*.test.mjs
```

`npm test` でもテストできます。GitHub Actionsにも同じ検査を定義しています。

`authoring/structures-1.mjs`〜`5.mjs` は既存100件の個別進行、`structures-additional.mjs` は追加篇10件の改稿です。`authoring/quests.txt` と `authoring/scenarios-01.mjs`〜`10.mjs` は基礎原稿・旧進行の互換用生成にも使います。生成済みJSONを同梱しているため、遊ぶ際の生成は不要です。

q001の原稿は `authoring/story-q001.mjs`、q002は `authoring/story-q002.mjs`、q004は `authoring/story-q004.mjs`、残るq003〜q010は `authoring/stories-v11-*.mjs`、追加q201〜q210は `authoring/story-q201.mjs`〜`story-q210.mjs` を `authoring/stories-kagaribi.mjs` で集約します。既存人物は `authoring/characters.mjs`、追加20人は `stories-kagaribi.mjs` の `castCards` が正本です。`npm run build:characters` は旧AIPaint素材を再生成し、新しい画像生成肖像への参照を維持します。画像生成用の英語・日本語プロンプトは `assets/source/characters/imagegen-prompts.json` に保存しています。

第2版の改稿は `npm run build:editions`、原稿と配布の一致検査は `npm run check:editions` です。初版原稿を上書きしません。

全210件の再生成は `npm run build:scenarios` です。既存原稿・魔物・演出・職業を生成し、互換用進行、新しい個別進行、マップ配置、一覧、Schemaを順に適用します。`build-content`、`build-entities`、`build-presentation`、`build-jobs` 単体では版やデータが途中段階になるため、通常は `npm run build:scenarios` 全体を実行してください。画面用の表示例は `node tools/build-fixtures.mjs` で更新します。生成先へ直接加えた変更は、再生成前に原稿へ反映してください。

正常な1.25.0〜1.33.0のセーブを1.34.0へ検証後に移行し、既存進行・植物の成長・装備の塩・設備・購入技能を保持します。1.25〜1.27で地下水道の旧下層へ到達済みなら乾いた階段を開通済みにします。1.28/1.29/1.30/1.31/1.32/1.33からは内容版だけを更新し、新しい設備・帰路・報酬を付与しません。1.25.0には遠征状態を追加します。既知の追加依頼q201〜q210が全て未登録ならその状態も補完します。その他の内容版と破損セーブは移行しません。読込失敗時は現在の進行と保存原文を保持し、自動的に新規開始の保存で上書きしません。正常な同版の記録は会話・戦闘を含め再開できます。

元のPhaser屋敷デモはGit履歴に保存されています。旧セーブ `phaserAdventureGameSave` は変更しませんが、新ゲームへは移行しません。

現行説明は担当節を更新します。過去の記述・検証条件は[検証履歴](doc/development/PROGRESS.md)と[整理前原文](doc/legacy/2026-10-20/README.md)に保存しています。
