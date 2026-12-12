# ビューと表示データの契約

更新日: 2026-10-10。作品版1.25.0、背景内ビュー・固定領域・人物演出・共通キー操作・キー設定を対象とします。町ロケーション、人物スプライト、2D区画、メッセージ内の選択肢、プレイヤーコマンドを含みます。立方体地形の投影は退避実装向けの保守契約です。

## 境界

データ読込 → GameEngine → projectGame → GameView / SceneView の向きで情報を渡します。両ビューはJSON互換の表示用スナップショットだけを受け取り、ボタンやキーに相当する操作意図を外へ返します。

`view-layout.js` が背景内表示と従来表示を切り替えます。`SceneView` は `GameView` の会話・戦闘・道具・隊・掲示板などの描画部品を再利用し、配置と画面内ウィンドウを追加します。`keyboard.js` はウィンドウ中の入力を先に処理し、残りを共通の意図へ変換します。ページ送りも表示専用で、最後のページだけadvanceを送ります。[背景内ビュー仕様](IN_SCENE_VIEW.md)を参照してください。

`focus.js` がボタンのフォーカスと候補一覧を、`system-controls.js` が記録・ヘルプの決定と戻りを扱います。未確定の戦闘対象・開いた詳細はView状態であり、セーブに含めません。ダンジョン探索中の共通方向入力は既存のmove intent、決定はplayer.commandのinteractです。`GameView.explorationInput()`で会話・戦闘・管理画面・候補一覧がない探索状態を判別し、両ビューで共有します。それ以外は有効なボタン間を移動します。[キー操作仕様](KEYBOARD_CONTROLS.md)。

`src/view/` から `src/core/` や `src/application/` をimportしないことを静的検査します。ビューはsave/load、乱数、報酬、命令の実行を持ちません。ビューの取替えでゲームの判定を変えないことが目標です。

`key-bindings.js` は物理キーを決定・取消・方向・探索操作へ変換します。`key-config.js` の下書きはUI内に保持し、main.jsが保存に成功した後に両入力経路へ反映します。設定はViewModelやゲームのセーブには含めません。現在のキーに合わせた操作案内はui.keyHint(exploring)から受け取ります。探索では「調べる・移動」、選択画面では「決定・選択」を表示します。[キー設定](KEY_CONFIG.md)。

通常2Dのcellsは `wall`・`floor`・`opaque`・`blocked` を独立して受け取る。セル固有の `art` は解決済みURLと切出し範囲、`parameters` は環境値のコピーであり、Viewは通行記号から見た目を推測しない。[セルレイヤー](../dungeons/CELL_LAYERS.md)。

## デザイン作業

1. HTTPで `view-preview.html` を開きます。
2. 「画面配置」で背景内表示／従来表示を選び、町・酒場・探索・会話・選択肢・戦闘・新種の二体戦・手帳の表示例を切り替えます。
3. 色、書体、本文サイズ、角丸、隊の左右配置を編集してテーマJSONを書き出します。
4. 本番の「記録 → 画面テーマを読み込む」で反映します。

共通部品は `view.js` と `style.css`、背景内の配置は `scene-view.js` と `scene-style.css`、長文分割は `message-pages.js` を編集します。レイキャストの見え方は `dungeon.js`、許可するテーマ項目は `theme.js` です。画面配置の設定はテーマJSONとは別にブラウザのsettingsへ保存します。この作業でcoreの変更は不要です。

プレビューは `data/view-fixtures.json` の11個の固定スナップショット（全13固有システムの網羅プレビューではありません）を読みます。ゲーム本体や個人のセーブを実行しません。ボタンを押した際は送出する操作を表示します。表示例を最新データから再作成する開発用ツールは `node tools/build-fixtures.mjs` です。生成ツールだけがエンジンを利用し、表示ページからは読み込みません。

町・施設は背景の上へ人物を重ね、本文・選択肢を続けて表示します。標本室と審査所の会話、店、組合、酒場の追加パネルも表示例へ含みます。

## ViewModel

項目：title/subtitle/mode / 内容：作品名、副題、town/dungeon

項目：town / 内容：場所ID・名称・背景URL・人物スプライトURLと配置・パンくず・親子の移動先・施設機能・再開できるシナリオ。

項目：journey / 内容：進行中の移動の依頼名・目的地・atDestination（実到着判定）。上部に専用UIは表示しません。情報取得や物品授受はCoreが実到着時に自動確定します。

項目：gold/level/xp/completed/total/light / 内容：数値表示に必要な現在値

項目：party[] / 内容：id、表示名、職業、人物紹介、portrait画像URL、HP/MPと上限、状態異常、能力値、技能、装備名・取外し可否

項目：party[].skills[].fieldTargets[]（roster[]も同じ） / 内容：戦闘外回復技能の対象id・name・enabled・reason・reasonScopeだけを持ちます。reasonScopeは技能共通の拒否ならability、対象側ならtarget、使用可能ならnullです。全体技能は名前を「仲間全員」とした一件で操作IDは術者、自分用技能は術者名の一件です。Viewは対象名のボタンをパーティー順に並べ、enabledがfalseなら暗転して無効化します。reasonScopeがabilityの理由だけを技能ごとに一度表示し、対象ごとの理由を本文やtitleへ表示しません。fieldTargetsへHP/MP・状態異常の重複表示用のmembers[]・vitals[]を投影しません。名前の決定は既存のfield.skillを送り、日本語の理由文から効果や可否を推測しません。[対象一覧](CHARACTER_PROFILES.md#回復技能の対象一覧2026-10-10)。

項目：roster[] / tavern / 内容：候補全員の表示情報、active・canJoin・canLeave・swapCandidates。酒場の名前・説明・定員・編集可否

項目：quests[]/tracked / 内容：公開依頼情報、受注可能か、段階、調査座標、完了済みなら選んだ結末

項目：dungeon / 内容：位置・方角、探索済みセル、描画用geometryと通行可否を持つcells、可視のイベント、画像URL

項目：dialog / 内容：textなら本文と話者、choiceなら判断対象の本文・話者とoptions（id/text/requirement/enabled）。本文と選択肢を同じメッセージウィンドウへ表示する。任意のcancelIdはEscapeで選べる既存の有効な選択肢ID。cancelAdvanceはプレイヤーコマンドの結果表示だけを閉じる許可。未指定なら必須の台詞・判断を飛ばさない。無処理のpause/leaveでも、継続フレームに後続命令がある場合は取消先にしない。

項目：commands / 内容：探索中のコマンドウィンドウ。title、movement[]、actions[]。各要素はlabel/intent/enabledを持つ。会話・選択・戦闘中は無効。

項目：battle / 内容：手番、行動者、敵とHP/画像/guarded、使用可能な技能と道具、逃走可否、ログ。skillsはtargetと対象別availability、itemsはtargetを持つ。敵・味方の単体対象はView内で選んでからintentを送る

戦闘メニューの階層と未確定行動はView状態です。attack/guardを最上位へ置き、他のskillsはスキル項目、itemsはアイテム項目へまとめます。候補の表示・取消ではdispatchせず、確定時だけ既存のbattle intentを送ります。配置は右コマンド・左メッセージです。最上位と対象選択でボタン列の上端を揃え、攻撃ボタンの位置で先頭の攻撃可能な敵を選べるようにします。投影モデル・保存データにはレイアウト都合の状態を足しません。

項目：services/inventory/shop / 内容：施設・所持品・購入候補の表示用データ

項目：journal/log/notice/ending / 内容：発見記録、直近ログ、通知、到達した終幕

項目：music / 内容：ブラウザ音声アダプターへ渡すBGM URL

項目：feedback / 内容：session・revisionと一時events。effects・sound URL/gain・targets・at

項目：effects/effectAssets / 内容：表示専用の効果定義と画像URL辞書

項目：atmosphere / 内容：探索画面へ掛ける色・不透明度・shade

model.world.truth、未獲得の手掛かり本文、未選択の結末は公開ViewModelへ含めません。viewが内部stateへ到達する参照も渡しません。

## 操作意図

type：location.move / フィールド：id。親・子・定義された接続先へ町内移動します。

到着はCoreのフィールドイベントで自動処理します。journey.arriveの操作は廃止しました。

type：story.resume / フィールド：quest。現在の施設で中断した物語を再開します。

type：advance / フィールド：なし。本文の続きを進める

type：choose / フィールド：id: 選択肢ID

type：accept / track / フィールド：id: 依頼ID。trackの表示名は「メインクエストに設定」。設定済みは「メインクエスト」と表示する。

type：quest.travel / フィールド：id: 受注中の依頼ID。実行時の進行から次イベントの場所を再取得し、配置先ダンジョンの入口へ入る。クライアントからの固定ダンジョンIDは使わない。次が町のイベントなら出発しない。町のどの施設からでも直接出発でき、広場への移動は不要。会話中・戦闘中・探索中は出発しない。

type：travel / フィールド：dungeon: ダンジョンID。旧region: 地域番号も受け付ける

type：move / フィールド：direction: forward/back/left/right

type：player.command / フィールド：id。interact（調べる）、retreat（帰還確認）、portable（携帯松明）、environment（待機・周囲への行動）。通常UIはこのコマンドから対象の説明と選択肢を開く。

type：interact / retreat / フィールド：なし。既存の内部操作。interactは共通の調査入口、retreatは確定済みの帰還処理。通常UIの帰還確認にはplayer.commandを使う。

type：service / フィールド：id: 施設操作ID

type：buy / フィールド：item: アイテムID

type：item / equip / フィールド：item、actor

type：party / フィールド：action: join/leave/swap、actor。swap時はreplaceに交代する現隊員ID

type：party.order / フィールド：group: party/tavern、actor、direction: up/down。同じ一覧内の隣接人物と順序を入れ替える。rosterのcanMoveUp/canMoveDownはCoreの同じ判定から投影する。

type：unequip / フィールド：actor、slot。町で装備を袋へ戻す

type：job.change / フィールド：actor、job: 転職先ID

type：job.action / フィールド：actor、ability: 探索特技ID

type：dungeon.action / フィールド：system、action、target。操作に応じactor、ability、itemなど

type：quest.event / フィールド：quest: クエストID、id: クエスト内イベントID

type：battle / フィールド：action: skill/item/escape、該当するskill/itemとtarget

disabledは表示上の案内に過ぎず、GameEngineも同じ条件を検査します。UIから型やIDを改変しても、不足MPや未所持アイテムによる操作を通しません。

保存メニュー・音声・全体キー入力は `src/main.js` と `src/application/audio.js` のブラウザアダプターです。音ボタンはアダプターから渡すラベルを表示し、GameView.updateSound(label)で状態だけを更新できます。別のネイティブUIやCLIを作る場合はGameEngineとprojectGameを再利用し、このアダプターとGameViewを置き換えます。

## テーマ契約

background/surface/raised/ink/muted/accent/border/dangerは6桁のHEX色。fontはserif/sans-serif/monospace。sidebarはleft/right。本文16〜24、角丸0〜20、コンテンツ幅960〜1800を許可します。テーマは任意コード・任意CSS・外部URLを受け付けません。

色の値を自由に変えられるため、書き出したテーマのコントラストと可読性は制作者が確認してください。本番のデータ・戦闘・保存とは独立して適用されます。

## 一時演出

GameViewはdata-fx属性のscene / screen / party / actor:ID / enemy:instanceを表示上の目印にします。EffectsRendererは再描画前の画像位置を保存し、倒れた敵など新しいDOMにない画像にも最後の効果を付けます。演出はbody上の操作を遮らない一時要素とWeb Animations APIを使用し、終了・中断時に取り除きます。元画像とコアの状態は変更しません。

feedbackのsession/revisionが同じ場合は再生しません。通常の描画前に予約・変形を中止し、音声アダプターにもui.cancelFeedbackで同じ取消しを通知します。ui.effectsModeはfull / reduced / offを返します。OSの動き軽減も表示側で扱います。previewは固定データのfeedbackだけを差し替えて、任意の効果を再生します。

## 依頼の調査数と選択肢

questsとtrackedにevidenceTotalを追加しました。証拠地点数が0の依頼は場面内で進行するため「相談・調査」を表示します。evidenceCountを固定値2で割らないでください。選択肢はvisibleWhenを満たすものだけが投影され、conditionに応じたenabledを持ちます。非表示選択肢の本文や作者用modelは渡しません。

## 現行経路と旧セーブの進行地点

quests/trackedのlocationsとevidenceTotalは、現在使用している経路の従来の配置情報です。個別進行では開始地点だけを投影し、旧二地点を数えません。現在の目的地表示と移動には、後述のdestinationを使います。保存互換用に残る全q.locationsをそのまま画面へ表示しないでください。モデルの本文・真相・未到達場面は引き続き渡しません。

## 掲示板とメインクエスト案内（2026-09-18）

`quests[]` と `tracked` に `destination`、`dungeonIds`、`dungeonNames`、`entryReason` を追加。`destination` は次イベントの場所、表示用name・label・hint・atPlaceを持つ。移動中はjourneyの到着先、中断中は現在場面、未開始はentryを使う。worldPlacesが未接続の依頼は、現在実装されている再開用配置イベントを使う。本文から未定義の配置を推測しない。完了済みはnull。

`entryDungeon` は固定の開始地点ではなく、destinationがあるダンジョンのID。次が町ならnull。`canEnter` と `entryReason` は受注状態、現在地、会話・戦闘などの許可判定結果。ビューは「迷宮の入口へ向かう（ダンジョン名）」と理由を表示し、`quest.travel` と依頼IDを送る。入口からイベント地点までは通常探索する。

掲示板は受注・メインクエスト指定・入口ボタンの構成とし、現地調査の重複入口ボタンと右欄の入口ボタンを除去。右欄はメインクエストの次の場所を案内する。手帳でもメイン指定と入口操作ができ、広場にはメインクエストの入口ボタンを置く。組合の掲示板からは「灯帰り・篝火広場へ戻る」で戻る。「迷宮の入口へ向かう（ダンジョン名）」は掲示板で受注した直後から有効で、町のどの施設からでも直接入口へ移動する。広場へ戻る操作は出発の前提ではない。

カードの行き先はdestinationの実名、絞り込みはdungeonIdsの所属で判定する。地域名を実際のダンジョン名として流用しない。複数ダンジョンを含む依頼は、それぞれの迷宮で絞り込める。メインクエストの内部保存キーはtrackedQuestのままで、保存形式の変更はない。

## 次に進めるイベントの目印（2026-10-10）

`dungeon.objects` の `kind: decision`（`!`）は、受注中の各依頼について `nextQuestPlace` が返す現在の次地点だけを投影する。移動中は到着先、再開待ちは現在場面、未開始は入口を使い、マップ・座標・高さ・配置イベントIDを照合する。次が町なら迷宮に `!` を出さない。未受注、完了済み、発生条件を満たさない地点、まだ順番が来ていない地点は投影しない。途中の場面から同じ場所へ戻る必要が生じた場合は再び表示するため、単に実行回数が1以上という理由では除外しない。

判断はCoreの `objectMarkerVisible` に集約し、ミニマップ・拡大地図・探索画面で同じ投影結果を使う。ミニマップでは従来どおり踏査済みセルだけに記号を表示し、現在地の通常記号はプレイヤー矢印を優先する。凡例は「次のイベント」。

マップオブジェクトとクエスト配置イベントの任意式 `markerWhen` は `!` 専用の表示条件。指定時は通常の `visibleWhen` に優先するが、`once`、`condition`、依頼の受注状態と次地点の制限は引き続き適用する。たとえばq002は帰還移動中も引き揚げ場を案内し、現地会話の可視条件は従来のまま保持する。独立した小事件はこの式で準備・完了フラグを指定する。荷車は縄不足でも未完了なら表示、交代要員と窯場の討伐は準備条件が成立してから表示し、解決後は消す。

この判定はマーカーだけに使い、`objectVisible`、当たり判定、イベント起動、完了後の任意調査を変更しない。`clue` の地図上の未読表示は次節の別判定で扱い、宝箱、扉、階段、火台などは従来の表示条件を使う。

## 未読の手掛かりの目印（2026-10-10）

`dungeon.objects` の `kind: clue`（`?`）に `unread: boolean` を付与する。Coreの `objectHasUnreadInformation` が、現在の条件で読める説明の有無と、本文・提示選択肢の既読履歴を判定する。Applicationは結果だけを投影し、未読本文や既読履歴の内容をViewへ渡さない。

ミニマップと拡大地図の共通描画は `unread: false` の手掛かりを記号とセルの対象名から除く。探索画面の `paintDungeon` も同じ値を使い、中央・壁面の「？」を描画候補から除く。通常表示と背景内表示、立体区画、生成迷宮の試遊はこの描画を共用する。同一セルに複数の対象がある場合も、既読の対象を除外してから描画対象を選び、残る未読の「？」や有効な「！」を隠さない。既存の固定プレビューなど、`unread` がない投影は従来どおり表示する。

本文を読み切り、調査を終了してから既読を確定する。対象選択の取消、本文途中の保存、条件未成立の理由を見ただけでは本文を既読にしない。現在の説明を確認済みなら操作が残っていても印は消す。条件の変化で新しい説明が読める場合は再表示し、既読として記録した説明へ戻った場合は表示しない。`!` の次イベント判定や、便利調べるの有効操作判定から既読を推測しない。

既読でも `dungeon.objects` から配置物のデータ自体は除去しない。`visibleDungeonObjects` は位置と向きによる候補を返し、実際の記号描画前に未読判定を適用する。任意調べる、衝突、地形・壁の描画、壁灯の照明は従来の物体と操作の規則に従う。記号の表示有無で物理的な存在や光源を変更しない。保存と情報解析の詳細は[調査仕様](INSPECTION.md#未読情報とマーカー)、地図の描き分けは[ミニマップ仕様](MINIMAP.md#未読情報の表示)を参照。

## 操作位置と探索画面の目印（2026-10-10）

実ゲームのマップ配置物、室内入口、操作装置のマーカーへ `inInteractionRange: boolean` を投影する。Coreの操作距離判定から算出し、通常は同じmap・x・y・z、壁面は所有セルと向き、必要な正面アクセスだけは明示した範囲を使う。通行可能な扉の操作盤は配置セルで扱い、入れない扉本体や破壊壁とは区別する。

共通の `visibleDungeonObjects` はこの値を使い、通常表示・背景内表示とも、操作位置へ着いてから記号・配置物画像を描く。Viewで無条件に正面一マスを候補へ追加しない。既存の固定プレビューに値がなければ従来の位置・向きの判定を使う。「？」の未読、「！」の次イベント条件は、この位置判定に加えて適用する。

ミニマップと拡大地図は配置セルへの道案内なので、`inInteractionRange` で対象を隠さない。遠方の対象も実配置の座標を維持し、踏査・未読・次イベントの条件に従って表示する。距離が合うだけでイベントを開始したり、投影時に既読状態を変えたりしない。

## 会話人物

`dialog.scene` は省略可能で、`title`・`mode`（stage/cards）・`speakerId`・`cast`を持つ。castの要素は `{id, name, role, portrait, sprite, remote, display}`。displayには位置・拡大率・左右反転・重なり順が入る。この場面で表示する人物だけを Application が投影する。View は元の entities、knowledge、作者向け truth を読まない。`remote` は伝声管・面会窓越しの人物で、同席を意味しない。完了後の結果文では最後の場面の人物像を残さない。

## 探索先と篝火

dungeons[]で地域とは独立した探索先を表示します。travelは任意のdungeon IDを受け取り、旧region指定も維持します。dungeon.systems[]のfire_networkにportable、fixtures、保持種火、保護状態、表示倍率、描画用markersを投影します。actions[].intentはdungeon.actionでsystem/action/target、点火スキルではactor/abilityを返します。enabledと理由はコアの同じplanから取得し、実行時に再検査します。lightLabelは携帯松明と灯油を区別します。

## 水位・腐食・破壊壁

dungeon.systems[]はwaterworks（現在の水位・残り刻・既知の区画・近くの装置・待機操作）、corrosion（装備名・累積腐食）、breakable_walls（近くの壁・破壊済み状態・許可された操作）も投影します。waterworks.controls[].actionsとbreakable_walls.walls[].actionsのintentはdungeon.actionでsystem/action/targetを返し、破壊手段に応じitemまたはactor/abilityを付けます。操作条件は同じコアのplanで判定し、実行時にも検査します。

動的地形はdungeon.geometryとcellsへ反映します。開いた壁はfloor、完全水没はcells[].blocked=trueで、当該マスの通行を禁止します。水域は既知のマスだけ青い表示・マーカーにし、固有システムの有無を灯油と火台の判別に流用しません。Viewは周期、腐食計算、資源消費、地形変更を行いません。

## その他の固有システム

追加部品はdungeon.systems[]へtitle、summary、cards（name/text/actions）、actions、markersを投影します。各actionはlabel/intent/enabled/reasonを持ちます。dungeons[].previewは入場前の区域制限です。戦闘コマンドには探索用summaryを表示せず、battle.items[].enabledで道具の術の使用可否を確認します。停止中の状態異常・戦闘補正は表示名へ「停止中」を付けます。cells[].blockedは一般の通行不能、cells[].waterは水没の描画指定です。波模様の判定にはwaterを使います。

## 職業・技能と表示可否

partyとrosterには、現在職、成長履歴、習得技能、探索特技、装備、転職候補と能力比較を含めます。jobsは職業カタログ、statNamesは能力値の表示名です。転職候補・探索特技・戦闘技能はenabledとreasonを持ちます。src/application/job-projection.js がコアの計画関数から投影し、Viewで成長・料金・使用許可を計算しません。

party/rosterのfieldAbilitiesは、現在の技能付与（書庫の借用・封印を含む）から本人の習得レベルを満たす探索特技だけを投影します。skillsと同様に未習得の技能を渡しません。習得済みでもMP・場所などの制約で使えない技能はenabled:falseとreasonを持たせて残します。jobsの職業カタログは習得予定レベルの説明を保持します。

## ダンジョン素材と現地調査

dungeons[].art、dungeon.wall、各固有システム・カード・マーカーのartは `{url, rect}` です。rectは0〜1の正規化された `{x,y,width,height}` で、同じアトラスの切り出し範囲を表します。ダンジョンの壁面・装置はsrc/application/dungeon-projection.jsで画像IDから表示URLへ解決します。素材がない場合は既存の色・記号による描画を維持します。

dungeon.scenesは操作位置に合う調査情報です。配置セルを基本とし、明示された例外だけ正面から扱います。常設パネルとして描画しません。調査の入口はplayer.commandのinteract（便利）・inspect（任意）で、Coreが距離・会話・戦闘・対象IDを再検査します。会話中はdialog.fieldSceneにtitleとartを渡します。dialog.sceneの人物像とは別項目です。

quests[].fieldLinksは関連する迷宮・調査地点の案内、quests[].fieldNotesはその依頼で獲得済みの観察、fieldNotesは手帳全体の観察一覧です。未獲得の観察本文は投影しません。調査記録を得ても依頼の結末や報酬を自動確定しません。表示と依頼の接続は[DUNGEON_ART_AND_SCENARIOS.md](../dungeons/DUNGEON_ART_AND_SCENARIOS.md)を参照してください。

## 立方体の断面と六面

立体マップではdungeon.voxel=true、z、currentCube、boundariesを追加します。locationはzを含み、cellsは現在の高さだけを投影します。cellsのwaterDepthは0〜3、waterLabelは水深の表示名、floorは足場の有無、edgesは横四面の通行を遮る境界です。geometryは密の立方体と閉じたオブジェクト扉を壁として扱い、完全水没や穴の通行不可はcells.blockedへ分離します。

boundariesは「x,y/side」をキーにした描画用の壁面です。currentCube.neighborsは六方向のkind（密・空・範囲外）とpassage/water/supportを持ちます。Viewは水深ごとの色・波、穴、境界壁、現在高を表示します。上下を自由に見回す描画ではありません。

voxel_spaceのcards/actionsはvisit/toggle/pump/dig/install/traverseのdungeon.action意図を返します。対象のtarget、必要時のitemまたはactor/abilityを付け、Coreで同じplanを再実行します。リンクを渡るとCoreが終点のzへ移動します。測量とイベント表示も現在高を区別します。

## 床材と水面の共通描画

dungeon.floorArtは床材の `{url,rect}` です。config/dungeon-art.jsonのfloor、またはentriesごとのfloorから生成します。Viewは壁と同じ視点・投影距離で床の座標へ素材を反復投影します。未読込・読込失敗時には石畳模様を表示し、穴は素材で埋めません。

従来マップにもwaterDepthとwaterLabelを渡します。水没度0は表示0、1〜3は表示1、4〜6は表示2、7〜10は表示3です。通行判定は水没度6から別途行い、潜水準備を考慮します。geometryへ水没の通行不可を混ぜず、水は水平面として描きます。cells[].blockedは通行判定、opaqueは描画用の遮蔽です。既存の非水障害は従来の遮蔽を維持します。

surfaceNoticeは正面の水深と通行可否、その対処の文章です。周期水域にはCoreの待機actionをコピーし、常設水路には対応するバルブ名を案内します。水・流れ・境界のマーカーへ装置画像を割り当てず、左右や閉じた境界の向こうの装置を正面へ表示しません。[修正記録と比較](../legacy/2026-09-25/DUNGEON_RENDER_REVIEW.md)を参照してください。

## 1.12.0の照明と戦闘中会話

`dungeon.lighting` は `{max:8, current, levels, sources}`、各 `dungeon.cells[y][x].illumination` は0〜8。計算済みの値を壁・床・ミニマップへ使い、表示側で光源やクエストの条件を再計算しない。`atmosphere` の `lighting:true` は演出オフでも維持する。ミニマップの未踏査セルには照度を表示しない。[FIELD_LIGHTING.md](../dungeons/FIELD_LIGHTING.md)を参照。

`battle.event` がある間は戦闘画面の下へ `dialog` の会話・選択を表示し、戦闘操作ボタンは表示しない。会話を送るとゲーム側が戦闘再開または強制終了を判断する。`battle` が消えた後も `dialog` があればフィールドの会話として描画する。

## メッセージとコマンド（2026-09-18）

[確定仕様](MESSAGE_AND_COMMAND_WINDOWS.md)に従い、通常の探索画面から固有システムの操作パネルを除去した。systemのcards/actionsは描画情報・Coreの操作候補として保持するが、Viewが並べて直接実行する入口にはしない。操作位置に合う対象を「調べる」で選び、説明と選択肢をdialogへ投影する。携帯松明と場所を問わない待機等はコマンドウィンドウから開く。

選択肢は同じメッセージウィンドウに置く。背景内ビューでは本文の右、従来ビューでは本文の下に表示する。Coreのwaiting.typeはシナリオのtext/choiceとコマンド由来のcommandを区別し、Applicationはどちらもdialog.type=text/choiceへ変換する。Viewとキーボードは共通のadvance/chooseを送る。選択肢がある間のadvanceは無効。帰還費用はCoreが確定時に計算し、別モーダルを使わない。

シナリオのchoiceには直前に表示した解決済みの本文・話者を保持する。コマンド確認は種類と対象IDだけを保存し、選択候補・条件・費用を現在の状態から再構築する。結果文も同じウィンドウで表示する。確認・取消・結果文を閉じる操作に歩数・燃料・料金を課さない。

## 固定領域と保存される演出

SceneViewは左の本文を実寸でページ分割し、右の選択肢だけを内部スクロールします。ページ位置はViewだけが持ち、advance/chooseを代行しません。画面やフォントが変わると本文位置を保って再分割します。

scene.castの指定はCoreのpresentation.castへ保存し、Applicationが画像URL・人物名・発話者IDへ投影します。Viewが任意の人物の所在を決めたりシナリオ原本を読むことはありません。演出フィールドの詳細は[CHARACTER_STAGING.md](CHARACTER_STAGING.md)。

現行の調査は[INSPECTION.md](INSPECTION.md)に従う。dungeon.objectsの任意edgeは設置セルの向きを表し、歩行画面は現在セルでその面を向いたときに表示する。ミニマップはセル中央の配置物とは別に該当辺へ目印を置く。光源の効果は表示・操作の向き条件で切らない。

## 人物プロフィールの追加投影

party/rosterの各人物にitems（個人の未装備品と個数）、skills/fieldAbilitiesにcategory（skills/magic）を投影します。shopの各品物にsharedCount、recipientsの各人にcount（未装備）とequippedCount（装備中）を加えます。Viewは所持数や魔法区分を独自に推測しません。詳細は[人物画面](CHARACTER_PROFILES.md)、[ショップ](SHOP_AND_PREPARATIONS.md)。

## くぼみの表示形状

通常2Dのくぼみセルには `relief: {depth, bottomless, waterLevel}` を追加します。depthは下向きのm、waterLevelは通常床基準のmで、水がなければnullです。同深度の側面省略、床・側面・水平な水面の投影と遮蔽、目の高さはViewが計算します。passageや泳ぎ・落下の判定を描画側へ持ち込みません。[仕様](../dungeons/FLOOR_DEPRESSIONS.md)。

## ダンジョン内の室内

`town.interior` はダンジョンの詰所等の共通ロケーション表示です。`town.exit` がある場合はlabelとintentを用いて退出ボタンを表示し、取消も同じ操作を通知します。親がある室内では取消で親へ戻ります。入室は戸口セルでプレイヤーコマンドの明示選択が必要です。表示modeはtownを再利用しますが、ApplicationとCoreは室内の転職・酒場編成・迷宮出発を無効にします。室内では `dungeon` はnullで、専用背景と同席者を描画します。

## 戦闘の行動制御状態

2026-10-13: `battle.control` はねむり・狂暴化など、行動を選べない状態のIDと説明を返します。両ビューは通常の行動候補を説明と「行動を進める」へ切り替え、`battle/wait` をCoreへ渡します。スタンがある場合はスタンを優先します。状態が変われば未確定の対象選択を閉じ、解除後は通常の行動へ戻します。抽選・攻撃・費用・回復経過の更新はCoreだけが行います。
