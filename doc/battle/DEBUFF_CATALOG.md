# デバフ一覧

更新日: 2026-12-11。作品版1.34.0。全15件。

正本は [data/buffs.json](../../data/buffs.json)。戦闘中だけ存在する一時補正で、状態異常とは別系統です。同じ能力について強化は最も強い倍率1つ、弱体は最も強い倍率1つを採用します。持続の1ターンは、敵味方の混合AGIキューが一巡する全体ターンです。使用者だけの手番ではなく、全体ターン終了時に残り回数を1減らします。移動阻止は次の巡の自動前進を判定した直後、行動キュー開始前に減らします。強制移動・戦闘不能者の退避は対象外です。先制の各行動では減らしません。next_action補正だけは全体ターンで減らさず、付与後の次の本人の行動機会に消費します。physical_hit補正は正の物理被害を受けた1回で消費し、被害0や魔法では消費しません。

## 捨て身 (reckless)

分類：デバフ。
効果：防御×0.7。
持続：1ターン。
付与元：捨て身の一撃 (reckless) / 荒駆け (class_skill_berserker_rush) / 血気の呼吸 (class_skill_berserker_rage) / 双牙落とし (class_skill_berserker_twin) / 雪崩大断 (class_skill_berserker_avalanche)。

## 狙いの印 (mark)

分類：デバフ。
効果：防御×0.75。
持続：2ターン。
付与元：狙いの矢 (mark) / 皮のつぶて (family_slime_10_marmalade) / 赤旗の集中指示 (ant_field_signal) / 空の切先 (class_skill_duelist_feint) / 白羽貫き (class_skill_ranger_hunt) / 袈裟抜き (class_skill_rogue_nick) / 夜光信号弾 (class_skill_scout_flare) / 灼印弾 (class_magic_pyromancer_brand) / 腐刻の小瓶 (class_skill_alchemist_etch) / 伏兵崩し (class_skill_tactician_expose) / 白墨の目印 (class_skill_surveyor_chalk) / 重心の刻印 (class_magic_runesmith_brand)。

## 武器落とし (disarm)

分類：デバフ。
効果：力×0.75。
持続：2ターン。
付与元：武器落とし (disarm) / 陣頭の大喝 (class_skill_warrior_bellow) / 刃こぼし (class_skill_warrior_notch) / 懲戒突き (class_skill_knight_rebuke) / 返しの一刺し (class_skill_duelist_flick) / 風車大回し (class_skill_lancer_harvest) / 遠当て (class_skill_monk_wave) / 旗槍の一列 (class_skill_paladin_line) / 不協和の弦 (class_skill_bard_dissonance) / 値切りの口上 (class_skill_merchant_deal) / 杖先のいなし (class_skill_pilgrim_staff)。

## 足払い (trip)

分類：デバフ。
効果：速さ×0.65。
持続：2ターン。
付与元：足払い (trip) / 泥まき (family_orc_15_mud) / 鉤絡め (reg_hook) / 十手絡み (ant_jitte_bind) / 石突止め (class_skill_knight_haft) / 山崩しの咆哮 (class_skill_berserker_howl) / 拍子外し (class_skill_duelist_cadence) / 横槍止め (class_skill_lancer_bar) / 羽根縫い (class_skill_ranger_fletch) / 足絡め糸 (class_skill_rogue_tripwire) / 腱切り (class_skill_assassin_sever) / 脚絆狙い (class_skill_scout_strap) / 突風返し (class_magic_stormcaller_squall) / 測竿捌き (class_skill_surveyor_rod) / 重心の刻印 (class_magic_runesmith_brand) / 白道照らし (class_magic_pilgrim_road)。

## 氷縛 (ice_bind)

分類：デバフ。
効果：力×0.8 / 速さ×0.8。
持続：2ターン。
付与元：氷縛 (ice_bind) / 凍息 (class_magic_cryomancer_still) / 冬至の封輪 (class_magic_cryomancer_winter) / 冷却塩溶液 (class_skill_alchemist_brine)。

## 弱点注記 (weak_notes)

分類：デバフ。
効果：防御×0.7。
持続：2ターン。
付与元：弱点注記 (weak_notes) / 誤差の指摘 (class_skill_scholar_error)。

## 根の拘束 (roots)

分類：デバフ。
効果：力×0.85 / 速さ×0.7。
持続：2ターン。
付与元：根の拘束 (roots) / 深根の楔 (class_magic_druid_taproot) / 赤糸の縛り (class_magic_bloodmage_bind)。

## 構え崩し (exp_stance20)

分類：デバフ。
効果：防御×0.8。
持続：2ターン。
付与元：構え崩し (exp_stance_break) / 裂甲斬り (class_skill_warrior_armor) / 鉤槍払い (class_skill_lancer_hook) / 指虎突き (class_skill_monk_knuckle) / 指示棒の先 (class_skill_tactician_point) / 崩落点指示 (class_skill_surveyor_collapse) / 品定め (class_skill_merchant_ledger) / 鑿の一打 (class_skill_runesmith_chisel)。

## 構え崩し・熟練 (exp_stance25)

分類：デバフ。
効果：防御×0.75。
持続：2ターン。
付与元：構え崩し (exp_stance_break)。

## 氷結針 (exp_ice)

分類：デバフ。
効果：速さ×0.85。
持続：2ターン。
付与元：氷結針 (exp_ice_needles) / 霜縫い (class_magic_cryomancer_needle) / 霜牙斬り (class_magic_spellblade_frost) / 鉛錘打ち (class_skill_surveyor_plumb)。

## 調律拍 (exp_tuning)

分類：デバフ。
効果：力×0.9。
持続：2ターン。
付与元：調律拍 (exp_tuning_beat)。

## 開いた殻 (mine_open_shell)

分類：デバフ。
効果：防御×0.7。
持続：2ターン。
付与元：殻砕きの突進 (mine_shell_charge)。

## 殻を開いた息継ぎ (mine_recover_shell)

分類：デバフ。
効果：防御×0.7。
持続：1ターン。
付与元：殻を開いて息継ぎ (mine_shell_recover)。

## 根留め (exp_rooted)

分類：デバフ。
効果：本人の移動を封じる。隊列交代には参加 / Classic命中率−10ポイント。
持続：1ターン。
付与元：根留め (exp_root_bind) / 足くくり (family_goblin_5_trapper) / 影縫い (family_goblin_15_shadow) / 早縄 (ant_rope_catch)。

## 突進後の隙 (mine_drill_exposed)

分類：デバフ。
効果：防御×0.7。
持続：2ターン。
付与元：低位の貫通突進 (mine_drill_charge)。
