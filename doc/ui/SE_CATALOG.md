# SE一覧と再生仕様

音符・波形・音量変化・重ね方の記述例と追加合成音の全プリセットは[音・戦闘演出の記述形式](SOUND_AND_EFFECT_FORMAT.md)を参照してください。

2026-12-12現在、本編の収録SEは119種（OGG 29種、WAV 90種）です。戦闘中に初めて技を閃くと、行動の着弾前に「ピコーン」が一度鳴ります。[閃きの採用音・試作5案・戦闘試聴](../../assets/audio/auditions/skill-spark/index.html)

戦闘罠には[設置](../../assets/audio/se/se_skill_trap_set.wav)、[発動・強制誘発](../../assets/audio/se/se_skill_trap_trigger.wav)、[解除](../../assets/audio/se/se_skill_trap_disarm.wav)の3音があります。ダミー3基を置くときはまとめて1回、外すときは1基ごとに解除音が鳴ります。期限切れや置き換えでは解除音は鳴りません。

受け流しや払いの構えで一撃の物理成分を軽減したとき、刃が滑る短い金属音が鳴ります。連撃では構えを消費した一撃に対応します。[受け流しのWAV](../../assets/audio/se/se_skill_parry_contact.wav) ／ [通常防御のOGG](../../assets/audio/se/se_guard.ogg)

仮死中の骨系魔物が立ち上がるときは木杖と石の三連打を鳴らします。[復活音の試聴と編集原稿](../../asset-library.html#history=bone_revive)

味方は `se_chip_ally`、敵は `se_chip_enemy` で攻撃を予告します。通常の斬撃が命中すると `se_chip_contact` が鳴ります。[味方の開始音](../../assets/audio/se/se_chip_ally.wav) ／ [敵の開始音](../../assets/audio/se/se_chip_enemy.wav) ／ [命中音](../../assets/audio/se/se_chip_contact.wav)

旧版は `se_ally_call` と `se_enemy_warning` の号令に `se_thick_blade` の命中音を組み合わせます。[A03 戦列の号令](../../assets/audio/auditions/windup-20/A03.wav) ／ [E07 魔将の宣告](../../assets/audio/auditions/windup-20/E07.wav) ／ [01 厚刃の一閃](../../assets/audio/auditions/attack-v1/01_atsuba.wav)

## 場面の動作に合わせた効果音

第2版で新規受注した6依頼の11の行動に、7種類の専用音を割り当てています。鳴るのは下記の行動が成立したときに1回です。通常の選択音 `se_select`、迷宮で一歩進むときの `se_step`、迷宮の扉を調べる `se_door` は従来の場面で使います。第1版と旧受注の経路も従来どおりです。[7音を個別に試聴](../../sound-library.html?kind=se&search=se_scene_#catalog)

**q171「足音を持ち帰る」**　ダイの後を何者かの足音がついてきます。「もう一回、歩く足音を観察する」を選び、歩行試験路への旅程を終えると「足音・近くの二歩」（580 ms）が鳴ります（`watch_wait`）。「追跡者が現れる前に迷宮へ道を返す」を選び、機関廟の入口で足音を切り離すと「足音・遠くの二歩」（709 ms）が鳴ります（`watch_return`）。遠い音は同じ靴の二歩を約13 dB小さくし、高音を抑えて反射を長くしました。[近い二歩](../../assets/audio/se/se_scene_step_near.wav) ／ [遠い二歩](../../assets/audio/se/se_scene_step_far.wav)

**q172「名前を返す井戸」**　刺繍工房で「井戸の主と話す」を選び、ルイと井戸に着いたとき、内壁に水滴の音が反響します（`onsite_well`）。この時点では名前を返す交渉は始まったばかりです。[井戸・水滴の反響（978 ms）](../../assets/audio/se/se_scene_well.wav)

**q174「泣かない葬列」**　現場へ向かって止まらない葬列に初めて合流したとき（`entry_visit`）と、道化師の遺書を小屋に置いて列へ戻ったとき（`letter_back`）に、歩調のずれたすり足が聞こえます。[葬列・不揃いなすり足（1,530 ms）](../../assets/audio/se/se_scene_procession.wav)

**q177「嘘をつかない鏡」**　相手の同意を得て鏡店へ戻り、「同意した場所だけが映ることを確かめる」を選ぶと、鏡の設定が確定してガラスが短く共鳴します（`window_finish`、`windowConfigured` が真）。[鏡・ガラスの共鳴（660 ms）](../../assets/audio/se/se_scene_mirror.wav)

**q178「扉の向こうの明日」**　主人公と娘がそろって翌朝へ越える場合（`player_door_cross`）と、娘一人が越え、主人公は普通に朝を待つ場合（`daughter_door_morning`）に、蝶番と掛け金の音がします。発音は扉を越えたことが確定する出発時です。家族全員で普通の朝を待つ経路ではこの扉を通りません。[一方通行の扉・蝶番と掛け金（547 ms）](../../assets/audio/se/se_scene_door.wav)

**q141「音の出ない優勝旗」**　祭の本番会場で「楽団が奏でる許諾曲の第一音を聴く」または「楽団が奏でる今年の新曲の第一音を聴く」を選ぶと、旗と楽譜の受け渡しが成立し、手太鼓・撥弦・短笛の第一音がそろいます（`performed_use_finish`、`performed_new_finish`）。「旗を渡し、旗を鳴らさず楽団の演奏を始める」場合は、旗は静かなまま楽団が演奏します（`performed_silent_finish`）。3経路とも演奏成立（`performed` が真）が発音条件です。[舞台・楽団の第一音（584 ms）](../../assets/audio/se/se_scene_stage.wav)

7音は32 kHz・モノラルの16 bit PCM WAVです。リポジトリ直下で `python3 tools/assets/render-scene-sounds.py` を実行するとすべて再生成できます。[生成スクリプト](../../tools/assets/render-scene-sounds.py)

## 探索中の環境音

第2版の町と探索マップの計44地点で、地域の探索曲に7種の環境音が重なります。同じ環境音の場所を移動するとループは続き、探索中の会話でも鳴ります。戦闘・戦果画面と、探索曲以外の曲を指定した場面では止まります。環境音の音量は「全体音量 × 効果音音量 × 0.5」です。[7音を試聴](../../sound-library.html?kind=ambience#catalog)

**国境回廊「風を切る荷車」（26秒、3地点）**　乾いた交易回廊、交易回廊の退避所、オッドランド側の出入窓口。吹き抜ける風に、車輪が石を打つ音と車軸の軋みが重なります。[国境回廊のOGG](../../assets/audio/ambience_border.ogg)

**市場「露店のざわめき」（29秒、5地点）**　石橋の交易市、地下街・赤壺の市場、サロメの生活市、夜市、朝の市場。高さと間合いが違う五人の話し声に、木箱を置く音が二度混じります。[市場のOGG](../../assets/audio/ambience_market.ogg)

**水路「石沿いの流れ」（23秒、7地点）**　地下水道沿いの運河通り、運河橋のたもと、サロメの水路沿い、灯守の地下水道の第一水路（2F）・排水支路（4F）・給金箱の水路（7F）・避難水路（9F）。速い水の流れに、石際に落ちた水滴の短い反響が重なります。[水路のOGG](../../assets/audio/ambience_canal.ogg)

**湖岸「葦際のさざ波」（31秒、2地点）**　湖の渡し場と湖の島の野営地。岸に間を空けて波が寄せ、引き際には泡の音が残ります。風に擦れる葦の音が奥で続きます。[湖岸のOGG](../../assets/audio/ambience_lakeshore.ogg)

**書庫「棚の間の紙音」（28秒、13地点）**　厚みの違う紙がたわみ、次のページに落ちます。町の10地点は、学術都市・灰時計の書庫受付、灰時計の書庫・踏査回廊、巡礼台地の資料受入室、村の航路記録室、観測記録と歌集の資料室、灯帰りの礼拝堂・保管室、坑道組合・監視記録資料室、書庫の貸出・居住契約窓口、書庫の控え・写本室、戦史原本の共同保管庫です。探索中は灰時計の書庫・地下1層と地下2層、燃え残る図書館で鳴ります。[書庫のOGG](../../assets/audio/ambience_archive.ogg)

**工房「奥の作業台」（27秒、11地点）**　工具の打音が壁越しに届き、合間にやすりの音が入ります。村の船大工の工房、観測器の工房、鍵屋の作業台、木屑の残る工房、セドの作業台、エンの鍛冶場、村の鍛冶場、鎧商の工房、三つ辻の作業場、道標職人の彫台、義肢の槌作業台で鳴ります。[工房のOGG](../../assets/audio/ambience_workshop.ogg)

**墓地「墓標を抜ける風」（32秒、3地点）**　木立を風が吹き抜け、少し遅れて葉がざわめきます。灯帰りの礼拝堂・裏の墓地、家の墓地、サロメ外縁の墓地道で鳴ります。[墓地のOGG](../../assets/audio/ambience_graveyard.ogg)

7音とも44.1 kHzのステレオです。FFmpegを用意し、リポジトリ直下で `node tools/assets/render-regional-ambience.mjs` を実行すると、7本のOgg Vorbisファイルを書き出せます。[生成スクリプト](../../tools/assets/render-regional-ambience.mjs)

## 通常攻撃の実戦録音

旧版の号令とFC風の採用版で、同じセーブからアダの通常攻撃と敵の反撃を1回ずつ録音しました。戦闘BGMを含むステレオ原音です。比較動画では旧版、採用版の順に再生します。[4秒の比較動画](../../assets/audio/auditions/battle-turn-fc/comparison.mp4) ／ [旧版のWAV](../../assets/audio/auditions/battle-turn-fc/previous.wav) ／ [採用版のWAV](../../assets/audio/auditions/battle-turn-fc/adopted.wav)

参考にしたのは初代『ドラゴンクエスト』北米NES版の攻撃前の合図です。ADV用の3音は[生成スクリプト](../../tools/assets/generate-chip-battle.py)から再生成できます。採用版の録音で開始音から命中音までを測ると、味方は約229ms、敵は約238msでした。[本編の変更（PR #332）](https://github.com/TomTomYoung/adv/pull/332) ／ [録音に使った戦闘・音量設定](../../tools/browser-battle-mix.mjs) ／ [音と演出の設定方法](SOUND_AND_EFFECT_FORMAT.md)

試作した味方の開始音10種、敵の開始音10種、命中音10種は各試聴ページから確認できます。[開始音20種](../../assets/audio/auditions/windup-20/index.html) ／ [命中音10種](../../sound-library.html?kind=sample#catalog)

## 技能・魔法の採用音

戦闘技能102件に22種の専用音を割り当てました。[技能・魔法22音と武器5音の試聴](../../sound-library.html?kind=se&search=se_skill_#catalog)で音を選ぶと、対象の技名と音源ファイルが表示されます。検索欄に「炎嵐」「祓いの光」などの技名を入力して探せます。[技能・武器音の生成スクリプト](../../tools/assets/generate-skill-sounds.py)

### 通常攻撃から引き継いだ設計

味方の予告は高く、敵の予告は低く鳴ります。攻撃すると分かった瞬間と、攻撃が当たった瞬間を別々に聞き取れます。味方の通常攻撃では198msの合図が止んだ約32ms後が命中です。この短い隙間に続く粗いノイズが、着弾の瞬間を際立たせます。空振りではその打点が消えるので、音だけでも結果を判別できます。

技能の音も、最初の数十msで動きを聞き分けられるように作りました。強打は低い二段打ち、突きは上昇音を金属音で止め、連射は三つの短音をずらします。氷の符は結晶が二度鳴って割れ、氷縛は三本の氷針が下って低く崩れます。回復は丸い三音が上がり、大回復は四音目を和音で支えます。全体技の打点は対象全員で一回です。複数の相手に効いても同じ破裂音で音量が膨らみません。

炎嵐・爆炎調合は三連の炸裂、雷雲・渡り雷は放電の後に低い雷鳴が残ります。祓いの光には上昇する倍音と硬い打点、根の拘束には木の割れる音と低い振動、血の灯には半音で沈む脈を割り当てました。通常攻撃のうち短剣・槍・拳・杖・斧は専用の命中音を使います。防御、傷薬、解毒薬には従来の音を使います。

[素材リスト](../../asset-library.html)の各項目に個別の点検結果を掲載しています。壁への接触は同じ試聴音量で[現行版](../../asset-library.html#asset=assets%2Faudio%2Fse%2Fse_bump.ogg)と[修正前](../../asset-library.html#asset=assets%2Faudio%2Fauditions%2Fwall-contact%2Fprevious.ogg)を比較できます。

## 間を使った攻撃音と改造履歴

[音の改造履歴](../../asset-library.html#history)で各素材の変更前と変更後を同じ音量で再生できます。刃の返し、薙ぎ払い、鋸・鋏、重量物、雷雲・風術、連続爆炎の6種類を27の技に割り当てています。各項目に現在の使用技を掲載しています。

6音は `python3 tools/assets/generate-skill-sounds.py --only attack-phrases` で再生成できます。さらに改造するときは別の版のファイルに出力し、`asset-library/sound-history.json` の該当素材の `versions` に追記します。各版の音源とSHA-256を残すと、過去版も引き続き再生できます。

## 収録SE一覧

ID：se_skill_dagger / SE：短剣の食い込み / 再生する場面：短剣の通常命中 / [WAV](../../assets/audio/se/se_skill_dagger.wav)

ID：se_skill_spear / SE：槍の押し込み / 再生する場面：槍の通常命中 / [WAV](../../assets/audio/se/se_skill_spear.wav)

ID：se_skill_fist / SE：拳の重い一発 / 再生する場面：拳の通常命中 / [WAV](../../assets/audio/se/se_skill_fist.wav)

ID：se_skill_staff / SE：杖の木の胴鳴り / 再生する場面：杖の通常命中 / [WAV](../../assets/audio/se/se_skill_staff.wav)

ID：se_skill_axe / SE：斧の打ち下ろし / 再生する場面：斧の通常命中 / [WAV](../../assets/audio/se/se_skill_axe.wav)

ID：se_step / SE：石床の足音 / 再生する場面：移動成功 / 合成音色：pluck

ID：se_enemy_fall / SE：撃破時の落下音 / 再生する場面：敵を倒した直後の低い落下音 / 合成音色：bass

ID：se_bump / SE：壁への接触 / 再生する場面：迷宮で壁や通行できない境界にぶつかったとき / 合成音色：bass

ID：se_select / SE：選択 / 再生する場面：本文送り・選択肢 / 合成音色：pluck

ID：se_door / SE：扉の軋み / 再生する場面：扉を調べる / 合成音色：bass

ID：se_chest / SE：宝箱 / 再生する場面：補給箱 / 合成音色：bell

ID：se_item / SE：道具 / 再生する場面：購入・道具使用 / 合成音色：pluck

ID：se_equip / SE：装備 / 再生する場面：装備・取外し / 合成音色：bell

ID：se_join / SE：酒場の交代 / 再生する場面：加入・待機・交代 / 合成音色：pluck

ID：se_accept / SE：依頼受注 / 再生する場面：受注 / 合成音色：bell

ID：se_complete / SE：依頼完了 / 再生する場面：報告・結末 / 合成音色：bell

ID：se_enter / SE：迷宮へ / 再生する場面：入場 / 合成音色：pad

ID：se_stairs / SE：階段 / 再生する場面：階層移動 / 合成音色：pluck

ID：se_return / SE：帰還 / 再生する場面：町へ帰る / 合成音色：bell

ID：se_trap / SE：罠 / 再生する場面：罠作動 / 合成音色：snare

ID：se_slash / SE：斬撃 / 再生する場面：剣・鋸・刃 / 合成音色：pluck

ID：se_heavy / SE：重打 / 再生する場面：強打・体当たり / 合成音色：bass

ID：se_pierce / SE：貫通 / 再生する場面：突き・針 / 合成音色：pulse

ID：se_fire / SE：炎 / 再生する場面：炎系技能 / 合成音色：snare

ID：se_ice / SE：氷 / 再生する場面：氷系技能 / 合成音色：bell

ID：se_lightning / SE：雷 / 再生する場面：雷系技能 / 合成音色：pulse

ID：se_heal / SE：回復 / 再生する場面：治療・休息 / 合成音色：bell

ID：se_poison / SE：毒 / 再生する場面：毒刃・毒の消耗 / 合成音色：bass

ID：se_guard / SE：防御 / 再生する場面：守りを固める / 合成音色：bell

ID：se_victory / SE：勝利 / 再生する場面：戦闘勝利 / 合成音色：pulse

ID：se_defeat / SE：敗北 / 再生する場面：救助・敗北 / 合成音色：pad

ID：se_escape / SE：逃走 / 再生する場面：戦闘から離れる / 合成音色：pluck

ID：se_mana / SE：魔力 / 再生する場面：MP回復・減少 / 合成音色：flute

ID：se_encounter / SE：敵出現 / 再生する場面：戦闘開始 / 合成音色：bass

音は既存の音ボタンと音量設定に従います。SEはBGMと別に音量を調整でき、音量0・音オフでは鳴りません。移動・UI音は小さめに設定し、同時発音は最大8、演出の予約は新しい操作・ロードで破棄します。再描画だけでは同じ音を繰り返しません。

原稿はconfig/presentation.json、再生定義はdata/sounds.jsonです。実装済みです。以下に各OGG・編集用データと実測値を記載します。

## 作成した音源

実装中にAIMusicで全29種を合成し、OGGを再デコードして無音・非有限値・クリッピングがないことを確認しました。ピーク値は再生前の音源そのものです。実際の再生音量には全体音量×SE音量×各SEのgainを掛けます。SE音量の初期値は80%です。

SE：石床の足音 / 音源：[OGG](../../assets/audio/se/se_step.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_step.music.json) / 秒数：0.152 / ピーク dBFS：-2.1 / 個別gain：0.46

SE：撃破時の落下音 / 音源：[OGG](../../assets/audio/se/se_enemy_fall.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_enemy_fall.music.json) / 秒数：0.261 / ピーク dBFS：-5.1 / 個別gain：0.7

SE：壁への接触 / 音源：[OGG](../../assets/audio/se/se_bump.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_bump.music.json) / 秒数：0.192 / ピーク dBFS：-1.3 / 個別gain：0.94

SE：選択 / 音源：[OGG](../../assets/audio/se/se_select.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_select.music.json) / 秒数：0.337 / ピーク dBFS：-5.0 / 個別gain：0.33

SE：扉の軋み / 音源：[OGG](../../assets/audio/se/se_door.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_door.music.json) / 秒数：0.373 / ピーク dBFS：-5.2 / 個別gain：0.74

SE：宝箱 / 音源：[OGG](../../assets/audio/se/se_chest.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_chest.music.json) / 秒数：0.842 / ピーク dBFS：-5.2 / 個別gain：0.7

SE：道具 / 音源：[OGG](../../assets/audio/se/se_item.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_item.music.json) / 秒数：0.403 / ピーク dBFS：-5.1 / 個別gain：0.7

SE：装備 / 音源：[OGG](../../assets/audio/se/se_equip.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_equip.music.json) / 秒数：0.733 / ピーク dBFS：-5.0 / 個別gain：0.7

SE：酒場の交代 / 音源：[OGG](../../assets/audio/se/se_join.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_join.music.json) / 秒数：0.431 / ピーク dBFS：-5.2 / 個別gain：0.7

SE：依頼受注 / 音源：[OGG](../../assets/audio/se/se_accept.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_accept.music.json) / 秒数：0.819 / ピーク dBFS：-5.3 / 個別gain：0.7

SE：依頼完了 / 音源：[OGG](../../assets/audio/se/se_complete.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_complete.music.json) / 秒数：0.993 / ピーク dBFS：-5.3 / 個別gain：0.7

SE：迷宮へ / 音源：[OGG](../../assets/audio/se/se_enter.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_enter.music.json) / 秒数：0.784 / ピーク dBFS：-5.1 / 個別gain：0.7

SE：階段 / 音源：[OGG](../../assets/audio/se/se_stairs.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_stairs.music.json) / 秒数：0.517 / ピーク dBFS：-5.1 / 個別gain：0.7

SE：帰還 / 音源：[OGG](../../assets/audio/se/se_return.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_return.music.json) / 秒数：0.888 / ピーク dBFS：-5.2 / 個別gain：0.7

SE：罠 / 音源：[OGG](../../assets/audio/se/se_trap.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_trap.music.json) / 秒数：0.331 / ピーク dBFS：-5.6 / 個別gain：0.7

SE：斬撃 / 音源：[OGG](../../assets/audio/se/se_slash.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_slash.music.json) / 秒数：0.238 / ピーク dBFS：-2.2 / 個別gain：0.78

SE：重打 / 音源：[OGG](../../assets/audio/se/se_heavy.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_heavy.music.json) / 秒数：0.238 / ピーク dBFS：-2.1 / 個別gain：0.82

SE：貫通 / 音源：[OGG](../../assets/audio/se/se_pierce.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_pierce.music.json) / 秒数：0.280 / ピーク dBFS：-4.2 / 個別gain：0.7

SE：炎 / 音源：[OGG](../../assets/audio/se/se_fire.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_fire.music.json) / 秒数：0.447 / ピーク dBFS：-4.9 / 個別gain：0.7

SE：氷 / 音源：[OGG](../../assets/audio/se/se_ice.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_ice.music.json) / 秒数：0.819 / ピーク dBFS：-5.2 / 個別gain：0.7

SE：雷 / 音源：[OGG](../../assets/audio/se/se_lightning.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_lightning.music.json) / 秒数：0.284 / ピーク dBFS：-4.8 / 個別gain：0.7

SE：回復 / 音源：[OGG](../../assets/audio/se/se_heal.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_heal.music.json) / 秒数：0.958 / ピーク dBFS：-5.3 / 個別gain：0.7

SE：毒 / 音源：[OGG](../../assets/audio/se/se_poison.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_poison.music.json) / 秒数：0.381 / ピーク dBFS：-5.2 / 個別gain：0.7

SE：防御 / 音源：[OGG](../../assets/audio/se/se_guard.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_guard.music.json) / 秒数：0.749 / ピーク dBFS：-5.0 / 個別gain：0.7

SE：勝利 / 音源：[OGG](../../assets/audio/se/se_victory.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_victory.music.json) / 秒数：0.548 / ピーク dBFS：-5.0 / 個別gain：0.7

SE：敗北 / 音源：[OGG](../../assets/audio/se/se_defeat.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_defeat.music.json) / 秒数：0.953 / ピーク dBFS：-5.1 / 個別gain：0.7

SE：逃走 / 音源：[OGG](../../assets/audio/se/se_escape.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_escape.music.json) / 秒数：0.363 / ピーク dBFS：-5.4 / 個別gain：0.7

SE：魔力 / 音源：[OGG](../../assets/audio/se/se_mana.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_mana.music.json) / 秒数：0.482 / ピーク dBFS：-5.1 / 個別gain：0.7

SE：敵出現 / 音源：[OGG](../../assets/audio/se/se_encounter.ogg) / 編集用AIMusic：[music.json](../../assets/source/se/se_encounter.music.json) / 秒数：0.408 / ピーク dBFS：-5.1 / 個別gain：0.7

## 再作成と確認

`node tools/assets/generate-effects.mjs` でSEと連番画像を再作成し、`node tools/build-presentation.mjs` でゲーム用の定義を更新します。原稿の音符は秒単位で、生成器がAIMusicのtickへ変換します。打楽器の音高は各音色の固定値を使います。

SEはAIMusicの出力を発音末尾まで切り詰め、両端5msのフェードとピーク0.55への音量調整を行い、FFmpeg/libvorbisでOGGへ変換します。足音や斬撃は合成打楽器、炎はノイズ系打楽器、雷は短いパルス列で、録音素材ではありません。音色の合成方法と値は原稿・生成器・編集用music.jsonに残しています。

[測定データ](../../assets/source/effects-report.json)と[素材の来歴](../../assets/PROVENANCE.md)を参照してください。ビュー用プレビューの「SEを試聴」でも個別に鳴らせます。試聴はクリック時だけ始まり、進行や保存を読みません。戦闘の発音指示と命中表示のタイミングはChromiumで確認しました（[検証記録](../development/PROGRESS.md)）。スピーカーでの聴感と実際の音声出力遅延は未確認です。

全素材の個別点検は、既存のブラウザー検査と同じPlaywright環境で `node tools/inspect-asset-library.mjs` を実行すると再作成できます。音量は左右の信号で最も強い連続40msの実効値を取り、全帯域と300〜4,500 Hzの両方を測ります。収録音・合成音・複合演出の再生経路と全音量でのピークも確認します。
