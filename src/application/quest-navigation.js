import {questDungeonIds} from '../core/quest-reception.js';
import {nextQuestPlace,questEntryPlan,trackedTownPath} from '../core/quest-navigation.js';
import {atWorldPlace,locationRoot,localPlaceName} from '../core/world.js';

export function projectQuestNavigation(data,state,q){
  const place=nextQuestPlace(data,state,q.id),plan=questEntryPlan(data,state,q.id);
  const dungeonIds=questDungeonIds(data,q);
  let destination=null;
  if(place){
    if(place.kind==='town')destination={...place,name:data.locations[place.location].name,label:data.locations[place.location].name};
    else{
      const dungeon=data.dungeons[place.dungeon],map=data.maps[place.map];
      destination={...place,name:dungeon.name,mapName:map.name,floor:map.floor,label:`${dungeon.name} / ${map.name} (${place.x}, ${place.y}${place.z===undefined?'':`, 高さ${place.z}`})`};
    }
    const entrance=place.kind==='town'?locationRoot(data,place.location)?.dungeonEntrance:null;
    const story=state.stories[q.id],bound=story?.arrivals?.[q.story?.scenes[story?.scene]?.place];
    const automatic=state.journey?.quest===q.id||Boolean(bound)||q.events?.some(e=>e.id===place.event&&e.trigger==='enter');
    destination.atPlace=atWorldPlace(state,place);
    destination.hint=destination.atPlace?(automatic?'このセルへの進入でイベントが始まる。':place.kind==='town'?'この施設で話を聞く。':'このセルで調べる。'):place.kind==='town'?'町の施設を移動して、この場所へ向かう。':state.location?.map===place.map?(automatic?'指定セルを踏むとイベントが始まる。':'地図を確認し、イベント地点まで歩いて調べる。'):state.mode==='town'?'迷宮の入口に入り、イベント地点まで探索する。':'入口や階段を使い、イベントのあるマップへ向かう。';
    // Underground boards can commission work at surface districts. Keep the
    // original destinations and point the player back through the cathedral.
    if(place.kind==='town'&&data.worldTravel?.settlements.undercity&&
       locationRoot(data,state.townLocation)?.id===data.worldTravel.settlements.undercity.root&&
       locationRoot(data,place.location)?.id===data.game.world.townRoot){
      destination.label='灯帰り・'+destination.name;
      destination.hint='地下街の配達屋の辻か赤壺の市場から水礼大聖堂に入り、1Fの階段で篝火広場へ戻る。';
    }
    if(entrance)destination.hint=destination.atPlace?'詰所内で話を続ける。':`${data.maps[entrance.map].name} (${entrance.x}, ${entrance.y})の戸口で調べ、詰所に入る。${data.locations[place.location].parent?'受付から留置室前へ進む。':''}`;
  }
  const townShortcut=state.trackedQuest===q.id&&trackedTownPath(data,state,q.id,place).length?(data.locations[place.location].name.startsWith('灯帰り')?localPlaceName(data.locations[place.location]):data.locations[place.location].name):null;
  return {destination,townShortcut,dungeonIds,dungeonNames:dungeonIds.map(id=>data.dungeons[id].name),entryDungeon:plan.place?.kind==='dungeon'?plan.place.dungeon:null,entryDungeonName:data.dungeons[plan.place?.dungeon]?.name,canEnter:plan.ok,entryReason:plan.reason};
}
