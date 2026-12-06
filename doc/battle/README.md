# 戦闘・隊編成

[現行の戦闘進行と割り込み](BATTLE_SYSTEM.md)。開戦と先制、通常手番と追加攻撃、一撃・一行動・巡末の区別、勝敗、保存と復帰を記載しています。

2026-12-06: [単一属性から独立属性の合算への変更](DAMAGE_COMPONENTS.md)。物理・魔力・元素の配分、属性別耐性、VITを物理成分に限定する計算、魔法剣・アダの水技の移行、水の加護、旧定義と保存の互換を記載しています。

[能力の設計と採用基準](ABILITY_DESIGN_MODEL.md) ／ [戦闘罠一覧（全25種・習得Lv順）](TRAP_CATALOG.html)。各罠の効果、仕掛ける側の狙い、相手が取れる手を記載しています。往復振り子は中盤以降のLv50から使用できます。

2026-10-15（4迷宮への拡張）: [4迷宮の敵配置・武器・購入技能](FOUR_DUNGEON_COMBAT_DESIGN.md)。24深層種、16編成、12主、9武器種の4段階更新、32技能と30職の許可候補をまとめました。[80階とLv30までの成長・収支](../dungeons/FOUR_DUNGEON_PROGRESSION_DESIGN.md)に対応する試遊前の設計です。共通機能と12購入技能の実装範囲は[初回実装](../dungeons/EXPEDITION_IMPLEMENTATION.md)を参照し、36武器・深層敵・主・残り13購入技能は未実装です。

2026-10-15: [篝火と全体成長の設計案](../dungeons/KAGARIBI_PROGRESSION_DESIGN.md)。10FでLv15〜16、以後の緩やかな人物Lv成長、敵の宝石ドロップと人物別の技能購入、依頼別の報酬差を記した初案です。設計当時の記録です。宝石と人物別12技能の購入は[1.26.0で実装](../dungeons/EXPEDITION_IMPLEMENTATION.md)し、篝火1〜10F・浅層遭遇・結末別報酬は[1.27.0で接続](../dungeons/KAGARIBI_TEN_FLOORS.md)しました。新EXP曲線と別経路・編成の実戦調整は後続です。

[クラシック・フロントラインの方式別一覧](BATTLE_RULESETS.html)で、同じ魔法・スキル・道具・魔物・編成の両方式での振る舞いを検索できます。[フロントラインの戦闘仕様](FRONTLINE_BATTLE.md)には味方の固定2列と敵の3列交代、射程、範囲、割り込み、保存の扱いを記載しています。

[凍結中のGrid戦闘と復帰手順](GRID_BATTLE.md)：方式切替、陣形編集、射程・範囲・移動、奥行き表示と保存。

現行確認日: 2026-10-23。作品版1.34.0。初版の確認は2026-09-25、作品版1.20.0です。[文書全体へ戻る](../README.md)。

[PROGRESSION_AND_REWARDS.md](PROGRESSION_AND_REWARDS.md)：個別経験値、勝利リザルト、魔物別宝箱、戦闘外の回復。

[STATUS_EFFECTS.md](STATUS_EFFECTS.md)：毒・呪い・濡れ・まひ・くらやみ・各封印・こんらん等の付与、自然回復、行動制限、持ち越しと保存。

[STATUS_CATALOG.md](STATUS_CATALOG.md)：ねむり・必中・鈍重・狂暴化・暴発・クリティカル関連を含む共通管理23種と、防御・スタンのLv1〜Lv3。

[BUFF_CATALOG.md](BUFF_CATALOG.md)：戦闘中の強化補正と付与元。

[DEBUFF_CATALOG.md](DEBUFF_CATALOG.md)：戦闘中の弱体補正と付与元。

[SALOME_CLASSES_AND_CHARACTERS_DESIGN.md](SALOME_CLASSES_AND_CHARACTERS_DESIGN.md)：サロメの結界師・機工技師、エステル・カイムの設計。現行30職・10人は変更していません。

[JOB_SYSTEM.md](JOB_SYSTEM.md)：30職、技能・成長・装備・探索特技。

[SKILL_ACQUISITION_AND_COMMANDS.md](SKILL_ACQUISITION_AND_COMMANDS.md)：2026-12-03更新。武器の関係行動回数、戦闘回数によるクラスLv、確定習得と閃き専用の区別、クラス・本人ごとの最上位コマンド、複合使用制約と旧セーブの権限保持。

[SCOUT_SKILLS.md](SCOUT_SKILLS.md)：斥候の罠解除・罠発見・奇襲・索敵・哨戒・迷彩・偵察の採用仕様。

[SKILL_LEVELS.md](SKILL_LEVELS.md)：技能Lvと人物Lv・使用回数・武器回数・イベント等を組み合わせる成長条件。

[SKILL_CATALOG.md](SKILL_CATALOG.md)：現行の戦闘スキル・探索スキル。魔法表示に分類される能力は除外。

[MAGIC_CATALOG.md](MAGIC_CATALOG.md)：現行UIで魔法に分類される戦闘・探索能力。

[ITEM_CATALOG.md](ITEM_CATALOG.md)：全アイテムの分類・説明・装備補正・使用情報。

[LANTERN_KEEPER.md](LANTERN_KEEPER.md)：灯番の採用するクラス仕様。油による攻撃、油の回復・生成、敵種別の油取得、MP種火の戦闘・探索での適用。現行実装と未確定の詳細を併記。

[COMPANION_CATALOG.md](COMPANION_CATALOG.md)：仲間10人、初期能力と酒場の編成。

[MONSTER_CATALOG.md](MONSTER_CATALOG.md)：敵89定義、画像と共有先・能力・AIの全規則・出現経路。

[BALANCE_PLAN.md](BALANCE_PLAN.md)：調整対象、測定条件、旧測定と未実施項目。

[REINFORCEMENTS.md](REINFORCEMENTS.md)：3方式共通の有限増援・配置・手番・報酬・保存と、根留めの移動/命中補正。

[QUEST_PARTY_PLAYTEST.md](QUEST_PARTY_PLAYTEST.md)：全クエストの想定レベル帯・複数編成と、実操作によるクリア確認・結果比較。
