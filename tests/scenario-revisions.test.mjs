import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadStoryContent} from '../src/core/loader.js';
import {createQuestTrial} from '../src/application/quest-playtest.js';
import {projectGame} from '../src/application/projection.js';
import {checkpoint,arrive} from './world-route-helpers.mjs';
import {drain,fight} from './helpers.mjs';
import {go as regional} from './royal-helpers.mjs';
import {go as machine} from './machine-helpers.mjs';
import {go as chapel} from './pilgrimage-helpers.mjs';
import {go as road} from './oddland-helpers.mjs';
import {resolveBattle} from '../tools/audit-regional-relocation.mjs';
import {arrive as letters} from './q007-helpers.mjs';
import {arrive as sluice} from './q010-helpers.mjs';
import {arrive as pillar} from './q015-helpers.mjs';
import {arrive as river} from './q018-helpers.mjs';

const localArrivals = {q007:letters, q010:sluice, q015:pillar, q018:river};
const navigation = {
  q131:chapel, q137:chapel, q138:chapel, q139:chapel,
  q047:machine, q171:machine, q174:machine, q176:machine, q179:machine,
  q167:regional, q185:regional, q186:regional, q187:regional, q248:regional,
  q233:road, q277:road, q280:road, q300:road
};
const read=file=>JSON.parse(fs.readFileSync(new URL('../'+file,import.meta.url)));
const data=await loadStoryContent(read,{edition:'e2'}),catalog=read('playtests/quest-parties.json');

function trial(quest,outcome) {
  const spec=catalog.quests.e2[quest];
  const {engine:g}=createQuestTrial(data,catalog,{quest,outcome,party:spec.parties[0],level:spec.level.max,start:'site',seed:1907,battleMode:'classic'});
  drain(g);
  return g;
}


function travel(g,quest) {
  if(!g.state.journey)return;
  if(localArrivals[quest])return localArrivals[quest](g);
  const go=navigation[quest];
  if(!go)return arrive(g,quest);
  const story=g.data.quests[quest].story;
  go(g,story.worldPlaces[story.actions[g.state.journey.action].journey.to]);
  if(g.state.journey)assert.ok(g.dispatch({type:'story.resume',quest}));
  drain(g);
}

// Outcome first, then actual choice IDs. A ! marker changes the previous
// battle's result. Include routes which skip a witness or revisit a scene.
const routes={
  q202: ["retrain walk defer", "paired walk test pair", "visual walk test visual"],
  q205: ["revise go fight return revise", "preserve go fight return preserve", "stop go fight return stop"],
  q208: ["screen ask take screen", "off ask take off", "private ask take private hand"],
  q002: ["contract lift tags", "compromise lift school return finish", "informed lift school return consent file", "contract tags deliver"],
  q006: ["contract lift lift return return leave", "informed lift lift return public open ledger ask office read return compare settle", "compromise lift lift return public open ledger ask office read return compare delegate", "informed lift lift return return retract open ledger ask office read return compare settle", "informed witness recover lift return open ledger ask office read return compare settle"],
  q007: ["contract seal", "compromise trace letters return deliver finish", "informed trace letters return deliver meet ask fetch escort finish"],
  q008: ["contract tow tow transport unload river release", "compromise inspect retrieve lift return inspect quiet postpone fetch escort deliver give escort finish", "informed inspect retrieve lift return inspect declare river release return apply declare fetch escort permit deliver deliver"],
  q010: ["contract close escape contract", "compromise pump open inspect climb inspect contact register summon escort handover escape pump", "partial shaft open inspect climb inspect contact register return listen near escort confirm return partial escape partial", "rescued shaft open inspect climb inspect contact register return listen near escort confirm return deep near rig deep escort confirm return all recover return close escape rescue", "informed shaft open inspect climb inspect contact register return listen near escort confirm return deep near rig deep escort confirm return book take read carry deposit return all recover return close escape testimony"],
  q013: ["contract cut open agree outside wait return sever take_salt outside finish", "compromise stop outside check lake record_level outside mark station handover return report finish", "informed sample peel cycle lake trace_water return trace outside measure lake measure_bank outside line mark station handover return trace_report finish", "compromise sample peel cycle lake trace_water return stop outside check lake record_level outside mark station handover return report finish"],
  q014: ["contract haul raise offload wait finish", "compromise unload open split stretcher lift cage board surface unload home confirm finish", "informed unload open medical stretcher lift cage board surface unload clinic admit treat explain register fill submit family hodo request return finish"],
  q015: ["contract exorcise seal return finish", "compromise chapel storage protect carry take archive deposit finish", "missing catch divert storage protect copy missing take archive deposit prepare display publish finish", "informed catch divert storage protect copy complete take archive deposit records request receive families consult receive return reconcile water sample inspect return study prepare display publish finish_informed", "compromise catch divert storage protect copy deposit take archive deposit store_copy finish"],
  q016: ["contract blast proceed finish", "compromise buy inspect pay hand_over report correct finish", "informed assistant ask follow listen warehouse inspect evacuate take escort unload count store hand_over report correct works test refuge read works finish", "compromise assistant ask follow listen buy inspect pay hand_over report correct finish"],
  q018: ["contract seize shop hand door post", "informed both call escort dissolve pay stamp river sink borrower ow", "compromise both call escort split pay stamp line break borrower ow", "informed copy check meet call escort dissolve verify stamp river sink borrower ow"],
  q032: ["contract restore", "compromise plate", "informed look opaque stone finish", "compromise look leave finish"],
  q033: ["contract reject", "compromise guest finish", "informed cloth wash return finish"],
  q035: ["contract break", "compromise table", "meal deliver food", "informed deliver ask repair"],
  q047: ["contract return finish", "compromise home vault deliver", "informed other parallel deliver other finish"],
  q052: ["compromise limit test keep post", "contract warehouse remove unlock open", "informed observe record stop unhook report post"],
  q054: ["contract bright take bring hand", "compromise all close report call", "informed customer lead listen receipt bring inspect return"],
  q055: ["contract cut snip", "compromise shop read return fold bring hand repay", "informed shop read buy sign accept apply release"],
  q056: ["contract break snap", "compromise move lift carry install", "informed sold uncover switch make verify announce speak return give"],
  q057: ["compromise permit issue bring post", "contract clear pack carry close", "informed wait watch evening call agree register file"],
  q059: ["compromise preserve pack carry give", "contract guard fight load carry serve", "informed prepare hear share record contract sign"],
  q060: ["compromise hours rotate", "contract break fight lift", "informed guarantors sign test unlatch verify open open"],
  q063: ["contract pin", "compromise vent finish", "informed weight add fix finish", "compromise weight add add detour finish"],
  q066: ["contract honor finish", "compromise carry facts finish", "informed carry manifest rewrite finish"],
  q073: ["contract take finish", "compromise borrow return finish", "informed brace carry recover deliver finish"],
  q083: ["repaired cycle only", "contract stop finish", "compromise calendar finish", "informed cycle dates record finish"],
  q086: ["contract discard", "compromise old save finish", "informed reply repair verify table finish"],
  q088: ["contract metal", "compromise inspection escort finish", "informed layers replace carry test observe sky finish"],
  q097: ["compromise temporary escort file", "contract count guide back escort close", "informed name hear register call certificate escort check"],
  q099: ["compromise message carry hand", "contract bring escort report", "informed talk returner book back resident date back connect escort link", "compromise talk carry carry hand"],
  q101: ["report watch report tell", "quiet watch quiet finish", "visit wish listen talk visit agree hand"],
  q103: ["stop stop check", "write source consent write file", "joint source join food roster record", "stop source stop check"],
  q106: ["seal chase seal report finish", "guard chase guard keep finish", "meal chase owner compare learn back ask admit eat finish"],
  q113: ["valley look wait entrust", "garden look scout report back climb owner offer book note", "daughter look post receive permission read back climb report daughter plant", "valley look post back wait entrust", "valley look scout report back post receive permission read back wait entrust"],
  q115: ["secret alley send board", "stay alley listen schedule return stay", "farewell alley listen schedule return sail wave", "secret alley listen port board"],
  q118: ["help river trace help", "notes river trace notes", "rescue signals line tie river trace rescue", "help signals river trace help"],
  q124: ["fraud report fraud", "unknown report unknown", "twins owner record twins", "twins left perform continue right perform continue report twins"],
  q125: ["guard guard perform", "guide slope passage guide", "hunt slope hunt perform", "hunt lead perform hunt"],
  q131: ["person test person finish", "sample test sample finish", "all test both continue all", "school test both continue school"],
  q134: ["decline decline", "sword rule sword finish", "break break continue finish", "parcel rule parcel back enter finish"],
  q137: ["close close finish", "medicine medicine page page page carry_medicine finish", "family family page page page carry_family finish", "language language page page page carry_language finish", "prepare medicine page page page prepare request finish", "close medicine page close reselect family page close reselect medicine close seal finish"],
  q138: ["solo map solo", "together map together finish", "correct map correct finish", "talk map talk escort finish"],
  q142: ["refuse refuse", "refund tell refund finish", "repair tell repair finish", "refuse later refuse", "refuse tell refuse"],
  q144: ["retire retire stage finish", "light trial try light finish", "wit trial try wit finish"],
  q151: ["injured stage expose", "stop servant prepare decoy !escape", "decoy servant prepare decoy", "injured servant prepare decoy !lose"],
  q152: ["sealed deliver perform", "betray ask secret", "revise ask revise", "decoy ask consent leave", "sealed ask consent fight !escape"],
  q156: ["stay stay", "only only perform", "all terms evacuate perform", "stay terms stay"],
  q157: ["exchange ask", "fake fake perform", "form form agree"],
  q158: ["now now perform", "remain remain perform", "handoff handoff leave perform", "remain handoff remain perform"],
  q168: ["pair roles test invoice pair", "separate roles test invoice separate", "flex roles test invoice flex", "pair pair listen test fetch return invoice pair"],
  q171: ["return visit begin return home finish", "evacuate visit begin leave escort finish", "loop visit begin rule return ward continue return loop home finish", "fight visit begin rule return wait return wait return fight fight finish"],
  q176: ["stay visit keep", "travel visit give finish", "season visit road agree return seeoff finish"],
  q179: ["damage visit begin rush report finish", "burn visit begin cut continue cut cut cut finish", "starve visit begin house3 collect return house2 collect return house1 collect return starve finish", "damage visit begin house3 collect return rush report finish"],
  q192: ["restore restore", "step step", "renew shop perform continue bridge perform continue kitchen perform continue consult agree"],
  q197: ["other other", "seal seal perform", "forget verify agree perform", "seal verify seal perform"],
  q199: ["small handoff small", "store handoff store", "tower handoff plan perform continue offer continue tower perform", "small handoff plan perform continue offer continue small"],
  q211: ["protect go protect return finish", "quiet go quiet return finish"],
  q217: ["walk go walk return finish", "carry go carry return finish"],
  q225: ["search go search return finish", "relay go relay return finish"],
  q233: ["escape go escape return finish", "disable go disable return finish"],
  q256: ["pair go pair return finish", "desk go desk return finish"],
  q258: ["retreat go retreat return finish", "screen go screen return finish"],
  q264: ["report go report return finish", "confess go confess return finish"],
  q269: ["entry go entry return finish", "compare go compare return finish"],
  q277: ["trial go trial return finish", "stewards go stewards return finish"],
  q280: ["burn go burn return finish", "coexist go coexist return finish"],
  q300: ["table take go hand go hand go table take go hand return finish", "potluck take go hand go hand go potluck take go hand return finish"]
};

function checkReading(quest,ending,choices,pages,labels) {
  const first=choices[0],story=pages.join(' ');
  switch(quest) {
    case 'q202':
      assert.match(pages[0],/外される.*黙って.*助けを呼んだ人.*僕から話し.*そばに/s);
      break;
    case 'q008':
      if(first==='tow')assert.match(pages[3],/食料/);
      break;
    case 'q013':
      if(first==='cut'){
        assert.doesNotMatch(pages[1]+labels[1],/太根/);
        assert.match(pages[2],/太根/);
      }
      break;
    case 'q016':
      if(first==='assistant')assert.doesNotMatch(labels[2],/避難区画/);
      break;
    case 'q047':
      if(first==='other')assert.match(pages[1],/二冊.*どちらにも/s);
      break;
    case 'q063':
      assert.match(pages[0],/重りが三つ/);
      if(choices[2]==='add')assert.match(pages[3],/沈んだ/);
      break;
    case 'q083':
      if(first==='calendar')assert.doesNotMatch(story+data.quests[quest].outcomes[ending].text,/足場/);
      break;
    case 'q086':
      if(first==='old'){
        assert.doesNotMatch(labels[0],/旧暦/);
        assert.match(pages[1],/改暦.*百年/s);
      }
      break;
    case 'q101':
      if(ending==='visit')assert.match(story,/泥棒.*夜番.*鍋.*二人|二人で夜番.*鍋.*見張ろう/s);
      break;
    case 'q103':
      if(first==='stop'){
        assert.doesNotMatch(pages.slice(0,2).join(''),/老人|爺/);
        assert.match(data.quests[quest].outcomes[ending].text,/翌日.*老人/);
      }
      break;
    case 'q137':
      if(choices.includes('reselect')){
        assert.match(pages[0],/しおり/);
        assert.match(pages[6],/三人の姉妹/);
        assert.equal(pages[2],pages[9]);
      }
      break;
    case 'q151':
      if(first==='servant' && ending==='injured'){
        assert.ok(choices.includes('!lose'));
        assert.doesNotMatch(data.quests[quest].outcomes[ending].text,/偽装/);
      }
      break;
    case 'q156':
      if(ending==='only'){
        assert.match(pages[1],/約束は切れる/);
        assert.doesNotMatch(labels[1],/保証は残る/);
      }
      break;
    case 'q158':
      if(ending==='now')assert.match(story,/読み違え/);
      if(ending==='remain' && first==='handoff')assert.match(story,/最初の一巡/);
      break;
    case 'q197':
      if(ending==='forget')assert.match(story,/家族.*承諾/s);
      if(ending==='seal')assert.doesNotMatch(story,/最後の勝者も/);
      break;
    case 'q300':
      assert.doesNotMatch(labels[2]+labels[4],/招待状を渡す/);
      break;
  }
}

for(const [quest,paths] of Object.entries(routes)){
  test(quest+' revised branches, save/resume and outcomes',()=>{
    const completed=new Set();
    for(const path of paths){
      const [end,...choices]=path.split(' '),g=trial(quest,end);
      const pages=[], labels=[];
      for(const [i,id] of choices.entries()){
        if(id.startsWith('!'))continue;
        const {dialog}=projectGame(g);
        const opt=dialog.options.find(o=>o.id===id);
        assert.ok(opt?.enabled,quest+' '+path+' / '+id);
        if(quest==='q168' && g.state.stories[quest].scene==='tested'){
          const together=g.state.stories[quest].values.brotherAt==='lamp';
          assert.equal(dialog.options.some(o=>o.id==='invoice'),together);
          assert.match(dialog.text,together ? /兄にペンを渡した/ : /二人の署名/);
        }
        labels.push(opt.text);
        pages.push(dialog.text);
        assert.ok(g.dispatch({type:'choose',id}),quest+' '+id);
        drain(g);
        const result=choices[i+1];
        if(result?.startsWith('!')){
          assert.ok(g.state.battle);
          delete g.random;
          resolveBattle(g,result.slice(1));
        }else if(g.state.battle)fight(g);
        drain(g);
        travel(g,quest);
        checkpoint(g);
      }
      assert.equal(g.state.quests[quest].outcome,end,path);
      checkReading(quest,end,choices,pages,labels);
      completed.add(end);
    }
    assert.deepEqual(completed,new Set(Object.keys(data.quests[quest].outcomes)));
  });
}
