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

const townAmbience={
  oddland_market:'ambience_market', e2_market:'ambience_market', library_market:'ambience_market',
  e2_canal_night_market:'ambience_market', e2_q115_market:'ambience_market',
  e2_canal_quarter:'ambience_canal', e2_canal_bridgehead:'ambience_canal',
  e2_archive:'ambience_archive', e2_stacks:'ambience_archive', pilgrim_archive:'ambience_archive',
  royal_archive:'ambience_archive', observatory_archive:'ambience_archive', e2_pillar_archive:'ambience_archive',
  e2_crown_archive:'ambience_archive', library_registry:'ambience_archive',
  library_copy_room:'ambience_archive', library_joint:'ambience_archive',
  royal_shipyard:'ambience_workshop', observatory_workshop:'ambience_workshop', e2_q101_bench:'ambience_workshop',
  e2_q105_shop:'ambience_workshop', e2_q109_bench:'ambience_workshop', e2_canal_forge:'ambience_workshop',
  e2_q124_entry:'ambience_workshop', e2_q128_district:'ambience_workshop', e2_q198_entry:'ambience_workshop',
  e2_q198_carve:'ambience_workshop', machine_hammer:'ambience_workshop',
  e2_two_graves_cemetery:'ambience_graveyard', e2_q117_grave:'ambience_graveyard'
};

const mapAmbience={
  e2_trade_corridor:'ambience_border', e2_trade_refuge:'ambience_border', e2_border_customs:'ambience_border',
  region_1_canal_a:'ambience_canal', region_1_canal_b:'ambience_canal',
  region_1_canal_c:'ambience_canal', region_1_canal_d:'ambience_canal', e2_salome_canal:'ambience_canal',
  e2_royal_lakeshore:'ambience_lakeshore', e2_royal_island:'ambience_lakeshore',
  region_5_f1:'ambience_archive', region_5_f2:'ambience_archive', e2_burnt_library:'ambience_archive',
  e2_salome_cemetery:'ambience_graveyard'
};

export function fieldAmbience(data,state){
  if(state.battle||state.battleResult||(state.presentation&&state.presentation.music!=='exploration'))return null;
  if(state.mode==='town'&&data.locations?.[state.townLocation])return townAmbience[state.townLocation]??null;
  const map=state.location?.map;
  if(state.mode==='dungeon'&&data.maps?.[map])return mapAmbience[map]??null;
  return null;
}
