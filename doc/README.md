# adv ドキュメント

[シナリオの記述式・記述手順・判定式](scenarios/SCENARIO_CAUSALITY.md) ／ [第2版の全300依頼の判定](scenarios/SCENARIO_AUDIT.md) ／ [初回の45依頼と追加1件の改稿記録](scenarios/SCENARIO_FINDINGS.md)

[沈没城で息を継ぐ](world/SUNKEN_MACHINERY.md) ／ [浮上装置の作動前後](https://tomtomyoung.github.io/adv/field-machinery.html#float) ／ [区画弁の進み方](https://tomtomyoung.github.io/adv/field-machinery.html#valves)

[機関廟の装置と放電壁の見分け方](world/FIELD_MACHINERY.md) ／ [停止・稼働・修理前後を見比べる](https://tomtomyoung.github.io/adv/field-machinery.html)

[デザイン資料](design/README.md)

[灯帰りの四組織](world/README.md#灯帰りで働く四組織) ／ [赤綱救助隊と無人の救難鐘](world/AKATSUNA_RESCUE.md) ／ [第2版の全300依頼と支払元案](world/QUEST_PAYERS.md)（2026年12月20日更新）

2026年12月23日更新。作品版1.34.0。[地下街と水礼大聖堂](world/UNDERGROUND_CITY.md#水礼大聖堂から地下街へ)の追加で、灯帰りの地下街が独立した出発・帰還拠点になりました。地上側は290地点、地下街は14地点です。地下街へ移った32件のうち、[谷と移動集落の依頼](development/REMAINING_FIELD_ROUTES.md)は自由探索と行き先が異なります。

2026年12月17日、[PR #492](https://github.com/TomTomYoung/adv/pull/492)を[masterのc93525f](https://github.com/TomTomYoung/adv/commit/c93525f3c21ef54cc6b09e53c46fa34a61615579)に統合し、[公開版](https://tomtomyoung.github.io/adv/)に反映しました。

第2版は7拠点・432地点・102マップ・21迷宮定義・300依頼です。初版は16地点・56マップ・13迷宮・210依頼を保持します。[全432地点の背景と進行差分](world/TOWN_BACKGROUNDS.md)から各画像と用途を開けます。サロメ外縁の[「墓を増やす庭」の三軒](world/SALOME_ACCESS_IMPLEMENTATION.md#墓を増やす庭の三軒)は、探索中の会話専用の背景です。[公開時の検証記録](development/PROGRESS.md)に旧セーブと配布画像の照合結果があります。

[現在の状態](CURRENT_STATUS.md)、[現行仕様](SPEC.md)、[採用仕様と次工程](HANDOFF.md)、[浅層工房と封蝋](dungeons/SHALLOW_WORKSHOP.md)から確認してください。実施時点の履歴は[検証記録](development/PROGRESS.md)、整理前の本文は[保存原文](legacy/2026-10-20/README.md)に分けます。

[旧100件の人物・出演監査](scenarios/RELOCATED_CAST_AUDIT.md)を更新しました。旧100依頼の753場面はすべて精読済みです。出演根拠のある512場面に212役を接続しました。残る241場面は特定人物の同席を裏付ける記述がなく、出演欄を空にしています。役数には集団の呼称や既存肖像の再利用を含みます。

[人物画と旧セーブ対応](scenarios/RELOCATED_CHARACTER_ART.md)では、呼称だけを表示する役、専用画のある役、既存の肖像を使う役の違いを確認できます。制作の引き継ぎは[採用仕様と次工程](HANDOFF.md)を参照してください。

## 現在の実装と続く設計

[シナリオの版切替](scenarios/SCENARIO_EDITIONS.md)を実装しました。新規開始の初期設定は最新版（第2版）、旧セーブは初版として再開します。版ごとに自動保存・手動3枠・進行全体を分離し、q001をGAMEBOOKのv1.2bで改稿しました。初版の210依頼に[仲間連作80件](scenarios/editions/e2/COMPANION_QUESTS.md)と[国境宿場の新作10件](scenarios/editions/e2/ODDLAND_FIRST_TEN.md)が加わります。第2版は全300依頼に現場への移動を接続しました。初版で実移動に対応するのはq001〜q004とq201〜q210です。[最後の36依頼の接続](development/REMAINING_FIELD_ROUTES.md)も参照してください。

[オッドランドの越境](world/ODDLAND_ACCESS_DESIGN.md)と[学術都市サロメ](world/SALOME_DESIGN.md)を設計し、国境・三街道・高台街道・各地の施設と現場を第2版へ実装しました。[越境実装](world/ODDLAND_ACCESS_IMPLEMENTATION.md)、[サロメ実装](world/SALOME_ACCESS_IMPLEMENTATION.md)、[旧100件の個別現場・帰路](dungeons/REGIONAL_RELOCATION_WORK.md)を参照してください。旧100件は礼拝堂・沈没城・観測所・書庫・機関廟の各20件です。改訂前に受注した依頼と完了済みの依頼の経路を保ち、新規受注分に現場接続を適用します。

[サロメ新規100企画](scenarios/SALOME_100_QUEST_DESIGN.md)、[オッドランド100企画](scenarios/ODDLAND_100_QUEST_DESIGN.md)、[三地域の条件付き配分](scenarios/REGIONAL_QUEST_ALLOCATION.md)、[移設調査](dungeons/ODDLAND_RELOCATION_AUDIT.md)、[移設前の基準検証](dungeons/REGIONAL_RELOCATION_CHECK.md)、[2職・2人の候補](battle/SALOME_CLASSES_AND_CHARACTERS_DESIGN.md)は設計・検証資料です。旧100件の現場接続は完了し、地域別の新作企画は実装数に含めていません。PR #135で実施した一度限りの旧e2互換切断を繰り返さず、現在の保存改訂2・地理版2と初版を維持します。

[不足素材台帳](world/ASSET_BACKLOG.md)と[町・シーンの切替候補](world/SCENE_SWITCH_PLAN.md)では、施設の通常背景、選択後の変化、地図上の探索景観を分けて扱います。通常背景は432地点に各1枚です。選択や作業の結果で絵が変わる12地点には、別に14枚の差分があります。[屋外21区画](world/OUTDOOR_APPEARANCE.md)と[室内・水中9区画](world/INDOOR_APPEARANCE.md)は探索景観の制作記録です。[国境第一群の素材詳細](world/ODDLAND_ASSETS.md)と[国境全22人の専用画](scenarios/ODDLAND_CHARACTER_ART.md)も参照できます。

[ショップ・スキル屋と旅支度](ui/SHOP_AND_PREPARATIONS.md)では、商品購入・独立施設のスキル屋・旅道具店の補給工房を分離しました。商品一覧と技能一覧はそれぞれ固定領域内をスクロールします。

[給油・中継所・技能教習](dungeons/EXPEDITION_IMPLEMENTATION.md)は4迷宮の21設備に接続済みです。篝火1〜10F・10F主・武器18種を接続済みです。容量180→270、無料給油、次回の中継出発、技能宝石、人物別19技能と11技能のLv2/Lv3購入を利用できます。[帰路・成長の測定](dungeons/KAGARIBI_TEN_FLOORS.md)は近道・依頼逆順・弓装備を含む60条件まで確認し、[地下水道の1〜10F](dungeons/WATERWAY_TEN_FLOORS.md)も経路・設備・主を接続しました。[廃坑1〜10F](dungeons/MINE_TEN_FLOORS.md)も洗浄・帰路・設備・主を接続しました。水道と廃坑の6〜9F低位混成・修理材も接続済みです。[庭園の栽培経路](dungeons/GARDEN_SHALLOW_ROUTES.md)は1〜10F・4/7F設備・固定帰路まで接続しました。庭園10Fの大剪定虫・有限増援・種床設備・根留めも接続しました。

[4迷宮・各20FとLv30までの進行設計](dungeons/FOUR_DUNGEON_PROGRESSION_DESIGN.md)と[敵・武器・購入技能の設計](battle/FOUR_DUNGEON_COMBAT_DESIGN.md)は、篝火・地下水道・廃坑・庭園の80階を対象とする後続計画です。残る40階（4迷宮それぞれの1〜10F地形を除く。各10F主も実装済み）・Lv15以後の新EXP曲線・24深層敵・8主・T3/T4武器18種・13購入技能・深層帰路は未実装です。[篝火単独の初案](dungeons/KAGARIBI_PROGRESSION_DESIGN.md)は設計経緯として保持します。

[篝火の追加10編](scenarios/KAGARIBI_TEN_QUESTS.md)はq201〜q210、表示002〜011です。45場面・30結末の実移動を接続済みで、[専用20NPC全員](scenarios/KAGARIBI_CHARACTER_ART.md)は専用透過画を接続済みです。初版の実移動接続はq001〜q004・q201〜q210、第2版ではこれに旧100件の現場接続・仲間80件・国境新作10件が加わります。

[Grid](battle/GRID_BATTLE.md)と[Frontline](battle/FRONTLINE_BATTLE.md)はClassicと共存します。Frontlineの可変行数・戦闘不能者退避・排除・ノックバックまで実装し、本編の具体的な編成・技能・数値を調整する段階です。[状態異常](battle/STATUS_EFFECTS.md)のLv1〜Lv3、[斥候技能](battle/SCOUT_SKILLS.md)、先制・スタンも実装済みです。

[進入イベントとトラップ](dungeons/TRAPS_AND_HAZARDS.md)、[トレジャーとサービス](dungeons/DUNGEON_PACKAGES.md)は共通部品へ接続済みです。[火の仕様](dungeons/FIRE_SYSTEM.md)と[灯番](battle/LANTERN_KEEPER.md)では、現在の燃料処理と、火台・油の効果合成や油攻撃・生成などの採用仕様を区別しています。

[ランダム生成器](dungeons/DUNGEON_GENERATION.md)は地形・セルの生成と[実ゲーム試遊](../dungeon-generation-preview.html)に対応します。階層別環境、仕掛け生成と成立検査、候補の保管・比較・採用、原稿一式出力は未完了です。

原稿の編集は[統合マップ編集](../config/map.html)と[編集仕様・正本の案内](authoring/README.md)へ進みます。設定JSONは239件で、ゲーム用JSONと文書は正本から生成します。

## 分野別の入口

[dungeons/README.md](dungeons/README.md)：セル・共有エッジ、地形と通行、照明、2D接続、水没、各ダンジョンの仕掛け。[ダンジョンカタログ](dungeons/DUNGEON_CATALOG.md)から13迷宮の専用ページへ進めます。

[world/README.md](world/README.md)：町の施設・場所のID、町と物語の移動。作者向け資料として[トルネア・オッドランド・帝国](world/TORNEA_ODDLAND.md)、[聖王国の五つの大領と出身人物](world/HOLY_KINGDOM_DOMAINS.md)、[アダと夫](world/ADA.md)、[仲間の追加設定](world/COMPANIONS.md)、[地下街と勢力](world/UNDERGROUND_CITY.md)、[くらがりの浸食](world/DARKNESS.md)を収録。採用設定・構想と現行実装を区別し、今回の8人の連作は実装済み。オッドランド侵攻、大水門開放と最終盤の交代は引き続き保留。

[scenarios/README.md](scenarios/README.md)：初版210件・第2版300件、q001〜q010個別ページ、人物、イベント、JSON命令。

[battle/README.md](battle/README.md)：職業、仲間、魔物、戦闘・探索バランス。

[UIと操作の設計](ui/README.md)には、[AI向けの推奨・非推奨とレビュー手順](ui/AI_UI_REVIEW.md)、[UI基本哲学](ui/BASIC_PHILOSOPHY.md)、[参考理論](ui/THEORY_REFERENCES.md)、共通キー、調査、戦闘コマンド、メッセージ、人物演出・SEの資料があります。

[authoring/README.md](authoring/README.md)：設定編集HTML、編集先JSON、Pages URL。

[development/README.md](development/README.md)：今回の検査、未確認事項、文書の生成・整理記録、データ集計。

[legacy/README.md](legacy/README.md)：旧仕様・過去の測定と更新前原文。現行仕様とは分けて保存します。

## 文書の保守

同じ仕様は担当分野の本文を更新し、現状と引き継ぎから参照します。冒頭への日付付き追記だけで古い本文を残す更新は行いません。完了済み作業を次工程へ残さず、過去の検証は実施日と対象版を保ちます。保存原文は書き換えません。

生成文書の配置は `tools/doc-layout.mjs` で管理します。文書のみの再集計は `npm run build:docs`、クエスト本文・配置図も更新する場合は `npm run build:catalog`、検査は `npm run check:docs` です。詳細は[保守と検証](development/README.md)を参照してください。
