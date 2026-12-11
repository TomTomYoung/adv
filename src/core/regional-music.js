import {locationRoot} from './world.js';
import {legacyExpeditionSettlement} from './world-travel.js';

export const regionalTracks={
  explore_border:'国境宿場「石橋を渡る荷車」',
  explore_royal:'旧王領「葦の向こうの砦」',
  explore_salome:'学術都市サロメ「学門坂の時計」'
};

function settlementMusic(travel,id){
  if(id==='oddland_village')return 'explore_royal';
  if(id==='salome')return 'explore_salome';
  if(travel.settlements[id]?.country==='oddland')return 'explore_border';
  return 'exploration';
}

export function fieldMusic(data,state,key){
  const travel=data.worldTravel;
  if(key!=='exploration'||!travel)return key;
  const root=state.mode==='town'?locationRoot(data,state.townLocation):null;
  if(root&&!root.dungeonEntrance){
    const settlement=Object.keys(travel.settlements).find(id=>travel.settlements[id].root===root.id);
    return settlementMusic(travel,settlement);
  }
  const map=root?.dungeonEntrance?.map??state.location?.map;
  const country=travel.mapCountries[map];
  if(!country)return key;
  const legacy=state.worldTravel&&legacyExpeditionSettlement(data,state);
  if(legacy)return settlementMusic(travel,legacy);
  const dungeon=data.maps[map].dungeon;
  if(map==='e2_village_road')return 'explore_royal';
  if(dungeon==='salome_road')return 'explore_salome';
  const owner=travel.dungeonSettlements[dungeon];
  if(owner)return settlementMusic(travel,owner);
  return country==='oddland'||country==='border'?'explore_border':key;
}
