// Editorial audit: candidate IDs are local; connected roles cite their game entity.
// Update a fingerprint only after rereading the changed quest and its evidence.
export const RELOCATED_CAST_REVIEW={
 reviewedAt:'2026-11-17',
 quests:{
  q090:{
    "sourceSha256": "df43aab0e8fc21d6e7503ab13a776918e85aba4f40af9cb0976fbfc6cf415056",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(90)、初版3場面・現行10場面・7旅程・14行動・4結末を精読した。マオと観覧者の実同行、制御台に残る保守員を区別し、専用画・人数・容貌を補わない。",
      "観測蓋lidOpen、予備給電backup、全電力fullPower、蓄電枯渇exhausted、給電復帰restoredを分ける。点検や制御台への帰還だけでは開閉・給電切替を確定しない。",
      "延長では観測席でbackup=false・exhausted=trueとなり、一行が制御台へ実際に戻ってfinishを行うまで蓋と停電は残る。地上観測の二経路は地下の給電を変えない。",
      "物語改訂1・全registry・全行動・報酬・旧受注を維持する。三つのcharacter参照・cast・3本文以外の配布JSON全体は旧版と一致し、旧保存の待機本文と選択肢も保持する。強行戦の勝利前に全電力と開放を成立させない。"
    ],
    "relatedClients": {},
    "people": {
      "q090_mao": {
        "label": "マオ",
        "status": "connected",
        "entity": "mao",
        "need": "全10場面で本人の発言・既存同行に沿って表示する。"
      },
      "q090_visitors": {
        "label": "観覧者たち",
        "status": "connected",
        "entity": "visitors",
        "need": "集合後の7場面だけに表示し、蓄電器の点検へ同行させない。"
      },
      "q090_maintenance": {
        "label": "保守員たち",
        "status": "connected",
        "entity": "maintenance",
        "need": "延長後に一行が制御台へ戻ったoverrunだけに表示する。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q090_mao"
        ],
        "evidence": "マオは読み上げる名簿を持っている。",
        "reason": "本人が名簿を手にしている。観覧者や保守員の初期所在だけを根拠に冒頭へ同席表示を追加しない。",
        "visual": "蓋と生活灯の給電札、マオの名簿を区別する。"
      },
      "schedule": {
        "decision": "person-evidence",
        "people": [
          "q090_mao"
        ],
        "evidence": "マオは四十分で名前を読み終えられるという。",
        "reason": "マオだけが蓄電器へ同行し、読み上げ所要時間を述べる。",
        "visual": "一時間と四十分は物語上の手順であり現実時間の待機を追加しない。"
      },
      "reserve": {
        "decision": "person-evidence",
        "people": [
          "q090_mao"
        ],
        "evidence": "マオと蓋の制御台へ戻った。",
        "reason": "点検から本人が制御台へ戻る。観覧者の集合表示は次のopenedから。",
        "visual": "到着では蓋と予備給電が未起動。startで両方が確定する。"
      },
      "opened": {
        "decision": "person-evidence",
        "people": [
          "q090_mao",
          "q090_visitors"
        ],
        "evidence": "名簿を持つマオと観覧者を観測席へ案内する。",
        "reason": "蓋が開いた制御台に集合し、次の旅程で二役が実同行する。",
        "visual": "蓄電器で生活灯が点いていてもまだ観測席へ移っていない。"
      },
      "open": {
        "decision": "person-evidence",
        "people": [
          "q090_mao",
          "q090_visitors"
        ],
        "evidence": "名簿が読み終わり、残る二十分が告げられた。",
        "reason": "二役が観測席へ実到着した後、名簿の読み上げを終えている。",
        "visual": "予定内の帰路と観測延長を区別する。"
      },
      "close": {
        "decision": "person-evidence",
        "people": [
          "q090_mao",
          "q090_visitors"
        ],
        "evidence": "マオと観覧者が制御台へ戻った。",
        "reason": "予定内に二役が制御台へ実同行して戻る。保守員の出演は明記されない。",
        "visual": "蓋の閉鎖と通常給電への復帰はfinishで確定する。"
      },
      "exhausted": {
        "decision": "person-evidence",
        "people": [
          "q090_mao",
          "q090_visitors"
        ],
        "evidence": "蓄電が尽きて生活灯が消えた。",
        "reason": "二役は延長した観測席に留まる。保守員への言及は離れた制御台を指す。",
        "visual": "停電はここで成立する。復電や帰還を先取りしない。"
      },
      "overrun": {
        "decision": "person-evidence",
        "people": [
          "q090_mao",
          "q090_visitors",
          "q090_maintenance"
        ],
        "evidence": "保守員と蓋の閉鎖・給電の復帰をここで確認する。",
        "reason": "戻ってきたマオ・観覧者と制御台にいる保守員を表示する。",
        "visual": "到着では停電が続き、finishで閉鎖と復帰を確定。exhaustedの履歴は残す。"
      },
      "assemble": {
        "decision": "person-evidence",
        "people": [
          "q090_mao",
          "q090_visitors"
        ],
        "evidence": "地上へ向かう列を集めた。",
        "reason": "制御台で見学の列が集合する。マオは直接または点検後の経路から合流する。",
        "visual": "地下の蓋と生活灯を変更せず、地上への実同行を待つ。"
      },
      "surface": {
        "decision": "person-evidence",
        "people": [
          "q090_mao",
          "q090_visitors"
        ],
        "evidence": "皆が地上の観測台へ到着した。",
        "reason": "マオと観覧者の二役が既存旅程で地上へ到着する。",
        "visual": "観測蓋や地下の電源は動かさず、finishで依頼の完了だけを確定する。"
      }
    },
    "next": "対象100件・753場面の出演根拠が揃う。q090の保存・強行戦・実同行・通常攻略・実画面と全体CIを確認し、q171の妻1役は未接続候補として別途扱う。監査完了を全作業完了や全画面目視済みと扱わない。"
  },
  q089:{
    "sourceSha256": "6601c98d4d6d16db4e202827b46b24657be225bd9f448db11ed4a84990202e4e",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(89)、初版2場面・現行5場面・6旅程・10行動を精読した。婚礼の当事者と工房の支払日の相談相手をそれぞれ合意の現場だけへ表示し、依頼人ツキや別の窓口担当者を補わない。",
      "婚礼と給与日の合意は相談先への実到着時に個別に確定する。出発時・移動中には未合意のまま。合意済みの同じ相談は再選択できず、両方を確認した後だけswitchが有効になる。窓口からの帰路も実移動する。",
      "天球儀を南へ戻すsouth、歯車を削るground、暦を切り替えるswitchedを分ける。両合意の前後・片方だけでも二暦併用へ進めるが、暦の窓口への到着ではfinished=falseを保ち、finishで結果を確定する。",
      "旧保存を旧定義で全体検証後、二つの固定所在だけを補う。既存registry、全行動・結末・報酬・旧受注を維持する。人物追加と移行定義とdualの1本文を除いた配布JSONは旧版と一致し、旧保存の待機本文・選択肢も保持する。原稿の旧表現から戦闘を追加しない。"
    ],
    "relatedClients": {},
    "people": {
      "q089_weddingParties": {
        "label": "婚礼の当事者たち",
        "status": "connected",
        "entity": "weddingParties",
        "need": "婚礼の相談と日程合意を行う集会所だけで表示する。"
      },
      "q089_payrollParties": {
        "label": "支払日の相談相手",
        "status": "connected",
        "entity": "payrollParties",
        "need": "工房の支払窓口で合意する相手だけを表示する。人数・個人役職は確定しない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "持ち手の摩耗も南側にある。",
        "reason": "装置の字と摩耗を確認する場面。依頼人ツキが同席する本文はない。",
        "visual": "字を見る向きと台の操作を分ける。"
      },
      "dates": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "婚礼と賃金支払が、その月へ予定されている。",
        "reason": "予定への言及だけで当事者が装置の前に来ているとは判断しない。",
        "visual": "二つの相談の完了状態とswitchの条件を区別する。"
      },
      "wedding_agreed": {
        "decision": "person-evidence",
        "people": [
          "q089_weddingParties"
        ],
        "evidence": "婚礼の当事者と集会所で話し",
        "reason": "集会所で本人たちと代わりの日を決める。合意は実到着時に確定済みであり、帰路では同行しない。",
        "visual": "婚礼の合意を給与日の合意へ代用しない。"
      },
      "wages_agreed": {
        "decision": "person-evidence",
        "people": [
          "q089_payrollParties"
        ],
        "evidence": "工房の支払窓口で、賃金の支払日を移す合意を得た。",
        "reason": "工房で合意を得る相談相手を集団呼称として表示する。人数・固有名・個別の職位は補わない。",
        "visual": "給与日の合意だけで婚礼日や暦全体を変更しない。"
      },
      "dual": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "ここで二つの暦の併記を確認する。",
        "reason": "窓口の実操作前であり、結末で二欄を作るツキをこの待機場面に推測で配置しない。",
        "visual": "到着時とfinishでの併用確定を分ける。"
      }
    },
    "next": "q090「空を返す日」の出演監査。q089の9条件付き経路・保存移行・固定所在・途中帰還と敗北救助・通常編成・実画面の結果はPRに記録する。"
  },
  q088:{
    "sourceSha256": "12a79228746f3899e01fcdefbded1778b98ab17a40b0349d7174f0d025901396",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(88)、初版3場面・現行10場面・8旅程・14行動を精読した。既存expertsの専門点検班を依頼先と実同行後の窓前だけへ表示する。イチ・材料担当者・資料室の係は同席を推測しない。",
      "亀裂は交換式の測定目盛板にあり、耐圧窓は無傷のまま現場に残る。層確認で旧板を隊へ移し、交換材は工房への到着だけでは受け取らずcarry出発時に携行する。窓へ戻るだけでは取り付けず、install_testで窓へ設置して点検を確定する。",
      "観測はobserve_skyの出発時に確定し、旧板は資料室への到着では隊の保持のまま。lesson_finishで保存先へ渡す。交換後の観測中止は観測済みとせず、旧板も隊が保持し続ける。",
      "専門班は工房から窓へ戻るexperts_escortだけ同行する。直接依頼か旧板を外した後かを区別し、inspected到着時はchecked=false。finishで点検結果を確定する。交換材や耐圧窓を班が持ち出すことはない。",
      "物語改訂1、全registry・全14行動・全3結末・報酬・旧受注を維持し、移行処理を追加しない。character参照・2場面cast・3本文以外の配布JSON全体が旧版と一致し、旧保存の待機本文・選択肢もそのまま保持する。原稿の星獣という旧表現から戦闘は追加しない。"
    ],
    "relatedClients": {},
    "people": {
      "q088_experts": {
        "label": "専門の点検班",
        "status": "connected",
        "entity": "experts",
        "need": "工房で依頼するexpertsと、既存旅程で同行して到着するinspectedだけへ呼称表示する。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "星が見える時間は今夜だけ。",
        "reason": "窓の亀裂と観測期限の情報であり、イチが同席する記述はない。点検班は工房にいる。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      },
      "panel": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "無傷の耐圧窓が残った。",
        "reason": "割れた測定目盛板と耐圧窓の違いを隊が確認する。専門班への依頼はまだ行っていない。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      },
      "observe": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "まだ観測の時間が残っている。",
        "reason": "自分たちで点検を終えて観測位置へ移る経路。点検班は同行していない。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      },
      "spare": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "交換用の測定板を確認した。",
        "reason": "交換材を確認する場面であり、工房のgroupの所在だけを理由に点検班を同席させない。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      },
      "install": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "ここで取付け、密閉と目盛を点検する。",
        "reason": "隊が交換材を携行して窓へ戻る。材料はまだ隊が保持し、専門班は工房に残る。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      },
      "checked": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "密閉と目盛の点検が済んだ。",
        "reason": "隊が交換して点検済みになった場面。専門班を呼ぶ経路とは別である。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      },
      "lesson": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "板はまだ隊が保持しており",
        "reason": "観測後の旧板の預入準備。結末でイチが教材に残すとの言及だけで現地へ配置しない。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      },
      "experts": {
        "decision": "person-evidence",
        "people": [
          "q088_experts"
        ],
        "evidence": "専門の班と窓へ戻る。",
        "reason": "工房へ点検を依頼し、既存expertsの専門班が同行を開始する現場。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      },
      "inspected": {
        "decision": "person-evidence",
        "people": [
          "q088_experts"
        ],
        "evidence": "専門の点検班と窓へ戻った。",
        "reason": "工房からexperts_escortで専門班が実際に同行して到着する。到着だけでは点検完了にしない。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      },
      "cancelled": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "今夜の観測は見送る。",
        "reason": "自分たちの点検後に観測を見送る経路。専門班は同行しておらず、ここにも追加しない。",
        "visual": "耐圧窓・割れた旧板・交換材と専門班の所在を区別し、受渡し・点検・観測・教材保存の確定時点を混同しない。"
      }
    },
    "next": "点検班の限定出演、交換材の出発時携行と窓への設置、観測と旧板保存、新旧保存・全5選択経路と全旅程の帰還・敗北を検証する。次工程はq089「逆さまの天球儀」。"
  },
  q087:{
    "sourceSha256": "612898d4f412fbfc6447fb54fef2edf6981039a8d799bd2cf820bad157bd511d",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(87)、初版3場面・現行5場面・4旅程・9行動を精読した。ハクは冒頭で発言し、既存hakuの初期所在と実同行に従って全5場面に表示する。筒の番人・観客・家族・専用画は追加しない。",
      "完了札は願いの実現ではなく受付完了を示す。ticketIssued、wordingFixed、written、firstStepを別々に保持し、札の訂正や手帳への記入を片付けの実行と混同しない。",
      "上映席へ向かう3経路ではwrittenを出発時に確定し、ハクが実同行する。手帳は既存のまま隊が保持し、机の物はdeskに残る。本人の希望を記録しただけでは棚への片付けは行わない。",
      "家の机への到着ではclutterAt=desk・firstStep=falseを保ち、desk_finishで最初の一つをshelfへ移す。家の本文1箇所だけを操作前へ明確化する。筒の破壊は誤認を止める別の結末であり、架空の戦闘を加えない。",
      "物語改訂1、全registry・全9行動・報酬・旧受注を維持し、移行処理は追加しない。character参照・5場面のcast・机の1本文以外の配布JSONが旧版と一致し、旧保存の待機本文と選択肢を含む保存全体を維持する。"
    ],
    "relatedClients": {},
    "people": {
      "q087_haku": {
        "label": "見習いのハク",
        "status": "connected",
        "entity": "haku",
        "need": "冒頭と同じ現場の試験・読み直し、既存の実同行後の上映席・家の机だけへ呼称表示する。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q087_haku"
        ],
        "evidence": "もう終わった気がすると言う。",
        "reason": "ハク本人が願いを話し、既存の初期所在entryにいる。机が散らかったままであることは願いの実現と別に扱う。",
        "visual": "ハクの呼称を既存の所在に沿って表示し、受付・記録・実行と処理の確定時点を区別する。"
      },
      "ticket": {
        "decision": "person-evidence",
        "people": [
          "q087_haku"
        ],
        "evidence": "歩く前に完了札が出た。",
        "reason": "冒頭のハクが同じ現場に残る。entry_testは移動を含まず、hakuAt=entryを保持する。札や筒を別の人物にしない。",
        "visual": "ハクの呼称を既存の所在に沿って表示し、受付・記録・実行と処理の確定時点を区別する。"
      },
      "firststep": {
        "decision": "person-evidence",
        "people": [
          "q087_haku"
        ],
        "evidence": "ハクは札を読み直した。",
        "reason": "札の意味を読み直すハク本人が明示される。訂正したことだけで本人が片付けを実行したことにしない。",
        "visual": "ハクの呼称を既存の所在に沿って表示し、受付・記録・実行と処理の確定時点を区別する。"
      },
      "written": {
        "decision": "person-evidence",
        "people": [
          "q087_haku"
        ],
        "evidence": "ハクと上映席へ来た。",
        "reason": "3通りの記録経路のいずれもハクが上映席へ実同行する。writtenは記録の旗であり、本人の片付け実行を表さない。",
        "visual": "ハクの呼称を既存の所在に沿って表示し、受付・記録・実行と処理の確定時点を区別する。"
      },
      "desk": {
        "decision": "person-evidence",
        "people": [
          "q087_haku"
        ],
        "evidence": "最初の一つはまだ机にあり",
        "reason": "ハクが隊と家へ実同行して到着する。片付ける対象はまだdeskにあり、finishで棚へ移す。家族や筒の番人は追加しない。",
        "visual": "ハクの呼称を既存の所在に沿って表示し、受付・記録・実行と処理の確定時点を区別する。"
      }
    },
    "next": "受付と実行、手帳の記録と片付け、ハクの実同行、全5経路・新旧保存・中断再開を検証する。次工程はq088「観測窓の亀裂」。"
  },
  q086:{
    "sourceSha256": "4fef0729e556c1c9df3fefbf35d97da6ccdd56c0890a7e19510aad2024b461e1",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(86)、初版3場面・現行7場面・5旅程・11行動を精読。自動観測器を人物と取り違えず、全場面のcastを空のまま監査登録する。依頼人シオ、通信係、修理人、保存係は追加しない。",
      "通知はentry_reply出発時に隊が携行し、通信箱への到着時にreceiverへ投入する。投入だけではreceiverFixedは成立せず、mail_repairで受領歯車を修理する。修理後の報告確認でtruthを知る。",
      "旧報告は対応表または日別注記の経路で資料室へ出発するときに携行し、到着後のfinishでarchiveへ渡す。対応表と日別注記、修理の有無と報告の保存を分ける。破棄はdiscardedで記録し、架空の護衛戦を追加しない。",
      "物語改訂1・全registry・全行動・報酬・旧受注を維持し、移行処理は追加しない。資料室の2本文以外の配布JSON全体が旧版と一致し、旧保存の待機本文と選択肢も維持する。"
    ],
    "relatedClients": {},
    "people": {},
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "今夜しかない星の並びが描かれている。",
        "reason": "日付と星の並びを示す報告を読む場面。書いた機械や依頼人の言及は人物の同席ではない。",
        "visual": "人物呼称・人物画を追加せず、通知・報告・機構と処理の確定時点を区別する。"
      },
      "mail": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "受領用の歯車が欠け",
        "reason": "通信箱・受領歯車・通知が対象。receiverはitemであり、人の受付係にしない。",
        "visual": "人物呼称・人物画を追加せず、通知・報告・機構と処理の確定時点を区別する。"
      },
      "mapping": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "長命な人ではなく",
        "reason": "観測者が自動観測器であると明示される。人の観測者、修理人、シオを推測で置かない。",
        "visual": "人物呼称・人物画を追加せず、通知・報告・機構と処理の確定時点を区別する。"
      },
      "repaired": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "受領歯車を直し",
        "reason": "mail_repairで修理を実行済み。修理担当者の存在は記述されていない。",
        "visual": "人物呼称・人物画を追加せず、通知・報告・機構と処理の確定時点を区別する。"
      },
      "mapped": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "報告はまだ隊が保持しており",
        "reason": "資料室へ持参した報告と対応表が対象。保存係の同席根拠はない。保存はfinishで確定する。",
        "visual": "人物呼称・人物画を追加せず、通知・報告・機構と処理の確定時点を区別する。"
      },
      "annotate": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "日ごとの注記を付ける。",
        "reason": "日別注記を行う隊の作業場面。将来の当番への言及で人物を追加しない。",
        "visual": "人物呼称・人物画を追加せず、通知・報告・機構と処理の確定時点を区別する。"
      },
      "annotated": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "ここで保存を確認する。",
        "reason": "注記した旧報告の預入前。資料室の受付役を補わない。対応表との違いを保持する。",
        "visual": "人物呼称・人物画を追加せず、通知・報告・機構と処理の確定時点を区別する。"
      }
    },
    "next": "通知投入と修理、対応表と日別注記、報告の携行とfinish保存、全5経路・全旅程の新旧保存と中断再開を検証する。次はq087「願いを消す流星」。"
  },
  q085:{
    "sourceSha256": "87895ecbcc740c376dd09b2ac9a344a6b0e94f7c253d1be43da5a1e1bf40a9b4",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(85)、初版4場面・現行7場面・7旅程・11行動を精読した。反復可能なため無限の選択列を全列挙とは呼ばない。",
      "既存guideとnextGuideだけを実同行先の5場面に表示する。冒頭の荷袋の所有者をどちらかへ同定せず、markerの選択肢による将来の役割だけで二人を表示しない。ルウを追加しない。",
      "標は荷袋bagから隊へ取り出し、入口へ置くwalkの出発時だけexitへ移る。回収場所への到着だけで拾わず、leader出発時にexit→party→guide、実到着時にnextGuideへ渡す。先導者試験から入口へ戻る際はnextGuide→partyを出発時に行う。",
      "帰還標が入口にある状態とfixed=trueの最終登録を分ける。fixedはfinishだけで確定する。磁化では帰還機能を失う別結末を保持し、架空の戦闘を加えない。",
      "物語改訂1、既存registry・全行動・報酬・旧受注を維持する。人物のcharacterとcast、設置前と登録前の2本文以外の配布JSONが旧版と一致する。旧保存にある待機本文と選択肢も保持する。"
    ],
    "relatedClients": {},
    "people": {
      "q085_guide": {
        "label": "先導役",
        "status": "connected",
        "entity": "guide",
        "need": "既存の7旅程に沿い、実同行先5場面だけに呼称表示。"
      },
      "q085_nextGuide": {
        "label": "交代する先導役",
        "status": "connected",
        "entity": "nextGuide",
        "need": "同じ実同行先5場面へ表示。標の受取と人物の同行を混同しない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "羅針盤が隊員の荷袋へ向く。",
        "reason": "荷袋の所有者は既存の先導役のどちらかと明示されない。針と荷袋の挙動を調べる場面。",
        "visual": "ルウや所有者を新規の人物として補わない。"
      },
      "marker": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "動く先導者へ渡すかを試せる。",
        "reason": "先導者への受渡しはまだ選択前。役割の候補を特定人物の実出演へ読み替えない。",
        "visual": "取り出した標の保持者は隊であり、先導者にまだ渡していない。"
      },
      "entrance": {
        "decision": "person-evidence",
        "people": [
          "q085_guide",
          "q085_nextGuide"
        ],
        "evidence": "角を曲がっても針は入口へ向く。",
        "reason": "place_marker_walkの既存実同行で二人が曲がり角へ到着して針を確認する。",
        "visual": "標はexitに置いたまま。二人はcornerにいる。"
      },
      "leader": {
        "decision": "person-evidence",
        "people": [
          "q085_guide",
          "q085_nextGuide"
        ],
        "evidence": "標を次の隊員へ渡すと針が向きを変えた。",
        "reason": "標の最初の受取人と交代する隊員の二人が明示され、既存の旅程で実到着している。",
        "visual": "実到着時に標がguideからnextGuideへ渡る。"
      },
      "place_marker": {
        "decision": "person-evidence",
        "people": [
          "q085_guide",
          "q085_nextGuide"
        ],
        "evidence": "先導役の二人と入口へ着いた。",
        "reason": "markerまたはleaderから二人が既存旅程で入口へ到着する。",
        "visual": "到着時点では標はparty。walk出発時にexitへ設置する。"
      },
      "recover_marker": {
        "decision": "person-evidence",
        "people": [
          "q085_guide",
          "q085_nextGuide"
        ],
        "evidence": "入口へ戻り、置いてあった帰還標を確かめた。",
        "reason": "entrance_leaderで二人が入口へ実同行した。確認だけでは標を回収していない。",
        "visual": "leader出発時に回収・先導役への受渡し、corner到着時に交代する。"
      },
      "fixed": {
        "decision": "person-evidence",
        "people": [
          "q085_guide",
          "q085_nextGuide"
        ],
        "evidence": "先導役の二人と入口へ戻った。",
        "reason": "entrance_exitで二人が実同行する。標は先に入口へ置かれている。",
        "visual": "fixedと依頼完了はfinishだけで確定する。"
      }
    },
    "next": "反復の有限状態探索、保存再開、設置と回収・二人の実同行、帰還と敗北救助、報酬の一回性、Scene/Classicを確認する。次はq086「百年前の観測者」。"
  },
  q084:{
    "sourceSha256": "3aa6e89410ad958d66f37e3c9be74f98db2792d622b8f4a48a0c5da9e0eefcc5",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(84)、初版3場面・現行10場面を精読。反復信号の発信機と、標を残して先へ移動した生存者たちは別である。",
      "家族はrecovered、一行はreached、専門隊はroute_check・handoff・call_report・expert_arrivedだけへ集団呼称を表示する。遠い返事のcrossingや発信地点へ姿を追加せず、氏名・人数・専用画像を補わない。",
      "専門隊だけがcall_report_escortで実同行する。家族と遭難者はそれぞれ既存の所在に留まる。前者を依頼人マオと同定せず、q090のマオとも結び付けない。",
      "q061の実際の図の引渡し完了によりinformedとなった場合だけ、route_check_follow出発時に写しを借りる。受注済みや別結末は条件を満たさない。条件本文・空気消費・空気室を保持する。",
      "物語改訂1→2は旧定義で全保存を検証後、familyGroupAt=familyだけ補う。既存registry・13行動・9旅程・3結末・報酬を維持し、発信機の家族への保持者は場所familyのままとする。",
      "到着と確定を分けるためrecovered・reached・handoff・expert_arrivedの本文4箇所を明確化し、旧保存に含まれる表示途中の文章と選択肢を保持する。原稿の旧戦闘表現から新たな戦闘を加えない。"
    ],
    "relatedClients": {},
    "people": {
      "q084_family": {
        "label": "遭難者の家族",
        "status": "connected",
        "entity": "familyGroup",
        "need": "発信機を受け取る家のrecoveredだけ。本人発見を意味しない。"
      },
      "q084_survivors": {
        "label": "担架の一行",
        "status": "connected",
        "entity": "stretcherParty",
        "need": "実際に着いたreachedだけ。遠くの返事を聞くcrossingには表示しない。"
      },
      "q084_specialists": {
        "label": "専門の救助隊",
        "status": "connected",
        "entity": "specialists",
        "need": "詰所の3場面と既存の同行で戻ったexpert_arrivedだけ。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "雑音まで繰り返している。",
        "reason": "信号を受ける現場。依頼人マオや家族の同席は本文にない。",
        "visual": "信号の反復は人がこの場所にいる証拠ではない。"
      },
      "beacon": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "脇には担架の跡と、新しい矢印",
        "reason": "発信地点には救助標と移動跡がある。本人や専門隊は同席していない。",
        "visual": "機械の発見を遭難者の発見と区別する。"
      },
      "crossing": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "遠くから生きた人の返事がある。",
        "reason": "声の主は次の空気室の一行。遠くの返事を同席と解釈しない。",
        "visual": "q061での実際の図の引渡しの有無による条件本文を保つ。"
      },
      "recovery": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "本人を見つけたことにはしない。",
        "reason": "発信地点の機械を確認する場面。持出しはcarry出発時。",
        "visual": "発信機はまだbeaconにあり、本人は別室。"
      },
      "recovered": {
        "decision": "person-evidence",
        "people": [
          "q084_family"
        ],
        "evidence": "家族の待つ家へ運んだ。",
        "reason": "引渡し先の家族だけを表示する。マオの固有名や人数は追加しない。",
        "visual": "発信機はfinishまでpartyの保持で、本人の行方は未確認。"
      },
      "route_check": {
        "decision": "person-evidence",
        "people": [
          "q084_specialists"
        ],
        "evidence": "救助標の矢印を詰所へ伝え",
        "reason": "既存specialistsは詰所に固定待機しており、経路確認を受ける相手。",
        "visual": "図の写しはq061のinformed成立後、follow出発時だけ借りる。"
      },
      "reached": {
        "decision": "person-evidence",
        "people": [
          "q084_survivors"
        ],
        "evidence": "担架の一行のそばへ着いた。",
        "reason": "既存stretcherPartyのいる空気室へ実到着した場面。",
        "visual": "そばへの到着とreachedの完了確認を分ける。"
      },
      "handoff": {
        "decision": "person-evidence",
        "people": [
          "q084_specialists"
        ],
        "evidence": "専門隊の詰所へ着いた。",
        "reason": "詰所の専門隊が引継ぎ先。救助標は発信地点に残す。",
        "visual": "到着だけではcompromiseを確定しない。"
      },
      "call_report": {
        "decision": "person-evidence",
        "people": [
          "q084_specialists"
        ],
        "evidence": "専門隊と上層の空気室へ戻る。",
        "reason": "詰所の専門隊とこれから同行する場面。",
        "visual": "escort出発前の専門隊はrescue、出発後transit、実到着後crossing。"
      },
      "expert_arrived": {
        "decision": "person-evidence",
        "people": [
          "q084_specialists"
        ],
        "evidence": "専門隊が担架の跡のある空気室へ着いた。",
        "reason": "既存call_report_escortの実同行で到着した専門隊のみ表示する。",
        "visual": "次室の遭難者は表示せず、最終引継ぎはfinish。"
      }
    },
    "next": "実画面・全体CIの最終結果をPRへ記録する。次はq085「方位のない羅針盤」の既存原稿と経路を確認する。"
  },
  q083:{
    "sourceSha256": "5d296e0dd131a844c321cf557443e29455cf43a5bf192b8b3f3c05d90eb93b01",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(83)、初版2場面・現行6場面を精読した。梯子状の影は保守足場によるもので、実際の天体の日食とは区別する。",
      "冒頭で記録する暦職人は依頼人欄の暦職人ツキとしてentryだけに表示する。原因を認める保守員はscaffoldだけに表示する。二役は各現場に固定し、全5旅程の同行者は空のまま。結末のツキの言及を根拠に暦窓口へ先回りさせない。",
      "scaffold_datesの選択で足場撤去が確定し、removed到着本文では既に光が戻っている。訂正窓口への到着では依頼未完了で、corrected_finishで注記を含む結末を確定する。撤去だけのrepairedは暦訂正を完了したことにしない。",
      "回転制御への到着だけではstoppedはfalseのまま。stopped_finishで停止を確定する。shadeは足場を残す運用で、直接向かう場合と原因確認後に向かう場合を区別する。地形装置・携行灯燃料は変更しない。",
      "物語改訂1→2では旧定義で保存全体を検証後、二役の固定所在のみ補う。既存registry・10行動・4結末・報酬・旧受注を保持し、stopped・corrected・shadeの本文3箇所だけを完了操作前へ明確化する。旧保存の表示途中の本文・選択肢は保持する。原稿の影獣という旧表現から戦闘は追加しない。"
    ],
    "relatedClients": {},
    "people": {
      "q083_calendarMaker": {
        "label": "暦職人ツキ",
        "status": "connected",
        "entity": "calendarMaker",
        "need": "冒頭で日食と記録するentryだけ。結末の行動を他場面の同席へ拡張しない。"
      },
      "q083_maintainer": {
        "label": "保守員",
        "status": "connected",
        "entity": "maintainer",
        "need": "足場の原因を認めるscaffoldだけ。撤去後や地上へ自動的に持ち越さない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q083_calendarMaker"
        ],
        "evidence": "暦職人は日食と記している。",
        "reason": "暦職人の記録動作が明記される。依頼人欄の役と接続し、保守員はこの場に追加しない。",
        "visual": "梯子の影と暦の記述を分ける。まだ原因は未確認。"
      },
      "scaffold": {
        "decision": "person-evidence",
        "people": [
          "q083_maintainer"
        ],
        "evidence": "保守員は、撤去待ちの足場が影を作っていると認めた。",
        "reason": "現場で保守員が影の原因を説明する。暦職人が同行する記述はない。",
        "visual": "原因の観察と足場の撤去を別の操作として扱う。"
      },
      "stopped": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "回転制御へ着いた。",
        "reason": "操作点への到着。二役の同席根拠はなく、停止はまだ未確定。",
        "visual": "最後の操作で回転を止め、昼夜停止と手動消灯を結果にする。"
      },
      "removed": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "光が戻ったことを確認した。",
        "reason": "撤去結果を確認する本文で、特定人物の動作・発言はない。保守員の呼称を前場面から自動継続しない。",
        "visual": "足場は既に撤去済みだが、暦の訂正は残る。"
      },
      "corrected": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "注記する準備ができている。",
        "reason": "訂正窓口の作業前。結末でツキが記録を残すことだけから、この場への移動を補わない。",
        "visual": "過去の日付を消去せず、完了操作で原因の注記を確定する。"
      },
      "shade": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "足場を残したまま",
        "reason": "短い薄明の運用相談。特定の相談相手の発言・所在は書かれていない。",
        "visual": "直接訪問と原因確認後の訪問を保持し、足場撤去・回転停止とは別の結末にする。"
      }
    },
    "next": "実画面・全体CIの最終結果をPRへ記録する。次はq084「帰還信号」。"
  },
  q082:{
    "sourceSha256": "f8daed04e3552379d6859f8ccf722b45ec0fb92341e1730271aba6164c12ae1a",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(82)、初版4場面・現行8場面を精読。温度に応じて放光する材質の設定と蓄えを使い切る不可逆な状態を区別し、星や人格として扱わない。",
      "エルが売り札を外すlabelだけへ本人を表示し、entryの固定所在を追加する。既存customerは地上vendorに留まり、sold・sold_spentだけへ表示する。全7旅程の同行者は空のまま。返品の結末に出る複数の客を、現在の引渡し相手へ同定しない。",
      "瓶は出発時にentryからpartyへ移り、地上への実到着では隊の保持を続ける。販売finishでcustomer、返品finishでvendorへ渡す。spentは強い加熱の操作時、normalは適温を選んだ操作時に確定し、返品や移動で消さない。",
      "物語改訂1→2は旧定義で保存全体を検証後、elPersonAt=entryだけを追加する。既存registry・14行動・3結末・報酬・旧受注を維持し、販売2場面と返品1場面の本文だけを完了操作前へ明確化する。表示途中の旧本文・選択肢は保持する。",
      "原稿に残る光喰いという旧表現から戦闘を追加しない。現行と旧受注の各7経路は全て依頼内では非戦闘で、通常探索の遭遇とは区別する。"
    ],
    "relatedClients": {},
    "people": {
      "q082_el": {
        "label": "商人エル",
        "status": "connected",
        "entity": "elPerson",
        "need": "売り札を外すlabelだけ。初期の試験や地上へ同席を推測しない。"
      },
      "q082_customer": {
        "label": "瓶を受け取る客",
        "status": "connected",
        "entity": "customer",
        "need": "地上の販売2場面だけ。返品先の担当者や結末の別の客へ読み替えない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "掌を当てた瓶の側面だけ細く光る。",
        "reason": "瓶の調査のみ。エルが依頼人であることからこの場への同席を推測しない。",
        "visual": "開封と発光の原因を区別する。"
      },
      "temperature": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "展示箱のつまみは低・適温・高の三段",
        "reason": "材質と展示箱の調査であり、第三者の動作・発言はない。",
        "visual": "適温と高温を別の選択として保つ。"
      },
      "spent": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "温度を戻しても今夜の光は戻らない。",
        "reason": "使い切った蓄光を調べる場面。客は地上にいる。",
        "visual": "販売か返品を選んでも消費済みの光は回復しない。"
      },
      "label": {
        "decision": "person-evidence",
        "people": [
          "q082_el"
        ],
        "evidence": "エルは「永久の星」という売り札を外した。",
        "reason": "本人が売り札を外す動作が明示されている。",
        "visual": "エルの動作と、まだ行われていない地上での引渡しを分ける。"
      },
      "heated": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "一瞬明るくなって蓄えを使い切った。",
        "reason": "直接加熱した結果の確認。売る相手はこの場には同席していない。",
        "visual": "試験で光が尽きても瓶はentryにある。"
      },
      "sold_spent": {
        "decision": "person-evidence",
        "people": [
          "q082_customer"
        ],
        "evidence": "状態を客へ説明し",
        "reason": "既存customerはvendorで受領待ち。地下のエルは同行していない。",
        "visual": "光が尽きた説明後もfinishまで瓶は隊が保持する。"
      },
      "sold": {
        "decision": "person-evidence",
        "people": [
          "q082_customer"
        ],
        "evidence": "これから客への引渡しを確認する。",
        "reason": "既存customerへ注意書き付きの瓶を渡す現場。エルを追加しない。",
        "visual": "適温と寿命の札、引渡し前の瓶を区別する。"
      },
      "returned": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "これから返品を確認する。",
        "reason": "隊が店へ返す場面。返品担当の固有人物や、販売時と同じ客の同席は書かれていない。",
        "visual": "瓶はfinishまで隊にあり、その後vendorへ戻る。"
      }
    },
    "next": "8場面・7旅程・14行動・3結末と7経路、新旧保存、瓶の保持者とspent/normal、固定所在、帰還・敗北再開を検証する。次はq083「地底の日食」。"
  },
  q081:{
    "sourceSha256": "6c9bb244a54c0e4b1a2ae3c645537621dafb83de0bb7c39ca75c49ae4953a84d",
    "identityNotes": [
      "原稿authoring/quests.txt・structures-5.mjsのQ(81)、初版2場面・現行5場面を精読。試写される星は観覧席の天井の投影であり、実際の空の天候や地形の変化ではない。",
      "correctionで訂正を聞く相手は、既存refugeの場所名が明記する避難した人々。集団として高台に固定し、その1場面だけに呼称表示する。依頼人シオや結末の上映を見る子供を現場へ同席させず、全4旅程の同行者を空のままにする。",
      "高台での説明と、別々の告知を掲示し終えるcorrectedを分ける。correctedはpostedのfinish。延期delayedは地上へ向かう出発時、再観測observedはobservedのfinish。延期を実時間の待機や天候変更にしない。",
      "物語改訂1→2は旧定義で保存全体を検証してから避難者の固定所在refugeだけを補う。既存registry・行動・結末・報酬と旧受注を保持する。posted・observedの2本文だけを完了操作前の状況へ明確化し、表示途中の旧本文・選択肢を保持する。",
      "予報盤の破壊は現行・旧受注とも非戦闘。原稿の番獣という旧表現から戦闘を追加せず、実際の天候記録まで失う結末を訂正や再観測の成功へ読み替えない。"
    ],
    "relatedClients": {},
    "people": {
      "q081_evacuated": {
        "label": "高台の避難者たち",
        "status": "connected",
        "entity": "evacuatedGroup",
        "need": "高台で訂正説明を聞く集団だけを表示する。人数や個々の人物像を追加しない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "予報盤は観覧席の天井へ向き",
        "reason": "装置の向きと予報の表示を確認する場面。シオや避難者の同席は記述されない。",
        "visual": "上映予定と実際の雲の不一致を示し、人物を加えない。"
      },
      "show": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "外の空に変化はない。",
        "reason": "天井の試写による判別であり、観覧席があることだけから観客の同席を推測しない。",
        "visual": "試写の落下と実際の天気を区別し、天候を変更しない。"
      },
      "correction": {
        "decision": "person-evidence",
        "people": [
          "q081_evacuated"
        ],
        "evidence": "天井の上映と実際の天気の違いを伝えた。",
        "reason": "避難した人の待つ高台refugeへ来て、そこに待つ人々へ説明する本文。",
        "visual": "高台の避難者だけを表示する。説明後も告知掲示の完了はまだ確定しない。"
      },
      "posted": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "告知所へ着いた。",
        "reason": "隊が訂正を掲示する場所。避難者や窓口担当者の同行・同席の記述はない。",
        "visual": "correctedはfinishで確定する。高台の人物を持ち越さない。"
      },
      "observed": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "地上の観測台へ着いた。",
        "reason": "隊が再観測を行う場所。結末で記録を並べるシオをこの場へ推測で配置しない。",
        "visual": "延期は出発時に確定し、観測の終了はfinishで確定する。"
      }
    },
    "next": "固定所在、限定出演、全4経路、新旧保存・旧受注、説明と告知掲示、延期と再観測、帰還・敗北後再開と報酬一回性を検証する。次はq082「星売りの空瓶」。"
  },
  q080:{
  "sourceSha256": "2d259566e96aeb47ae6a60455ed8396e4cc11dec5959c6d965c8a4053621af43",
  "identityNotes": [
    "整備側原稿authoring/quests.txt・structures-4.mjsのQ(80)、初版2場面・現行7場面を精読した。三者の代表は個別の承認窓口で役割と条件を確認する。依頼人セリとの同一性や氏名・容貌を追加しない。",
    "整備・利用・保護の代表をmaintenance_signed・users_signed・guardians_signedにだけ呼称表示する。固定所在はそれぞれの窓口。全8旅程の同行者は空のまま。councilの説明だけから三者を中枢へ同席させず、鍵の破棄と復帰に人物を追加しない。",
    "受注条件は機関廟3件完了。各署名は各窓口から中枢へ戻る出発時に確定し、到着だけでは未署名。全三署名を得るまでrestoreを許さず、再署名を拒否し、途中保留では既存署名を保持する。",
    "単独支配鍵は破棄台へ向かう出発時に隊が携行し、帰路の出発時に破棄台へ渡して破砕を記録する。中枢へ戻っただけでは共同管理を確定せず、restoredのfinishで確定する。強行戦勝利時の鍵取得と単独支配は別経路。",
    "物語改訂1→2は旧定義で保存全体を検証後、三役の固定所在だけを補う。既存registry・行動・結末・報酬・旧受注と表示途中の本文・選択肢を保持する。三つの署名場面とrestoredの本文を既存の確定時点へ合わせる。"
  ],
  "relatedClients": {},
  "people": {
    "q080_maintenance": {
      "label": "整備者の代表",
      "status": "connected",
      "entity": "maintenancePerson",
      "need": "既存の署名条件を述べる個別窓口にのみ呼称表示。中枢と破棄台には同行しない。"
    },
    "q080_users": {
      "label": "利用者の代表",
      "status": "connected",
      "entity": "usersPerson",
      "need": "既存の署名条件を述べる個別窓口にのみ呼称表示。中枢と破棄台には同行しない。"
    },
    "q080_guardians": {
      "label": "保護者の代表",
      "status": "connected",
      "entity": "guardiansPerson",
      "need": "既存の署名条件を述べる個別窓口にのみ呼称表示。中枢と破棄台には同行しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "玉座の下には三つの端子があり",
      "reason": "中枢の構造を観察する場面。セリや三者代表の同席は指定されていない。",
      "visual": "単独承認の短絡と三つの端子を区別する。"
    },
    "council": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "各代表が、自分の責任を確認してから署名する。",
      "reason": "三者承認の手順を提示する中枢。現行旅程では個別窓口へ訪問して署名を持ち帰り、代表自身は同行しない。",
      "visual": "署名の組合せと選択可否を表示し、代表の瞬間移動を作らない。"
    },
    "maintenance_signed": {
      "decision": "person-evidence",
      "people": [
        "q080_maintenance"
      ],
      "evidence": "代表は、故障時に一人でも停止を請求できることを署名の条件に挙げる。",
      "reason": "整備者が自分の停止権と点検責任を署名の条件として述べる個別窓口。",
      "visual": "署名はreturn出発時。到着だけで承認済みにしない。"
    },
    "users_signed": {
      "decision": "person-evidence",
      "people": [
        "q080_users"
      ],
      "evidence": "代表は、夜の空調を勝手に切られないことを署名の条件に挙げる。",
      "reason": "利用者が稼働時間に関する条件を確認する相談窓口。",
      "visual": "利用者本人をこの窓口に留め、隊が署名を持ち帰る。"
    },
    "guardians_signed": {
      "decision": "person-evidence",
      "people": [
        "q080_guardians"
      ],
      "evidence": "代表は、避難路が閉じる命令を承認しないことを署名の条件に挙げる。",
      "reason": "保護者が避難路の保護を承認の条件として述べる場所。",
      "visual": "保護者の確認と署名済み状態を区別する。"
    },
    "destroy": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "単独で承認を飛ばす鍵だけを破棄する。",
      "reason": "隊が三者の署名を照合して単独支配鍵を破棄する場所。代表の同行はない。",
      "visual": "到着時は隊が鍵を保持し、return出発時に破棄する。"
    },
    "restored": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "単独で承認を飛ばす鍵を破棄して、中枢へ戻った。",
      "reason": "隊が中枢へ戻って共同管理を確定する場面。結末で鍵を配るセリを作業中の同席者とは断定しない。",
      "visual": "鍵破砕は済んでいるが、共同管理と依頼完了はfinishで確定する。"
    }
  },
  "next": "三者の署名順と途中保留を含む24経路、現行・旧保存・旧受注、固定所在、管理鍵、強行戦敗北後の切替と報酬一回性を検証する。次はq081「落ちてこない星」。q171の妻は別途未接続候補1役として保持する。"
},
  q079:{
  "sourceSha256": "571ac2d7da28023608dae0f7cdd4a6abd907ef3a10d9a20cd2cdb3d779209fbb",
  "identityNotes": [
    "整備側原稿authoring/quests.txt・structures-4.mjsのQ(79)、初版3場面・現行5場面を精読した。現行場面には同席者の動作・発言がなく、全5場面を人物不在として記録する。結末で確認する依頼人ユアを作業現場や退避記録室へ推測で配置しない。",
    "百回目の試験を見届けるtestと満杯表示を調べるstorageを区別する。どちらも板は炉に残り、full_shutdownの出発時に炉停止と板の携行を行う。退避記録の読取りは記録室への実到着時に確認し、そこへ行かない小炉経路では確認済みにしない。",
    "退避確認後のarchive_clear出発時に元の板の領域を空け、炉へ戻っただけでは板の設置・再起動・終了記録保存は確定しない。restartedのfinishで行う。archive_replaceは元の板を記録室へ預けるだけで、交換完了や記録消去にはしない。",
    "中央炉の停止と代替小炉の稼働は別の旗であり、小炉稼働はsmallのfinishで確定する。物語改訂1・全registry・4旅程・9行動・3結末・報酬・旧受注を保持し、本文2箇所以外は変えない。番機を倒す既存の強行戦闘と、移動中の敗北救助を区別する。"
  ],
  "relatedClients": {},
  "people": {},
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "九十九回目も各試験は合格したが",
      "reason": "終了灯と試験の状況を観察する場面で、ユアの同席は本文にない。",
      "visual": "試験回数と記録保存を区別し、依頼人欄から人物画像を足さない。"
    },
    "full": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "炉を停止しないまま板を外すことはできない。",
      "reason": "満杯表示と炉停止の必要性を調べる場面。原稿も現行も同席者を指定していない。",
      "visual": "板はまだ炉にある。試験を見たことと停止済みを混同しない。"
    },
    "archive": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "退避先で九十九件の読み取りを確認した。",
      "reason": "隊が炉停止後の記録板を運んだ先で退避内容を読む。記録室の担当者の同席は書かれていない。",
      "visual": "退避確認後も元の板は隊が保持する。消去と原板保管を別にする。"
    },
    "restarted": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "九十九件の退避記録を確認し、保存領域を空けた記録板を持って停止中の炉へ戻った。板を据えて再起動し、試験終了の記録が残ることを確認して依頼を終える。",
      "reason": "隊が停止中の炉へ戻る場面。結末にユアの確認はあるが、この作業時点の同席者とは断定できない。",
      "visual": "到着時点の原板は隊の保持で、finishで設置・再起動・保存を確定する。"
    },
    "small": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "中央炉を止めたまま代替小炉へ来た。必要な灯を選んで接続し、小炉の稼働を確かめる。中央炉の記録板の交換はまだ終わっていない。",
      "reason": "中央炉を止めた後、隊が必要な灯を選ぶ代替小炉へ来る。窓口係やユアを作らない。",
      "visual": "直接小炉と原板保管後の小炉で板の所在を区別し、交換未完了を保持する。"
    }
  },
  "next": "全5場面・4旅程・9行動・7選択経路、現行・旧保存・旧受注、記録板と退避記録の保持者、再起動と小炉稼働の確定点、強行戦の敗北後再開と報酬一回性を検証する。次はq080「鉄胎の継承」。"
},
  q078:{
    "sourceSha256": "9ab54cec71fc637968b699dc1da34ae1c49c322775d7262664bd7e0faf849985",
    "identityNotes": [
      "整備側原稿authoring/quests.txt・structures-4.mjsのQ(78)、初版2場面・現行5場面を精読した。腕の反応は人格や感情でなく道具位置・距離・握力の作業学習であり、人物の記憶や仲間の能力を変更しない。",
      "既存userPersonを全5場面に呼称表示する。本人は槌・針の工具台と保管室へ既存4旅程に沿って実同行する。義肢armは本人の保持物のまま。依頼人リンや前使用者を同席者へ追加しない。",
      "槌と針の習熟は別々のreturnで確定し、両方が揃うまで保存へ進めない。既習作業の再選択を拒否し、どの練習段階でも手動操作へ切り替えられる。全9選択経路と既存3結末を保持する。",
      "原配置記録oldLayoutは入口からの出発時に隊が携行し、保管室に着いただけでは預入・設定保存を確定しない。savedのfinishで登録する。物語改訂1・全registry・行動・報酬・旧受注と、旧保存の待機本文・選択肢を保持する。"
    ],
    "relatedClients": {},
    "people": {
      "q078_user": {
        "label": "義肢の利用者",
        "status": "connected",
        "entity": "userPerson",
        "need": "本人の希望・練習と既存の実同行に沿って全5場面へ呼称表示。新規外見は追加しない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q078_user"
        ],
        "evidence": "利用者は自分の作業を覚えさせたい",
        "reason": "本人が自分の作業を学習させたいと希望する。既存初期所在entryとも一致する。",
        "visual": "本人と義肢の反応を区別し、写真に映る前使用者を現場へ配置しない。"
      },
      "bench": {
        "decision": "person-evidence",
        "people": [
          "q078_user"
        ],
        "evidence": "二つの作業を実際の配置で覚え直せる。",
        "reason": "本人がentry_trainから実同行し、各試行後にも槌作業台へ戻る。独立した二つの習熟を相談する現場。",
        "visual": "未習熟・片方習熟・両方習熟の選択肢を区別。本人不在で練習が進んだことにしない。"
      },
      "hammer_trial": {
        "decision": "person-evidence",
        "people": [
          "q078_user"
        ],
        "evidence": "本人が槌を握り",
        "reason": "利用者本人が実際の距離で槌の補正を試す。槌作業台内なので追加の旅程はない。",
        "visual": "習熟hammerはreturn操作で確定する。針の習熟を同時に立てない。"
      },
      "needle_trial": {
        "decision": "person-evidence",
        "people": [
          "q078_user"
        ],
        "evidence": "本人が針を持ち",
        "reason": "本人が別の工具台まで実同行して針の距離・握力を試す。",
        "visual": "針の習熟needleは槌作業台への実帰着で確定する。移動中は未確定のまま。"
      },
      "saved": {
        "decision": "person-evidence",
        "people": [
          "q078_user"
        ],
        "evidence": "本人と二つの練習結果を持って保管室へ来た。",
        "reason": "二作業を学習した本人が保管室へ同行する。受付職員を推測で追加しない。",
        "visual": "oldLayoutはfinishまで隊が保持し、savedはまだfalse。登録後だけ新設定と旧記録の保管を確定する。"
      }
    },
    "next": "全9選択経路、新旧保存と旧受注、全4旅程の途中帰還・敗北救助、二種の習熟、本人の実同行と記録の預入、報酬一回性を検証する。次はq079「九十九回の再起動」。"
  },
  q077:{
  "sourceSha256": "40d8bb9f38ad93b54d62b91ecc2f2e77a77473344f2b3b222990f5fbd512d9d0",
  "identityNotes": [
    "整備側原稿authoring/quests.txt・structures-4.mjsのQ(77)、初版2場面・現行5場面・4旅程・8行動・3結末を精読。巡礼者が壁に触れて手を引く動作と、停電後に保守員が仮灯を用意する動作を別の出演根拠として扱う。",
    "巡礼者をentry、保守員をoutageだけに呼称表示する。どちらも壁前entryの固定所在で、同行者・人物画・依頼人イオとの同一性は追加しない。診療室の受領を新しい医療職員の人物描写に置換せず、前場面の出演を修理場面へ自動的に引き継がない。",
    "停電outageは壁前でのcutpower、仮灯lampsは出発時携行・診療室への実到着で受領する。repairedのfinishで配線修理と復電を確定し、到着だけで修理済みにしない。迂回は出発時に隔離と通電状態を確定し、detouredのfinishで帰路確認を完了する。",
    "物語改訂1→2は旧定義で保存全体を検証後、pilgrimPersonAt・maintainerPersonAtのentryだけを補う。既存registry・全行動・報酬・旧受注を保持し、repairedとdetouredの2本文だけを既存確定時点へ合わせる。表示途中の旧本文と選択肢は保持し、焦げ跡を削る非戦闘経路へ架空の戦闘を追加しない。"
  ],
  "relatedClients": {},
  "people": {
    "q077_pilgrim": {
      "label": "壁に触れた巡礼者",
      "status": "connected",
      "entity": "pilgrimPerson",
      "need": "壁へ触れて手を引くentryだけに呼称表示。同行や個人の容貌を追加しない。"
    },
    "q077_maintainer": {
      "label": "仮灯を用意する保守員",
      "status": "connected",
      "entity": "maintainerPerson",
      "need": "停電後のoutageだけに呼称表示。仮灯を運ぶのは隊であり、診療室へ同行しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q077_pilgrim"
      ],
      "evidence": "壁へ触れた巡礼者が手を引いた。",
      "reason": "壁に触れて手を引く当人の動作が明記される。保守員の出演はまだ描写されていない。",
      "visual": "巡礼者だけを表示し、通電中の壁の焦げ跡を確認する。"
    },
    "outage": {
      "decision": "person-evidence",
      "people": [
        "q077_maintainer"
      ],
      "evidence": "保守員が仮灯を用意している。",
      "reason": "停電の影響を受けた診療室に備え、壁前で保守員が仮灯を用意する。先の巡礼者をこの場面の出演へ持ち越さない。",
      "visual": "仮灯はまだentryにある。隊がlampsを選んで出発するまで携行・納入を確定しない。"
    },
    "delivered": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "壁の修理はこれから行う。",
      "reason": "仮灯の納入と手元の照明を確認する場面。受領者の個人描写はなく、保守員は同行しない。",
      "visual": "lampsAt=clinic・lampsDeliveredは実到着時に確定するが、停電と未修理は継続する。"
    },
    "repaired": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "給電を止めたまま放電壁へ戻った。",
      "reason": "隊が配線と壁を修理する準備の場面。保守員や巡礼者の同席は明記されず、固定所在だけから出演を補わない。",
      "visual": "到着時はrepaired=false・outage=true。finishで絶縁・壁の修理と復電を確定する。"
    },
    "detoured": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "別の巡礼路へ来た。",
      "reason": "隊が隔離した壁を避ける帰路を確認する。巡礼者をこの経路の同行者にしない。",
      "visual": "fenced=true・outage=falseは出発時に確定し、detourCheckedはfinishまでfalseのまま。"
    }
  },
  "next": "現行・旧保存・旧受注の全4経路、全4旅程の帰還・敗北救助、停電・仮灯の保持者・復電・迂回確認の順序、二役の限定出演と報酬一回性を検証する。次はq078「部品の記憶」。"
},
  q076:{
  "sourceSha256": "8b2a32b6e36af87ee59a912bb4d13cf17ac0c90e9322e57643dc40cc4c79fe84",
  "identityNotes": [
    "整備側原稿authoring/quests.txt・structures-4.mjsのQ(76)、初版3場面・現行6場面・7旅程・10行動・3結末を精読。保育室は無人と明記され、歌は空調の制御信号。子供・整備士フウ・薬師・保管係の現場への同席を推測しない。",
    "現行6場面すべてno-person-evidenceとして登録する。自動人形を人間の役へ変換せず、人物定義・画像・同行者は追加しない。結末での整備士や薬師への言及を完了前の固定出演へ読み替えない。",
    "薬はentry_medicineまたはfetch_carryの出発時に隊が携行し、冷蔵庫への実到着で保護と受領が確定する。protected後のcontrol_moveは無効のまま。録音はcontrol_rewireの出発時に携行、recorded_finishで預ける。別回線化・薬の物理移送・歌停止・録音預入を混同しない。",
    "物語改訂1・registry・全行動・報酬・旧受注を維持。fetch・stopped・recordedの3本文だけを確定時点へ合わせる。表示途中の旧本文と選択肢を保持し、既存の非戦闘電源断に戦闘を追加しない。旧受注の反復可能な経路は現行の保護後制限へ変更しない。"
  ],
  "relatedClients": {},
  "people": {},
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "子守歌が保育室の空調灯と同じ拍で続く。",
      "reason": "無人の保育室で機械の歌と薬を確認する。依頼人の職業や結末の整備士から同席を推測しない。",
      "visual": "薬は棚、録音は操作盤。先に電源を切ると薬の損失が確定する。"
    },
    "control": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "保育室の空調を一定に保つ制御信号だ。",
      "reason": "歌と空調信号の技術的関係を調べる場面であり、操作者や職人の同席は明記されない。",
      "visual": "薬保護の前後でmoveの可否を区別し、人影で制御を説明しない。"
    },
    "moved": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "薬は別の冷蔵庫へ収まった。",
      "reason": "別回線の冷蔵庫に受領された薬を確認する。受領した人物の描写ではない。",
      "visual": "薬の保持者fridgeとprotectedは実到着で確定し、歌はまだ止めていない。"
    },
    "fetch": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "薬は棚にあり",
      "reason": "隊が保育室へ戻って薬を運ぶ準備をする。原稿どおり保育室は無人である。",
      "visual": "薬の保持者は出発前entry。受取済みと先取りしない。"
    },
    "stopped": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "薬の移送記録を持って保育室へ戻った。",
      "reason": "薬の保護確認と人形停止の準備。完了後の整備士の行動は完了前の同席根拠ではない。",
      "visual": "歌停止はfinish時点。保育室到着だけではstoppedを立てない。"
    },
    "recorded": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "録音はまだ隊が保持しており",
      "reason": "保管室で試験記録と録音を預ける準備。保管係の同席は書かれていない。",
      "visual": "separateCircuitは出発時、録音預入recordedと完了はfinish時。"
    }
  },
  "next": "現行・旧保存の全6経路、旧受注の有界12経路、全7旅程の帰還・敗北救助、薬と録音の保持者、全場面の人物不在を検証する。次はq077「聖痕の配線」。"
},
  q075:{
  "sourceSha256": "ec6bbb34e12bc2e94f5fadc6c73c0fe6fd5dc7b61150527d7bf4a3181462c769",
  "identityNotes": [
    "整備側原稿authoring/quests.txtとstructures-4.mjsのQ(75)、初版3場面・現行7場面・7旅程・11行動・4結末を精読。機械聖者が求めた部品補給を賃金と誤訳した問題であり、同番号の別原稿と混同しない。",
    "既存workersGroupを作業所shareと実同行後のsharedにだけ呼称表示する。依頼人セリとの同一性、作業者の人数・個人像、機械聖者の人物画、部品庫の受付人・翻訳者の新規同席を推測しない。",
    "要求票requestSheetはentry_gearの出発時に隊が携行し、registeredのfinishで部品庫へ渡す。歯車gearPartはparts_deliverの出発時に携行、実到着時に補給する。作業分担workSharedはsharedのfinishで確定し、部品補給suppliedや登録translatedを代用しない。",
    "既存の全行動・registry・物語改訂1・4結末・報酬・旧受注を保持する。sharedとregisteredの2本文だけを既存の確定時点へ合わせる。表示途中の旧本文と選択肢はそのまま保持し、保存の書換えは行わない。"
  ],
  "relatedClients": {},
  "people": {
    "q075_workers": {
      "label": "修繕の作業者たち",
      "status": "connected",
      "entity": "workersGroup",
      "need": "作業所と実同行後の現地の2場面にgroupとして表示。個人像・専用画は追加しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "聖者は給付票を差し出し",
      "reason": "描写は機械聖者の動作。作業者の初期所在はworkersであり、依頼人セリの同席根拠はない。",
      "visual": "給付票と欠けた歯車を扱い、人間の作業者を先に配置しない。"
    },
    "parts": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "倉に必要な歯車はあるが",
      "reason": "要求の誤訳と部品の在庫を照合する場面。受付の人物やセリが同席する記述はない。",
      "visual": "要求票は隊、歯車は部品庫にある。作業者は作業所に残る。"
    },
    "running": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "聖者が動いた。",
      "reason": "隊が歯車を実際に届け、機械が稼働した場面。人間の同行は存在しない。",
      "visual": "部品補給は済んだが要求票の翻訳登録は未完了。"
    },
    "share": {
      "decision": "person-evidence",
      "people": [
        "q075_workers"
      ],
      "evidence": "引き受ける作業と人手を相談し",
      "reason": "既存workersGroupはこの作業所にいて、次の旅程で初めて同行する。相談相手と現地の引継ぎを同時にしない。",
      "visual": "工具と仕事の分担を相談する作業者の呼称のみを示す。"
    },
    "shared": {
      "decision": "person-evidence",
      "people": [
        "q075_workers"
      ],
      "evidence": "作業者が聖者のいる場所へ着き",
      "reason": "share_escortの実同行により現地へ到着した同じgroup。作業引継ぎと完了はfinishで確定する。",
      "visual": "作業者の到着を表示し、歯車納入済みと取り違えない。"
    },
    "translated": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "原本を部品庫へ届ける。",
      "reason": "要求票の部品名と補給先を整理する窓口。個別の翻訳者の発言・同席の記述はない。",
      "visual": "要求票の原本を隊が保持していることと、登録の未完了を区別する。"
    },
    "registered": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "要求票を持って部品庫へ着いた。",
      "reason": "部品庫への持込みと受領登録を区別する。窓口の担当者は本文で特定されない。",
      "visual": "原本はfinishまで隊が保持する。登録が済んだ本文を先取りしない。"
    }
  },
  "next": "人物の実同行、歯車の実到着時補給、要求票のfinish受渡しと作業分担、全5経路・4結末、新旧保存・旧受注、戦闘敗北後再開を検証する。次はq076「鉄の子守歌」。"
},
  q074:{
  "sourceSha256": "59cdccb0e6b60aec13521fc354ac17a85a473800dc825031ce13d6a73f9877c0",
  "identityNotes": [
    "整備側原稿authoring/quests.txt・structures-4.mjsのQ(74)、初版4場面・現行7場面・9旅程・13行動・3結末を精読した。祈祷書の誤写を設備の起動順として検証する話であり、同番号の別原稿を出典にしない。",
    "ユアはopenedの選択肢で検証結果の持込み先として明示され、informed結末で訂正頁に検証日を記す。祈祷書の訂正窓口copyのcorrectedだけへ固定所在の呼称表示を接続し、現場の操作盤や退避足場への同席・同行を追加しない。",
    "冷却coolingOnと炉furnaceOnは各操作位置への実到着で確定する。誤順序の試験は炉が自動停止しており、failedTrialは既存の再試験到着時の記録として保持する。doorOpenedはopenedから訂正窓口へ出発時、correctedは窓口でfinish時、手動経路の炉停止とmanualOpenedはmanualのfinish時に確定する。",
    "物語改訂1→2では旧定義で保存全体を検証後、yuaPersonAt=copyだけを追加する。既存registry・全行動・戦闘・報酬・旧受注を維持する。opened・corrected・manualの3本文だけを既存処理時点へ合わせ、表示途中の旧本文と選択肢は保持する。"
  ],
  "relatedClients": {},
  "people": {
    "q074_yua": {
      "label": "鐘番のユア",
      "status": "connected",
      "entity": "yuaPerson",
      "need": "検証結果を持ち込む訂正窓口の1場面だけへ表示する。人物の容貌・専用画や現場同行を追加しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "古い操作盤には冷却が最初に彫られている。",
      "reason": "祈祷書と操作盤を比較する現場。ユアがこの場にいる記述はなく、訂正窓口に固定する。",
      "visual": "新旧の手順だけを示す。初期状態は冷却・炉とも未起動。"
    },
    "lock": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "試験盤なので炉は自動停止した。",
      "reason": "封鎖外の退避足場へ来るのは隊だけ。依頼人や別の作業者を足さない。",
      "visual": "誤った順序による封鎖と自動停止を区別し、安全な足場からやり直す。"
    },
    "furnace": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "冷却灯が点いた。",
      "reason": "冷却操作盤で隊が冷却を確認する場面。ユアは訂正窓口に残る。",
      "visual": "冷却だけが起動し、炉は次の操作で起動する。再試験の記録を別に保つ。"
    },
    "door": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "扉の封鎖灯が消えた。",
      "reason": "試験炉の操作盤で順序を検証する場面。封鎖灯が消えたことだけで扉の実開放や写本の訂正を確定しない。",
      "visual": "冷却と炉の点灯、まだ開いていない扉を区別する。"
    },
    "opened": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "冷却、炉の順で起動した灯を確かめ、扉の前へ戻った。",
      "reason": "隊が扉へ戻った段階。ユアへ検証結果を持ち込むのは次の旅程。",
      "visual": "出発時に開扉を確認してdoorOpenedが立つ。到着だけでは開扉済みにしない。"
    },
    "corrected": {
      "decision": "person-evidence",
      "people": [
        "q074_yua"
      ],
      "evidence": "検証した起動順序をユアへ持ち込んだ。",
      "reason": "openedの持込み先とinformed結末の訂正者がともにユアと明示される。訂正窓口の1場面だけへ接続する。",
      "visual": "訂正内容と検証日を確認し、finishを選ぶまでcorrectedはfalse。"
    },
    "manual": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "炉の停止を確かめて手動で扉を開く。",
      "reason": "手動操作の現場は扉の前。ユアは訂正窓口のままで、手動解決を文書訂正と混同しない。",
      "visual": "炉が起動済みの経路もあり、finishで炉停止と手動開扉を確定する。"
    }
  },
  "next": "新旧保存・全9経路・全旅程の中断・強行戦闘の敗北再戦・冷却と炉と開扉と訂正の確定時点・3結末と一回報酬を検証する。次工程はq075「無給の聖者」。"
},
  q073:{
  "sourceSha256": "2137a7c21687d52ca14a5c0e49606a667b90cbaee84e0cc06e1b2028b4f43d3f",
  "identityNotes": [
    "整備側原稿authoring/quests.txt・structures-4.mjsのQ(73)、初版3場面・現行8場面・9旅程・12行動・3結末を精読した。番号が同じ別原稿を出典にせず、依頼人リンと工房の職人を推測で同定しない。",
    "職人は複製と支えの工房smithに固定し、copy・brace・recovered・takenの4場面だけに表示する。全9旅程の同行者は空のまま、扉・荷重試験位置へ人物を足さない。",
    "支えの設置supportedは扉への実到着、荷重試験loadTestedはtestedから工房へ出発するときに確定する。原品arm・残る腕otherArms・複製copyArmの保持者を区別する。原品の返却と工房への引渡しはfinishでだけ確定する。",
    "物語改訂1→2は旧定義で保存全体を検証してからartisanPersonAt=smithだけを補う。既存の保持者定義域・全行動・報酬・旧受注を維持し、表示途中の旧本文・選択肢は保持する。returned・tested・recovered・takenの4本文だけを既存処理の確定時点へ合わせる。"
  ],
  "relatedClients": {},
  "people": {
    "q073_artisan": {
      "label": "腕と支えの職人",
      "status": "connected",
      "entity": "artisanPerson",
      "need": "複製製作・支えの準備・二つの工房引渡しの4場面だけへ固定所在の呼称を表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "一本を緩めると扉が少し下がった。",
      "reason": "避難扉と三本の腕を確かめる場面。工房の職人や依頼人が同席する根拠はない。",
      "visual": "原品と残る二本はentryにあり、まだ回収していない。"
    },
    "support": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "支えが荷重を受けた。",
      "reason": "隊が扉で支えを据えた段階。職人は工房に残る。",
      "visual": "supportedと未実施の荷重試験を区別する。"
    },
    "copy": {
      "decision": "person-evidence",
      "people": [
        "q073_artisan"
      ],
      "evidence": "職人が借りた腕の複製を作った。",
      "reason": "職人本人が工房で複製を製作する。借りた原品は隊の保持のまま。",
      "visual": "複製はcopy_returnの出発時に受け取る。原品返却を先取りしない。"
    },
    "brace": {
      "decision": "person-evidence",
      "people": [
        "q073_artisan"
      ],
      "evidence": "扉の荷重に合う支えを用意した。",
      "reason": "腕の複製と支えを製作する同じ工房で準備する。職人の工房固定を使い、扉へ同行させない。",
      "visual": "支えの準備と扉への到着後の設置を別に扱う。"
    },
    "returned": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "複製と借りた原品を持って扉へ戻った。",
      "reason": "扉へ戻るのは隊だけ。原品返却に職人の同席は必要なく、同行もない。",
      "visual": "finish前は原品・複製を隊が保持し、原品だけが返却される。"
    },
    "tested": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "常設の支えの荷重確認位置へ来た。",
      "reason": "荷重確認へ来るのは隊のみ。職人は工房に固定する。",
      "visual": "荷重を試してdeliverを選ぶまでloadTestedはfalse。"
    },
    "recovered": {
      "decision": "person-evidence",
      "people": [
        "q073_artisan"
      ],
      "evidence": "職人への引渡しを確認して依頼を終える。",
      "reason": "試験結果と回収品を工房の職人に渡す場面。",
      "visual": "実到着だけでは腕を渡さず、finish時にsmithへ引き渡す。"
    },
    "taken": {
      "decision": "person-evidence",
      "people": [
        "q073_artisan"
      ],
      "evidence": "職人へ渡す際、",
      "reason": "支えを用意せず回収した三本を工房の職人に渡す場面。",
      "visual": "避難扉の支障を申し送り、通常の石段の帰路は変更しない。"
    }
  },
  "next": "新旧保存・原品と複製の保持者・反復相談・全旅程の中断・3結末と一回報酬を検証する。次工程はq074「祈祷の順番」。"
},
  q072:{
  "sourceSha256": "ac07fae869cd6f0958578d48e712004ff0b5c75bfd5004adf0a15d9693df6f37",
  "identityNotes": [
    "整備側原稿authoring/quests.txtとstructures-4.mjsのQ(72)、初版3場面・現行5場面・6旅程・9行動・3結末を精読した。参照原稿の同番号だけで別題を出典にしない。",
    "職人と祈祷師はoilで明示的に発言する二役として油工房に固定する。依頼人イオと祈祷師の同一性は断定せず、全旅程の同行者を空のまま維持する。",
    "温める処置heatedと下層用油への交換oilChanged、儀式と合否の分離ritualSeparated、現用油の封止discardedを分ける。再相談の往復で油を重複取得しない。現用油と下層用油の保持者は別に保存する。",
    "二役の所在を物語改訂1から2へ補い、旧registryの既存定義域を保存する。先に温めた場合に見本が入口に残って交換相談が選べない既存不具合を修復し、entry_heatの出発時に見本を携行する。旧保存はentry_heatの履歴または移動中を検証してから、entryに残った見本だけpartyへ補正する。entry・changed・discardedの3本文を受渡し前へ修正し、entry_heatの携行以外の既存行動・報酬・旧受注と保存中の待機本文は保持する。"
  ],
  "relatedClients": {},
  "people": {
    "q072_artisan": {
      "label": "油工房の職人",
      "status": "connected",
      "entity": "artisanPerson",
      "need": "油工房oilの発言場面だけへ呼称表示する。"
    },
    "q072_priest": {
      "label": "工房で話す祈祷師",
      "status": "connected",
      "entity": "priestPerson",
      "need": "油工房oilの発言場面だけへ呼称表示し、他の場所へ同行させない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "寒い下層のものだけ震える。",
      "reason": "機械の比較観察で、依頼人や職人の同席は書かれていない。",
      "visual": "温度差の情報と特定人物の同席を混同しない。"
    },
    "warm": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "祈祷は追加していない。",
      "reason": "機械を温めた結果の観察で、工房の二人が移動する記述はない。",
      "visual": "暖房の処置と交換・儀式を別に表示する。"
    },
    "oil": {
      "decision": "person-evidence",
      "people": [
        "q072_artisan",
        "q072_priest"
      ],
      "evidence": "職人は下層用の油を用意した。祈祷師は儀式も続けたいと話す。",
      "reason": "用意した職人と希望を話す祈祷師が工房に実在する。",
      "visual": "二役のみ表示し、下層用油はseparate出発まで工房が保持する。"
    },
    "changed": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "下層用の油を持って冷えた試験台へ戻った。",
      "reason": "隊だけが工房から移動した。職人・祈祷師の同行根拠はない。",
      "visual": "到着時は隊が油を保持し、交換と記録はfinishで確定する。"
    },
    "discarded": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "現用油を持って回収槽へ着いた。",
      "reason": "隊だけが現用油を運ぶ。鐘当番や依頼人の同席を推測で補わない。",
      "visual": "現用油はfinishまで隊の保持物で、携行燃料と混ぜない。"
    }
  },
  "next": "全5場面・6旅程・9行動の新旧保存、再相談の反復、油の保持者、帰還・敗北再開、全3結末と旧受注を検証する。次はq073。"
},
  q071:{
  "sourceSha256": "368a71299f83f651a830d5d636a4e2f49128aad9a9d82f92f66cfea951f37717",
  "identityNotes": [
    "整備側原稿authoring/quests.txt、structures-4.mjsのQ(71)、初版2場面と現行7場面・7旅程・10行動・3結末を精読した。参照原稿volume-08のGQ071は別題なので同じ番号だけで出典を混同しない。",
    "現役の整備人workerPersonは作業室にいて、callで呼ばれ、call_escortの実同行で門番の前へ帰る。依頼人フウと同一人物とは断定しない。門番は機械であり、人間の人物画や別のNPCを追加しない。",
    "退職者の返却記録returnRecordの出発時携行・到着時照合、現役の整備人の呼出し・実帰還・本人の帰還印stampを分ける。帰還印はreturned_finishまで整備人が保持する。",
    "電源盤への到着だけではtemporaryOffは立たず、cut_repairの出発時に一時遮断し、repaired_finishで補修と電源復帰を確定する。returned・cut・repairedの3本文だけを既存の処理時点へ合わせる。",
    "戦闘で門番を止める解体経路は勝利時だけ確定し、この戦闘では逃走できず、敗北後は再戦可能な既存経路を維持する。物語改訂1、全状態定義、本文以外の行動・報酬・旧受注と保存途中の文章を保持する。"
  ],
  "relatedClients": {},
  "people": {
    "q071_worker": {
      "label": "現役の整備人",
      "status": "connected",
      "entity": "workerPerson",
      "need": "作業室callと実帰還後returnedの2場面だけに呼称表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "門番は「未帰還二名」と繰り返す。",
      "reason": "門番機械の表示を読む場面。現役の整備人は作業室で、フウの現場同席は記述されていない。",
      "visual": "門番の表示と人物不在を分け、機械を人間の役へ置換しない。"
    },
    "worker": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "整備人はまだ中にいる。",
      "reason": "退職記録を照合した門番の前。現役の整備人は未帰還のまま作業室にいる。",
      "visual": "未帰還一名の表示だけを根拠に本人を門前へ出さない。"
    },
    "record": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "現役の整備人の番号は別に残す。",
      "reason": "返却記録を窓口で照合する。特定の窓口係・フウ・整備人の同席は書かれていない。",
      "visual": "記録の照合と現役本人の帰還を別々に扱う。"
    },
    "call": {
      "decision": "person-evidence",
      "people": [
        "q071_worker"
      ],
      "evidence": "整備人を作業室で呼んだ。",
      "reason": "既存workerPersonの初期所在worker_roomで本人を呼ぶ。本人の帰還印はまだ本人が持つ。",
      "visual": "本人と帰還印を確認し、門番への到着を先取りしない。"
    },
    "returned": {
      "decision": "person-evidence",
      "people": [
        "q071_worker"
      ],
      "evidence": "整備人が門番の前へ戻った。",
      "reason": "call_escortの実同行で本人が門番前へ到着する。帰還印はfinishで押す。",
      "visual": "到着した本人だけを表示し、押印・完了・報酬をfinishまで確定しない。"
    },
    "cut": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "外部電源盤へ来た。",
      "reason": "隊だけが電源盤へ来る。整備人は作業室に残っている。",
      "visual": "停電はrepair出発時。到着文で遮断済みと表現しない。"
    },
    "repaired": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "外部電源を切ったまま門番の前へ戻った。",
      "reason": "一時停止中の機械へ隊だけが戻る。整備人は呼び出していないので同席しない。",
      "visual": "補修・復帰はfinishで確定し、未帰還番号は消さない。"
    }
  },
  "next": "全7場面・7旅程・10行動の保存再開、帰還印・返却記録の保持者、一時停電と補修、戦闘の勝利・逃走不可・敗北と再戦、旧受注、全3結末・実画面を検証する。次はq072「油の洗礼」。"
},
  q150:{
  "sourceSha256": "ec758faec67d591124985e8e2b87b3c2037f35006915b84ad0ef1bb89a047bbe",
  "identityNotes": [
    "原稿volume-05のGQ050・初版6場面・現行11場面・10旅程・23行動・5結末を精読した。仕込まれた試験ではなく本当の舞台故障であり、練習したかどうかで事故場面の条件本文が分かれる。",
    "リッツと荷役・スリ・歌手の既存personを全11場面へ接続する。全10旅程に既にある四人の同行を保持し、支払後の自動生成準備場面にはreadyCastを用いる。人物の氏名・年齢・容貌・専用画を補わない。",
    "働きを見たこと、個別の弟子入り同意、出演料精算、一座の合意と共有道具の引渡しを別々に扱う。40Gはcompany_agreeで一回支払う。共有道具は工房出発時に隊が受け取り、formed_finishで会場へ渡す。精算・道具に関する3本文だけを既存の確定時点に合わせる。",
    "財布は最初は会場に落ちており、audience_thiefの出発時だけwalletOwnerへ返る。留め具修理でthiefが真になってもwalletReturnedを真にしない。持主は会場に固定し、選択肢での言及だけを根拠に全場面のcastへ追加しない。",
    "四人は既存entityなので状態追加・保存移行は不要。物語改訂1・既存の保持者定義域・全行動・5結末と報酬・旧受注を保持する。旧保存内の表示途中の本文・選択肢も保持する。"
  ],
  "relatedClients": {},
  "people": {
    "q150_ritz": {
      "label": "曲芸師 リッツ",
      "status": "connected",
      "entity": "ritz",
      "need": "既存の初期所在と四人の実同行に従い、支払後準備を含む全11場面へ呼称表示する。"
    },
    "q150_porterPerson": {
      "label": "弟子候補の荷役 荷役",
      "status": "connected",
      "entity": "porterPerson",
      "need": "既存の初期所在と四人の実同行に従い、支払後準備を含む全11場面へ呼称表示する。"
    },
    "q150_thiefPerson": {
      "label": "弟子候補のスリ スリ",
      "status": "connected",
      "entity": "thiefPerson",
      "need": "既存の初期所在と四人の実同行に従い、支払後準備を含む全11場面へ呼称表示する。"
    },
    "q150_singerPerson": {
      "label": "弟子候補の歌手 歌手",
      "status": "connected",
      "entity": "singerPerson",
      "need": "既存の初期所在と四人の実同行に従い、支払後準備を含む全11場面へ呼称表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "荷役、スリ、歌手の三人が来た。",
      "reason": "リッツと候補者三人が揃い、既存の初期所在も全員entry。",
      "visual": "特技をまだ見ていない段階。誰かを既に採用したように表示しない。"
    },
    "practice": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "荷役の組立、スリの細かな手仕事、歌手の歌",
      "reason": "四人が稽古場へ実同行する。",
      "visual": "見せてもらった仕事と弟子入りへの同意を区別する。"
    },
    "accident": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "候補者はそれぞれ、自分ならできる仕事を申し出る。",
      "reason": "練習の有無で本文が変わるが、四人はいずれの入口からも会場へ実同行している。",
      "visual": "preparedに従って既知の得意分野と、その場での申し出を分ける。"
    },
    "repair": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "荷役は支えを、スリは小さな留め具の修理を申し出た。",
      "reason": "歌手が客を支え、残る候補者が作業を提案する。リッツも会場に残る。",
      "visual": "歌だけでは修理を済ませたことにしない。"
    },
    "audience": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "候補者は自分の仕事として出演したいという。",
      "reason": "修理の担当者だけでなく四人が引き続き舞台にいる。",
      "visual": "財布の返却を選ぶ前はwalletがstageにあり、返却済み表示を先取りしない。"
    },
    "contracts": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "手伝った事実と弟子になる意思を別に聞いてほしい",
      "reason": "四人が会場から窓口へ同行し、候補者の同意を確かめる。",
      "visual": "個別採用は働きを見た候補者だけ。財布の持主を同行させない。"
    },
    "company": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "三人は芸と裏方を固定せず交代できる条件で同意した。",
      "reason": "四人は同じ窓口で交代制と道具費を相談する。",
      "visual": "40G支払前。作業への同意と一座成立の最終確定は別。"
    },
    "settled": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "窓口へ三人と来た。ここで出演料を精算する。",
      "reason": "中止・不採用・一座辞退のいずれでも四人が窓口にいる。",
      "visual": "feesSettledはfinishで確定。弟子を採らないことを無報酬にしない。"
    },
    "tools": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "支払済みの共有道具を工房で確認した。",
      "reason": "四人が窓口から実同行する。支払済みでも道具は工房にある。",
      "visual": "carry出発時に初めてsharedToolsAtがpartyになる。"
    },
    "formed": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "三人が会場へ戻った。共有道具は隊が運んでいる。",
      "reason": "四人が共有道具を運んで会場へ戻る。",
      "visual": "道具の受渡し・companyAgreed・feesSettledはfinishで確定。"
    },
    "company_agree_ready": {
      "decision": "person-evidence",
      "people": [
        "q150_ritz",
        "q150_porterPerson",
        "q150_thiefPerson",
        "q150_singerPerson"
      ],
      "evidence": "ここから目的地まで運ぶ。",
      "reason": "40G支払後も四人は窓口にいる。自動生成準備場面にreadyCastを接続する。",
      "visual": "支払だけで道具の所持者を変えず、一座成立の報酬も与えない。"
    }
  },
  "next": "全11場面・10旅程・23行動の新旧保存、練習有無・役割別資格・個別同意と出演料、一座の40G不足と支払済み再開、財布返却・道具の保持者、途中帰還・敗北、旧受注と実画面を検証する。書庫20件の監査後はq071「止まれない門番」の精読・実装へ進む。"
},
  q149:{
    "sourceSha256": "e2b9f51d2c995e79fd879ff8be992baaf25036b0f6ed082f8ac9728ef2259933",
    "identityNotes": [
      "原稿volume-05のGQ049・初版2場面・現行7場面・6旅程・11行動・3結末を精読。剣を触る前の性質の説明を保持し、人物の望みをプレイヤーの内心の推測へ拡張しない。",
      "農夫と収集家の既存personへ接続し、本文で答える鍛冶師を工房に固定して追加する。農夫の既存同行以外を増やさず、武具商や原稿だけの別の客を現行場面へ追加しない。",
      "40G支払は工房のuser_payで一度確定し、移動と道具の引渡しを別にする。剣はcarry出発から各finishまで隊が保持する。入口・庭・保管窓口の3本文だけを既存の確定時点へ合わせる。",
      "物語改訂1→2で旧保存全体を旧定義に照合後、smithPersonAt=smithのみ補う。既存の保持者定義域・全行動・報酬・旧受注・表示途中の本文と選択肢を保持する。"
    ],
    "relatedClients": {},
    "people": {
      "q149_farmer": {
        "label": "鍬を使いたい農夫",
        "status": "connected",
        "entity": "farmer",
        "need": "競売、工房、支払後の準備、販売へ戻った席、本人の庭に既存所在・同行で表示。"
      },
      "q149_collector": {
        "label": "剣の収集家",
        "status": "connected",
        "entity": "collector",
        "need": "購入意思を確認するsoldのみ。工房や庭へ同行させない。"
      },
      "q149_smithPerson": {
        "label": "剣を作った鍛冶師",
        "status": "connected",
        "entity": "smithPerson",
        "need": "発言する工房と同じ場所の支払済み準備だけ。smithに固定。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "競売へ運ぶ剣を相談卓で確かめた。",
        "reason": "相談卓では剣を確かめる。依頼人欄から武具商や鍛冶師の同席を推定しない。剣の携行はcarryの出発時。",
        "visual": "氏名や外見の補作をせず、実所在と受渡し前後を区別する。"
      },
      "user": {
        "decision": "person-evidence",
        "people": [
          "q149_farmer",
          "q149_smithPerson"
        ],
        "evidence": "鍛冶師は製作費の一部を減らし",
        "reason": "農夫が競売から工房へ実同行し、鍛冶師がその場で費用を答える。鍛冶師は工房に固定する。",
        "visual": "氏名や外見の補作をせず、実所在と受渡し前後を区別する。"
      },
      "auction": {
        "decision": "person-evidence",
        "people": [
          "q149_farmer"
        ],
        "evidence": "客が握ると鍬になった。",
        "reason": "農夫の初期所在auctionと次の実同行を根拠に試持ちの客として表示する。収集家の購入意思は後のsoldで扱う。",
        "visual": "氏名や外見の補作をせず、実所在と受渡し前後を区別する。"
      },
      "sold": {
        "decision": "person-evidence",
        "people": [
          "q149_farmer",
          "q149_collector"
        ],
        "evidence": "収集家の購入意思を確かめて渡す。",
        "reason": "収集家が購入相手。農夫は直接経路では競売に留まり、工房経由では実同行して競売へ戻る。剣はfinishまで隊の保持。",
        "visual": "氏名や外見の補作をせず、実所在と受渡し前後を区別する。"
      },
      "delivered": {
        "decision": "person-evidence",
        "people": [
          "q149_farmer"
        ],
        "evidence": "農夫と庭へ着いた。",
        "reason": "支払済みの農夫だけが庭へ同行する。鍛冶師が後日道具を測る結末の言及は現場への同席・同行にしない。",
        "visual": "氏名や外見の補作をせず、実所在と受渡し前後を区別する。"
      },
      "withdrawn": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "剣を預かったまま保管窓口へ着いた。",
        "reason": "隊だけの旅程で保管窓口へ来る。農夫は選択元の競売または工房に残り、剣はfinishまで隊が保持。",
        "visual": "氏名や外見の補作をせず、実所在と受渡し前後を区別する。"
      },
      "user_pay_ready": {
        "decision": "person-evidence",
        "people": [
          "q149_farmer",
          "q149_smithPerson"
        ],
        "evidence": "ここから目的地まで運ぶ。",
        "reason": "40G支払後も農夫と鍛冶師は工房にいる。自動生成される準備場面へreadyCastで接続し、出発・到着とは別に扱う。",
        "visual": "氏名や外見の補作をせず、実所在と受渡し前後を区別する。"
      }
    },
    "next": "新旧保存の全7場面・6旅程・11行動、5経路・3結末、40G不足と支払済み再開、途中帰還・敗北、旧受注、原子的拒否と実画面を検証する。次はq150「大道芸人の弟子」。"
  },
  q148:{
    "sourceSha256": "b08b1c8f80236b3e73a257fa07cf3cf9f0e5834d6ab267bb5f7aa6993e514557",
    "identityNotes": [
      "原稿volume-05のGQ048、初版3場面、現行8場面・8旅程・13行動・3結末を精読した。エギと客の既存person・所在・同行にだけ呼称表示を接続する。",
      "市場・比較・私的返金と、実同行で到着する審査窓口の告発・公開実演の5場面に二役を表示する。告発後の秤回収fetch_scaleでは二人はofficeに残る。保管窓口removedにはどの経路でも同行しない。",
      "比較には同じcoinを使用する。公開経路だけscaleとcoinを出発時に携行し、finishで秤をofficeへ、硬貨をcustomerへ渡す。回収経路は秤だけを携行し、finishでstorageへ渡す。",
      "proof、demonstrated、refundProcedureStarted、oneRefunded、removedを区別する。公開は返金手続の開始であって全被害者への返金完了ではない。本文・全行動・物語改訂1・保存の定義域・旧受注・報酬は変えない。原稿の第二の被害客・仕入れ元・逃走追跡を現行実装に補わない。"
    ],
    "relatedClients": {},
    "people": {
      "q148_egi": {
        "label": "秤師エギ",
        "status": "connected",
        "entity": "egi",
        "need": "市場と審査窓口の既存同行先5場面に表示。秤回収への追加同行はしない。"
      },
      "q148_customer": {
        "label": "買取を受ける客",
        "status": "connected",
        "entity": "customer",
        "need": "エギと同じ既存同行先5場面に表示。客の内心・氏名・外見を追加しない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "現物と客を市場で確かめる。",
        "reason": "相談卓で申立を読む。二人の初期所在はmarketであり同席していない。",
        "visual": "申立と訪問先を区別する。"
      },
      "denied": {
        "decision": "person-evidence",
        "people": [
          "q148_egi",
          "q148_customer"
        ],
        "evidence": "エギは硬貨の違いだと反論した。",
        "reason": "market_accuseでエギと客が審査窓口へ実同行する。",
        "visual": "比較前の反論。戻る経路と回収へ切り替える経路で所在が分かれる。"
      },
      "proof": {
        "decision": "person-evidence",
        "people": [
          "q148_egi",
          "q148_customer"
        ],
        "evidence": "同じ硬貨でも持主を替えると重さが変わった。",
        "reason": "市場で同じcoinの載せ手を替える実験。二人はmarketにいる。",
        "visual": "硬貨の同一性と比較結果を扱い、内心の告白を追加しない。"
      },
      "market": {
        "decision": "person-evidence",
        "people": [
          "q148_egi",
          "q148_customer"
        ],
        "evidence": "秤師エギは純度の違いだと言った。",
        "reason": "エギの発言と客の謝罪が明示される。初回訪問または二人を連れた再訪で到着する。",
        "visual": "秤と硬貨はmarketにあり、比較前に証明済みとしない。"
      },
      "public_demo": {
        "decision": "person-evidence",
        "people": [
          "q148_egi",
          "q148_customer"
        ],
        "evidence": "同じ硬貨を替えずに載せ手だけを替え",
        "reason": "proof_publicで二人と秤・硬貨を審査窓口へ運ぶ。",
        "visual": "実到着だけでは受渡し・返金手続開始・報酬を確定せず、finishで確定する。"
      },
      "private_refund": {
        "decision": "person-evidence",
        "people": [
          "q148_egi",
          "q148_customer"
        ],
        "evidence": "この客の返金を確認する。",
        "reason": "市場に留まったエギと客の私的交渉。",
        "visual": "この客だけの返金と、公開の返金手続を混同しない。"
      },
      "fetch_scale": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "買取台へ戻った。",
        "reason": "denied_removeは隊だけが市場へ戻る。エギと客はofficeに残る。",
        "visual": "秤はmarketにあり、carryで初めて隊が携行する。"
      },
      "removed": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "使用停止だけを記録する。",
        "reason": "秤だけを保管窓口へ運ぶ。二人は経路に応じmarketまたはofficeに残る。",
        "visual": "秤の引渡しはfinishで確定。過去の被害や返金完了を補わない。"
      }
    },
    "next": "全8場面・8旅程・13行動の新旧保存、告発と再比較の反復、秤と同じ硬貨の保持者、二人の同行と回収時の不在、3結末の一回報酬を検証する。次はq149「売らない剣」。"
  },
  q147:{
  "sourceSha256": "b62dd0bfe028989d436c3774b5a90f52dceb63206e4c40e425e2cd20c5ce223a",
  "identityNotes": [
    "authoring/reference/volume-05.mdのGQ047「一番遅い配達」、初版2場面、現行10場面・9旅程・13行動・3結末を精読した。",
    "受取人は引退した舞踊家。受取先のclosed・quiet_arrival・tomorrow_arrivalだけに呼称表示し、全9旅程のcompanionsは空のまま。店主と若い配達人の同席・同行を依頼人欄や原稿の存在だけから追加しない。",
    "物語改訂1→2は旧保存全体を旧定義で検証後、recipientAt=receiverだけを補う。既存の花の保持者、経路・開閉・支払・合意・翌晩・配達成否の旗と知識を維持する。flowerAt=receiverは場所への引渡しのまま。",
    "懸架車の30Gは準備時だけ支払い、花は次の出発時に携行する。保管室への実到着で預け、翌晩の出発時に回収して花の閉鎖を解除する。速達記録と開花を見せる依頼の成否を別に扱う。",
    "引渡し・精算前の3本文をfinishの既存確定点に合わせた。旧保存の待機本文・旧受注の初版経路・全結末・報酬を保持し、衝撃回数や現実時間待機を新設しない。"
  ],
  "relatedClients": {},
  "people": {
    "q147_recipient": {
      "label": "引退した舞踊家",
      "status": "connected",
      "entity": "recipient",
      "need": "受取先の3場面へ呼称表示。固定所在を追加し、容貌・氏名・人物画・同行を補わない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "扱い札には振動を避けるよう書かれている。",
      "reason": "扱い札と依頼人・受取人の希望を知る場面。希望への言及だけで店主・若い配達人・受取人を相談卓へ同席させない。",
      "visual": "花はentryに留まる。山道・水路・懸架車の条件を選択前に保持する。"
    },
    "closed": {
      "decision": "person-evidence",
      "people": [
        "q147_recipient"
      ],
      "evidence": "受取人へ状態を伝える。",
      "reason": "山道から受取先へ実到着し、舞踊家へ閉じた花の状態を説明する。",
      "visual": "花はpartyの保持のまま。翌晩の変更と競技だけの精算を分ける。"
    },
    "mountain": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "山道を急いだため花が閉じた。",
      "reason": "山道への実到着で状態が変わる。受取人へはまだ到着していない。",
      "visual": "flowerClosedの成立は到着時。受取人を山道へ配置しない。"
    },
    "water": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "水路沿いを静かに運び、振動を避けた。",
      "reason": "水路の途中で受取人への訪問はこれから。全旅程の同行者は空。",
      "visual": "花は開花可能な状態で隊が携行する。"
    },
    "car": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "吊り台が衝撃を受け止め、花は閉じていない。",
      "reason": "懸架車で越えた山道。支払済みであっても受取人は受取先に留まる。",
      "visual": "30G支払と花の携行・実到着を分け、車を借り直さない。"
    },
    "quiet_arrival": {
      "decision": "person-evidence",
      "people": [
        "q147_recipient"
      ],
      "evidence": "受取人の前で花が開くところを確かめてから",
      "reason": "水路または懸架車を経て受取先へ実到着し、舞踊家が花の開くところを見られる。",
      "visual": "到着時の花の保持者はparty。finishでreceiverへの引渡し・delivered・報酬が確定する。"
    },
    "rest": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "花を静かな保管室へ預けた。",
      "reason": "受取人との約束を持って隊だけが保管室へ移動する。約束への言及を保管室での同席と扱わない。",
      "visual": "実到着で花をrestへ預ける。翌晩の再配達出発まで花を隊へ戻さない。"
    },
    "tomorrow_arrival": {
      "decision": "person-evidence",
      "people": [
        "q147_recipient"
      ],
      "evidence": "受取人に花の開くところを見てもらい",
      "reason": "一晩置いた花を携えて受取先へ戻る。舞踊家はその家に固定し、保管室から同行させない。",
      "visual": "翌晩と開花可能への復帰は再配達出発時、引渡しはfinish時。"
    },
    "recorded": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "依頼元の窓口へ戻った。",
      "reason": "競技の精算窓口への帰着。店主本人や特定の受付担当者の同席は本文にない。",
      "visual": "花はfinishでrecordへ渡し、deliveryFailedを確定する。受取人への配達済みにはしない。"
    },
    "entry_car_ready": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "ここから目的地まで運ぶ。",
      "reason": "懸架車代の支払後で、移動前の準備場面。人物の同席を推測しない。",
      "visual": "carPaidはtrueでもflowerはentry・deliveryModeはpending。出発時に初めて花を携行する。"
    }
  },
  "next": "受取先3場面、10場面・9旅程・13行動・全4経路、30G支払、翌晩の預入・回収、帰還・敗北、新旧保存と旧受注、3結末の一回報酬を検証する。次はq148「贋金より軽い金」。"
},
  q146:{
    "sourceSha256": "80d48351c92ca250029619b074cbfd2f563e876736fd04c53fc8ddf3c5ca41e2",
    "identityNotes": [
      "原稿・初版・現行6場面・7旅程・10行動・3結末を精読した。退役兵本人と、軍服の刺繍に誓いを結んだ生き残りの同僚たちは別の役であり、人数や固有名を決めない。",
      "退役兵は相談卓から同僚の酒場・染物工房・保管窓口まで既存の実同行を保つ。同僚groupは酒場に固定し、染め直しの合意だけを持ち帰る経路に同行させない。再会時は酒場で二役が合流する。",
      "双方の同意bothAgreed、誓約の解除released、染色dyed、再会reunited、外套への裁断cut・tailored、保管storedを別々に保持。軍服uniformは退役兵の保持物であり、保管窓口のfinishでだけstorageへ渡す。",
      "既存本文・物語改訂1・全旅程・報酬・旧受注を維持し、同僚の不在場面へ一行の言及だけで集団を足さない。軍服に関する超自然的な演出や人物画・人数の新設定を追加しない。"
    ],
    "relatedClients": {},
    "people": {
      "q146_veteran": {
        "label": "退役兵",
        "status": "connected",
        "entity": "veteran",
        "need": "全6場面に既存の初期所在と実同行に沿って表示する。"
      },
      "q146_colleagues": {
        "label": "生き残った同僚たち",
        "status": "connected",
        "entity": "colleagues",
        "need": "同僚が実際にいる酒場のfriends・reunionだけにgroupとして表示する。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q146_veteran"
        ],
        "evidence": "退役兵は軍歴を隠したい",
        "reason": "本人が軍歴を隠したい意向を示し、既存初期所在がentry。生き残った同僚は酒場にいる。",
        "visual": "軍服の刺繍と本人の希望を別々に示す。"
      },
      "friends": {
        "decision": "person-evidence",
        "people": [
          "q146_veteran",
          "q146_colleagues"
        ],
        "evidence": "同僚は再会を約束できるなら誓約を解く",
        "reason": "実同行した退役兵と元から酒場にいる同僚が再会を相談する。",
        "visual": "双方の同意が成立するまで誓約の解除を既成事実にしない。"
      },
      "dyed": {
        "decision": "person-evidence",
        "people": [
          "q146_veteran"
        ],
        "evidence": "本人と同僚の合意を持って染物工房へ戻った。",
        "reason": "酒場で確かめた合意を持ち帰るのは隊と退役兵のみ。同僚は酒場に残る。",
        "visual": "同僚の同意があっても工房への同席・同行は追加しない。"
      },
      "reunion": {
        "decision": "person-evidence",
        "people": [
          "q146_veteran",
          "q146_colleagues"
        ],
        "evidence": "同僚と顔を合わせた。",
        "reason": "退役兵が工房から酒場へ実到着し、そこで待つ同僚と再会する。",
        "visual": "新しい服と再会の確認。reunitedの最終旗はfinishで確定する。"
      },
      "tailored": {
        "decision": "person-evidence",
        "people": [
          "q146_veteran"
        ],
        "evidence": "退役兵と仕立て台の前に立った。",
        "reason": "相談卓または同僚の酒場から本人が工房へ同行し、同意の上で外套を仕立てる。同僚は酒場に残る。",
        "visual": "染め直しの再会と別の経路であり、軍服の形を戻さない。"
      },
      "stored": {
        "decision": "person-evidence",
        "people": [
          "q146_veteran"
        ],
        "evidence": "本人と保管窓口へ着き",
        "reason": "entryまたはfriendsから本人が実同行する。軍服の受渡しは到着ではなくfinish時。",
        "visual": "保管箱と本人だけを表示する。着る日の決定権を保つ。"
      }
    },
    "next": "全6場面・7旅程・10行動・3結末の再開、退役兵の所在と同僚groupの固定所在、誓約・裁断・保管の旗、軍服の保持者と旧受注を検証する。次はq147。"
  },
  q145:{
    "sourceSha256": "0862f54092cd6a48536649869d21ce81450e06065d05e08b2f56185e4346f328",
    "identityNotes": [
      "原稿・初版・現行8場面・8旅程・11行動・3結末を精読した。母は娘の帰省に合わせて花を待たせる約束を知らず、隊から説明された後に自分で開花の時期を決める。",
      "母は母の家で事情を聞き、同意した庭の経路だけ実同行する。次便を待つ経路では本人を自宅に残して隊だけが窓口へ向かい、手紙を携えて戻る。絵と便りの発送でも本人は庭に残る。",
      "開花希望motherAgreed、待機合意waitingAgreed、一部だけの開花partlyOpened、次便を届けたletterReceivedを混同しない。未到着の手紙を先取りせず、花の絵は庭から出発時に隊が携行し、郵便窓口への実到着で提出する。",
      "本文・初期所在・全旅程・受渡し・物語改訂1・旧受注・3結末と一回報酬は変更しない。娘や師・庭師ロマを現場へ追加せず、外見・専用画や架空の帰省日を作らない。"
    ],
    "relatedClients": {},
    "people": {
      "q145_mother": {
        "label": "帰省する娘を待つ母",
        "status": "connected",
        "entity": "motherPerson",
        "need": "母の家と実同行で到着した庭の5場面にだけ表示。隊だけが訪れる窓口へ移動させない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "母は約束を知らなかった。",
        "reason": "相談卓で依頼の事情を知る。母本人は既存初期所在motherの家にいて、この場への同席は書かれていない。",
        "visual": "覆いのある庭の情報と、母の不在を分ける。"
      },
      "letter": {
        "decision": "person-evidence",
        "people": [
          "q145_mother"
        ],
        "evidence": "母は手紙を閉じる。",
        "reason": "次便を持ち帰って母へ渡す行動の実到着先はmother。本人が手紙を読む。",
        "visual": "届いた一通を読み、帰省と開花の別々の判断を示す。"
      },
      "mother": {
        "decision": "person-evidence",
        "people": [
          "q145_mother"
        ],
        "evidence": "本人の希望を聞く。",
        "reason": "隊が母の家へ訪ねて本人へ説明し、開花の判断を確認する。",
        "visual": "初回の説明では開花を済ませず、本人の希望を聞く。"
      },
      "now_garden": {
        "decision": "person-evidence",
        "people": [
          "q145_mother"
        ],
        "evidence": "母と庭へ着き",
        "reason": "mother_nowで母が庭へ実同行し、希望した範囲の覆いを外す。",
        "visual": "花の絵をここで作るが、発送窓口へ届けるのは隊だけ。"
      },
      "sent": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "母は今日の庭を楽しんでいる。",
        "reason": "母は庭に残り、隊だけが花の絵と便りを発送窓口へ運ぶ。文中の言及は窓口への同席を示さない。",
        "visual": "窓口に母を表示せず、到着後の提出とfinish完了を分離する。"
      },
      "half_garden": {
        "decision": "person-evidence",
        "people": [
          "q145_mother"
        ],
        "evidence": "母と庭へ戻り",
        "reason": "母が部分開花を希望し、mother_halfまたはletter_halfで実同行する。",
        "visual": "半分の覆いと残る蕾の判断を本人が管理する。"
      },
      "collect_letter": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "次の便が届いた。",
        "reason": "母は家に留まり、隊だけが発送窓口へ次便を取りに行く。本人も娘も窓口へ来ない。",
        "visual": "手紙の現物はpostに留まり、次の出発時に携行する。"
      },
      "waited_garden": {
        "decision": "person-evidence",
        "people": [
          "q145_mother"
        ],
        "evidence": "手紙を受け取った母と庭へ戻り",
        "reason": "娘の手紙を読んだ母が同意して庭へ実同行する。",
        "visual": "次便を受けた後の開花と、最初から開花する経路を区別する。"
      }
    },
    "next": "全8場面・8旅程・11行動・3結末の保存、手紙と絵の保持者、次便の待機と同意、母の同行と窓口不在、報酬の一回性を検証する。次工程はq146。"
  },
  q144:{
    "sourceSha256": "db6cc6ba6cafec5c9e36ba1004878a83c7d15a66ebf1e1a14f1158ff8bc369ba",
    "identityNotes": [
      "原稿・初版・現行8場面・6旅程・11行動・3結末を精読した。疑われていた勇者役と衣装を切った衣装係は別であり、悪意による破損と断定しない。",
      "ジルと衣装係は相談卓から工房・稽古場・会場まで既存の実同行を維持。若手役者は稽古場からだけ同行し、直接引退を選んだ経路のlast_showではyoungActorAtがstageにないため表示しない。",
      "衣装を切った理由と弁償記録、軽量化して行う演技、知恵比べへの変更、本人が決める引退を別々に扱う。本人同意前にretireAgreedを立てず、実到着・完了を区別する。",
      "衣装costumeの出発時の携行・公演finishでのジルへの返却、物語改訂1、既存の旗・全結末と報酬、旧受注の経路を保持する。勇者役の氏名・服装や別人との同一性、転倒事故・戦闘を補わない。"
    ],
    "relatedClients": {},
    "people": {
      "q144_jill": {
        "label": "悪竜役ジル",
        "status": "connected",
        "entity": "jill",
        "need": "全8場面で既存の初期所在と実同行に沿って表示する。"
      },
      "q144_wardrobe": {
        "label": "衣装係",
        "status": "connected",
        "entity": "wardrobe",
        "need": "全8場面で申告・修理・試演・公演の所在を表示する。"
      },
      "q144_youngActor": {
        "label": "若手役者",
        "status": "connected",
        "entity": "youngActor",
        "need": "稽古場とその後の実同行先だけに表示する。直接引退経路のlast_showでは表示条件を満たさない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q144_jill",
          "q144_wardrobe"
        ],
        "evidence": "衣装係が切ったと名乗り出る。",
        "reason": "衣装係の申告が明示され、ジルは初期所在entryにいる。若手はまだ稽古場。",
        "visual": "破れた衣装と衣装係の申告を区別し、勇者役を姿のない段階で追加しない。"
      },
      "play": {
        "decision": "person-evidence",
        "people": [
          "q144_jill",
          "q144_wardrobe",
          "q144_youngActor"
        ],
        "evidence": "若手にも見せ場を渡せる。",
        "reason": "稽古場に既存youngActorが待機し、ジルと衣装係が修理工房から実到着する。",
        "visual": "軽量化した衣装と試演。引退はこの場で確定していない。"
      },
      "repair": {
        "decision": "person-evidence",
        "people": [
          "q144_jill",
          "q144_wardrobe"
        ],
        "evidence": "衣装係の申告を確認し",
        "reason": "工房へジルと衣装係が同行する。若手は稽古場のまま。",
        "visual": "弁償記録と衣装の改修を別の作業として扱う。"
      },
      "show_light": {
        "decision": "person-evidence",
        "people": [
          "q144_jill",
          "q144_wardrobe",
          "q144_youngActor"
        ],
        "evidence": "ジルと若手が会場で息を合わせ",
        "reason": "ジル・衣装係・若手の3役がplay_lightの旅程で会場へ到着する。",
        "visual": "二人で公演するが、衣装の返却と完了報酬はfinish時点。"
      },
      "show_wit": {
        "decision": "person-evidence",
        "people": [
          "q144_jill",
          "q144_wardrobe",
          "q144_youngActor"
        ],
        "evidence": "知恵比べへ変えた芝居を演じた。",
        "reason": "play_witでは若手が同行し、ジルと衣装係も会場へ到着する。",
        "visual": "危険な転倒に戻さず、出演者だけを表示する。"
      },
      "retire_consent": {
        "decision": "person-evidence",
        "people": [
          "q144_jill",
          "q144_wardrobe"
        ],
        "evidence": "ジル本人が今回を最後にしたいと答えた。",
        "reason": "直接引退を申し出るジルと、初期所在entryに残る衣装係が相談卓にいる。",
        "visual": "本人同意と引退公演を別の時点にする。若手は稽古場に残る。"
      },
      "retire_after_trial": {
        "decision": "person-evidence",
        "people": [
          "q144_jill",
          "q144_wardrobe",
          "q144_youngActor"
        ],
        "evidence": "試演を終えたジル",
        "reason": "試演後の決定は稽古場で行われる。若手は最初から稽古場にいる。",
        "visual": "引退同意はまだ出発時まで確定せず、若手の同席は実在する。"
      },
      "last_show": {
        "decision": "person-evidence",
        "people": [
          "q144_jill",
          "q144_wardrobe",
          "q144_youngActor"
        ],
        "evidence": "ジルは衣装の頭を外し",
        "reason": "ジルと衣装係は両経路で会場へ到着する。若手は試演後の引退経路でだけ同行するため、youngActorAt=stageの表示条件を設ける。",
        "visual": "直接引退ではジルと衣装係だけを表示し、試演経由では若手も表示する。衣装の返却はfinishで行う。"
      }
    },
    "next": "8場面・6旅程・11行動・3結末、若手の条件表示、衣装と弁償・同意の確定点、新旧保存、3結末の報酬の一回性を検証する。次はq145。"
  },
  q143:{
    "sourceSha256": "916d7e57ea6070c9833eb50e59b6fda024b102413b37275c8ddaa99b3f3d3849",
    "identityNotes": [
      "原稿と初版、現行8場面・6旅程・11行動・3結末を精読した。メメ・助手・元の精霊は相談卓から各経路の実同行で移動する。代役の精霊は紹介所で初めて登場し、代役雇用の経路だけ出店へ同行する。",
      "代役雇用では40Gの支払を入口の準備で確定し、紹介所への実到着と本番会場への実同行を分ける。支払を省いた代役出現、出店への瞬間移動、元の精霊の休暇取り消しは追加しない。",
      "普通の皿では生活市からの出発時にplatesを携行し、本番でfinishを選んだときに受渡しを確定する。交代制はrolesAgreedを出発時に設定し、演奏や休憩の報告と依頼完了を同一視しない。",
      "全員の初期所在、既存の同行・三結末・金額・物語改訂1・受注済み旧経路を保持。匿名の子供・客を固有NPCや戦闘へ変換せず、集団の人数・人物の容貌・専用画を補わない。"
    ],
    "relatedClients": {},
    "people": {
      "q143_meme": {
        "label": "料理祭の店主メメ",
        "status": "connected",
        "entity": "meme",
        "need": "相談卓から祭会場まで実同行に合わせて8場面すべてへ表示。"
      },
      "q143_assistant": {
        "label": "料理店の助手",
        "status": "connected",
        "entity": "assistant",
        "need": "店主と同じ現場で、演出と休憩を説明する担当として全8場面へ表示。"
      },
      "q143_spirit": {
        "label": "皿底の精霊",
        "status": "connected",
        "entity": "spirit",
        "need": "炎の演出を休む本人として全8場面へ表示し、どの経路でも同行と休暇を保つ。"
      },
      "q143_replacement": {
        "label": "代役の精霊",
        "status": "connected",
        "entity": "replacement",
        "need": "紹介所と代役使用の本番だけに表示し、通常の皿と交代制には配置しない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q143_meme",
          "q143_assistant",
          "q143_spirit"
        ],
        "evidence": "今日は休暇がほしいという。",
        "reason": "冒頭の休暇を求める精霊と、同じ相談卓で各経路へ同行する店主・助手。後者二役は既存の初期所在entryと同行定義に基づく。",
        "visual": "炎を出していた精霊の意向と、客の食事を見せる。匿名の子供を固有NPCにしない。"
      },
      "roles": {
        "decision": "person-evidence",
        "people": [
          "q143_meme",
          "q143_assistant",
          "q143_spirit"
        ],
        "evidence": "精霊はまとまった休憩が取れるなら引き受ける。",
        "reason": "三者が交代時間と仕事を相談し、精霊が休憩の条件に答える。",
        "visual": "休憩を承諾する場面。agreementの確定はagreeを選んだ次の出発時。"
      },
      "hire": {
        "decision": "person-evidence",
        "people": [
          "q143_meme",
          "q143_assistant",
          "q143_spirit",
          "q143_replacement"
        ],
        "evidence": "代役精霊が支払済みの札を確かめた。",
        "reason": "紹介所に代役が存在し、メメ・助手・元精霊は既存entry_hire_ready_continueの実同行で到着する。",
        "visual": "40G支払済みの札と四役。代役はこの場で出店の仲間になる。"
      },
      "fire_show": {
        "decision": "person-evidence",
        "people": [
          "q143_meme",
          "q143_assistant",
          "q143_spirit",
          "q143_replacement"
        ],
        "evidence": "代役が出店の皿を受け持ち",
        "reason": "既存hire_escortで四役が実到着する。元の精霊は客席で休む。",
        "visual": "炎を担当する代役と休む元精霊を区別し、開店の確定をfinishまで遅らせる。"
      },
      "plates": {
        "decision": "person-evidence",
        "people": [
          "q143_meme",
          "q143_assistant",
          "q143_spirit"
        ],
        "evidence": "生活市で普通の皿を受け取った。",
        "reason": "entry_taste・roles_tasteの両旅程に店の三役が同行して生活市へ到着する。代役の移動経路は存在しない。",
        "visual": "通常の皿はsupplyに残る。carry出発前に隊の所持品へ入れない。"
      },
      "taste_show": {
        "decision": "person-evidence",
        "people": [
          "q143_meme",
          "q143_assistant",
          "q143_spirit"
        ],
        "evidence": "助手は炎が出ないことを客へ説明する。",
        "reason": "通常の皿で営業し、元の精霊は休む。店の三役は生活市からの実同行で到着する。",
        "visual": "皿を保持するのはfinishまで隊。代役と炎の演出をこの経路へ補わない。"
      },
      "shift_show": {
        "decision": "person-evidence",
        "people": [
          "q143_meme",
          "q143_assistant",
          "q143_spirit"
        ],
        "evidence": "三人が出店へ着き",
        "reason": "三者の役割を決めた後、実際に本番会場へ同行した三役が登場する。",
        "visual": "交代制は合意した休憩時間から始め、代役雇用の札や通常の皿を追加しない。"
      },
      "entry_hire_ready": {
        "decision": "person-evidence",
        "people": [
          "q143_meme",
          "q143_assistant",
          "q143_spirit"
        ],
        "evidence": "ここから目的地まで運ぶ。",
        "reason": "40G支払後も現場は相談卓のまま。既存の三役がまだ移動していない。",
        "visual": "代役は紹介所に残り、支払と実到着を別々に扱う。"
      }
    },
    "next": "4役・全8場面の表示と全6旅程・10行動・3結末の保存、40G支払、通常皿の出発時携行、休暇と交代制、旧受注、帰還・敗北再開を検証する。次工程はq144。"
  },
  q142:{
    "sourceSha256": "36c54567a83f5bae977207981259151929ed680b38095fc13367bfadda4502e8",
    "identityNotes": [
      "原稿volume-05のGQ042、初版2場面、第2版4場面・3旅程・8行動・3結末を精読。偽物を返して価値を証明する話ではなく、買主の選択とキオによる説明・返金・記名修理を区別する。",
      "キオは最初の鑑定卓から買主との面会へ実同行する。買主は初めから指輪を保持し、修理契約を選ぶ場合のみキオとともに工房へ移る。3旅程のcompanionsと既存の所在を使う。",
      "贈呈前／贈呈後の説明順は既存beforeの条件本文に従い、贈呈前の発言を贈呈後の経路へ混ぜない。入口での拒否と面会後の拒否、返金と修理契約の確定時点を分ける。",
      "指輪ringAtはbuyerPersonの保持のまま、旅程・物語改訂1・全本文・報酬・旧受注を保持する。外見・買主の氏名・他作品人物との同一性や指輪を盗み返す展開を追加しない。"
    ],
    "relatedClients": {},
    "people": {
      "q142_kio": {
        "label": "偽宝石職人キオ",
        "status": "connected",
        "entity": "kio",
        "need": "相談卓・面会・返金・契約の4場面へ既存の所在と同行に沿って表示する。"
      },
      "q142_buyer": {
        "label": "指輪の買主",
        "status": "connected",
        "entity": "buyerPerson",
        "need": "面会・返金・修理契約の3場面へ表示し、最初の相談卓には追加しない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q142_kio"
        ],
        "evidence": "キオが鑑定卓へ持参した",
        "reason": "キオ本人が相談卓へ拓本と見積を持ち込んだ行動が明記される。買主は指輪を持って別の場所にいる。",
        "visual": "拓本と見積は相談卓で確認し、指輪の現物は買主の保持を維持する。"
      },
      "buyer": {
        "decision": "person-evidence",
        "people": [
          "q142_kio",
          "q142_buyer"
        ],
        "evidence": "買主はまず金額を確認した。",
        "reason": "贈呈前または贈呈後の説明を買主に行う現場。キオは既存の二経路の実同行者。",
        "visual": "beforeの真偽で本文を分け、買主が自分で指輪の扱いを決める。"
      },
      "refunded": {
        "decision": "person-evidence",
        "people": [
          "q142_kio",
          "q142_buyer"
        ],
        "evidence": "キオが買主へ代金を返し",
        "reason": "返金を行うキオと受領を確認する買主が同席。指輪は買主が持ち続ける。",
        "visual": "到達時とfinish時の確定を分け、買主の手元の指輪を回収しない。"
      },
      "repair_contract": {
        "decision": "person-evidence",
        "people": [
          "q142_kio",
          "q142_buyer"
        ],
        "evidence": "買主とキオが修理工房へ来た。",
        "reason": "工房への旅程でキオと買主が同行し、二人が署名する。",
        "visual": "修理札への署名と依頼finishを区別し、第三者の職人を勝手に追加しない。"
      }
    },
    "next": "全4場面のcast、既存3旅程・8行動・3結末、贈呈前後の条件本文、旧保存・旧受注の保存互換と一回報酬を検証する。次工程はq143。"
  },
  q141:{
    "sourceSha256": "1378d61617429864dfe30d7134dc39671bc97d941b1a05e75ea0b23a7b53ba31",
    "identityNotes": [
      "原稿volume-05のGQ041、初版2場面、第2版7場面・8旅程・11行動・3結末を精読した。楽団長ポルは依頼人だが、現行7場面の本文で同席位置を特定できないため、本人の画像や同行を補わない。",
      "入口で試奏する楽団、洗濯場のサナ、本番会場で演奏する楽団だけを場面に接続する。サナは洗濯場に残り、全旅程のcompanionsは空のまま。楽団は会場の実到着後に独立して移り、旅程の同行者にはしない。",
      "サナの出演拒否と、曲の使用許可musicAllowed・記名許可nameAllowedを別に保持する。既存のperformerAgreed=falseは変更しない。許諾曲を使わない新曲経路、無音の旗で演奏する経路を独立させる。",
      "旗は相談卓から出発時に隊が携行し、楽譜は写本室の出発時に携行する。実会場到着だけで受渡し・演奏・報酬を確定せず、finish時に旗・楽譜を渡す。3結末・既存本文・報酬は変更しない。",
      "物語改訂1→2では全体を旧定義で検証後、楽団の所在のみ追加する。実到着済み3旅程の履歴で会場への移動を復元する。既存のサナ、旗、楽譜、同意旗、進行、旧受注経路を保持する。"
    ],
    "relatedClients": {},
    "people": {
      "q141_band": {
        "label": "祭の楽団",
        "status": "connected",
        "entity": "band",
        "need": "試奏中の入口と、本番へ実到着した3場面へ呼称表示。人数や個人像は未設定。"
      },
      "q141_sana": {
        "label": "洗濯娘サナ",
        "status": "connected",
        "entity": "sana",
        "need": "洗濯場だけで呼称表示。出演拒否後もその場に残し、舞台へ同行させない。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q141_band"
        ],
        "evidence": "楽団の演奏に黙ったまま",
        "reason": "楽団が旗を試奏していることが本文から分かる。依頼人欄のポルをこの場へ同席させる根拠はない。",
        "visual": "演奏中の楽団のみ表示し、旗の無音と洗濯物の音の差を保つ。"
      },
      "sana": {
        "decision": "person-evidence",
        "people": [
          "q141_sana"
        ],
        "evidence": "サナは出演を断ったが",
        "reason": "サナ本人が洗濯場で出演を断り、曲の使用と記名を承諾する。楽団とポルは洗濯場への同行根拠がない。",
        "visual": "サナは洗濯場へ残る。出演拒否を楽曲・記名の拒否へ読み替えない。"
      },
      "score_use": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "出演を断った本人は洗濯場に残る。",
        "reason": "曲の使用範囲に沿って楽譜と演目札を整える場面。サナは本文どおり洗濯場であり、楽団の同席も書かれていない。",
        "visual": "許諾済みの楽譜と記名だけを示す。会場への運搬前である。"
      },
      "performed_use": {
        "decision": "person-evidence",
        "people": [
          "q141_band"
        ],
        "evidence": "楽団へ楽譜と旗を渡した。",
        "reason": "実到着した本番会場で楽団が受渡しの相手になる。サナは出演を拒否しており登場しない。",
        "visual": "楽団の所在は会場到着時に移り、旗と楽譜の保持者はfinishで確定する。"
      },
      "score_new": {
        "decision": "no-person-evidence",
        "people": [],
        "evidence": "今年の新曲を書き上げた。",
        "reason": "新曲の楽譜を仕上げる場面。サナの許諾曲を流用しない。作曲に特定人物が同席する記述はない。",
        "visual": "新曲の楽譜と旗の携行前で、曲の使用許可を勝手に立てない。"
      },
      "performed_new": {
        "decision": "person-evidence",
        "people": [
          "q141_band"
        ],
        "evidence": "楽団へ新曲の楽譜と旗を渡し",
        "reason": "本番会場に到着した楽団への受渡しが明記される。ポルが若手を止めなかった結末の言及だけで本人の同席を確定しない。",
        "visual": "新曲の受渡しはfinishで確定。楽団をサナの同意とは独立して表示する。"
      },
      "performed_silent": {
        "decision": "person-evidence",
        "people": [
          "q141_band"
        ],
        "evidence": "会場で楽団が旗を待っている。",
        "reason": "前年の旗を鳴らさず本番の楽団が演奏する経路であり、会場の奏者は同じ集団と判定する。サナとポルを追加しない。",
        "visual": "会場で演奏する楽団と無音の旗を区別し、結果はfinishで確定する。"
      }
    },
    "next": "サナ・楽団の5場面表示と旧保存互換、3経路の旗・楽譜、許諾、全結末を検証する。次はq142の原稿と全場面の出演監査。"
  },
  q050:{
  "sourceSha256": "5891f875dafbd304f19d0b3f84bc7d088abceb8947fe26b3e91be8cc29dac0a3",
  "identityNotes": [
    "原稿authoring/quests.txtの「止まった終章」、初版4場面、現行11場面・12旅程・16行動・3結末を精読した。記録係テオと時計守の同席・戦闘を補わない。",
    "司書は入口と延長窓口、読者は延長窓口、写本班は照合室の本文に基づく呼称表示とする。全12旅程の同行者は空のまま、司書の初回窓口到着だけを追加する。",
    "物語改訂1→2は旧定義で全体を検証後、3役の所在を補う。司書の所在は完了済みのwarehouse_extension・return_extended_requestの履歴から求め、出発だけでは到着扱いにしない。",
    "原本3種類と写本の所在、先着箱の回収、写本後の延長切替、延長撤回の反復、知識・既存旗・全結末と報酬を保持する。準備・受領・棚への返却・掲示の4本文だけを既存の確定時点へ合わせる。",
    "人物の氏名・容貌・専用画、同行、時計による現実時間・地形・技能の変更は追加しない。"
  ],
  "relatedClients": {},
  "people": {
    "q050_librarian": {
      "label": "閉架を担当する司書",
      "status": "connected",
      "entity": "librarian",
      "need": "入口と申請窓口の動作を表示し、初回の独立した到着だけを記録する。"
    },
    "q050_reader": {
      "label": "未完の二冊を選ぶ読者",
      "status": "connected",
      "entity": "reader",
      "need": "二冊を選ぶ申請場面だけに表示する。"
    },
    "q050_copyCrew": {
      "label": "写本班",
      "status": "connected",
      "entity": "copyCrew",
      "need": "照合室の写本場面だけに集団名を表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q050_librarian"
      ],
      "evidence": "終業の鐘が近い。",
      "reason": "司書が本を閉じて箱に入れる動作が明記される。依頼人テオや時計守は同席させない。",
      "visual": "司書の初期所在だけを表示し、時計を止める操作を戦闘へ置換しない。"
    },
    "warehouse": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "箱は焼却炉でなく、別棟の棚へ置かれた。",
      "reason": "箱の到着先と搬送制度を確認する場面で、特定の受領担当者の同席は書かれていない。",
      "visual": "一箱目は実到着時にwarehouseへ移り、他の原本は元の棚に残る。"
    },
    "requests": {
      "decision": "person-evidence",
      "people": [
        "q050_reader",
        "q050_librarian"
      ],
      "evidence": "読者は未完の二冊を選び、司書は残る本を搬送札へ載せた。",
      "reason": "二冊を選ぶ読者と搬送札へ記す司書の動作が明記される。司書は初回の実到着時に窓口へ独立して到着し、全旅程の同行者は空のまま。",
      "visual": "申請と延長確定を分ける。撤回後の再申請でも司書を棚から連れ直さない。"
    },
    "copies": {
      "decision": "person-evidence",
      "people": [
        "q050_copyCrew"
      ],
      "evidence": "写本班が分担し、一箱ずつ照合した。",
      "reason": "写本班が分担して照合する動作が明記される。班の人数は定めない。",
      "visual": "原本3種類は実到着時に照合室へ渡りcopiedが成立する。写本は照合室に残る。"
    },
    "prepare_copies": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "閉架の棚へ戻り、写本班へ渡す原本を確かめた。",
      "reason": "写本班へ渡す原本の確認であり、班の同席は書かれていない。入口と同じ場所でも司書を追加表示しない。",
      "visual": "未完の二冊を含めて運ぶ。直接写本を選んだ経路に延長撤回を既成事実として追加しない。"
    },
    "fetch_box": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "別倉の受領棚を確認する。",
      "reason": "先着した箱を確認する場面。特定の受領担当者や写本班の同席は書かれていない。",
      "visual": "先着箱は次の出発時に回収し、既に携行している箱を二重取得しない。"
    },
    "closed": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "全ての原本を携えて別倉へ着いた。",
      "reason": "原本の受領を確かめる場面で、特定の受領担当者は示されない。写本班は照合室に残る。",
      "visual": "到着だけでは原本を渡さず、finishで原本3種類の受領と一回報酬を確定する。"
    },
    "select": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "閉架の棚へ戻り、未完の二冊を延長分として分ける。",
      "reason": "棚で延長分を分ける作業。申請窓口の読者と司書が同行する根拠はない。",
      "visual": "未完の二冊をentryに残し、通常分だけを別倉へ運ぶ。"
    },
    "return_extended": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "原本を携えて閉架の棚へ戻った。",
      "reason": "原本を携えて棚へ戻る場面で、申請窓口の読者と司書を同席させる根拠はない。",
      "visual": "到着時はpartyが原本を保持し、次のrequestの出発時にentryへ戻す。"
    },
    "delivered": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "通常分の受領を確認した。",
      "reason": "通常分の受領確認と掲示への準備。特定の人物は示されない。",
      "visual": "通常分の実到着でextendedが成立する。掲示と報酬はまだ確定しない。"
    },
    "posted": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "通常分の移送先と、延長して棚に残る二冊を書庫受付へ掲示する。",
      "reason": "移送先と二冊の掲示を行う場面。司書・読者・写本班の同席は示されない。",
      "visual": "掲示場所への到着だけでは完了せず、finishでpostedと報酬を確定する。"
    }
  },
  "next": "3役・3場面の人物表示、新旧保存、原本の運搬・受領、延長撤回の反復と3結末を検証する。次はq141「音の出ない優勝旗」の原稿・全場面の出演監査。"
},
  q049:{
  "sourceSha256": "871d8d19e936ad1a11443293bb113129d3f635c67b5a4cbf63bf6cfbb550ef3c",
  "identityNotes": [
    "原稿authoring/quests.txtの「忘却の栞」、初版3場面、現行6場面・5旅程・10行動・3結末を精読した。原稿の忘却の番人との戦闘を現行経路へ補わない。",
    "依頼人は探検家のルウ。既存person luuの初期所在と全5旅程の実同行に従い、6場面へ呼称表示する。同名の弟子戦士ルウなどへ統合せず、年齢・性別・容貌・専用画や窓口の特定担当者を追加しない。",
    "栞の封印は依頼内の機密と道順を扱う。物理的な帰路、操作、習得技能、他の依頼の知識を消さない。別紙化separateMapと壁の見取図の写しmapCopyを同じ保持物にしない。",
    "文書を置く3経路ではdocumentはentryのまま、写しをmapで携行して窓口のfinishで渡す。封印範囲を修正する経路ではdocumentを出発時に携行し、窓口のfinishで渡してreportedを確定する。帰着だけでは報酬を出さない。",
    "本文・既存の所在・旗・知識・全旅程・全結末・一回報酬と物語改訂1を保持する。新旧保存の全段階、途中の帰還印・敗北救助、旧受注3場面と5直接経路を検証する。"
  ],
  "relatedClients": {},
  "people": {
    "q049_luu": {
      "label": "探検家ルウ",
      "status": "connected",
      "entity": "luu",
      "need": "既存luuの所在と全5旅程の実同行に従い、全6場面へ呼称表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q049_luu"
      ],
      "evidence": "栞を挟んだ直後、帰りの道が思い出せなくなった。",
      "reason": "既存person luuの初期所在がentryで、以後の全旅程に同行する。本文の経験主体を一人に限定せず、同行者の継続した同席を表示する。",
      "visual": "部屋番号と物理的な帰路を残し、記憶の封印を移動不能へ拡張しない。"
    },
    "scope": {
      "decision": "person-evidence",
      "people": [
        "q049_luu"
      ],
      "evidence": "道を読み直せた。",
      "reason": "栞を一時外して同じ現場で確認する場面。既存luuはentryに留まり、離脱する行動はない。",
      "visual": "封印範囲の知識獲得と、まだ行っていない別紙化を分ける。"
    },
    "test": {
      "decision": "person-evidence",
      "people": [
        "q049_luu"
      ],
      "evidence": "栞を戻しても別紙の道順は読める。",
      "reason": "既存luuと同じ現場で別紙の道順を試す場面。ここから文書の携行か、文書を残す経路かを選ぶ。",
      "visual": "separateMapの成立を窓口への報告・受渡しと同一視しない。"
    },
    "map": {
      "decision": "person-evidence",
      "people": [
        "q049_luu"
      ],
      "evidence": "文書を元の保管場所へ残し、壁の見取図を別紙へ写した。",
      "reason": "entry_map・scope_leave・test_undoのいずれもluuが実同行する。出発前の確認や別紙化の有無を保持する。",
      "visual": "文書はentryに残り、壁の写しは次の出発時に携行する。"
    },
    "returned": {
      "decision": "person-evidence",
      "people": [
        "q049_luu"
      ],
      "evidence": "ルウと帰着し、道順の写しを示す。",
      "reason": "map_returnで実同行したルウだけを表示する。本文で特定されない窓口の担当者は補わない。",
      "visual": "帰着時は写しをpartyが保持し、finishでregistryへ受け渡す。文書は持ち出さない。"
    },
    "reported": {
      "decision": "person-evidence",
      "people": [
        "q049_luu"
      ],
      "evidence": "別紙の道順で帰着し、機密だけを封じた文書と封印範囲の修正を窓口へ渡す。",
      "reason": "test_returnでluuが実同行し、隊と同じ窓口へ到着する。本文に特定されない受領担当者を追加しない。",
      "visual": "到着とfinishによる文書受渡し・reported・報酬を分離する。"
    }
  },
  "next": "ルウの6場面表示、5旅程、2種類の携行と受渡し、帰還印・敗北救助による旅程中断、3結末と新旧保存を検証する。次はq050「止まった終章」の原稿・全場面の出演監査。"
},
  q048:{
  "sourceSha256": "bd18fa8832c7946dd1b632a82303eb2f8286337899e3a9230257747064236649",
  "identityNotes": [
    "原稿authoring/quests.txtの「眠る校正者」、初版3場面、現行7場面・8旅程・12行動・3結末を精読した。原稿の自動筆の精との戦闘を現行経路へ補わない。",
    "校正者・原稿の依頼人・既存の交代者teamを3役に分ける。受付の写本師アリと原稿の依頼人の同一性は確定せず、氏名・年齢・性別・容貌・専用画や交代者の人数を追加しない。",
    "校正者は校正台に残る。依頼人は入口、翌朝の写本室、契約窓口で応対し、本文の時点に沿って独立に所在を更新する。隊の旅程へ同行させない。交代者だけがteam_escortで実同行する。",
    "再校正は一回だけで、旗repeatedは出発時でなく実到着時。契約窓口への到着時の知識・署名と、校正台のfinishによる封印を区別する。翌朝を現実時間の待機に置き換えない。",
    "本文・全8旅程・既存の旗と所在・3結末・一回報酬を保持する。物語改訂1→2では旧保存全体を旧定義で検証後、固定校正者と到着済みの行動履歴に基づく依頼人の所在だけを補う。旧受注3場面と直接経路へ新しい人物表示・実移動を混入させない。"
  ],
  "relatedClients": {
    "q043": "写本師のアリ"
  },
  "people": {
    "q048_proofreader": {
      "label": "校正者",
      "status": "connected",
      "entity": "proofreader",
      "need": "校正台の固定所在を補い、入口の発言場面だけに呼称表示する。"
    },
    "q048_manuscriptClient": {
      "label": "原稿の依頼人",
      "status": "connected",
      "entity": "manuscriptClient",
      "need": "入口・翌朝の写本室・契約窓口の3場面へ独立した所在に従って呼称表示する。"
    },
    "q048_team": {
      "label": "交代の校正者たち",
      "status": "connected",
      "entity": "team",
      "need": "既存teamの合流と実同行後の作業へ呼称表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q048_proofreader",
        "q048_manuscriptClient"
      ],
      "evidence": "校正者は最後の誤字を示す。",
      "reason": "校正者本人の発言と、新しい紙束を持つ依頼人の同席が明記される。写本師アリとの同一性を確定しない。",
      "visual": "最後の一字と新しい紙束の対立を保ち、校了や契約終了を先取りしない。"
    },
    "morning": {
      "decision": "person-evidence",
      "people": [
        "q048_manuscriptClient"
      ],
      "evidence": "依頼人が「終わると修正を頼めない」と筆を隠す。",
      "reason": "翌朝の写本室で応対する依頼人だけを表示する。再校正の往復中も本人は写本室に残る。",
      "visual": "初回と一回だけの再校正後を区別し、追加口の閉鎖を先取りしない。"
    },
    "final": {
      "decision": "person-evidence",
      "people": [
        "q048_manuscriptClient"
      ],
      "evidence": "依頼人が新規追加を別契約に分けると署名した。",
      "reason": "契約窓口で署名する依頼人。本人の到着を記録し、隊の旅程の同行者には追加しない。",
      "visual": "署名と校正台での最終稿の封印を別の段階として扱う。"
    },
    "again": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "校正台へ戻り、追加された一字を直した。",
      "reason": "隊が校正台へ戻る場面。本文は追加された一字への作業だけを述べ、校正者の再度の応対や依頼人の同行を明記しない。",
      "visual": "同じ場所だけを根拠に人物を表示せず、repeatedは実到着時に設定する。"
    },
    "sealed": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "新規追加を別契約にした署名を校正台へ戻し、",
      "reason": "署名した文書を持ち帰る場面であり、依頼人本人の同行ではない。校正者の同席表示も本文に補わない。",
      "visual": "到着とfinishによる追加口閉鎖・封印・報酬確定を分離する。"
    },
    "team": {
      "decision": "person-evidence",
      "people": [
        "q048_team"
      ],
      "evidence": "写本室で交代の校正者を集めた。",
      "reason": "既存group teamと合流する場面。直接・翌朝から・締切撤回後の経路を保ち、依頼人の所在だけで同席を補わない。",
      "visual": "人数や代表者を補わず、これから校正台へ同行する段階を示す。"
    },
    "team_work": {
      "decision": "person-evidence",
      "people": [
        "q048_team"
      ],
      "evidence": "交代者が校正台へ到着し、",
      "reason": "team_escortで実同行した交代者だけを表示する。元の校正者や依頼人は同じ場所への所在だけで同席させない。",
      "visual": "実到着とfinishでの分担完了・一晩の校了・報酬を区別する。"
    }
  },
  "next": "3役の表示、7場面・8旅程・12行動、再校正一回、独立した依頼人の所在、交代者同行、3結末と新旧保存を検証する。次はq049「忘却の栞」の原稿・全場面の出演監査。"
},
  q047:{
  "sourceSha256": "9f7ac058729cf62eedf7ea0b4fc06548880ad8d88380b5f2e71ba3f4f605c918",
  "identityNotes": [
    "原稿authoring/quests.txtの「一頁の戦争」、初版4場面、現行8場面・9旅程・13行動・3結末を精読した。原稿の軍旗の亡霊との戦闘を現行経路へ追加しない。",
    "各国の記録係と共同庫の二人の受領人は別の役として表示する。歴史家オミの現場同席、氏名・性別・容貌・専用画は補わない。",
    "サロメの出張記録室とオッドランド交易市の滞在先は実際の訪問先であり、戦史の二国の国名や戦争年代を確定しない。本編最終盤の侵攻へ結び付けない。",
    "全9旅程は隊だけが移動する。原本の出発時の携行、共同庫での二人の受領、二つの記録室への配送を区別し、本文・既存の旗・保持者・一回報酬を保持する。",
    "物語改訂1→2では旧保存全体を旧定義で検証してから、記録係のhomeClerkAt=homeとotherClerkAt=otherだけを補う。旧受注4場面と直接結末には追加の人物表示や旅程を混入させない。"
  ],
  "relatedClients": {},
  "people": {
    "q047_homeClerk": {
      "label": "依頼国の記録係",
      "status": "connected",
      "entity": "homeClerk",
      "need": "サロメの出張記録室に固定所在を補い、照会・原本返却・写し配送の3場面に呼称表示する。"
    },
    "q047_otherClerk": {
      "label": "相手国の記録係",
      "status": "connected",
      "entity": "otherClerk",
      "need": "交易市の記録室に固定所在を補い、照会・写し配送の2場面に呼称表示する。"
    },
    "q047_homeRecipient": {
      "label": "依頼国の受領人",
      "status": "connected",
      "entity": "homeRecipient",
      "need": "既存homeRecipientを共同庫の受領と、同じ面会から併記へ進んだ場面に呼称表示する。"
    },
    "q047_otherRecipient": {
      "label": "相手国の受領人",
      "status": "connected",
      "entity": "otherRecipient",
      "need": "既存otherRecipientを共同庫の受領と、同じ面会から併記へ進んだ場面に呼称表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "依頼国は自国の頁だけ戻すよう求めた。",
      "reason": "依頼内容への言及だけでは依頼人・記録係・受領人の現場同席を示さない。歴史家オミや軍旗の亡霊を追加しない。",
      "visual": "入れ替わった二頁と史書を分け、出張記録室への返却や写しの作成を先取りしない。"
    },
    "home": {
      "decision": "person-evidence",
      "people": [
        "q047_homeClerk"
      ],
      "evidence": "記録係は勝利と読んだが、頁の末尾には相手国への撤退条件がある。",
      "reason": "出張記録室で頁を読む依頼国の記録係。共同庫の受領人とは役割を分け、照会後は記録室に残す。",
      "visual": "戦史の勝利記述と末尾の撤退条件を分け、相手国の記録係を同席させない。"
    },
    "other": {
      "decision": "person-evidence",
      "people": [
        "q047_otherClerk"
      ],
      "evidence": "相手国の係は、自国の頁にも勝利とあることを隠さなかった。",
      "reason": "交易市に滞在する相手国の記録係。直接訪問と依頼国経由の訪問の両方で同じ役を表示する。滞在国から史書の国名を推定しない。",
      "visual": "二つの勝利記述と撤退条件を分け、照会到着時の知識獲得を併記・配送の完了と混同しない。"
    },
    "vault": {
      "decision": "person-evidence",
      "people": [
        "q047_homeRecipient",
        "q047_otherRecipient"
      ],
      "evidence": "双方から受領人が来た。",
      "reason": "共同庫へ来た二国それぞれの既存受領人。各記録室の記録係と同定せず、3種類の照会経路からの到着で同じ2役を表示する。",
      "visual": "原本の共同保管と二部の写しを分け、deliverで確定する受領を到着だけで完了済みにしない。"
    },
    "returned": {
      "decision": "person-evidence",
      "people": [
        "q047_homeClerk"
      ],
      "evidence": "依頼国に都合のよい頁だけを記録係へ戻した。",
      "reason": "入口から原本を携行して出張記録室へ戻る相手は依頼国の記録係。既存のpagesの引渡しと報酬はfinishで確定する。",
      "visual": "他方への照会をしていない経路であることを保ち、写しの共同受領や双方への配送を補わない。"
    },
    "parallel": {
      "decision": "person-evidence",
      "people": [
        "q047_homeRecipient",
        "q047_otherRecipient"
      ],
      "evidence": "同じ写しを二つ用意し、各記録係へ運ぶ。",
      "reason": "vault_publishで受領人との面会を続けた場合だけ2役を表示する。other_parallelで直接併記した経路は同じ共同庫でも受領人の同席を補わない。各記録係は配送先に残る。",
      "visual": "併記と二部の写しの作成を、共同庫での受領や記録室への配送完了と分ける。"
    },
    "home_delivered": {
      "decision": "person-evidence",
      "people": [
        "q047_homeClerk"
      ],
      "evidence": "依頼国の記録係が同じ内容の写しを受け取った。",
      "reason": "依頼国の記録室へ到着し、最初の写しを受け取る記録係。共同庫の受領人は同行せず、他方の写しは隊がまだ保持する。",
      "visual": "共同庫に残した原本、依頼国へ到着した写し、隊が保持する相手国の写しを分ける。"
    },
    "other_delivered": {
      "decision": "person-evidence",
      "people": [
        "q047_otherClerk"
      ],
      "evidence": "相手国の記録係も同じ写しを受け取った。",
      "reason": "交易市へ実移動してもう一部の写しを受け取る相手国の記録係。到着時に写しを渡し、両方への配送完了と報酬はfinishで確定する。",
      "visual": "相手国への写しの到着と最終確認を分け、原本の奪い合いの停止だけの結末と混同しない。"
    }
  },
  "next": "記録係と共同庫の受領人の表示、8場面・9旅程・13行動、越境途中の保存、原本と写しの受渡し、3結末と旧受注経路を検証する。次はq048「眠る校正者」の原稿・全場面の出演監査。"
},
  q046:{
  "sourceSha256": "6961725d362141cfda10959d2a4ce109f70c957015c0779c3cb6769493755a83",
  "identityNotes": [
    "原稿authoring/quests.txtの「迷子の索引」、初版4場面、現行5場面・7旅程・3結末を精読した。原稿の索引の番人との戦闘は現行経路へ追加しない。",
    "既存person readerを一人の読者として呼称表示する。司書シフとは別の役であり、氏名・性別・年齢・容貌・専用画を補わない。",
    "全7旅程で読者が実同行し、雨・川・渡しの旧書名札を巡って最初の棚へ戻る。途中で出口札だけを足す3経路は読者と階段へ戻るが、索引の循環そのものは直さない。",
    "本文・物語改訂1・旗の設定時点・旅程・報酬・保存値を保持する。現場接続前の旧受注4場面と直接結末・反復経路には、新しい人物表示や階段までの旅程を混入させない。"
  ],
  "relatedClients": {},
  "people": {
    "q046_reader": {
      "label": "索引をたどる読者",
      "status": "connected",
      "entity": "reader",
      "need": "既存readerの所在と実同行に従い、入口・旧書名の三棚・出口の階段へ呼称表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q046_reader"
      ],
      "evidence": "探す本の索引は「雨の年」へ案内する。",
      "reason": "原稿の迷子となった読者は既存readerとしてentryに所在し、索引をたどると隊と実同行する。司書シフを入口へ同席させない。",
      "visual": "入口の索引と読者を分け、三冊の対応表や出口への帰着を先取りしない。"
    },
    "rain": {
      "decision": "person-evidence",
      "people": [
        "q046_reader"
      ],
      "evidence": "「雨の年」は「川の暦」に改題された、と棚札にある。",
      "reason": "entry_indexまたはferry_loopで雨の棚へ実同行した同じ読者。初回と再訪で別人を作らず、雨の棚を読んだ旗は次の棚への到着時に確定する。",
      "visual": "旧書名の札と読者を分け、雨から川へ進む案内と階段への出口札を区別する。"
    },
    "river": {
      "decision": "person-evidence",
      "people": [
        "q046_reader"
      ],
      "evidence": "「川の暦」の札は「渡し守の記録」を指す。",
      "reason": "rain_riverで川の棚へ実同行した読者。初回と反復後の所在を同じreaderで保持する。",
      "visual": "川から渡し守へ向く旧書名札、追加する出口札、読者を分ける。ここでは三冊の対応表は未作成。"
    },
    "ferry": {
      "decision": "person-evidence",
      "people": [
        "q046_reader"
      ],
      "evidence": "三冊そのものはここに揃っている。",
      "reason": "river_ferryで渡しの棚へ実同行した読者。ここで循環の原因を知ることと、linkで対応表を作ることは別であり、loopでは再び雨の棚へ同行する。",
      "visual": "三冊の扉頁・旧書名札・読者を分け、対応表を結ぶ前に循環が解消したように描かない。"
    },
    "guided": {
      "decision": "person-evidence",
      "people": [
        "q046_reader"
      ],
      "evidence": "追加した出口札をたどり、読者と階段へ戻った。",
      "reason": "雨・川・渡しのどこからでも、追加した出口札をたどって読者と実際に階段へ戻る。案内到着後も索引の循環は残り、依頼完了と報酬はfinishで確定する。",
      "visual": "階段へ戻った読者と出口札を表示し、三冊の対応表の完成や目的の本への到達と混同しない。"
    }
  },
  "next": "読者の5場面と全7旅程、繰り返しの同行・知識・旗、3か所からの出口と一回報酬、新旧保存を検証する。次はq047「一頁の戦争」の原稿・全場面の出演監査。"
},
  q045:{
   sourceSha256:'49519bd8303e258ccbc397d734b6cf47221a63b0ded5f2ca09c603950b044a87',
   identityNotes:[
    '原稿authoring/quests.txtの「白紙の相続」、初版q045、現行4場面・4旅程・5経路・3結末を精読した。原稿の白紙を守る霊との戦闘は現行経路へ追加しない。',
    '相続人は既存group heirsの一集団として呼称表示する。人数・代表者・氏名・容貌を補わず、代書人サキや探している署名の証人を同席させない。',
    '4旅程はいずれも相続人の実同行を保つ。原稿の出発時の携行と、議事録または保管の確定時の引渡しを分け、協議の開始を配分への合意と同一視しない。',
    '本文・物語改訂1・旅程・報酬・保存値を保持する。現場接続前の旧受注3場面と直接経路へ人物表示や追加旅程を混入させない。'
   ],
   relatedClients:{},
   people:{q045_heirs:{label:'相続人たち',status:'connected',entity:'heirs',need:'既存の集団を現場・協議室・保管窓口の4場面へ呼称表示し、実同行と所在に従う。'}},
   scenes:{
    entry:{decision:'person-evidence',people:['q045_heirs'],evidence:'相続人は白紙を囲んでいる。',reason:'相続人の集団が現場で白紙を囲む。既存heirsを一つの呼称で表示し、人数や代表者を補わない。',visual:'白紙、火鉢、紙の白い端、集団を分け、筆跡だけで正式な合意があるように見せない。'},
    draft:{decision:'person-evidence',people:['q045_heirs'],evidence:'端に仮契約用の墨が戻ったが、署名欄は空白のままだ。',reason:'紙を冷やして調べる同じ現場。相続人は退場しておらずheirsAtはentry。協議または保管への同行開始まではここに留まる。',visual:'戻る仮契約用の墨と空白の署名欄を区別する。筆跡の復元を同意や正式な遺言の成立として描かない。'},
    conference:{decision:'person-evidence',people:['q045_heirs'],evidence:'相続人は配分にまだ合意していない。',reason:'draft_gatherで協議室へ実同行した相続人を表示する。全員の同意はこの紙を成立した遺言と扱わないことだけで、配分への合意ではない。',visual:'相続人の協議と未成立の原稿を分ける。議事録の確定前は原稿を隊が保持し、配分完了を先取りしない。'},
    deposited:{decision:'person-evidence',people:['q045_heirs'],evidence:'保管窓口で費用を聞き、財産の受領を確かめる。',reason:'現場から直接、冷却後、協議後の3経路すべてで相続人が実同行する。窓口の存在から特定の担当者・サキ・署名の証人を追加しない。heldと原稿の引渡しはfinishで確定する。',visual:'財産の一時保管、未成立の文書、今後の証人確認を分ける。保管への到着を正式な相続成立や証人発見と扱わない。'}
   },
   next:'相続人の4場面と実同行、全4旅程・5経路・3結末、原稿の携行と引渡し、新旧保存を検証する。次はq046「迷子の索引」の原稿・全場面の出演監査。'
  },
  q044:{
  "sourceSha256": "23c6e848a87776e541e3086f7d0a0b4d3d07fbde5efdb1fa93952ab4edf9a18b",
  "identityNotes": [
    "原稿authoring/quests.txtの「未来の訃報」、初版q044、現行7場面・8旅程・3結末を精読した。原稿の配達霊戦を現行経路へ追加しない。",
    "新聞係ユズと訃報に名のある本人は別の役。既存subjectのperson→transit→refugeだけを使い、生活市と宿の4場面へ呼称表示する。氏名・容貌は追加しない。",
    "避難・署名した申立の提出・原本公開と審査要求は別状態として保持する。本文・全選択・全旅程・報酬・物語改訂1と保存内容を変えない。",
    "現場接続前に受注した保存の3場面と直接経路を保持し、旧待機本文へ人物表示や新旅程を混入させない。"
  ],
  "relatedClients": {},
  "people": {
    "q044_subject": {
      "label": "訃報に名のある本人",
      "status": "connected",
      "entity": "subject",
      "need": "生活市と実到着した避難先だけへ呼称表示する。署名後も本人を宿に残す。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "明日の日付の訃報が届いた。紙に名のある人は、今も市場で働いている。",
      "reason": "本人は生活市にいて、隊のいる書庫の現場には同席しない。依頼人欄や結末への言及だけからユズや配達霊を追加しない。",
      "visual": "訃報の原本、執行順・締切・処刑課の印、生活市、本人が選んだ宿、審査窓口を区別する。避難・提出・審査の完了を絵だけで先取りしない。"
    },
    "safe": {
      "decision": "person-evidence",
      "people": [
        "q044_subject"
      ],
      "evidence": "本人は今夜だけ別の宿へ移ると決めた。紙の裏には異議申立の締切と処刑課の印がある。",
      "reason": "生活市で本人と会う。既存subjectを表示し、宿への実同行が始まるまではpersonに留める。",
      "visual": "訃報の原本、執行順・締切・処刑課の印、生活市、本人が選んだ宿、審査窓口を区別する。避難・提出・審査の完了を絵だけで先取りしない。"
    },
    "office": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "窓口は予定を予言と呼んでいた。原本を公にすれば、執行前の審査を求められる。",
      "reason": "窓口の過去の説明はあるが特定担当者の同席は明示されない。本人は生活市または避難先に残り、窓口へ自動同行しない。",
      "visual": "訃報の原本、執行順・締切・処刑課の印、生活市、本人が選んだ宿、審査窓口を区別する。避難・提出・審査の完了を絵だけで先取りしない。"
    },
    "escaped": {
      "decision": "person-evidence",
      "people": [
        "q044_subject"
      ],
      "evidence": "本人が選んだ別の宿へ送り届ける。避難を審査の完了とは扱わない。",
      "reason": "safe_escapeの実到着で本人はrefugeにいる。protectedは既存どおりfinishで確定し、避難だけの完了を審査要求と扱わない。",
      "visual": "訃報の原本、執行順・締切・処刑課の印、生活市、本人が選んだ宿、審査窓口を区別する。避難・提出・審査の完了を絵だけで先取りしない。"
    },
    "protected": {
      "decision": "person-evidence",
      "people": [
        "q044_subject"
      ],
      "evidence": "本人を宿へ送り、安全を確かめて署名を受け取った。窓口へ審査を請求する。",
      "reason": "safe_appealの実到着で本人が宿へ入りprotectedが立つ。次の隊だけの移動で本人を連れ出さず、appealedは窓口への到着時に確定する。",
      "visual": "訃報の原本、執行順・締切・処刑課の印、生活市、本人が選んだ宿、審査窓口を区別する。避難・提出・審査の完了を絵だけで先取りしない。"
    },
    "locate": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "本人がまだ生活市にいるか、既に宿へ避難したかを確かめた。",
      "reason": "隊は窓口で所在を確認する段階。subjectAtに応じて生活市または宿への選択だけを有効にし、本人をこの場面へ表示しない。",
      "visual": "訃報の原本、執行順・締切・処刑課の印、生活市、本人が選んだ宿、審査窓口を区別する。避難・提出・審査の完了を絵だけで先取りしない。"
    },
    "safe_refuge": {
      "decision": "person-evidence",
      "people": [
        "q044_subject"
      ],
      "evidence": "本人は署名した申立の扱いを確かめた。今夜はこの宿に留まる。",
      "reason": "窓口から宿へ再訪して本人と会う。本人はrefugeに留まり、leaveでは避難の結末、appealでは隊だけが窓口へ戻る。再訪でも複製や市場への巻戻しをしない。",
      "visual": "訃報の原本、執行順・締切・処刑課の印、生活市、本人が選んだ宿、審査窓口を区別する。避難・提出・審査の完了を絵だけで先取りしない。"
    }
  },
  "next": "本人の4場面と窓口での非表示、実同行と所在による再訪先、避難・申立・審査要求、全8旅程・3結末、新旧保存を検証する。次はq045「白紙の相続」の原稿・全場面の出演監査。"
},
  q043:{
  "sourceSha256": "94b139194827cb38cd180def557167d034952c517e8adc9f9c1f56be85f5e944",
  "identityNotes": [
    "原稿authoring/quests.txtの「墨を食う火」、初版q043と現行全6場面・5旅程・6経路・3結末を精読した。原稿の火の精との戦闘を現行経路へ戻さない。",
    "依頼人は写本師のアリ。現場の本文は隊・薬剤・文字・控えの状態と作業を示す。結末のアリへの言及や共通のfinish文言から現場への同席を補わない。6場面すべて特定人物の同席根拠なしとして登録し、人物・cast・画像は追加しない。",
    "本文・配布データ・物語改訂1・全旅程・報酬・既存保存を変更しない。保存薬の停止前後による条件付き本文と復元不可、控えの出発時の携行とfinish時の引渡しを検証する。",
    "現場接続前に受注した保存は初版由来の2場面・6経路を保持する。現行の5旅程や人物を旧受注経路へ追加しない。"
  ],
  "relatedClients": {},
  "people": {},
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "安い墨の追記だけが青く光る。保存薬の噴霧はまだ動いている。",
      "reason": "隊が青く光る追記と噴霧を調べる。依頼人アリの同席・発言はなく、薬剤の反応光を火の精の出演と扱わない。",
      "visual": "光る安墨の追記・残る赤字・保存薬の噴霧弁・別室の控えを区別する。人物や火の精を新設せず、失った追記を無傷の控えとして表示しない。"
    },
    "restore": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "写している間に別室へも薬が回り、控えの追記が消えた。今弁を止めても、その文字は戻らない。",
      "reason": "薬剤を先に止めた場合と、先に写して控えの追記を失った場合の本文を両方精読した。どちらも隊による状態確認であり、アリや写本係の同席は明記されていない。失った追記を戻す選択は無効のままにする。",
      "visual": "光る安墨の追記・残る赤字・保存薬の噴霧弁・別室の控えを区別する。人物や火の精を新設せず、失った追記を無傷の控えとして表示しない。"
    },
    "valve": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "噴霧弁の前へ来た。ここで止めれば、別室の控えへ薬が回るのを防げる。",
      "reason": "隊が噴霧弁に到達して停止を選ぶ。管理人や薬剤担当者は登場しない。既存のstoppedは元の棚への到着時に確定する。",
      "visual": "光る安墨の追記・残る赤字・保存薬の噴霧弁・別室の控えを区別する。人物や火の精を新設せず、失った追記を無傷の控えとして表示しない。"
    },
    "backup": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "薬が届く前に残った控えを照合し、乾いた箱へ収めた。元の棚へ運ぶ。",
      "reason": "隊が無傷の控えを照合して持ち出す。照合室という施設名から写本師や受付係を補わない。控えはcarryの出発時までcopyに留まる。",
      "visual": "光る安墨の追記・残る赤字・保存薬の噴霧弁・別室の控えを区別する。人物や火の精を新設せず、失った追記を無傷の控えとして表示しない。"
    },
    "restored": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "無傷の控えと照合して追記を戻す。消えた内容を推測で埋めてはいない。",
      "reason": "隊が持ち帰った控えと照合する場面。結末文にはアリの後日行為があるが、この場面で本人へ渡すとは書かれていない。共通のfinish文言の「相手」から固有の役を作らない。控えの引渡しとrestoredはfinish時に確定する。",
      "visual": "光る安墨の追記・残る赤字・保存薬の噴霧弁・別室の控えを区別する。人物や火の精を新設せず、失った追記を無傷の控えとして表示しない。"
    },
    "blanks": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "読める内容を控えの照合室へ残し、失われた部分を空欄として明記する。薬が回った後の追記は復元しない。",
      "reason": "隊が読める部分を照合室へ残し、空欄を明記する。次の読者への説明は結末の帰結で、現在の同席者を示さない。先に停止した経路と追記を失った経路を区別し、blanksをlostやrestoredと同一視しない。",
      "visual": "光る安墨の追記・残る赤字・保存薬の噴霧弁・別室の控えを区別する。人物や火の精を新設せず、失った追記を無傷の控えとして表示しない。"
    }
  },
  "next": "全6場面の人物なし、停止前後の本文と復元禁止、全5旅程・6経路・3結末と控えの保持者、新旧保存を検証する。次はq044「未来の訃報」の原稿・全場面の出演監査。"
},
  q042:{
  "sourceSha256": "6e811143ba6e547a05bac73478bd825010b8f5c665fed80724d13568725feb6d",
  "identityNotes": [
    "原稿authoring/quests.txtの「砂時計の残業」、初版q042と現行全9場面・8旅程・3結末を精読した。原稿の時計の番獣戦は現行経路へ追加しない。",
    "依頼人は記録係のテオ。疲れた職人・管理者・交代者たちとは同定せず、依頼人欄から同席を補わない。",
    "職人と管理者の所在を作業室へ固定し、交代者は既存の実同行だけを用いる。砂の検査は直接採取と管理者の前での検査を条件付き表示で区別する。",
    "本文・全旅程・6経路・3結末・報酬と既存の旗のタイミングを保持する。物語改訂1→2では検証済み保存に2役の所在だけを補い、受注済み旧経路も維持する。"
  ],
  "relatedClients": {},
  "people": {
    "q042_craftsperson": {
      "label": "疲れた職人",
      "status": "connected",
      "entity": "craftsperson",
      "need": "入口の発言に沿って呼称表示する。作業室に留める。"
    },
    "q042_manager": {
      "label": "砂時計の管理者",
      "status": "connected",
      "entity": "manager",
      "need": "作業室での応答、本人の前の検査、記録受領と契約へ表示する。"
    },
    "q042_reliefCrew": {
      "label": "交代者たち",
      "status": "connected",
      "entity": "reliefCrew",
      "need": "休息棚と実同行後の作業室へ人数を固定しない呼称で表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q042_craftsperson"
      ],
      "evidence": "砂は細く落ち続ける。疲れた職人は「まだ上の砂が残る」と手を止められない。",
      "reason": "手を止められない職人の発言を表示する。依頼人テオと管理者の同席は入口本文にない。",
      "visual": "作業室・外時計・休息棚を区別する。湿った砂・乾いた砂・記録・鐘を人物化せず、契約や交代の完了を先取りしない。"
    },
    "shift": {
      "decision": "person-evidence",
      "people": [
        "q042_manager"
      ],
      "evidence": "外では交代時刻を過ぎている。管理者は砂時計の方を指した。",
      "reason": "外の時刻を告げると砂時計を指す管理者本人が応答する。職人の所在だけから表示を追加しない。",
      "visual": "作業室・外時計・休息棚を区別する。湿った砂・乾いた砂・記録・鐘を人物化せず、契約や交代の完了を先取りしない。"
    },
    "sand": {
      "decision": "person-evidence",
      "people": [
        "q042_manager"
      ],
      "evidence": "乾いた砂だけが滞らずに落ちた。管理者の予備袋は湿っている。管理者が湿った砂を使い、交代時刻を遅らせている。",
      "reason": "shift_sandで管理者の前で試すと選んだ経路だけ、管理者を条件付きで表示する。入口から直接砂を採った経路は予備袋への言及であり、同席の証拠にしない。",
      "visual": "作業室・外時計・休息棚を区別する。湿った砂・乾いた砂・記録・鐘を人物化せず、契約や交代の完了を先取りしない。"
    },
    "outside": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "通りの時計を確かめると、交代時刻を過ぎていた。作業室へ時刻を伝える。",
      "reason": "隊が通りの時計を確かめる。職人と管理者は作業室、交代者は休息棚に残る。",
      "visual": "作業室・外時計・休息棚を区別する。湿った砂・乾いた砂・記録・鐘を人物化せず、契約や交代の完了を先取りしない。"
    },
    "record_clock": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "乾いた砂で測った長さを外時計と照合し、超過した労働時間を記録した。交代者を呼びに行く。",
      "reason": "隊が外時計と照合して記録する。記録を見る交代者と受取人の管理者を先に同席させない。",
      "visual": "作業室・外時計・休息棚を区別する。湿った砂・乾いた砂・記録・鐘を人物化せず、契約や交代の完了を先取りしない。"
    },
    "relief": {
      "decision": "person-evidence",
      "people": [
        "q042_reliefCrew"
      ],
      "evidence": "記録を見た交代者が仕事を引き継ぐ。本人たちと作業室へ戻る。",
      "reason": "休息棚で記録を見た交代者たちと出発する。作業室での引継ぎは実到着後であり、まだ職人や管理者は同席しない。",
      "visual": "作業室・外時計・休息棚を区別する。湿った砂・乾いた砂・記録・鐘を人物化せず、契約や交代の完了を先取りしない。"
    },
    "shifted": {
      "decision": "person-evidence",
      "people": [
        "q042_reliefCrew",
        "q042_manager"
      ],
      "evidence": "交代者が作業室へ着いた。超過分の記録を管理者へ渡し、外の鐘も交代の目安にする。",
      "reason": "案内した交代者たちが作業室へ実到着し、管理者に記録を渡す。完了のhoursRecordedとshiftedはfinishの既存処理を保持し、職人の退出や休息棚への移動は新設しない。",
      "visual": "作業室・外時計・休息棚を区別する。湿った砂・乾いた砂・記録・鐘を人物化せず、契約や交代の完了を先取りしない。"
    },
    "two_clock": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "外時計を確認し、砂時計より早い方を交代時刻にする取り決めを持ち帰る。",
      "reason": "隊が外時計を確かめて取り決めを持ち帰る。作業室の契約相手を同行させない。",
      "visual": "作業室・外時計・休息棚を区別する。湿った砂・乾いた砂・記録・鐘を人物化せず、契約や交代の完了を先取りしない。"
    },
    "agreed": {
      "decision": "person-evidence",
      "people": [
        "q042_manager"
      ],
      "evidence": "作業室で二つの時計を確認する契約を結んだ。外へ出ただけで勤務が終わったことにはしない。",
      "reason": "管理者との二時計による交代契約を作業室で結ぶ。原稿の結末でも管理者が二つの時刻を説明する。契約のtwoClocksはfinishで確定し、交代者は休息棚に残る。",
      "visual": "作業室・外時計・休息棚を区別する。湿った砂・乾いた砂・記録・鐘を人物化せず、契約や交代の完了を先取りしない。"
    }
  },
  "next": "3役と条件付きの砂検査を含む6場面、全8旅程・6経路・3結末、交代者の同行と旗の時点、新旧保存を検証する。次はq043の原稿・全場面の出演監査。"
},
  q041:{
  "sourceSha256": "3712616e5c151799da2edb554070b0f07d822833eeb20b3be2e420f07ed96aa3",
  "identityNotes": [
    "原稿authoring/quests.txtの「返却日のない本」、初版q041、現行全8場面・8旅程・3結末を精読した。原稿の戦闘案を現行の本だけの回収経路へ新たに戻さない。",
    "依頼人欄は司書のシフ。現場の既存clerkには本文の呼称「司書」を用い、別のシフ役や新しい氏名・容貌・専用画を追加しない。",
    "借り手は居室、司書は窓口から始まる。司書の招聘、借り手自身の返却、二人での登録を区別し、同じ窓口という理由だけで人物を自動表示しない。",
    "本文・物語改訂1・全旅程・3結末と各報酬を保持する。新旧保存の内容は変更せず、現場接続前の受注経路も保持する。本だけの回収を借り手への訪問や同意へ変換しない。"
  ],
  "relatedClients": {},
  "people": {
    "q041_borrower": {
      "label": "書庫に暮らす借り手",
      "status": "connected",
      "entity": "borrower",
      "need": "本人を訪ねる居室、回収と返却、司書との登録の5場面へ呼称表示する。"
    },
    "q041_clerk": {
      "label": "司書",
      "status": "connected",
      "entity": "clerk",
      "need": "招聘する窓口、案内後の居室、二人で帰着した登録の3場面へ呼称表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "貸出印に返却日がなく、書庫の奥の住所が押されている。",
      "reason": "貸出印と住所を調べる場面。借り手は奥の居室、司書は窓口におり、依頼人欄から人物を同席させない。",
      "visual": "本のある棚、住所印の居室、返却と居住契約の窓口を区別する。本・住所印・台帳を人物にせず、未完了の受渡しや契約を先取りしない。"
    },
    "resident": {
      "decision": "person-evidence",
      "people": [
        "q041_borrower"
      ],
      "evidence": "借り手は棚の間で食事を作っていた。本の返却印は貸出でなく移住許可で、借り手は書庫の奥へ住み移っている。",
      "reason": "居室で食事を作る借り手本人の発言と動作を確認する。司書はまだ窓口に残る。",
      "visual": "本のある棚、住所印の居室、返却と居住契約の窓口を区別する。本・住所印・台帳を人物にせず、未完了の受渡しや契約を先取りしない。"
    },
    "clerk": {
      "decision": "person-evidence",
      "people": [
        "q041_borrower",
        "q041_clerk"
      ],
      "evidence": "司書は移住印を貸出として数えていた。借り手は住所を台帳へ載せることに同意した。",
      "reason": "招聘した司書が居室へ到着し、借り手と台帳への登録を相談する。",
      "visual": "本のある棚、住所印の居室、返却と居住契約の窓口を区別する。本・住所印・台帳を人物にせず、未完了の受渡しや契約を先取りしない。"
    },
    "recovered": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "回収した本を窓口へ渡す。住所の住人は訪ねていない。",
      "reason": "住人を訪ねず本だけ回収して窓口へ着いた場面。受取人を特定する本文はなく、所在の一致だけで司書を追加しない。借り手は居室に残り、訪問済みにはならない。",
      "visual": "本のある棚、住所印の居室、返却と居住契約の窓口を区別する。本・住所印・台帳を人物にせず、未完了の受渡しや契約を先取りしない。"
    },
    "invite": {
      "decision": "person-evidence",
      "people": [
        "q041_clerk"
      ],
      "evidence": "窓口へ居住の意思を伝えた。司書を借り手の部屋へ案内する。",
      "reason": "居住の意思を窓口へ伝え、実際に同行してもらう司書と出発する場面。借り手は居室で待つ。",
      "visual": "本のある棚、住所印の居室、返却と居住契約の窓口を区別する。本・住所印・台帳を人物にせず、未完了の受渡しや契約を先取りしない。"
    },
    "collect": {
      "decision": "person-evidence",
      "people": [
        "q041_borrower"
      ],
      "evidence": "借り手と期限を決め、本の置き場所へ戻った。本人が本を窓口へ返す。",
      "reason": "借り手本人が本のある場所まで同行した。直接期限を相談した経路の司書は窓口、招聘後に期限だけ決めた経路の司書は居室に残る。",
      "visual": "本のある棚、住所印の居室、返却と居住契約の窓口を区別する。本・住所印・台帳を人物にせず、未完了の受渡しや契約を先取りしない。"
    },
    "returned": {
      "decision": "person-evidence",
      "people": [
        "q041_borrower"
      ],
      "evidence": "本人が本を返した。本の返却を記し、居住する部屋の契約は改めて結ぶ。",
      "reason": "借り手が本を携えて窓口に到着した場面。司書の所在は経路で異なるが、返却本文だけでは同席させない。本の実受渡しと居住契約の旗はfinishで確定する。",
      "visual": "本のある棚、住所印の居室、返却と居住契約の窓口を区別する。本・住所印・台帳を人物にせず、未完了の受渡しや契約を先取りしない。"
    },
    "registered": {
      "decision": "person-evidence",
      "people": [
        "q041_borrower",
        "q041_clerk"
      ],
      "evidence": "司書と住人が窓口へ到着した。本の貸出と人の居住を別の台帳へ記す。",
      "reason": "借り手と司書がともに窓口へ実到着し、二種類の台帳を作る。登録の旗はfinishで確定し、本は元の場所に残る。",
      "visual": "本のある棚、住所印の居室、返却と居住契約の窓口を区別する。本・住所印・台帳を人物にせず、未完了の受渡しや契約を先取りしない。"
    }
  },
  "next": "2役と6場面の表示、全8旅程・4経路・3結末、本の保持者と司書の所在、新旧保存を検証する。次はq042の原稿・全場面の出演監査。"
},
  q031:{
   sourceSha256:'ab2cb40f75d0a430e00077b936b338b23736b74b01034aeaeb9333cda16cecf7',
   identityNotes:[
    '依頼人は聖歌隊のキリ。q036にも同じ役職・名の依頼人がいるが、q031の現場本文に本人の同席は書かれていない。依頼人欄からcastへ自動追加しない。',
    '夜に聞く声は探索隊が吹き込んだ録音。録音した本人の立ち絵や、亡き家族の肖像を新規NPCとして配置しない。結末の参拝者は場面の固定出演と区別する。'
   ],
   relatedClients:{q036:'聖歌隊のキリ'},
   people:{},
   scenes:{
    entry:{decision:'no-person-evidence',people:[],evidence:'水晶の横には録音用の小さな窪みがある。',reason:'録音水晶を調べる場面。探索隊以外の特定人物が同席する記述はない。',visual:'録音水晶・吹込み用の窪み・日付の機構。人物画の追加は不要。'},
    night:{decision:'no-person-evidence',people:[],evidence:'自分の言った日付が流れた。',reason:'声は再生された録音。キリや別の話者が現場へ来たと解釈しない。',visual:'同じ足元で夜の礼拝と録音再生を示す差分。場面内の時間経過として扱う。'}
   },
   next:'人物を追加せず、録音水晶と日付表示の局所差分を制作候補にする。人物監査の次はq132。'
  },
  q032:{
   sourceSha256:'8ea3083df1503f6511263214481d9045c5c9565b430c97fedb00018cc25d95f1',
   identityNotes:[
    '依頼人は修復師のサイ。q040にも同じ役職・名の依頼人がいる。q032の石工台の「職人」をサイ本人と同定する記述はなく、匿名の役として保留する。',
    '国境q298の交代員サイ（od_relief）や既存人物の絵へ名前だけで統合しない。囚人と職人の固有名・他依頼との同一性は未設定。具体的な外見・年齢感・服装は今回の美術設定として制作記録へ分ける。',
    '囚人は地下牢、職人は石工台でのみ出演根拠がある。聖像前への同行は原稿にない。依頼完了文の修復師・囚人を帰還場面の同席へ変換しない。',
    '石工台では不透明な石を示し、棚にある宝玉と比較する説明へ本文を整えた。jewelAtはentryのまま、stoneAtはworkshop→party→entryと受け渡す。宝玉の運搬は追加しない。既存セーブの表示待ちの旧本文は保存した一節を読み終えてから新しい本文へ進む。'
   ],
   relatedClients:{q040:'修復師のサイ'},
   people:{
    q032_prisoner:{label:'地下牢の囚人（匿名）',status:'connected',entity:'prisoner',need:'人物定義・cellの所在とcast・専用透過画を接続済み。口元へ手を上げる姿。牢や格子は人物画へ固定しない。'},
    q032_craftsperson:{label:'石工台の職人（匿名）',status:'connected',entity:'craftsperson',need:'人物定義・workshopの所在とcast・専用透過画を接続済み。修復師サイとの同一性は未確定。宝玉と石は人物画へ固定しない。'}
   },
   scenes:{
    entry:{decision:'no-person-evidence',people:[],evidence:'宝玉は元の棚へ戻っている。',reason:'聖像と宝玉を調べる場面。依頼人や職人の同席は書かれていない。',visual:'片目の聖像・棚の透明な宝玉・覗き管。'},
    cell:{decision:'person-evidence',people:['q032_prisoner'],evidence:'囚人が「誰が見ている」と顔を隠す。',reason:'囚人の発言と動作が明示される。職人・依頼人は加えない。',visual:'地下牢側から見える覗き窓と囚人。聖像前とは実座標が異なる。'},
    workshop:{decision:'person-evidence',people:['q032_craftsperson'],evidence:'職人が不透明な石を台に置いた。',reason:'石工台の職人の動作が明示される。地下牢の囚人は加えない。',visual:'石工台と不透明な石。宝玉の現物は聖像前の棚に残る。'},
    fit_stone:{decision:'no-person-evidence',people:[],evidence:'石工台から不透明な目を持ち帰った。',reason:'探索隊だけが聖像へ戻る。職人が同行したとは扱わない。',visual:'未取付の石と塞ぐ覗き管。finish前に修復完了の状態を描かない。'},
    fit_original:{decision:'no-person-evidence',people:[],evidence:'透明な宝玉のある棚へ戻った。',reason:'探索隊が棚へ戻る。囚人・職人・依頼人を同席させない。',visual:'棚の宝玉と監視につながる穴。finish前に宝玉の取付完了を描かない。'},
    plate:{decision:'no-person-evidence',people:[],evidence:'片目を塞がず保存する方針',reason:'聖像前で由来を記す。地下牢の囚人は遠隔地のまま。',visual:'片目を残した像と由来の銘板。'}
   },
   next:'匿名2役の接続を完了。聖像・地下牢・石工台の背景と道具の状態差分は残る。'
  },
  q033:{
   sourceSha256:'b378b07d2e8854238223484b790da20e08e6da9ba830ababc2fc6a8120919e4a',
   identityNotes:[
    '依頼人は宿坊のウラ。現場で話し、客室・水盤・鏡へ同行する巡礼者とは別の役。ウラの同席を本文からは確認できない。',
    '巡礼者は既存personエンティティpilgrimとして所在を持ち、character・5場面のcast・専用透過画を接続済み。固有名・性別・年齢・宗派・狂火との関係を本文へ付与しない。',
    '外套は全経路でcloakAt: pilgrimを維持する。guestは外套を握ったまま話し始める本文へ整理し、椅子への移動・脱衣を追加しない。粉・洗浄・濡れを共通の人物画へ固定しない。旧保存の待機本文は保持する。'
   ],
   relatedClients:{},
   people:{q033_pilgrim:{label:'鏡に映らない巡礼者（匿名）',status:'connected',entity:'pilgrim',need:'既存pilgrimの所在と同行を保持し、character・5場面のcast・専用透過画を接続済み。依頼人ウラの画を流用しない。'}},
   scenes:{
    entry:{decision:'person-evidence',people:['q033_pilgrim'],evidence:'巡礼者が鏡へ触れると白く曇った。',reason:'巡礼者の動作と発言がある。ウラは同席の根拠なし。',visual:'曇る鏡と外套。鏡像を別の人物として表示しない。'},
    powder:{decision:'person-evidence',people:['q033_pilgrim'],evidence:'巡礼者は以前、鏡磨きの作業をしていた。',reason:'直前の調査を同じ場所で続ける。pilgrimAtはentryにあり、退場・移動はない。',visual:'拭いた布と銀磨き粉、曇りを拭いた鏡。'},
    guest:{decision:'person-evidence',people:['q033_pilgrim'],evidence:'巡礼者と鏡のない客室まで来た。',reason:'同行して到着した本人から話を聞く。ウラは加えない。',visual:'鏡のない客室。外套は巡礼者の手元に残す。室内の会話と本人の同意を保つ。'},
    wash:{decision:'person-evidence',people:['q033_pilgrim'],evidence:'巡礼者は濡れた袖を絞り、鏡へ戻ろうと言う。',reason:'水盤へ実際に同行した本人の動作と発言がある。',visual:'水盤、洗い落ちた粉、濡れた外套。'},
    clean:{decision:'person-evidence',people:['q033_pilgrim'],evidence:'巡礼者と残る曇りを拭き取った。',reason:'水盤から一緒に戻り、同じ巡礼者と作業する。',visual:'拭いた鏡と映る手。新しい人物を増やさない。'}
   },
   next:'巡礼者1役・5場面の接続を完了。鏡前・水盤・鏡のない客室と、粉・洗浄の局所差分は残る。'
  },
  q034:{
   sourceSha256:'0d18641cef9315b3354470f0d5254c9a46382da6870ddd5448cf53959d8b5059',
   identityNotes:[
    '依頼人は商人のロア。現場本文では商人とだけ呼ばれる。既存merchantの同じ役を3場面で追い、同名だけで他の依頼の人物へ統合しない。',
    '被害者は自分たちと語る集団だが、人数・氏名・外見・代表者は記されていない。既存personエンティティvictimsを制作1人分とは数えない。集団名「被害者たち」だけを表示し、群像・代表者の画像は意図的に割り当てない。',
    '商人はentryと面会室を探索隊と同行して往復する。被害者はmeetingに留まる。証書は祭壇から探索隊へ預け、返却時だけ商人へ移る。面会を取り持つ結末ではdocumentAt: partyを維持し、返したことにしない。',
    'consentは面会の内容への同意を得る場面。本文の返答と商人の了承を根拠に両者を表示する。公開の謝罪会や和解の成立を絵だけで先取りしない。結末の祈祷師は場面castへ追加しない。本文・行動・状態項目・物語改訂1は変更せず、旧保存の内容もそのまま再開する。'
   ],
   relatedClients:{},
   people:{
    q034_merchant:{label:'証書を求める商人',status:'connected',entity:'merchant',need:'既存merchantの所在・同行を使い、専用画と3場面のcastを接続済み。現場の呼称を使い、他の商人の画を流用しない。'},
    q034_victims:{label:'被害者たち（集団名のみ）',status:'connected',entity:'victims',need:'meetingの1場面に集団名を表示。肖像・立ち絵は意図的に割り当てず、人数・代表者・具体的な被害内容を創作しない。'}
   },
   scenes:{
    entry:{decision:'person-evidence',people:['q034_merchant'],evidence:'商人はそれを今夜の謝罪の代わりに掲げたいと言う。',reason:'商人の発言があり、merchantAtはentry。被害者は面会室に留まる。',visual:'祭壇の証書。日付・支払欄はUIの文章で確認し、完了済みの謝罪を描かない。'},
    reserved:{decision:'person-evidence',people:['q034_merchant'],evidence:'「支払済」は別の墨で書き足されていた。',reason:'商人と同じ現場で原本を調べる。面会室から戻る経路も本人が同行し、被害者は同行しない。',visual:'寄進予約票と異なる墨の書き足し。保持者はentryまたはpartyで、未返却の紙を商人へ固定しない。'},
    consent:{decision:'person-evidence',people:['q034_merchant','q034_victims'],evidence:'商人も了承した。',reason:'被害者の返答と商人の了承があり、meetingに両者がいる。集団の人数は本文から確定しない。',visual:'被害者との面会室。書類を見せる会と話を聞く会を区別し、無断の公開や和解の演出を足さない。'}
   },
   next:'商人の専用画と集団名の出演接続を完了。祭壇の原本・異なる墨と面会室の局所差分は残る。'
  },
  q035:{
   sourceSha256:'50df38a65b95ff0af17ad798b501776bfd5bb17ed27e050d6a53a9eff9561f03',
   identityNotes:[
    '依頼人は施療人のネイ。現場の配膳係・患者をネイ本人と同定する記述はない。匿名の2役として整理し、氏名・性別・病名を追加しない。',
    '配膳係serverは鏡前から患者側へ探索隊と同行し、patient・consentでも同じ場所に留まる。患者patientは患者側だけにいる。修理人は入室への同意に言及されるが、現場へ到着したcastとして追加しない。',
    '患者は顔を隠したまま礼を言い、見学者に病室を見せる案は断る。専用画も顔全体を不透明な布で覆い、許可のない公開や病室の見学として演出しない。外見・年齢感・服装と配膳係の女性としての描画は美術設定であり、本文には追加しない。',
    '皿はserver→party→patientと実到着で受け渡す。追加の糧食1つはmeal結末だけの費用で、通常の皿と混同しない。repairConsentと公開範囲の違いを維持する。'
   ],
   relatedClients:{},
   people:{
    q035_server:{label:'配膳係（匿名）',status:'connected',entity:'server',need:'既存serverの所在・同行を使い、専用透過画と全3場面のcastを接続済み。共通人物画へ皿を固定しない。'},
    q035_patient:{label:'顔を隠す患者（匿名）',status:'connected',entity:'patient',need:'既存patientの所在を使い、患者側の2場面に顔を覆った専用透過画を接続済み。病名・氏名・性別を本文の確定事項として追加しない。'}
   },
   scenes:{
    entry:{decision:'person-evidence',people:['q035_server'],evidence:'配膳係は次の皿を運ぶところだ。',reason:'配膳係の所在と動作が明示される。患者は壁の奥の別座標にいる。',visual:'鏡前の皿と配膳表。鏡の破壊・数量公開を選択前に描かない。'},
    patient:{decision:'person-evidence',people:['q035_server','q035_patient'],evidence:'患者は顔を隠したまま礼を言う。',reason:'患者の発言があり、配膳係は実際に探索隊と患者側へ到着する。',visual:'壁内の配膳口、届いた皿、顔を隠す患者。患者の顔や病室を見世物にしない。'},
    consent:{decision:'person-evidence',people:['q035_server','q035_patient'],evidence:'患者は修理人の入室に同意し、見学者へ病室を見せる案は断った。',reason:'同じ患者と配膳係が患者側に留まる。修理人の到着や見学者の同席は書かれていない。',visual:'修理の範囲を示す配膳口と案内の境界。修理や公開が完了した状態を先取りしない。'}
   },
   next:'配膳係・顔を隠す患者の接続を完了。皿・配膳口・数量表・公開範囲の局所差分は残る。本文・行動・物語改訂1・旧保存は維持する。'
  },
  q036:{
    "sourceSha256": "7db85bfe25c4b88cf6996cf02c7eca1e7dcbfcb35e34472e239fc585bcfc3ede",
    "identityNotes": [
      "依頼人は聖歌隊のキリで、q031と同じ役職・名。指揮台の元団員や六人の歌い手の誰かをキリ本人と同定する記述はない。依頼人欄からcastへ自動追加しない。",
      "声を失った元団員・退団した歌手・指揮者は本文で同じ本人を指す。七番目の声は本人の過去の録音で、別人や幽霊の出演として増やさない。具体的な病名・性別・氏名や伝達手段を追加しない。",
      "六人の生歌の歌い手は集団として明示される。録音だけを聞く間も退出の記述はなく、同じ現場に留まる。人数は六人だが個々の名・顔・代表者は未確定で、集団の役と人物画の制作枚数を区別する。",
      "全3場面はregion_4_f2 (15,5)。livePausedとrehearsedで、生歌の停止・録音への指揮・共演の練習を区別する。指揮者personと聖歌隊groupの所在・castを接続した。個別物語改訂1→2では旧保存を検証した後にconductorAt・choirAtだけをentryで補う。公演・追悼は選択後で、録音を生歌の復活としない。"
    ],
    "relatedClients": {
      "q031": "聖歌隊のキリ"
    },
    "people": {
      "q036_conductor": {
        "label": "声を失った元団員の指揮者（匿名）",
        "status": "connected",
        "entity": "conductor",
        "need": "全3場面に専用透過画を接続済み。録音の歌手と同じ本人で、口を閉じ空の手で拍を送る。キリとの同一性・声を失った原因は追加しない。"
      },
      "q036_choir": {
        "label": "六人の歌い手（集団名のみ）",
        "status": "connected",
        "entity": "choir",
        "need": "全3場面に六人の歌い手という集団名を接続済み。kind: groupを使い、個々の顔・氏名・代表者を創作せず、人物画は意図的に割り当てない。歌を止めても同じ場所に留まる。"
      }
    },
    "scenes": {
      "entry": {
        "decision": "person-evidence",
        "people": [
          "q036_conductor",
          "q036_choir"
        ],
        "evidence": "指揮台には声を失った元団員がいる。",
        "reason": "六人の口と指揮台の元団員が明示される。キリや七番目の声を別人として加えない。",
        "visual": "指揮台、六人分の生歌の位置、録音の再生元。見えている口の数と聞こえる声の数を区別する。"
      },
      "recording": {
        "decision": "person-evidence",
        "people": [
          "q036_conductor",
          "q036_choir"
        ],
        "evidence": "残った一声へ、指揮者が拍を送った。",
        "reason": "同じ指揮者が録音へ拍を送り、生歌の六人は一度歌うのを止める。退出や別室への移動はない。",
        "visual": "生歌を止めた六人と録音に拍を送る指揮者。過去の歌手を別の立ち絵へ実体化しない。"
      },
      "credit": {
        "decision": "person-evidence",
        "people": [
          "q036_conductor",
          "q036_choir"
        ],
        "evidence": "録音時期と現在の役目を並べたいと言う。",
        "reason": "同じ現場で録音と六人の生歌を合わせて練習した後の相談。別の歌手や観客の到着は記されない。",
        "visual": "録音時期・生歌・編曲／指揮の役を区別する案内。公演と追悼の採用前に結末を固定しない。"
      }
    },
    "next": "指揮者1役の専用画と六人の集団名を接続済み。指揮台・録音の再生元・生歌の停止と練習・役目の案内は局所差分候補。次の人物実装はq131、人物監査はq132。"
  },
  q037:{
  "sourceSha256": "ce11d90d164dd5e4bbaa3335d182458c8366755aa0003f2c4cfcf07e7c30d90f",
  "identityNotes": [
    "依頼人は告解係のオル。現場本文には同席の記述がなく、依頼人欄からcastへ追加しない。q182の魔導砲手オルとは役職が異なり、同名だけで統合しない。",
    "返却先は受付番号の異なる三人で、既存personエンティティowner_first・owner_second・owner_thirdが各家に留まる。三人の専用画とcharacter・castを各家だけへ接続した。外見・年齢感・性別の描画・服装は美術設定として制作記録へ分け、氏名・職業・経歴・告解の内容を本文へ追加しない。",
    "entryの声は籠の書記鳥による昼の言葉の再現。returnは告解の声が届かない控室で、移した籠が残る。探索隊以外の特定人物の同席根拠はなく、書記鳥を人間の話者やオルの立ち絵で代用しない。鳥と籠は非人物の素材候補として別に整理する。",
    "籠はentry→party→quiet、三通の写本はentry→party→各ownerへ実到着で受け渡す。三人は同行しない。受付番号だけで照合し、封を開けたり告解の本文・氏名を画像へ書き込んだりしない。",
    "封印庫へ預ける選択の既存処理は未返却の写本だけをparty→quietへ移す。独立した封印庫locationや係員の同席は未実装で、文言だけから新しい部屋・人物を追加しない。鳥を放す結末や献立を覚える仕事への変更も選択前の共通素材へ固定しない。"
  ],
  "relatedClients": {
    "q182": "魔導砲手オル"
  },
  "people": {
    "q037_owner_first": {
      "label": "一番の写本を受け取る本人（匿名）",
      "status": "connected",
      "need": "既存owner_firstの所在を保持し、firstの1場面だけへ専用透過画・character・castを接続済み。他の返却先や依頼人オルへ統合しない。物語改訂1と保存内容・本文・封を閉じた受渡しを維持する。",
      "entity": "owner_first"
    },
    "q037_owner_second": {
      "label": "二番の写本を受け取る本人（匿名）",
      "status": "connected",
      "need": "既存owner_secondの所在を保持し、secondの1場面だけへ専用透過画・character・castを接続済み。他の返却先や依頼人オルへ統合しない。物語改訂1と保存内容・本文・封を閉じた受渡しを維持する。",
      "entity": "owner_second"
    },
    "q037_owner_third": {
      "label": "三番の写本を受け取る本人（匿名）",
      "status": "connected",
      "need": "既存owner_thirdの所在を保持し、thirdの1場面だけへ専用透過画・character・castを接続済み。他の返却先や依頼人オルへ統合しない。物語改訂1と保存内容・本文・封を閉じた受渡しを維持する。",
      "entity": "owner_third"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "籠の鳥が昼の言葉を聞いた順に繰り返している。",
      "reason": "動作と声は書記鳥のもの。告解係や三人の返却先が同席する記述はない。",
      "visual": "夜の机、籠の書記鳥、封を開けない三通の写本。鳴き声を別の人物の出演へ変換しない。"
    },
    "return": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "表紙の受付番号で本人へ返せる。内容を読む必要はない。",
      "reason": "声の届かない控室で返却先を選ぶ。三人は各家に留まり、受領後も控室へ同行しない。",
      "visual": "移設済みの籠と受付番号。手元に残る封書だけをletter_*Atに従って表示し、既に渡した写本を再び机へ出さない。"
    },
    "first": {
      "decision": "person-evidence",
      "people": [
        "q037_owner_first"
      ],
      "evidence": "受付札を本人と照合し、封を開けずに写本を渡した。",
      "reason": "一番の札の家で本人との照合と受領の返事がある。他の返却先や依頼人は同席しない。",
      "visual": "一番の札の家の戸口または室内と本人。本人の専用画は接続済み。共通家屋背景に番号の差分を加える候補。告解の内容を見せず、受渡し済みの封書は本人の保持に従う。"
    },
    "second": {
      "decision": "person-evidence",
      "people": [
        "q037_owner_second"
      ],
      "evidence": "受付札を本人と照合し、封を開けずに写本を渡した。",
      "reason": "二番の札の家で本人との照合と受領の返事がある。他の返却先や依頼人は同席しない。",
      "visual": "二番の札の家の戸口または室内と本人。本人の専用画は接続済み。共通家屋背景に番号の差分を加える候補。告解の内容を見せず、受渡し済みの封書は本人の保持に従う。"
    },
    "third": {
      "decision": "person-evidence",
      "people": [
        "q037_owner_third"
      ],
      "evidence": "受付札を本人と照合し、封を開けずに写本を渡した。",
      "reason": "三番の札の家で本人との照合と受領の返事がある。他の返却先や依頼人は同席しない。",
      "visual": "三番の札の家の戸口または室内と本人。本人の専用画は接続済み。共通家屋背景に番号の差分を加える候補。告解の内容を見せず、受渡し済みの封書は本人の保持に従う。"
    }
  },
  "next": "三人の各家での人物接続を完了。書記鳥・籠・封書・番号札・控室・各家の局所差分は残る。次の人物実装はq131、人物監査はq132。"
},
  q038:{
  "sourceSha256": "288562662c9e9d7be399e2ea9ceb376a8b1c71c712a2316cb6a9fbee4eccf586",
  "identityNotes": [
    "依頼人は施療人のネイで、q035と同じ役職・名。水質を記す検査人をネイ本人と同定する記述はなく、依頼人欄や結末の清掃当番から現場へ追加しない。q035の配膳係・患者とも統合しない。",
    "waterの検査人は結果を記し、filter_checkでは探索隊と設備の継ぎ目を確かめる。同じ経路の同役として、専用画・inspectorの所在・character・2場面のcastを接続した。検査台から水瓶へのwater_filterでは実際に同行し、lab→transit→entryと移る。",
    "after_testには判定と検査票の受取りがあるが、渡す人物の同席やwaterの検査人との同一性は明記されない。検査結果の存在だけから同じ人物の立ち絵を配置しない。postedへの同行も明記されず、受取所に係員や依頼人を新設しない。",
    "水の飲用判定、浄化材の交換、設備の検査は別の状態。filterChanged・waterTestedと採水前後のsampleAt・afterSampleAtを保ち、炭や沈殿だけで健康上の一般論へ広げない。filter_checkでは交換を確かめる本文に対してfilterChangedの確定はfinish時なので、背景差分は確定前後の境界も調整する。",
    "検査票の携行は本文にあるが現状は独立itemではない。票の所有を実装済みと数えない。瓶・炭・交換札・採水容器・設備継ぎ目・二枚の票と生活用／飲用の区分は非人物素材候補。新しい町や検査施設は追加せず既存3現場を使う。",
    "個別物語改訂1→2。旧定義で保存全体を検証してからinspectorAtだけを補う。water_filterの到着履歴があればentry、同経路の移動中ならtransit、それ以外はlab。待機本文・選択・旅程・採水・交換・報酬を保持し、q032・q036の旧改訂や地理版1とも同時移行する。"
  ],
  "relatedClients": {
    "q035": "施療人のネイ"
  },
  "people": {
    "q038_inspector": {
      "label": "水質と設備を調べる検査人（匿名）",
      "status": "connected",
      "entity": "inspector",
      "need": "waterとfilter_checkの2場面へ専用画・所在・同行・character・castを接続済み。具体的な外見と衣装は美術設定で、氏名・性別・年齢は本文へ追加しない。依頼人ネイとは同定しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "交換札は期限を過ぎているが、水は澄んでいる。",
      "reason": "水瓶と札を調べる。特定人物の動作や同席は書かれていない。",
      "visual": "水瓶、黒い沈殿、期限を過ぎた交換札。飲用可の票を先取りしない。"
    },
    "water": {
      "decision": "person-evidence",
      "people": [
        "q038_inspector"
      ],
      "evidence": "清いことと、瓶を交換しなくてよいことは別だと検査人が記す。",
      "reason": "水質検査台で検査人の記す動作が明示される。ネイや患者を加えない。",
      "visual": "検査台、届いた採水容器、検査票。水質と設備の結果を混ぜない。"
    },
    "filter": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "新しい炭を入れたが、飲用可否の検査票はまだない。",
      "reason": "探索隊が水瓶の浄化材を交換した場面。検査人の到着はない。",
      "visual": "新旧の炭と交換済みの状態。飲用可判定の札をまだ出さない。"
    },
    "filter_check": {
      "decision": "person-evidence",
      "people": [
        "q038_inspector"
      ],
      "evidence": "検査人と設備の継ぎ目まで確かめる。",
      "reason": "waterから戻り同じ役と設備を点検する本文。検査台からのjourneyへinspectorを同行させ、実到着後にだけ水瓶の場面へ表示する。",
      "visual": "水瓶と設備の継ぎ目、検査票。finish前後の交換確定を区別する。"
    },
    "after_test": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "二枚の検査票を受け取り、水瓶のある場所へ戻る。",
      "reason": "票の受取りは記されるが、特定の渡し手やwaterの検査人の同席は明示されない。",
      "visual": "交換後の採水容器と二枚の検査票。設備と水質の別を保つ。"
    },
    "posted": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "水瓶の交換札の横に、設備と水質の検査票を並べた。",
      "reason": "票を掲げた場面。検査人の同行・ネイや見物人の同席は書かれていない。",
      "visual": "水瓶、交換札、並べた二枚の票。試験と掲示を別場面として扱う。"
    },
    "supply": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "依頼人の買付票を受取所へ届けた。",
      "reason": "受取所への到着と手配で、特定の窓口担当者の動作・発言は書かれていない。",
      "visual": "水の受取所、買付票と飲用／生活用の区分。新しい施設や係員を加えない。"
    }
  },
  "next": "検査人の接続を完了。瓶・炭・票・検査台・受取所の局所差分は制作候補として残す。次の人物実装はq131、人物監査はq132。"
},
  q039:{
  "sourceSha256": "90784a591e708058f660e54c4976726abe690641c5737ee4f5402af4511cfc83",
  "identityNotes": [
    "依頼人は仮面師のチセ。修理人をチセ本人と同定する記述はないので匿名の役として扱う。結末で仮面を彫り直すチセを会話中の同席へ変換しない。",
    "所有を主張する客は三人。最初の買い手buyerはそのうちの一人であり、三人に加わる四人目として描かない。三人は集団名だけを表示し、氏名・代表者・外見・個人ごとの印は創作しない。buyerの保持者参照は維持し、buyer自身に追加のcastや画像を付けない。",
    "entryで修理人が署名を求め、同じ修理台へ三人を呼び、ownersで実名を伏せた修理印を決め、accountで本人と修理人だけが印の対応を保管する。三場面とも同じ座標の連続した相談で、三人と修理人の出演候補を各場面へ記録する。ownersの修理人はこの連続性からの判断であり、新しい発言や個人名は追加しない。",
    "修理人はperson、三人はgroupとして所在・character・全3場面のcastを接続した。全員同じ修理台に留まる。修理人の専用画1枚と三人の集団名を表示し、集団には意図的に肖像・立ち絵を割り当てない。buyerは集団内の仮面の受取人を区別する既存personとして保持する。",
    "三つの修理印は実名を公開しないための記録。共同管理への同意、輪番の受取役、複製への変更を区別する。jointMarksは印を決めた履歴であり、複製を選んでも消去されない。共同修理帳・対応表・複製は独立itemとして未定義。",
    "仮面の原型、裏の小さな印、修理台、署名用紙、共同修理帳と非公開の対応表、複製は道具・背景差分の候補。対応表の実名や告解の内容は画に書かない。新しい町・施設・旅程は不要で、region_4_f2 (17,3)の局所場面を使う。",
    "個別物語改訂1→2。旧定義で保存全体を検証した後にrepairerAt・claimantsAtをentryとして補う。本文・VM・選択・buyerAt・maskAt・jointMarks・知識・結末・報酬を保持し、旧q032・q036・同行中のq038、地理版1と旧経路のq131とも同時移行する。"
  ],
  "people": {
    "q039_claimants": {
      "label": "仮面の所有を主張する三人",
      "status": "connected",
      "entity": "claimants",
      "need": "同じ修理台の3場面へ所在・character・castと集団名を接続済み。buyerを含む三人で、別の四人目や代表者・個人画を加えない。"
    },
    "q039_repairer": {
      "label": "署名と修理印を扱う修理人（匿名）",
      "status": "connected",
      "entity": "repairer",
      "need": "同じ修理台の3場面へ専用画・所在・character・castを接続済み。チセとは同定しない。外見と衣装は美術設定。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q039_claimants",
        "q039_repairer"
      ],
      "evidence": "同じ仮面を自分の物だという客が三人いる。修理人は一人の署名だけを求めている。",
      "reason": "三人の主張と修理人の要求が明示される。最初の買い手を四人目として追加しない。",
      "visual": "原型の仮面と修理台、署名用紙。三つの修理印はまだ決まっていない。"
    },
    "owners": {
      "decision": "person-evidence",
      "people": [
        "q039_claimants",
        "q039_repairer"
      ],
      "evidence": "三人は顔を共有しているが、実名の公開を約束したことはない。",
      "reason": "同じ修理台で三人の意向を確認する。修理人は前後の署名要求と印の保管を担う連続した相談相手として扱う。",
      "visual": "共有する仮面と修理台。実名・対応表・完成済みの複製を公開しない。"
    },
    "account": {
      "decision": "person-evidence",
      "people": [
        "q039_claimants",
        "q039_repairer"
      ],
      "evidence": "三人は共同名義と輪番の受取役に同意した。印の対応は本人と修理人だけが保管する。",
      "reason": "三人と修理人の合意・保管が明示される。輪番の担当を別の四人目として追加しない。",
      "visual": "共同修理帳と三つの印、閉じた対応表。共同管理を続ける場合と複製へ分ける結末を区別する。"
    }
  },
  "next": "修理人と三人の集団名の接続を完了。仮面・印・修理台・帳面の局所差分は残る。次の人物実装はq131、人物監査はq132。"
},
  q040:{
  "sourceSha256": "2b579178fd8733d6b9fc116e0d338241fca25ff5793f58953111cae6f9a2044e",
  "identityNotes": [
    "依頼人は修復師のサイ。q032と同じ役職・名だが、現場の証人をサイ本人と同定する記述はない。q032の職人や国境の交代員サイとも統合しない。結末の記録係の動作を会話場面へ遡って追加しない。",
    "witnessという場面は大鏡の前のentryにあり、追放された者の声と敵意のある影を聞く。一方、personエンティティwitnessは鏡の外の記録机recordに留まる証人。場面名の一致から、鏡の中の話者と外の受取人を同一人物にしない。",
    "shadowで写しを預かる既存witnessへ、匿名の証人q040_witnessの専用画・character・castを接続済み。witness_copyの実到着時のcopyAt: party→witnessを維持する。外見・年齢感・性別の描画・衣装は美術設定で、氏名や他人物との同一性を本文へ加えない。",
    "collect_mirrorでは写しを受け取って大鏡の前へ戻る。受渡しはrecordからの出発時に行い、証人はrecordに残る。fragmentもrecordを使うが、本文は探索隊が断片を書き留めるだけで特定の同席者を明示しない。同じ場所だけを根拠に証人の立ち絵を追加しない。",
    "鏡の中の助けを求める声・呪う声・追放された者、敵意のある影と鏡の主は、外の生身の証人とは別に扱う。声や影の数・顔・氏名を創作しない。既存boss_4の戦闘を維持し、敵の絵を会話用人物の不足枚数へ自動計上しない。",
    "mirrorAtはentry→party→isolation。copyAtは通常party、写した経路ではwitnessへ渡し、回収経路ではparty→isolationと移る。直接隔離する場合は写しを作成したとは扱わず、isolationに二包みを一律表示しない。testimonyは写しを証人へ渡した履歴で、断片の記録と完全な証言を区別する。",
    "fragment経路は、覚えている日付だけを記録し、鏡を元の場所entryに残す本文・選択・結末へ整理した。名前と言葉の続きは空白とし、完全な証言や鏡の隔離を達成したとは扱わない。既存の所在・移動・戦闘・報酬と物語改訂1は維持する。旧保存の待機本文と選択待ち位置は保持し、選択肢のラベルは訂正後の現行定義から表示する。新たに読む場面と結末から訂正後の本文を使う。",
    "大鏡、声と影の差分、未記入の紙／証言の写し／日付と断片の記録、記録机、別々に包む鏡と写し、閉鎖区画と調査中の札が非人物素材候補。鏡前region_4_f2 (8,13)、記録机(8,7)、閉鎖区画(3,5)の既存3現場を使い、新しい町や証人の家は追加しない。"
  ],
  "relatedClients": {
    "q032": "修復師のサイ"
  },
  "people": {
    "q040_witness": {
      "label": "鏡の外で写しを預かる証人（匿名）",
      "status": "connected",
      "entity": "witness",
      "need": "既存person witnessのrecordの所在を保ち、shadowの1場面へ専用画・character・castを接続済み。鏡の中の追放された者やサイとは同定しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "助けを求める声と、こちらを呪う声が交互に来る。",
      "reason": "鏡を通した声で、外の生身の証人の同席ではない。依頼人も追加しない。",
      "visual": "大鏡と異なる声の気配。顔や発話者の人数を新しく確定しない。"
    },
    "witness": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "追放された者が門の閉じた日を語った。続く影はその名を消せと命じる。",
      "reason": "鏡の中の声と影を聞く。recordにいる同名エンティティwitnessは別の役で、この場所へ移動していない。",
      "visual": "鏡内の声と影、まだ外へ写していない証言。完全な写しを先取りしない。"
    },
    "shadow": {
      "decision": "person-evidence",
      "people": [
        "q040_witness"
      ],
      "evidence": "写しを証人へ預けた。",
      "reason": "記録机への実到着時にcopyを預かる既存witnessの動作が根拠。鏡の中の話者と外の受取人を分ける。",
      "visual": "記録机と証人が預かる写し、紙を狙う影。鏡本体の所在はentryのまま。"
    },
    "after": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "影は退いたが、声は一緒に途切れた。日付だけは覚えている。",
      "reason": "戦いの後の鏡前。証人はrecordに残り、声の主を生身で追加しない。",
      "visual": "声が途切れた大鏡。完全な証言の写しや未取得の名前を描かない。"
    },
    "collect_mirror": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "証言の写しを受け取り、大鏡の前へ戻った。",
      "reason": "証人からの受渡しは記録机を離れる前に済む。鏡前へ戻った探索隊に証人は同行しない。",
      "visual": "partyにある写しとentryの大鏡。carryを選ぶ前から隔離済みにはしない。"
    },
    "isolated": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "鏡を閉鎖区画へ据え、入口に調査中の札を掛けた。",
      "reason": "鏡を運び込んだ探索隊の場面。証人・依頼人・監視員の同席は明記されない。",
      "visual": "隔離した鏡と調査中の札。写しを運んだ経路だけcopyAt: isolationを表示する。"
    },
    "fragment": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "記録机で覚えている日付を書き留めた。名前と言葉の続きは空白のまま残す。",
      "reason": "探索隊の記録。証人と同じrecordでも会話や受渡しがなく、結末の記録係をここへ追加しない。",
      "visual": "覚えている日付と空白を残す記録。鏡はentryに残り、完全な証言・名前・隔離済みを示す素材は使わない。"
    }
  },
  "next": "外の証人の表示と断片経路の本文・状態の整合を完了。大鏡・写し・日付の記録・包装・記録机・閉鎖区画と札は制作候補。q131の三人も接続済み。q132の管理人も接続済み。q133のドマと石工も接続済み。q134の4役も接続済み。q135のアネと給仕人形の表示・工房本文と魔石受渡しの整合も完了。次はq136のトゥリと傭兵の表示・所在・同行の整理、扉と録音と守護者の描き分け。人物監査はq137。"
},
  q131:{
  "sourceSha256": "f7c8a0eb19abc670167b173dcbd61880dab440790f92b5c64b91ce85f14c2494",
  "identityNotes": [
    "依頼人は考古学者シェル。固定過去に師を探して砂の回廊へ入る本人と、同行する荷担ぎが明記される。sherはシェル、teacherはその師、porterはその荷担ぎで、既存personエンティティ3役へ専用画を接続済み。シェルは本文で彼女、荷担ぎは結末で彼と呼ばれるが、具体的な容貌・年齢・衣装は未設定。師と荷担ぎの氏名は創作せず、他依頼の師・荷役人へ統合しない。",
    "シェルと荷担ぎはentryに始まり、entry_test・entry_tracks・lost_testで探索隊と一緒に移動する。足跡を誤読して入口へ戻るlostでも二人は同行中で、別れたことにはしない。師はroomに留まり、entryとlostには出演させない。",
    "roomでは師が誤読を認めたがらず、シェルと荷担ぎも到着済み。縄を消費するroom_both_readyは同じ避難室で準備が済んだ段階で、三人ともまだroomにいる。準備完了を帰還や標本の引渡し完了として描かない。",
    "person_homeとcreditでは師・シェル・荷担ぎがreportへ到着する。sample_homeではシェルと荷担ぎだけがreportへ来て、師はroomに残る。救助班への引継ぎを師の救出完了へ置き換えず、受付係・後続の救助班を新たな固定出演者として追加しない。",
    "標本は初期room。人だけの帰還ではroomに残り、標本だけ・両方の経路では出発時room→party、到着時party→reportとなる。縄1つの消費はroom_bothの準備時だけで、continueや保存再開で重ねて消費しない。師弟だけの発表でも荷担ぎが去る動作はなく、同じcreditで人物を消さない。",
    "旧受注済み経路はpreserveAcceptedRouteで初版の旧命令列を保持する。新経路のcast追加を旧経路の人物表示完了と混同しない。未受注からの新経路、既存の現場接続済み保存、受注済み旧経路を分けて検証済み。",
    "非人物の不足は、砂の凹凸が反転する足跡、釘の目印、連続する引きずり線、綱・縄、標本と運搬具、発見報告書と共同発見者の記載差分。標本の種別や荷担ぎの固有名は未設定。共通人物画へ標本や署名を固定しない。",
    "現場はe2_sand_galleryの釘の目印(3,1)、入口へ戻る足跡(1,1)、避難室(11,7)、巡礼台地の探索組合pilgrim_unionの4地点。回廊の3地点は既存室内描画に砂・目印・避難室の差分、組合は帰還受付と報告机の局所背景を加える候補。新しい町や独立した研究所は不要。",
    "三人の既存所在・同行・本文・物語改訂1を維持して出演を接続した。現場接続済み旧保存は無変換で再開し、現場接続前に受注した旧経路には人物表示を追加しない。師の性別・三人の衣装など本文で指定されない外見は美術設定として区別する。"
  ],
  "relatedClients": {},
  "people": {
    "q131_sher": {
      "label": "考古学者シェル",
      "status": "connected",
      "need": "既存sherは全7場面へ同行・到着する。専用透過画・character・castを接続済み。依頼人名と固定過去から本人を特定する。",
      "entity": "sher"
    },
    "q131_teacher": {
      "label": "シェルの師（匿名）",
      "status": "connected",
      "need": "room・room_both_ready・person_home・creditの4場面が対象。sample_homeでは避難室に残り、入口にも加えない。専用透過画・character・castを接続済み。",
      "entity": "teacher"
    },
    "q131_porter": {
      "label": "同行する荷担ぎ（匿名）",
      "status": "connected",
      "need": "既存porterはシェルとともに全7場面へ同行する。専用透過画・character・castを接続済み。氏名や他の荷役人との同一性を追加しない。",
      "entity": "porter"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q131_sher",
        "q131_porter"
      ],
      "evidence": "荷担ぎが落とした釘は、一区画を越えると砂の下から上へ現れた。",
      "reason": "荷担ぎの実演があり、シェルの同行は固定過去とsherAt: entryが根拠。師はroomで待機する。",
      "visual": "釘、反転した砂の足跡、引きずり線。二人だけが同席し、標本と師を入口へ置かない。"
    },
    "lost": {
      "decision": "person-evidence",
      "people": [
        "q131_sher",
        "q131_porter"
      ],
      "evidence": "入口へ戻ってしまった。釘を落とした場所だけは目印が残る。",
      "reason": "entry_tracksでsher・porterの二人が探索隊とlostへ実到着している。戻るlost_testでも同行を保つ。",
      "visual": "入口の足跡と釘の目印。遭難した師の姿はなく、標本も未回収。"
    },
    "room": {
      "decision": "person-evidence",
      "people": [
        "q131_teacher",
        "q131_sher",
        "q131_porter"
      ],
      "evidence": "避難室の師は生きているが、自分の誤読を認めたがらない。",
      "reason": "師の動作が明記され、sher・porterもentry_testで同じ避難室へ到着済み。三人の所在がroomで一致する。",
      "visual": "避難室の師、標本、荷物を引いた線。運搬方法を選ぶ前で、縄の消費や帰還を先取りしない。"
    },
    "credit": {
      "decision": "person-evidence",
      "people": [
        "q131_teacher",
        "q131_sher",
        "q131_porter"
      ],
      "evidence": "発見報告に誰の名を載せるか、シェルが原稿を広げる。",
      "reason": "三人がroom_both_ready_continueでreportへ到着済み。本文にも師・荷担ぎ・シェルが登場する。",
      "visual": "組合の報告机、到着した標本、提出前の原稿。共同発見者の記載はall／schoolの選択後に分ける。"
    },
    "person_home": {
      "decision": "person-evidence",
      "people": [
        "q131_teacher",
        "q131_sher",
        "q131_porter"
      ],
      "evidence": "師を組合の帰還受付へ引き渡した。標本は避難室に残り、その位置を記録する。",
      "reason": "room_personで師・シェル・荷担ぎがreportへ到着する。新しい受付係の固定出演は本文から追加しない。",
      "visual": "帰還受付と師、未回収標本の位置記録。標本は避難室に残るため受付へ描かない。"
    },
    "sample_home": {
      "decision": "person-evidence",
      "people": [
        "q131_sher",
        "q131_porter"
      ],
      "evidence": "標本を受付へ置き、師の避難室と通った道を救助班へ伝えた。師を救出済みにはしない。",
      "reason": "room_sampleでsher・porterだけが同行し、teacherAtはroomのまま。報告先の救助班を代表者一人として創作しない。",
      "visual": "受付の標本と救援への経路情報。師の姿や帰還済みの印は置かない。"
    },
    "room_both_ready": {
      "decision": "person-evidence",
      "people": [
        "q131_teacher",
        "q131_sher",
        "q131_porter"
      ],
      "evidence": "必要な道具を使って準備を整えた。ここから目的地まで運ぶ。",
      "reason": "room_bothで縄を一つ消費した後の同じ避難室。teacher・sher・porterはroomに留まり、continueを選ぶまで移動を始めない。",
      "visual": "縄の準備と避難室にある標本。運搬中・帰還済みの差分はまだ使わない。"
    }
  },
  "next": "三人の人物接続と旧保存の互換検証は完了。砂・釘・引きずり線・縄・標本・報告書と受付の背景差分は制作候補。q132の管理人も接続済み。q133のドマと石工も接続済み。q134の4役も接続済み。q135のアネと給仕人形の表示・工房本文と魔石受渡しの整合も完了。次はq136のトゥリと傭兵の表示・所在・同行の整理、扉と録音と守護者の描き分け。人物監査はq137。"
},
  q132:{
  "sourceSha256": "5c183ba591a55661fd84eff9aa0ff05bbdfb23fcadbaf8adc7b2e91674d72150",
  "identityNotes": [
    "依頼人は匿名の財宝庫の管理人。testで父の座り方と合図を教え、isolateで見張りの費用を引き受ける。両場面の同席根拠はあるが、entryの依頼人欄だけから同席を追加しない。父は過去の警備員であり、現在の人物画を新設しない。",
    "fightの詰所の人は安全側へ退避する対象で、人数・氏名・代表者を創作しない。危険な箱の前に固定castを追加せず、管理人との同一性も断定しない。管理人のperson・所在・station→sealの同行を接続済み。討伐への帰路には同行せず、詰所からの討伐ならstation、囮試験後ならsealに留まる。",
    "boxAtはentryに留まり、囮はstationからpartyを経由してsealへ実到着する。本文の箱の口が開く描写を、箱そのものの移送や囮を箱内へ格納した保持者状態に読み替えない。縄1つで隔離を確定するまで、封鎖済みには描かない。",
    "既存region_4_f1の宝箱前(5,1)、古い詰所(7,3)、外側の封鎖地点(7,1)を局所背景・状態差分で分ける。新しい町や独立した財宝庫施設の追加は不要。",
    "物語改訂1→2で、旧定義による保存全体の検証後にmanagerAtだけを補う。初期station、test_decoyの実到着後seal、同経路の移動中transit。本文・既存の箱と囮の所在・縄の消費・戦闘・報酬は保持する。現場接続前に受注した旧経路には人物状態も追加castも加えない。"
  ],
  "relatedClients": {},
  "people": {
    "q132_manager": {
      "label": "財宝庫の管理人（匿名）",
      "status": "connected",
      "entity": "manager",
      "need": "test・isolateの2場面へ専用画・person・所在・station→sealの実同行を接続済み。entry・fightには表示せず、安全側に留まる。父や退避する詰所の人々と同一視しない。旧保存へは所在だけを追加し、現場接続前から受注した旧経路は保持する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "宝箱の底には小さな椅子と茶器がある。",
      "reason": "箱・椅子・茶器・覗き穴の説明だけで、管理人の現場同席は確定しない。",
      "visual": "宝箱、小さな椅子、茶器、外向きの覗き穴。過去の警備員を現在の出演者として描かない。"
    },
    "test": {
      "decision": "person-evidence",
      "people": [
        "q132_manager"
      ],
      "evidence": "管理人は父の座り方と合図を教えた。",
      "reason": "管理人本人の説明が明記される。古い詰所だった事実と、今の擬態生物が人を襲う危険を両立させる。",
      "visual": "詰所記録、食べ物の古さの手掛かり、座り方と合図、試験前の囮。父の回想を固定立ち絵へ変換しない。"
    },
    "isolate": {
      "decision": "person-evidence",
      "people": [
        "q132_manager"
      ],
      "evidence": "継続して見張る費用は管理人が引き受ける。",
      "reason": "管理人の費用負担の申し出があり、test_decoyで詰所から封鎖地点へ探索隊と実到着している。移動中はtransitとし、到着前の出演を先取りしない。",
      "visual": "外側の封鎖具・縄・到着した囮・開いた箱。隔離確定後の当番と費用の帳面、椅子を安全側へ移した差分を分ける。"
    },
    "fight": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "詰所の人を安全な側へ退かせてから討伐する。",
      "reason": "退避先の人々を危険な箱の前に常駐させない。人数・顔・管理人との同一性は本文から確定しない。",
      "visual": "箱の前へ実際に戻った状態、退避後の戦闘、破壊後の箱と回収した椅子・薄い座布団。"
    }
  },
  "next": "管理人の専用画・所在・同行と保存移行の実装は完了。箱の開閉・破壊・隔離、小さな椅子・茶器・座布団、覗き穴・詰所記録・囮・封鎖具・当番費用帳は素材候補。q133のドマと石工も接続済み。q134の4役も接続済み。q135のアネと給仕人形の表示・工房本文と魔石受渡しの整合も完了。次はq136のトゥリと傭兵の表示・所在・同行の整理、扉と録音と守護者の描き分け。人物監査はq137。"
},
  q133:{
  "sourceSha256": "5dd398d20116fa4f3bbd8a65b07b0325e3536aa34a66c7434b675b26eedaff6c",
  "identityNotes": [
    "依頼人は建築師ドマ。固定過去で師の図面を守りたい本人と同行の石工が意見を異にする。二人の同行が前提で、entryではドマの反応、warningとstairsでは石工の行動、saveの結末ではドマの追記が明記される。二人のperson・所在・往復同行・castを全5場面へ接続済み。",
    "ドマと石工は全5場面へ接続済み。platform・drawingなど個々の本文に二人を明記しない場面は、固定過去の同行と同じ調査の継続からの判断で、本文に新しい発言があるとの断定ではない。師匠は図面を残した過去の人物で、現在の固定出演者へ追加しない。匿名の石工をq032の石工台の職人や修復師サイへ統合しない。",
    "階段上entryはregion_4_f1 (6,1)、荷台platformは(7,3)。錘試験と手動固定で荷台へ行き、図面の掲示と階段改修では上へ実際に戻る。二人の往復同行をこの4旅程へ接続済み。warningは同じ階段上で落下前に引き戻された段階で、落下・負傷・救助搬送を追加しない。",
    "weightChecked・fixedは各経路で荷台へ実到着した時に立つ。試験前から作業済みの差分へ切り替えない。錘の具体的重量や荷台の耐荷重は本文に数値がなく、図面へ恣意的な数値を記さない。現行の無料の手動固定と二つの結末を維持する。",
    "荷台の(7,3)はq132の詰所と同じ座標。依頼ごとの場面文脈で局所差分を選び、座標だけで宝箱の詰所や階段機構を一律に描かない。新しい町や独立した葬祭施設の追加は不要。",
    "物語改訂1→2。旧定義で保存全体を検証した後、partyAtと同じ値のdomaAt・masonAtだけを補う。二人は初期から探索隊と同行し、移動中transit・実到着先・退却後の再開をそろえる。本文・重量と固定の到着時確定・準備なしの安全なやり直し・両結末・報酬は維持する。現場接続前に受注した旧経路へ人物状態とcastを混入させない。"
  ],
  "relatedClients": {
    "q032": "修復師のサイ"
  },
  "people": {
    "q133_doma": {
      "label": "建築師ドマ",
      "status": "connected",
      "entity": "doma",
      "need": "全5場面へ専用画・person・所在を接続済み。階段上と荷台の往復4旅程に同行する。師匠本人と区別し、本文にない年齢・性別の描画・衣装は美術設定として記録する。旧保存には隊と同じ所在だけを補う。"
    },
    "q133_mason": {
      "label": "同行の石工（匿名）",
      "status": "connected",
      "entity": "mason",
      "need": "全5場面へ専用画・person・所在を接続済み。ドマと探索隊に往復同行し、準備なしで踏んだ後も同じ階段上に留まる。氏名や他依頼の職人との同一性を追加せず、外見は美術設定として分ける。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q133_doma",
        "q133_mason"
      ],
      "evidence": "ドマは師の図面の誤りを認めまいとする。",
      "reason": "ドマ本人の反応があり、石工は固定過去の同行者で手動固定の選択相手。二人の調査開始地点へ接続済み。",
      "visual": "師の図面、靴跡のない段、肩の高さの擦れ溝、試験前の錘と固定具。過去の葬列を現在の同行者として増やさない。"
    },
    "warning": {
      "decision": "person-evidence",
      "people": [
        "q133_doma",
        "q133_mason"
      ],
      "evidence": "足元が沈み始め、石工が腕を引いた。",
      "reason": "石工の救援動作が明記され、ドマの退出はない。同じ階段上の準備やり直しで、下の荷台へ到着したことにはしない。",
      "visual": "沈み始めた段と安全側へ引き戻す動作。落下後の破損・負傷・搬送済みの差分を作らない。"
    },
    "platform": {
      "decision": "person-evidence",
      "people": [
        "q133_doma",
        "q133_mason"
      ],
      "evidence": "重い棺を載せる時だけ下がる荷台だった。",
      "reason": "本文は機構の説明。二人の同席は固定過去の同行と錘試験／石工との共同固定の継続による。両経路の実同行と所在を接続済みで、荷台への到着時だけ表示する。",
      "visual": "下降する荷台、重い石棺を載せる用途、錘試験と手動固定の差分。現在進行中の葬列や未指定の故人を描かない。"
    },
    "drawing": {
      "decision": "person-evidence",
      "people": [
        "q133_doma",
        "q133_mason"
      ],
      "evidence": "階段の上へ戻り、図面へ実測した重量条件を記した。",
      "reason": "同じ調査の帰路で、saveの結末ではドマ本人が重さを追記する。石工も階段上へ実同行して到着済み。掲示対象の参拝者を固定castへ増やさない。",
      "visual": "追記前／重量条件を補った図面と掲示位置、保存する荷台。数値と単位を創作せず、通常階段への改修済みにしない。"
    },
    "stairs": {
      "decision": "person-evidence",
      "people": [
        "q133_doma",
        "q133_mason"
      ],
      "evidence": "荷台の構造を記録し、石工と通常の参拝階段への改修を終えた。",
      "reason": "石工の共同作業が明記される。ドマも同じ調査の同行者として階段上へ実到着している。師の図面自体を破棄した扱いにしない。",
      "visual": "記録した荷台構造、改修前後の通常階段、増える参拝者の足跡。棺用の図面と過去の機構の記録を保つ。"
    }
  },
  "next": "二人の専用画・person・所在・全5場面のcast・往復同行と旧保存移行を接続済み。階段・荷台・溝・錘・固定具・図面の状態差分は制作候補。q134の4役も接続済み。q135のアネと給仕人形の表示・工房本文と魔石受渡しの整合も完了。次はq136のトゥリと傭兵の表示・所在・同行の整理、扉と録音と守護者の描き分け。人物監査はq137。"
},
  q134:{
  "sourceSha256": "a6b015188b741894d2937b3be48433c78bb0543e04d6006bcccfe0f6b17a0676",
  "identityNotes": [
    "依頼人は剣士ザグ。entryの模擬決闘と師の剣の返却が本人の根拠。既存zag・master・ownerへ専用画を接続し、庫番custodianのperson・所在・受付keeperからvaultへの実同行を追加した。4役を7場面へ表示し、brokenには人物を置かない。",
    "修道士は固定過去で遺失物の事情を知る人物としてのみ記される。庫番との同一性も現在の各場面への同席も明記されず、別の固定人物や庫番の名前にしない。戦う番人は敵側の役であり、庫番と同一にしない。師の氏名と届け先の氏名・品の具体名も創作しない。",
    "ザグはentry→keeper、剣の経路ならkeeper→masterへ既存旅程で同行する。届け物経路ではkeeperに残るため、receiptで同じ受付へ戻った時にも出演する。これは台詞の追加ではなく保存された所在からの判断。届け先ownerと庫内parcel_endには同行させない。",
    "破壊経路のentry_break_readyではザグはentryに残っている。戦闘勝利後の同じ入口での出演を接続したが、庫へ入る旅程には同行しないためbrokenには表示しない。模擬決闘を実際の番人戦や敗北救助へ置き換えない。辞退の挑戦料精算は既存の定額報酬表現を保ち、新しい支払い・返金処理を追加しない。",
    "師の剣swordはzagからmasterへ、練習剣practiceはmasterからzagへ、師の家へ実到着した時に交換する。預かり物parcelはkeeper→party→owner、受領証receiptはowner→party→keeper。受領証の照合前に正式な入庫や受領済みの図を使わない。剣の結末には庫への追加移動がなく、架空の入庫場面を増やさない。",
    "既存5地点はregion_4_f1の入口(8,1)・返却受付(9,5)・庫内(11,5)、巡礼台地の剣の持主宅pilgrim_master・預かり物の持主宅pilgrim_parcel_owner。入口の名札・破壊穴、受付の名簿と受領証、持主あり／なしの品、各家の返却窓口を局所差分にする。新しい町や組合への名簿送付場面は不要。",
    "物語改訂1→2。旧定義で保存全体を検証後、到着履歴receipt_enterと進行中の旅程からcustodianAtだけをkeeper／transit／vaultへ補う。地点keeperと人物custodianを分け、既存のparcelAt・receiptAtの保持者keeperを変更しない。師の剣・練習剣の交換、届け物・受領証の受渡し、本文・戦闘・報酬・現場接続前の旧受注経路を保持する。"
  ],
  "relatedClients": {},
  "people": {
    "q134_zag": {
      "label": "剣士ザグ",
      "status": "connected",
      "need": "既存zagへ専用画を接続済みで、entry・return・sword_home・receipt・entry_break_readyに所在どおり表示する。届け先と庫内に同行を増やさず、師の剣と練習剣を共通人物画へ固定しない。",
      "entity": "zag"
    },
    "q134_master": {
      "label": "ザグの師（剣の持主）",
      "status": "connected",
      "need": "既存masterへ専用画を接続済みで、sword_homeの家だけに表示する。生存する師を過去の肖像へ置き換えず、剣の受渡しは実到着時に確定する。",
      "entity": "master"
    },
    "q134_owner": {
      "label": "預かり物の持主（匿名）",
      "status": "connected",
      "need": "既存ownerへ専用画を接続済みで、deliveredの家だけに表示する。品を受け取り受領証を渡す動作を保ち、師や他依頼の返却先へ統合しない。",
      "entity": "owner"
    },
    "q134_keeper": {
      "label": "宝物庫の庫番（匿名）",
      "status": "connected",
      "need": "person・所在・専用画を追加済みで、return・receipt・parcel_endに表示する。receipt_enterで受付から庫内へ実同行を接続し、旧保存では到着履歴と旅程から所在だけを補う。修道士や戦う番人との同一性を断定しない。",
      "entity": "custodian"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q134_zag"
      ],
      "evidence": "ザグは模擬決闘でわざと負けた。",
      "reason": "本人の動作と既存zagAt=entryが一致する。庫番・師・届け先を入口へ呼び寄せない。",
      "visual": "開かない扉、返却先を記した名札、模擬決闘の後。勝敗と所有の主張を区別する。"
    },
    "return": {
      "decision": "person-evidence",
      "people": [
        "q134_zag",
        "q134_keeper"
      ],
      "evidence": "代わりに庫番の届け物を運ぶ道もある。",
      "reason": "庫番へ尋ねる選択の到着先で、ザグも既存の同行で受付へ到着する。庫番の人物状態custodianを追加し、二人を表示する。",
      "visual": "返却の受付、名札と名簿、まだ預かり中の品、ザグが持つ師の剣。"
    },
    "broken": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "番人を退けた穴から庫へ入った。",
      "reason": "戦闘後に探索隊だけが庫内へ移動する。ザグはentry、師と届け先は各家で、庫番の同席もない。返却要求の名簿送付は結末の記述として区別する。",
      "visual": "破られた入口、持主のあるままの品と名札。正当な受領済みの差分を使わない。"
    },
    "sword_home": {
      "decision": "person-evidence",
      "people": [
        "q134_zag",
        "q134_master"
      ],
      "evidence": "ザグが師へ剣を返し、別の練習剣を受け取るところを見届けた。",
      "reason": "二人の対面と交換が明記され、ザグも既存旅程で師の家へ到着している。師は家を離れない。",
      "visual": "師の家の返却場所、返した師の剣と受け取った練習剣の所有差分。"
    },
    "delivered": {
      "decision": "person-evidence",
      "people": [
        "q134_owner"
      ],
      "evidence": "持主が品を受け取り、受領証を渡した。",
      "reason": "既存ownerの家での受渡し。ザグと庫番は受付に残り、師は別の家にいる。",
      "visual": "預かり物の受渡し、持主から渡された受領証。品の具体名や中身を創作しない。"
    },
    "receipt": {
      "decision": "person-evidence",
      "people": [
        "q134_zag",
        "q134_keeper"
      ],
      "evidence": "庫番は受領証と名簿を照合し、庫の内側を指した。",
      "reason": "庫番の照合が明記される。ザグも届け物へ同行せず同じkeeperに残るため表示する。発言の追加を意味しない。",
      "visual": "持ち帰った受領証と名簿の照合、庫内を案内する段階。入庫完了にはしない。"
    },
    "parcel_end": {
      "decision": "person-evidence",
      "people": [
        "q134_keeper"
      ],
      "evidence": "庫番と持主のない品を確かめて受け取った。",
      "reason": "庫内で庫番の同席が明記される。受付からの実同行と所在を追加済み。ザグは受付に残し、持主のある品を譲渡したことにしない。",
      "visual": "正式に開いた入口、持主のない品と確認済みの名簿、受領の差分。"
    },
    "entry_break_ready": {
      "decision": "person-evidence",
      "people": [
        "q134_zag"
      ],
      "evidence": "戦いに勝利し、先へ進む道が開いた。",
      "reason": "本文は戦闘後の準備を述べる。ザグは既存所在がentryのままなので表示する。次の庫内への移動では同行しない。倒した番人や庫番を同行者へ加えない。",
      "visual": "戦闘後の入口と開いた道。まだ庫内へ入っておらず、回収品を受領済みにしない。"
    }
  },
  "next": "4役の専用画・7場面のcast、庫番の実同行と旧保存移行を接続済み。名札・剣・届け物・受領証・名簿・庫の状態差分は制作候補。q135のアネと給仕人形の表示・工房本文と魔石受渡しの整合も完了。次はq136のトゥリと傭兵の表示・所在・同行の整理、扉と録音と守護者の描き分け。人物監査はq137。"
},
  q135:{
  "sourceSha256": "1b9f123fdd9e003bfb849e4b5e0ca9ad4f04af685cde30d4732f739714afb1aa",
  "identityNotes": [
    "依頼人は潜水具職人アネ。既存person aneの所在・同行を使い、entry・reply・二つの準備後・surfaced・refill・retrainedの7場面へ専用画を接続済み。魔石回収経路ではentryに残り、stone_reportへ表示しない。",
    "給仕人形は既存item dollを維持し、食堂4場面・浮上・工房の6場面へ専用画を接続済み。三作業はパンを出す・湯を注ぐ・返事を待つ。祖母の幽霊ではなく、personエンティティ数や人間の人数へ加算しない。祖母・過去の客・新しい宿の客は固定castへ増やさない。",
    "工房の職人がアネと同一かは原文で未確定。retrainedは工房へ人形を据える場所・作業の描写へ整理した。アネと同一人物とも第三者とも断定せず、独立した職人の人物定義・画像・castは追加しない。初版と旧保存の待機文章は原文を保持する。",
    "縄1つを準備段階で消費し、その後のcontinueで人形をpartyへ預かってアネとshoreへ浮上する。工房への実到着でdollAtはworkshopへ移る。空気補給だけの往復では人形をentryに残す。物語改訂1・保存内容・同行と受渡しを維持し、新しい保存移行は不要。",
    "stone_reportを窓口まで魔石を持ち帰った段階の本文へ直し、実際の受渡しは既存のfinishで確定する。旧保存で待機中の本文は保持し、再開後の新たな場面実行から現行本文を使う。報酬・解決方法・結末は変更しない。人形の停止・破損は専用状態がなく、履歴と結末に応じた差分は今後の制作候補。",
    "既存4地点は水底の食堂e2_sunken_inn(11,5)、地上の足場(1,1)、pilgrim_workshop、pilgrim_union。空気補充の足場・人形工房・魔石窓口の局所背景と、鍋の湯気・皿・乾いた幻の食材・浮力具・縄・祖母の椅子は未制作。新しい町・新しい宿のマップ・椅子回収の独立場面は追加しない。"
  ],
  "relatedClients": {},
  "people": {
    "q135_ane": {
      "label": "潜水具職人アネ",
      "status": "connected",
      "need": "専用画と7場面の表示を接続済み。浮上・工房・補給往復は既存同行を使い、魔石だけの経路は食堂へ残す。",
      "entity": "ane"
    },
    "q135_doll": {
      "label": "給仕人形",
      "status": "connected",
      "need": "itemと保持者を維持し、専用画を6場面へ接続済み。補給だけのrefillへ表示しない。作業・停止・浮力具・運搬・破損の差分は制作候補。",
      "entity": "doll"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q135_ane",
        "q135_doll"
      ],
      "evidence": "給仕人形はパンを出し、湯を注ぎ、返事を待つ。",
      "reason": "人形の動作が明記され、アネは既存所在と移設準備の相手として同席する。アネの同席は本文の台詞追加ではない。",
      "visual": "沈んだ食堂、同じ位置の皿、鍋の湯気、三作業を反復する給仕人形。"
    },
    "reply": {
      "decision": "person-evidence",
      "people": [
        "q135_ane",
        "q135_doll"
      ],
      "evidence": "最後の客は洪水で避難し、返事を残さなかった。",
      "reason": "人形の呼びかけがあり、アネは食堂に留まる。過去の客と祖母を現在の出演者へ追加しない。",
      "visual": "返事待ちの人形、乾いた幻のパンと湯、応答による停止前の差分。"
    },
    "surfaced": {
      "decision": "person-evidence",
      "people": [
        "q135_ane",
        "q135_doll"
      ],
      "evidence": "人形とアネが地上の足場へ上がった。",
      "reason": "二者の浮上が明記される。アネはshore、人形はpartyが保持し、工房への引渡し前。",
      "visual": "地上の足場、補充する空気、運搬用の浮力具と縄、人形の運搬中差分。"
    },
    "retrained": {
      "decision": "person-evidence",
      "people": [
        "q135_ane",
        "q135_doll"
      ],
      "evidence": "工房へ人形を据え、新しい宿の仕事を一つずつ教えた。",
      "reason": "人形は工房へ受渡し済みで、アネも同行済み。場所と作業の本文へ整理し、未確定の第三者は増やさない。",
      "visual": "工房の作業場所、据えた人形、三作業に新しい動きを加える差分。"
    },
    "stone_report": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "組合の受取窓口まで魔石を持ち帰った。",
      "reason": "アネは食堂に残り、窓口担当者は未定義。本文を持参時点へ整理し、魔石はfinishまでpartyが保持する。",
      "visual": "組合の魔石窓口、隊が所持している段階と引渡し後の差分。"
    },
    "refill": {
      "decision": "person-evidence",
      "people": [
        "q135_ane"
      ],
      "evidence": "地上の足場で息を整えた。",
      "reason": "reply_backでアネが同行し、refill_diveでも一緒に潜り直す。人形は食堂に残る。",
      "visual": "地上の空気補充、再潜水の準備。運び上げた人形の差分とは分ける。"
    },
    "entry_lift_ready": {
      "decision": "person-evidence",
      "people": [
        "q135_ane",
        "q135_doll"
      ],
      "evidence": "必要な道具を使って準備を整えた。",
      "reason": "entryから縄を消費した同じ食堂の準備後。アネと人形は食堂で、運搬開始前。",
      "visual": "縄と浮力具の準備済み差分。工房での受領済みにしない。"
    },
    "reply_lift_ready": {
      "decision": "person-evidence",
      "people": [
        "q135_ane",
        "q135_doll"
      ],
      "evidence": "必要な道具を使って準備を整えた。",
      "reason": "呼びかけを聞いた後の準備で、アネと人形は同じ食堂。応答して停止した経路とは異なる。",
      "visual": "返事待ちを保った浮力具と縄の準備。まだ浮上していない。"
    }
  },
  "next": "次はq136のトゥリと傭兵の表示・所在・同行の整理、扉と録音と守護者の描き分け。人物監査はq137。"
},
  q136:{
  "sourceSha256": "26462128b2de3efc242901aaf81943b27c6d716bf71586909641476a32d441f2",
  "identityNotes": [
    "依頼人は言語学者トゥリ。固定過去の調査と四結末での作業から、全8場面へ専用画と所在を接続した。録音台との往復と記録室・宿直室・破壊穴へ実同行する。個別物語改訂1→2で旧保存の到着履歴と旅程から所在を補う。隊だけが敗北救助や寄り道で場外へ移った時にトゥリを転送しない。",
    "入口の匿名の傭兵は供物を積む役。人数は未設定のまま、groupのエンティティmercenariesと呼称だけをentryへ接続した。一人とも複数人とも断定せず、個人画・代表者・同行・戦闘参加は追加しない。入口以外と勝利後の準備には表示しない。記録上の所在entryは最後に根拠のある地点であり、その後の同席を示さない。",
    "会話する扉は局所の装置。録音石の過去の番人、扉の発話、戦う封印守護者guard_4を同一人物へ統合せず、録音を現在の生身の人物として表示しない。守護者の戦闘画像は既存魔物素材を使用し、新しいNPC肖像の候補数へ加えない。",
    "名前はunspoken／real／aliasで保存され、実名と仮名の違いは来訪帳の記録。架空の実名を画像へ焼き込まない。研究・避難の許可、略奪の拒否と再申告、破壊穴の経路を区別し、破壊だけで来訪許可を得た絵にしない。",
    "既存5地点はregion_4_f2の扉(3,1)、辞書と録音石の台(5,3)、記録室(5,5)、宿直室(7,5)、別の入口(3,5)。新しい町や施設IDは不要。供物・辞書・録音石・来訪帳・封印・許可／拒否の扉・破壊穴・損傷記録・机・保存食・宿直室を局所背景と道具差分の候補にする。",
    "録音を調べず名乗る経路、実名／仮名、略奪を断られて再申告／辞退する経路、守護者戦の逃走・敗北・勝利後の準備と実歩行、四結末と報酬を保持する。現在は状態name以外に許可証・保存食・記録のitemはないため、既存の台詞や結末を新たな所持品と誤認しない。"
  ],
  "relatedClients": {},
  "people": {
    "q136_turi": {
      "label": "言語学者トゥリ",
      "status": "connected",
      "entity": "turi",
      "need": "専用画を全8場面へ接続済み。5旅程に実同行し、旧保存へ到着履歴・旅程から所在だけを追加する。辞書・論文・保存食は局所素材として残る。"
    },
    "q136_mercenary": {
      "label": "入口で供物を積む傭兵",
      "status": "connected",
      "entity": "mercenaries",
      "need": "人数未確定の役を呼称だけでentryへ接続済み。人数・代表者・単独画・入口以外への同行は追加しない。供物は別の素材候補。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q136_turi",
        "q136_mercenary"
      ],
      "evidence": "扉は来訪者へ同じ文を繰り返す。",
      "reason": "固定過去でトゥリは扉を調査し、傭兵は供物を積む。傭兵は入口の呼称だけで表示する。",
      "visual": "挨拶を繰り返す扉、供物、辞書の挨拶欄。"
    },
    "record": {
      "decision": "person-evidence",
      "people": [
        "q136_turi"
      ],
      "evidence": "番人が「お名前は？」と聞き返していた。",
      "reason": "録音を聞く場面であり、声の番人を現在の出演者へ追加しない。トゥリの調査経路として同行を接続済み。",
      "visual": "辞書、録音石、聞き返しを再生する状態。"
    },
    "purpose": {
      "decision": "person-evidence",
      "people": [
        "q136_turi"
      ],
      "evidence": "「ご用件は？」扉は次の返事を待つ。",
      "reason": "名乗りを記録した後の用件申告。トゥリの調査は続くが、傭兵の同席継続は明記されない。",
      "visual": "実名／仮名の来訪帳、用件待ちの扉。"
    },
    "refused": {
      "decision": "person-evidence",
      "people": [
        "q136_turi"
      ],
      "evidence": "「その用途では許可できません」扉は理由を告げた。",
      "reason": "拒否は略奪目的への回答。トゥリは辞退結末で別れの挨拶を訳して返し、再申告にもつながる。",
      "visual": "用途の拒否、再申告と辞退の選択。"
    },
    "study": {
      "decision": "person-evidence",
      "people": [
        "q136_turi"
      ],
      "evidence": "扉の案内どおり記録室まで来た。",
      "reason": "研究結末ではトゥリが論文に挨拶を書く。記録室までの同行と同席を接続済み。",
      "visual": "記録室の机、運んだ記録、論文の冒頭。"
    },
    "shelter": {
      "decision": "person-evidence",
      "people": [
        "q136_turi"
      ],
      "evidence": "案内された宿直室へ着き、保存食を受け取った。",
      "reason": "避難結末でトゥリが保存食を受け取り礼を言う。宿直室の同行済みであり、渡し手は未特定。",
      "visual": "宿直室、寝具と保存食、避難用途の許可。"
    },
    "breached": {
      "decision": "person-evidence",
      "people": [
        "q136_turi"
      ],
      "evidence": "来訪帳の許可欄は空白のままにし、損傷を記録する。",
      "reason": "結末で研究者が損傷記録を担う。トゥリの同行済み。守護者を退けても許可済みにしない。",
      "visual": "破壊穴、空白の許可欄、損傷記録。"
    },
    "entry_break_ready": {
      "decision": "person-evidence",
      "people": [
        "q136_turi"
      ],
      "evidence": "戦いに勝利し、先へ進む道が開いた。",
      "reason": "戦闘勝利後も入口で出発待ち。破壊経路の記録を担うトゥリは同行済みだが、別の穴へ到着済みにはしない。",
      "visual": "守護者戦後の入口、これから通る破壊穴。"
    }
  },
  "next": "q136の人物表示・実同行は接続済み。扉・供物・辞書・録音石・来訪帳・記録室・宿直室・破壊穴の局所差分は残る。次はq137の人物の所在・同席・表示形式を整理し、人物監査はq138。"
},
  q137:{
  "sourceSha256": "9d7be2b417293b98708deac80030715fe4dd84c6646d4a2acee24734bfd6b15b",
  "identityNotes": [
    "写本師エル・消防係・館長の三役が固定過去に登場する。entryの館長への言及と各人の現在の目標から、選書棚での表示を採用した。エルと館長は専用画、消防係は人数未確定の呼称表示。消防係のgroupは表示方式であり複数人と断定するものではない。",
    "q082の商人のエルとは役職が異なり、名前だけで同一人物へ統合しない。館長の過去の避難順の誤りを、現在の負傷者や生存者の人数へ変換しない。",
    "closedの館長は結末で閉扉音を聞き休止を受け入れるため表示する。直接封鎖と本を戻してからの封鎖では、三役ともentry→transit→exitへ退避する。closedでエル・消防係は表示しない。他の旅程では同行させず、read・受入室・組合・replace_bookにも配置しない。entryに残る状態は最後に根拠がある所在で、画面外の継続同席を主張しない。",
    "三冊はmedicine・family・languageの別item。bookとpages、各本の読解履歴を保持し、3段階を読み終えた一冊だけを冷えた状態として示す。読み終えた児童書は手掛かりで、三冊の回収対象とは別。記憶魔法の火を時間制限や通常の燃料・攻撃へ置き換えない。",
    "既存5地点はe2_burnt_libraryの選書棚(3,1)・読む机(7,3)・封鎖口(1,1)、pilgrim_archiveの受入室、pilgrim_unionの増援相談。新しい町や避難施設は不要。読書進捗による机の差分と、持参・預託・申請・封鎖の段階を分ける。",
    "携行経路は受入室到着後のfinishで本を渡す。増援準備経路は受入室到着で一冊を預け、組合到着後に申請する。途中封鎖は本を棚へ戻してから封鎖口へ移る。残る本を回収済みにせず、未読段階の持出不可・三冊の読み分け・5結末と報酬を保持する。"
  ],
  "relatedClients": {
    "q082": "商人のエル"
  },
  "people": {
    "q137_el": {
      "label": "写本師エル",
      "status": "connected",
      "need": "専用画をentryだけに接続。読む机・受入室へ同行しない。",
      "entity": "el"
    },
    "q137_firefighter": {
      "label": "封鎖を望む消防係",
      "status": "connected",
      "need": "人数未確定の呼称だけをentryへ接続。個人画・人数を追加しない。",
      "entity": "firefighter"
    },
    "q137_librarian": {
      "label": "燃え残る図書館の館長",
      "status": "connected",
      "need": "専用画をentryとclosedへ接続。封鎖の2旅程で三役の退避を実施。",
      "entity": "librarian"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q137_el",
        "q137_firefighter",
        "q137_librarian"
      ],
      "evidence": "館長が何冊も開いたままにしたため、未完の読書の火が続いていた。",
      "reason": "固定過去に三役の現在の目標がある。選書棚での対立を表示する編集判断を含む。別の場面への自動的な継続出演は採用しない。",
      "visual": "冷たい児童書、焦げた棚、開いた複数冊と続く火、三冊の選択。"
    },
    "read": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "他の本を開かず、この一冊の続きを読む。",
      "reason": "探索隊の読書行為が本文。エルの代読や館長の立会いは書かれておらず、人物の継続同席は保留する。",
      "visual": "選んだ本、三段階の進捗、燃える状態と読了して冷えた状態。"
    },
    "carry_medicine": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "冷たくなった一冊を受入室へ届けた。",
      "reason": "薬学書の持参であり、受取担当者やエルの同席は未特定。finishでの受渡し前。",
      "visual": "薬学書の持参と受領後。残る家族記録・言語書を救出済みにしない。"
    },
    "carry_family": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "冷たくなった一冊を受入室へ届けた。",
      "reason": "家族の記録を持参した段階。受取担当者や記録にある家族を現在のNPCへ増やさない。",
      "visual": "家族記録の冷えた本、持参と受領後。名や家系を絵へ創作しない。"
    },
    "carry_language": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "冷たくなった一冊を受入室へ届けた。",
      "reason": "言語書の持参。話者や受取担当者の同席はなく、トゥリも名前の連想で追加しない。",
      "visual": "言語書の冷えた本、持参と受領後。未設定の文字や言語名は固定しない。"
    },
    "prepare_book": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "読了した一冊を受入室へ預けた。",
      "reason": "一冊を預けた記録であり、預かった人物は未特定。増援が合流した場面にはしない。",
      "visual": "預託済みの一冊、残る二冊、追加人員と道具の申請前。"
    },
    "requested": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "次の救出に必要な人員と道具を申請した。",
      "reason": "組合への申請のみ。担当者や応援班を新しい人物として増やさない。",
      "visual": "申請書と準備待ち、未救出の蔵書。全冊救出の完了印は付けない。"
    },
    "replace_book": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "読んでいた本を閉じて棚へ戻した。",
      "reason": "本の返却作業で、entryと同じ棚というだけで三役の同席を確定しない。",
      "visual": "読解途中または読了した本を閉じて棚へ返した状態、退避の動線。"
    },
    "closed": {
      "decision": "person-evidence",
      "people": [
        "q137_librarian"
      ],
      "evidence": "全員が外へ出たことを確かめ、火の区画を閉じた。",
      "reason": "結末で館長が閉扉音を聞いて休止を受け入れる。三役とも封鎖口へ退避するが、この場面の表示は館長だけ。新しい人数や役は追加しない。",
      "visual": "閉じた封鎖口、区画内に残る本、未回収のまま保存する差分。"
    }
  },
  "next": "三役の表示・退避・旧保存移行は接続済み。専用の棚・読む机・封鎖口・受入室・申請窓口と本の状態差分は未制作。次はq138の二人の表示と既存同行を整理し、人物監査はq139。"
},
  q138:{
  "sourceSha256": "f6e9aee98c2e167bb7eb57d3b393a3eab78984869a4fce9be11f1b3fd668f840",
  "identityNotes": [
    "探検家ナルと弟子イラは別の二人。依頼人の探索組合を窓口係へ変換しない。本文の名と役職で識別し、他の人物へ名前だけで統合しない。",
    "イラはpupil・explored・mediated、ナルはcall・mediatedへ専用画で接続した。pupilのイラは実際に休息所にいる間だけ表示し、単独出発後に残さない。entryの地図と足跡は本人の同席根拠ではなく、reportedも特定の受取人を明記しない。共同探索の結末にあるナルの危険表示をexploredへの同席に拡張しない。",
    "現行ira・narlはperson、mapはitem。同行経路はイラと先へ進むpupil_together、ナルと戻るcall_escortだけ。ナルを呼ぶ往路ではイラは休息所に残る。同行拒否のsoloではイラへ地図を渡し、イラだけが先へ進む。隊の強制同行や和解を追加しない。",
    "地図を追うentry_mapだけが到着時にmapの履歴を記録し、足跡経路とは区別する。仲介後のfinishでイラへ、訂正報告後のfinishで組合へ地図を渡す。先へ同行する場合は功績の分担への合意を先に行う。",
    "保護の意図は探索権を奪った事実を取り消さない。礼と抗議を別々に聞き、訂正だけの帰還を救出・和解・未踏区画すべての確認へ読み替えない。4結末の93G・69EXP、戦闘なしを保持する。",
    "既存4地点はe2_sand_galleryの地図と足跡(5,1)、休息所(3,7)、先の調査地点(13,7)、pilgrim_union。新しい町は不要で、地図の虚偽・危険度・退路、共同探索と単独探索、手渡しの前後を局所差分へ分ける。",
    "mediatedの本文はイラへ渡す訂正図を確かめる描写へ整理し、finishでpartyからiraへ渡す既存の時点に合わせた。物語改訂1と保存内容は維持し、旧保存の待機本文は旧文のまま再開する。現場接続前の旧受注経路には人物状態やcastを追加しない。"
  ],
  "people": {
    "q138_ira": {
      "label": "弟子イラ",
      "status": "connected",
      "need": "専用画をpupil・explored・mediatedへ接続。pupilはiraAtがpupilの間だけ表示し、単独出発後の完了保存に姿を残さない。",
      "entity": "ira"
    },
    "q138_narl": {
      "label": "探検家ナル",
      "status": "connected",
      "need": "専用画をcall・mediatedへ接続。組合から休息所へ戻る既存の実同行を使う。",
      "entity": "narl"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "弟子イラの足跡は、まさにその先へ続く。",
      "reason": "地図と足跡の観察で、ナルもイラも現在の同席は書かれていない。",
      "visual": "行き止まりと記された地図、先へ続く足跡、詳細な休息地点。"
    },
    "pupil": {
      "decision": "person-evidence",
      "people": [
        "q138_ira"
      ],
      "evidence": "イラは休息所で見つかった。",
      "reason": "イラ本人を発見する。師が過去に準備した退路の説明からナルの同席を追加しない。単独出発後の完了状態ではイラも表示しない。",
      "visual": "休息所、退路情報、功績の分担への合意と同行拒否の選択。"
    },
    "explored": {
      "decision": "person-evidence",
      "people": [
        "q138_ira"
      ],
      "evidence": "イラと休息所の先を調べた。",
      "reason": "合意後にイラと共同探索する。ナルは別の場所にいるので描かない。",
      "visual": "共同探索と功績の分担、危険度を区別した訂正図。"
    },
    "call": {
      "decision": "person-evidence",
      "people": [
        "q138_narl"
      ],
      "evidence": "組合でナルへイラの居場所と意向を伝えた。",
      "reason": "組合でナル本人に伝え、次の移動で休息所へ同行する。イラはその場にいない。",
      "visual": "組合での説明、帰路と休息所の位置、返答を聞く準備。"
    },
    "mediated": {
      "decision": "person-evidence",
      "people": [
        "q138_ira",
        "q138_narl"
      ],
      "evidence": "二人が同じ休息所で話した。",
      "reason": "実際の帰着後に二人が会う。礼と抗議を別々に扱い、強制和解や新しい関係を断定しない。",
      "visual": "二人の対話、渡す訂正図の確認とfinishでの手渡し。"
    },
    "reported": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "確認できた範囲だけを報告した。",
      "reason": "組合の受取人は特定されていない。ナルの所在が組合というだけで出演させず、イラの帰還も追加しない。",
      "visual": "訂正図の持参と受領、確認済み範囲と未確認範囲。"
    }
  },
  "next": "イラ・ナルの人物画と既存の所在・同行への接続、単独出発後の表示条件、本文の受渡し時点は整理済み。地図・足跡・退路・休息所・共同と単独の探索・組合報告の差分は未制作。次はq139の5役の表示・条件付き同行、人物監査はq140。"
},
  q139:{
  "sourceSha256": "a20a4f64fec03314b3ca9462b51baaf43406540b79610838ae24a89394bcf1d5",
  "identityNotes": [
    "救助責任者セナと匿名の地質師はentryで直接発言する二役。篝火q202の訓練を担当するセナとは名前だけで同一人物へ統合しない。具体的な年齢・性別・人数・負傷の程度は新設しない。",
    "既存crowd・injured・helpersは三つのgroup。声の多い側の生存者、声を出せない負傷者、詰所から同行する応援班を区別し、群衆を一人の代表画へ置換しない。三群の人数や構成は未設定で、呼称表示を第一候補とする。",
    "listenは壁を通した声と振動の観察で、声の発生源を個人の立ち絵として見せない。反響があることと二組の生存者が実在することを同時に保つ。少ない声を無人、反響を偽の救難と断定しない。",
    "セナと地質師の全経路同行は明記されない。wounded結末ではセナが道具を回すが、それはfinish後の描写であり、wounded_homeの到着直後へ自動配置しない。詰所の受入班と同行するhelpersを同一の構成員だと決めず、新しい窓口係も増やさない。",
    "helpersはrequest_helpで呼び、returnから同行する。collect_injured_help・collect_crowd_helpへ接続し、共用both_homeでは応援経路の到着履歴を表示条件にする。初期所在がrescueというだけで自力の縄経路のboth_homeへ表示しない。単なる所在判定では区別できない。",
    "排水と送気はpump・airの別地点への実到着で確定する。縄二つの経路は準備場面で一回消費し、無料の応援経路も保持する。掘り出した段階と詰所へ到着した救出確定を分け、injuredRescued・crowdRescuedを早めない。",
    "既存6地点はe2_rescue_tunnelの分岐(1,1)、声の多い室(11,3)、負傷者の室(11,7)、排水口(3,5)、送気口(7,5)、pilgrim_rescueの救助詰所。新しい町は不要。二室・排水・送気・資材準備・応援到着・引継ぎを個別の状態差分にする。",
    "結末many・wounded・bothは各93G・69EXP。片側だけの救出は残室の救援を継続する結末として保ち、放棄や死亡を追加しない。救難笛の描写は小物候補で、所持品や消費アイテムへ自動変換しない。"
  ],
  "people": {
    "q139_sena": {
      "label": "救助責任者セナ",
      "status": "connected",
      "need": "entryだけへ専用画と所在を接続済み。全経路同行を追加せず、旧保存にはentryの所在だけを補う。",
      "entity": "sena"
    },
    "q139_geologist": {
      "label": "坑道の地質師",
      "status": "connected",
      "need": "entryだけへ専用画と所在を接続済み。全経路同行を追加せず、旧保存にはentryの所在だけを補う。",
      "entity": "geologist"
    },
    "q139_crowd": {
      "label": "声の多い側の生存者",
      "status": "connected",
      "need": "既存groupの所在と同行を保ち、発見・掘り出し後・地上到着の該当場面へ呼称を接続済み。",
      "entity": "crowd"
    },
    "q139_injured": {
      "label": "声を出せない負傷者",
      "status": "connected",
      "need": "既存groupの所在と同行を保ち、発見・掘り出し後・地上到着の該当場面へ呼称を接続済み。",
      "entity": "injured"
    },
    "q139_helpers": {
      "label": "同行する応援班",
      "status": "connected",
      "need": "既存helpersへ呼称を接続済み。応援経路だけで実同行し、both_homeではcollect_crowd_help_escortの到着履歴を条件にする。",
      "entity": "helpers"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q139_sena",
        "q139_geologist"
      ],
      "evidence": "声の多い側をセナは指す。地質師は反対側の水位が低いと言う。",
      "reason": "セナと地質師がその場で判断を述べる。地下の生存者はまだ見えていない。",
      "visual": "分岐、崩落、二方向の声、水位の違い、壁へ当てる器。"
    },
    "rooms": {
      "decision": "person-evidence",
      "people": [
        "q139_injured"
      ],
      "evidence": "静かな側には声を出せない負傷者がいた。",
      "reason": "負傷者の室で本人たちを発見する。別室の群やセナ・地質師の同席は追加しない。",
      "visual": "負傷者の支援、二室の位置と音の違い、排水と送気の準備判断。"
    },
    "air": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "空気は通った。",
      "reason": "送気の状態と救助方法の判断。応援班はまだ呼んでおらず、生存者も別室にいる。",
      "visual": "送気口、両室への通気、縄二つと無料応援の選択。"
    },
    "listen": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "声の多い側の振動を測った。",
      "reason": "壁越しの測定であり、まだ掘り出していない生存者の顔や身体を見せる根拠にはしない。",
      "visual": "器と壁の接触、声と振動、反響と発生源の区別。"
    },
    "many_ready": {
      "decision": "person-evidence",
      "people": [
        "q139_crowd"
      ],
      "evidence": "多い側の組を掘り出した。",
      "reason": "掘り出した群はこの室にいる。まだ地上への到着・救出完了ではない。",
      "visual": "開いた崩落部、連絡を保つ退路、地上への出発準備。"
    },
    "many_home": {
      "decision": "person-evidence",
      "people": [
        "q139_crowd"
      ],
      "evidence": "多い側の組が詰所へ着いた。",
      "reason": "到着した群を示す。残る室の負傷者・呼んでいない応援班は加えない。",
      "visual": "多い側の帰還、残室への救援継続の記録。"
    },
    "wounded_home": {
      "decision": "person-evidence",
      "people": [
        "q139_injured"
      ],
      "evidence": "負傷者を詰所の班へ引き渡した。",
      "reason": "帰還した負傷者を表示候補とする。受入班の構成やfinish後のセナの所在を到着直後へ固定しない。",
      "visual": "支援と引継ぎ、救難笛、もう一室へ回す道具。"
    },
    "drain": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "排水口へ着き、水の流れを外へ逃がした。",
      "reason": "排水作業のみ。地質師の自動同行や別室の生存者を加えない。",
      "visual": "排水口と水流、排水前後、別地点にある送気口。"
    },
    "request_help": {
      "decision": "person-evidence",
      "people": [
        "q139_helpers"
      ],
      "evidence": "詰所へ応援を求めた。",
      "reason": "次のreturnが応援班との同行を明記するため、出発前に応じる班の呼称を候補とする編集判断を含む。受入班全員との同一性は確定しない。",
      "visual": "応援要請、送気を維持する引継ぎ、未救出の二室。"
    },
    "collect_injured": {
      "decision": "person-evidence",
      "people": [
        "q139_injured"
      ],
      "evidence": "負傷者を支えられる状態にし、もう一室へ向かう。",
      "reason": "自力の縄経路で負傷者を支える。まだ応援班は同行していない。",
      "visual": "縄と支持、もう一室へ運ぶ準備、救出未確定。"
    },
    "collect_crowd": {
      "decision": "person-evidence",
      "people": [
        "q139_injured",
        "q139_crowd"
      ],
      "evidence": "二室の生存者が揃った。",
      "reason": "負傷者を連れて多い側へ実到着し、二群が揃う。地上への救出完了はまだ。",
      "visual": "二群の合流、出口への動線、地上到着待ち。"
    },
    "collect_injured_help": {
      "decision": "person-evidence",
      "people": [
        "q139_injured",
        "q139_helpers"
      ],
      "evidence": "負傷者を支えられる状態にし、もう一室へ向かう。",
      "reason": "returnで同行してきた応援班が負傷者の室にいる。班をその場へ瞬間移動させず、実旅程で合わせる。",
      "visual": "応援班による支持と役割の引継ぎ、次室への出発。"
    },
    "collect_crowd_help": {
      "decision": "person-evidence",
      "people": [
        "q139_injured",
        "q139_crowd",
        "q139_helpers"
      ],
      "evidence": "二室の生存者が揃った。",
      "reason": "負傷者と応援班の同行で二群が合流する。三群を個別の呼称で区別する。",
      "visual": "二室の生存者と応援班、地上へ運ぶ隊列。"
    },
    "both_home": {
      "decision": "person-evidence",
      "people": [
        "q139_injured",
        "q139_crowd",
        "q139_helpers"
      ],
      "evidence": "二室の生存者が地上の詰所へ着いた。",
      "reason": "二群は両経路で到着する。helpersは応援経路の到着履歴がある場合だけ表示候補。自力経路では同じ詰所という理由だけで表示しない。",
      "visual": "二室の帰還、支援の引継ぎ、応援同行の有無による差分、救難笛。"
    },
    "air_tools_ready": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "必要な道具を使って準備を整えた。",
      "reason": "縄二つを支払った送気口での準備。二群はまだ別室、応援班も呼んでいない。",
      "visual": "消費済みの縄二つ、準備完了と出発待ち、繰返し課金しない状態。"
    }
  },
  "next": "二人の専用画・三群の呼称・応援帰還だけの条件・旧保存移行は接続済み。器・反響・崩落・水位・排水・送気・縄・笛・二室と詰所の差分は未制作。次はq140の人物表示と所在、人物監査は沈没城q061。"
},
  q140:{
  "sourceSha256": "d10f6ed51a862e84ffd5f051c79d717f630c690a31140899fa58aaf630765259",
  "identityNotes": [
    "隊長ボロはtalkで入域条件を直接述べる人物。maintenanceに専用personと所在・専用画を接続した。entryの状況説明だけから同席を決めず、組合へ同行させない。",
    "倒れた整備員は既存personのworker。accidentで支えて運び、accident_carryの実到着でmaintenanceへ移る。talkの表示はworkerAtとhelpedの両方で制限し、直接交渉では現場に残る。",
    "事故の整備員と整備隊全員を同一視せず、人数・氏名・負傷の程度・年齢・性別を追加しない。協定結末で部下へ帰れと告げる描写はfinish後で、組合の到着場面へボロや部下を自動配置しない。",
    "既存5地点はe2_chapel_worksの入口(1,1)、庫(11,3)、事故現場(3,7)、整備区画(11,7)、pilgrim_union。入口の当番表・休業札と止まった罠、事故前後、直接交渉と救助後、持出品・申告・閉鎖提案を差分として分ける。新しい町は不要。",
    "goodsはtake_leaveの出発時にpartyへ移る。takeの本文を持ち出す品を確かめる描写へ訂正した。旧保存の待機本文は保持する。略取の帰着を入域許可とせず、協定経路で持出品を創作しない。helped・declaredと四結末の93G・69EXPを保持する。"
  ],
  "people": {
    "q140_boro": {
      "label": "整備隊長ボロ",
      "status": "connected",
      "entity": "boro",
      "need": "maintenanceに専用画・所在を接続し、talkだけに表示する。"
    },
    "q140_worker": {
      "label": "事故に遭った整備員",
      "status": "connected",
      "entity": "worker",
      "need": "既存workerへ専用画を接続。accidentと救助到着後だけのtalkへ表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "罠の横の札は呪文でなく当番表だった。",
      "reason": "当番表と背景事情の説明。ボロの同席は確定しない。",
      "visual": "入口の当番表、休業札、稼働を止めた罠。"
    },
    "talk": {
      "decision": "person-evidence",
      "people": [
        "q140_boro",
        "q140_worker"
      ],
      "evidence": "持出品を申告し、入域日を限る協定なら検討すると言った。",
      "reason": "ボロが直接述べる。workerはhelpedかつworkerAtがmaintenanceの時だけ表示し、直接交渉と区別する。",
      "visual": "入域条件、直接交渉と事故救助後、整備区画。"
    },
    "take": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "止まった罠の先の庫へ着いた。",
      "reason": "庫の品と帰路の場面。守衛や整備員の同席は追加しない。",
      "visual": "庫、持出前後、品の保持者と出発時の対応。"
    },
    "looted": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "入域の許可を得たことにはしない。",
      "reason": "持出品の帰着。特定の受付係を創作しない。",
      "visual": "持出品と調査記録、無許可のままの帰着。"
    },
    "accident": {
      "decision": "person-evidence",
      "people": [
        "q140_worker"
      ],
      "evidence": "倒れた整備員を作業場所から引き出した。",
      "reason": "本人を支え、隊長の区画へ運ぶ直前。ボロはここにいるとは書かれていない。",
      "visual": "作業場の事故、救助と運搬の準備。"
    },
    "declared": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "持出品がない今回の記録も記した。",
      "reason": "協定の提出で、ボロや整備員が組合へ同行する根拠はない。",
      "visual": "協定、持出申告、入域日と休業日。"
    },
    "closed": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "修理期間の閉鎖を組合へ提案し、受理されたことを確かめた。",
      "reason": "提案受理の記録。窓口の担当者は未指定。",
      "visual": "閉鎖提案と受理の記録、修理期間。"
    },
    "left": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "調査した範囲だけを引き継いだ。",
      "reason": "交渉を残した帰着。特定の人物を自動配置しない。",
      "visual": "調査報告、未成立の入域権、交渉への引継ぎ。"
    }
  },
  "next": "二役の専用画・所在に従う表示と旧保存移行、持出品の本文と出発時点の整合は接続済み。既存5地点の札・当番表・事故・持出品・協定・申告の局所差分は未制作。次はq061の救難図の受取先表示、人物監査はq062。"
},
  q061:{
  "sourceSha256": "623e3ea9274ffa8aa8316523371f450ba32d3c6843d8e3adf5402183e1a349e9",
  "identityNotes": [
    "依頼人は航海士のナギだが、現場の本文には同席がなく、名が出るのは結末。篝火q206のナギとは同定せず、依頼人欄だけで現場へ追加しない。",
    "entryの救難隊の問いは依頼の経緯としても読める。沈没城での同席や探索への同行は確定せず、二つの空気室にも人物を補わない。",
    "rescue_reportはroyal_rescueで救難隊へ図を渡した場面。受取側を集団名だけで表示し、人数・代表者・個人画やナギとの同一性を追加しない。港の受取人は本文で特定されていない。",
    "既存5地点はregion_7_f1の発見地点(9,11)、第一空気室(9,5)、第二空気室(15,3)、royal_rescue、royal_harbor。新しい町を作らず、乾いた線・空気溜まり・二室の確認前後・救難用と海上用の記載を局所差分にする。",
    "図はentry出発時に隊が持ち、救難隊・港への実到着で渡す。tested=1の二室確認が救難図の引継ぎ条件で、第一室のみでは不可。手元に残す経路と異なる三結末の報酬を維持する。"
  ],
  "people": {
    "q061_rescuers": {
      "label": "救難図を受け取る救難隊",
      "status": "connected",
      "need": "rescue_reportだけに集団名を接続済み。物語改訂1→2で旧保存へrescueの所在だけを補い、二室確認・実到着の受渡し・旧受注経路を保持する。個人画・人数・代表者・城内同行は追加しない。",
      "entity": "rescuers"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "救難隊はこの図を外洋でも使えるか尋ねた。",
      "reason": "依頼の経緯としての質問で、発見地点での同席や同行は確定しない。",
      "visual": "濡れない線と沈没城の上部、図を得る前後。"
    },
    "air": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "最初の線の終点には空気が残り、息継ぎができた。",
      "reason": "隊が空気室を確かめる描写。ナギや救難隊の同行を追加しない。",
      "visual": "第一空気室、息継ぎと未検証の次の線。"
    },
    "second_air": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "次の線は水面と逆向きに上がり、別の空気室へ着いた。",
      "reason": "第二室の検証で、現場の相手の発言や動作はない。",
      "visual": "第二空気室、海面の方角との不一致と二室の検証記録。"
    },
    "rescue_report": {
      "decision": "person-evidence",
      "people": [
        "q061_rescuers"
      ],
      "evidence": "救難隊へ実際に歩いた二室の図を渡した。",
      "reason": "royal_rescueで図を受け取る救難隊の根拠。個人や人数は確定しない。",
      "visual": "引き渡した図、城内専用の欄外注記、二室の記録。"
    },
    "sea_report": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "港で海面の航路として図を渡した。",
      "reason": "受取人の呼称・同一性が未指定。ナギや救難隊を自動配置しない。",
      "visual": "港へ渡した図、空気室の未検証と海上航路としての誤用。"
    }
  },
  "next": "救難図の受取先表示と旧保存移行は接続済み。既存5地点の乾いた線・二室の確認・救難用と海上用の図の差分は未制作。次はq062の遺族の集団名、人物監査はq063。"
},
  q062:{
  "sourceSha256": "75e88cac1cb0f33b4785fd656e2ce21c70c3626b91ea945c832c084b48ae8e1b",
  "identityNotes": [
    "依頼人は潜水士のナオだが、現場の本文には本人の発言・動作がない。依頼人欄だけで同席や同行を追加しない。",
    "entryでは遺族が外布を広げて浮きを子供へ切り分けたと話し、testimonyでは遺族へ外布を渡して公開範囲を相談する。既存group heirsの所在と同行を用い、人数・氏名・代表者・顔を新設せずentry・testimonyへ集団名を接続済み。",
    "遺族はheirs経路だけでentryからwitnessへ実同行する。names・treasureではentryに残り、展示室へ自動配置しない。王と子供たちは過去の話で、contract結末の救われた老人もfinish前の展示場面へ先行追加しない。",
    "既存3地点はregion_7_f1の発見地点(11,9)、royal_exhibit、royal_witness。新しい町を作らず、外布の切断跡・幼児用の浮き・救助名簿・同時展示と外布だけの展示・公開前の証言を局所差分にする。",
    "外布と名簿はnames出発時に隊が持ち、展示室到着で共に渡す。heirsでは外布だけを持ち出し、証言室到着でheirsへ渡す。treasureでは外布だけを展示室へ渡し、名簿はentryに残る。三結末の不均等な報酬と、王の別の失政を帳消しにしない結末を維持する。"
  ],
  "people": {
    "q062_heirs": {
      "label": "外布を広げて証言する遺族",
      "status": "connected",
      "need": "entry・testimonyの既存group heirsへ集団名だけを接続済み。物語改訂1と旧保存の全値を維持し、heirs経路だけの同行と到着時の外布受渡しを保持する。展示室への同行・代表者・人数・個人画は追加しない。",
      "entity": "heirs"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q062_heirs"
      ],
      "evidence": "救助名簿の横で、遺族が豪華な外布を広げた。",
      "reason": "遺族本人の動作と発言がある。既存heirsの所在を使い、ナオや過去の王・子供を同席させない。",
      "visual": "外布の切断跡、救助名簿、小さな救命具との対応。"
    },
    "names_shown": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "外布と救助名簿を同じ展示台へ置いた。",
      "reason": "二資料を並べた場面で、遺族はentryに残る。展示の担当者や見学者は特定されていない。",
      "visual": "外布と名簿の同時展示、浮きの用途を示す対応。"
    },
    "testimony": {
      "decision": "person-evidence",
      "people": [
        "q062_heirs"
      ],
      "evidence": "証言室で遺族へ外布を引き渡し、公開の範囲を相談した。",
      "reason": "遺族へ実到着で布を渡し、公開前の相談をする。人数や代表者を確定しない。",
      "visual": "引き渡した外布、公開前の証言、名簿の未公開。"
    },
    "treasure_shown": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "豪華な外布だけを展示室へ納めた。",
      "reason": "外布だけを納める場面。結末の救われた老人を先行表示せず、遺族も移動させない。",
      "visual": "外布だけの展示、持ち込まれていない名簿、用途を欠く展示札。"
    }
  },
  "next": "遺族の2場面の集団名表示と既存の同行・外布と名簿の保持者・旧保存・三結末は検証済み。既存3地点の局所差分は未制作。q063の全4場面は同席人物の根拠なし。次の人物監査はq064。"
},
  q063:{
  "sourceSha256": "82d2f362847a3234cc750336ee30520caa607347c767c85d3dc117f8e0702219",
  "identityNotes": [
    "依頼人は城址調査団のミオだが、全4場面に本人の発言や動作はない。王室の住人・調査団員・梯子の係員も現場へ追加しない。既存エンティティはpartyだけ。",
    "balanceの重り1個・2個・過多の三つの本文を確認した。梯子の調整と安全な足場の描写であり、隊以外の人物の同席根拠はない。",
    "既存3地点はregion_7_f1の入口(13,7)、重りの調整場(13,9)、通気孔(15,7)。新しい町を作らず、浮く階段・輪・重りの数・高さの整合・柱への固定・通気孔の足場を局所差分にする。",
    "重り2個での固定、入口へ実際に戻ってからの乗り移り、過多から外して再調整する手順、通気孔への実到着を保つ。柱へ固定する経路の増水時の制限と、使用後に浮く避難梯子へ戻す結末を混同しない。"
  ],
  "people": {},
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "階段が潮と逆に浮き上がる。",
      "reason": "階段と重りの輪の観察。依頼人ミオの同席は記述されていない。",
      "visual": "浮き上がる階段、外れた重りと輪。"
    },
    "balance": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "一つでは梯子が高すぎる。",
      "reason": "重り1個・2個・過多の全分岐は梯子の高さと足場の説明。別の操作者や係員は追加しない。",
      "visual": "重り1個・2個・3個、高すぎる／入口と揃う／沈みすぎる状態。"
    },
    "aligned": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "調整した梯子の入口まで戻り、王室への乗り移りを試した。",
      "reason": "隊の帰着と移動の確認。王室の住人や調査団の同席はない。",
      "visual": "入口と揃った梯子、乗り移り、使用後に浮く避難梯子へ戻す状態。"
    },
    "detour": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "調整をやめて通気孔まで迂回した。",
      "reason": "隊が迂回路の足場を確かめる場面。現場の相手の発言や動作はない。",
      "visual": "通気孔の帰路と足場、調整を完了していない梯子。"
    }
  },
  "next": "全4場面は同席人物の根拠なし。人物画・人物定義・castの追加は不要。既存3地点の階段・重り・固定方法・通気孔の局所差分は未制作。次はq064の本文・所在・出演根拠を監査する。"
},
  q064:{
  "sourceSha256": "0bc44322a2785e79fc6dd8d58f74ba99e349fc11c8f87362f4d9f69404dc36af",
  "identityNotes": [
    "依頼人は漁師のハル。砲声を待つというentryの叙述だけでは、城内の砲の前にいるとは確定できない。",
    "scheduleの相談相手は本文の呼称「漁師」で表示する。compromise結末にハルの名が出るが、相談相手の氏名や人数は特定されない。小屋への二つの往路で同じ役を使う。",
    "砲の前(8,12)・圧力管(7,9)はregion_7_f1、湾はroyal_bay、小屋はroyal_fishers。観測・魚群の避難・鐘への改造・時刻表の相談を既存4地点で描き分ける。",
    "圧力管へ到着した経路だけがobservedを得る。湾から小屋へ直接向かう場合も相談できる。鐘は砲の前への帰着で作動し、三つの結末は異なる報酬を持つ。"
  ],
  "people": {
    "q064_fisher": {
      "label": "漁師",
      "status": "connected",
      "entity": "fisher",
      "need": "漁師小屋のscheduleへ呼称を接続した。物語改訂1から2への移行ではfisherAtに小屋の所在だけを補う。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "漁師は次の砲声を待っている。",
      "reason": "砲声を待つ漁師への言及。砲の前で隊と同席する場所の記述はない。",
      "visual": "砲と魚群の動き、発砲前後の海面。"
    },
    "pressure": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "海獣が遠くを通ると圧力管が動き、砲が鳴った。",
      "reason": "遠くの海獣と警報機構の観測。漁師の同行は描かれない。",
      "visual": "海獣の影、作動する圧力管と砲。"
    },
    "bay": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "この湾には海獣が入れない。",
      "reason": "魚群の退避先を確かめる。湾で漁師と会う描写はない。",
      "visual": "海獣が入れない湾口、集まる魚群。"
    },
    "bell_ready": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "砲の前へ戻って圧力管を鐘へつなぎ、作動を確かめた。",
      "reason": "隊が戻って改造の結果を確かめる。",
      "visual": "砲と鐘、圧力管の接続前後。"
    },
    "schedule": {
      "decision": "person-evidence",
      "people": [
        "q064_fisher"
      ],
      "evidence": "観測した砲声と魚の移動を漁師へ伝え、網を引く時刻を相談した。",
      "reason": "村の漁師小屋で直接話す相手。湾からの経路では圧力管を未観測でも表示する。",
      "visual": "砲声と魚群を対照する時刻表、網を引く支度。"
    }
  },
  "next": "漁師小屋の呼称を接続済み。砲・圧力管・魚群・鐘・時刻表の局所素材が残る。"
},
  q065:{
  "sourceSha256": "0ed31ddd6e9050cd4ccf6b1b155addfce072325c1d5f956a97f2ffad23b2262c",
  "identityNotes": [
    "依頼人は葬送師のアオ。供油路の呼び名から本人の在席を確定せず、岸にいる遺族とは区別する。翌日油を回収する漁師はcontract結末の後日談。",
    "ashoreで灯を迎える遺族を集団名で表示する。q062で外布を広げる遺族とは別の役として扱う。",
    "既存3地点はregion_7_f1の灯の場(15,5)・供油路(15,3)とroyal_harbor。灯・遺灰・分断された油膜・潮の三段階・岸の弔いを局所差分にする。",
    "潮は選択で進み、phase=1で接続を選び、灯の場への帰着でconnectedを得る。儀礼用の油はsupply出発時に隊へ、現場到着時にlampへ移る。岸へ向かう二経路とも灯の到着後に遺族を表示する。"
  ],
  "people": {
    "q065_mourners": {
      "label": "岸で灯を迎える遺族",
      "status": "connected",
      "need": "直接帰岸・三つの潮位からの帰岸とも、灯が岸に届いたashoreに「遺族」と表示する。旧保存には岸の所在だけを補う。",
      "entity": "mourners"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "水上の灯が潮目で消えた。",
      "reason": "灯と油膜を観察する。アオの同席の記述はない。",
      "visual": "消えた灯、切れた二つの油膜。"
    },
    "tide": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "流れはまだ外へ向く。",
      "reason": "外向き・停止・内向きの三段階とも潮と油膜の描写。",
      "visual": "流れの方向、近づく油膜の端と接続可能な位置。"
    },
    "sent": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "供油路をつないだ灯を儀礼の場へ戻し、止まった潮へ送った。",
      "reason": "隊が戻り、灯を送る。結末で語られる葬送師の行動とは時点が異なる。",
      "visual": "止まった潮、つながった油膜、遺灰を送る灯。"
    },
    "oil_supply": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "葬送師の供油路に儀礼用の油が用意されている。",
      "reason": "隊が運ぶ分を確認する。油を渡す人物の描写はない。",
      "visual": "供油路にある油、出発後に隊が運ぶ油、灯に注いだ後を分ける。"
    },
    "oiled": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "灯の場へ儀礼用の油を運び、火が通るのを確かめた。",
      "reason": "隊が油を運んで火を確認する。翌日の漁師を先行表示しない。",
      "visual": "灯に届いた油、火と水面に残る油膜。"
    },
    "ashore": {
      "decision": "person-evidence",
      "people": [
        "q065_mourners"
      ],
      "evidence": "岸へ灯を持ち帰り、遺族の前へ置いた。",
      "reason": "直接の帰岸・潮待ち後の帰岸とも、岸に置かれた灯に立ち会う遺族の同席が明記されている。",
      "visual": "岸へ運び終えた灯と遺灰、火を囲む弔い。"
    }
  },
  "next": "岸の遺族は接続済み。灯・遺灰・油膜と岸の弔いの局所素材が残る。"
},
  q066:{
  "sourceSha256": "fb5139e5c0f2c05014c022820f8760b40bdcfdb1de0028ff3cd5a2609caf0b21",
  "relatedClients": {
    "q047": "歴史家のオミ"
  },
  "identityNotes": [
    "q047「一頁の戦争」と依頼人名が一致する。q047の記録の受取人とオミとの関係は未確認。",
    "展示札を準備した依頼人の意向は入口で語られる。本人がその場で札を伏せるのは記録室のevacuated。椅子の鎧に体はなく、生還者・家族の登場は結末で語られる。",
    "鎧は城の椅子から展示室へ運ぶ。乗船札を記録室で照合する経路では避難の事実を確認し、展示室へ運ぶ品も増える。"
  ],
  "people": {
    "q066_omi": {
      "label": "歴史家のオミ",
      "status": "connected",
      "need": "記録室のevacuatedだけに専用画を接続。旧保存にはomiAt=recordsを補い、鎧と乗船札は従来の保持者に残す。",
      "entity": "omi"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "珊瑚の椅子に鎧が座る。依頼人は「最後の軍議」と題した展示札を用意している。",
      "reason": "札を用意した依頼人に触れるが、城内にいるとは書かれていない。",
      "visual": "珊瑚の椅子、軍議を思わせる鎧。"
    },
    "empty": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "鎧には体がない。椅子の下から避難便の乗船札が出た。",
      "reason": "隊が空の鎧を持ち上げ、椅子の下に札を見つける。",
      "visual": "体のない鎧と現場に残る乗船札。"
    },
    "evacuated": {
      "decision": "person-evidence",
      "people": [
        "q066_omi"
      ],
      "evidence": "依頼人が自分の展示札を伏せた。",
      "reason": "記録室で照合結果を受け、依頼人自身がそれまでの展示札を伏せる。",
      "visual": "全員分の受領番号と伏せられた展示札。"
    },
    "entry_honor": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "鎧を展示室へ運び、ここまでに確認した内容を展示札へ記した。",
      "reason": "鎧を開けずに納める。展示室の立会人の動作は描かれない。",
      "visual": "戦死者の遺品として納める鎧。乗船札は城に残る。"
    },
    "empty_facts": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "鎧を展示室へ運び、ここまでに確認した内容を展示札へ記した。",
      "reason": "空の鎧だけを展示する。札の番号を照合する経路は通らない。",
      "visual": "空の鎧の展示。発見した乗船札は城に残る。"
    },
    "evacuated_rewrite": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "鎧を展示室へ運び、ここまでに確認した内容を展示札へ記した。",
      "reason": "照合後に避難の記録へ書き直す。展示室には特定の人物が描かれない。",
      "visual": "展示室に届いた鎧と乗船札、訂正した説明。"
    },
    "evacuated_limited": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "鎧を展示室へ運び、ここまでに確認した内容を展示札へ記した。",
      "reason": "照合後、避難先の断定を控えて展示する。見学者の言及は結末。",
      "visual": "展示室に届いた鎧と乗船札、空の鎧に限った説明。"
    }
  },
  "next": "記録室のオミを接続済み。椅子の鎧、乗船札、照合後の展示内容の局所素材が残る。"
},
  q067:{
  "sourceSha256": "f58640ffc51a55021bd197fa2c1db9235c9ce6b8c778e1deb4c7ff34e8b61ce0",
  "identityNotes": [
    "人魚は既存personのmermaid。絵を指す城門から実同行し、水位を揃えて開門する経路と小弁を閉めて退避する経路がある。直接の強制開放では入口に残る。",
    "入口で大門の即時開放を求める通行人は人魚と別の役。人数・氏名は未指定。通訳のスイが同席する記述はなく、通訳帳はinformedの後日談。",
    "region_7_f2の城門入口(17,3)・小弁(17,5)・大門(13,3)・退避水域(17,9)。圧力で押し戻された大門と、調圧後の開放、調圧前の強制開放を区別する。"
  ],
  "people": {
    "q067_mermaid": {
      "label": "絵で手順を示す人魚",
      "status": "connected",
      "need": "既存mermaidに専用画を接続。入口、押し戻された門、小弁、調圧後の開門、止水、退避到着に表示する。",
      "entity": "mermaid"
    },
    "q067_passers": {
      "label": "大門をすぐ開けたい通行人",
      "status": "connected",
      "need": "即時開門を求める入口の通行人を呼称で表示する。改訂1の保存には入口の所在だけを補う。",
      "entity": "passers"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q067_mermaid",
        "q067_passers"
      ],
      "evidence": "人魚は波、細い管、大きな門の絵を順に指した。通行人は大門をすぐ開けたいという。",
      "reason": "絵を指す人魚と、門を開けたいと発言する通行人がいる。",
      "visual": "波・細管・大門の三つの絵と指先。"
    },
    "surge": {
      "decision": "person-evidence",
      "people": [
        "q067_mermaid"
      ],
      "evidence": "大門が圧力で押し戻された。人魚が細い管の絵をもう一度示した。",
      "reason": "人魚が隊と大門へ移り、もう一度小管の絵を示す。",
      "visual": "圧力で押し戻された門と小管の絵。"
    },
    "balanced": {
      "decision": "person-evidence",
      "people": [
        "q067_mermaid"
      ],
      "evidence": "小管から水が流れ、内外の水位が揃った。人魚が大門の絵へ指を移す。",
      "reason": "最初に小管を選ぶ経路と大門からやり直す経路の双方で、人魚が弁に到着して大門の絵を指す。",
      "visual": "水位が揃った小弁と移る指先。"
    },
    "opened": {
      "decision": "person-evidence",
      "people": [
        "q067_mermaid"
      ],
      "evidence": "水位が揃ったことを操作足場で確かめ、大門を開いた。",
      "reason": "本文は隊の開門を描く。balanced_gateの同行者mermaidも、同じ操作足場に実到着する。",
      "visual": "水位の揃った大門と穏やかな流れ。"
    },
    "forced": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "大門の操作足場まで来て強制開放した。調圧を済ませた記録は付けない。",
      "reason": "直接の強制開放に同行者はおらず、人魚は入口に残る。",
      "visual": "調圧を経ず開いた門と荒い流れ。"
    },
    "stopped": {
      "decision": "person-evidence",
      "people": [
        "q067_mermaid"
      ],
      "evidence": "小弁を閉じて入水を止めた。人魚が移れる水域まで同行する。",
      "reason": "人魚は直接止水するときも押し戻された門から退くときも小弁へ同行する。調圧後の止水では既に同じ足場にいる。",
      "visual": "閉じた小弁、退避水域へ向かう人魚。"
    },
    "evacuated": {
      "decision": "person-evidence",
      "people": [
        "q067_mermaid"
      ],
      "evidence": "人魚が退避水域へ移ったのを確認した。",
      "reason": "stopped_escortで人魚と隊が退避水域へ実到着し、本文でも移動を確認する。",
      "visual": "入水が止まっている間に届いた退避水域。"
    }
  },
  "next": "人魚の専用画と入口の通行人を接続済み。絵の手順、小弁と大門の水位差、止水後の退避水域の局所素材が残る。"
},
  q068:{
  "sourceSha256": "86dd7c171c0a762f99c3161ea65261c6d532fee76a4b67656afbc4ac70df3939",
  "identityNotes": [
    "入口にいる吊上げ人は軽い綱を切ろうとしている。人数・氏名は未指定。依頼人の救難船長トウとは同定しない。帰路の三場面では隊が確認する状況だけが描かれる。",
    "避難筏に乗る人たちは既存groupのsurvivors。筏の準備中は同じ場所におり、どちらの移送方法でも別船まで実際に移る。吊上げ地点へは同行しない。",
    "地域はregion_7_f2の吊上げ地点(8,13)、避難筏(7,11)、別船(3,11)、漂流先(1,11)。漂流先は筏の所在で、隊が出向く場面はない。",
    "縄1本を使った準備の後、曳航を終えた経路だけで安全に切断できる。人だけを移した場合は荷を残して切るか固定できる。cargoAtは筏を指し続ける。入口でただちに切れば人も筏と流れる。"
  ],
  "people": {
    "q068_hoist_workers": {
      "label": "軽い綱を切ろうとする吊上げ人",
      "status": "connected",
      "need": "軽い綱を切ろうとする入口だけで呼称を表示する。",
      "entity": "hoistWorkers"
    },
    "q068_survivors": {
      "label": "避難筏の人たち",
      "status": "connected",
      "need": "筏、縄の準備中、移乗した別船で既存の所在に対応する呼称を表示する。",
      "entity": "survivors"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q068_hoist_workers"
      ],
      "evidence": "重い綱は城、軽い綱は水面の陰へ続く。吊上げ人は軽い方を切ろうとしている。",
      "reason": "軽い綱を切ろうとする当人が入口にいる。筏へ出向く前の場面。",
      "visual": "二本の綱の太さと張り、城と水面の陰。"
    },
    "raft": {
      "decision": "person-evidence",
      "people": [
        "q068_survivors"
      ],
      "evidence": "二つの錨は城と避難筏を別々に支え、軽い方にも人が乗っている。 筏から人の声がする。別船へ人を移すか、筏の綱ごと渡せる。",
      "reason": "軽い綱の側へ到着すると筏の人の声が届き、人が乗っていると分かる。",
      "visual": "人と荷の載る筏、城につながる軽い綱。"
    },
    "secured": {
      "decision": "person-evidence",
      "people": [
        "q068_survivors"
      ],
      "evidence": "人は別船へ移ったが、生活の荷が載る筏はまだ城へつながっている。",
      "reason": "どちらの本文でも避難者は別船に実到着している。筏自体が別船につながるのは曳航した場合。",
      "visual": "人と筏がつながった別船と、人だけが乗った別船を分ける。"
    },
    "hoist_cut": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "吊上げ地点へ戻り、船へ移した人と筏の所在を確かめて作業を終える。",
      "reason": "隊だけが吊上げ地点に戻る。人と筏は別船に残る。",
      "visual": "曳航後に安全に切る綱と別船の筏。"
    },
    "hoist_abandon": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "吊上げ地点へ戻り、船へ移した人と筏の所在を確かめて作業を終える。",
      "reason": "救助された人は別船に残る。荷を積む筏だけが完了操作で漂流先へ移る。",
      "visual": "切断前の綱と切断後に荷を載せて流れる筏。"
    },
    "hoist_fix": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "吊上げ地点へ戻り、船へ移した人と筏の所在を確かめて作業を終える。",
      "reason": "戻る隊が状況を確かめる。吊上げ人の立会いは明記されず、避難者は別船にいる。",
      "visual": "筏を曳いた場合と人だけ移した場合の固定状態。"
    },
    "raft_rope_ready": {
      "decision": "person-evidence",
      "people": [
        "q068_survivors"
      ],
      "evidence": "必要な道具を使って準備を整えた。ここから目的地まで運ぶ。",
      "reason": "縄1本を使って準備する時点では隊もsurvivorsも筏の場所にいる。別船への移動は次の選択から。",
      "visual": "軽い綱に渡す縄と、準備を終えて移動を待つ筏。"
    }
  },
  "next": "両役の表示を接続済み。城側と筏側の綱、人だけを移した別船、荷と筏の漂流の局所素材が残る。"
},
  q069:{
  "sourceSha256": "db2645383e5c31b256d493febfc881ea7b34d7e37313b3690de1181ed1cb88e1",
  "identityNotes": [
    "海王は入口で鉄片を門へ打ち込み、作業場で補修と通行条件を相談する。呼称は海王。種族・容姿は本文では決まらない。",
    "支払準備の2場面では隊はまだ同じ現場にいる。通過先では隊が振り返って遠くの海王を見る。同行者として配置しない。",
    "護衛は強行突破を選んだ戦闘の相手。入口の常設役とはしない。依頼人の漁師ハルが鉄板を積むのは結末で、港の報告場面に本人が立ち会う記述はない。",
    "補修税は入口か補修場で一度20Gを払う。支払済みで戻ると二重徴収せず、補修図は隊が実際に港へ運ぶ。"
  ],
  "people": {
    "q069_sea_king": {
      "label": "海王",
      "status": "connected",
      "entity": "seaKing",
      "need": "門前・補修場と各支払直後の4場面へ専用画を接続済み。旧保存は補修場の到着履歴から所在を補う。通過先の遠景と補修材の局所背景は残る。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q069_sea_king"
      ],
      "evidence": "海王は鉄片を求め、その場で城門の穴へ打ち込んでいる。",
      "reason": "鉄片を求めて穴へ打ち込む海王に隊が対面する。",
      "visual": "鉄片を求める手と、崩れた城門の穴。"
    },
    "passed": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "通行は済んだ。振り返ると海王は一人で次の穴を塞いでいる。",
      "reason": "隊は別の足場で振り返り、門を塞ぎ続ける海王を見る。隊の足場に海王は同席しない。",
      "visual": "通過した足場から見える、門に残る海王の遠景。"
    },
    "work": {
      "decision": "person-evidence",
      "people": [
        "q069_sea_king"
      ],
      "evidence": "通行税の鉄片は城門の補修材で、海王は崩壊した故郷を自分で塞いでいる。 運搬を分担すれば、各人が門前で止められずに済む。",
      "reason": "隊が実際に補修場に着き、海王の仕事を知って材料の当番や通行を相談できる。",
      "visual": "穴を塞ぐ作業場と補修材の寸法。"
    },
    "reported": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "港へ補修図を持ち帰り、次の船へ必要な材料を伝えた。",
      "reason": "隊が港へ図を届ける。次の船への伝言先をハル本人と同定する根拠はない。",
      "visual": "港で引き渡す補修図と次便の鉄板。"
    },
    "entry_pay_ready": {
      "decision": "person-evidence",
      "people": [
        "q069_sea_king"
      ],
      "evidence": "必要な道具を使って準備を整えた。ここから目的地まで運ぶ。",
      "reason": "入口で支払済み。次の選択までは隊も海王も門前におり、図の運搬は始まっていない。",
      "visual": "支払後の城門と通過先の足場。"
    },
    "work_single_ready": {
      "decision": "person-evidence",
      "people": [
        "q069_sea_king"
      ],
      "evidence": "必要な道具を使って準備を整えた。ここから目的地まで運ぶ。",
      "reason": "補修場で今回は通行税を払うと決めた直後で、隊はまだ港へ出発していない。",
      "visual": "支払った補修税と持ち帰る図。"
    }
  },
  "next": "海王の対面表示は接続済み。次はq070の港の人の呼称表示とq161の出演監査。城門・補修場・通過先からの遠景・港の補修図の局所背景が残る。"
},
  q070:{
  "sourceSha256": "cd0fec054d78e59d0da2142ae37cb56d946ca3bad7fcbf53bf9836b7cf549961",
  "identityNotes": [
    "港の人は既存group portPeople。港で避難を知らせるharbor_waitと高台到着後のsafeへ呼称を接続済み。人数・氏名・代表者・画像は追加しない。",
    "港から高台へは実同行し、到着するまでevacuatedはfalse。隊が制御台へ戻った後も港の人は高台へ留まる。",
    "依頼人は航海士のナギだが、現場で本人が同行する記述はない。全体浮上の戦闘相手と結末の被災者も会話の常設出演役にしない。",
    "搬出のみの経路では港の人が港に残り、避難後の中止経路では高台に残る。salvagedの受取人をその集団に固定しない。",
    "外郭→倉→中枢と避難の成立順、遺物の実運搬、通常探索の空気設備と物語の浮上状態の独立を保持する。"
  ],
  "people": {
    "q070_port_people": {
      "label": "港の人",
      "status": "connected",
      "entity": "portPeople",
      "need": "既存の所在と同行を用い、harbor_wait・safeの2場面へ呼称を接続済み。本文・物語改訂1・保存内容を保持する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "全体浮上の柄が一本、区画別の弁が三つ。",
      "reason": "制御機構と係留索を調べる場面。依頼人ナギや港の人が制御台へ来た記述はない。",
      "visual": "全体浮上の柄と三つの弁、港へ伸びる係留索。"
    },
    "districts": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "港の人が離れてから外郭、次に倉、最後に中枢を浮かせれば波を抑えられる。",
      "reason": "港の人の避難は離れた場所の作業。制御台へ戻るのは隊だけで、港の人は高台に留まる。",
      "visual": "避難完了・外郭・倉の作業段階が分かる制御台。"
    },
    "harbor_wait": {
      "decision": "person-evidence",
      "people": [
        "q070_port_people"
      ],
      "evidence": "港の人へ浮上作業を知らせた。",
      "reason": "隊が港に実到着して避難を知らせる相手。人数・代表者・氏名は未指定。",
      "visual": "係留索のそばで避難開始を待つ港の人の呼称。"
    },
    "safe": {
      "decision": "person-evidence",
      "people": [
        "q070_port_people"
      ],
      "evidence": "港の人が高台へ揃った。",
      "reason": "隊と高台まで実同行した港の人が揃っている。制御台への帰路には同行しない。",
      "visual": "高台の避難場所と係留索から離れた集団の呼称。"
    },
    "outer_raised": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "外郭の弁で浮上を確認した。",
      "reason": "外郭弁は隊が操作し、港の人は高台にいる。係員を補わない。",
      "visual": "外郭だけが浮上した状態と倉の弁へ向かう手順。"
    },
    "store_raised": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "倉の弁で浮上を確認した。",
      "reason": "倉の浮上確認に他人物の動作はなく、避難者は高台に留まる。",
      "visual": "外郭と倉が浮上し、中枢が残った状態。"
    },
    "core_raised": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "港の避難を含む作業記録を確かめる。",
      "reason": "隊が作業記録を確認する。結末のナギの図や新しい桟橋をここで先行表示しない。",
      "visual": "中枢までの浮上と避難記録。結末前の作業確認。"
    },
    "salvage": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "搬出庫の重要な遺物を回収する。",
      "reason": "隊の回収作業。港の人や学芸員が搬出庫にいる根拠はない。",
      "visual": "搬出庫の遺物。出発前はstore、出発後はpartyが保持する。"
    },
    "salvaged": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "港へ遺物を引き渡した。",
      "reason": "受取先は港という場所。避難をせず戻る場合と、避難後に戻る場合があり、港の人を共通の受取人にできない。",
      "visual": "実到着して引き渡した遺物。段階的浮上の中止時点と全体浮上未完了を保つ。"
    }
  },
  "next": "港の人の呼称表示を接続済み。制御台・三つの弁・係留索・高台・遺物の局所差分は残る。次はq161の剣士と祈祷師イネの表示、q162の監査。"
},
  q161:{
  "sourceSha256": "d05540b9ef6da2b837a8e9476f4460058a40913aa4ade2f8fa93d42d6e6b8cd6",
  "identityNotes": [
    "剣士は既存person patient。証言室のentry・consentと施療所のtreat_sera・treat_clinic・treat_recordedの5場面に同席する。記録具の貸出中は証言室に留まり、施療所へは隊と実同行する。氏名・傷の位置は未指定。容貌と衣装は美術設定として区別する。",
    "依頼人は祈祷師イネ。本文が本人の治療を明記するtreat_clinicだけを表示する。相談室や記録室へ同席・同行させない。treat_recordedの治療者は名指しされていないため、イネを自動表示しない。",
    "セラは既存の戦闘仲間。在隊・生存の条件を治療依頼と施療所で再確認し、条件を失った場合はイネの治療へ切り替えられる。選択肢から常設の別NPCを追加せず、treat_seraの待機中は治療者を固定しない。施療所への出発後にセラが離脱・戦闘不能となっても、既存旅程は到着でき、治療選択で再判定する。",
    "傷の声は本人の返事を聞けず、同じ言葉を繰り返す。亡き仲間を現在の同席人物や立ち絵へ変換しない。真実を知れば自動で同意するとは扱わず、保留の選択を維持する。",
    "20Gの記録具は貸出時に隊へ渡り、声を写すのは本人のもとへの実帰着後。録音経路の結末で本人へ渡す。録音と治療、保留は独立し、貸出拒否時の無料帰路、旧受注経路・待機本文を保持する。"
  ],
  "people": {
    "q161_patient": {
      "label": "傷の治療を相談する剣士",
      "status": "connected",
      "need": "既存patientの所在と実同行で5場面へ専用画を接続済み。傷・記録具・治癒状態を共通人物画に固定しない。",
      "entity": "patient"
    },
    "q161_ine": {
      "label": "祈祷師イネ",
      "status": "connected",
      "need": "施療所に所在を追加し、treat_clinicだけへ専用画を接続済み。旧保存にはineAt=clinicだけを補う。",
      "entity": "ine"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q161_patient"
      ],
      "evidence": "剣士は傷へ耳を寄せる。",
      "reason": "剣士本人の動作と認識が明記される。傷の声は繰り返される言葉であり、別の同席人物ではない。",
      "visual": "証言室の剣士。傷の声と本人の返答を分け、治癒や録音を先取りしない。"
    },
    "consent": {
      "decision": "person-evidence",
      "people": [
        "q161_patient"
      ],
      "evidence": "本人は声が失われることを承知し、今は痛みを治したいと答えた。",
      "reason": "本人の希望を聞く対面場面。録音済みの分岐でも本人が再生の決定権と治療への同意を述べる。",
      "visual": "同じ剣士との相談。記録済みかどうかと保留できる状態を区別する。"
    },
    "borrow": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "声を写す記録具の貸出は20G。",
      "reason": "貸出の条件はあるが、担当者の発言・姿は記されていない。剣士は証言室に残る。",
      "visual": "記録室の貸出道具と20Gの条件。借りずに戻る経路を残す。"
    },
    "record_ready": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "記録具を受け取った。",
      "reason": "隊が記録具を受け取った段階で、剣士のいる証言室への帰着前。本人や貸出担当者を補わない。",
      "visual": "隊が持つ記録具。帰着前に録音済みの表示へ変えない。"
    },
    "treat_sera": {
      "decision": "person-evidence",
      "people": [
        "q161_patient"
      ],
      "evidence": "剣士が施療所へ着き、治療を受ける準備ができた。",
      "reason": "剣士の実到着が明記される。セラの在隊・生存条件を再判定する選択前なので、治療者を常設NPCとして固定しない。",
      "visual": "治療前の剣士。セラの条件喪失時もイネへ依頼し直せる待機状態。"
    },
    "treat_clinic": {
      "decision": "person-evidence",
      "people": [
        "q161_patient",
        "q161_ine"
      ],
      "evidence": "本人の同意を再確認し、イネの治療に立ち会う。",
      "reason": "同行した剣士と、本人の名を挙げた治療の立会いが明記される。治療完了はfinish後として分ける。",
      "visual": "施療所の剣士と祈祷師イネ。共通人物画に治癒済みの傷や記録具を固定しない。"
    },
    "treat_recorded": {
      "decision": "person-evidence",
      "people": [
        "q161_patient"
      ],
      "evidence": "剣士と施療所へ来た。",
      "reason": "剣士の同行と記録具の手渡しが明記される。治療者の固有名は本文にないため、イネの同席を共通化しない。",
      "visual": "施療所の剣士と、finishで隊から本人へ渡す記録具。再生を選ぶ夜は結末の出来事。"
    }
  },
  "next": "2役の表示と旧保存の移行、11経路・3結末・記録具の費用と受渡しを検証済み。次はq162のエルド・姪と救助者の表示、q163の出演監査。証言室・貸出道具・施療所の局所背景は残る。"
},
  q162:{
  "sourceSha256": "d88f4f636777bfe2890137f88c1e74052436e40d74937d5b73d3d391794d5846",
  "identityNotes": [
    "エルドは依頼人であり既存person eld。貸出元の自宅entryと、同じ家で返却を確認するreturnedの2場面に表示する。橋や式へ本人を同行させない。",
    "姪は既存person niece。式ceremonyで本人が進路を語り、希望した経路では工房workshopへ実同行する。氏名・成人の具体年齢は未設定。他依頼の人物へ統合しない。",
    "荷車の人は既存group survivors。橋で救助を待ち、盾または縄か応援を使ってbankへ実移動する。橋・縄の準備中・救助後の足場を通じて所在を保ち、式へは同行しない。人数・氏名・代表者を補わず、呼称を表示する。",
    "救難隊は既存group helpers。helpから橋へ、救助後は足場へ同行する。rescuedは縄での自力救助と共用するので、救難隊は実同行で到着した経路だけに表示する。q061の図の受取先等とは名前だけで同定しない。",
    "盾は出発時にエルドから隊へ渡り、式・工房・返却先での最終行為まで隊が持つ。家紋の傷、説明と隠蔽、姪の進路と贈物の受領を区別する。工房の職人や式の参列者を追加しない。"
  ],
  "people": {
    "q162_eld": {
      "label": "騎士エルド",
      "status": "connected",
      "need": "自宅の貸出と返却確認に同じ専用画を表示する。",
      "entity": "eld"
    },
    "q162_niece": {
      "label": "エルドの姪",
      "status": "connected",
      "need": "式と工房に専用画を表示する。工房へは既存の実同行で到着する。",
      "entity": "niece"
    },
    "q162_survivors": {
      "label": "荷車の人",
      "status": "connected",
      "need": "橋・準備中・救助後の足場に呼称を表示する。",
      "entity": "survivors"
    },
    "q162_helpers": {
      "label": "橋の救難隊",
      "status": "connected",
      "need": "詰所・橋に呼称を表示する。足場では応援経路で到着した場合だけ表示する。",
      "entity": "helpers"
    }
  },
  "scenes": {
    "bridge": {
      "decision": "person-evidence",
      "people": [
        "q162_survivors"
      ],
      "evidence": "盾を足場にすれば人を渡せる",
      "reason": "救助される人の存在が本文とsurvivorsの初期所在で確認できる。隊が応援を呼びに離れても橋に残る。",
      "visual": "倒れた荷車と渡れない人、傷のない盾、崩れた足場。"
    },
    "tell": {
      "decision": "person-evidence",
      "people": [
        "q162_survivors"
      ],
      "evidence": "盾に家紋を横切る傷ができた。",
      "reason": "直前のbridge_shieldで荷車の人をbankへ実同行済み。相談する受取人は式にいる姪で、この足場へ先行表示しない。",
      "visual": "渡り終えた人、家紋の傷、これから説明するか伏せるかの差。"
    },
    "ceremony": {
      "decision": "person-evidence",
      "people": [
        "q162_niece"
      ],
      "evidence": "姪は盾を受け取ることと、騎士になることを別々に答えたいと言った。",
      "reason": "姪本人の発言がある。嘘をついた経路の反応も保持し、橋の救助者やエルドを式へ移さない。",
      "visual": "成人の式の席、傷と修理痕、まだ隊が持つ盾。"
    },
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q162_eld"
      ],
      "evidence": "エルドから姪の成人の式へ届ける盾を借りる。",
      "reason": "本人から盾を借りる自宅。盾はborrowの出発で隊に移り、エルドは残る。",
      "visual": "貸出前の家の盾、エルドの自宅。"
    },
    "help": {
      "decision": "person-evidence",
      "people": [
        "q162_helpers"
      ],
      "evidence": "救難隊へ橋の位置を伝えた。",
      "reason": "応援依頼の相手が詰所にいる。荷車の人は橋で待つ。",
      "visual": "橋の位置の連絡、救難隊の出発準備。"
    },
    "help_bridge": {
      "decision": "person-evidence",
      "people": [
        "q162_survivors",
        "q162_helpers"
      ],
      "evidence": "救難隊が事故の場所へ着いた。人を安全な足場へ案内する。",
      "reason": "救難隊はhelp_returnで実到着し、荷車の人はまだ橋にいる。両群が足場へ到着してから救助完了となる。",
      "visual": "救難隊と救助を待つ人の位置、橋から足場への経路。"
    },
    "rescued": {
      "decision": "person-evidence",
      "people": [
        "q162_survivors",
        "q162_helpers"
      ],
      "evidence": "荷車の人が橋の安全な足場へ移った。",
      "reason": "荷車の人は縄・応援両経路で到着済み。救難隊はhelp_bridge_rescueの同行が成立した場合だけ同席する候補で、縄経路では詰所に残る。",
      "visual": "安全な足場への到着、自力と応援の違い、式へ持ち出す盾。"
    },
    "workshop": {
      "decision": "person-evidence",
      "people": [
        "q162_niece"
      ],
      "evidence": "姪と工房へ盾を運び、本人の希望どおり防護板として渡す。",
      "reason": "姪の実同行が明記される。工房の別の職人は記されていない。盾の受渡しはfinishで確定する。",
      "visual": "本人が望む防護板の用途と受渡し前の盾。船への実装と名の刻印は結末。"
    },
    "returned": {
      "decision": "person-evidence",
      "people": [
        "q162_eld"
      ],
      "evidence": "エルドの家へ盾を持ち帰った。",
      "reason": "貸出時から自宅にいるeldへ同じ場所で返す。finishで本人へ渡すまで隊の保持を維持し、姪は式に留まる。",
      "visual": "返却前の盾、傷の有無、贈り物で進路を変えない返却相談。"
    },
    "bridge_rope_ready": {
      "decision": "person-evidence",
      "people": [
        "q162_survivors"
      ],
      "evidence": "必要な道具を使って準備を整えた。",
      "reason": "bridge_ropeで縄一つを使った直後でまだ橋にいる。survivorsは続くcontinueで足場へ実同行する。救難隊は呼んでいない。",
      "visual": "組んだ縄と未到着の人、消費済みの縄とこれから渡る動作。"
    }
  },
  "next": "q162の4役を既存の所在に接続した。盾の傷、受取先、橋や工房の局所差分は次の素材候補。"
},
  q163:{
  "sourceSha256": "d9e0505bc8f2e87eb5610d40f163d6a18c114c264713dbb26d2e44834bce4394",
  "identityNotes": [
    "クエスト依頼人欄の「元盗賊の鍵師ソム」、本文のソム、既存person entity somは同一人物。所在は既存somAtで扱う。店主はソムに修理を頼む側で、クエスト依頼人とは区別する。",
    "本文の店主、昔ソムに盗まれた相手、所有品を照合し受取印を出す人物、既存person entity ownerは同一人物。所在は既存ownerAtで扱う。",
    "別の手段で修理するrepair系と、告白・合意後に古い経路を使うrepay系は同じ2人の分岐。別の被害者・盗賊・窓口係を追加する根拠はない。",
    "保証人の主人公は既存group entity party。goodsは既存itemで、初期goodsAtはvault、全actionを通じて変更されない。出演させず、金庫室から持ち出す設定を足さない。",
    "entry_new・repay_agree・checked_repair_return・checked_repay_returnの4journeyはすべてsomとownerをcompanionsに持つ。partyと2人は実際の到着で行先へ移る。checked場面の「正面へ戻る」は帰還選択前の予定で、所在はまだvaultである。",
    "出発処理はpartyAt・somAt・ownerAtをtransit、sceneをnullにし、VMを空にする。移動中の店先・金庫室への出演は追加せず、実到着後のworkまたはreceipt場面で2人を表示する。",
    "receipt両場面の本文は「店主の受取印を正面で待ち、修理の代金を受け取る。」までを描く。未受領と断定しない。受取専用の所持品・フラグはなく、finishはresolutionとfinishedを設定する。repay結末では修理代が出ても長期の弁償契約が残る。",
    "人物表示は移設後の現行ルートのactiveな全8場面を対象とする。旧保存のlegacyStoryRoutes.q163経路は従来スクリプトを使う。旧ルート、移動中、延期・完了後の結末および再訪に新たなscene castを付けない。",
    "現行の有効な8場面には両者の同席根拠があり、片方だけ不在にする分岐や遠隔出演の根拠はない。2人は各場面で同じ場所におり、人物のholderを表示都合で変えない。",
    "延期結末の別業者は紹介への言及のみで、8場面への同席根拠はない。ソムの名前・職業・過去と店主の役割以外に、年齢・性別・外見・衣装・家族関係は本文で指定されていない。外見や衣装、表情、配置、小道具は演出案として扱い、設定の事実にしない。"
  ],
  "people": {
    "q163_som": {
      "label": "鍵師ソム",
      "status": "connected",
      "need": "店先と金庫室の全8場面に専用画を接続。4旅程では既存somAtに従う。",
      "entity": "som"
    },
    "q163_owner": {
      "label": "店主",
      "status": "connected",
      "need": "店先と金庫室で修理に立ち会い、品を照合する店主の専用画を接続。品は金庫室に残る。",
      "entity": "owner"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q163_som",
        "q163_owner"
      ],
      "evidence": "店主は昔ソムに盗まれた相手だった。",
      "reason": "somAt・ownerAtの初期位置はともにentry。本文はソムと、修理を頼む店主による立会いの契約を描く。クエスト依頼人はソムで、保証人の主人公は既存partyである。",
      "visual": "本文上は店先で契約を話す段階。同じ2人の共通立ち絵を使うのは演出案。修理完了、修理代の受領、過去の弁償完了を確定する描写にはまだ根拠がない。"
    },
    "repay": {
      "decision": "person-evidence",
      "people": [
        "q163_som",
        "q163_owner"
      ],
      "evidence": "ソムは別の日にも盗んだと認めた。店主は修理の代金と過去の弁償を別々に計算するよう求めた。",
      "reason": "entry_oldは移動・状態変更を伴わず、同じ店先でソム本人が告白し、同じ店主が修理代と過去の弁償を分けるよう求める。別の日の盗みは別人物の導入ではなく、合意または延期は次の選択である。",
      "visual": "店先で告白と合意前の話合いをする2人。表情や身振りは演出案。まだ選択されていない合意や弁償の完了、金庫の所有品の持ち出しを描かない。"
    },
    "work_repair": {
      "decision": "person-evidence",
      "people": [
        "q163_som",
        "q163_owner"
      ],
      "evidence": "店主とソムが金庫室へ来た。",
      "reason": "entry_newのjourneyがparty・som・ownerを実到着後にvaultへ移し、本文も2人の到着を明示する。別の手段で作業する鍵師は同じソム。修理・照合の完了は次のrepair選択でrepaired=trueとなる。",
      "visual": "金庫室に到着したソムと立ち会う店主。作業を示す表情や道具は演出案で、repaired=falseの段階に完了後の状態を先取りしない。goodsはvaultのまま扱う。"
    },
    "checked_repair": {
      "decision": "person-evidence",
      "people": [
        "q163_som",
        "q163_owner"
      ],
      "evidence": "修理と所有品の照合を終えた。品物は金庫室に残し、正面へ戻る。",
      "reason": "work_repair_repairはrepairedをtrueにするだけで、party・som・ownerはvaultに残る。帰還選択肢も店主とソムの同行を明示する。実際の帰還はchecked_repair_returnのjourneyで起こる。",
      "visual": "修理と照合を終え、まだ金庫室にいる2人。帰還に備える姿勢は演出案。店先に到着済みの状態や、金庫室から所有品を持ち出した状態は描かない。"
    },
    "receipt_repair": {
      "decision": "person-evidence",
      "people": [
        "q163_som",
        "q163_owner"
      ],
      "evidence": "店主の受取印を正面で待ち、修理の代金を受け取る。",
      "reason": "checked_repair_returnの実到着でparty・som・ownerが一緒にentryへ戻る。待つ修理人は既存som、受取印を出す店主は既存owner。本文は待機と修理代の受領までを含み、別の窓口係や新しい受領フラグを設ける根拠はない。",
      "visual": "正面へ戻った同じ2人。受取印を待つ場面や修理代を受け取る場面の表現を選べる。共通立ち絵を受領品なしにする案は再利用の都合で、未受領という設定ではない。goodsはvaultに残る。"
    },
    "work_repay": {
      "decision": "person-evidence",
      "people": [
        "q163_som",
        "q163_owner"
      ],
      "evidence": "店主の立会いで古い経路を使い、合意した修理を行う。",
      "reason": "repay_agreeのjourneyはparty・som・ownerを実到着後にvaultへ移す。店主と、告白・合意後に古い経路を使うソム本人が同席する。修理と過去の弁償は別の契約で、古い経路は別の盗賊の登場を意味しない。",
      "visual": "金庫室で修理を進める同じソムと店主。作業を示す表情や道具は演出案。まだ修理完了を先取りせず、その場で過去の弁償や全面的な赦しが完了した描写を足さない。"
    },
    "checked_repay": {
      "decision": "person-evidence",
      "people": [
        "q163_som",
        "q163_owner"
      ],
      "evidence": "修理と所有品の照合を終えた。品物は金庫室に残し、正面へ戻る。",
      "reason": "work_repay_repairはrepairedをtrueにするだけで、party・som・ownerはvaultに残る。次のchecked_repay_returnは2人との帰還を指定する。repair側と同じ人物であり、弁償契約が終わったとは本文も状態も示さない。",
      "visual": "照合後、金庫室にいる同じ2人。帰還に備える姿勢は演出案。goodsは金庫室に残し、店先への帰着や過去の弁償完了を先取りしない。"
    },
    "receipt_repay": {
      "decision": "person-evidence",
      "people": [
        "q163_som",
        "q163_owner"
      ],
      "evidence": "店主の受取印を正面で待ち、修理の代金を受け取る。",
      "reason": "checked_repay_returnの実到着でparty・som・ownerが一緒にentryへ戻る。受取印を待つ修理人はソム。本文は修理代を受け取るところまで含み、repay結末は修理代が出ても長期の弁償契約が残ると明示する。",
      "visual": "正面へ戻った同じソムと店主で、修理代の受領を表現してよい。弁償完了の証拠は加えない。両ルートで同じ衣装を使うのは任意の演出案で、新しい衣装を禁じる本文上の設定はない。goodsはvaultに残る。"
    }
  },
  "next": "2役の専用画を接続した。金庫の修理箇所・所有品の照合・受取印は背景や道具の差分候補。次はq164の客とレンの表示。"
},
  q164:{
  "sourceSha256": "708b9132a7148f2cd7df0047c8c8c3393d4d73c1991d5b66d1629ee45dc3c932",
  "identityNotes": [
    "依頼人は帰り火亭の常連。本文の客は既存group guestsに対応し、人数や一人の代表は特定しない。",
    "楽師は現行本文・在隊条件の actor ren と同じレン。旧設計のペルを別の人物として追加しない。物語の所在はrenGuestAt、出撃隊にいるかはhas_memberで別々に判定する。",
    "宿の入口では客が自分たちの言葉で送辞を準備したいと相談する。レンは同じ宿を初期位置とするが、この内緒の相談に聞き手としている根拠はない。秘密の準備はレンが出撃隊を外れている場合に限る。隊を強制変更しない。",
    "秘密の往復は客だけが同行し、レンは宿に留まる。招待後・事情を説明する準備・最初から同伴する経路は客とレンの実同行。客は集団名だけを表示し、レンは既存portrait_renの上半身の肖像をScene舞台とClassic人物カードへ再利用する。"
  ],
  "people": {
    "q164_guests": {
      "label": "帰り火亭の客",
      "status": "connected",
      "entity": "guests",
      "need": "既存group guestsへ集団名だけを接続済み。全7場面で同行経路に従い、人数・氏名・代表者・画像は新設しない。"
    },
    "q164_ren": {
      "label": "楽師レン",
      "status": "connected",
      "entity": "renGuest",
      "need": "既存renGuestへactor renと同じportrait_renを接続済み。上半身の肖像を5場面に表示し、秘密の相談・準備中には表示しない。出撃隊の構成は変更しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q164_guests"
      ],
      "evidence": "客は、レンの前だと話の途中で歌にされると困っていた。",
      "reason": "依頼を話す客がいる。宿の所在名や客が名前を挙げたことだけで、内緒の相談にレンを表示しない。",
      "visual": "宿での相談、レンの在隊に応じた秘密の選択肢。"
    },
    "prepare": {
      "decision": "person-evidence",
      "people": [
        "q164_guests"
      ],
      "evidence": "失敗談から、本人の傷つく部分を皆で削る。",
      "reason": "秘密経路では客だけが控室へ同行し、レンは宿に残る。",
      "visual": "客だけで送辞を整える控室。"
    },
    "together": {
      "decision": "person-evidence",
      "people": [
        "q164_guests",
        "q164_ren"
      ],
      "evidence": "レンが沈黙に耐えかね、歌い始めようとした。",
      "reason": "最初から同伴した客とレンが集会所で対面する。客の発言を待つか歌に任せるかが分かれる。",
      "visual": "歌い出す前の姿と、話し終えていない客。"
    },
    "invite": {
      "decision": "person-evidence",
      "people": [
        "q164_guests",
        "q164_ren"
      ],
      "evidence": "客と宿へ戻り、レンを送別会へ招いた。",
      "reason": "客が宿へ帰着してレン本人を招く。集会所への出発前。",
      "visual": "招待を伝える宿。送辞の中身を先に見せない。"
    },
    "secret_party": {
      "decision": "person-evidence",
      "people": [
        "q164_guests",
        "q164_ren"
      ],
      "evidence": "レンと客が集会所へ揃った。",
      "reason": "招待に続き両者が実同行で到着した。",
      "visual": "順に伝える送辞。"
    },
    "rehearse": {
      "decision": "person-evidence",
      "people": [
        "q164_guests",
        "q164_ren"
      ],
      "evidence": "レンにも事情を説明し、客の言葉を最後まで聞く練習をした。",
      "reason": "説明経路では二者がともに控室へ来ており、秘密経路のprepareとは出演が異なる。",
      "visual": "同じ控室でレンも練習する。"
    },
    "explained": {
      "decision": "person-evidence",
      "people": [
        "q164_guests",
        "q164_ren"
      ],
      "evidence": "練習した皆が集会所へ来た。",
      "reason": "練習した二者が合流している。最後の短い歌を結末より早く描かない。",
      "visual": "聞き終えた後で歌を頼む集会所。"
    }
  },
  "next": "帰り火亭の客と既存レンの表示を7場面へ接続した。秘密の準備、招待、説明、同伴の旅程と在隊条件・全4結末は既存のまま。次はq165のリナとイルの表示。"
},
  q165:{
  "sourceSha256": "68187d2b351a53aaf86e1e103123575e8e78dcc1c683406d8c9758ff87d3da36",
  "identityNotes": [
    "依頼人は商人リナ。現行本文では魔術師イルを弟と呼び、本人への説明と返済条件を尊重するかが分岐になる。依頼人欄だけでなく、各場面の発言と既存のlinaの同行から出演を判断する。",
    "現行本文・在隊条件は既存actor ilのイル。model.worldや旧設計説明に残るカイルを別人物として追加しない。物語内の所在はilGuestAt、出撃隊にいるかはhas_memberで別々に扱い、隊を強制変更しない。",
    "entryはリナが別席で話す理由を説明する場面。宿の所在名とilGuestAtの初期値だけで、この相談にイルの立ち絵を自動追加しない。privateへ出発できるのはイルが出撃隊にいない場合だけ。",
    "非公開の別室と秘密の補給店へはリナだけが同行し、イルは宿に残る。本人へ知らせるask_il、公開商談、秘密の受領後に帰るsecret_reportでは、実際の合流・帰着に合わせてイルを表示する。",
    "open_supplyは公開商談からリナとイルがともに到着する。援助aidはsecretでは補給店から宿へ出発するとき、openでは補給店でfinishするときにsupplyからpartyへ渡る。支払済み・受渡し済みの状態を人物表示のために変更しない。",
    "イルは既存portrait_il（assets/images/portraits/il.webp）を表示用のq165_ilと既存ilGuestへ対応させ、上半身の肖像をScene舞台とClassic人物カードへ再利用する。新しい別人や戦闘隊員を増やさない。リナの専用画の具体的な外見は本文の根拠とは分けて美術設定に記録する。補給店の店員・客は本文から追加しない。"
  ],
  "people": {
    "q165_lina": {
      "label": "商人リナ",
      "status": "connected",
      "entity": "lina",
      "need": "既存linaへ人物定義と専用透過画を接続済み。宿・別室・公開商談席・補給店の全7場面で既存の同行・所在に従う。"
    },
    "q165_il": {
      "label": "魔術師イル",
      "status": "connected",
      "entity": "ilGuest",
      "need": "既存ilGuestへ仲間actor ilと同じportrait_ilを接続済み。公開商談、本人への相談、秘密の受領後の帰着、合意後の補給受取の4場面に限り、最初の相談・非公開の別室・秘密の補給店には表示しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q165_lina"
      ],
      "evidence": "外して話す理由を尋ねると、「弟は家族に仕事を救われたくないと言うんです」と答えた。",
      "reason": "理由を答えるリナ本人がいる。イルの前での普段の振る舞いへの言及や宿の所在名だけで、この相談へのイルの同席を確定しない。",
      "visual": "宿でリナが別席を頼む相談。イルの在隊に応じた非公開商談の選択条件。"
    },
    "private": {
      "decision": "person-evidence",
      "people": [
        "q165_lina"
      ],
      "evidence": "リナは弟の苦手な料理を今も覚えていた。",
      "reason": "entry_privateではリナだけが別室へ同行し、ilGuestは宿に残る。本人への説明なしで受け取る案と、宿へ戻って確認する案を分ける。",
      "visual": "リナだけが援助の事情を話す別室。イルを先回りして表示しない。"
    },
    "public": {
      "decision": "person-evidence",
      "people": [
        "q165_lina",
        "q165_il"
      ],
      "evidence": "イルは公開の援助なら返済日を自分で決めたいと言った。リナも条件に同意した。",
      "reason": "最初から公開商談へ進む場合も、宿で本人へ知らせた後に進む場合も、リナとilGuestが実同行で到着する。イルの返済条件とリナの同意が現在の会話にある。",
      "visual": "港の公開商談席で双方が条件を決める。"
    },
    "ask_il": {
      "decision": "person-evidence",
      "people": [
        "q165_lina",
        "q165_il"
      ],
      "evidence": "リナと宿へ戻り、イルへ援助の相談を伝えた。",
      "reason": "リナだけが別室から宿へ戻り、残っていたイル本人へ話す。イルの商談への参加は出撃隊への加入とは別で、次の旅程で双方が公開商談席へ向かう。",
      "visual": "宿で援助の相談を本人へ伝える合流。"
    },
    "secret_supply": {
      "decision": "person-evidence",
      "people": [
        "q165_lina"
      ],
      "evidence": "リナと補給店へ来た。本人へ説明しないまま援助を受け取る。",
      "reason": "private_secretの同行者はリナだけで、イルは宿に残る。受取前のaidはsupplyにあり、receiveで帰路へ出発するときにpartyへ移る。店員やイルの立ち会いを追加しない。",
      "visual": "リナと補給店に来た場面。援助の荷の受取前後を区別する。"
    },
    "secret_report": {
      "decision": "person-evidence",
      "people": [
        "q165_lina",
        "q165_il"
      ],
      "evidence": "宿でリナから援助のことを知ったイルに会った。",
      "reason": "秘密の援助を運ぶ隊とリナが宿へ実帰着し、宿に残っていたイルに会う。説明を求めるイルと、同行して戻ったリナがいる。補給はすでにpartyが保持する。",
      "visual": "受け取った援助についてイルが説明を求める宿。"
    },
    "open_supply": {
      "decision": "person-evidence",
      "people": [
        "q165_lina",
        "q165_il"
      ],
      "evidence": "双方の条件を記した契約を持って補給店へ来た。",
      "reason": "public_agreeでリナとilGuestの両者が補給店へ同行し、到着して合意した援助を受け取る。aidの受渡しはこの場面のfinishであり、到着だけでは受取済みにしない。",
      "visual": "双方の合意と契約を確認して補給を受け取る店。"
    }
  },
  "next": "商人リナと既存イルの表示を既存のlina／ilGuestへ接続した。イルの在隊条件、7旅程、秘密と公開で異なる援助の受渡し時点、3結末と旧受注経路を維持する。次はq166のルウ・師・試験官の人物表示と荷担ぎの呼称、q167の出演監査。"
},
  q166:{
  "sourceSha256": "5911ed2471cbaee0b729852293347687b4e94201b1a7983243cda1a30218526c",
  "identityNotes": [
    "弟子戦士ルウは依頼人であり、既存person ruu。受付から試験場へ、試験場から各報告先へ既存の5旅程で同行し、全6場面で隊と同じ場所にいる。物語内の同行者であり、戦闘パーティーへ自動加入させず、隊の最後の一撃をルウの戦績へ変換しない。",
    "ルウの師はentryで最後の一撃を譲るよう発言する。reportの『師の基準』は比較への言及で、retryの師の行動は選択後の結末にある。地名『師と試験官の受付』だけを根拠に、報告・面談・延期の待機場面にも師を追加しない。氏名・性別・年齢・容貌は未指定で、美術設定と本文の事実を分ける。",
    "試験官はreportの未照会側本文で現在の説明を行い、interviewでは撤退判断を話す相手である。規則照会済みのreportも同じ試験結果の報告先として扱う候補。rulesは規則を知っているかの状態で、試験官の在否を表さない。entryやretry_reportへは、受付の地名や不特定の伝達先だけで先行表示しない。",
    "荷担ぎはtrialでルウが救助に回る相手として明示される。氏名・人数・外見・負傷内容は書かれていないため、呼称表示を候補とし、個別の容貌や人数を補わない。専用の所在・救助完了・帰還同行の状態はなく、勝利後のtrial_battle_readyや受付へ継続表示しない。jointの記念写真へ呼ぶ描写は結末の後なので、その人物を報告前へ先取りしない。",
    "師・試験官・荷担ぎは本文で確認できる場面だけに所在と呼称表示を接続した。他依頼の無名人物や既存の肖像へ同一性を推測して統合していない。ルウ・師・試験官の専用画は未接続で、本文にない外見は追加していない。",
    "勝利・撤退・敗北は実戦闘の結果で記録される。敗北後は村へ運ばれ、現場へ戻ってルウと合流してから面談へ移動する。人物表示のために戦闘結果、選択条件、5旅程、4結末、報酬、物語改訂1や受注済み旧経路を変更しない。試験規則・戦績・救助の評価と、延期・虚偽報告の結果は別々に保持する。"
  ],
  "people": {
    "q166_ruu": {
      "label": "弟子戦士ルウ",
      "status": "connected",
      "entity": "ruu",
      "need": "既存ruuの所在と実同行へ呼称表示を接続済み。全6場面で表示し、戦闘隊員や最後の一撃の担当には変更しない。専用画は未接続。"
    },
    "q166_master": {
      "label": "ルウの師",
      "status": "connected",
      "entity": "master",
      "need": "entryの現在の発言に合わせて呼称表示を接続済み。試験場・報告・面談・延期受付へは表示しない。専用画は未接続。"
    },
    "q166_examiner": {
      "label": "試験官",
      "status": "connected",
      "entity": "examiner",
      "need": "reportとinterviewへ呼称表示を接続済み。初回相談や延期受付へは表示しない。専用画は未接続。"
    },
    "q166_porter": {
      "label": "荷担ぎ",
      "status": "connected",
      "entity": "porter",
      "need": "trialの救助対象として呼称表示を接続済み。人数・容貌・負傷を固定する画像は追加せず、勝利後や受付へ同行させない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q166_ruu",
        "q166_master"
      ],
      "evidence": "師は最後の一撃を譲ればいいと言う。ルウは、それを単独の力とは認められない。",
      "reason": "師の現在の発言とルウの反応がある。既存ruuもentryにいる。規則を読む選択や受付の地名から試験官の同席までは確定しない。",
      "visual": "受付で師とルウが試験の功績について相談する。読む前の試験規則と、まだ行っていない討伐を区別する。"
    },
    "trial": {
      "decision": "person-evidence",
      "people": [
        "q166_ruu",
        "q166_porter"
      ],
      "evidence": "ルウは荷担ぎの救助に回る。",
      "reason": "規則照会の有無にかかわらず、ルウは隊と試験場へ実同行し、本文が荷担ぎを救助対象と明記する。師や試験官は同行しない。戦闘を試みる前と撤退・敗北後の再開を同じ場面で扱うため、救助完了や勝利を画面で先取りしない。",
      "visual": "石喰い獣の試験場、救助へ回るルウと荷担ぎの呼称。隊の戦闘とルウの救助を分け、勝利・撤退・敗北で異なる続行条件を保つ。"
    },
    "report": {
      "decision": "person-evidence",
      "people": [
        "q166_ruu",
        "q166_examiner"
      ],
      "evidence": "試験官は今、共同作業と救助も評価すると説明した。",
      "reason": "勝利後の帰路はruuとの実同行で受付へ到着する。規則未照会側では試験官の現在の発言が明記され、照会済み側も同じ試験結果の報告先として扱う編集判断を含む。『師の基準』への言及や、正直な報告後の記念写真だけで師・荷担ぎを先に表示しない。",
      "visual": "受付で隊の討伐とルウの救助を報告する。規則の既知・未知、正直な報告と虚偽報告を区別し、配属や合格は選択後まで確定しない。"
    },
    "interview": {
      "decision": "person-evidence",
      "people": [
        "q166_ruu",
        "q166_examiner"
      ],
      "evidence": "撤退した判断について試験官へ話せる。",
      "reason": "撤退・敗北後だけ選べるtrial_interviewでルウと受付へ帰着し、試験官が判断を話す相手として明示される。勝利報告や師との再訓練の結末を、この待機場面へ置き換えない。",
      "visual": "試験官への撤退判断の面談。未達の戦果を勝利に変えず、面談を受けるか再訓練に戻るかを選ぶ。"
    },
    "retry_report": {
      "decision": "person-evidence",
      "people": [
        "q166_ruu"
      ],
      "evidence": "ルウと試験受付へ戻り、受験の延期を伝える。",
      "reason": "trial_trainでルウと受付へ実帰着したことが本文と所在で一致する。延期を伝える相手は名指しされていない。retryの師の行動はfinish後の結末なので、師や試験官を受付名だけで追加しない。",
      "visual": "ルウと延期を伝える受付。試験結果の確認前と延期確定後を分け、次の訓練や師の反応を先取りしない。"
    },
    "trial_battle_ready": {
      "decision": "person-evidence",
      "people": [
        "q166_ruu"
      ],
      "evidence": "戦いに勝利し、先へ進む道が開いた。",
      "reason": "実戦闘の勝利継続だけで到達する。trial_battleは所在を変更せず、隊とruuは試験場に残り、次のcontinueがルウとの帰路を指定する。荷担ぎには所在や同行の継続を確定する状態がなく、汎用の勝利文だけで居残りや帰還同行を追加しない。",
      "visual": "勝利後、ルウと受付へ戻る前の試験場。実戦闘の結果は確定しているが、功績の報告・評価・記念写真はまだ先の出来事。"
    }
  },
  "next": "q166の呼称表示を接続した。ルウの既存同行、戦闘結果と再開、5旅程、4結末、旧保存を検証し、次はq167の出演を監査する。"
},
  q167:{
  "sourceSha256": "2afefa1d8b128b0b6cc52ccac23723a1dd6f285d0773bb486ec3d32707f0d410",
  "identityNotes": [
    "軍師ユウナは依頼名・固定過去・元原稿のいずれでも病欠中で、現場にはいない。blockedの伝言、reportの名義、結末後に戻る描写を現在の出演へ変換しない。",
    "副隊長はentryで一、二、三の順に進めようとする現在の当事者。evacuateは同じ『副隊長と避難民の待つ陣地』へ戻る場面なので、陣地に残る副隊長の呼称表示を接続した。偵察・尾根・砦・帰還報告へ同行させない。",
    "避難民は既存group refugeesとして陣地に置かれている。entryとevacuateでは同じ陣地におり、evacuate_escortで隊と高台へ実移動した後はsafeにいる。人数・代表者・氏名・容貌は本文にないため集団の呼称だけを接続した。",
    "bridge_seen・enemy_seenは探索隊だけの偵察、blockedは崩れた橋、ridgeとridge_battle_readyは実戦闘の地点、capturedは奪還直後の砦である。副隊長や避難民の同行を補わず、守備隊は戦闘敵を別の固定人物画へ置き換えない。",
    "reportの『今ここにいる隊』は現場で判断した隊を指すが、報告相手は名指しされていない。副隊長・ユウナ・避難民を救難隊詰所へ自動配置せず、誰の判断として報告するかという選択だけを保持する。",
    "人物表示のために橋の崩落、偵察履歴、戦闘結果、撤退後の護衛、3結末、報酬、物語改訂1や受注済み旧経路を変更しない。ユウナの不在と、現場で自分たちが判断するという主題を崩さない。"
  ],
  "people": {
    "q167_vice_captain": {
      "label": "副隊長",
      "status": "connected",
      "entity": "viceCaptain",
      "need": "entryとevacuateの陣地へ呼称表示を接続済み。氏名・性別・年齢・容貌を補わず、偵察・戦闘・報告先へ同行させない。"
    },
    "q167_refugees": {
      "label": "避難民",
      "status": "connected",
      "entity": "refugees",
      "need": "既存group refugeesへ集団名を接続済み。陣地のentry／evacuateと、実護衛後のsafeに限り表示し、人数・代表者・個人画は追加しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": ["q167_vice_captain","q167_refugees"],
      "evidence": "副隊長は一、二、三の順に進めようとする。",
      "reason": "副隊長の現在の行動が本文にあり、既存refugeesは『副隊長と避難民の待つ陣地』を初期所在とする。病欠中のユウナは伝言・指示書の作成者であって同席者ではない。",
      "visual": "出撃前の陣地。副隊長と避難民の呼称を置き、指示書の番号と余白条件は人物とは別の情報として扱う。"
    },
    "blocked": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "軍師からの伝言は「今、何が見える？」だった。",
      "reason": "伝言は病床のユウナ本人が橋へ来たことを意味しない。entryからの移動にも同行者はなく、副隊長と避難民は陣地へ残す。",
      "visual": "崩れた橋と伝言の内容。伝言元のユウナの立ち絵は置かない。"
    },
    "report": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "誰の判断として報告するかを決める。",
      "reason": "帰還先は救難隊詰所だが、本文は報告相手を名指ししない。『今ここにいる隊』やユウナの名義から副隊長・ユウナを固定出演へ変換しない。",
      "visual": "奪還結果を報告する詰所。報告名義の選択を人物の在席情報と混同しない。"
    },
    "bridge_seen": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "橋は既に落ちていた。",
      "reason": "橋の状態を探索隊が確認する偵察場面。同行者は指定されず、副隊長・避難民・ユウナを現場へ追加しない。",
      "visual": "崩落済みの橋の偵察。人物表示より地形の確認を優先する。"
    },
    "enemy_seen": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "敵は橋の対岸に集中し、尾根の守りは薄い。",
      "reason": "敵配置を探索隊が確認する偵察場面。副隊長・避難民は陣地に残り、ユウナは病欠中のまま。",
      "visual": "対岸と尾根を見比べる偵察地点。特定NPCの立ち絵は追加しない。"
    },
    "ridge": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "尾根へ来た。ここで守備隊と戦う。",
      "reason": "実戦闘へ入る探索隊の場面。守備隊はcombat guard_7で扱い、副隊長・避難民を同行させず、敵兵を固定の会話人物へ変換しない。",
      "visual": "守りの薄い尾根と戦闘地点。戦闘敵と会話用人物表示を分ける。"
    },
    "captured": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "尾根の守備隊を退け、砦へ到達した。",
      "reason": "勝利後に探索隊が砦へ到達した場面。副隊長や避難民の移動はなく、次の旅程で救難隊詰所へ向かう。",
      "visual": "奪還直後の砦。勝利したことと、まだ報告していないことを区別する。"
    },
    "evacuate": {
      "decision": "person-evidence",
      "people": ["q167_vice_captain","q167_refugees"],
      "evidence": "避難民のいる陣地へ戻った。",
      "reason": "撤退経路は同じ『副隊長と避難民の待つ陣地』へ帰着する。refugeesはここから実護衛で高台へ移動し、副隊長は同行者に含めず陣地に残す。",
      "visual": "陣地で避難民の護衛へ切り替える場面。副隊長と避難民の呼称を置き、砦奪還済みにはしない。"
    },
    "safe": {
      "decision": "person-evidence",
      "people": ["q167_refugees"],
      "evidence": "避難民が村の高台へ着いた。",
      "reason": "evacuate_escortで既存refugeesが隊と高台へ実移動した結果。副隊長は同行者ではなく、ユウナも現場へ復帰していない。",
      "visual": "高台へ到着した避難民の集団名を表示する。人数・代表者・個別の容貌は固定しない。"
    },
    "ridge_battle_ready": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "戦いに勝利し、先へ進む道が開いた。",
      "reason": "実戦闘の勝利直後で、所在は尾根のまま。副隊長・避難民の移動はなく、次のcontinueで探索隊だけが砦へ進む。",
      "visual": "勝利後の尾根。人物を補わず、次の砦到達前であることを保つ。"
    }
  },
  "next": "q167の副隊長と既存refugeesの呼称表示を陣地・高台へ接続した。偵察・戦闘・報告へユウナを置かず、次はq168の双子の所在と出演を監査する。"
},
  q168:{
  "sourceSha256": "59cea045c3de47d26b8796dc6aa62d3da538057e2b56c151500928c4f9d9d9ce",
  "identityNotes": [
    "依頼人は双子の術師ネムとノム。現行本文と物語状態は兄をbrother、弟をyoungerとして区別するが、ネム／ノムのどちらが兄か弟かは対応付けていない。名前を推測で割り当てず、監査と表示は『双子の兄』『双子の弟』で扱う。",
    "entryでは兄弟とも工房にいる。pair経路では魔力灯へ到着後に兄だけ別棟へ移り、roles経路では二人とも魔力灯に残る。弟は魔力灯側に残り、兄の現在地はbrotherAtがlampかotherかで分岐する。",
    "separatedは弟だけ、fetch_brotherとfetch_invoiceは別棟の兄だけが現在の相手。test_bothとinvoiceでは二人が実際に合流済み。adjust・gather・testedは弟が現在地におり、兄はbrotherAtがlampの経路だけ同席する条件付き場面として扱う。",
    "testedの『請求書の相談には二人とも立ち会う』やfetch_invoiceの『弟と合流し』は次の合流・移動を含む文脈で、兄弟を所在状態より早く同じ場所へ置く根拠にはしない。実移動は既存journeyに従う。",
    "billはitemであり人物表示とは分ける。solo、repaired、3結末、料金の選択、兄の別棟往復、既存の旅程と旧保存を人物表示のために変更しない。双子は呼称表示だけを接続し、本文にない容貌・衣装や個別画像は追加しない。"
  ],
  "people": {
    "q168_brother": {
      "label": "双子の兄",
      "status": "connected",
      "entity": "brother",
      "need": "既存person brotherへ呼称表示を接続済み。entry・invoice・fetch_brother・test_both・fetch_invoiceでは現在所在に従い、adjust・gather・testedはbrotherAtがlampのときだけ表示する。"
    },
    "q168_younger": {
      "label": "双子の弟",
      "status": "connected",
      "entity": "younger",
      "need": "既存person youngerへ呼称表示を接続済み。entryと魔力灯側の各場面、invoiceで表示し、兄を迎えに行く別棟のfetch_brother／fetch_invoiceには同行させない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": ["q168_brother","q168_younger"],
      "evidence": "双子は同じ返事で違う工具を取った。",
      "reason": "初期位置はbrother・youngerともentry。本文も兄の診断、弟の調整を同じ契約場面で示し、次の選択で二人とも魔力灯へ実同行する。",
      "visual": "工房で同時に返事をする双子。兄弟の役割は区別するが、ネム／ノムの名前対応は補わない。"
    },
    "separated": {
      "decision": "person-evidence",
      "people": ["q168_younger"],
      "evidence": "弟は一人で説明する言葉に詰まった。",
      "reason": "entry_pairで二人が魔力灯へ到着した直後、brotherだけがotherへ移る。youngerはlampに残るため、ここで兄を表示しない。",
      "visual": "魔力灯の前に残った弟。別棟へ呼ばれた兄を同じ画面へ置かない。"
    },
    "adjust": {
      "decision": "person-evidence",
      "people": ["q168_brother","q168_younger"],
      "evidence": "弟が補正量を示した。「この値で通します」。",
      "reason": "弟は常にlampにいる。entry_rolesから来た場合は兄もlampにいるが、separated_listenから来た場合は兄はotherのままなので、兄はbrotherAtがlampのときだけ表示する。",
      "visual": "弟の調整を中心にし、兄は現在地が魔力灯の経路だけ条件付きで表示する。"
    },
    "invoice": {
      "decision": "person-evidence",
      "people": ["q168_brother","q168_younger"],
      "evidence": "二人は働いた分を無断で減額しないと確認し、次の契約を相談する。",
      "reason": "tested_invoiceでbrother・youngerの両者が港へ実同行して到着する。soloの有無は請求書の記述を変えるが、二人の在席は変えない。",
      "visual": "港で二人が請求書と次の契約を相談する。料金の結末は選択前に固定しない。"
    },
    "fetch_brother": {
      "decision": "person-evidence",
      "people": ["q168_brother"],
      "evidence": "別棟で兄の仕事が終わるのを待ち、魔力灯の試験へ呼び戻す。",
      "reason": "partyがotherへ移動して兄を迎える場面。弟はlampに残っており、returnで兄と魔力灯へ戻った後に再合流する。",
      "visual": "別棟で兄を迎える場面。弟を先回りして表示しない。"
    },
    "gather": {
      "decision": "person-evidence",
      "people": ["q168_brother","q168_younger"],
      "evidence": "ここにいるなら二人で試験を始められる。",
      "reason": "弟はlampにいる。兄がotherならfetchを選んで迎えに行き、brotherAtがlampなら二人で試験へ進めるため、兄は所在条件付きで表示する。",
      "visual": "魔力灯で弟が待つ場面。兄が戻っている経路だけ二人を同時表示する。"
    },
    "test_both": {
      "decision": "person-evidence",
      "people": ["q168_brother","q168_younger"],
      "evidence": "兄が魔力灯へ戻った。",
      "reason": "fetch_brother_returnでpartyとbrotherがlampへ実帰着し、そこに残っていたyoungerと合流する。二人で点灯試験を行う直前の場面。",
      "visual": "魔力灯へ戻った兄と待っていた弟。点灯試験完了は次の選択まで先取りしない。"
    },
    "tested": {
      "decision": "person-evidence",
      "people": ["q168_brother","q168_younger"],
      "evidence": "請求書の相談には二人とも立ち会う。",
      "reason": "弟はlampにいる。兄は経路によりlampまたはotherで、otherにいる場合はfetch_invoiceで迎えに行く必要がある。現在の表示はbrotherAtに従わせる。",
      "visual": "点灯試験後の魔力灯。弟は表示し、兄は現在地がlampのときだけ表示する。"
    },
    "fetch_invoice": {
      "decision": "person-evidence",
      "people": ["q168_brother"],
      "evidence": "修理の完了を兄に伝えた。",
      "reason": "tested_fetchでpartyだけがotherへ移り、兄へ完了を伝える。弟はlampに残り、兄を連れて戻った後に再合流する。",
      "visual": "別棟で兄へ修理完了を伝える場面。弟はまだ魔力灯にいるため表示しない。"
    }
  },
  "next": "q168のbrother／youngerへ所在条件付きの呼称表示を接続した。兄弟の名前対応は保留し、次はq169のマオ・受取人と手紙の運搬役を監査する。"
},
  q169:{
  "sourceSha256": "3f1b178a105a0634590d08734b193707501a3e5bedd7d3c4f8d2845fdf1209c0",
  "identityNotes": [
    "依頼人は騎士マオで、既存person mao。entryで指輪を預け、reportとlaterで探索隊の返事を受け取る現在の相手として本文に出る。指輪ringの所持と人物の在席は分ける。",
    "受取人はマオの旧友で、recipientとfriendshipの現在の話者。専用person recipientPersonを追加し、messengerを受取人本人として流用しない。受取人の氏名・性別・容貌・現在の同居相手は本文から追加しない。",
    "messengerは受取人の手紙をrecipientからpostへ運ぶための既存person保持者。mail本文は『記録室に受取人からの手紙が届いていた』としか書かず、messenger本人の発言・待機・受渡し動作を現在の出演として確定しない。手紙の物理保持者と画面出演を分ける。",
    "reportでは指輪をまだpartyが保持し、honest／softの選択時にmaoへ返す。lieでは指輪を隠したまま手紙の経路へ進む。laterのadmitで返すまで、人物表示のためにringHeldやringAtを変更しない。",
    "後日の手紙letterはrecipient→messenger→party→maoと既存の受渡しを行う。受取人本人を記録室へ移動させず、マオをmailへ先回りさせない。4結末、friendship、lied、旧保存と既存旅程を保持する。"
  ],
  "people": {
    "q169_mao": {
      "label": "騎士マオ",
      "status": "connected",
      "entity": "mao",
      "need": "既存person maoへ呼称表示を接続済み。entry・report・laterで表示し、受取人宅や記録室へ同行させない。"
    },
    "q169_recipient": {
      "label": "旅仲間の受取人",
      "status": "connected",
      "entity": "recipientPerson",
      "need": "recipient・friendshipの現在の話者として専用entity recipientPersonと呼称表示を接続済み。既存messengerとは別人物として扱う。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": ["q169_mao"],
      "evidence": "マオは旅の約束の指輪を預けた。",
      "reason": "依頼人マオ本人が指輪を預ける現在の場面。deliverの出発時にringだけがmaoからpartyへ移り、マオは自宅に残る。",
      "visual": "マオの家で指輪を預かる場面。受取人や後日の手紙を先取りしない。"
    },
    "recipient": {
      "decision": "person-evidence",
      "people": ["q169_recipient"],
      "evidence": "相手は別の暮らしを選んでいた。",
      "reason": "旅仲間の現在の家で受取人本人が拒否を伝える。messengerは手紙運搬用の別personであり、この話者として同定しない。",
      "visual": "受取人本人との面会。指輪はpartyが保持したまま、受領済みにはしない。"
    },
    "friendship": {
      "decision": "person-evidence",
      "people": ["q169_recipient"],
      "evidence": "本人はその言葉をマオへ届けてよいと答えた。",
      "reason": "recipientから移動せず、同じ受取人本人へ旅以外の交流を確認する場面。friendship=trueは次の帰路で記録する。",
      "visual": "同じ受取人から手紙の交流だけは望む返事を聞く。別人物を追加しない。"
    },
    "report": {
      "decision": "person-evidence",
      "people": ["q169_mao"],
      "evidence": "マオは、受け取ってくれたかと聞く。",
      "reason": "探索隊だけが受取人宅からマオの家へ戻り、本人へ結果を報告する。受取人やmessengerは同行しない。",
      "visual": "マオへ拒否または交流の返事を報告する場面。指輪の返却は選択後まで確定しない。"
    },
    "later": {
      "decision": "person-evidence",
      "people": ["q169_mao"],
      "evidence": "マオがあなたを呼んだ。",
      "reason": "嘘の報告後、手紙をマオへ届けて自宅へ戻った場面。マオ本人が説明を求め、指輪はadmitを選ぶまでpartyが保持する。",
      "visual": "後日の手紙を受け取ったマオとの再対面。受取人本人やmessengerを自宅へ同行させない。"
    },
    "mail": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "後日、記録室に受取人からの手紙が届いていた。",
      "reason": "手紙の物理保持者messengerはpostへ移動しているが、本文は人物としての発言・待機・手渡しを描かない。記録室の係員やmessengerを固定出演へ追加しない。",
      "visual": "記録室に届いた手紙を受け取る場面。運搬役の人物像は固定せず、手紙の所在だけを示す。"
    }
  },
  "next": "q169のmaoとrecipientPersonへ呼称表示を接続した。messengerは手紙運搬の保持者として分離し、次はq170のセフの同行を監査する。"
},
  q170:{
  "sourceSha256": "c2bddd606eea76e03fbd3c86dcbf631451ca5b8257bb3b32ebf5a4c0f369a191",
  "identityNotes": [
    "依頼人は旅仲間セフで、既存person sef。港から湖岸、島の野営地、帰路、補給店、各別れの港まで全経路で本文またはjourneyのcompanionsにセフが明示される。",
    "campとroleは同じ島の野営地で、セフ本人が帰郷・休暇・一便だけの役割を話す。本人の決めた店継承を人物表示のために撤回させず、roleは無期限残留ではない。",
    "entry→shore→camp、camp／role→ashore_*→farewell_*、ashore_role→cargo→farewell_roleはすべて既存の実移動でセフを伴う。表示のために別の同行状態や戦闘加入を追加しない。",
    "potは島の古い鍋、cargoは補給店の一便の荷でitem。人物画へ固定せず、keepsakeや荷の受渡しとセフ本人の表示を分ける。",
    "send・holiday・roleの3結末、cargoの受渡し、既存の出発日と旧保存を保持する。将来の店や再会を現在の場面へ先取りせず、セフ以外の店員・船頭・港の人を本文から追加しない。"
  ],
  "people": {
    "q170_sef": {
      "label": "旅仲間セフ",
      "status": "connected",
      "entity": "sef",
      "need": "既存person sefへ呼称表示を接続済み。全11場面で既存の実同行・所在に従って表示し、戦闘隊員や将来の店主状態を追加しない。"
    }
  },
  "scenes": {
    "camp": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフは故郷で店を継ぐと決めていた。",
      "reason": "shore_islandでpartyとsefが野営地へ実到着した後の現在の会話。古い鍋potはitemで、セフの決断と別に扱う。",
      "visual": "島の野営地で古い鍋を前にセフが帰郷を告げる場面。将来の店は描かない。"
    },
    "role": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフは無期限には残れないが、開店前の一便だけ補給を手伝えると言う。",
      "reason": "campから移動せず同じ野営地で本人の条件を確認する。残留へ変更せず、一便と出発日の合意だけを扱う。",
      "visual": "同じ野営地で一便だけの役割を相談するセフ。"
    },
    "entry": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフと湖の島を調べに行く約束をした。",
      "reason": "港の出発場面でセフ本人が同行者。次のentry_lakeでpartyとsefが湖岸へ実移動する。",
      "visual": "港で島行きを約束したセフ。別れの結末はまだ先。"
    },
    "shore": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "湖の渡し場へ着いた。",
      "reason": "entry_lakeのjourneyがsefをcompanionsとして湖岸へ実到着させる。shore_islandでもそのままセフと島へ向かう。",
      "visual": "湖の渡し場で島へ向かうセフ。船頭など未指定の人物は追加しない。"
    },
    "ashore_send": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフと渡し舟で湖岸へ戻った。",
      "reason": "send経路でcampまたはroleからsefと実帰着した湖岸。次の旅程もセフと港へ戻る。",
      "visual": "帰郷を選んだ後の湖岸。セフ本人の同行だけを表示する。"
    },
    "farewell_send": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフと港へ戻った。",
      "reason": "ashore_send_continueでpartyとsefが港へ実帰着した別れの場面。finishでsend結末を確定する。",
      "visual": "港で本人の決めた別れ方で送り出す直前のセフ。"
    },
    "ashore_holiday": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフと渡し舟で湖岸へ戻った。",
      "reason": "holiday経路でcampまたはroleからセフと戻った湖岸。次の旅程もセフと港へ戻る。",
      "visual": "休暇と再会条件を選んだ後の湖岸。"
    },
    "farewell_holiday": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフと港へ戻った。",
      "reason": "ashore_holiday_continueでpartyとsefが港へ実帰着した。finishでholiday結末を確定する。",
      "visual": "港で休暇へ送り出す直前のセフ。"
    },
    "ashore_role": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフと渡し舟で湖岸へ戻った。",
      "reason": "一便だけの役割に合意した後、partyとsefが湖岸へ実帰着する。次は補給店へ二人で向かう。",
      "visual": "補給店へ向かう前の湖岸。セフの出発日はまだ維持されている。"
    },
    "farewell_role": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフと港へ戻った。",
      "reason": "cargo_carryでpartyとsefが一便の荷を運んで港へ実帰着する。finishで荷をentryへ渡し、role結末を確定する。",
      "visual": "一便の荷を運び終えた港のセフ。荷の受渡しと人物画を分ける。"
    },
    "cargo": {
      "decision": "person-evidence",
      "people": ["q170_sef"],
      "evidence": "セフと約束した一便の補給を受け取る。",
      "reason": "ashore_role_continueでpartyとsefが補給店へ実到着する。cargoはこの場面から出発するときpartyへ移るitem。",
      "visual": "補給店で一便の荷を受け取るセフ。店員など未指定の人物は追加しない。"
    }
  },
  "next": "q170の既存sefへ全11場面の呼称表示を接続した。湖岸・島・補給店・3結末を保持し、次はq171のダイ・妻・家族を監査する。"
},
  q171:{
  "sourceSha256": "c104728d44fe6357c3dd541da45534c4ca7c7f0794d2071298297b1e8dd38140",
  "identityNotes": [
    "依頼人は靴職人ダイの妻。wifeは既存group familyの構成員として所在を参照し、自宅・移動中・避難先でfamilyと同じ位置を取る。妻個人と家族集団を同じ場面へ二重表示しない。",
    "ダイはhomeを初期位置とし、onsite_begin以降は既存journeyのcompanionsとして境界・境界標・靴店・試験路・封じの輪・機関廟入口・家・避難先を移動する。人物表示のために同行やtimeを追加しない。",
    "entryは足音の相談内容を伝えるが、妻本人の現在発言・同席を明示しない。依頼人欄だけで機関廟の作業口へ妻を配置した以前の判断を訂正する。onsite・loop_home・return_home・defendedは原稿の夫婦関係と戸口での現在動作に基づき妻を呼称表示する。氏名・容貌・職業・専用画は追加しない。",
    "defense・collect_family・evacuatedは妻を含む既存familyの呼称だけを表示する。調査に妻を同行させず、家族の避難時は既存familyの実移動に従う。妻のための新しい旅程・到着・受渡しは追加しない。",
    "onsiteの『境界守が警告した』は元原稿の主要人物・同行者ではなく、三回で追跡者が道を覚える規則の説明元である。境界守を固定出演へ追加しない。靴店の店員、維持当番、下宿屋の人物も本文から追加しない。",
    "追跡者は怪異・戦闘対象で、会話用の固定人物画とは分ける。time、rule、ward、sealed、detached、defended、evacuated、4結末と20Gの支払いを人物表示のために変更しない。"
  ],
  "people": {
    "q171_dai": {
      "label": "靴職人ダイ",
      "status": "connected",
      "entity": "dai",
      "need": "既存person daiへ呼称表示を接続済み。entry以外の14場面で既存の所在・実同行に従って表示する。"
    },
    "q171_wife": {
      "label": "ダイの妻",
      "status": "connected",
      "entity": "wife",
      "need": "既存familyの構成員として呼称表示を接続。onsite・loop_home・return_home・defendedの4場面に限定し、受付と家族集団との重複を避ける。"
    },
    "q171_family": {
      "label": "ダイの家族",
      "status": "connected",
      "entity": "family",
      "need": "既存group familyへ呼称表示を接続済み。defense・collect_family・evacuatedで妻を含む家族集団として表示する。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "ダイの帰宅路に続く足音の相談を受けた。",
      "reason": "相談の内容と依頼人欄だけでは、その場の話者を特定できない。妻を作業口へ配置すると既存familyのhomeと矛盾するため、現在の同席根拠なしと再判定した。ダイはhomeで訪問を待つ。",
      "visual": "作業口の相談内容と自宅への訪問案内。妻・ダイ・追跡者を先回り表示しない。"
    },
    "watch": {
      "decision": "person-evidence",
      "people": [
        "q171_dai"
      ],
      "evidence": "帰宅路を教えないよう家の外に留まる。",
      "reason": "onsite_beginでpartyとdaiがboundaryへ実移動した後の調査拠点。妻とfamilyはhomeに残る。",
      "visual": "家から離れた境界でダイと調査する。追跡者はtimeが3に達した条件で現れる戦闘対象として分ける。"
    },
    "onsite": {
      "decision": "person-evidence",
      "people": [
        "q171_dai",
        "q171_wife"
      ],
      "evidence": "職人が眠ると、足音だけが昼間の道を再現した。",
      "reason": "entry_visitでpartyがhomeへ到着し、daiとfamilyは初期位置homeにいる。原稿の妻の依頼・夫婦関係と、その後の戸口での対面を根拠に妻をfamilyの構成員として表示する。境界守は警告の説明元で、現在同席者には追加しない。",
      "visual": "戸口の外でダイと妻、濡れた足跡を確認する。境界守は表示しない。"
    },
    "rule_done": {
      "decision": "person-evidence",
      "people": [
        "q171_dai"
      ],
      "evidence": "境界標で、閉じた輪を歩かせる規則を確認した。",
      "reason": "watch_ruleでpartyとdaiがrule_placeへ実移動する。規則の確認者として別の境界守を固定出演へ追加しない。",
      "visual": "境界標でダイと規則を確認する。"
    },
    "ward_done": {
      "decision": "person-evidence",
      "people": [
        "q171_dai"
      ],
      "evidence": "輪を封じる護符を受け取った。",
      "reason": "watch_ward_ready_continueでpartyとdaiが靴店へ実到着し、wardPaperを受け取る。店員は名指しされていない。",
      "visual": "靴店でダイと護符を受け取る。20G支払い済みと人物表示を分ける。"
    },
    "wait_done": {
      "decision": "person-evidence",
      "people": [
        "q171_dai"
      ],
      "evidence": "帰宅路を避けて一巡歩き、足音の追従を観察した。",
      "reason": "watch_waitでpartyとdaiがtest_placeへ実移動する。妻とfamilyはhomeに残る。",
      "visual": "歩行試験路でダイと追跡を観察する。"
    },
    "ring": {
      "decision": "person-evidence",
      "people": [
        "q171_dai"
      ],
      "evidence": "規則どおりの輪へ足音を導き、護符で封じた。",
      "reason": "watch_loopでpartyとdaiがringへ実移動する。維持当番は本文で特定人物として示されない。",
      "visual": "封じの輪でダイと足音を誘導する。追跡者の人型を固定しない。"
    },
    "loop_home": {
      "decision": "person-evidence",
      "people": [
        "q171_dai",
        "q171_wife"
      ],
      "evidence": "夫婦の話は別にやり直す。",
      "reason": "ring_homeでpartyとdaiがhomeへ実帰着し、familyの構成員である妻はhomeに残っている。本文の夫婦の対話に合わせ、妻個人を表示する。",
      "visual": "封印後の戸口でダイと妻。怪異解決と夫婦の話合いを別に扱う。"
    },
    "returned": {
      "decision": "person-evidence",
      "people": [
        "q171_dai"
      ],
      "evidence": "機関廟へ続く道を歩き、足音を切り離した。",
      "reason": "watch_returnでpartyとdaiがreturn_pathへ実移動する。妻とfamilyはhomeに残る。",
      "visual": "機関廟入口でダイと足音を切り離す。"
    },
    "return_home": {
      "decision": "person-evidence",
      "people": [
        "q171_dai",
        "q171_wife"
      ],
      "evidence": "一人分の音を聞いた妻が、戸を開けた。",
      "reason": "returned_homeでpartyとdaiがhomeへ実帰着する。妻の現在動作が明示され、夫婦が戸口で対面する。",
      "visual": "一人分の足音を確認して妻が戸を開ける。"
    },
    "defense": {
      "decision": "person-evidence",
      "people": [
        "q171_dai",
        "q171_family"
      ],
      "evidence": "家族の避難路を残して迎える。",
      "reason": "watch_fightでpartyとdaiがhomeへ戻り、familyはhomeにいる。妻をfamilyと重複表示せず、家族集団として扱う。",
      "visual": "家の外でダイと家族を守る場面。追跡者は戦闘対象として別に扱う。"
    },
    "defended": {
      "decision": "person-evidence",
      "people": [
        "q171_dai",
        "q171_wife"
      ],
      "evidence": "ダイが妻へ戸口の外で言い直した。",
      "reason": "defenseの戦闘勝利後も所在はhome。本文がダイと妻の現在のやり取りを明示する。",
      "visual": "防衛後、戸口の外で妻へ言い直すダイ。"
    },
    "collect_family": {
      "decision": "person-evidence",
      "people": [
        "q171_dai",
        "q171_family"
      ],
      "evidence": "家族に脅威と退避先を伝え、必要な荷だけを持つ。",
      "reason": "watch_leaveでpartyとdaiがhomeへ戻り、familyへ避難を伝える。妻個人を別表示せず家族集団に含める。",
      "visual": "戸口でダイと家族が避難準備をする。"
    },
    "evacuated": {
      "decision": "person-evidence",
      "people": [
        "q171_dai",
        "q171_family"
      ],
      "evidence": "家族の到着を確認した。",
      "reason": "defense_evacuateまたはcollect_family_escortでparty・dai・familyがrefugeへ実到着する。",
      "visual": "下宿屋へ到着したダイと家族。下宿屋の人物は追加しない。"
    },
    "watch_ward_ready": {
      "decision": "person-evidence",
      "people": [
        "q171_dai"
      ],
      "evidence": "必要な道具を使って準備を整えた。",
      "reason": "watch_wardは所在を変えず、partyとdaiはboundaryに残る。次のcontinueで二人が靴店へ向かう。",
      "visual": "境界でダイと護符受取の準備をする。"
    }
  },
  "next": "妻の呼称表示を4場面へ接続し、未接続候補を解消した。新旧保存・全場面と旅程・戦闘敗北後の避難・家族との非重複・両画面を検証する。原稿の台詞・既存行動・4結末は保持し、素材制作と残作業票の未実装事項は別に扱う。"
},
  q172:{
  "sourceSha256": "a6d6b42b9bc433c50a3623e6b9b35f600db11ac4d2fadeb8094a7130686cd011",
  "identityNotes": [
    "依頼人は織工ルイで、既存person lui。luiAtの初期位置はworkshopであり、entryの相談受付には本人を自動配置しない。onsiteから井戸へ同行した後は、選んだ経路に従って工房・母の家・水源窓口へ実移動する。",
    "母はmother_heardとrestoredで現在の話者として明示されるため、専用person motherPersonを母の家に固定して接続した。氏名・容貌・家族構成は追加しない。市場の出品記録を確認するmarket_heardには店員や記録係を追加しない。",
    "井戸の主は元原稿で取引を曲解した主体で、wellの現在の交渉相手。井戸そのものの背景・怪異と会話役を区別し、sealで戦った後のwell_seal_readyへ居残り表示しない。",
    "二つの名は状態・呼称であり別人物ではない。old・chosen・memoriesReturned・nameConfirmed・newNameChosen・motherInformed・wellSealed・waterArrangedと3結末を人物表示のために変更しない。",
    "seal経路の戦闘対象と井戸の主は同じ物語上の脅威として扱える候補だが、固定の人型・性別・容貌は決めない。代替水源の窓口にも未指定の係員を追加しない。"
  ],
  "people": {
    "q172_lui": {
      "label": "織工ルイ",
      "status": "connected",
      "entity": "lui",
      "need": "既存person luiへ呼称表示を接続済み。onsite・well・restored_confirm・restored・named・water・well_seal_readyで既存の所在と同行に従って表示する。"
    },
    "q172_mother": {
      "label": "ルイの母",
      "status": "connected",
      "entity": "motherPerson",
      "need": "mother_heardとrestoredの現在の話者として専用entity motherPersonを接続済み。工房・市場・井戸へ同行させない。"
    },
    "q172_well_master": {
      "label": "井戸の主",
      "status": "connected",
      "entity": "wellMaster",
      "need": "wellの交渉相手として専用entity wellMasterの呼称表示を接続済み。封印戦の勝利後や工房・母の家へ継続表示せず、外見は固定しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "機関廟の相談所でルイの記憶の欠落を聞いた。",
      "reason": "luiAtはworkshopを初期位置とし、entry_visitでpartyだけが本人の工房へ向かう。依頼人欄だけからルイを相談所へ移さない。",
      "visual": "相談所で記憶欠落の依頼を受ける導入。本人の立ち絵は工房到着後から。"
    },
    "well": {
      "decision": "person-evidence",
      "people": ["q172_lui","q172_well_master"],
      "evidence": "井戸は「昔の名で呼ばれたくない」という願いを口実に、本人の記憶まで取った。",
      "reason": "onsite_wellでpartyとluiが井戸へ実到着し、元原稿の井戸の主が取引の主体として現在の交渉相手になる。",
      "visual": "ルイと井戸の主の交渉。主の人型・性別・容貌は固定しない。"
    },
    "onsite": {
      "decision": "person-evidence",
      "people": ["q172_lui"],
      "evidence": "本人は成人後に別の名を選んでいた。",
      "reason": "entry_visitでpartyがworkshopへ到着し、初期位置workshopのlui本人から二つの名の手掛かりを得る。",
      "visual": "刺繍工房のルイと二種類の名の手掛かり。名を別人物として描かない。"
    },
    "mother_heard": {
      "decision": "person-evidence",
      "people": ["q172_mother"],
      "evidence": "母から昔の名と呼んでいた頃の事情を聞いた。",
      "reason": "onsite_motherではpartyだけが母の家へ移動し、luiはworkshopに残る。母本人だけを現在の話者として扱う。",
      "visual": "母の家で昔の呼び名を聞く。ルイを同行させない。"
    },
    "market_heard": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "作品の刺繍と出品記録を照合し、本人が選んだ名を確認した。",
      "reason": "onsite_marketではpartyだけが市場へ移動する。記録照合の場面で、店員・記録係・ルイ本人の同席は書かれていない。",
      "visual": "作品の刺繍と出品記録。人物画は追加しない。"
    },
    "restored_confirm": {
      "decision": "person-evidence",
      "people": ["q172_lui"],
      "evidence": "ルイと工房へ戻り、二つの名と過去を取り戻したことを本人に確認する。",
      "reason": "well_restoreでpartyとluiがworkshopへ実帰着する。母はまだ母の家にいる。",
      "visual": "工房で記憶の返還を本人と確認する。"
    },
    "restored": {
      "decision": "person-evidence",
      "people": ["q172_lui","q172_mother"],
      "evidence": "母は呼び名を一度間違え、本人が望む今の名へ言い直した。",
      "reason": "restored_confirm_motherでpartyとluiが母の家へ実移動し、母と本人が現在の呼び名を確認する。",
      "visual": "母の家でルイと母が呼び名を言い直す。"
    },
    "named": {
      "decision": "person-evidence",
      "people": ["q172_lui"],
      "evidence": "本人が選んだ新しい呼び名を工房へ記した。",
      "reason": "well_newでpartyとluiがworkshopへ実帰着する。記憶の欠落は回復済みにしない。",
      "visual": "工房で本人が選んだ呼び名を記すルイ。"
    },
    "water": {
      "decision": "person-evidence",
      "people": ["q172_lui"],
      "evidence": "井戸を封じたことと記憶の未回復を窓口へ伝え、代わりの水場を手配した。",
      "reason": "well_seal_ready_continueでpartyとluiがwaterへ実到着する。窓口の係員は名指しされない。",
      "visual": "代替水源の窓口にいるルイ。未指定の係員は追加しない。"
    },
    "well_seal_ready": {
      "decision": "person-evidence",
      "people": ["q172_lui"],
      "evidence": "戦いに勝利し、先へ進む道が開いた。",
      "reason": "well_sealの戦闘勝利直後もluiは井戸に残る。倒した井戸の主を勝利後の固定出演として残さない。",
      "visual": "封印戦後の井戸でルイと次の移動を確認する。"
    }
  },
  "next": "q172のlui・motherPerson・wellMasterへ呼称表示を接続した。二つの名と3結末を保持し、次はq173のテラと墓守の精霊を監査する。"
},
  q173:{
  "sourceSha256": "3e30eb8037e14bea523441dee311b6a27a588109f842d2a4d2971d5cfbe5f781",
  "identityNotes": [
    "依頼人は寡婦テラで、既存person teraの初期位置はhome。entryは相談受付からテラの家へ向かう導入なので、依頼人欄だけでentryへテラを移さない。",
    "墓守の精霊は既存person spiritPersonで初期位置grave。夫に似た帰宅姿の観察はonsite本文にあるが、現行の所在と経路は『本人と精霊の話は別々に聞く』構造で、onsiteからpartyだけが墓地へ移動する。精霊を家へ先回りさせない。",
    "spiritではpartyが墓地にいて精霊本人と話し、テラはhomeに残る。wifeではpartyだけがhomeへ戻り、精霊はgraveに残る。guestとcopyの経路だけspiritPersonがpartyとhomeへ実移動する。",
    "part経路ではpartyだけがhomeへ戻り、精霊はgraveに残ったまま別れを伝えた結果をテラと確認する。guest_agree・copy_home・copy_laterではteraとspiritPersonが同じhomeにいる。",
    "戦死した夫本人を第三の人物entityとして追加しない。精霊が拾った記憶・夫の悪い癖・家財は人物の同一性とは分け、bothAgreed・parted・laterVisit・imitationContinuesと3結末を人物表示のために変更しない。"
  ],
  "people": {
    "q173_tera": {
      "label": "寡婦テラ",
      "status": "connected",
      "need": "既存person teraへ呼称表示を接続済み。onsite・wife・guest_agree・part_home・copy_home・copy_laterでhomeの所在に従って表示する。",
      "entity": "tera"
    },
    "q173_spirit": {
      "label": "墓守の精霊",
      "status": "connected",
      "need": "既存person spiritPersonへ呼称表示を接続済み。spiritではgrave、guest_agree・copy_home・copy_laterでは実移動後のhomeに表示し、part_homeやonsiteへ先回りさせない。",
      "entity": "spiritPerson"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "夜に帰る姿について、テラの家を訪ねる。",
      "reason": "teraAtはhome、spiritPersonAtはgraveを初期位置とし、entry_visitでpartyだけがhomeへ向かう。相談受付へ二人を自動配置しない。",
      "visual": "テラの家へ向かう相談受付。夫に似た姿や精霊はまだ表示しない。"
    },
    "spirit": {
      "decision": "person-evidence",
      "people": [
        "q173_spirit"
      ],
      "evidence": "精霊は居場所を求めていた。",
      "reason": "onsiteの二選択またはwife_returnでpartyだけがgraveへ移動し、spiritPersonは初期位置graveにいる。テラはhomeに残る。",
      "visual": "墓地で墓守の精霊本人と話す。テラを墓地へ同行させない。"
    },
    "onsite": {
      "decision": "person-evidence",
      "people": [
        "q173_tera"
      ],
      "evidence": "墓守の精霊が記憶を拾っていた。",
      "reason": "entry_visitでpartyがテラの家へ到着し、teraはhomeにいる。夫に似た姿の観察は精霊の正体を示すが、spiritPersonの現在地はgraveで、次の行動でpartyだけが墓地へ向かう。",
      "visual": "テラの家で本人から状況を確かめる。夫本人や精霊を同じ画面へ固定しない。"
    },
    "wife": {
      "decision": "person-evidence",
      "people": [
        "q173_tera"
      ],
      "evidence": "テラに帰ってくる音を失いたくない気持ちを聞いた。",
      "reason": "spirit_wifeでpartyだけがhomeへ戻り、teraはhome、spiritPersonはgraveに残る。",
      "visual": "テラ本人の意思を家で聞く。客としての同意はまだ成立していない。"
    },
    "guest_agree": {
      "decision": "person-evidence",
      "people": [
        "q173_tera",
        "q173_spirit"
      ],
      "evidence": "精霊とテラの双方に、夫でなく客として暮らす意思を確かめた。",
      "reason": "spirit_guestでpartyとspiritPersonがhomeへ実移動し、teraはhomeにいる。双方の同意がそろった現在場面。",
      "visual": "夫の代役ではなく客として同席するテラと精霊。"
    },
    "part_home": {
      "decision": "person-evidence",
      "people": [
        "q173_tera"
      ],
      "evidence": "テラが自分で戸を閉じる時刻を決める。",
      "reason": "spirit_partでpartyだけがhomeへ戻り、spiritPersonはgraveに残る。精霊の別れを結果として伝え、家ではテラ本人だけを表示する。",
      "visual": "精霊を墓地に残し、家で戸を閉じる時刻を決めるテラ。"
    },
    "copy_home": {
      "decision": "person-evidence",
      "people": [
        "q173_tera",
        "q173_spirit"
      ],
      "evidence": "当面は夫の模倣を続ける。",
      "reason": "spirit_copyでpartyとspiritPersonがhomeへ実移動し、teraもhomeにいる。模倣継続を夫本人の復活とは扱わない。",
      "visual": "家で模倣を続ける精霊と、それを受け入れるテラ。"
    },
    "copy_later": {
      "decision": "person-evidence",
      "people": [
        "q173_tera",
        "q173_spirit"
      ],
      "evidence": "精霊は家具を動かす相談へ答えられなかった。",
      "reason": "copy_homeから所在を変えず後日の相談へ進むため、teraとspiritPersonはともにhomeにいる。",
      "visual": "家具を動かす変化に答えられない精霊とテラ。模倣の限界を示す。"
    }
  },
  "next": "テラと墓守の精霊を実所在へ接続済み。3結末・双方の同意・旧保存を保持した。q174の娘と足を傷めた人たちの監査も完了し、次はその表示とq175の出演監査。"
},
  q174:{
  "sourceSha256": "0deb6387b2f37e6f76e3ac66c650e570284a9d97a2c19c7c6a260024709be14f",
  "identityNotes": [
    "原稿authoring/reference/volume-08.mdのGQ074、初版q174、現場接続後の全6場面と所在・受渡し・3結末を精読した。村長は依頼人名義で、受付や葬列への本人の同席は確定しない。",
    "娘は既存person daughterPersonでprocessionに残る。列に加わっていないことと、葬列の現場で話すことを区別し、負傷者集団に含めない。名前・年齢・容貌は補わない。",
    "足を傷めた人たちは既存group injuredに対応する。列全員の人数・代表者を決めず、救出の対象と列全体を同一視しない。onsite_peopleだけがinjuredを救護先へ実移動させる。",
    "小屋には遺書を読むためpartyだけが移動する。娘や負傷者を小屋へ同行させず、紙の書き手である死んだ道化師を現在の出演者にしない。棺・仮面・遺書は人物と分ける。",
    "sealed・namedでは娘とinjuredの所在はprocessionのまま。娘が怒ったまま帰るのはnameの結末本文であり、namedの確認前に退場済みとはしない。rescuedはinjuredだけがrescueへ到着し、娘はprocessionに残る。",
    "個人として弔う、棺を封じる、負傷者を救出する3結末を区別する。涙・赦しを娘へ要求せず、救出だけで葬列の終了を成立させない。"
  ],
  "people": {
    "q174_daughter": {
      "label": "道化師の娘",
      "status": "connected",
      "need": "既存person daughterPersonへ接続済み。onsite・sealed・namedの葬列の現場に表示し、小屋と救護先には同行させない。",
      "entity": "daughterPerson"
    },
    "q174_injured": {
      "label": "足を傷めた葬列の人たち",
      "status": "connected",
      "need": "既存group injuredの呼称表示を接続済み。onsite・sealed・namedではprocession、rescuedでは実護衛後のrescue。個人画・人数・代弁者を決めない。",
      "entity": "injured"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "道化師の葬列が止まらないという知らせを受け、墓地道へ向かう。",
      "reason": "entry_visitはpartyだけをprocessionへ移す導入。依頼人欄から村長を受付へ配置しない。",
      "visual": "葬列へ向かう受付。人物は固定しない。"
    },
    "letter": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "遺書には、泣くだけでなく役柄を離れた本人の名で送ってほしいとあった。",
      "reason": "onsite_hutでpartyだけがhutへ移動する。娘とinjuredはprocession、遺書はhutにある。書き手を現在の人物として表示しない。",
      "visual": "小屋の遺書と道化の道具。娘や死者の立ち絵は追加しない。"
    },
    "onsite": {
      "decision": "person-evidence",
      "people": [
        "q174_daughter",
        "q174_injured"
      ],
      "evidence": "列の笑顔に反して足は擦り切れている。道化師の娘だけは列に加わらず、父への怒りを語った。",
      "reason": "partyがprocessionへ到着し、娘とinjuredも同じ現場にいる。娘は列へ加わっておらず、負傷者とは別の役として扱う。",
      "visual": "列の足の傷と、列の外から話す娘。笑顔を楽しさや同意と同一視しない。"
    },
    "sealed": {
      "decision": "person-evidence",
      "people": [
        "q174_daughter",
        "q174_injured"
      ],
      "evidence": "棺を封じて列の動きを止めた。",
      "reason": "封印経路はpartyだけをprocessionへ戻すか同地で進む。娘とinjuredの所在は変わらず、停止した列の現場に残る。",
      "visual": "止まった棺と足を休める人たち、列の外の娘。弔いは未完。"
    },
    "named": {
      "decision": "person-evidence",
      "people": [
        "q174_daughter",
        "q174_injured"
      ],
      "evidence": "本人の名を遺書で確かめて送り、葬列を終えた。娘に涙や赦しを要求しない。",
      "reason": "letter_nameでpartyと遺書がprocessionへ戻る。娘とinjuredは現場に残り、遺書の受渡しと結末はfinishで確定する。娘の帰宅は結末本文に属する。",
      "visual": "個人の名で送った現場。娘の怒りと、解放される列の人たちを両立させる。"
    },
    "rescued": {
      "decision": "person-evidence",
      "people": [
        "q174_injured"
      ],
      "evidence": "歩けない人を救護先へ引き継いだ。",
      "reason": "onsite_peopleがinjuredをpartyとともにrescueへ移動させる。娘はprocessionに残る。施設名だけで救護担当者を新規出演させない。",
      "visual": "救護先へ到着した負傷者の集団。葬列の終了や娘の同意を付け足さない。"
    }
  },
  "next": "娘と負傷者の呼称表示を既存所在へ接続した。3結末・娘の非同行・遺書の受渡し・旧保存を保持。次はq175の人物表示とq176の出演監査。"
},
  q175:{
  "sourceSha256": "77b3967d5bda99dded962be7dd41c7618502f82d751c3f3f071d012b0307fd02",
  "identityNotes": [
    "原稿authoring/reference/volume-08.mdのGQ075、初版q175、現場接続後の全10場面・全旅程・戦闘再開と3結末を精読した。",
    "猟師ミロと妹は既存person miro・sister。受付からの最初の移動を除き、稽古場・広場・谷道・寝床・谷の先へ実同行する。戦闘パーティーへ自動加入させない。",
    "妹が稽古場の出入口を見張ることと、向こう側の集落の見張り役を区別する。本文で伝達を受けるwarned・pursuedに限り、人数未確定のgroup lookoutを接続した。人数・代表者・氏名は補わない。",
    "鏡牙獣の学習は公開訓練を見た固定遭遇の差替えであり、心を読む能力や未実装の全技能履歴を追加しない。獣・訓練標・獣跡は人の呼称表示から分ける。",
    "非公開の別戦法、正面戦、遠方への誘導と警告を区別する。warningは警告前で、誘導だけで討伐済みとしない。敗北・逃走と再挑戦経路を維持する。",
    "正面戦は既存boss_8の逃走不可を保持する。別戦法と追跡戦はstory_175で逃走可。敗北時は同行者が現地に残り、救助先から戻って再開する。"
  ],
  "people": {
    "q175_miro": {
      "label": "猟師ミロ",
      "status": "connected",
      "need": "既存person miroの実所在へ接続済み。受付以外の9場面と実同行を表示し、戦闘パーティーには加入させない。",
      "entity": "miro"
    },
    "q175_sister": {
      "label": "ミロの妹",
      "status": "connected",
      "need": "既存person sisterの実所在へ接続済み。受付以外の9場面。稽古場を見張る妹と集落の見張りを分ける。",
      "entity": "sister"
    },
    "q175_lookout": {
      "label": "集落の見張り",
      "status": "connected",
      "need": "人数未確定のgroup lookoutをwarning_placeへ固定し、warned・pursuedだけに呼称表示。改訂1の保存には所在のみを追加する。",
      "entity": "lookout"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "獣の動きを調べるため、ミロの待つ谷へ向かう。",
      "reason": "受付では谷で待つミロへ向かう知らせだけ。依頼人である妹も初期所在はlairであり、受付へ二人を配置しない。",
      "visual": "谷へ向かう受付。現在の同席人物を追加しない。"
    },
    "hidden": {
      "decision": "person-evidence",
      "people": [
        "q175_miro",
        "q175_sister"
      ],
      "evidence": "ミロは一度退いて側面へ回る動きを練習した。妹は稽古場の出入口を見張った。",
      "reason": "ミロの別戦法と妹の出入口の見張りが明記され、二人がpracticeへ実同行する。",
      "visual": "ミロが非公開で稽古し、妹が出入口を見る。集落の見張り役とは分ける。"
    },
    "route": {
      "decision": "person-evidence",
      "people": [
        "q175_miro",
        "q175_sister"
      ],
      "evidence": "獣は見せた突撃の先へ回り込む。畑から離れた谷道を空ければ、そこへ誘い出せる。",
      "reason": "広場にはmiroとsisterが実同行して偽の訓練を見せる。観客の人数や別の訓練生は追加しない。",
      "visual": "ミロと妹による偽の公開訓練。"
    },
    "warning": {
      "decision": "person-evidence",
      "people": [
        "q175_miro",
        "q175_sister"
      ],
      "evidence": "獣は谷へ去った。倒してはいない。向こう側には別の村がある。",
      "reason": "二人が谷道へ実同行した後。獣は去っており、警告はまだ集落に届けていない。",
      "visual": "ミロと妹、畑から離した谷道。集落の見張りを先取り表示しない。"
    },
    "onsite": {
      "decision": "person-evidence",
      "people": [
        "q175_miro",
        "q175_sister"
      ],
      "evidence": "獣の寝床に広場の訓練標がある。ミロの突撃を見て学んでいるらしい。",
      "reason": "ミロと妹は既存entityでlairにいる。寝床・訓練標の調査から同行を始める。獣の学習を超能力にしない。",
      "visual": "ミロと妹、獣の寝床の訓練標。獣の戦闘表示は別の既存遭遇定義に従う。"
    },
    "battle": {
      "decision": "person-evidence",
      "people": [
        "q175_miro",
        "q175_sister"
      ],
      "evidence": "非公開で練った戦法を、獣のいる現場で実行する。",
      "reason": "二人が稽古場からlairへ戻った状態。非公開で練った戦法の実戦前で、まだ勝利ではない。",
      "visual": "ミロと妹、実行前の寝床。"
    },
    "changed": {
      "decision": "person-evidence",
      "people": [
        "q175_miro",
        "q175_sister"
      ],
      "evidence": "別戦法で獣を退けた。ミロが妹へ変更の必要を認める。",
      "reason": "ミロが妹に変更の必要を認める対話。二人の所在はlair。獣を生きた同席人物として追加しない。",
      "visual": "ミロと妹の戦後の対話。"
    },
    "warned": {
      "decision": "person-evidence",
      "people": [
        "q175_miro",
        "q175_sister",
        "q175_lookout"
      ],
      "evidence": "集落の見張りへ獣の行先を伝え、警戒を引き継いだ。誘導は討伐ではない。",
      "reason": "二人がwarning_placeへ実同行し、集落の見張りへ警戒を引き継ぐ。受取役lookoutはこの場所に固定し、戦闘前のpursuitへは出演させない。",
      "visual": "ミロと妹と、警告を受け取る集落の見張り。人数・氏名・容貌は未確定。"
    },
    "pursuit": {
      "decision": "person-evidence",
      "people": [
        "q175_miro",
        "q175_sister"
      ],
      "evidence": "獣を谷の先まで追った。現地で戦い、逃れた場合は谷道へ戻れる。",
      "reason": "二人がwarning_placeまで追跡した実所在を保つ。ここでは戦闘・撤退の相談で、まだ見張りへの報告本文はない。",
      "visual": "ミロと妹、谷の先の戦場。"
    },
    "pursued": {
      "decision": "person-evidence",
      "people": [
        "q175_miro",
        "q175_sister",
        "q175_lookout"
      ],
      "evidence": "追って獣を退け、向こう側の見張りへ結果を伝えた。",
      "reason": "二人は追跡先に残り、向こう側の見張りへ結果を伝える。warnedと同じ集落側の受取役として扱い、別人を増やさない。",
      "visual": "ミロと妹と結果を受け取る集落の見張り。討伐と誘導のみの結末を区別する。"
    }
  },
  "next": "3役の表示と改訂1→2の所在追加を接続済み。次はq176の人物表示とq177の出演監査。"
},
  q176:{
  "sourceSha256": "893c4c8ff622bf1e0b6237fe0b27f6eb1456b4f61775c84f33d1128848d8785f",
  "identityNotes": [
    "原稿authoring/reference/volume-08.mdのGQ076、初版q176、現場接続後の全8場面・草鞋の保持者・実同行と3結末を精読した。",
    "神・司祭・補修を担う人たち・行商人の4役を呼称表示へ接続した。人数・容貌・名前を補わず、過去に草鞋を直した旅人を別の現場人物にしない。",
    "神は見送り出発まで祠に留める。roadの神の発言は、祠へ戻って季節帰還を確認する本文へ修正した。return_shrineは返却を決めた段階とし、草鞋の実受渡しは既存どおり見送りの出発時とする。",
    "司祭は祠から補修窓口まで、補修を担う人たちは窓口から点検場所まで実同行する。行商人は分かれ道のtravelだけに表示する。物語改訂1→2で既存進行を保ち、完了済み行動と移動中の行動から追加3役の所在を補う。",
    "旧保存で表示中の本文・選択肢・命令列は維持する。旧旅程を再開して到着した場面から修正後の本文を使い、神や草鞋を過去へ遡って移動しない。",
    "草鞋を条件に留めるstay、無条件返却のtravel、補修体制を合意するseasonを区別する。神の信頼・祝福低下・不在告知の結果を全世界の神術に拡張しない。"
  ],
  "people": {
    "q176_god": {
      "label": "小さな街道神",
      "status": "connected",
      "need": "既存godPersonを祠と実見送り先へ接続する。補修窓口には移さず、roadには表示しない。",
      "entity": "godPerson"
    },
    "q176_priest": {
      "label": "祠の司祭",
      "status": "connected",
      "need": "祠と補修窓口の対話に限定して接続する。onsite_roadだけ同行し、道の点検場所へは同行しない。",
      "entity": "priestPerson"
    },
    "q176_roadkeepers": {
      "label": "道の補修を担う人たち",
      "status": "connected",
      "need": "旅人・住民による人数未確定のgroup。補修窓口と道の点検場所に接続し、road_agreeだけ同行する。人数・代表者は追加しない。",
      "entity": "roadkeepers"
    },
    "q176_merchant": {
      "label": "道を教える行商人",
      "status": "connected",
      "need": "分かれ道に固定した匿名の行商人をtravelだけへ接続する。seasonへ流用しない。",
      "entity": "merchantPerson"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "預かった左右の違う草鞋を持ち、外縁の祠へ向かう。",
      "reason": "草鞋を預かって祠へ向かう受付であり、神はshrineにいる。神・司祭を受付へ追加しない。",
      "visual": "左右の違う草鞋と祠へ向かう受付。"
    },
    "road": {
      "decision": "person-evidence",
      "people": [
        "q176_priest",
        "q176_roadkeepers"
      ],
      "evidence": "旅人と住民は不在中の補修を引き受け、司祭も祭に不在の日があると告知すると答えた。季節ごとの帰還は、祠へ戻って神と確認する。",
      "reason": "旅人と住民の同意・司祭の返答がある補修窓口。神はshrineに留まり、季節帰還は帰着後に確認する。司祭だけが祠から同行する。",
      "visual": "補修を担う人たちと司祭の相談。神は祠に残る。"
    },
    "onsite": {
      "decision": "person-evidence",
      "people": [
        "q176_god",
        "q176_priest"
      ],
      "evidence": "草鞋は旅人が何度も直し、左右の大きさが違う。神は歩いたことのない道を守るのが恥ずかしいという。司祭は不在で祠の祝福が弱まると心配した。",
      "reason": "祠で神が恥じ、司祭が祝福の弱まりを心配する対話。草鞋の過去の修繕者は回想の説明であり現場出演者にはしない。",
      "visual": "祠の神と司祭。左右の違う修繕された草鞋。"
    },
    "return_shrine": {
      "decision": "person-evidence",
      "people": [
        "q176_god"
      ],
      "evidence": "補修体制に旅立ちの許可を結び付けず、草鞋の返却を決めた。",
      "reason": "祠で神への草鞋の返却を決める。草鞋はこの時点でpartyが保持し、次のseeoff出発時にgodPersonへ渡す。司祭は補修窓口に残る。",
      "visual": "祠で返却と旅立ちを相談する神。"
    },
    "travel": {
      "decision": "person-evidence",
      "people": [
        "q176_god",
        "q176_merchant"
      ],
      "evidence": "草鞋を履いた神が旅立ち、最初の分かれ道で行商人に道を聞いた。",
      "reason": "神が分かれ道へ実同行し、行商人へ道を聞く対話。次の町の道標など原稿の先の出来事はこの場面へ足さない。",
      "visual": "旅立った神と道を教える行商人。"
    },
    "repair": {
      "decision": "person-evidence",
      "people": [
        "q176_roadkeepers"
      ],
      "evidence": "住民と道を点検し、季節ごとの補修当番と司祭の不在告知を確認する。",
      "reason": "住民と道を点検する現場。司祭の不在告知は確認対象であり、司祭や神がここまで同行した根拠にしない。",
      "visual": "住民による道の点検と季節の補修当番。"
    },
    "season_return": {
      "decision": "person-evidence",
      "people": [
        "q176_god"
      ],
      "evidence": "季節ごとに戻る約束を確認し、草鞋を返す。",
      "reason": "祠へ戻り、神に補修当番と予定を伝える。草鞋は次の見送り出発時にpartyからgodPersonへ渡る。",
      "visual": "祠の神との季節帰還の確認。"
    },
    "season": {
      "decision": "person-evidence",
      "people": [
        "q176_god"
      ],
      "evidence": "神が歩き始めた。不在の日があることと補修当番を、祭の予定へ残す。",
      "reason": "季節ごとの旅立ちでgodPersonがdepartureへ実同行する。行商人との対話はtravelにのみ書かれており、ここには追加しない。",
      "visual": "季節の旅を始める神と不在日の予定。"
    }
  },
  "next": "q176の4役と所在・旧保存を接続した。次はq177の配達人と告知を受ける客の表示、続いてq178の出演監査。"
},
  q177:{
  "sourceSha256": "b253b0d5617425e6a11c5983f6469d616f54f51a551a47cf4a7c81175c0d90fe",
  "identityNotes": [
    "原稿authoring/reference/volume-08.mdのGQ077、初版q177、現場接続後の全9場面・証拠の保持者・4結末を精読した。",
    "鏡が映すのは遠方で既に起きた出来事であり、未来予知ではない。商人は当初信じていたが途中で気づいても宣伝を変えていなかった。像の内容を選択に合わせて変えない。",
    "onsiteに来る配達人とnoticeで告知を受ける客たちの2役を呼称表示へ接続した。商人という依頼人名だけで店や配達所へ配置せず、配達人と商人を同一視しない。",
    "配達人courierPersonはshop、人数未確定の客customersはpublicへ所在を固定する。本文にない同行は追加しない。物語改訂1→2で旧保存へこの2値だけを補い、既存の品物の保持者に新しい人物を追加しない。",
    "window結末の店主と客の対話は完了後の本文である。現行window場面へ先取りせず、未使用の店主役を監査候補へ追加しない。",
    "未調査のnotice・closeと、証拠照合後のcorrect・window・closeを区別する。evidenceは比較の出発時に店から隊へ移り、訂正完了時に告知場所へ、閉店の告知出発時または窓の設定完了時に店へ戻る。閉店でも証拠を破壊しない。"
  ],
  "people": {
    "q177_courier": {
      "label": "配達人",
      "status": "connected",
      "need": "shopに固定した配達人をonsiteだけへ接続した。配達所へは同行せず、旧保存へ所在だけを補う。",
      "entity": "courierPerson"
    },
    "q177_customers": {
      "label": "告知を受ける客たち",
      "status": "connected",
      "need": "publicに固定した人数未確定の集団をnoticeだけへ接続した。補償予定のcorrectや完了前のwindowへ流用しない。",
      "entity": "customers"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "鏡が未来を映すという宣伝について、配達人から相談を受けた。店で像と説明を確かめる。",
      "reason": "配達人からの相談を受けた経緯と店へ向かう受付。現時点で配達人が同席する記述はない。",
      "visual": "鏡の店へ向かう受付。"
    },
    "proof": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "映っているのは遠方で既に起きた出来事だった。商人は途中で気づいたが、未来という宣伝を変えていなかった。",
      "reason": "遠方で既に起きた出来事と商人が宣伝を変えなかった経緯を確認する。商人が配達所にいるとは書かれていない。",
      "visual": "像と配達記録の時差。商人の現場表示は追加しない。"
    },
    "onsite": {
      "decision": "person-evidence",
      "people": [
        "q177_courier"
      ],
      "evidence": "鏡の旗は、現地では昨日降ろされた旗だという配達人が来た。像が来る時刻と、知らせが来る時刻に差がある。",
      "reason": "配達人が来て旗が昨日降ろされたと証言する現場。shopでの証言場面だけへ接続し、配達所への同行を補わない。商人とは同定しない。",
      "visual": "鏡の像と旗について証言する配達人。"
    },
    "notice": {
      "decision": "person-evidence",
      "people": [
        "q177_customers"
      ],
      "evidence": "予言としての販売を保留し、像の日時は未確認と告知する。客へ決断を急がないよう伝えた。",
      "reason": "客に決断を急がないよう直接伝える。人数未確定の集団として扱い、代表者・商人・告知係を補わない。",
      "visual": "未確認の像の日時について告知を受ける客たち。"
    },
    "correct": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "配達記録を添えて時差を公開訂正した。客への補償は別の仕事として残す。",
      "reason": "配達記録を添えた訂正と、今後の補償という別の仕事を述べる。補償対象の客が今この場にいる根拠はない。",
      "visual": "時差の公開訂正と配達記録。"
    },
    "close": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "営業を止め、鏡と取引記録を壊さず保管した。",
      "reason": "営業を止め鏡と記録を保管する操作。商人や店主が同席するとは書かれていない。",
      "visual": "破壊せず保管する鏡と取引記録。"
    },
    "closed": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "営業停止を告知した。調査前なら像の日時は未確認のまま残す。",
      "reason": "営業停止と未確認の日時を告知する。受取人の現場同席は明記されていない。",
      "visual": "営業停止と調査状況の告知。"
    },
    "consent": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "配達所を通じて、相手側が映す場所の範囲に同意した返事を受け取った。",
      "reason": "配達所を介して遠方から同意の返事を受け取る。相手側は遠隔の当事者であり、配達所の係員も追加しない。",
      "visual": "映す場所の範囲を定めた同意の返事。"
    },
    "window": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "同意した場所だけを映す窓として設定し、予言の宣伝を取り下げた。",
      "reason": "同意した場所へ鏡を設定し宣伝を取り下げる操作。店主と客の対話は完了後の結末にあり、この未完了場面へ先取りしない。",
      "visual": "相手の同意範囲を映す窓として設定した鏡。"
    }
  },
  "next": "q177の2役と固定所在・旧保存を接続した。次はq178の越境・受渡し本文と実状態の差を整理して人物表示を実装し、続いてq179を精読する。"
},
  q178:{
  "sourceSha256": "25211ed644872466af0f32136851895c6c68e236971699a26389173a9a34c257",
  "identityNotes": [
    "原稿authoring/reference/volume-08.mdのGQ078、初版q178、現場接続後の全9場面・8旅程・3結末と状態値・品物の受渡しを再精読した。",
    "娘daughterPerson・親parentPerson・手紙の受取役hostPersonの3役を呼称で接続した。宿主と親の同一性は本文から確定せず、別人であるとも断定しない。役ごとの所在を扱い、同時表示や新しい関係を作らない。",
    "娘は扉へ、通常の朝では娘と親が翌朝の部屋へ実同行する。越境経路のmorningでは実同行した娘を表示し、手紙の届け先へは同行させない。一人で旅立つ結末より前の場面として、新しい対話や行為を追加しない。",
    "daughter_door・player_doorを越えると決めた段階の本文へ修正した。越境の旗と翌朝への実移動は次の出発時のまま。物語改訂1→2はhostPersonAtだけを補い、表示中の旧本文・選択肢を保つ。旧旅程を再開して到着すると修正文を使う。",
    "deliveredを手紙を持って宿主の席へ着いた本文へ修正した。手紙はmorning出発時に隊へ、deliveredのfinish時に従来のhostへ渡す。通常の朝の髪紐はwaitのfinish時に娘へ渡す。新しい宿主entityを品物の保持者へ追加しない。",
    "娘の髪紐は荷造りの忘れ物であり、必ず消える運命の証拠ではない。局所の翌朝と世界の時計を混同せず、越境後に夜の選択を再実行させない。語らなかった話を済んだことにせず、未来の記憶を人物へ追加しない。"
  ],
  "people": {
    "q178_daughter": {
      "label": "旅立つ娘",
      "status": "connected",
      "need": "相談・扉・実同行後の翌朝に呼称表示。越境済みではない本文と既存の出発時の旗を合わせ、手紙の届け先へ同行させない。",
      "entity": "daughterPerson"
    },
    "q178_parent": {
      "label": "娘の親",
      "status": "connected",
      "need": "相談室と通常の朝の見送りに呼称表示。越境経路では相談室に残し、宿主と同一とも別人とも断定しない。",
      "entity": "parentPerson"
    },
    "q178_host": {
      "label": "手紙を受け取る宿主",
      "status": "connected",
      "need": "deliveredだけに呼称表示。hostに固定した受取役の所在だけ旧保存へ補う。手紙の保持者は従来のhostを保つ。",
      "entity": "hostPerson"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "古い札には、人は夜へ戻れず、物だけ戻せるとある。娘は今夜話さずに出てしまえると考えていた。",
      "reason": "娘の考えは過去の説明であり、既存daughterPerson・parentPersonはfamily_placeにいる。札と扉の受付へ同席させない。",
      "visual": "札の、人は戻れず物だけ戻せるという規則。"
    },
    "family": {
      "decision": "person-evidence",
      "people": [
        "q178_daughter",
        "q178_parent"
      ],
      "evidence": "物は戻った。扉の向こうの髪紐は、娘が荷造りで忘れたものだ。必ず消える運命の証拠ではない。",
      "reason": "既存の娘と親がfamily_placeにいる相談場面。髪紐はmorning_placeにあり、ここへ先取りしない。",
      "visual": "相談する娘と親、翌朝の髪紐についての説明。"
    },
    "morning": {
      "decision": "person-evidence",
      "people": [
        "q178_daughter"
      ],
      "evidence": "翌朝へ出た。夜へ戻る選択肢はない。娘の手紙が机にあり、髪紐が普通の忘れ物として残る。",
      "reason": "daughterPersonが翌朝の部屋へ実同行している。結末で一人旅立つより前の場面として、実所在に基づき表示する。親は相談室に残り、娘は手紙の届け先へ同行しない。",
      "visual": "翌朝の部屋に到着した娘と、机の手紙・普通の忘れ物の髪紐。"
    },
    "wait_talk": {
      "decision": "person-evidence",
      "people": [
        "q178_daughter",
        "q178_parent"
      ],
      "evidence": "親子で今夜の話をした。扉を使わず普通の朝を待つ。",
      "reason": "親子が今夜話したことが明記され、両者ともfamily_placeにいる。扉を使わない通常の朝と分ける。",
      "visual": "今夜話し合う娘と親。"
    },
    "wait": {
      "decision": "person-evidence",
      "people": [
        "q178_daughter",
        "q178_parent"
      ],
      "evidence": "忘れた髪紐を本人へ渡して送り出す。時刻を越える扉は使わない。",
      "reason": "通常の朝に両者がmorning_placeへ実同行する。髪紐はfinish時にdaughterPersonへ渡り、それまでは部屋にある。",
      "visual": "通常の朝に娘を見送る親。髪紐を渡す最終確認。"
    },
    "daughter_door": {
      "decision": "person-evidence",
      "people": [
        "q178_daughter"
      ],
      "evidence": "戻れないことを承知した娘は、扉を越えると決めた。今夜の話し合いを済ませたことにはしない。",
      "reason": "娘はentryへ実同行し、扉を越えると決めた段階。daughterCrossed・nightClosedと翌朝への実移動は次の出発時のまま保つ。親は相談室に残る。旧保存で表示中の本文は保持する。",
      "visual": "扉の前で、戻れないことを承知して越境を決めた娘。"
    },
    "player_door": {
      "decision": "person-evidence",
      "people": [
        "q178_daughter"
      ],
      "evidence": "娘と翌朝へ越えることを決めた。越えれば夜の判断へは戻れない。",
      "reason": "娘がentryへ実同行し、次のcross出発でplayerCrossed・daughterCrossed・nightClosedが立つ。娘が先に越えた表現を、娘と越えると決めた本文へ整えた。旧保存で表示中の本文は保持する。",
      "visual": "娘と翌朝へ越える前の扉。戻れない判断を確認する。"
    },
    "delivered": {
      "decision": "person-evidence",
      "people": [
        "q178_host"
      ],
      "evidence": "机の手紙を持って宿主の席へ着いた。言えなかった話は済んだことにせず、髪紐は忘れ物として残す。",
      "reason": "hostの席へ着いた時点ではletterSheetをpartyが持ち、実受渡しはfinish時。hostPersonは席に固定した受取役で、親を改名・移動しない。旧保存で表示中の本文は保持する。",
      "visual": "手紙を持って到着した探索隊と受取役の宿主。"
    },
    "closed": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "扉を封じた。人は越えず、明日のことは明日確かめる。",
      "reason": "封印の操作だけが記され、娘・親はfamily_placeに残る。宿主という依頼人名だけで扉の場所へ表示しない。",
      "visual": "人が越えなかった扉と封印の確認。"
    }
  },
  "next": "q178の3役・越境と受渡しの本文・旧保存を接続済み。次はq179の墓守と三家の意思確認役を実所在へ接続し、本文と状態値の時点を確認する。続いてq180の出演監査。"
},
  q179:{
  "sourceSha256": "7b8b3b4f8f11a78bbf455a7362fc3e511586777cbbc894fb436e4e216947eda9",
  "identityNotes": [
    "原稿authoring/reference/volume-08.mdのGQ079、初版q179、現場接続後の全17場面・15旅程・3結末を再精読した。墓守と三家の意思確認役を呼称表示で接続した。",
    "墓守keeperはgardenにいる依頼人で元庭師。受付entry以外は既存の全旅程へ実同行し、縄の準備場面houses_cut_readyにも残る。戦闘の仲間へ追加しない。",
    "三家の標を受け取った本人をhouse1Person〜house3Personとして接続した。本人の意思を聞くhouse1〜3と応答直後のhouse1_done〜3_doneだけに表示し、各家に所在を固定する。世帯人数や代表者を創作せず、誰が裕福な買主かは確定しない。",
    "各家の標marker1〜3はitemであり人の墓・寿命や人物そのものへ同定しない。collectでは本人の希望で隊が預かり、rejectでは家に残る。starvedのfinishは隊が持つ標だけ庭へ移す。",
    "三家の訪問は任意順で、応答済みの家は再選択できない。homesは応答した家数で回収本数ではない。縄1本はhouses_cutの準備時だけ消費し、各cut出発でroot1Cut〜root3Cutが立つ。通常の移動や保存再開で増減させない。",
    "cut1〜3は根の切断の説明だけなので、事前訪問の有無にかかわらず住人の同席を断定しない。救援窓口という施設名から職員を追加しない。現行に救援戦はなく、原稿の案を人物表示の作業で新規実装しない。",
    "burned・rushを焼却前、damagedを被害情報を持って救援窓口に着いた段階の本文へ整えた。焼却の旗はburnedのfinish・rushのreport出発時、救援の旗はdamagedのfinish時のまま。物語改訂1→2では三家の本人の固定所在だけを補い、表示中の旧本文・選択肢・進行・品物の保持者を保つ。"
  ],
  "people": {
    "q179_keeper": {
      "label": "墓守",
      "status": "connected",
      "need": "既存keeperの実同行と所在に合わせ、受付以外の16場面へ呼称表示。戦闘の仲間へ追加しない。",
      "entity": "keeper"
    },
    "q179_house1": {
      "label": "第1家で標の受入れを決める本人",
      "status": "connected",
      "need": "意思確認と応答直後の2場面だけに呼称表示。本人の所在は各家に固定し、人数・氏名・容貌・裕福な買主との同一性を追加しない。",
      "entity": "house1Person"
    },
    "q179_house2": {
      "label": "第2家で標の受入れを決める本人",
      "status": "connected",
      "need": "意思確認と応答直後の2場面だけに呼称表示。本人の所在は各家に固定し、人数・氏名・容貌・裕福な買主との同一性を追加しない。",
      "entity": "house2Person"
    },
    "q179_house3": {
      "label": "第3家で標の受入れを決める本人",
      "status": "connected",
      "need": "意思確認と応答直後の2場面だけに呼称表示。本人の所在は各家に固定し、人数・氏名・容貌・裕福な買主との同一性を追加しない。",
      "entity": "house3Person"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "墓標から家の床へ根が伸びるという知らせを受け、墓地の庭を調べる。",
      "reason": "知らせを受ける受付であり、墓守はgardenにいる。依頼人名だけで同席させない。",
      "visual": "墓地の庭を調べる依頼と受付。"
    },
    "houses": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "墓守は標を美しいと広めた責任を認め、一軒ずつ訪ねる。回収か拒絶の宣言を本人に選んでもらう。",
      "reason": "墓守が責任を認め、分かれ道へ実同行する。これから訪ねる各家の本人は同席させない。",
      "visual": "三家への分かれ道と墓守。"
    },
    "onsite": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "買い取られた墓標から床へ根が伸びた。庭は未来を予知せず、墓を受け入れた人から寿命を奪う。焼く前に家への根を断つ必要がある。",
      "reason": "墓守は庭にいる既存keeper。根の仕組みを確認する現場であり、標の名だけで村人を出現させない。",
      "visual": "根が家へ伸びた墓標の庭と墓守。"
    },
    "house1": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper",
        "q179_house1"
      ],
      "evidence": "本人に根の危険を伝え、標の回収か拒絶の宣言を選んでもらう。",
      "reason": "墓守が実同行し、標の回収か拒絶を本人に選んでもらう。家ごとの本人を候補とし、他家・裕福な買主への同定は行わない。",
      "visual": "第1家での本人の選択と墓守。標の保持者は回収の選択に従う。"
    },
    "house1_done": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper",
        "q179_house1"
      ],
      "evidence": "この家の意思を記録した。他の家の返事を代わりに決めない。",
      "reason": "本人の応答を記録した直後で、移動は次のreturn。墓守とこの家の意思確認役を対象とし、他家の返事を代決しない。",
      "visual": "第1家での本人の選択と墓守。標の保持者は回収の選択に従う。"
    },
    "house2": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper",
        "q179_house2"
      ],
      "evidence": "本人に根の危険を伝え、標の回収か拒絶の宣言を選んでもらう。",
      "reason": "墓守が実同行し、標の回収か拒絶を本人に選んでもらう。家ごとの本人を候補とし、他家・裕福な買主への同定は行わない。",
      "visual": "第2家での本人の選択と墓守。標の保持者は回収の選択に従う。"
    },
    "house2_done": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper",
        "q179_house2"
      ],
      "evidence": "この家の意思を記録した。他の家の返事を代わりに決めない。",
      "reason": "本人の応答を記録した直後で、移動は次のreturn。墓守とこの家の意思確認役を対象とし、他家の返事を代決しない。",
      "visual": "第2家での本人の選択と墓守。標の保持者は回収の選択に従う。"
    },
    "house3": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper",
        "q179_house3"
      ],
      "evidence": "本人に根の危険を伝え、標の回収か拒絶の宣言を選んでもらう。",
      "reason": "墓守が実同行し、標の回収か拒絶を本人に選んでもらう。家ごとの本人を候補とし、他家・裕福な買主への同定は行わない。",
      "visual": "第3家での本人の選択と墓守。標の保持者は回収の選択に従う。"
    },
    "house3_done": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper",
        "q179_house3"
      ],
      "evidence": "この家の意思を記録した。他の家の返事を代わりに決めない。",
      "reason": "本人の応答を記録した直後で、移動は次のreturn。墓守とこの家の意思確認役を対象とし、他家の返事を代決しない。",
      "visual": "第3家での本人の選択と墓守。標の保持者は回収の選択に従う。"
    },
    "starved": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "三家の拒絶または回収を照合し、枯れた標の見張り当番を決めた。",
      "reason": "三家の応答後、墓守が庭へ実同行する。見張り当番の決定だけから新たな担当者を表示しない。",
      "visual": "枯れた標と墓守、見張りの確認。"
    },
    "cut1": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "家の床と墓標の根の接続を確認し、切り離す。",
      "reason": "墓守が当該の家へ実同行する。根の接続と切断だけの本文で、家を事前訪問していない経路もあるため住人の同席は断定しない。",
      "visual": "家の床から墓標へ続く根と、同行した墓守。"
    },
    "cut2": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "家の床と墓標の根の接続を確認し、切り離す。",
      "reason": "墓守が当該の家へ実同行する。根の接続と切断だけの本文で、家を事前訪問していない経路もあるため住人の同席は断定しない。",
      "visual": "家の床から墓標へ続く根と、同行した墓守。"
    },
    "cut3": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "家の床と墓標の根の接続を確認し、切り離す。",
      "reason": "墓守が当該の家へ実同行する。根の接続と切断だけの本文で、家を事前訪問していない経路もあるため住人の同席は断定しない。",
      "visual": "家の床から墓標へ続く根と、同行した墓守。"
    },
    "burned": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "三家への根を全て切り離し、墓守と庭へ戻った。家へ火が伝わらない状態を確かめてから、庭を焼く。",
      "reason": "三家の根を全て切って墓守と庭へ戻った段階。焼却はfinishで確定する。本文を焼却前へ整え、住居被害を追加しない。",
      "visual": "家との切断を確認して焼却を待つ庭と墓守。"
    },
    "rush": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "墓守と庭へ戻った。家との根はつながったままで、このまま焼けば住居にも火が届く。焼却後は救援窓口へ被害を報告する。",
      "reason": "墓守と庭に到着した焼却前の段階。report出発でburned・homesDamagedが立ち、救援窓口へ移動する。本文は焼却による住居被害を事前に説明する。",
      "visual": "家と根がつながったままの庭と墓守。"
    },
    "damaged": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "被害の出た家の情報を持ち、墓守と救援窓口へ着いた。危険の除去と住居の修繕を分けて報告する。",
      "reason": "墓守と被害情報を持って救援窓口へ着いた段階。aidRequestedはfinishで確定する。施設名から職員を追加しない。",
      "visual": "住居被害を報告する前の墓守と救援窓口。"
    },
    "houses_cut_ready": {
      "decision": "person-evidence",
      "people": [
        "q179_keeper"
      ],
      "evidence": "必要な道具を使って準備を整えた。ここから目的地まで運ぶ。",
      "reason": "縄を消費した準備段階で、墓守はjunctionに残っている。出発前に各家へ先行表示しない。",
      "visual": "縄の準備を整えた墓守と三家への分かれ道。"
    }
  },
  "next": "q179の4役・焼却と救援の時点・旧保存を接続済み。次は精読済みq180のムイと聞き手の表示、および語り・封印・台本の本文と操作の時点を整える。"
},
  q180:{
  "sourceSha256": "b1470ccd8c9a314dd340536cef09564f5c9ba2261deb86019c5ff697a0afe2ae",
  "identityNotes": [
    "原稿authoring/reference/volume-08.mdのGQ080、初版q180、現場接続後の全9場面・8旅程・4結末を再精読し、ムイと聞き手を呼称表示で接続した。",
    "ムイmuiは語り部。受付entry以外の全8場面で実所在が一致する。宿から台本庫へ同行し、封印経路では聞き手と別室へ移動した後、本人だけ台本庫へ戻る。戦闘の仲間にはしない。",
    "聞き手listenersは人数未確定の集団。宿のonsite・told_original・told_new・sealed_hereと、退避後のsealed_refuge・bannedに表示する。台本庫のending・storedへ同行させない。",
    "宿主は依頼人欄にあるが、現行の本文に発言・動作・同席の根拠がない。所在を創作して表示せず、ムイとも同定しない。怪物は現象の説明対象で、人物役や新しい戦闘を追加しない。",
    "endingは宿へ戻って席を整える予定とし、told_original・told_newは語る準備までの本文に修正した。storyFinishedと台本のmuiへの受渡しはfinish時。sealed_hereは封印と退避の手順確認までとし、phenomenonSealedはescort出発時。stored・bannedもfinish前の保管・禁止の準備として記す。修正は6場面の本文と表示だけで、物語改訂1・旧待機本文と選択肢・状態を維持する。",
    "台本scriptPagesは原稿を選んだ出発時に隊へ、語りのfinish時にムイへ渡す。封印経路では台本庫に残る。storedの保管確定と、怪異の封印、聞き手の退避、物語の完結を別状態として保つ。旧保存・4結末・局所の夜と世界の時計を維持する。"
  ],
  "people": {
    "q180_mui": {
      "label": "語り部ムイ",
      "status": "connected",
      "need": "既存muiの所在と実同行に合わせる。本文にない宿主との関係や容貌を補わない。",
      "entity": "mui"
    },
    "q180_listeners": {
      "label": "怪談の聞き手たち",
      "status": "connected",
      "need": "宿と実退避後の別室だけに表示する人数未確定のgroup。台本庫へ同行させない。",
      "entity": "listeners"
    }
  },
  "scenes": {
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "未完の怪談の怪物について、語り部ムイのいる宿を訪ねる。",
      "reason": "知らせを受ける受付。ムイと聞き手は宿におり、依頼人名だけで宿主を同席させない。",
      "visual": "未完の怪談の依頼を受ける受付。"
    },
    "ending": {
      "decision": "person-evidence",
      "people": [
        "q180_mui"
      ],
      "evidence": "元の後半は、村へ帰るだけの話だった。起きた事実を消さず、新しい帰着先で終えることもできる。宿へ戻り、怖い場面を最後まで聞ける席を整える。",
      "reason": "ムイだけが台本庫へ実同行する。席は宿へ戻って整える予定とし、聞き手を台本庫へ出現させない。",
      "visual": "台本の後半を調べるムイ。"
    },
    "onsite": {
      "decision": "person-evidence",
      "people": [
        "q180_mui",
        "q180_listeners"
      ],
      "evidence": "怪物は怖い場面の先へ動けない。客はそこで席を立ち、ムイも引き留めるため結末を延ばしていた。",
      "reason": "ムイの引延ばしと客が席を立つ行為が本文にある。既存のmui・listenersはともに宿にいる。",
      "visual": "ムイと最後まで聞けなかった聞き手。"
    },
    "told_original": {
      "decision": "person-evidence",
      "people": [
        "q180_mui",
        "q180_listeners"
      ],
      "evidence": "ムイと台本を持って宿へ戻り、聞き手の席を整えた。元の帰郷まで語る準備ができた。討伐したという記録は付けない。",
      "reason": "ムイと台本を持って宿へ帰り、聞き手の席を整えた。語了・台本の返却はfinish時。",
      "visual": "元の帰郷まで語る席のムイと聞き手。"
    },
    "told_new": {
      "decision": "person-evidence",
      "people": [
        "q180_mui",
        "q180_listeners"
      ],
      "evidence": "ムイと台本を持って宿へ戻り、聞き手の席を整えた。起きた事実を消さず、遠い宿へ帰る後半を最後まで語る準備ができた。",
      "reason": "ムイと台本を持って宿へ帰り、聞き手の席を整えた。既出事実を消さず用意済みの後半を語る準備とし、語了はfinish時。",
      "visual": "遠い宿へ帰る後半を語るムイと聞き手。"
    },
    "sealed_here": {
      "decision": "person-evidence",
      "people": [
        "q180_mui",
        "q180_listeners"
      ],
      "evidence": "怪異を封じる手順と、聞き手の退避先を確認した。話は未完のままなので、台本も管理する。",
      "reason": "ムイと聞き手が宿にいる。台本庫経由でもムイは宿へ戻る。封印前の手順確認で、escort出発時に封印の旗が立つ。",
      "visual": "退避を待つムイと聞き手。"
    },
    "sealed_refuge": {
      "decision": "person-evidence",
      "people": [
        "q180_mui",
        "q180_listeners"
      ],
      "evidence": "聞き手の退避を確認した。未完の台本は勝手に開けない保管品にする。",
      "reason": "ムイと聞き手が別室へ実到着している。次のstoreではムイだけ同行し、聞き手を別室に残す。",
      "visual": "別室に退避したムイと聞き手。"
    },
    "stored": {
      "decision": "person-evidence",
      "people": [
        "q180_mui"
      ],
      "evidence": "ムイと台本庫へ戻った。未完の台本を保管するため、封印の制約を記す。話を完結させたことにはしない。",
      "reason": "ムイだけが台本庫へ実同行し、聞き手は別室に残る。台本の保管はfinish時で、物語を完結扱いにしない。",
      "visual": "未完の台本を保管するムイ。"
    },
    "banned": {
      "decision": "person-evidence",
      "people": [
        "q180_mui",
        "q180_listeners"
      ],
      "evidence": "聞き手を静かな別室へ案内した。ここで語りの禁止を告知する。未完の話の扱いは後日に残す。",
      "reason": "ムイと聞き手が別室へ実到着した。禁止の告知はfinish時とし、未完の話の扱いを残す。",
      "visual": "静かな別室のムイと聞き手。"
    }
  },
  "next": "q180のムイ・聞き手の表示と本文6箇所の時点を整理済み。次は精読済みq181の表示と白い矢筒の保持者・本文の整合を実装する。"
},
  q181:{
  "sourceSha256": "8e61ccb01b041bf6f884f4fa211af015d0cdfae5422c07a566e0a3a023e522df",
  "identityNotes": [
    "原稿GQ081・初版・現行の全9場面・8旅程・3結末を再精読した。既存の使者・古参・隊長と、場所別の傭兵2役・対面相手を呼称表示で接続した。",
    "現行ではenvoyとveteranを別のpersonとして持ち、全旅程で両者が同行する。原稿にない氏名・容貌・人物同定は加えず、戦闘の仲間へ追加しない。captainは陣地entryに残る。",
    "持場の傭兵はbriefed、未通達の傭兵はmisfireだけに表示する。人数と両場面の人物の同一性・別人性を確定せず、場所別の表示役として分ける。entryとsignalの遠隔描写だけで同席させない。",
    "meetingでは使者が対面する相手が候補。敵側の役職や氏名、返礼を上げた人物との同一性、同行は追加しない。",
    "entryは古参が矢尻を外し、既存の保持者envoyが矢筒を掲げる本文へ整えた。使者と古参の同一視や所持の変更は行わない。休戦報告agreedのfinishだけenvoy→captain→veteranと渡し、救援・撤回ではenvoyの所持を保つ。",
    "noticeはbriefedへの到着時、agreedはmeetingからの帰還出発時に立つ。会談路・遺体回収の短い休戦・使者救援・撤回と戦争終結を区別する。旧受注経路、3結末、報酬、白い矢筒の受渡しを維持する。",
    "物語改訂1→2で持場・前線の傭兵と対面相手の固定所在だけを補う。従来の値域・全操作・待機中の本文と選択肢・進行・矢筒の保持者を保持する。"
  ],
  "people": {
    "q181_envoy": {
      "label": "使者",
      "status": "connected",
      "entity": "envoy",
      "need": "既存の実所在と全行程へ表示。古参とは同一視しない。"
    },
    "q181_veteran": {
      "label": "古参",
      "status": "connected",
      "entity": "veteran",
      "need": "既存の実所在と全行程へ表示。矢筒の受渡しは休戦報告のfinishだけ。"
    },
    "q181_captain": {
      "label": "新任の弓兵隊長",
      "status": "connected",
      "entity": "captain",
      "need": "陣地の4場面だけに表示。前線へ同行しない。"
    },
    "q181_counterpart": {
      "label": "対面の相手",
      "status": "connected",
      "entity": "counterpart",
      "need": "meetingだけ。氏名・役職・返礼役との同一性を補わない。"
    },
    "q181_post_mercenaries": {
      "label": "持場の傭兵たち",
      "status": "connected",
      "entity": "postMercenaries",
      "need": "briefedだけの集団表示。誤射側との同一性・別人性は未確定。"
    },
    "q181_front_mercenaries": {
      "label": "未通達の傭兵たち",
      "status": "connected",
      "entity": "frontMercenaries",
      "need": "misfireだけの集団表示。通達先との同一性・別人性は未確定。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q181_envoy",
        "q181_veteran",
        "q181_captain"
      ],
      "evidence": "古参は矢尻を外した。使者は白い矢筒を掲げ、隊長は古参を臆病だと笑う。敵側にも同じ筒が上がったが、傭兵はまだ弓を構えている。",
      "reason": "使者と古参と隊長が陣地にいる。矢筒を掲げる本文は既存の保持者である使者へ整え、遠隔の敵や傭兵を同席させない。",
      "visual": "使者・古参・新任の弓兵隊長のいる白い矢筒を準備する陣地。"
    },
    "signal": {
      "decision": "person-evidence",
      "people": [
        "q181_envoy",
        "q181_veteran"
      ],
      "evidence": "返礼が届いた。示すのは戦争全体の終結でなく、この使者が話すための道だ。",
      "reason": "使者と古参が前線へ実到着する。敵の返礼は相手の同席を意味しない。",
      "visual": "使者・古参のいる返礼を受ける前線。"
    },
    "briefed": {
      "decision": "person-evidence",
      "people": [
        "q181_envoy",
        "q181_veteran",
        "q181_post_mercenaries"
      ],
      "evidence": "古参と傭兵の持場へ来て、白い矢筒の慣習と使者の通る道を説明した。",
      "reason": "使者と古参が傭兵の持場へ到着し、通達する。隊長は陣地。",
      "visual": "使者・古参・持場の傭兵たちのいる慣習を伝える傭兵の持場。"
    },
    "meeting": {
      "decision": "person-evidence",
      "people": [
        "q181_envoy",
        "q181_veteran",
        "q181_counterpart"
      ],
      "evidence": "使者が対面した。遺体回収に限る短い休戦の時間を取り決める。",
      "reason": "使者と古参が対面先へ到着する。対面相手の氏名や役職は確定しない。",
      "visual": "使者・古参・対面の相手のいる使者が対面する場所。"
    },
    "agreed": {
      "decision": "person-evidence",
      "people": [
        "q181_envoy",
        "q181_veteran",
        "q181_captain"
      ],
      "evidence": "陣地へ戻り、合意した時間と範囲を隊長へ報告する。",
      "reason": "使者と古参が陣地へ帰着し、隊長へ報告する。矢筒の受渡しはfinish時。",
      "visual": "使者・古参・新任の弓兵隊長のいる白い矢筒を準備する陣地。"
    },
    "misfire": {
      "decision": "person-evidence",
      "people": [
        "q181_envoy",
        "q181_veteran",
        "q181_front_mercenaries"
      ],
      "evidence": "使者と前へ出ると、通達を受けていない傭兵が誤射した。使者を退避させる。",
      "reason": "使者と古参が前線へ出て、通達を受けていない傭兵の誤射に遭う。",
      "visual": "使者・古参・未通達の傭兵たちのいる返礼を受ける前線。"
    },
    "rescued": {
      "decision": "person-evidence",
      "people": [
        "q181_envoy",
        "q181_veteran"
      ],
      "evidence": "使者を前線から運び出した。陣地へ戻り、印だけに頼った手順を伝え直す。",
      "reason": "使者と古参が退避先へ実到着する。施設名から救護職員を追加しない。",
      "visual": "使者・古参のいる誤射された使者の退避先。"
    },
    "rescue_report": {
      "decision": "person-evidence",
      "people": [
        "q181_envoy",
        "q181_veteran",
        "q181_captain"
      ],
      "evidence": "使者が陣地へ戻った。誤射と救援を報告し、伝達の手順を見直す。",
      "reason": "使者と古参が陣地へ戻って報告する。隊長は既存の所在に留まる。",
      "visual": "使者・古参・新任の弓兵隊長のいる白い矢筒を準備する陣地。"
    },
    "withdrawn": {
      "decision": "person-evidence",
      "people": [
        "q181_envoy",
        "q181_veteran",
        "q181_captain"
      ],
      "evidence": "使者と陣地へ戻り、今回の伝達を撤回したと報告する。",
      "reason": "陣地での即撤回でも前線からの帰還でも、使者・古参・隊長が陣地にいる。",
      "visual": "使者・古参・新任の弓兵隊長のいる白い矢筒を準備する陣地。"
    }
  },
  "next": "q181の6役と矢筒の本文・保持者を整合済み。次は精読済みq182のオル・司令・避難隊の所在と表示を実装し、最後の魔石の一回消費と旧保存・3結末を保つ。"
},
  q182:{
  "sourceSha256": "bb113dbb9953a7864f7f4c380f8766c1329dac9bffe8438e8fe9292e19fada2a",
  "identityNotes": [
    "原稿authoring/reference/volume-09.mdのGQ082、初版q182、現場接続後の全8場面・8旅程・3結末を精読した。",
    "オルをentry・gun・litへ呼称表示した。搬入のentry_deployだけ出発点→transit→gunへ実同行し、その後は砲の設置点に残る。物語改訂1→2では既存の搬入イベントと移動中の記録から所在を補い、待機本文と操作を保持する。",
    "司令はcommandに所在を固定し、用途の合意が明記されたcommand_agreedだけに表示する。軍の名称・軍位・容貌やq181の隊長との同一性を追加しない。",
    "evacueesは既存の人数未確定のgroup。evac_agreed・evac_readyの待機場所と、実退避後のsafeだけに表示する。砲の設置点へ同行させない。",
    "砲cannonはdeploy出発で隊へ、到着でgunへ渡す。最後の魔石はcharge=1で、照明・攻撃で一回だけspentへ移す。照明は司令と避難隊の準備条件を要し、保留では未消費の魔石を隊が持ち帰ってstoredのfinishでentryへ置く。",
    "原稿の反射鏡・軍の処遇・歓声を新しい人物や準備条件へ勝手に増やさず、現行のcommand・evac・lit・attacked、3結末・報酬・旧受注経路を保持する。storedは保管先に着いた段階で、保管係やオルを施設名だけから追加しない。"
  ],
  "people": {
    "q182_ol": {
      "label": "魔導砲手オル",
      "status": "connected",
      "need": "搬入待ち・砲の設置点・点灯直後の3場面。搬入時のみ実同行し、相談・避難・保管先には表示しない。",
      "entity": "ol"
    },
    "q182_commander": {
      "label": "司令",
      "status": "connected",
      "need": "固定所在commandのcommand_agreedだけに呼称表示する。",
      "entity": "commander"
    },
    "q182_evacuees": {
      "label": "避難隊",
      "status": "connected",
      "need": "既存evacueesの待機場所と実到着した出口だけに集団の呼称表示を接続する。",
      "entity": "evacuees"
    }
  },
  "scenes": {
    "gun": {
      "decision": "person-evidence",
      "people": [
        "q182_ol"
      ],
      "evidence": "照準は敵城でなく反射鏡のあった岩壁へ向く。オルは砲を照明に変え、夜の避難路を示したいという。準備不足なら魔石を使わず保留できる。",
      "reason": "オルが照明への変更を語る。砲の設置先にいる本人として扱い、司令や避難隊を追加しない。",
      "visual": "魔導砲手オルのいる岩壁を向いた砲の設置点。"
    },
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q182_ol"
      ],
      "evidence": "オルが砲の搬入を待っている。最後の魔石を載せた砲を、岩壁の見える設置点へ運ぶ。",
      "reason": "本文でオルが砲の搬入を待っている。次のdeployだけ同行して設置点へ移る。",
      "visual": "魔導砲手オルのいる砲を搬入する出発点。"
    },
    "command_agreed": {
      "decision": "person-evidence",
      "people": [
        "q182_commander"
      ],
      "evidence": "司令の持場で用途と軍の危険を説明し、合意を得た。",
      "reason": "司令の固定所在で用途と危険について合意する。オルは砲の設置点に残る。",
      "visual": "司令のいる用途を相談する司令の持場。"
    },
    "evac_agreed": {
      "decision": "person-evidence",
      "people": [
        "q182_evacuees"
      ],
      "evidence": "避難隊のいる場所へ来て、点灯の合図と進む道を決めた。",
      "reason": "既存evacueesが待つ場所で合図と進路を決める。オルを同行扱いにしない。",
      "visual": "避難隊のいる合図を待つ避難隊。"
    },
    "lit": {
      "decision": "person-evidence",
      "people": [
        "q182_ol"
      ],
      "evidence": "魔石一つ分の力を照明へ使い、岩壁と避難路を照らした。避難隊と合流する。",
      "reason": "砲の設置点で魔石を照明に消費した。避難隊は待機場所に残る。",
      "visual": "魔導砲手オルのいる岩壁を向いた砲の設置点。"
    },
    "evac_ready": {
      "decision": "person-evidence",
      "people": [
        "q182_evacuees"
      ],
      "evidence": "合図を確認した避難隊と合流した。照らされた道を出口まで案内する。",
      "reason": "既存evacueesと待機場所で実合流する。次のescortだけ同行する。",
      "visual": "避難隊のいる合図を待つ避難隊。"
    },
    "safe": {
      "decision": "person-evidence",
      "people": [
        "q182_evacuees"
      ],
      "evidence": "避難隊が出口へ着いた。砲声を使わずに移動できたことを確かめる。",
      "reason": "既存evacueesが出口へ実到着した。司令・砲手の同席は追加しない。",
      "visual": "避難隊のいる照らされた避難路の出口。"
    },
    "stored": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "未使用の魔石を出発点へ持ち帰り、次の判断まで保管する。",
      "reason": "未使用の魔石を出発点へ持ち帰った場面。保管係や砲手の同席根拠はない。",
      "visual": "未使用の魔石を持ち帰った出発点。"
    }
  },
  "next": "q182の3役の所在・表示、魔石の一回消費・保留時の未消費と受渡し、旧保存の互換を接続済み。次はq183の原稿・全場面を精読し、洗濯場の兵士・係長・遺族・受付の出演根拠を確認する。"
},
  q183:{
  "sourceSha256": "52f0fa3dcad8f1a6d11a70aa8f093a091e9170252e5892540793339b5279fd90",
  "identityNotes": [
    "原稿authoring/reference/volume-09.mdのGQ083、初版q183、現場接続後の全8場面・8旅程・6経路・3結末を精読した。",
    "洗濯場の兵士たちはentryだけ、軍服を受け取る遺族たちは家々の4場面だけに呼称表示する。双方を人数未確定のgroupとし、係長・代表者・戦死者本人を加えない。",
    "係長は依頼人欄と原稿の調査依頼に現れるが、現場での同席や会話の記述がない。給付窓口と記録受付は施設であり、職員を施設名だけから追加しない。",
    "死を察した家と本当に帰りを待つ家を区別し、遺族全員が真相を知る・偽装に同意するとは補わない。家数・人数・氏名・軍名は確定しない。",
    "軍服は家々への出発または直接訂正へ向かう出発でentryからpartyへ移る。支援・届け出の到着時または家々での秘匿時にfamiliesへ渡す。洗濯場から直接秘匿する場合はentryに残る。",
    "現物支援は糧食2個を消費してrationsGiven=2とaidSecuredを立てる。給付経路は確認書を窓口出発時にpartyへ、家々への到着時にfamiliesへ渡してaidSecuredを立て、糧食を消費しない。",
    "支援経路のcorrectedは記録受付のfinish、即時訂正経路は死の知らせを届ける出発時に立つ。秘匿では訂正しない。旧受注経路・3結末・153G/99XPと物語改訂1→2の待機本文を保持する。"
  ],
  "people": {
    "q183_soldiers": {
      "label": "洗濯場の兵士たち",
      "status": "connected",
      "entity": "soldiers",
      "need": "洗濯場のentryだけ。人数未確定のgroupを固定所在に接続する。"
    },
    "q183_bereaved": {
      "label": "軍服を受け取る遺族たち",
      "status": "connected",
      "entity": "bereaved",
      "need": "家々での相談・現物支援・確認書・死の知らせの4場面。固定所在だけを補い、窓口へ同行させない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q183_soldiers"
      ],
      "evidence": "泥は違う戦場のものだが、襟の名札の糸は同じだった。兵たちは死んだ友の名を縫い、支援が止まらないよう帰還を偽っていた。",
      "reason": "原稿は洗濯場の兵士から説明を聞く経路。本文でも友の名を縫って帰還を偽る兵たちを扱う。係長の同席は追加しない。",
      "visual": "名札の同じ軍服が届く洗濯場と兵士たち。"
    },
    "support": {
      "decision": "person-evidence",
      "people": [
        "q183_bereaved"
      ],
      "evidence": "既に死を察した家も、本当に帰りを待つ家もある。支援を確保してから訂正するなら、口約束でなく現物か受給確認が必要だ。",
      "reason": "家々で遺族の異なる受止め方と支援を確認する。全員の同意や認識を揃えない。",
      "visual": "軍服を受け取る家々と遺族たち。"
    },
    "supported_ready": {
      "decision": "person-evidence",
      "people": [
        "q183_bereaved"
      ],
      "evidence": "糧食二つと洗濯物を家へ渡した。当面の支援を確かめてから記録の受付へ行く。",
      "reason": "家々へ糧食2個と軍服を渡した後。支援は確保済みだが記録は未訂正。",
      "visual": "現物支援を受け取った家々。"
    },
    "official": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "窓口で遺族給付の受給を確認した。確認書を家へ届け、口約束だけで終えない。",
      "reason": "給付の受給確認は窓口の手続きとして描写され、担当者の人物描写や同席指定はない。",
      "visual": "遺族給付の受給確認窓口。"
    },
    "confirmed": {
      "decision": "person-evidence",
      "people": [
        "q183_bereaved"
      ],
      "evidence": "家で受給確認書を渡した。次は帰還記録を訂正する。",
      "reason": "家々への実到着で確認書と軍服を渡した。記録訂正は次の受付で行う。",
      "visual": "確認書と軍服を受け取った家々。"
    },
    "supported": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "支援の確保を示し、帰還記録を訂正する。",
      "reason": "記録受付で支援を示して訂正する手続き。施設名から職員や遺族の同行を追加しない。",
      "visual": "帰還記録を訂正する受付。"
    },
    "report_now": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "支援の切替を待たず、帰還記録を訂正する。死の知らせと洗濯物を家へ届ける。",
      "reason": "支援を待たない訂正を決めた受付。死の知らせの届け先へは次の出発で移動する。",
      "visual": "帰還記録を訂正する受付。"
    },
    "reported": {
      "decision": "person-evidence",
      "people": [
        "q183_bereaved"
      ],
      "evidence": "家へ死の知らせを届けた。給付の切替や処分が済んだとは伝えない。",
      "reason": "家々へ実到着し軍服と死の知らせを届けた。給付切替や処分完了とはしない。",
      "visual": "死の知らせと軍服を受け取った家々。"
    }
  },
  "next": "q183の2群を固定所在へ接続済み。次は精読済みq184のジャル・普通食の料理人・監督・捕虜を既存所在と同行へ接続し、鍋の受渡しと共同検査・旧保存を保つ。"
},
  q184:{
  "sourceSha256": "2482f3da7673515d8d296c7fafc6f5c6caf514349c80bd539797dc82541e067b",
  "identityNotes": [
    "原稿authoring/reference/volume-09.mdのGQ084、初版q184、現場接続後の全9場面・8旅程・4経路・3結末を精読した。",
    "ジャル・普通食の料理人・監督は既存のperson。氏名があるのはジャルだけ。依頼人の料理係と普通食の料理人との同一性を確定せず、依頼人だけの別役も加えない。",
    "ジャルはentry・joint・checked・invite・joint_cooking・spare・swap、普通食の料理人はtaken・invite・joint_cooking・parallel、監督はjoint・checked・invite・joint_cookingへ接続した。既存の同行で到着した場面に限定する。",
    "捕虜は既存prisonersの人数未確定group。香草の匂いで近づき、焦げた食事への不満を述べるentryだけを表示へ接続した。joint_cookingやswapは同じ厨房でも本文で同席を特定していないため追加しない。",
    "材料検査への同意と味の裁量はjointの本文、検査完了inspectedはagree、共同炊事cookingはjoint_cookingのfinishで確定する。新たな必要材料や本人の同意条件を創作しない。",
    "大鍋は没収出発または別鍋を貸す出発でjarlからpartyへ、普通食の厨房のfinishでcookへ渡す。別鍋は倉庫出発時にpartyへ、swapからの出発時にjarlへ渡す。材料は共同経路の出発でparty、厨房へ帰着時にentryへ戻す。",
    "parallelではジャルは別厨房に残り、監督は別鍋経路へ同行しない。捕虜の拒否を全員共通の政治信条にせず、普通食と別鍋の併存・3結末・旧受注経路を維持する。",
    "人物表示だけを追加し、既存4役の所在・全8旅程・本文・選択・保持者の値域・物語改訂1をそのまま保持する。現在および表示追加前の全保存状態を変更せず読み込める。"
  ],
  "people": {
    "q184_jarl": {
      "label": "料理人ジャル",
      "status": "connected",
      "need": "既存jarlの実同行に沿う7場面。没収後と普通食厨房への鍋返却には表示しない。",
      "entity": "jarl"
    },
    "q184_cook": {
      "label": "普通食の料理人",
      "status": "connected",
      "need": "既存cookのいる普通食厨房と実同行後の共同厨房の4場面。",
      "entity": "cook"
    },
    "q184_supervisor": {
      "label": "監督",
      "status": "connected",
      "need": "既存supervisorの検査・料理人招待・共同厨房の4場面。別鍋経路には同行しない。",
      "entity": "supervisor"
    },
    "q184_prisoners": {
      "label": "捕虜たち",
      "status": "connected",
      "need": "香草の匂いで近づくentryだけ。人数・代表者を固定しない。",
      "entity": "prisoners"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q184_jarl",
        "q184_prisoners"
      ],
      "evidence": "敵兵の料理人ジャルが隠し厨房で鍋を使っていた。慣れた香草の匂いがすると捕虜が近づく。「反抗じゃない、焦げてるのが嫌だ」と言う者もいた。",
      "reason": "ジャルと近づく捕虜が本文にいる。焦げた食事への不満を集団全員の信念にしない。",
      "visual": "隠し厨房のジャルと捕虜たち。"
    },
    "joint": {
      "decision": "person-evidence",
      "people": [
        "q184_jarl",
        "q184_supervisor"
      ],
      "evidence": "ジャルは食材検査に同意し、監督は味を変える裁量を認めた。全員へ同じ信念を要求せず、普通食も選べるよう残す。",
      "reason": "ジャルが検査場へ実同行し、その場の監督と検査・裁量の合意を確認する。",
      "visual": "食材検査の場所で合意するジャルと監督。"
    },
    "taken": {
      "decision": "person-evidence",
      "people": [
        "q184_cook"
      ],
      "evidence": "没収した大鍋を普通食の厨房へ戻す。食事を選ぶ人の不満までは解決していない。",
      "reason": "既存cookが普通食厨房にいる。大鍋はまだpartyが持ち、finishで本人へ返す。",
      "visual": "普通食の厨房と大鍋を受け取る料理人。"
    },
    "checked": {
      "decision": "person-evidence",
      "people": [
        "q184_jarl",
        "q184_supervisor"
      ],
      "evidence": "合意した食材の検査を済ませた。ジャルと監督で普通食の料理人を呼びに行く。",
      "reason": "検査を完了した二人が料理人を呼びに行く前の場面。",
      "visual": "検査を終えたジャルと監督。"
    },
    "invite": {
      "decision": "person-evidence",
      "people": [
        "q184_jarl",
        "q184_supervisor",
        "q184_cook"
      ],
      "evidence": "普通食も選べることを確かめ、料理人を共同の厨房へ案内する。",
      "reason": "ジャルと監督が普通食厨房へ実到着し、その場の料理人を案内する。",
      "visual": "普通食厨房に揃う二人の料理人と監督。"
    },
    "joint_cooking": {
      "decision": "person-evidence",
      "people": [
        "q184_jarl",
        "q184_supervisor",
        "q184_cook"
      ],
      "evidence": "食材の検査を終えた厨房に二人の料理人と監督が揃った。共同炊事の手順を確定する。",
      "reason": "三者が共同厨房へ実同行して揃った。捕虜は本文で同席が示されない。",
      "visual": "共同炊事の手順を確認する三者。"
    },
    "spare": {
      "decision": "person-evidence",
      "people": [
        "q184_jarl"
      ],
      "evidence": "倉庫へ別鍋を借りに来た。ジャルと厨房へ運び、元の大鍋を返す。",
      "reason": "ジャルだけが倉庫へ実同行した。倉庫係を施設名から追加しない。",
      "visual": "別鍋を借りに来たジャル。"
    },
    "swap": {
      "decision": "person-evidence",
      "people": [
        "q184_jarl"
      ],
      "evidence": "別鍋を厨房へ運んだ。ジャルへ貸し、元の大鍋を普通食の厨房へ返す。",
      "reason": "別鍋を運んだ隊とジャルが厨房へ戻った。貸出しと元の鍋の引取りは次の出発時。",
      "visual": "別鍋の受渡しを待つジャル。"
    },
    "parallel": {
      "decision": "person-evidence",
      "people": [
        "q184_cook"
      ],
      "evidence": "元の大鍋を普通食の料理人へ戻す。別の厨房ではジャルが借りた鍋を使う。",
      "reason": "普通食厨房の料理人へ大鍋を返す。ジャルは別厨房に残り、ここへ同行していない。",
      "visual": "元の大鍋を受け取る普通食の料理人。"
    }
  },
  "next": "q184の全9場面・8旅程・4経路・3結末、鍋・別鍋・食材の受渡し、旧保存と旧受注経路を検証した。次は全13場面を監査したq185の人物表示、戦闘後再開、40Gの支払と封鎖の確定時点を実装・検証する。"
},
  q185:{
  "sourceSha256": "a4fbf8c2de0bd7737e80a910cfd08e017858452318bd74339d1cf2827802bdb0",
  "identityNotes": [
    "原稿authoring/reference/volume-09.mdのGQ085、初版q185、現場接続後の全13場面・11旅程・3結末、40G支払と支払前帰還、guard_9の勝利・逃走・敗北を精読した。",
    "既存nevとtroopsを全13場面へ接続済み。橋守ネヴと人数未確定の自軍を実同行に接続し、指揮官を役職だけから別人として同席させない。",
    "両国の家族familiesと装備を置いた兵unarmedはguard・won・crossed・fetch・board・landedの6場面。entryでは伝聞であり、封鎖足場や救援受付へ連れ戻さない。",
    "cartsとboatはgroupとして移動する荷車と舟であり、人物の集団名へ変換しない。御者・船頭・貸主・受付係を推測で追加しない。weaponsはnearに置いたままのitem。",
    "原稿の三組という設計と現行の一行としての実移動を混同しない。氏名・人数・国名・個々の家族構成・政治的信条は追加しない。",
    "40Gはrentのpayだけで支払い、boatPaidを立てる。支払前のbackは無料。舟はboard_crossだけ一行と対岸へ動く。",
    "橋のclosedはfamilies_done／boat_doneのfinish、早期封鎖ではearly_reportの出発時に立つ。early本文は封鎖方針を決めた準備段階へ整え、旗の時点と旧保存の待機本文を保つ。",
    "guard_9の逃走・敗北後は勝利経路を使わず、現場へ再合流して早期封鎖と救援引継ぎへ進む。旧保存の待機本文・戦闘状態・報酬・全11旅程を維持する。"
  ],
  "people": {
    "q185_nev": {
      "label": "橋守ネヴ",
      "status": "connected",
      "need": "既存nevの実同行先となる全13場面。",
      "entity": "nev"
    },
    "q185_troops": {
      "label": "撤退する自軍",
      "status": "connected",
      "need": "既存troopsの実同行先となる全13場面。人数・指揮官を補わない。",
      "entity": "troops"
    },
    "q185_families": {
      "label": "両国の家族",
      "status": "connected",
      "need": "橋頭・橋を渡った先・別の乗場・舟の到着先の6場面。実移動後だけ表示する。",
      "entity": "families"
    },
    "q185_unarmed": {
      "label": "装備を置いた敵兵",
      "status": "connected",
      "need": "既存unarmedの実所在となる6場面。入口の伝聞では表示しない。",
      "entity": "unarmed"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops"
      ],
      "evidence": "ネヴが待つのは両国の出稼ぎ家族だ。車輪の修理印で荷車を見分ける。最後の車には、装備を置いた敵兵も混じるという。",
      "reason": "ネヴは操作足場にいる。自軍も既存troopsの出発点。反対岸を待つ家族と敵兵を伝聞だけでこの場所へ同席させない。",
      "visual": "その場所へ実同行したネヴと自軍。"
    },
    "guard": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops",
        "q185_families",
        "q185_unarmed"
      ],
      "evidence": "荷車の待つ橋頭へ来た。追手に対処して通過の時間を稼ぐ。",
      "reason": "ネヴと自軍が橋頭へ実同行し、待機中の家族と装備を置いた兵に合流する。追手は戦闘の相手として扱い、独立した会話役にしない。",
      "visual": "橋頭で通過を待つ一行。"
    },
    "won": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops",
        "q185_families",
        "q185_unarmed"
      ],
      "evidence": "追手を退けた。家族と荷車、装備を置いた兵を対岸へ案内する。",
      "reason": "追手への勝利後、同じ橋頭から家族と装備を置いた兵を案内する直前。通過済みにはしない。",
      "visual": "橋頭で通過を待つ一行。"
    },
    "crossed": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops",
        "q185_families",
        "q185_unarmed"
      ],
      "evidence": "待っていた一行が橋を渡った。ネヴと自軍で操作足場へ戻る。",
      "reason": "一行が橋を実際に渡り、対岸へ揃った。荷車自体を人物として数えない。",
      "visual": "渡り終えた一行とネヴ・自軍。"
    },
    "families_done": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops"
      ],
      "evidence": "最後の車輪の印を確認し、橋を閉じる。",
      "reason": "ネヴと自軍だけ操作足場へ戻った。家族と装備を置いた兵は渡った先に残る。",
      "visual": "その場所へ実同行したネヴと自軍。"
    },
    "rent": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops"
      ],
      "evidence": "舟の確保には40Gが必要だ。払う前なら操作足場へ戻れる。",
      "reason": "ネヴと自軍が乗場へ実同行した。舟を借りる本文だけから船頭や貸主を追加しない。",
      "visual": "その場所へ実同行したネヴと自軍。"
    },
    "rented": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops"
      ],
      "evidence": "舟を確保した。荷車の待つ橋頭へ戻り、別の渡しへ案内する。",
      "reason": "舟を確保した直後も同じ二役。家族と装備を置いた兵は橋頭に残っている。",
      "visual": "その場所へ実同行したネヴと自軍。"
    },
    "fetch": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops",
        "q185_families",
        "q185_unarmed"
      ],
      "evidence": "待っていた家族と荷車へ別の渡しを知らせた。",
      "reason": "ネヴと自軍が橋頭へ戻り、待機中の家族と装備を置いた兵へ別の渡しを知らせる。",
      "visual": "橋頭で通過を待つ一行。"
    },
    "board": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops",
        "q185_families",
        "q185_unarmed"
      ],
      "evidence": "一行が乗場へ着いた。確保した舟で対岸へ渡す。",
      "reason": "一行が乗場へ実同行して到着した。舟のgroup定義から操船者を創作しない。",
      "visual": "その場所へ実同行したネヴと自軍。"
    },
    "landed": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops",
        "q185_families",
        "q185_unarmed"
      ],
      "evidence": "別の渡しの対岸へ一行が着いた。ネヴと自軍は橋の封鎖へ戻る。",
      "reason": "一行と舟が対岸へ実到着した。ネヴと自軍の帰還前なので四役が揃う。",
      "visual": "渡り終えた一行とネヴ・自軍。"
    },
    "boat_done": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops"
      ],
      "evidence": "別の渡河を確かめてから橋を閉じる。",
      "reason": "ネヴと自軍だけ封鎖足場へ帰還。渡した家族と装備を置いた兵を連れ戻さない。",
      "visual": "その場所へ実同行したネヴと自軍。"
    },
    "early": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops"
      ],
      "evidence": "橋を閉じて自軍を先に退く方針を決めた。通れなかった組の位置を救援の受付へ届ける。",
      "reason": "ネヴと自軍が操作足場にいる。橋頭で待つ人々を表示しない。封鎖の旗は次の出発時に立つ。",
      "visual": "その場所へ実同行したネヴと自軍。"
    },
    "early_done": {
      "decision": "person-evidence",
      "people": [
        "q185_nev",
        "q185_troops"
      ],
      "evidence": "残る組の位置を後続へ引き継ぐ。全員が渡ったとは報告しない。",
      "reason": "ネヴと自軍が救援の受付へ実同行した。受付という施設名から救援担当者を追加しない。",
      "visual": "その場所へ実同行したネヴと自軍。"
    }
  },
  "next": "q185の表示・全11旅程・40G支払・無料帰還・3結末・戦闘後再開・旧保存を検証した。次は全13場面を監査したq186の通信士と負傷者・捕虜の表示を接続する。"
},
  q186:{
  "sourceSha256": "ef40dee85396d6d5b9cb44d36ac4e34da5aa52fa61b80813bcf25da7d662229c",
  "identityNotes": [
    "原稿authoring/reference/volume-09.mdのGQ086、初版q186、現行全13場面・14旅程・3結末を精読した。",
    "通信士と負傷者2群・捕虜の既存4役を実所在に沿う7場面へ接続した。ハス、負傷した司令、使者、受付係を推測で追加しない。人物名・人数・国名を補わない。",
    "代理状はauthority_limitedの出発時にauthority→party、到着時にparty→communicator。通信士本人はparleyから移動しない。",
    "localAgreedはparley_localまたはlimited_offer_agreeの出発時、limitedは代理権待機への到着時に確定する。文書と合意と正式停戦を混同しない。",
    "物資は直接合意のgather_escort出発時だけentry→party、到着時にexchangeへ渡す。限定代理状の経路ではentryに残す。",
    "負傷者oursは陣地から交換場所へ、theirsは交換場所から陣地へ実同行する。捕虜は制圧後のsecuredから陣地へ同行する。双方の人数や出身を固定しない。",
    "guard_9勝利後はassault_battle_readyから砦へ歩く。敗北は救助先から現場へ戻り再試行可能、逃走は再戦とbackを閉じwithdrawを残す。旧保存の戦闘・待機本文・3結末を保持する。"
  ],
  "people": {
    "q186_communicator": {
      "label": "若い通信士",
      "status": "connected",
      "entity": "communicator",
      "need": "parleyとlimited_offerだけ。既存communicatorは砦の前に固定し、代理状を受け取る。"
    },
    "q186_ours": {
      "label": "引き渡す負傷者たち",
      "status": "connected",
      "entity": "ours",
      "need": "gatherとexchangeだけ。既存oursの陣地から交換場所への実同行を使う。"
    },
    "q186_theirs": {
      "label": "受け取る負傷者たち",
      "status": "connected",
      "entity": "theirs",
      "need": "exchangeとlocal_doneだけ。既存theirsの交換場所から陣地への実同行を使う。"
    },
    "q186_captives": {
      "label": "砦の捕虜たち",
      "status": "connected",
      "entity": "captives",
      "need": "securedとbattle_doneだけ。制圧後の砦から陣地へ実同行する。"
    }
  },
  "scenes": {
    "parley": {
      "decision": "person-evidence",
      "people": [
        "q186_communicator"
      ],
      "evidence": "時刻だけ違う返書に、同じ誤字がある。対面すると若い通信士は、負傷した司令に代わる権限がないと話した。",
      "reason": "対面した通信士が権限の不足を説明する。負傷した司令本人は伝聞。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "authority": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "待機で双方の食料を使った。臨時の代理状が届いたが、決められるのは今日の負傷者交換までだ。全体の停戦を勝手に成立させられない。",
      "reason": "代理状を待つ場面。使者や連絡所の担当者は特定されていない。",
      "visual": "新しい人物表示は追加しない。"
    },
    "entry": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "時刻だけを変えた返書を携え、砦の通信士へ対面を求める。",
      "reason": "返書を携えて対面へ出る。依頼人ハスを本文にない同行者にしない。",
      "visual": "新しい人物表示は追加しない。"
    },
    "limited_offer": {
      "decision": "person-evidence",
      "people": [
        "q186_communicator"
      ],
      "evidence": "代理状を通信士と確かめた。今日の負傷者交換に限った合意を作る。",
      "reason": "固定所在の通信士へ代理状を届け、今日の権限を確かめる。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "gather": {
      "decision": "person-evidence",
      "people": [
        "q186_ours"
      ],
      "evidence": "陣地へ戻り、交換する負傷者を集めた。代理状が負傷者交換だけに限る場合、物資搬入は行わない。",
      "reason": "陣地で交換へ連れ出す負傷者を集めた。通信士は同行しない。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "exchange": {
      "decision": "person-evidence",
      "people": [
        "q186_ours",
        "q186_theirs"
      ],
      "evidence": "相手側の負傷者と交換場所で会った。こちらの負傷者を引き渡し、受け取った人を陣地へ連れ帰る。",
      "reason": "引き渡す集団が実到着し、受け取る集団と対面する。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "local_done": {
      "decision": "person-evidence",
      "people": [
        "q186_theirs"
      ],
      "evidence": "交換した負傷者が陣地へ着いた。今日の小さな合意として記録する。",
      "reason": "受け取った集団だけが実同行して陣地に着く。引き渡した集団は交換場所に残る。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "assault": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "守備隊の持場へ来た。交渉とは分けて戦闘へ進む。",
      "reason": "守備隊は既存guard_9の戦闘に表示する。戦闘後再開にも残る固定castを追加しない。",
      "visual": "新しい人物表示は追加しない。"
    },
    "secured": {
      "decision": "person-evidence",
      "people": [
        "q186_captives"
      ],
      "evidence": "砦へ到達し、捕虜を確認した。戦闘による制圧として報告し、安全な陣地へ案内する。",
      "reason": "制圧後に捕虜を確認し、護送を始める。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "battle_done": {
      "decision": "person-evidence",
      "people": [
        "q186_captives"
      ],
      "evidence": "捕虜が陣地へ着いた。戦闘と保護を別に報告する。",
      "reason": "捕虜が陣地へ実到着する。元からいる負傷者を場所の一致だけで同席させない。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "withdrawn": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "砦の前へ戻り、捕虜の安全を求める伝言を残した。正式停戦は成立していない。",
      "reason": "安全の伝言を残す場面。通信士との対面や捕虜本人の同席は明記されない。",
      "visual": "新しい人物表示は追加しない。"
    },
    "withdraw_report": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "正式停戦を留保したことと、安全を求める伝言を分けて記録する。",
      "reason": "報告先の受付係を施設名だけから追加しない。",
      "visual": "新しい人物表示は追加しない。"
    },
    "assault_battle_ready": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "戦いに勝利し、先へ進む道が開いた。次の場所まで歩いて確かめる。",
      "reason": "勝利後の移動準備。敗れた守備隊や未到着の捕虜を表示しない。",
      "visual": "新しい人物表示は追加しない。"
    }
  },
  "next": "既存4役の所在と実移動をScene／Classicへ接続済み。代理状・物資の保持者、限定合意、勝利後移動・敗北再試行・逃走後撤退、3結末と旧保存を維持する。"
},
  q187:{
  "sourceSha256": "ce3f191c89494c091fd5e6cb7a71463f21dc5dadbc13e410aed82467b0b427b5",
  "identityNotes": [
    "原稿authoring/reference/volume-09.mdのGQ087、初版q187、現行全9場面・10旅程・3結末を精読した。",
    "カドは既存kadoの全旅程へ同行する。住民はentry_evacだけで退避先へ同行し、村長はcontractへ固定する。将校はarmyの任用確認だけに表示し、contractの要求やleaveの安堵を現場出演へ変えない。",
    "住民の人数・氏名・代表者、匿名の国や軍の名称、専用画を追加しない。初版は保持する。",
    "2026-11-11のユーザー許可に基づき、q187物語改訂1の保存移行は追加しない。改訂2の新規進行・待機・移動・戦闘・完了の保存再開を保証する。",
    "敗北は救助先から外縁へ戻って再戦、または入口へ帰って避難。逃走後は再戦と入口帰還を閉じ、勝利を前提にしない契約相談を残す。"
  ],
  "relatedClients": {},
  "people": {
    "q187_kado": {
      "label": "兵カド",
      "status": "connected",
      "entity": "kado",
      "need": "既存の実同行・固定所在と場面の同席根拠に沿う呼称表示をScene／Classicへ接続済み。"
    },
    "q187_residents": {
      "label": "退避する住民たち",
      "status": "connected",
      "entity": "residents",
      "need": "既存の実同行・固定所在と場面の同席根拠に沿う呼称表示をScene／Classicへ接続済み。"
    },
    "q187_mayor": {
      "label": "村長",
      "status": "connected",
      "entity": "mayor",
      "need": "既存の実同行・固定所在と場面の同席根拠に沿う呼称表示をScene／Classicへ接続済み。"
    },
    "q187_officerPerson": {
      "label": "駐留将校",
      "status": "connected",
      "entity": "officerPerson",
      "need": "既存の実同行・固定所在と場面の同席根拠に沿う呼称表示をScene／Classicへ接続済み。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q187_kado"
      ],
      "evidence": "外套の裏に三つの隊章がある。どれも同じ救護所の糸で縫われていた。カドは村を守ったことも、昔は徴発したことも認めた。",
      "reason": "カド本人の告白と外套を確かめる。住民は所在が同じだけでは同席させない。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "contract": {
      "decision": "person-evidence",
      "people": [
        "q187_kado",
        "q187_mayor"
      ],
      "evidence": "村長は働きを頼り、将校は忠誠を求める。国軍なら補給と命令を、村契約なら守る範囲と責任を決める。",
      "reason": "カドと井戸前に到着して村長へ相談する。将校の要求は伝聞であり本人は任用窓口に残る。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "defend": {
      "decision": "person-evidence",
      "people": [
        "q187_kado"
      ],
      "evidence": "カドと村の外縁へ来た。逃走した場合も、勝利を前提にせず契約を相談できる。",
      "reason": "同行したカドと村の外縁に到着する。野盗は戦闘の敵とし、固定出演に追加しない。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "evacuated": {
      "decision": "person-evidence",
      "people": [
        "q187_kado",
        "q187_residents"
      ],
      "evidence": "カドと住民を退避先まで案内した。村長のもとへ戻って今後の責任を相談する。",
      "reason": "カドと住民が実同行して退避先へ到着する。村長は井戸前に残る。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "army": {
      "decision": "person-evidence",
      "people": [
        "q187_kado",
        "q187_officerPerson"
      ],
      "evidence": "カドと任用窓口へ来た。補給と命令を受け入れる条件を本人と将校が確認する。",
      "reason": "カド本人と将校が任用条件を確認する。村長と住民は同行しない。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "bridge": {
      "decision": "person-evidence",
      "people": [
        "q187_kado"
      ],
      "evidence": "カドと守る橋を確かめた。井戸へ戻り、村長と範囲と費用を署名する。",
      "reason": "守る範囲をカドと現地確認する。村長は署名先の井戸前に残る。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "village_done": {
      "decision": "person-evidence",
      "people": [
        "q187_kado",
        "q187_mayor"
      ],
      "evidence": "橋と井戸を守る範囲、責任、村の費用を取り決める。",
      "reason": "カドと井戸へ戻り、現地に残る村長と署名する。住民を退避先から連れ戻さない。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "left": {
      "decision": "person-evidence",
      "people": [
        "q187_kado"
      ],
      "evidence": "カドを村から出る道まで案内した。村は別の人手を探す。",
      "reason": "カドと村から出る道へ到着する。将校の安堵は結末文であり現地への同行ではない。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    },
    "defend_battle_ready": {
      "decision": "person-evidence",
      "people": [
        "q187_kado"
      ],
      "evidence": "戦いに勝利し、先へ進む道が開いた。次の場所まで歩いて確かめる。",
      "reason": "共同行動の勝利後もカドは外縁にいる。次のcontinueでカドと井戸へ出発するまで村長を表示しない。",
      "visual": "実所在と本文の同席根拠に沿う呼称表示。"
    }
  },
  "next": "9場面の表示、全10旅程、敗北後の再戦と入口帰還、逃走後の契約相談、3結末と改訂2保存を検証する。次工程はq188の原稿・全場面の出演監査。"
},
  q188:{
  "sourceSha256": "6c4c2174af7a98ac7c21e798049a64e0ce3aa9e4638581fb2aca3e790b56586d",
  "identityNotes": [
    "原稿authoring/reference/volume-09.mdのGQ088、初版q188、現行全10場面・9旅程・4結末を精読した。",
    "帰還兵ラフは既存soldierの全行程に同行する。妻wifeと弟brotherの個別聞き取り・合流・別居後の所在を保持する。弟は妻の恋人ではなく、妻自身の怪我が棚と席を変えた理由である。",
    "安全な到着だけで精算するarrived、旧役割old、再分担share、別居apartの4結末を保持し、家庭の仲直りを護衛報酬の条件へ追加しない。",
    "既存3人の呼称を表示する。妻と弟の氏名・外見、追加の家族・受付係、専用画は追加しない。本文・物語改訂1・全行為と報酬・旧保存・現場接続前の受注経路を維持する。"
  ],
  "relatedClients": {},
  "people": {
    "q188_soldier": {
      "label": "帰還兵ラフ",
      "status": "connected",
      "need": "既存の実所在と同行に沿う呼称表示をScene／Classicへ接続済み。",
      "entity": "soldier"
    },
    "q188_wife": {
      "label": "ラフの妻",
      "status": "connected",
      "need": "既存の実所在と同行に沿う呼称表示をScene／Classicへ接続済み。",
      "entity": "wife"
    },
    "q188_brother": {
      "label": "ラフの弟",
      "status": "connected",
      "need": "既存の実所在と同行に沿う呼称表示をScene／Classicへ接続済み。",
      "entity": "brother"
    }
  },
  "scenes": {
    "family": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier",
        "q188_wife",
        "q188_brother"
      ],
      "evidence": "家には妻と弟がいる。妻は帰還を喜んだが、席も道具の棚も変わっていた。妻が怪我をしても届く位置に移したのだという。",
      "reason": "ラフと家へ到着し、帰還を喜ぶ妻と家にいる弟へ会う。妻と弟の同居を恋愛関係へ読み替えない。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    },
    "work": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier",
        "q188_brother"
      ],
      "evidence": "弟は妻の恋人ではなく、店を支えてきた。昔の役割へそのまま戻すなら、弟の次の仕事を探す負担もある。",
      "reason": "ラフと弟が奥の部屋へ実同行し、弟が支えてきた店の仕事を聞く。妻は別室に残る。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    },
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier"
      ],
      "evidence": "帰還兵を故郷の家まで護衛する。家庭の判断とは別に、安全な到着を確認する。",
      "reason": "受付からラフ本人を家へ護衛する出発場面。妻と弟は家に残る。受付係は追加しない。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    },
    "wife": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier",
        "q188_wife"
      ],
      "evidence": "妻と別室へ来た。怪我をしても届くよう、棚と席を変えた理由を聞く。",
      "reason": "ラフと妻が別室へ実同行し、妻自身の怪我と棚・席を変えた理由を聞く。弟は家に残る。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    },
    "brother": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier",
        "q188_brother"
      ],
      "evidence": "家に残っていた弟にも、個別に店を支えた事情を聞く。",
      "reason": "ラフと家へ戻って弟に会う。妻は聞き取りの別室に残り、所在を家へ戻さない。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    },
    "invite_old": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier",
        "q188_wife",
        "q188_brother"
      ],
      "evidence": "妻にも相談を伝え、三人で家の仕事を決め直す。",
      "reason": "ラフと弟が妻のいる別室へ移動し、三人で旧役割と弟の次の仕事を相談する。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    },
    "agreed_old": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier",
        "q188_wife",
        "q188_brother"
      ],
      "evidence": "弟の次の仕事を探す負担も含め、昔の役割へ戻す合意を確認する。",
      "reason": "三人が家へ戻った後、弟の次の仕事の負担を含めて合意を確認する。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    },
    "invite_share": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier",
        "q188_wife",
        "q188_brother"
      ],
      "evidence": "妻にも相談を伝え、三人で家の仕事を決め直す。",
      "reason": "ラフと弟が妻のいる別室へ移動し、三人で仕事の分担を相談する。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    },
    "agreed_share": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier",
        "q188_wife",
        "q188_brother"
      ],
      "evidence": "三人で仕事を分け直し、机を一緒に新しい位置へ動かす。",
      "reason": "三人が家へ戻り、仕事を分担して机を一緒に動かす。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    },
    "apart": {
      "decision": "person-evidence",
      "people": [
        "q188_soldier"
      ],
      "evidence": "本人と別の住まいへ来た。家族との交流を続ける意思を確認する。",
      "reason": "別の住まいへ実同行するのはラフだけ。妻は別室、弟は奥の部屋に残り、交流の意思を同居や同行に変えない。",
      "visual": "実所在に沿う人物の呼称表示。棚・席・机と家・別室・奥の部屋・別居先の差分は後続の素材制作候補。"
    }
  },
  "next": "3役の表示、全9旅程・4結末と新旧保存を検証する。次工程はq189の原稿・全場面の出演監査。"
},
  q189:{
  "sourceSha256": "b281c9285b1dbd6adf7bb54d5629616288f2ebcddf23a87487e77aa67739ad85",
  "identityNotes": [
    "原稿authoring/reference/volume-09.mdのGQ089、初版q189、現行全8場面・8旅程・4結末を精読した。",
    "アサは原稿に明記された薬売り。避難者の一人として避難室に残り、私的使用を選ぶ2経路だけ避難者と小部屋へ同行する。子供は避難者の集団に含め、別の固有名・人数・外見を追加しない。",
    "資料室には探索隊だけが移動する。看守は由来説明・保留・禁止を持場へ申し送る3経路だけ同行し、歌集は資料室→隊→看守の順で渡す。",
    "看守の記憶も正しい。軍より前の歌の由来を説明しても、避難者の出身の公表や子供の公開証言を条件にしない。本文・8旅程・4結末・報酬と旧受注経路を保つ。"
  ],
  "relatedClients": {},
  "people": {
    "q189_asa": {
      "label": "薬売りアサ",
      "status": "connected",
      "entity": "asa",
      "need": "原稿と実所在に沿う呼称表示を接続済み。専用画は追加しない。"
    },
    "q189_refugees": {
      "label": "子供を含む避難者たち",
      "status": "connected",
      "entity": "refugees",
      "need": "原稿と実所在に沿う呼称表示を接続済み。専用画は追加しない。"
    },
    "q189_warden": {
      "label": "看守",
      "status": "connected",
      "entity": "warden",
      "need": "原稿と実所在に沿う呼称表示を接続済み。専用画は追加しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q189_asa",
        "q189_refugees",
        "q189_warden"
      ],
      "evidence": "看守が知る軍の合図と同じ旋律だった。眠りかけた子供は、その合図にない最後の一節を歌った。",
      "reason": "原稿GQ089では薬売りアサが避難所で歌い、看守が軍の合図と疑う。現行本文で続きを歌う子供は避難者の集団に含め、氏名や代表者を補わない。",
      "visual": "避難室・資料室・私的使用の小部屋・看守の持場を区別する。歌集と禁止札は道具であり人物として表示しない。"
    },
    "explain": {
      "decision": "no-person-evidence",
      "people": [],
      "evidence": "古い歌集に全曲が載っていた。看守の記憶も間違いではないが、軍の用途だけで住人の出身を名指しする根拠にはならない。",
      "reason": "資料室へ移動するのは探索隊だけ。看守の記憶への言及を本人の同席へ変えず、アサと避難者も避難室に残す。",
      "visual": "避難室・資料室・私的使用の小部屋・看守の持場を区別する。歌集と禁止札は道具であり人物として表示しない。"
    },
    "explanation": {
      "decision": "person-evidence",
      "people": [
        "q189_asa",
        "q189_refugees",
        "q189_warden"
      ],
      "evidence": "歌集を持って避難室へ戻った。避難者の名や出身を公表せず、看守へ曲の由来を説明する。",
      "reason": "歌集を持って避難室へ戻り、アサと避難者を名指しせず同席する看守へ説明する。",
      "visual": "避難室・資料室・私的使用の小部屋・看守の持場を区別する。歌集と禁止札は道具であり人物として表示しない。"
    },
    "explained": {
      "decision": "person-evidence",
      "people": [
        "q189_warden"
      ],
      "evidence": "看守の持場で確認方法を改める。子供へ公開の証言を求めない。",
      "reason": "実同行した看守と持場で申し送る。アサと避難者は避難室に残り、子供への言及を公開証言や同行へ変えない。",
      "visual": "避難室・資料室・私的使用の小部屋・看守の持場を区別する。歌集と禁止札は道具であり人物として表示しない。"
    },
    "private_permission": {
      "decision": "person-evidence",
      "people": [
        "q189_asa",
        "q189_refugees",
        "q189_warden"
      ],
      "evidence": "避難室へ戻り、私的に歌う場所を使えるよう頼んだ。",
      "reason": "隊が避難室へ戻って看守へ私的使用を頼み、アサと避難者を小部屋へ案内する準備をする。",
      "visual": "避難室・資料室・私的使用の小部屋・看守の持場を区別する。歌集と禁止札は道具であり人物として表示しない。"
    },
    "private_room": {
      "decision": "person-evidence",
      "people": [
        "q189_asa",
        "q189_refugees"
      ],
      "evidence": "避難者が小部屋へ着いた。歌える場所を確保したことを確かめる。",
      "reason": "アサは子供を含む避難者と同じ小部屋へ同行する。看守は避難室に残す。",
      "visual": "避難室・資料室・私的使用の小部屋・看守の持場を区別する。歌集と禁止札は道具であり人物として表示しない。"
    },
    "hold_record": {
      "decision": "person-evidence",
      "people": [
        "q189_warden"
      ],
      "evidence": "処罰を保留し、歌集と慣習を調べる時間を取ると記録する。",
      "reason": "看守だけと持場へ同行し、保留を記録する。疑惑が晴れたことにはしない。",
      "visual": "避難室・資料室・私的使用の小部屋・看守の持場を区別する。歌集と禁止札は道具であり人物として表示しない。"
    },
    "ban_record": {
      "decision": "person-evidence",
      "people": [
        "q189_warden"
      ],
      "evidence": "所内の歌唱を禁止する札を掲示する。由来の調査が済んだことにはしない。",
      "reason": "看守だけと持場へ同行し、禁止札を掲示する。アサや避難者は避難室に残り、由来の調査完了を追加しない。",
      "visual": "避難室・資料室・私的使用の小部屋・看守の持場を区別する。歌集と禁止札は道具であり人物として表示しない。"
    }
  },
  "next": "3役の表示、アサと避難者の同行、歌集の受渡し、8旅程・4結末・旧保存の移行を検証する。次工程はq190の原稿・全場面の出演監査。"
},
  q190:{
  "sourceSha256": "ae8854c11f62b58624400b552d80b649758ff724842e1cda2306fb9b0acafd5d",
  "identityNotes": [
    "原稿authoring/reference/volume-09.mdのGQ090、初版q190、現行全19場面・17旅程・3結末を精読した。",
    "兵站係フウは全行程、住民は村から避難先へ、回収班は保管庫との合流後に三つの区画と保管庫へ実同行する。所在の一致だけで相談場面へ住民や回収班を追加しない。",
    "三か所の封鎖と保管先の確認を回収条件に保つ。魔石3個の受渡しは各区画からの出発時と保管庫のfinish時に行う。",
    "勝利、逃走、敗北の結果を区別する。逃走と敗北の後は再戦せず避難へ進み、敗北後は村から現場へ歩いて戻ってフウと合流する。",
    "物語改訂1と旧保存・旧受注経路、本文・報酬・全旅程を保持する。終戦を本編最終盤の侵攻終了と同定せず、国名・容貌・人数・回収班の代表者は追加しない。"
  ],
  "relatedClients": {},
  "people": {
    "q190_fuu": {
      "label": "兵站係フウ",
      "status": "connected",
      "entity": "fuu",
      "need": "既存の全同行と勝利直後を含む19場面へ呼称表示する。専用画は追加しない。"
    },
    "q190_villagers": {
      "label": "補給村の住民たち",
      "status": "connected",
      "entity": "villagers",
      "need": "村の入口、避難準備、実到着した避難先に集団名を表示する。専用画は追加しない。"
    },
    "q190_collectors": {
      "label": "軍の回収班",
      "status": "connected",
      "entity": "collectors",
      "need": "合流後の保管庫、同行する三つの回収区画、帰着後へ集団名を表示する。専用画は追加しない。"
    }
  },
  "scenes": {
    "entry": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu",
        "q190_villagers"
      ],
      "evidence": "遠くで戦勝の花火が鳴り、地面の骨が振動する。群れは放置された軍用魔石へ集まっていた。",
      "reason": "原稿GQ090の兵站係フウと、現場定義のフウと住民のいる補給村を確認した。住民は村に残り、防衛へはフウだけが同行する。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "cleanup": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "群れは倒したが魔石は残る。三か所の封鎖と保管先の確認をすれば回収へ進める。",
      "reason": "村の外縁から実同行して戻ったフウと後処理を相談する。住民の所在が同じだけではこの相談への同席を追加しない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "defend": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "村の外縁へフウと来た。骸骨獣を防ぎ、勝利したら残った魔石の後処理を相談する。",
      "reason": "村の外縁へフウだけと同行する。骸骨獣や遠い戦勝式の人々を会話の人物として追加しない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "evac_ready": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu",
        "q190_villagers"
      ],
      "evidence": "補給村へ戻り、住民を集めた。魔石の回収は残し、避難を先に行う。",
      "reason": "補給村へ戻り住民を集め、フウとともに避難する。敗北後も現場への帰着を経て進む。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "evacuated": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu",
        "q190_villagers"
      ],
      "evidence": "住民が避難先へ着いた。残った軍用魔石の回収を別に要請する。",
      "reason": "フウと住民が実際に避難先へ着いた。回収班と魔石は元の場所に残る。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "select_site": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "地図から、まだ封鎖していない区画を選ぶ。",
      "reason": "フウと封鎖区画を選ぶ場面。住民を区画選択に同席させたり、回収班との合流を前倒ししたりしない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "site1": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "第1区画へ来た。軍の地図と現地を照合して封鎖札を掛ける。",
      "reason": "フウと第1区画へ実同行し、封鎖札を掛ける前の現場を確認する。回収班は保管庫に残る。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "sealed1": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "この区画を封鎖した。魔石はまだ現場に残っている。",
      "reason": "フウとこの区画を封鎖した直後。魔石はまだ現場に残り、回収班との同行も始まっていない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "site2": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "第2区画へ来た。軍の地図と現地を照合して封鎖札を掛ける。",
      "reason": "フウと第2区画へ実同行し、封鎖札を掛ける前の現場を確認する。回収班は保管庫に残る。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "sealed2": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "この区画を封鎖した。魔石はまだ現場に残っている。",
      "reason": "フウとこの区画を封鎖した直後。魔石はまだ現場に残り、回収班との同行も始まっていない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "site3": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "第3区画へ来た。軍の地図と現地を照合して封鎖札を掛ける。",
      "reason": "フウと第3区画へ実同行し、封鎖札を掛ける前の現場を確認する。回収班は保管庫に残る。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "sealed3": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "この区画を封鎖した。魔石はまだ現場に残っている。",
      "reason": "フウとこの区画を封鎖した直後。魔石はまだ現場に残り、回収班との同行も始まっていない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "store_checked": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "保管庫へ来て、安全な保管先と軍の受入れを確認した。回収を始める前に、三つの区画の封鎖も必要だ。",
      "reason": "フウだけと保管先と受入れを確認する。軍の確認者を新しい人物として追加せず、回収班は次の明示的な合流まで表示しない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "collectors": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu",
        "q190_collectors"
      ],
      "evidence": "三つの封鎖と受入れを確認し、軍の回収班と合流した。",
      "reason": "封鎖三か所と保管先確認を満たして、フウと保管庫の回収班へ合流する。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "collect1": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu",
        "q190_collectors"
      ],
      "evidence": "封鎖した第1区画で魔石を回収する。",
      "reason": "フウと回収班が封鎖済みの第1区画へ実同行している。魔石はcarryを選ぶ出発時に隊へ移り、この本文表示だけでは移さない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "collect2": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu",
        "q190_collectors"
      ],
      "evidence": "封鎖した第2区画で魔石を回収する。",
      "reason": "フウと回収班が封鎖済みの第2区画へ実同行している。魔石はcarryを選ぶ出発時に隊へ移り、この本文表示だけでは移さない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "collect3": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu",
        "q190_collectors"
      ],
      "evidence": "封鎖した第3区画で魔石を回収する。",
      "reason": "フウと回収班が封鎖済みの第3区画へ実同行している。魔石はcarryを選ぶ出発時に隊へ移り、この本文表示だけでは移さない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "collected": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu",
        "q190_collectors"
      ],
      "evidence": "回収班と三か所の魔石を保管庫へ運び込んだ。軍の受入れを確認して引き渡す。",
      "reason": "フウと回収班が三か所の魔石を保管庫へ運び込んだ。魔石の保持者はfinishまで隊であり、軍への受渡しはその確定時に行う。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    },
    "defend_battle_ready": {
      "decision": "person-evidence",
      "people": [
        "q190_fuu"
      ],
      "evidence": "戦いに勝利し、先へ進む道が開いた。次の場所まで歩いて確かめる。",
      "reason": "フウと村の外縁で戦いに勝った直後。補給村へ戻るcontinueの前なので、住民や回収班は表示しない。",
      "visual": "補給村・防衛外縁・三つの封鎖区画・軍の保管庫・避難先を区別する。魔石・封鎖札・遠い花火は人物として表示しない。"
    }
  },
  "next": "3役と19場面の表示、17旅程・3結末、区画の任意順封鎖、魔石の受渡し、戦闘後再開と新旧保存を検証する。残る未監査40件の先頭q041へ進む。"
}
 }
};
