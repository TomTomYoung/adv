# 探索・ダンジョン

[現行の難易度・全階の面積と依頼イベントの移動一覧](FLOOR_PROGRESSION.md)　固定地形は初版56区画、第2版102区画を拡張しました。千変の迷宮は全100階で歩ける床が段階的に増えます。

[篝火3〜10Fの旧配置図](KAGARIBI_EXPANDED.svg) ／ [突発イベント200件と報酬の一覧](FIELD_INCIDENTS.md)　篝火の3Fからは、従来の通路の東と南を探索できます。千変の迷宮を除き、遠征ごとに出来事の場所が変わります。

現行1.34.0：[篝火1〜10Fの接続・設備・主・武器・実測台帳](KAGARIBI_TEN_FLOORS.md)。[地下水道1〜10Fの経路・設備・主・保存移行](WATERWAY_TEN_FLOORS.md)も接続済みです。[廃坑1〜10Fの洗浄・帰路・設備・主](MINE_TEN_FLOORS.md)を追加しました。[庭園1〜10Fの栽培経路・4/7F設備・固定帰路](GARDEN_SHALLOW_ROUTES.md)も追加しました。庭園10Fの大剪定虫・有限増援・種床設備・根留めも接続済みです。[浅層工房・330容量・T2引換と再製作・封蝋手当](SHALLOW_WORKSHOP.md)も接続しました。地下水道6〜9Fの術役・低位混成・修理材に続き、廃坑6〜9Fの低位混成・予告突進・防御支援と9F修理材も接続済みです。以下の日付付き項目は各時点の記録です。

2026-10-15: [給油・中継所・技能教習を実装（1.26.0）](EXPEDITION_IMPLEMENTATION.md)。9か所の修理設備、容量管理、途中出発、技能宝石と人物別教習を追加しました。

2026-10-15（4迷宮への拡張）: [4迷宮・各20FとLv30までの進行設計](FOUR_DUNGEON_PROGRESSION_DESIGN.md)。篝火・水道・廃坑・庭園の80階、4/7/10Fのキャンプ、11F以後の帰路、4迷宮15FでLv25・20F攻略でLv30の収支を具体化しました。[敵配置・武器・技能](../battle/FOUR_DUNGEON_COMBAT_DESIGN.md)と一組の設計です。80階の構成・新しい成長曲線は未実装で、給油・中継・技能購入の共通機能は[1.26.0の初回実装](EXPEDITION_IMPLEMENTATION.md)を参照してください。初案の「篝火20FでLv25」はこの案で更新します。

2026-10-15: [篝火の設備復旧・深層探索・宝石と技能の設計案](KAGARIBI_PROGRESSION_DESIGN.md)を作成しました。油を自由に汲める設備、4F・7F・10Fからの再出発、10FでLv15〜16、11F以後の遠征、Lv15〜25の技能購入、依頼報酬の差を具体化した初案です。数値・配置は初案作成時点の提案です。後続の1.26.0で既存区画への9設備と12購入技能を実装しましたが、この初案の全階層・数値を適用したものではありません。

2026-10-12: [トラップ・ダメージ床・環境危険](TRAPS_AND_HAZARDS.md)の4発生方式、9標準パッケージ、漏水／ガス漏れを実装しました。[配置物のパッケージ](DUNGEON_PACKAGES.md)にトレジャーとサービス、[状態異常](../battle/STATUS_EFFECTS.md)に共通の付与・持続・解除をまとめています。

2026-10-11: [火の仕様](FIRE_SYSTEM.md)の根幹仕様に、油の照明範囲・燃費・敵避け、プレーン油、固定火台の基本バフ、携行火台の希少性、初期松明と篝火の固定火台のくらがり避けを追加しました。通常生成時だけ火台＋最後の油を合成し、移火・給油では火の効果を保持します。[灯番](../battle/LANTERN_KEEPER.md)は油攻撃・油の回復や生成・MP種火を扱う設計です。後半の現行実装とは分けています。1.26.0の共通燃料管理を追加しても、火台＋最後の油による効果合成や灯番の新しい油技能まで実装済みにはなりません。

2026-10-10: 調査と仕掛けは配置セルでの操作を基本とし、必要な正面アクセスだけを例外として明示しています。探索画面の印も操作位置に合わせます。[調査仕様](../ui/INSPECTION.md)、[地図の未読・次イベント表示](../ui/MINIMAP.md)。

2026-10-01: [篝火の迷宮の拡張](KAGARIBI_EXPANSION.md)。3層9区画、近道、詰所補給と4件の小事件。

2026-09-26: [水路拡張と地下関所](WATERWAY_EXPANSION.md)を実装済み。

現行確認日: 2026-10-23。作品版1.34.0。前回の確認は2026-10-10、作品版1.25.0です。[文書全体へ戻る](../README.md)。

[CELL_LAYERS.md](CELL_LAYERS.md)：セル種30種類・共有エッジ4種類、作用タイミング、進入イベントの再発方式と地点ごとの上書き。

[TRAPS_AND_HAZARDS.md](TRAPS_AND_HAZARDS.md)：トラップ・ダメージ床・環境危険の標準パッケージ、毎回／確率発生と発生回数制限、火との相互作用。

[FLOOR_DEPRESSIONS.md](FLOOR_DEPRESSIONS.md)：浅い・深い・底の見えないくぼみと水入り、境界と水面の描画。

[CELL_CATALOG.md](CELL_CATALOG.md)：種類・状態・配置の生成一覧。

[MAP_CELLS_AND_BOUNDARIES.md](MAP_CELLS_AND_BOUNDARIES.md)：四辺の通行・境界、退避3Dと拡張の区別。

[CONNECTED_2D_MAPS.md](CONNECTED_2D_MAPS.md)：56件の2Dマップ、条件付き接続口・水密扉・区画給排水。

[FIELD_LIGHTING.md](FIELD_LIGHTING.md)：距離減衰・遮光・画面とミニマップの照度。

[FIRE_SYSTEM.md](FIRE_SYSTEM.md)：火・火台・油の根幹仕様、油の効果と種類の候補、序盤のくらがり避け、生成・移火・給油・MP種火。後半に現行の燃料消費と保存、q001の別管理、確認済みの未整理の点。

[ODDLAND_RELOCATION_AUDIT.md](ODDLAND_RELOCATION_AUDIT.md)：オッドランドとサロメの配置を見直す既存迷宮の調査。13迷宮の判断、オッドランド60件・サロメ40件の候補、帰還・受付・q100・保存への影響と採用条件。移設は未実行です。

[REGIONAL_RELOCATION_CHECK.md](REGIONAL_RELOCATION_CHECK.md)：既存100件・321結末の移設前検証、全結末の再現手順、2,800条件の世代別保存移行。[測定JSON](REGIONAL_RELOCATION_CHECK.json)。

[REGIONAL_RELOCATION_WORK.md](REGIONAL_RELOCATION_WORK.md)：100件それぞれの現場・同行・受渡し・帰路の残作業と、旧遠征・サロメ施設を保つ実装順序。

[DUNGEON_CATALOG.md](DUNGEON_CATALOG.md)：13ダンジョンの概要と専用ページへの入口。

[details/README.md](details/README.md)：迷宮ごとの専用ページ。区画・経路・設備・通常遭遇・関連クエスト・保存状態・編集元。

[DUNGEON_SYSTEM_DESIGN.md](DUNGEON_SYSTEM_DESIGN.md)：共通部品・正本・責務・拡張方法。

[DUNGEON_GENERATION.md](DUNGEON_GENERATION.md)：ランダム生成の設計と現在の対応範囲。[統合確認画面](../../dungeon-generation-preview.html)で単一マップの地形・セル生成、候補確認、味方・魔物の設定、実ゲームでの試遊・戦闘に対応。階層別の環境、仕掛け生成と成立検査、候補の保管・比較一覧・採用、原稿一式の出力は未完了。

[DUNGEON_RESTRICTIONS.md](DUNGEON_RESTRICTIONS.md)：トラップ・イベントによる帰還印封印と帰還禁止、発生元別の解除・保存。

[KAGARIBI_DUNGEON.md](KAGARIBI_DUNGEON.md)：火・種火、通常魔物とくらがり、q001イベント戦闘。

[WATERWAYS_SALT_MINE.md](WATERWAYS_SALT_MINE.md)：現行の地下水道、装備個体の塩・洗浄・破壊壁。

[DUNGEON_SYSTEMS.md](DUNGEON_SYSTEMS.md)：植物・鏡・書庫・市場・空気・配電・地形変化・逆流・術制限。

[DUNGEON_ART_AND_SCENARIOS.md](DUNGEON_ART_AND_SCENARIOS.md)：壁面・装置の素材と13件の現地調査。

[VOXEL_TERRAIN_AND_WATER.md](VOXEL_TERRAIN_AND_WATER.md)：通常ロードから退避した立体地形・六面・水没の保守仕様。
