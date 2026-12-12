# バフ一覧

更新日: 2026-12-12。作品版1.34.0。全24件。

正本は [data/buffs.json](../../data/buffs.json)。戦闘中だけ存在する一時補正で、状態異常とは別系統です。同じ能力について強化は最も強い倍率1つ、弱体は最も強い倍率1つを採用します。持続の1ターンは、敵味方の混合AGIキューが一巡する全体ターンです。使用者だけの手番ではなく、全体ターン終了時に残り回数を1減らします。移動阻止は次の巡の自動前進を判定した直後、行動キュー開始前に減らします。強制移動・戦闘不能者の退避は対象外です。先制の各行動では減らしません。next_action補正だけは全体ターンで減らさず、付与後の次の本人の行動機会に消費します。physical_hit補正は正の物理被害を受けた1回で消費し、被害0や魔法では消費しません。

## 戦意高揚 (battle_cry)

分類：バフ。
効果：力×1.25。
持続：2ターン。
付与元：戦意高揚 (battle_cry) / 火走りの強壮薬 (medicine_redroot) / 旗手の突貫 (class_skill_warrior_banner) / 牙鳴らし (class_skill_berserker_gnash) / 赤眼の構え (class_skill_berserker_frenzy)。

## 不動の構え (steadfast)

分類：バフ。
効果：防御×1.3。
持続：2ターン。
付与元：不動の構え (steadfast) / 石皮の塗り薬 (medicine_stoneskin) / 脂の鎧 (family_slime_15_tallow) / 塹壕固め (reg_bivouac) / 踏み留まり (class_skill_warrior_brace) / 盾列前進 (class_skill_knight_rampart) / 槍衾の番 (class_skill_lancer_watch) / 山座の呼吸 (class_skill_monk_settle) / 白霜の帷 (class_magic_cryomancer_pale) / 樹皮の鎧 (class_magic_druid_bark)。

## 軽身 (agility)

分類：バフ。
効果：速さ×1.5。
持続：2ターン。
付与元：軽身の構え (agility) / 矢羽根の滴 (medicine_swiftfeather) / 進軍の槍旗 (reg_pennon) / 渡板の一斉前進 (ant_bridge_cross) / 踏込みの小突き (class_skill_duelist_lunge) / 介添えの剣 (class_skill_duelist_second) / 沈身 (class_skill_monk_stance) / 袖煙 (class_skill_assassin_shroud) / 反射鏡の合図 (class_skill_scout_glint) / 気息詠唱 (class_magic_mage_focus) / 火勢借り (class_magic_pyromancer_torch) / 起動の脈 (class_magic_stormcaller_pulse) / 電光歩 (class_magic_stormcaller_flashstep) / 鼻歌の拍子 (class_skill_bard_hum) / 隊列の号令 (class_skill_tactician_shuffle) / 三角標の信号 (class_skill_surveyor_beacon)。

## 護甲刻印 (rune_armor)

分類：バフ。
効果：防御×1.2 / 雷被ダメージ×0.75。
持続：2ターン。
付与元：護甲刻印 (rune_armor) / 薄明の結界 (class_magic_mage_veil) / 雪室の休息 (class_magic_cryomancer_cradle) / 避雷の楔 (class_magic_stormcaller_rod) / 鍔の守印 (class_magic_spellblade_rune) / 城壁の加護 (class_magic_paladin_bastion) / 相互検算 (class_skill_scholar_check) / 八咫の小鏡 (class_magic_exorcist_mirror) / 石板の盾印 (class_magic_runesmith_slate) / 二重護符 (class_magic_runesmith_barrier)。

## 聖護 (holy_guard)

分類：バフ。
効果：防御×1.2 / 闇被ダメージ×0.65。
持続：2ターン。
付与元：聖護の祈り (holy_guard) / 双盾の誓い (class_skill_knight_vow) / 旅人の守札 (class_magic_priest_ward) / 大聖堂の庇護 (class_magic_priest_shelter) / 誓盾 (class_skill_paladin_oath) / 祓串の護符 (class_magic_exorcist_ward) / 日輪結界 (class_magic_exorcist_sun) / 二重護符 (class_magic_runesmith_barrier) / 紅衣の幕 (class_magic_bloodmage_veil)。

## 勇戦歌 (brave_song)

分類：バフ。
効果：力×1.15。
持続：3ターン。
付与元：勇戦歌 (brave_song) / 鬨の拍子 (class_skill_warrior_rally) / 力湧きの薬香 (class_skill_apothecary_vapour)。

## 行進歌 (march_song)

分類：バフ。
効果：速さ×1.3。
持続：3ターン。
付与元：行進歌 (march_song) / 撤収路確保 (class_skill_scout_line) / 雷脈渡し (class_magic_stormcaller_relay) / 暁鐘 (class_magic_priest_bell) / 帰還の大合唱 (class_skill_bard_anthem) / 突撃点呼 (class_skill_tactician_drill) / 草鞋の結び直し (class_skill_pilgrim_sandals)。

## 奮起 (rally)

分類：バフ。
効果：力×1.2 / 速さ×1.3。
持続：2ターン。
付与元：奮起の指示 (rally) / 返しの囃子 (class_skill_bard_encore) / 決戦の軍配 (class_skill_tactician_decision) / 信用の肩代わり (class_skill_merchant_credit) / 紅の鼓動 (class_magic_bloodmage_beat)。

## 攻勢指揮 (command)

分類：バフ。
効果：力×1.2。
持続：2ターン。
付与元：攻勢指揮 (command) / 軍旗掲揚 (reg_standard) / 進めの二吹き (ant_conch_march) / 投げ槍の合図 (class_skill_lancer_salvo) / 突撃点呼 (class_skill_tactician_drill)。

## 地形の備え (terrain)

分類：バフ。
効果：防御×1.25。
持続：2ターン。
付与元：地形を読む (terrain) / 隣盾 (class_skill_knight_escort) / 城門の構え (class_skill_knight_gate) / 予備隊投入 (class_skill_tactician_reserve) / 足場の選定 (class_skill_surveyor_ground) / 商隊の包帯 (class_skill_merchant_wrap) / 鎮守の森 (class_magic_druid_grove)。

## 灯下の庇護 (lamplight)

分類：バフ。
効果：炎被ダメージ×0.7 / 雷被ダメージ×0.7。
持続：3ターン。
付与元：灯下の庇護 (lamplight) / 分光障壁 (class_magic_mage_prism) / 燃えさしの帳 (class_magic_pyromancer_cinder) / 炉壁の護り (class_magic_pyromancer_kiln) / 火花受け (class_skill_spellblade_spark) / 黒霧払い (class_magic_paladin_rite) / 熾火寄せ (class_magic_lantern_keeper_ember) / 防火の外套 (class_skill_lantern_keeper_screen) / 常夜灯の陣 (class_magic_lantern_keeper_dawn) / 旅衣の庇護 (class_magic_pilgrim_cloak)。

## 防潮刻印 (exp_tide)

分類：バフ。
効果：水被ダメージ×0.75 / 雷被ダメージ×0.75。
持続：2ターン。
付与元：防潮刻印 (exp_tide_ward)。

## 連結護符 (exp_magic80)

分類：バフ。
効果：炎被ダメージ×0.8 / 氷被ダメージ×0.8 / 雷被ダメージ×0.8 / 水被ダメージ×0.8 / 光被ダメージ×0.8 / 地被ダメージ×0.8 / 闇被ダメージ×0.8 / 魔力被ダメージ×0.8 / 風被ダメージ×0.8。
持続：2ターン。
付与元：連結護符 (exp_linked_ward)。

## 連結護符 (exp_magic75)

分類：バフ。
効果：炎被ダメージ×0.75 / 氷被ダメージ×0.75 / 雷被ダメージ×0.75 / 水被ダメージ×0.75 / 光被ダメージ×0.75 / 地被ダメージ×0.75 / 闇被ダメージ×0.75 / 魔力被ダメージ×0.75 / 風被ダメージ×0.75。
持続：2ターン。
付与元：連結護符 (exp_linked_ward) / 七色の護身薬 (medicine_prism)。

## 再起の呼吸（次の行動） (exp_breath20)

分類：バフ。
効果：次の行動の物理威力×1.2。
持続：次の本人の行動機会まで（移動・防御・行動不能でも消費）。
付与元：再起の呼吸 (exp_second_breath) / 鯉口を切る (reg_sheathe) / 突撃準備 (reg_charge) / 長巻の下段構え (ant_blade_set) / 装填姿勢 (ant_rifle_load) / 間合い見切り (class_skill_duelist_measure) / 穂先据え (class_skill_lancer_set) / 満月引き (class_skill_ranger_draw)。

## 再起の呼吸（次の行動） (exp_breath30)

分類：バフ。
効果：次の行動の物理威力×1.3。
持続：次の本人の行動機会まで（移動・防御・行動不能でも消費）。
付与元：再起の呼吸 (exp_second_breath) / 剛撃の噛み薬 (medicine_breaker) / 鯉口を切る (reg_sheathe) / 軍配返し (reg_fan) / 突撃準備 (reg_charge) / 遺令の早駆け (ant_last_orders)。

## 受け流し（物理1回） (exp_parry80)

分類：バフ。
効果：次の物理被害1回×0.8。
持続：2ターン以内の物理被害1回。
付与元：受け流しの号令 (exp_parry_command) / 盾列 (reg_guard_line) / 渡板で罠外し (ant_bridge_clear) / 盾受け (class_skill_knight_brace) / 氷鏡の衣 (class_magic_cryomancer_mirror) / 荷袋受け (class_skill_merchant_bag) / 樹皮の鎧 (class_magic_druid_bark)。

## 受け流し（物理1回） (exp_parry70)

分類：バフ。
効果：次の物理被害1回×0.7。
持続：2ターン以内の物理被害1回。
付与元：受け流しの号令 (exp_parry_command) / 双盾の誓い (class_skill_knight_vow) / 礼式の受け (class_skill_duelist_salute)。

## 尾の構え（次の攻撃は強打） (waterway_tail_ready)

分類：バフ。
効果：次の行動の物理威力×1.6。
持続：次の本人の行動機会まで（移動・防御・行動不能でも消費）。
付与元：尾を引く構え（次は強打） (waterway_tail_ready)。

## 低い構え（次は貫通突進） (mine_drill_ready)

分類：バフ。
効果：次の行動の物理威力×1。
持続：次の本人の行動機会まで（移動・防御・行動不能でも消費）。
付与元：低く身構える（次は突進） (mine_drill_ready)。

## 鉱脈の補強 (mine_vein_ward)

分類：バフ。
効果：防御×1.3。
持続：2ターン。
付与元：鉱脈の補強 (mine_vein_ward) / 装甲修理 (family_orc_20_armorer) / 骨杭の守り (family_orc_25_grave)。

## 払いの構え (weapon_cut_guard)

分類：バフ。
効果：次の物理被害1回×0.8。
持続：3ターン以内の物理被害1回。
付与元：払い斬り (weapon_sword_cut)。

## 拍合わせ (weapon_beat)

分類：バフ。
効果：次の行動の物理威力×1.15。
持続：次の本人の行動機会まで（移動・防御・行動不能でも消費）。
付与元：拍合わせ (weapon_instrument_beat)。

## 後詰め (class_rearguard)

分類：バフ。
効果：次の物理被害1回×0.7。
持続：3ターン以内の物理被害1回。
付与元：後詰め (class_rearguard)。
