import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadStoryContent} from '../src/core/loader.js';
import {createQuestTrial} from '../src/application/quest-playtest.js';
import {projectGame} from '../src/application/projection.js';
import {checkpoint,depart,arrive} from './world-route-helpers.mjs';
import {drain,fight} from './helpers.mjs';
import {go as regional} from './royal-helpers.mjs';
import {go as machine} from './machine-helpers.mjs';
import {go as chapel} from './pilgrimage-helpers.mjs';
const read=file=>JSON.parse(fs.readFileSync(new URL('../'+file,import.meta.url)));
const data=await loadStoryContent(read,{edition:'e2'}),catalog=read('playtests/quest-parties.json');

function trial(quest,outcome) {
  const spec=catalog.quests.e2[quest];
  const {engine:g}=createQuestTrial(data,catalog,{quest,outcome,party:spec.parties[0],level:spec.level.max,start:'site',seed:1907,battleMode:'classic'});
  drain(g);
  return g;
}

function step(g,quest,id,checkBattle) {
  depart(g,id);
  if(g.state.battle) {
    checkBattle?.(g);
    fight(g);
    drain(g);
  }
  const j=g.state.journey;
  if(j){
    const story=g.data.quests[quest].story;
    const go=['q137','q139'].includes(quest)?chapel:
      ['q174','q179'].includes(quest)?machine:
      ['q167','q185','q186','q187','q248'].includes(quest)?regional:null;
    if(go){
      go(g,story.worldPlaces[story.actions[j.action].journey.to]);
      if(g.state.journey)assert.ok(g.dispatch({type:'story.resume',quest}));
      drain(g);
    } else arrive(g,quest);
  }
  checkpoint(g);
}

// Cover every outcome in the revised quests. Several endings can be reached
// with different information, costs or battles, so exercise both entries.
const routes={
  q002: ["contract lift tags", "compromise lift school return finish", "informed lift school return consent file"],
  q004: ["compromise window fine leave finish", "contract force break escort finish", "informed window inspect return file submit accompany issue leave finish"],
  q009: ["contract hunt hunt", "compromise move grain request escort load transport receive", "informed trace work listen zones granary guide holes verify survey return finish"],
  q016: ["contract blast proceed finish", "compromise buy inspect pay hand_over report correct finish", "informed assistant ask follow listen warehouse inspect evacuate take escort unload count store hand_over report correct works test refuge read works finish"],
  q033: ["contract reject", "compromise guest finish", "informed cloth wash return finish"],
  q042: ["contract break", "compromise sample two agree finish", "informed sample hours call escort finish"],
  q044: ["contract destroy", "informed office publish", "compromise warn escape finish"],
  q048: ["contract break", "compromise team escort finish", "informed correct freeze seal finish", "informed correct again next freeze seal finish"],
  q061: ["compromise local", "contract sea finish", "informed trial next rescue finish", "compromise trial keep", "compromise trial next keep"],
  q064: ["contract break", "informed before bell finish", "compromise before schedule finish"],
  q069: ["contract force", "informed help shared", "compromise pay continue leave finish"],
  q085: ["contract north", "compromise bag leader relay", "informed bag entrance walk exit finish"],
  q087: ["contract break", "compromise notebook finish", "informed test wording act finish"],
  q094: ["compromise advance board load rise unload receipt record", "contract free open board load rise unload finish", "informed advance board load rise unload reform inspect change file"],
  q111: ["home ferry home store", "anonymous ferry cross match hear anonymous unload finish", "named ferry cross match hear name agree unload date", "home flag fight advance home store"],
  q114: ["walk walk finish", "pay pay board land finish_pay", "dismiss dismiss ask single quiet land finish_dismiss", "exception weight measure back boundary show back exception board land finish_exception"],
  q118: ["help river trace help", "notes river trace notes", "rescue signals line tie river trace rescue"],
  q119: ["guard follow warn fight", "parley follow warn parley agree", "detour follow warn detour pass"],
  q120: ["outside start slow slow slow outside", "enter start slow fast fast enter", "enter photo start flag fast fast fast enter"],
  q121: ["retire fence perform continue retire", "together talk hunt perform continue together", "alone talk alone perform continue alone"],
  q122: ["kill nest battle", "cancel nest cancel", "guide route perform continue lure perform continue nest guide perform"],
  q123: ["partial start help", "all start escort perform continue escort perform continue escort perform continue close", "partial start chase perform continue help"],
  q127: ["release terms release", "seal terms seal perform", "break terms break perform", "release fight perform continue release"],
  q137: ["close close finish", "medicine medicine page page page carry_medicine finish", "family family page page page carry_family finish", "language language page page page carry_language finish", "prepare medicine page page page prepare request finish"],
  q139: ["many many escort finish", "wounded measure other wounded finish", "both measure other air ventilate tools continue next escort finish"],
  q151: ["injured stage expose", "decoy servant prepare decoy", "stop stop perform"],
  q152: ["sealed deliver perform", "betray ask secret", "revise ask revise", "decoy ask consent leave", "sealed ask consent fight"],
  q154: ["cancel cancel", "steal steal perform", "capture keeper secure perform"],
  q155: ["internal judge internal", "public judge public", "hidden judge hidden", "internal rescue perform continue internal"],
  q160: ["hold hold", "escape listen escape perform", "deal listen safe perform continue deal"],
  q167: ["retreat retreat escort finish", "ours ridge battle continue report ours", "hers ridge battle continue report hers"],
  q169: ["honest deliver return honest", "soft deliver message back soft", "corrected deliver return lie deliver admit", "lie deliver return lie deliver silent"],
  q174: ["seal visit seal finish", "rescue visit people finish", "name visit hut name finish"],
  q177: ["notice visit notice finish", "correct visit compare correct finish", "close visit close notice finish", "window visit compare window return finish"],
  q179: ["damage visit begin rush report finish", "burn visit begin cut continue cut cut cut finish", "starve visit begin house3 collect return house2 collect return house1 collect return starve finish"],
  q185: ["early early report finish", "families hold battle escort close finish", "boat boat pay fetch board cross close finish"],
  q186: ["withdraw visit withdraw report finish", "local visit local escort return finish", "battle visit break battle continue escort finish", "local visit authority limited agree escort return finish"],
  q187: ["army fight battle continue army finish", "leave fight battle continue leave finish", "village fight battle continue village sign finish"],
  q191: ["leave leave", "guard ask guard", "force force perform", "represent ask mandate represent perform"],
  q194: ["move leave move perform", "season survey perform continue season", "buy survey perform continue buy", "buy leave survey perform continue buy"],
  q195: ["convert fuel convert", "old fuel old", "aid aid one perform continue one perform continue done"],
  q211: ["protect go protect return finish", "quiet go quiet return finish"],
  q222: ["return go return return finish", "work go work return finish"],
  q223: ["workers go workers return finish", "porters go porters return finish"],
  q248: ["trace go trace return finish", "identify go identify return finish"]
};
const opponents={
  q004:'番人',q009:'鼠',q094:'番機',q111:'野盗',q119:'野盗',q151:'従者',
  q152:'斥候',q154:'エノ',q155:'護送兵',q167:'守備兵',q185:'追手',
  q186:'砦',q187:'野盗',q191:'衛兵'
};
for(const [quest,scenarios] of Object.entries(routes)) {
  test(quest+' presentation, saves and endings',()=>{
    const seen=new Set();
    let rolesChecked=false;
    for(const path of scenarios) {
      const [end,...choices]=path.split(' '),g=trial(quest,end);
      const pages=[g.state.waiting?.text];
      for(const id of choices) {
        step(g,quest,id,game=>{
          if(!opponents[quest])return;
          const before=projectGame(game).battle.enemies;
          assert.equal(before.length,2);
          assert.ok(before.every(e=>e.sprite && e.name.includes(opponents[quest])),quest);
          assert.doesNotMatch(game.state.battle.log[0],/迷宮獣/);
          checkpoint(game);
          assert.deepEqual(projectGame(game).battle.enemies,before);
          rolesChecked=true;
        });
        pages.push(g.state.waiting?.text);
      }
      assert.equal(g.state.quests[quest].outcome,end,path);
      seen.add(end);
      const story=pages.join(' ');
      if(quest==='q152' && end==='betray'){
        assert.match(story,/失敗と残る/);
        assert.doesNotMatch(story,/怒った|引き受けます/);
        assert.match(data.quests[quest].outcomes[end].text,/報告書を読んだ.*作戦だったと打ち明ける/s);
      }
      if(quest==='q169' && end==='soft')assert.match(story,/旅に.*手紙/s);
      if(quest==='q121' && choices[0]==='fence')assert.match(pages[2],/縛り直した/);
      if(quest==='q123' && end==='all')assert.match(story,/一組が城門.*二組が城門.*最後の一人が門/s);
      if(quest==='q127' && choices[0]==='fight')assert.match(story,/同じ借主の名が浮かんだ/);
      if(quest==='q137' && choices.includes('page'))assert.equal(new Set(pages.slice(1,5)).size,4);
      if(quest==='q186' && end==='local'){
        if(choices.includes('authority'))assert.match(story,/薬の箱は陣地に残す/);
        else assert.match(story,/衛生兵に薬を渡した/);
      }
      if(quest==='q195' && end==='aid')assert.match(story,/一便目の袋を受け取った.*二便目の袋を受け取り/s);
    }
    assert.deepEqual(seen,new Set(Object.keys(data.quests[quest].outcomes)));
    if(opponents[quest])assert.ok(rolesChecked);
  });
}
