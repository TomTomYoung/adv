import {rareItems} from './rare-lamps.js';
import {lightingItems} from './oil-catalog.js';
import {expandDungeonFloors} from './floor-expansion.js';
import {applyQuestReception} from './quest-reception.js';
import {buildInspectionDetails} from './inspection-details.js';
import {buildIncidents} from './incidents.js';
import {applyEditionTwoCopy} from './edition-two-copy.js';
import {floorEncounterGroups} from './encounter-groups.js';
import {shiftingDungeonData} from './shifting-dungeon.js';
import {applyEditionGeography} from './edition-geography.js';
import {projectQuestObjects} from './quest-events.js';
import {LEGACY_SCENARIO_EDITIONS,resolveScenarioEdition,scenarioSaveRevision} from './scenario-editions.js';
import { validateContent } from './validation.js';
import {readContentJson} from './read-content-json.js';

async function readBatch(entries, load) {
  const results = new Array(entries.length);
  const queue = entries.entries();
  let stopped = false;
  async function worker() {
    for (const [index, entry] of queue) {
      try {
        results[index] = await load(entry);
      } catch (error) {
        // Discard queued reads. The other workers can finish their in-flight requests.
        stopped = true;
        throw error;
      }
      if (stopped) break;
    }
  }
  await Promise.all(Array.from({length: Math.min(8, entries.length)}, worker));
  return results;
}

export async function loadContent(read = readContentJson, {edition='e1'}={}) {
  const game = await read('data/game.json');
  const data = {game, maps:{}, quests:{}, scripts:{}};
  const merge = (dest, source, label) => {
    for(const [key,value] of Object.entries(source)) {
      if(Object.hasOwn(dest,key)) throw new Error(`${label} ID重複: ${key}`);
      dest[key]=value;
    }
  };
  const paths = [...Object.entries(game.files.databases).map(([type,path])=>({type,path})), ...game.files.maps.map(path=>({type:'map',path})), ...game.files.quests.map(path=>({type:'quest',path})), ...game.files.scripts.map(path=>({type:'script',path}))];
  const docs = await readBatch(paths,async entry=>({...entry,value:await read(entry.path)}));
  const catalogDocument=docs.find(doc=>doc.type==='scenarioEditions');
  const catalog=catalogDocument?catalogDocument.value:structuredClone(LEGACY_SCENARIO_EDITIONS);
  data.scenarioEdition=resolveScenarioEdition(catalog,edition);data.scenarioEditions=catalog;
  const baseQuests=new Set(docs.filter(doc=>doc.type==='quest').map(doc=>doc.value.id));
  const overrides=await readBatch(Object.entries(catalog.editions[data.scenarioEdition].questOverrides),async([id,path])=>{
    if(!baseQuests.has(id))throw Error(`シナリオ差替え元の依頼がありません: ${id}`);
    const quest=await read(path);
    if(!quest||quest.id!==id)throw Error(`シナリオ差替え先の依頼IDが一致しません: ${id}`);
    return [id,quest];
  });
  const selectedQuests=new Map(overrides);
  for(const {type,value} of docs) {
    if(type==='map') {
      if(value.objects.some(o=>o.quest))throw Error(`${value.id}: クエスト専用objectはクエストJSONに定義してください`);
      merge(data.maps,{[value.id]:value},type);
    }
    else if(type==='quest') {
      const quest=selectedQuests.get(value.id)??value;
      if(quest.model?.preserveAcceptedRoute){
        if(!quest.story||value.story&&!quest.model.preserveAcceptedStory)throw Error('旧物語の保持には明示した定義が必要です。');
        if(quest.model.preserveAcceptedStory){
          const prefix=quest.model.currentStoryScriptPrefix;
          if(!value.story||value.story.worldPlaces||typeof prefix!=='string'||!prefix.startsWith(value.id+'.')||!quest.model.entryScript.startsWith(prefix)||Object.keys(value.scripts).some(id=>id.startsWith(prefix)))throw Error('旧物語と新しい経路のスクリプトを分離してください。');
          for(const [id,script] of Object.entries(value.scripts))if(JSON.stringify(script)!==JSON.stringify(quest.scripts[id]))throw Error('受注済み物語の命令列が変更されています: '+id);
        }
        (data.previousQuestRoutes??={})[value.id]=value;
      }
      merge(data.quests,{[quest.id]:quest},type);merge(data.scripts,quest.scripts,'script');
    }
    else if(type==='script') merge(data.scripts,value.scripts,type);
    else data[type]=value;
  }
  const addBundle=async additionsPath=>{
    const additions=await read(additionsPath);
    if(additions?.schemaVersion!==1||!Array.isArray(additions.quests)||!additions.quests.length||!additions.locations||!additions.characters)throw Error('シナリオ版の追加定義が不正です。');
    for(const key of Object.keys(additions))if(!['schemaVersion','quests','locations','characters','regions'].includes(key))throw Error(`未対応の追加定義: ${key}`);
    if(!Array.isArray(additions.regions))throw Error('追加地域の一覧が不正です。');
    data.regions=[...data.regions];
    for(const region of additions.regions){if(!Number.isInteger(region.id)||region.id<1||data.regions.some(r=>r.id===region.id))throw Error('追加地域のID重複または不正');data.regions.push(region);}
    merge(data.locations,additions.locations,'location');merge(data.characters,additions.characters,'character');
    const ids=[];
    for(const quest of additions.quests){
      if(!quest||typeof quest.id!=='string')throw Error('追加依頼のIDが不正です。');
      merge(data.quests,{[quest.id]:quest},'quest');merge(data.scripts,quest.scripts,'script');ids.push(quest.id);
    }
    if(data.questOrder)data.questOrder={...data.questOrder,ids:[...data.questOrder.ids,...ids]};
    data.game={...data.game,subtitle:`${Object.keys(data.quests).length}の依頼と、帰還の記録`,questAdditions:[...(data.game.questAdditions??[]),{ids}]};
    return ids;
  };
  const additionsPath=catalog.editions[data.scenarioEdition].additions;
  if(additionsPath)await addBundle(additionsPath);
  const geography=catalog.editions[data.scenarioEdition].geography;
  if(geography){
    const legacy=scenarioSaveRevision(data)===1?structuredClone(data):null;if(legacy)projectQuestObjects(legacy);
    await applyEditionGeography(data,await read(geography));
    if(legacy)data.worldTravelLegacy=legacy;
  }
  const regional=catalog.editions[data.scenarioEdition].regionalAdditions;
  if(regional){
    if(!data.worldTravel)throw Error('地域依頼には版別地理が必要です。');
    const legacy=scenarioSaveRevision(data)===1?structuredClone(data):null;if(legacy)projectQuestObjects(legacy);
    const ids=await addBundle(regional);
    for(const id of ids){const q=data.quests[id];if(!Object.hasOwn(data.worldTravel.settlements,q.settlement))throw Error('地域依頼の受付拠点が不正です。');data.worldTravel.questSettlements[id]=q.settlement;}
    if(legacy)data.regionalLegacy=legacy;data.regionalQuestIds=ids;
  }
  const upgrade=catalog.editions[data.scenarioEdition].geographyUpgrade;
  if(upgrade){
    // Keep the shipped geography for full validation of pre-relocation saves.
    // Only maps need a deep copy: quest projection appends their objects below.
    const previous={...data,maps:structuredClone(data.maps),quests:{...data.quests},locations:{...data.locations},dungeons:{...data.dungeons},scripts:{...data.scripts}};
    // A relocated quest may place events on maps introduced by this upgrade.
    // The old geography must validate its shipped event route instead.
    for(const [id,quest] of Object.entries(previous.quests))if(data.previousQuestRoutes?.[id]&&quest.events.some(event=>event.points?.some(point=>!previous.maps[point.map])))previous.quests[id]=data.previousQuestRoutes[id];
    projectQuestObjects(previous);
    await applyEditionGeography(data,await read(upgrade));
    // The local board is part of the geography. Keep the shipped quest and its
    // event scripts unchanged in the previous catalog for in-flight saves.
    for(const [id,desk] of Object.entries(data.worldTravel.questDesks??{})){
      if(!Object.hasOwn(data.quests,id))throw Error('受付に対応する依頼がありません: '+id);
      data.quests[id]={...data.quests[id],receptionLocations:[desk]};
    }
    for(const id of data.regionalQuestIds??[])data.worldTravel.questSettlements[id]=data.quests[id].settlement;
    if(previous.worldTravel?.version!==1||data.worldTravel?.version!==2)throw Error('未対応の地理更新です。');
    data.settlementMigration={previous,settlements:Object.entries(data.worldTravel.settlements).filter(([id,s])=>!previous.worldTravel.settlements[id]&&previous.locations[s.root]).map(([id])=>id)};
  }
  data.items={...data.items,...lightingItems,...rareItems};
  // The landing is shared by both editions, whose geography patches have distinct fingerprints.
  const waterway=data.dungeons?.region_1;
  if(waterway?.maps.includes('region_1_landing')&&!waterway.hazards?.some(h=>h.id==='landing_pipe')){
    (waterway.hazards??=[]).push({id:'landing_pipe',name:'荷揚げ場の漏水',kind:'water_leak',points:[{map:'region_1_landing',x:5,y:3}],condition:true});
  }
  for (const map of Object.values(data.maps)) Object.assign(map, floorEncounterGroups(data, map));
  projectQuestObjects(data);
  const errors=validateContent(data);
  if(errors.length) throw new Error(`シナリオ検証エラー\n${errors.join('\n')}`);
  return data;
}

// Preserve the archived source catalogs used by save migrations and authoring
// tools. Both game entry points use the same corrected edition-two manuscript.
export async function loadStoryContent(read, options) {
  const data = await loadContent(read, options);
  if (data.scenarioEdition === 'e2') {
    for (const [id, original] of Object.entries(data.quests)) {
      const quest = applyEditionTwoCopy(structuredClone(original));
      data.quests[id] = quest;
      Object.assign(data.scripts, quest.scripts);
    }
  }
  return data;
}

// The shipped game includes procedural destinations in addition to authored maps.
export async function loadPlayableContent(read = readContentJson, options) {
  const [data,rows,details] = await Promise.all([
    loadStoryContent(read,options),read('data/incidents.json'),read('data/inspection-details.json')
  ]);
  applyQuestReception(data);
  function withDiscoveries(floors) {
    const incidents=buildIncidents(floors,rows);
    return {...floors,incidents,inspectionDetails:buildInspectionDetails(floors,incidents.sites,details)};
  }
  // A pre-expansion expedition has width-indexed incident rolls, and may be
  // suspended in a conversation or a generated floor. Finish it on its map.
  return shiftingDungeonData({...withDiscoveries(expandDungeonFloors(data)),previousFloors:withDiscoveries(data)});
}
