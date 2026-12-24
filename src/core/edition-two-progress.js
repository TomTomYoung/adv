// A shared line in two scenes can have a different meaning after the action.
// Use the existing quest flags and counters. No new progress or command slots.
const afterAction = {
  q197: {
    consent_agree_site: "式場で、先ほどためらっていた人が、ひびの真下の家を指した。「あそこに家族がいるんです。次に石が割れるかもしれない夜を、もう過ごさせたくない。私の名は忘れてもらって構いません」。エルが一人ずつ尋ね、最後の勝者も自分の言葉で承諾した。"
  },
  q158: {
    entry_now_site: "外門で兄が待っていた。「手、どうしたんだ」。トルが壁の印を写そうとして墨をこぼした。二晩眠れず、さっきも薬を三つと四つで読み違えかけたという。兄が支えなければ立っていられない。"
  },
  q121: {
    entry_fence_done: "傾いた杭を起こし、持ってきた縄で横木を縛り直した。体重をかけて押しても、もう柵はぐらつかない。",
    talk_hunt_done: "バスクが指した草むらから狼が飛び出した。仕留めた狼の前で、バスクは弓を背負い直した。「お前さんたちがやったんだ。娘には俺から話すよ」",
    talk_alone_done: "足跡を追い、探索隊だけで狼を仕留めた。これで羊を囲いへ戻せる。牧場主に知らせよう。"
  },
  q122: {
    entry_lure_done: "糧食を一つ、巣から離れた窪地に置いた。風は巣の方へ吹いている。竜が匂いに気づくか、離れて様子を見よう。"
  },
  q123: {
    gate_escort_done: "横倒しにした荷車の向こうで腐肉鬼が足踏みしている。今のうちだ。避難する一組を集め、橋から城門へ急ごう。",
    gate_chase_done: "腐肉鬼を一頭倒した。振り返ると、避難を待つ人たちはまだ同じ場所にいる。アムが橋の方へ駆け戻った。"
  },
  q127: {
    entry_fight_site: "借主の名を記した証文が泥人形の胸に埋まっている。人形を壊したら、証文の行方を見届けよう。",
    entry_fight_done: "人形が崩れた。胸の証文だけが隣の泥へ滑り込み、盛り上がった新しい胸に同じ借主の名が浮かんだ。契約がどうなっているか、立会人に確かめよう。"
  },
  q155: {
    entry_rescue_site: "兵が写した時刻どおり、捕虜を乗せた車列が止まった。護送兵が二人、荷台の扉を守っている。",
    entry_rescue_done: "護送兵が退いた隙に扉の閂を抜いた。ベルナが仲間を一人ずつ荷台から降ろす。「みんないるわ。今度は、あの兵の話を聞きましょう」"
  },
  q160: {
    cell_safe_done: "交換場所は両側から見張れる橋に決まった。待機所に避難先から返事が届く。「家族を迎える部屋を空け、橋から裏道へ案内する者も出した」。あとは交換を取り決め、家族を連れ出す番だ。"
  },
  q179: {
    cut1: "一軒目の床板を外すと、墓標から伸びた根が梁に巻きついていた。まだ三軒とも庭とつながっている。",
    cut2: "一軒目の根を切ると、その家の床がきしむ音がやんだ。二軒目の床下にも同じ根がある。残りはここを含めて二軒だ。",
    cut3: "二軒目の根も切り離した。三軒目では玄関の敷居にまで根が届いている。庭とつながっているのは、もうこの家だけだ。"
  },
  q194: {
    entry_survey_done: "足跡は村を留める予定の場所からずっと先まで続き、塩の崖で止まっていた。契約書に添えられた柵の図を重ねる。これでは獣が塩場に届かない。",
    talk_survey_done: "塩の崖に獣の舌の跡が残っている。足跡をたどって測ると、商会の計画どおりに柵を建てれば、獣は崖の手前で足止めされてしまう。"
  },
  q195: {
    deliver_one_done: "一便分の糧食を袋に詰め、口を縛った。袋には村の配給所の名を書いた。まだ荷倉にいる。"
  }
};

const byProgress = {
  q118: {
    entry: ["signals", "ソラが掌を突き出す。「止まれ」。腕を大きく回す。「綱を出せ」。両腕を頭の上で交差させる。「引き上げろ」。今度は新人が声を出さずに三つをやってみせた。最後の合図でソラが綱を引き、新人がうなずいた。"]
  },
  q120: {
    entry: ["history", "去年も一昨年も、その前の年も、継ぎのある旗を持って最後尾に立つのは同じ人だ。若者が窓の外を見た。「あのおばあさんだ。毎年、遅れた人を待ってたのか」"],
    leg0: ["rearFlag", "第1区間。若者の旗は老婆のすぐ後ろにある。「まだ後ろに人がいます。旗が着くまで待って！」。先頭から手が上がった。全員で歩けば二刻、二隊に分かれるか車を使えば一刻かかる。"],
    leg1: ["rearFlag", "第2区間。若者の旗は老婆のすぐ後ろにある。「まだ後ろに人がいます。旗が着くまで待って！」。先頭から手が上がった。全員で歩けば二刻、二隊に分かれるか車を使えば一刻かかる。"],
    leg2: ["rearFlag", "第3区間。若者の旗は老婆のすぐ後ろにある。「まだ後ろに人がいます。旗が着くまで待って！」。先頭から手が上がった。全員で歩けば二刻、二隊に分かれるか車を使えば一刻かかる。"]
  },
  q123: {
    gate: ["groups", {"0": "橋の向こうに三組が取り残されている。隊長が叫んだ。「アム、追撃に出たらその間は避難が止まるぞ！」。最初の一組がこちらを見ている。", "1": "一組が城門をくぐった。アムが橋の向こうを指さす。「あと二組。あそこで身を寄せてる人たちだ」", "2": "二組が城門の内側で肩を寄せている。橋の向こうに残るのは最後の一組だ。", "3": "最後の一人が門をくぐった。アムが三組の顔を見渡した。「もう橋の向こうには誰もいない。門を閉めてくれ」"}]
  },
  q137: {
    read: ["book", {"medicine": ["薬学書の最初の頁に、よく似た二枚の葉が描かれている。余白から火が回り始めた。", "一枚目を読み終えた。葉を見分ける印は、裏の細い毛だ。読み終えた紙から火が引いた。", "二枚目を読み終えた。片方は薬草、もう一方は毒草だ。最後の頁に二つの根の絵がある。", "最後の行に、根の切り口の違いが書いてあった。薬学書を閉じる。表紙まで冷たくなっている。"], "family": ["家族の記録を膝に載せた。表紙の裏に、小さな手形が三つ押してある。", "一枚目を読み終えた。三人の姉妹の名前が、一つずつ手形と同じ色で書いてあった。", "二枚目を読み終えた。洪水の年、三人は別々の家へ預けられた。最後の頁に新しい筆跡がある。", "最後の行は「きょう、三人で帰った」。エルが冷たくなった表紙にそっと触れた。"], "language": ["地域の言葉を集めた本を開いた。同じ挨拶に、三通りの読み方が添えてある。", "一枚目を読み終えた。最初の読み方は、家を出る人を見送るときに使う。", "二枚目を読み終えた。二つ目の読み方は、旅立つ人が家族に返す言葉だ。最後の頁がまだ熱い。", "三つ目は、帰ってきた人を迎える読み方だった。声に出して最後まで読むと、本はすっかり冷えていた。"]}]
  },
  q151: {
    danger: ["guard", "給仕口から裏庭まで扉を開け、領主を逃がす道を作った。衛兵が幕の裏と出口につく。合図を確かめた領主が「これなら席に戻れる」とうなずいた。"]
  },
  q160: {
    cell: ["safe", "セルに橋の見取り図と避難先からの返事を見せた。「ここまで家族を連れ出せれば、あとは案内してくれるんだな。なら、向こうに交換を持ちかけてみる」"]
  },
  q168: {
    tested: ["brotherAt", "魔力灯はもうちらつかない。兄が診断の欄に、弟が調整の欄に、それぞれの仕事を書いた。「これなら店主に、二人分の代金を説明できます」。弟が兄にペンを渡した。", null, "lamp"]
  },
  q186: {
    gather: ["limited", "陣地に戻り、負傷者を担架に乗せた。薬の箱は陣地に残す。今夜の代理状で認められたのは負傷者の交換だけだ。", "日が沈む前に間に合うよう、陣地で負傷者を担架に乗せた。運び込む薬の箱も用意した。"],
    exchange: ["limited", "灯りを掲げた砦の兵が、負傷者を連れてきた。合意書に従って双方の負傷者を交換し、こちらの仲間を担架に移した。", "まだ日が残っている。砦の衛生兵に薬を渡したあと、双方の負傷者を交換した。仲間を担架に移して陣地へ戻ろう。"]
  },
  q191: {
    purpose: ["mandate", "町の代表が用件を聞き、委任状に印を押した。「今回の契約に限って、交渉と署名をお任せします」。門番に示す書面が手元にある。"]
  },
  q195: {
    deliver: ["deliveries", {"0": "「二便お願いできますか。一便に糧食が一つあれば、村の全員に一日分ずつ配れます」。配給係は受領札を二枚並べた。", "1": "配給係が一便目の袋を受け取った。「これで今日の分は足ります。明日の分もお願いします」。約束の残りはあと一便だ。", "2": "配給係が二便目の袋を受け取り、二枚の受領札を並べた。約束した二便がそろった。"}]
  }
};

// Compile a single slot of prose. These branches have no action or side effect.
// The outer choice and the indices used by journey and save continuations stay put.
function passage(id, original, [key, cases, otherwise, expected = true]) {
  const say = text => ({op:'narrate',text});
  const choose = (field,value,yes,no) => ({
    op:'if', condition:{op:'eq',left:{ref:'stories.'+id+'.values.'+field},right:value},
    then:[yes],else:[no]
  });
  if (typeof cases === 'string') return choose(key,expected,say(cases),otherwise ? say(otherwise) : original);
  function numbered(field,lines) {
    return Object.entries(lines).reduce((prev,[i,t])=>choose(field,Number(i),say(t),prev),original);
  }
  if (key==='book') return Object.entries(cases).reduce((prev,[book,lines])=>
    choose(key,book,numbered('pages',lines),prev),original);
  return numbered(key,cases);
}

function graphText(c) {
  if(c.op==='narrate')return c.text;
  return [{when:c.condition,yes:graphText(c.then[0]),no:graphText(c.else[0])}];
}

export function applyStoryProgress(quest) {
  const id=quest.id;
  if(!afterAction[id] && !byProgress[id])return;
  for(const {id:scene,script} of quest.model.narrative.units) {
    const updated=afterAction[id]?.[scene], variants=byProgress[id]?.[scene];
    if(!updated && !variants)continue;
    const commands=quest.scripts[script].commands;
    const index=updated ? commands.findIndex(c=>c.op==='narrate') : 1;
    const row=quest.model.graph.find(r=>r.id===scene);
    if(index<0 || !row)throw Error('Missing story passage '+script);
    commands[index]=updated ? {op:'narrate',text:updated} : passage(id,commands[index],variants);
    row.text=graphText(commands[index]);
  }
}
