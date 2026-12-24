import {applyStoryProgress} from './edition-two-progress.js';
import {revisions, departures} from './edition-two-lines.js';

// The same line can appear in a briefing, a script, a recap and the story
// model. Scope exact matches to one quest and keep legacy save scripts intact.
export function applyEditionTwoCopy(quest, matched) {
  const lines = revisions[quest.id];
  if (!lines) return quest;
  const prefix = quest.model?.preserveAcceptedStory && quest.model.currentStoryScriptPrefix;
  function visit(value) {
    const action = value.storyAction?.action ?? value.action;
    const option = typeof action === 'string' && departures[quest.id]?.[action];
    if (option && value.text === option[0]) value.text = option[1];
    for (const [key, child] of Object.entries(value)) {
      if (value === quest.model && key === 'storyUpgrades') continue;
      if (prefix && value === quest.scripts && !key.startsWith(prefix)) continue;
      if (typeof child === 'string' && Object.hasOwn(lines, child)) {
        matched?.add(child);
        value[key] = lines[child];
      } else if (child && typeof child === 'object') visit(child);
    }
  }
  visit(quest);
  applyStoryProgress(quest);
  // Departure already checks the travelling party. The branching reader
  // also needs to know that the brother must be back at the lamp.
  if (quest.id === 'q168') {
    const tested = quest.scripts['q168.royal.tested'].commands.find(c => c.op === 'choice');
    const invoice = tested.options.find(o => o.id === 'invoice');
    invoice.visibleWhen = structuredClone(quest.story.actions.gather_test.requires);
  }
  if (quest.id === "q201") presentRestMark(quest);
  return quest;
}

// Keep the scene, command offsets and journey actions of existing e2 saves.
// The branch holds the individual pages where the old script had one 'say'.
function presentRestMark(quest) {
  const pages = text => text.split('\n\n').map(text => ({op:'say',text}));
  for (const id of ['entry','witness','reason']) {
    const {commands} = quest.scripts['q201.v11.' + id];
    commands[1] = {op:'if',condition:true,then:pages(commands[1].text),else:[]};
  }
  const explanation = `給金を減らされないように、ナヴィアが休み印を消したことを話した。
「……給金？　俺の給金が減らないように？」
「……待てよ。じゃあ、あの人、俺が見回り役に見つかったことを知らないのか？」

何を押しつけたと言われたのか、ナヴィアにはまるで心当たりがなかったと伝えた。
エンは片手で顔を覆った。「……参ったな。俺、ずいぶんひどいことを言っちまったぞ」

エンは懐から紙切れを取り出した。
「見回り役に何か言われたときのために、休んだ時刻と、そのときの事情を書いておいたんだ」

「これをナヴィアさんに渡してくれ。やっぱり、休み印は戻してもらわないと困る。給金が少しくらい減っても、嘘つきだと思われて明日から仕事を回してもらえなくなるよりはましだ」
「それと……悪かったって伝えてくれないか。あとで俺からも謝りに行くよ」

立ち去ろうとすると、エンが呼び止めた。
「ああ、そうだ。給金は今日のうちに受け取れるんだよな？　今夜の宿代、あと20G足りないんだ。今日の稼ぎを当てにしてたんだが……」
「もし満額もらえる手があるなら頼むよ。何か困ったことがあったら、俺はここで待ってるからさ」`;
  const witness = quest.scripts['q201.v11.witness'].commands;
  const text = 'ナヴィアが休み印を消した理由を話す';
  witness[2] = {op:'choice',options:[{
    id:'tell', text, commands:[...pages(explanation),witness[2]]
  }]};
  const row = quest.model.graph.find(n => n.id === 'witness');
  row.text += '\n\n' + text + '\n' + explanation;
}
