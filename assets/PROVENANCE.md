2026-09-14：ダンジョン用の壁面・装置アトラス2枚を組み込みImageGenで各1回生成しました。1254×1254の生成画像を寸法・構図を保持してWebPへ変換しています。英語プロンプトと日本語訳は assets/source/dungeons/imagegen-prompts.json、生成元PNGと採用WebPのハッシュは同ディレクトリの imagegen-manifest.json を参照してください。既存の素材を保持しています。

# ADV art and score resources

The original 1.0 dungeon pixel images and scores were created for TomTomYoung/adv with the user's requested AIPaint and AIMusic repositories. They are newly authored geometry and musical note arrangements, with no copied third-party game artwork, recorded audio, fonts, or samples.

## Actual engine use

- **AIPaint**: `PaintCore` imported without modification from `TomTomYoung/AIPaint/src/core.js`. Every visual is drawn through its `layer.add`, `shape.rect`, `shape.ellipse`, and `shape.line` commands and composited using `PaintCore.composite()`. The generator's small PNG encoder only encodes those returned RGBA bytes; it does not draw. Native editable `.paint.json` files come directly from `PaintCore.exportProject()`. `.paint.commands.json` retains the exact batches used.
- **AIMusic**: original notes are added through `MusicCore.applyBatch()`. Editable `.music.json` comes from `getProject()`. WAV is produced by the repository's `renderPCM(project, {sampleRate: 22050, mode: 'loop'})` and `encodeWAV()`. MIDI uses its `encodeMIDI()`. OGG files are small browser playback derivatives of those WAV files, encoded by FFmpeg/libvorbis.

## Pinned source

| Repository | Commit | Used source | Git blob SHA |
|---|---|---|---|
| TomTomYoung/AIPaint | be94fc261c1ce926a5d63bf0720feb4b6bb2fd0d | src/core.js | fa403774d1da0500d4c5af4927c465f242f65e12 |
| TomTomYoung/AIMusic | 399fe1351368755f116512a459c95ecf555c5cba | src/core.mjs | 39937c3c3d299f1915e3997418d582815239c157 |
| TomTomYoung/AIMusic | 399fe1351368755f116512a459c95ecf555c5cba | src/audio.mjs | eb91880744510179fe649135e1d39b4d4cb55af2 |

Sources were fetched through the GitHub connector. Local snapshots' `git hash-object` values match the source blob SHAs above. No LICENSE file was present in either repository tree when retrieved; no broader third-party license is asserted here. The requested repositories and destination share the TomTomYoung owner. Source snapshots retain their existing comments.

## Reproduce

With Node.js 22 or newer, run `node tools/assets/generate.mjs` from the repository root. Generated originals are written to the ignored `tools/assets/generated/` directory. It imports the unmodified source snapshots under `vendor/`, writes the six PNGs and native AIPaint projects, and renders the two AIMusic scores/WAV/MIDI/report files. All random-looking artwork texture uses a fixed seed.

For optional browser compression, run:

```sh
ffmpeg -y -i tools/assets/generated/exploration.wav -c:a libvorbis -q:a 2 assets/audio/exploration.ogg
ffmpeg -y -i tools/assets/generated/battle.wav -c:a libvorbis -q:a 2 assets/audio/battle.ogg
```

The game uses actual PNGs in `assets/images/` and OGGs in `assets/audio/`. Editable AIMusic originals and AIPaint command batches are in `assets/source/`. `assets/source/paint-projects.zip` contains all six native `.paint.json` files; extract one and load it in AIPaint. `assets/manifest.json` records shipped artifact hashes. PNG monsters preserve transparency.

## Inventory and validation

- `dungeon-corridor.png`: 320 × 180, dark teal stone, amber torchlight, distant barred portal, 8,349 bytes.
- `slime.png`: 96 × 96, 683 bytes.
- `skeleton.png`, `wraith.png`, `construct.png`: 96 × 112, 1,239 / 1,371 / 1,307 bytes.
- `dragon.png`: 128 × 128, 2,316 bytes.
- `exploration`: “Under the Amber Vault”, 8 bars, 84 BPM, 22.857 seconds, four tracks, 80 notes.
- `battle`: “The Gatekeeper Wakes”, 8 bars, 144 BPM, 13.333 seconds, six tracks, 304 notes.

All six PNGs were visually inspected. Both synth renders passed AIMusic's score validation, yielded finite non-silent stereo PCM, required no limiter attenuation, and had loop boundary jumps around 0.0001. All artifact SHA-256 hashes are in `manifest.json`. Browser playback and subjective audio listening were not performed in this asset task. An initial final pluck note exceeded the score boundary by 0.1 beat; the duration was shortened and both final renders passed.

## 1.1.0 character expansion (2026-09-09)

Twenty new monster images and ten companion portraits were generated individually with the built-in image generator. The user explicitly requested newly drawn visuals. The Japanese specifications and full English/Japanese prompts are in `assets/source/entity-art-prompts.json`. These new illustrations are not AIPaint command drawings; the original six pixel images still use the AIPaint pipeline above.

Monster concepts reference the user's [Notion RPG entity model](https://app.notion.com/p/RPG-3d6c3c1966b380489592dbeafc72b9dd) and its monster collection. The two concepts, world adaptations and numeric plans were committed in `doc/MONSTER_CATALOG.md`, `doc/BALANCE_PLAN.md` and `doc/COMPANION_CATALOG.md` before image generation and code implementation. The exact generated pixels are not deterministic; prompts retain the regeneration brief.

Images use transparent backgrounds at 1254×1254. They were visually inspected and decoded to check real alpha. Delivery uses same-size WebP encoding (FFmpeg/libwebp, quality 85, compression level 6); no cropping, repainting, alpha removal or resizing was applied. The output has fine painterly texture rather than a literal 2–3-tone cel palette. Native-resolution generation fringes, if present, are recorded in the prompt manifest.

## 1.1.0 playback volume

The AIMusic arrangements are unchanged. New playback derivatives increase exploration by 16 dB and battle by 13 dB, with browser default volume raised from 25% to 50%; a previously saved volume remains unchanged. Original OGGs and editable music JSON are retained.

```sh
ffmpeg -y -i assets/audio/exploration.ogg -af volume=16dB -c:a libvorbis -q:a 3 assets/audio/exploration-v2.ogg
ffmpeg -y -i assets/audio/battle.ogg -af volume=13dB -c:a libvorbis -q:a 3 assets/audio/battle-v2.ogg
```

| File | Decoded mean | Decoded peak | Duration |
| --- | --- | --- | --- |
| exploration.ogg | -33.4 dBFS | -20.7 dBFS | 22.857 s |
| exploration-v2.ogg | -17.4 dBFS | -4.8 dBFS | 22.857 s |
| battle.ogg | -30.2 dBFS | -18.4 dBFS | 13.333 s |
| battle-v2.ogg | -17.1 dBFS | -4.7 dBFS | 13.333 s |

FFmpeg decoding and volumedetect confirm non-silent stereo audio with no clipped peaks. Mocked audio-adapter tests cover autoplay rejection/retry, stale promises during track changes, disabled/muted states, and one playback per effect revision. Actual browser/speaker listening and browser loop transitions have not been tested. The game starts with sound off and exposes the actual playback state on the sound button.

## 1.2.0 SE and effect animation (2026-09-09)

The same pinned AIMusic engine generated 28 original sound effects from the note recipes in `config/presentation.json`. Each editable project is shipped in `assets/source/se/`. The actual synth output is trimmed to the last note plus its instrument release and 15ms padding, faded over 5ms at each end, normalized to a peak of 0.55, and encoded using FFmpeg/libvorbis quality 4. No recorded samples were used. Decoded OGG duration, peak, RMS and SHA-256 are in `assets/source/effects-report.json`.

The same pinned AIPaint PaintCore drew eight abstract pixel effect sheets, each with eight 128×128 RGBA frames. The sheets are 1024×128. Every pixel comes from AIPaint ellipse/line commands; the small PNG encoder only serializes PaintCore.composite() output. Commands with revisions are retained in `assets/source/effects/`. `node tools/assets/generate-effects.mjs` deterministically recreates both the SE and sheets. No new character illustrations or image-generation calls are involved in this expansion.

All 28 OGG files were decoded with finite, non-silent, unclipped PCM. All 8 PNGs were decoded and checked for transparency and 64 distinct nonempty frames. The first lightning draft reused some frames with equal opacity; the geometry was adjusted across frames and the final eight frames are distinct. Selected sheets were visually inspected. Browser animation, real-device listening, precise audiovisual alignment and reduced-motion integration have not been exercised in a browser.

## 1.4.0: q001–q010 NPC portraits (2026-09-13)

36 original 112×128 transparent pixel portraits were drawn with the pinned AIPaint PaintCore above. Each portrait has three layers: silhouette, face, and workwear. Face shape, hair, age lines, work clothes and props distinguish the authored roles; groups use a representative composition. These are new art-direction choices, not assertions inferred from the old scenario text.

Run `node tools/assets/generate-characters.mjs`. All drawing uses AIPaint shape commands. The PNG encoder only serializes the returned composite. `assets/images/characters/` contains the shipped PNGs and review sheet. `assets/source/characters/` contains all native `.paint.json` projects, exact `.commands.json` batches and a SHA-256 manifest including the renderer source hash. Each native project can be opened directly in AIPaint.

The automated check reopens all 36 native projects with PaintCore.fromProject, replays every command batch, and compares both composites with the decoded shipped PNG pixels. The review sheet uses the same composites, copied as horizontal AIPaint line runs. Existing illustration and audio provenance above remains unchanged.


## 2026-09-14: Illustrated quest NPC portraits

The user requested image-generated replacements for the 36 AIPaint NPC portraits, with the existing files retained. Each new portrait was created in an individual built-in `image_gen` call. Complete English and Japanese prompts are retained in `assets/source/characters/imagegen-prompts.json`.

Runtime images are in `assets/images/characters/generated/<id>.webp`. The artwork carries forward each authored role, hairstyle, clothing palette and principal prop. Finer age, face, gender and representative group designs are new art direction, rather than facts established by the scenario prose. `nearpeople` depicts exactly three residents and `deeppeople` exactly two. Other group portraits are representative compositions and do not establish story headcounts.

The selected illustrations use muted teal backgrounds, warm light, readable faces and detailed work clothing. ImageMagick only resized the generated artwork proportionally to fit 896×1024 and encoded WebP at quality 90. It did not draw, retouch, recolor or remove backgrounds. `assets/source/characters/imagegen-manifest.json` records source PNG hashes, shipped WebP hashes, dimensions and sizes; `assets/manifest.json` also lists the shipped files.

`data/assets.json` retains all `npc_<id>` keys and points them to the new images. `tools/build-stories-v11.mjs` writes those same paths and documentation links on regeneration. The view displays 168px-wide portraits on desktop and 112px on small screens, using normal image interpolation. Story logic, NPC identity, cast visibility and saved progress are unchanged.

All previous character PNGs, the original contact sheet, AIPaint native projects, command streams and their original manifest remain in their original locations. `npm run build:characters` still reconstructs the old AIPaint set and keeps runtime references on the new illustrated set. For a deliberate rollback, change both the data mapping and builder mapping to `assets/images/characters/<id>.png`.

Validation: all 36 shipped WebP files decode successfully (896px wide, 1022–1024px tall; 2,664,504 bytes total). Alias coverage, file existence and SHA-256 checks pass. The original PNGs, editable sources, commands and existing asset manifest entries are byte-for-byte unchanged. Regeneration in an isolated checkout preserves the new references and both image links in the character catalog. `npm run check` passes data validation, static checks and all 357 tests, including the existing AIPaint reproduction tests. Each generated image was visually reviewed. The available browser blocked the local preview URL with `net::ERR_BLOCKED_BY_CLIENT`, so in-browser layout validation remains unverified.

## 1.10.0: Shared town backgrounds and character sprites (2026-09-16)

Seven 1536×1024 backgrounds were generated individually with the built-in OpenAI image_gen tool for the square, provision shop, inn, guild, medical school, specimen room and insurance office. Three 1173×1341 transparent character sprites were generated by editing the existing curator, porter and examiner portraits, preserving their established designs. Original portraits remain unchanged.

Shipped files are assets/images/locations/<id>.webp and assets/images/characters/sprites/<id>.webp. Pillow only encoded the generated pixels as WebP at quality 90 with alpha preserved; it did not resize, paint or remove backgrounds. Original generated PNG files were retained. English and Japanese prompts, source PNG hashes, reference portrait paths, output dimensions and WebP hashes are in [the world-location manifest](source/world-locations/manifest.json). All ten outputs are also registered in assets/manifest.json and data/assets.json.

Each generated asset was visually reviewed. The three source sprites have real alpha ranging from 0 to 255; all outputs decode and match their registered hashes. Browser access to the local preview was rejected with net::ERR_BLOCKED_BY_CLIENT, so composition in the running UI, mobile layouts and audio remain unverified.

## 1.34.0: Five settlement arrival backgrounds (2026-10-27)

Five opaque 1536×1024 backgrounds were generated individually with the built-in OpenAI `image_gen.imagegen` tool. The subjects are the Oddland border inn town, stone-bridge market, pilgrimage plateau, old royal village and Salome academy gate. The village depicts the coastal inlet described by the implemented geography. These are arrival plates for existing settlements, not new facilities or route diagrams.

The PNG originals are retained in `assets/source/world-locations/settlements-2026-10-27/`. The complete English prompts, separate Japanese translations, source hashes, dimensions and shipped hashes are in [the settlement manifest](source/world-locations/settlements-2026-10-27.json). Runtime files are `assets/images/locations/oddland_border.webp`, `oddland_market.webp`, `oddland_plateau.webp`, `oddland_village.webp` and `salome_gate.webp`. FFmpeg/libwebp encoded each at the same size with lossless mode and compression level 6. There was no cropping, resizing, palette reduction or repainting; decoded RGB pixels match each original. The generated treatment uses visible pixel clusters and muted colors but is not a measured 24-color palette.

All five images were visually inspected and registered in `assets/manifest.json` and `data/assets.json`. Edition 2 geography uses a distinct background for each arrival location; the base-edition location assignments and existing source art remain unchanged. Existing regional Chromium journeys now capture all five arrivals in Scene/Classic at 1440px/390px, check image decoding and save/resume, and retain screenshots for visual review. Execution results are recorded in [PROGRESS](../doc/development/PROGRESS.md).

## スケルトンの仮死姿

2026-12-02に共通の仮死用イラストを生成しました。砕けた骨と臙脂色の布を描いた透過画像を、足元を揃えた256×256のWebPに収録しています。[戦闘用の画像](images/monsters/families/skeleton_feigned.webp)

## 魔物の個別画像

43種の戦闘画像をImageGenで個別に生成し、透過WebP（448×448）にしました。[画像ごとの生成指定](source/monsters/bestiary-art.json)に対応する魔物とモチーフを収録しています。

鉄虫・ガラス虫・地雷虫・雪虫・氷虫・骨虫の6種を個別に生成しました。[生成指定](source/monsters/dungeon-insects.json)と対応する透過WebP（448×448）を収録しています。

鞘ヤドカリの戦闘画像は、空の藍塗りの鞘を背負った赤いヤドカリとして個別に生成し、透過WebP（512×512）にしました。

武器そのものの魔物10種と武具を装備する生物10種の画像は、このゲーム用に生成した透過アトラスから各個体の輪郭を切り出したものです。`assets/images/monsters/armory/` に個別の透過WebP（512×512）を収録しています。

## 地域別の探索曲

国境宿場「石橋を渡る荷車」、旧王領「葦の向こうの砦」、学術都市サロメ「学門坂の時計」はADV用に作曲しました。各曲の譜面は `assets/source/audio/explore_*.music.json` でAIMusicに読み込めます。`node tools/assets/render-regional-music.mjs` は同梱のAIMusicで譜面を44.1 kHzステレオにレンダリングし、末尾の余韻を先頭につないでOgg Vorbisに書き出します。

## 灯帰りの汚水槽・待避場・灯番詰所

2026-12-12に3施設の背景を個別に生成しました。[制作記録](source/world-locations/hikarigaeri-2026-12-12.json)に英語の生成指定、日本語訳、原本PNG・配布WebPのパスとSHA-256を収録しています。配布用は1536×1024のまま品質90のWebPに変換しています。

## 灯帰りの町と測量図のリメイク

2026-12-13に篝火広場と8施設を個別に描き起こしました。初版・第2版とも、道具屋では麻縄と給油器、武器・防具屋では銀の胸当てと丸盾、スキル屋では青緑の技能宝石、灯番組合では依頼書の掲示板が目印です。篝火と、人物の背後に出る標本室の化石、審査所の天秤は、縦長画面に合わせて背景の表示位置を調整しています。

[制作記録](source/world-locations/hikarigaeri-2026-12-13.json)に英語の生成指定と日本語訳、原本PNGと配布WebPのSHA-256を記載しました。配布画像は1536×1024の原寸のまま、ImageMagickで品質90のWebPに変換しました。町の正本は [config/locations.json](../config/locations.json) です。別の地域で使う共用画像の割り当ては維持しています。

測量図の18種類は24×24のSVGとして描き直しました。通れない扉は横木、通れる扉は開いた戸と敷居、罠は三角、次のイベントは感嘆符です。点灯した松明は炎、消えた松明は煙で判別できます。記号のURLには本編の配信更新IDを付けています。

[レガシー](legacy/2026-12-13/manifest.json)に旧背景11枚と旧記号18枚の元パス、保存先、SHA-256、後継画像を記録しました。[素材リストの画像の新旧比較](../asset-library.html#inventory&kind=画像&q=レガシー)では旧画像ごとに新版を並べて確認できます。旧背景を再利用する際は対象施設の背景に formerAsset の値を指定できます。旧記号は file のデータを original のパスに戻せます。

## 灯番詰所と地下関所のリメイク

2026-12-13に初版と第2版で共通の残り7か所を描き起こしました。地下関所の受付、留置室前、篝火の迷宮の交差路は、共用の関所画像から個別の3枚に分けました。保険審査所と同じ背景だった通行資格審査所は、屋外に面した窓口に変わりました。灯番組合奥の詰所、宿屋裏の汚水槽、地下水道上層の待避場にも新しい絵を割り当てています。

[制作記録](source/world-locations/watchposts-2026-12-13.json)に英語の生成指定と日本語訳、原本PNGと配布WebPのSHA-256を収録しました。配布画像は1536×1024のまま、ImageMagickで品質90のWebPに変換しました。[レガシー](legacy/2026-12-13/manifest.json)には関所と前日制作分の計4枚を追加し、保存済みの審査所画像にも通行資格審査所へのリンクを加えました。第2版の他の施設に割り当てられた関所画像はそのままです。

## 坂下町と河岸の19景

2026-12-13に第2版の坂下町、荷揚げ河岸、運河通りと周囲の16か所に専用の背景を追加しました。倉庫通りでは穀倉と共同倉庫の看板を描き分け、舞踊家の家と花の静養室では依頼の進み具合にかかわらず使えるよう、鉢を置く場所を空けました。

[制作記録](source/world-locations/canals-2026-12-13.json)に生成時の指定と日本語訳、原本PNGと配布WebPのSHA-256を記載しました。ImageMagickで1536×1024のまま品質90で変換しました。広場、関所、組合、店、酒場の旧背景は[レガシー](legacy/2026-12-13/manifest.json)の保存済み5枚に各地点をひも付け、他の場所で使う共用画像もそのまま残しました。

## 運河通りの依頼現場と弔鐘の告知札

2026年12月16日、第2版「三度目の戸締まり」の3か所、「弔鐘は誰のために」の5か所、「一枚多い食券」の4か所に専用背景を追加しました。告知板と葬列の道は、通常の絵をもとに鐘の絵と赤い封蝋のある札を加えた掲示後の絵も用意しました。告知するかどうかはゲーム内でプレイヤーが選びます。

[制作記録](source/world-locations/canal-interiors-2026-12-16.json)に英語の指定、日本語訳、原本PNG、配布WebP、各ファイルのSHA-256、掲示後の2枚の参照元を収録しました。14枚とも1536×1024で、配布画像はImageMagickのWebP品質90、method 6で変換しました。[レガシー](legacy/2026-12-13/manifest.json)に保存済みの広場、店、酒場の原本から新しい割り当てをたどれます。

## 噴水広場から運河祭まで

第2版の依頼 q104〜q110 の27か所と、瓶、片靴、荷車、大皿、魚の棚、餌場の変化を示す6枚を、各依頼の本文に沿って OpenAI の画像生成で制作しました。差分はそれぞれの通常背景を参照しています。[制作記録](source/world-locations/canal-quarters-2026-12-16.json)に英語の指定、日本語訳、各PNG原本と配布画像のSHA-256、差分の参照元を収録しました。全33枚を1536×1024のままImageMagickでWebPに変換しました。品質は90、methodは6です。

旧背景の店、広場、酒場は他の現場でも使用します。元ファイルと[レガシーの保存版](legacy/2026-12-13/manifest.json)の両方を残し、各現場と差分から旧版をたどれるようにしました。

## 仲間連作の旅先

第2版の仲間8人の連作に登場する18地点を、各地点の説明と依頼本文に沿って OpenAI の画像生成で制作しました。[制作記録](source/world-locations/companion-scenes-2026-12-16.json)に英語の指示と日本語訳、PNG原本と配布画像のパス、SHA-256を収録しました。原寸の1536×1024を保ち、ImageMagickでWebP（品質90、method 6）に変換しました。

これまで14地点で使用した広場と4地点で使用した標本室は、共用ファイルと[レガシーの保存版](legacy/2026-12-13/manifest.json)を保持しています。

## 巡礼台地の17景

第2版の巡礼台地で訪れる12地点と旅支度の5施設を、所在地の説明と各依頼の本文に沿って OpenAI の画像生成で制作しました。[制作記録](source/world-locations/pilgrim-plateau-2026-12-16.json)に英語の指示、日本語訳、PNG原本と配布用WebPの場所、SHA-256を収録しています。PNG原本は1536×1024のまま保管し、同じ寸法のWebPへImageMagickで変換しました（品質90、method 6）。

9地点で使っていた組合、5地点で使っていた酒場、2地点で使っていた店、1地点で使っていた医学校の絵は他の施設で引き続き使用します。[レガシーの保存版](legacy/2026-12-13/manifest.json)と各地点の新しい絵を対応付けました。

## 国境宿場、石橋の交易市と旧王領の村

第2版の国境宿場13地点、石橋の交易市と旧王領の村の各5施設、共同倉庫の別棟の準備後の差分1枚を OpenAI の画像生成で制作しました。別棟の差分は空室の原稿をもとに、左右の寝具と干し縄の毛布を追加しています。いずれも1536×1024のPNG原本を保管し、同じ寸法のWebPにImageMagickで変換しました（品質90、method 6）。

[制作記録](source/world-locations/oddland-stops-2026-12-16.json)に英語と日本語の指示、PNGとWebPのパス、SHA-256、差分の参照先を収録しています。広場、酒場、組合、店、医学校の旧背景は[レガシー](legacy/2026-12-13/manifest.json)と現在も使う共用ファイルの両方を残しました。

## 旧王領の港、地上観測台と交易市の記録室

2026-12-16に OpenAI の画像生成で、第2版の旧王領の村の33地点と石橋の交易市の記録室、船大工の魔力灯の点灯後を制作しました。高台は港の景色を参照し、点灯後の背景には消灯中の絵を使いました。海図の文字欄と展示室の看板は絵記号に描き直しました。

[制作記録](source/world-locations/royal-harbor-2026-12-16.json)に指示の英語と日本語、原寸PNGと配布WebPのパス、SHA-256を収録しました。広場と組合の共用背景は[旧版の台帳](legacy/2026-12-13/manifest.json)から比較できます。

## サロメの学門前、書庫と祭、機関廟

2026-12-17に OpenAI の画像生成で第2版のサロメに41地点の通常背景と4枚の物語差分を制作した。外縁の庭と翌朝の部屋は各地点の新しい原画から同じ構図のまま2枚ずつ描き分けた。道具屋の樽の看板は油滴の絵記号に調整した。

[制作記録](source/world-locations/salome-2026-12-17.json)に英語の制作指示、日本語訳、1536×1024の原寸PNGと同解像度のWebPのパス、SHA-256を収録した。WebPは ImageMagick で品質90、method 6に変換した。[レガシーの対応表](legacy/2026-12-13/manifest.json)で旧版の広場、組合、酒場、施療所、店から個々の新しい配布画像をたどれる。

## 灯帰りの廃坑、峠道、宮廷裏門の港

2026-12-17に OpenAI の画像生成で、伝声口、穀倉、廃坑と礼拝堂など13地点、二つの峠の15地点、宮廷の裏門から桟橋までの6地点を制作した。[制作記録](source/world-locations/mine-and-passes-2026-12-17.json)に制作指示の英語と日本語訳、原寸PNGと配布WebPのパスとSHA-256を記した。1536×1024のまま ImageMagick の品質90、method 6で変換した。[旧版の対応表](legacy/2026-12-13/manifest.json)から従来の6種の共用背景に戻れる。

## 渡し場、雪の帰り道、牧場、領都、帰還の街道

2026-12-17に OpenAI の画像生成で第2版の185地点にそれぞれ異なる背景を制作しました。原画は1536×1024のPNGで保存し、同じ寸法のまま ImageMagick で WebP（品質90、方式6）に変換しました。[原画と配信用画像の台帳](source/world-locations/return-roads-2026-12-17.json)に地点名、英語の制作指示と日本語訳、両ファイルのパスと SHA-256 を記載しています。旧版は[レガシー台帳](legacy/2026-12-13/manifest.json)の広場から参照できます。
