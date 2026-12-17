import {storyCast} from '../core/cast.js';
import {atWorldPlace,resolveStoryWorldPlace} from '../core/world.js';

// The discharge wall belongs to the quest, not to the switchboards on this floor.
// In particular, arriving at the scene called "repaired" precedes the final repair.
function wiring(engine,dialog){
  const {data,state}=engine;
  const story=state.stories?.q077,record=state.quests?.q077;
  if(!story||state.scenarioEdition!=='e2'||state.journey||state.flags.legacyStoryRoutes?.q077)return;
  const place=resolveStoryWorldPlace(data.quests.q077.story,story,'entry');
  if(place?.kind!=='dungeon'||!atWorldPlace(state,place))return;
  const active=record?.stage==='active',complete=record?.stage==='completed';
  if(active){
    const {quest,scene}=storyCast(engine);
    if(quest?.id!=='q077'||scene?.place!=='entry')return;
  }else if(!complete||dialog)return;
  const v=story.values;
  let mode='fault',label='漏電中';
  if(complete&&v.repaired){mode='fixed';label='絶縁済み・通電';}
  else if(complete&&v.fenced){mode='fenced';label='柵で隔離・通電';}
  else if(complete&&v.cosmeticOnly){mode='scraped';label='表面のみ処置';}
  else if(v.outage){mode='outage';label=v.lampsDelivered?'停電・修理待ち':'停電中';}
  return {kind:'wiring',name:'放電壁',mode,label,live:!v.outage};
}

// The quest valves track districts independently of the four air stations.
function districtValves(engine){
  const {state}=engine;
  if(state.scenarioEdition!=='e2'||state.journey||state.flags.legacyStoryRoutes?.q070)return;
  const {quest,scene}=storyCast(engine);
  if(quest?.id!=='q070'||!scene)return;
  const story=state.stories.q070,place=resolveStoryWorldPlace(quest.story,story,scene.place);
  if(place?.kind!=='dungeon'||!atWorldPlace(state,place))return;
  const v=story.values;
  const names={entry:'制御台',outer:'外郭',store:'倉',core:'中枢'};
  const name=names[scene.place];
  if(!name)return;
  const valves=[v.outer,v.store,v.core],count=valves.filter(Boolean).length;
  const salvage=story.scene==='salvage'&&v.relicAt==='store';
  const label=salvage?'遺物・回収前':`${name}・${count}/3`;
  return {kind:'valves',name:'沈没城の区画弁',label,mode:salvage?'salvage':scene.place,valves,evacuated:v.evacuated};
}

export function projectFieldMachinery(engine,systems,dialog){
  const {state}=engine;
  if(state.mode!=='dungeon'||state.battle||state.battleResult||dialog?.scene?.backdrop)return;
  const air=systems.find(s=>s.kind==='air_supply');
  if(air){
    const valves=districtValves(engine);
    if(valves)return valves;
    if(dialog?.scene||dialog?.fieldScene)return;
    return air.cards.find(c=>c.machine)?.machine;
  }
  const grid=systems.find(s=>s.kind==='power_grid');
  if(!grid)return;
  const wall=wiring(engine,dialog);
  if(wall)return wall;
  if(dialog?.scene||dialog?.fieldScene)return;
  return grid.cards.find(c=>c.machine)?.machine;
}
