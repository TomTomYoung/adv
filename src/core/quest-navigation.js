import {departureSettlementReason} from './world-travel.js';
import {acceptedStoryRouteData} from './accepted-story-routes.js';
import {clone} from './expression.js';
import {townLocation,dungeonInterior,locationRoot,atWorldPlace,resolveStoryWorldPlace,storyJourneyPlaces} from './world.js';

// Resolve the pending physical event, without advancing a script or choosing a branch.
export function nextQuestPlaces(data,state,id){
  data=acceptedStoryRouteData(data,state);
  if(typeof id!=='string'||!Object.hasOwn(data.quests,id))return [];
  const q=data.quests[id],progress=state.quests[id];
  if(!q||!progress||progress.stage==='completed')return [];
  if(q.story?.worldPlaces&&!state.flags.legacyStoryRoutes?.[id]){
    const journey=state.journey?.quest===id?state.journey:null,story=state.stories[id];
    if(journey)return clone(storyJourneyPlaces(q.story,story,journey.action));
    const place=resolveStoryWorldPlace(q.story,story,q.story.scenes[story?.scene??'entry']?.place);
    return place?[clone(place)]:[];
  }
  // Stories without worldPlaces are still resumed through their placed event hub.
  const clues=(q.model.flowVersion??0)<2||state.flags.legacyQuestRoutes?.[id];
  const pending=clues?q.locations.find(p=>p.role.startsWith('clue_')&&!progress.evidence.includes(p.role)):null;
  const point=pending??q.locations.find(p=>p.role==='decision');
  return point?[{kind:'dungeon',...clone(point),dungeon:data.maps[point.map]?.dungeon}]:[];
}
export function nextQuestPlace(data,state,id){
  const places=nextQuestPlaces(data,state,id);
  return places.find(place=>atWorldPlace(state,place))??places[0]??null;
}

// Follow only the streets beneath the current square or the accepting board.
// A quest shortcut cannot cross a settlement boundary or skip a dungeon.
export function trackedTownPath(data,state,id,place=nextQuestPlace(data,state,id)){
  const start=state.townLocation,home=data.game.world?.townRoot;
  if(!start||state.mode!=='town'||state.trackedQuest!==id||
     state.quests[id]?.stage!=='active'||place?.kind!=='town')return [];
  const atSquare=start===home&&data.locations[home]?.localName;
  if(!atSquare&&start!==data.worldTravel?.questDesks?.[id])return [];
  const path=[];let location=data.locations[place.location];
  while(location?.parent&&location.id!==start){
    path.unshift(location.id);location=data.locations[location.parent];
  }
  return location?.id===start?path:[];
}

function townDepartureReason(data,state,id){
  if(!data.dungeons[id])return '行き先の迷宮が見つからない。';
  if(state.waiting||state.battle)return '会話・戦闘を終えてから出発する。';
  if(state.mode!=='town'||dungeonInterior(data,state))return '現在の迷宮から町へ戻ってから出発する。';
  return departureSettlementReason(data,state,id);
}

export function dungeonEntryReason(data,state,id){
  const reason=townDepartureReason(data,state,id);if(reason)return reason;
  if(data.game.world&&!townLocation(data,state)?.dungeons?.includes(id)){
    const gates=Object.values(data.locations).filter(l=>l.dungeons?.includes(id));
    return gates.length?`${gates.map(l=>l.localName??l.name).join('・')}から出発できる。`:'この場所からは出発できない。';
  }
  return '';
}

export function questEntryPlan(data,state,id){
  const destination=nextQuestPlace(data,state,id),entrance=destination?.kind==='town'?locationRoot(data,destination.location)?.dungeonEntrance:null;
  const place=entrance?{kind:'dungeon',...entrance}:destination;
  let reason='';
  if(state.quests[id]?.stage!=='active')reason='受注中の依頼を選ぶ。';
  else if(!place)reason='次のイベントの場所が未定義。';
  else if(place.kind==='town')reason=`次のイベントは${data.locations[place.location]?.name??place.location}にある。`;
  // The quest shortcut includes the trip to the entrance from any town facility.
  else if(data.worldTravel?.mapRegistrations[place.map]&&!data.worldTravel.dungeonSettlements[place.dungeon])reason='地下関所または街道の出入口から、目的地まで歩いてください。';
  else if(data.worldTravel?.questDesks?.[id])reason=dungeonEntryReason(data,state,place.dungeon);
  else reason=townDepartureReason(data,state,place.dungeon);
  return {ok:!reason,reason,place};
}
