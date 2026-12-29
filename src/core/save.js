import {siteSaveErrors} from './fire-sites.js';
import {validFireState} from './flame.js';
import {validIncidents} from './incidents.js';
import {scaleForDarkness} from './battle-light.js';
import {personalLightErrors} from './personal-lights.js';
import {validBestiaryState} from './bestiary-combat.js';
import {familySaveValid} from './monster-family-field.js';
import {freshWorldTravel,worldTravelSaveErrors} from './world-travel.js';
import {SHIFTING_DUNGEON,shiftingDungeonData,savedShiftingSeed} from './shifting-dungeon.js';
import {acceptedStoryRouteData} from './accepted-story-routes.js';
import {reinforcementRoster} from './battle-reinforcements.js';
import {freshExpedition,expeditionSaveErrors,campTier} from './expedition.js';
import {battleDeparture,migrateFrontlineLifecycle} from './frontline-lifecycle.js';
import {frontlineSaveErrors} from './battle-frontline.js';
import {nextFormation} from './battle-formation.js';
import {gridSaveErrors} from './battle-grid.js';
import {trapsValid} from './battle-traps.js';
import {battleTurnSaveErrors} from './battle-turns.js';
import {scoutingSaveErrors} from './scouting.js';
import {skillProgressErrors} from './skill-levels.js';
import {skillProgressionSaveErrors} from './skill-progression.js';
import {migrateLegacyClassSkills,skillLearningStateErrors} from './skill-learning.js';
import {occurrenceSaveErrors} from './event-occurrence.js';
import {mapChangesErrors} from './map-mutations.js';
import {statusStateErrors} from './status-effects.js';
import {treasureSaveErrors} from './treasures.js';
import {validateEventCheckpoints} from './event-checkpoints.js';
import {battleResultErrors} from './battle-results.js';
import {xpThreshold} from './progression.js';
import {validateDungeonRestrictions} from './dungeon-restrictions.js';
import {collapseKey} from './cell-behaviors.js';
import {validRosterOrder} from './party-order.js';
import {authoredCellLayers} from './cell-layers.js';
import {validateInspections} from './inspection.js';
import {cellEntryId} from './cell-layers.js';
import {validateFieldReactions} from './field-signals.js';
import {castValid,castCueValid,transitionDuration} from './cast.js';
import {validKnightState} from './heavy-bee-knights.js';
import {validMonsterEquipment} from './monster-equipment.js';
import {gearErrors} from './equipment.js';
import {carriedErrors} from './inventory.js';
import {voxelMapState,voxelOccupancyReason,voxelAt,voxelPoint} from './voxels.js';
import {drumStats,drumLimit} from './monster-workshop.js';
import {scaledEnemy,guardCycleLimit} from './enemy.js';
import {freshDungeons,enterDungeon,validateDungeonState,DUNGEON_SYSTEMS,dungeonTile,dungeonBlock,dungeonWaterAccess} from './dungeons.js';
import {storyStateErrors,storyEnding,journeyErrors} from './story.js';
import {atWorldPlace,hasWorldConversation,savedWorldConversation,resolveStoryWorldPlace,storyArrivalEntryId,locationRoot} from './world.js';
import {actorStats,canEquip} from './jobs.js';
import {validateJobState} from './job-validation.js';
import {layersValid} from './feedback-validation.js';
import {isRecord,clone,evaluate} from './expression.js';
import {commandsAt} from './script.js';
import {battleDefinition} from './battle-events.js';
import {freshRecords,snapshotRecords,recordsValid} from './records.js';
import {readSavedScenarioEdition,resolveScenarioEdition,scenarioRevisionError,scenarioSaveRevision} from './scenario-editions.js';
function addScenarioState(save,data){
  const s=save.state;
  for(const id of Object.keys(data.quests))s.quests[id]??={stage:'available',evidence:[],outcome:null};
  s.records=freshRecords(false);
  if(s.battle){
    s.records.battles=1;
    // An old save has no trustworthy pre-save kills. Do not count its dead enemies again.
    s.battle.recordedKills=s.battle.enemies.filter(e=>e.hp===0).map(e=>e.instance);
  }
  for(const [id,q] of Object.entries(s.quests))if(q.stage==='active')s.records.baselines[id]=snapshotRecords(s.records);
}
function keepLegacyRoutes(save,data,migration){
  save.state.stories??={};
  const storyRoutes=save.state.flags.legacyStoryRoutes??={};
  for(const [id,q] of Object.entries(save.state.quests))if(q.stage!=='available'&&data.quests[id]?.story)storyRoutes[id]=true;
  if(!migration.legacyQuestRouting)return;
  const routes=save.state.flags.legacyQuestRoutes??={};
  for(const [id,q] of Object.entries(save.state.quests))if(q.stage==='active'&&data.quests[id]?.model.flowVersion>=2)routes[id]=true;
}
function upgradeStoryRevisions(original,data){
  data=acceptedStoryRouteData(data,original.state);
  if(!isRecord(original.state?.stories))return original;
  const upgrades=[],quests={...data.quests};
  for(const [id,q] of Object.entries(data.quests)){
    const current=original.state.stories[id];
    if(!current||!q.story||(current.revision??1)===(q.story.revision??1))continue;
    const upgrade=q.model.storyUpgrades?.find(u=>u.fromRevision===(current.revision??1)&&u.toRevision===(q.story.revision??1));
    if(!upgrade)continue;
    quests[id]={...q,story:upgrade.previous};upgrades.push({id,q,upgrade});
  }
  if(!upgrades.length)return original;
  // A save may contain several old story revisions. Validate all of their
  // shipped definitions together before adding any fields to a cloned save.
  if(validateSave(original,{...data,quests}).length)return original;
  const save=clone(original);
  for(const {id,q,upgrade} of upgrades){
    for(const change of upgrade.values){
      if(!Object.hasOwn(q.story.registry,change.key))throw Error('移行先に未登録の物語状態があります');
      if(change.when===undefined||evaluate(change.when,save.state))save.state.stories[id].values[change.key]=clone(evaluate(change.value,save.state));
    }
    save.state.stories[id].revision=upgrade.toRevision;
  }
  return save;
}
function preserveKagaribiRoutes(save){
  const s=save.state,visited=id=>Boolean(s.discovered[id]?.length||s.location?.map===id||id==='kagaribi_crossroads'&&s.townLocation==='kagaribi_post');
  const old=s.flags.kagaribi??{},updates={};
  if(visited('kagaribi_crossroads')||s.expedition?.camps.kagaribi_crossroads?.supply)updates.legacyOilRoute=true;
  if(visited('kagaribi_relay')||s.expedition?.camps.kagaribi_relay?.supply)updates.legacySootRoute=true;
  if(visited('kagaribi_f3'))updates.legacyAltarRoute=true;
  const tier=campTier(s);if(tier)updates.legacyShopTier=tier;
  if(Object.keys(updates).length)s.flags.kagaribi={...old,...updates};
  return save;
}
function preserveWaterwayRoutes(save,migration){
  if(migration.waterwayRevision!==1)return save;
  const s=save.state,lower=['region_1_f2','region_1_canal_c','region_1_lower_landing','region_1_canal_d','region_1_gatehouse'];
  if(lower.some(id=>s.discovered[id]?.length||s.location?.map===id)||s.expedition?.camps.water_lower?.supply){
    (s.flags.waterway??={}).dryStairOpen=true;
  }
  return save;
}
function migrateContentSave(original,data){
  if(!isRecord(original))return original;
  if(original.contentVersion===data.game.version)return upgradeStoryRevisions(original,data);
  const migration=data.game.migrations?.[original.contentVersion];if(!migration)return original;
  if(migration.expeditionRevision===1){
    const legacy={...data,expedition:undefined,game:{...data.game,version:original.contentVersion}};
    const previous=migrateSave(original,legacy);
    if(validateSave(previous,legacy).length)return original;
    const save=clone(previous);save.contentVersion=data.game.version;save.state.contentVersion=data.game.version;save.state.expedition=freshExpedition();return preserveWaterwayRoutes(migration.kagaribiRevision?preserveKagaribiRoutes(save):save,migration);
  }
  if(migration.kagaribiRevision===1||migration.waterwayRevision===1||migration.mineRevision===1||migration.gardenRevision===1||migration.workshopRevision===1||migration.waterwayEncountersRevision===1||migration.mineEncountersRevision===1){
    const legacy={...data,game:{...data.game,version:original.contentVersion}};
    const previous=migrateSave(original,legacy);
    if(validateSave(previous,legacy).length)return original;
    const save=clone(previous);save.contentVersion=data.game.version;save.state.contentVersion=data.game.version;
    return preserveWaterwayRoutes(migration.kagaribiRevision===1?preserveKagaribiRoutes(save):save,migration);
  }
  if(migration.environmentRevision){
    // Validate the old version's system membership before adding only the missing state.
    const dungeons=clone(data.dungeons);
    for(const [id,systems] of Object.entries(migration.addedSystems))for(const system of systems)delete dungeons[id].systems[system];
    const legacy={...data,dungeons,game:{...data.game,version:original.contentVersion}};
    if(validateSave(original,legacy).length)return original;
    const save=clone(original),s=save.state;save.contentVersion=data.game.version;s.contentVersion=data.game.version;
    for(const [id,persistent] of Object.entries(s.dungeons.persistent))for(const [system,spec] of Object.entries(data.dungeons[id].systems))if(spec.enabled!==false){
      const implementation=DUNGEON_SYSTEMS[spec.use];
      persistent.systems[system]??=implementation.createPersistent(spec);
      if(s.dungeons.active?.id===id)s.dungeons.active.systems[system]??=implementation.createRun(spec);
    }
    return upgradeStoryRevisions(save,data);
  }
  const oldQuests=Object.fromEntries((migration.quests??Object.keys(data.quests)).map(id=>[id,data.quests[id]]));
  if(migration.dungeonRevision){
    const legacy={...data,game:{...data.game,version:original.contentVersion,dungeonVersion:undefined}};
    if(validateSave(original,legacy).length)return original;
    const save=clone(original);save.contentVersion=data.game.version;save.state.contentVersion=data.game.version;return upgradeStoryRevisions(save,{...data,game:{...data.game,dungeonVersion:undefined}});
  }
  if(migration.scenarioRevision){
    const legacy={...data,quests:oldQuests,game:{...data.game,version:original.contentVersion,dungeonVersion:undefined,storyVersion:undefined,recordVersion:migration.preserveRecords?data.game.recordVersion:undefined}};
    if(validateSave(original,legacy).length)return original;
    const save=clone(original);save.contentVersion=data.game.version;save.state.contentVersion=data.game.version;
    if(!migration.preserveRecords)addScenarioState(save,data);
    keepLegacyRoutes(save,data,migration);return save;
  }
  // Old records must pass their old growth limits before any normalization.
  const legacy={...data,quests:oldQuests,jobs:undefined,game:{...data.game,version:original.contentVersion,dungeonVersion:undefined,storyVersion:undefined,recordVersion:undefined},actors:Object.fromEntries(migration.actors.map(id=>[id,data.actors[id]]))};
  if(validateSave(original,legacy).length)return original;
  const save=clone(original),s=save.state;
  save.contentVersion=data.game.version;s.contentVersion=data.game.version;
  for(const [id,definition] of Object.entries(data.actors)){
    if(!s.actors[id])s.actors[id]={id,hp:definition.stats.hp+data.system.growth.hp*(s.level-1),mp:definition.stats.mp+data.system.growth.mp*(s.level-1),statuses:[],equipment:{}};
    const actor=s.actors[id];
    if(data.jobs){
      actor.job=definition.initialJob;actor.growthHistory={legacy:s.level-1};
      for(const [slot,item] of Object.entries(actor.equipment))if(!canEquip(data,s,id,item)){
        const count=(s.inventory[item]??0)+1;
        if(count>data.system.maxStack)throw new Error(`${data.items[item].name}の袋が満杯のため職業付きセーブへ移行できません。旧版で空きを作ってください。`);
        s.inventory[item]=count;delete actor.equipment[slot];
      }
      const stats=actorStats(data,s,id,false);actor.hp=Math.min(actor.hp,stats.hp);actor.mp=Math.min(actor.mp,stats.mp);
    }
  }
  if(data.jobs&&s.battle){s.battle.buffs=[];s.battle.covers=[];s.battle.analyzed=[];}
  addScenarioState(save,data);
  keepLegacyRoutes(save,data,migration);

  return save;
}
// Preserve accepted routes while applying only declared individual story upgrades.
// VM positions stay intact; settlement geography is migrated by its own step.
function preserveAcceptedQuestRoutes(original,data){
 const previous=data.previousQuestRoutes??{};
 const state=original.state,ids=Object.keys(previous).filter(id=>['active','completed'].includes(state.quests?.[id]?.stage)&&!Object.hasOwn(state.flags?.currentStoryRoutes??{},id)&&!Object.hasOwn(state.flags?.[data.quests[id]?.model.preserveAcceptedStory?'preservedStoryRoutes':'legacyStoryRoutes']??{},id));
 if(!ids.length)return upgradeStoryRevisions(original,data);
 const legacy={...data,quests:{...data.quests,...Object.fromEntries(ids.map(id=>[id,previous[id]]))}};
 // Explicit story revisions may coexist with old accepted routes and the old
 // geography. Validate against both shipped definitions before either change.
 const revised=upgradeStoryRevisions(original,legacy);
 if(validateSave(revised,legacy).length)return original;
 const save=clone(revised);for(const id of ids)(save.state.flags[data.quests[id].model.preserveAcceptedStory?'preservedStoryRoutes':'legacyStoryRoutes']??={})[id]=true;
 return save;
}
function migrateSettlementGeography(original,data){
  const migration=data.settlementMigration;
  if(!migration||original.state?.worldTravel?.version!==migration.previous.worldTravel.version)return original;
  const previous=preserveAcceptedQuestRoutes(original,migration.previous);
  if(validateSave(previous,migration.previous).length)return original;
  const save=clone(previous),state=save.state;
  state.worldTravel.version=data.worldTravel.version;
  for(const settlement of migration.settlements){
    const root=data.worldTravel.settlements[settlement].root;
    const moved=place=>place?.kind==='town'&&locationRoot(data,place.location)?.id===root;
    // A current facility, a completed physical action, or a pending departure
    // proves a visit. Accepting a quest or merely having its definition does not.
    const visited=state.mode==='town'&&locationRoot(data,state.townLocation)?.id===root||Object.entries(state.stories??{}).some(([id,story])=>{
      const definition=data.quests[id]?.story;if(!definition?.worldPlaces)return false;
      const atScene=scene=>moved(definition.worldPlaces[definition.scenes[scene]?.place]);
      if(state.journey?.quest===id&&atScene(state.journey.from))return true;
      return story.events.some(event=>{const action=definition.actions[event];return action&&(action.from.some(atScene)||atScene(action.to));});
    });
    if(visited)state.worldTravel.visited[settlement]=true;
  }
  return save;
}
function migrateTwoHeadedOgres(original,data){
  const isOldOgre = enemy => enemy?.breed === 'ツインヘッドオーガ';
  const enemies = original?.state?.battle?.enemies;
  if (!Array.isArray(enemies) || !enemies.some(isOldOgre)) return original;
  if (enemies.some(enemy => isOldOgre(enemy) && !data.enemies[enemy.id])) {
    data = shiftingDungeonData(data);
  }
  const save = clone(original);
  for (const enemy of save.state.battle.enemies.filter(isOldOgre)) {
    const definition = data.enemies[enemy.id];
    if (definition?.breed !== '黄土オーガ') continue;
    Object.assign(enemy, {name: definition.name, breed: definition.breed, role: definition.role});
    if (definition.classSkill === 'family_ogre_20_quarrel') {
      const rule = enemy.ai?.[0];
      if (rule?.skill === definition.classSkill && rule.target === 'self') rule.target = 'random';
      if (isRecord(enemy.tactics)) {
        delete enemy.tactics.challenged;
        delete enemy.tactics.replies;
      }
    }
  }
  return save;
}

// Only replace a known, shipped action list. Other invalid rules still fail validation.
const previousMonsterAI = {
  soot_beetle: [
    {priority:20,condition:{op:'eq',left:{ref:'self.round'},right:1},skill:'soot_beetle_dust',target:'random'},
    {priority:0,skill:'attack',target:'random'}
  ],
  garden_root_shell: [
    {priority:10,skill:'guard',target:'self',condition:{op:'eq',left:{op:'mod',args:[{ref:'self.round'},2]},right:1}},
    {priority:0,skill:'attack',target:'random'}
  ],
  slime_5_oil: [
    {priority:20,skill:'family_slime_5_oil',target:'random'},
    {priority:0,skill:'attack',target:'random'}
  ]
};
const previousSlimeNames = {
  "slime_5_drop": "しずくスライム",
  "slime_5_mochi": "もちスライム",
  "slime_10_chime": "鈴呑みスライム",
  "slime_10_iron": "砂鉄スライム",
  "slime_10_stones": "石呑みスライム",
  "slime_5_bubble": "泡吹きスライム",
  "slime_15_rubber": "ゴムまりスライム",
  "slime_20_bandage": "包帯スライム",
  "slime_25_strata": "地層スライム",
  "slime_5_sticky": "くっつきスライム",
  "slime_5_berry": "木の実スライム",
  "slime_10_bottle": "瓶詰めスライム",
  "slime_10_wick": "灯芯スライム",
  "slime_15_parasol": "傘スライム",
  "slime_15_thread": "糸引きスライム",
  "slime_15_mirror": "鏡面スライム",
  "slime_15_molt": "抜け殻スライム",
  "slime_20_twins": "双子スライム",
  "slime_20_beads": "こぼれ玉スライム",
  "slime_20_balloon": "風船スライム",
  "slime_20_porter": "壺運びスライム",
  "slime_25_gem": "宝石核スライム",
  "slime_25_pot": "大釜スライム",
  "slime_25_falls": "滝スライム",
  "slime_25_abyss": "底なしスライム"
};
function migrateMonsterActions(save,data){
  const units=save?.state?.battle?.enemies;
  if(!Array.isArray(units))return save;
  let updated;
  for(const [i,u] of units.entries()){
    if(typeof u?.id!=='string')continue;
    const id=data.enemies[u.id]?.species ?? u.id.replace(/^shifting_labyrinth_f[0-9]+_lv[0-9]+_/,'');
    const previous=Object.hasOwn(previousMonsterAI,id) && previousMonsterAI[id];
    const current=data.enemies[id]?.ai;
    const oldRules=previous && current && JSON.stringify(u.ai)===JSON.stringify(previous) && JSON.stringify(current)!==JSON.stringify(previous);
    const t=u?.tactics;
    const oldName=Object.hasOwn(previousSlimeNames,id) && previousSlimeNames[id];
    const levelSuffix=u.id===id?'':' Lv'+u.level;
    const renamed=oldName && u.name===oldName+levelSuffix && data.enemies[id]?.name;
    const oldWax=id==='slime_10_wick'&&t?.phase==='wax';
    const flag=id==='slime_5_sticky'?'stickyUsed':id==='slime_15_molt'?'shedSkinUsed':null;
    const oldGuard=u.rollingShellTurns!==undefined && u.guardTurns===undefined;
    const oldPiper=id==='goblin_5_piper'&&u.levelBand===5&&data.enemies[id]?.levelBand===12;
    if(!renamed && !oldPiper && !oldRules && !oldGuard && !oldWax && !(flag&&t?.spent===true&&t[flag]===undefined))continue;
    updated??=clone(save);
    const unit=updated.state.battle.enemies[i];
    if(renamed)unit.name=renamed+levelSuffix;
    if(oldPiper)unit.levelBand=12;
    if(oldRules)unit.ai=clone(current);
    if(oldGuard){unit.guardTurns=unit.rollingShellTurns;delete unit.rollingShellTurns;}
    if(oldWax){delete unit.tactics.phase;unit.tactics.meltedWax=true;}
    if(flag&&t?.spent===true&&t[flag]===undefined){delete unit.tactics.spent;unit.tactics[flag]=true;}
  }
  return updated??save;
}

function migrateSkillProgression(save,data){
  if(!data.jobProfile?.classProgression||!isRecord(save?.state?.actors)||!Object.values(save.state.actors).some(a=>isRecord(a)&&a.classBattles===undefined))return save;
  const upgraded=clone(save);
  return migrateLegacyClassSkills(data,upgraded.state)?upgraded:save;
}
export function floorsForSave(data,save) {
  const s=save?.state;
  if(data.previousFloors && save?.floorPlan===undefined &&
     (s?.mode==='dungeon'||s?.mode==='town'&&locationRoot(data,s.townLocation)?.dungeonEntrance))
    return data.previousFloors;
  return data;
}

export function migrateSave(original,data){
  data=floorsForSave(data,original);
  original = migrateMonsterActions(migrateTwoHeadedOgres(original,data),data);
  // The old cap allowed excess XP. Validate the previous state before applying
  // the outstanding growth, preserving current HP, MP and in-flight battles.
  if(original?.levelCap===undefined && data.system.maxLevel>30 && isRecord(original?.state?.actors) &&
     Object.values(original.state.actors).some(a=>a?.level===30 && a.xp>=xpThreshold(data,30))){
    const previous={...data,system:{...data.system,maxLevel:30}};
    const old=migrateScenarioSave(original,previous);
    if(validateSave(old,previous).length)return original;
    const upgraded=clone(old);
    for(const actor of Object.values(upgraded.state.actors)){
      while(actor.level<data.system.maxLevel && actor.xp>=xpThreshold(data,actor.level)){
        actor.level++;
        if(data.jobs)actor.growthHistory[actor.job]=(actor.growthHistory[actor.job]??0)+1;
      }
    }
    upgraded.levelCap=data.system.maxLevel;
    return migrateSkillProgression(upgraded,data);
  }
  return migrateSkillProgression(migrateScenarioSave(original,data),data);
}
function migrateScenarioSave(original,data){
  let edition;
  try{edition=readSavedScenarioEdition(original);if(edition!==resolveScenarioEdition(data.scenarioEditions,data.scenarioEdition??'e1'))return original;}catch{return original;}
  if(scenarioRevisionError(original,data))return original;
  // Revision 2 is a new save lineage. Do not reinterpret missing cohorts or
  // world state as the pre-cut e2 format. Later migrations must be explicit.
  if(scenarioSaveRevision(data)>1){
    const saved=preserveAcceptedQuestRoutes(migrateSettlementGeography(original,data),data);
    // In pre-cathedral v2 saves these streets belonged to Hikarigaeri.
    // Being there already proves a visit. Keep every other travel flag intact.
    const s=saved.state,root=data.worldTravel?.settlements.undercity?.root;
    if(root&&s.mode==='town'&&s.worldTravel?.version===data.worldTravel.version&&
       isRecord(s.worldTravel.visited)&&!Object.hasOwn(s.worldTravel.visited,'undercity')&&
       locationRoot(data,s.townLocation)?.id===root){
      const upgraded=clone(saved);upgraded.state.worldTravel.visited.undercity=true;return upgraded;
    }
    return saved;
  }
  if(data.regionalLegacy&&isRecord(original.state.quests)&&data.regionalQuestIds.every(id=>!Object.hasOwn(original.state.quests,id)&&!Object.hasOwn(original.state.stories??{},id))){
    const legacy=data.regionalLegacy,previous=migrateSave(original,legacy);
    if(validateSave(previous,legacy).length)return original;
    const upgraded=clone(previous);
    for(const id of data.regionalQuestIds)upgraded.state.quests[id]={stage:'available',evidence:[],outcome:null};
    return upgraded;
  }
  if(data.worldTravel&&original.state.worldTravel===undefined&&data.worldTravelLegacy){
    const legacy=data.worldTravelLegacy,previous=migrateSave(original,legacy);
    if(validateSave(previous,legacy).length)return original;
    const upgraded=clone(previous);upgraded.state.worldTravel=freshWorldTravel(data);return upgraded;
  }
  let pinned=original;
  if(!Object.hasOwn(original,'scenarioEdition')){pinned=clone(original);pinned.scenarioEdition=edition;pinned.state.scenarioEdition=edition;}
  let migrated=migrateContentSave(pinned,data);
  if(migrated?.contentVersion===data.game.version&&Array.isArray(migrated.state?.members)){
    migrated=clone(migrated);if(migrated.state.partyFormation===undefined)migrated.state.partyFormation=nextFormation(migrated.state.members);
    if(migrated.state.battleModePreference===undefined)migrated.state.battleModePreference='auto';
    if(migrated.state.battle&&migrated.state.battle.mode===undefined)migrated.state.battle.mode='classic';
    migrateFrontlineLifecycle(migrated.state);
    // Only an entirely absent, explicitly shipped cohort can be appended.
    // Validate the old state first: missing old quests or partial new cohorts
    // remain corruption, rather than being silently reset to available.
    for(const {ids} of data.game.questAdditions??[]){
      if(!isRecord(migrated.state.quests)||!ids?.length||!ids.every(id=>data.quests[id]&&!Object.hasOwn(migrated.state.quests,id)&&!Object.hasOwn(migrated.state.stories??{},id)))continue;
      const legacy={...data,quests:Object.fromEntries(Object.entries(data.quests).filter(([id])=>!ids.includes(id)))};
      const upgraded=upgradeStoryRevisions(migrated,legacy);
      if(validateSave(upgraded,legacy).length)continue;
      migrated=clone(upgraded);
      for(const id of ids)migrated.state.quests[id]={stage:'available',evidence:[],outcome:null};
    }
  }
  if(!data.game.dungeonVersion||migrated?.contentVersion!==data.game.version||original?.contentVersion===data.game.version)return migrated;
  if(data.game.migrations?.[original?.contentVersion]?.environmentRevision||data.game.migrations?.[original?.contentVersion]?.expeditionRevision||data.game.migrations?.[original?.contentVersion]?.kagaribiRevision||data.game.migrations?.[original?.contentVersion]?.waterwayRevision||data.game.migrations?.[original?.contentVersion]?.mineRevision||data.game.migrations?.[original?.contentVersion]?.gardenRevision||data.game.migrations?.[original?.contentVersion]?.workshopRevision||data.game.migrations?.[original?.contentVersion]?.waterwayEncountersRevision||data.game.migrations?.[original?.contentVersion]?.mineEncountersRevision)return migrated;
  const save=clone(migrated);save.state.dungeons=freshDungeons();
  if(save.state.mode==='dungeon')enterDungeon({data,state:save.state,notify:()=>{}},save.state.location.map);
  return save;
}
export function validateSave(save,data){
  if(save?.floorPlan!==undefined&&save.floorPlan!==data.floorPlan)return ['未対応の迷宮配置です'];
  data=floorsForSave(data,save);
  const errors=[],fail=s=>errors.push(s),integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  if(!isRecord(save)||save.saveVersion!==1||save.gameId!==data.game.id||save.contentVersion!==data.game.version)return ['作品またはセーブ形式のバージョンが一致しません'];
  const s=save.state;if(!isRecord(s))return ['状態がありません'];
  if(s.dungeons?.persistent?.[SHIFTING_DUNGEON] || s.dungeons?.active?.id===SHIFTING_DUNGEON){
    const seed=savedShiftingSeed(s);
    if(!integer(seed,1,0x7fffffff))return ['生成迷宮の探索シードが不正です'];
    data=shiftingDungeonData(data,seed);
  }
  data=acceptedStoryRouteData(data,s);
  try{if(readSavedScenarioEdition(save)!==resolveScenarioEdition(data.scenarioEditions,data.scenarioEdition??'e1'))return ['記録と読込中のシナリオ版が一致しません'];}catch(error){return [error.message];}
  const revisionError=scenarioRevisionError(save,data);if(revisionError)return [revisionError];
  errors.push(...personalLightErrors(data,s),...siteSaveErrors(s));
  if(!errors.length&&!validFireState(s))errors.push('火と油の記録が不正です');
  if('level' in s||'xp' in s)fail('隊共通経験値の旧形式です');
  if(s.gameId!==data.game.id||s.contentVersion!==data.game.version||s.version!==1)fail('状態のバージョン不正');
  for(const key of ['flags','vars','actors','inventory','quests','objects','events','discovered','presentation'])if(!isRecord(s[key]))fail(`${key}不正`);
  for(const [key,value] of Object.entries(s.events??{}))if(key.startsWith('cell-collapse/')){const match=/^cell-collapse\/([a-z][a-z0-9_]*)\/(\d+),(\d+)$/.exec(key),map=data.maps[match?.[1]],x=Number(match?.[2]),y=Number(match?.[3]);if(!match||!map||key!==collapseKey(map.id,x,y)||value!==1||!authoredCellLayers(data,map,x,y)?.parameters.fragile)fail('崩れたセルの保存記録が不正です');}
  for(const key of ['members','journal','log','vm'])if(!Array.isArray(s[key]))fail(`${key}不正`);
  if(errors.length)return errors;
  const checkPlain=(v,depth=0)=>{
    if(depth>48){fail('入れ子超過');return;}
    if(typeof v==='number'&&!Number.isFinite(v))fail('数値不正');
    if(v&&typeof v==='object')for(const [key,value] of Object.entries(v)){if(['__proto__','constructor','prototype'].includes(key))fail('予約キー不正');checkPlain(value,depth+1);}
  };checkPlain(s);
  errors.push(...worldTravelSaveErrors(data,s),...scoutingSaveErrors(data,s),...skillProgressErrors(data,s),...skillProgressionSaveErrors(data,s),...skillLearningStateErrors(data,s),...occurrenceSaveErrors(data,s),...mapChangesErrors(data,s),...treasureSaveErrors(data,s));
  if(data.game.recordVersion===1&&!recordsValid(s.records,data))fail('戦績状態不正');
  if(data.game.inspectionVersion===1)errors.push(...validateInspections(s,data));
  if(data.game.fieldEventVersion===1)errors.push(...validateFieldReactions(data,s));
  if(!['town','dungeon'].includes(s.mode))fail('モード不正');
  for(const [key,min,max] of [['gold',0,1e9],['steps',0,1e9],['light',0,data.system.lightCapacity],['rng',1,4294967295]])if(!integer(s[key],min,max))fail(`${key}不正`);
  if(s.mode==='dungeon'){
    const l=s.location,m=data.maps[l?.map];
    try{if(!m||!integer(l?.z??0,-32,32)||(m.voxels?(!Number.isSafeInteger(l.z)||Boolean(voxelOccupancyReason(m,voxelMapState(data,s,m),l,{waterAccess:dungeonWaterAccess(data,s)}))):((l?.z??0)!==0||dungeonTile(data,s,m,l?.x,l?.y)!=='.'))||!['north','east','south','west'].includes(l?.facing))fail('位置不正');}catch{fail('位置または地形状態不正');}
  }else if(s.location!==null)fail('町の位置不正');
  const boundEntry=(e,id)=>Object.entries(s.stories??{}).some(([quest,story])=>Object.entries(story?.arrivals??{}).some(([place,binding])=>{
      const point=binding?.point;
      return id===storyArrivalEntryId(quest,place)&&point?.map===e.map&&point.x===e.x&&point.y===e.y&&(point.z??0)===(e.z??0);
    }));
  if(s.fieldEntry!==null){
    const e=s.fieldEntry,m=data.maps[e?.map];
    if(!isRecord(e)||s.mode!=='dungeon'||!m||!integer(e.x,0,m.tiles[0].length-1)||!integer(e.y,0,m.tiles.length-1)||!integer(e.z,-32,32)||!Array.isArray(e.fired)||new Set(e.fired).size!==e.fired.length||e.fired.some(id=>!m.objects.some(o=>o.id===id&&o.trigger==='enter')&&!Object.entries(data.cellEvents??{}).some(([key,event])=>cellEntryId(key)===id&&event.trigger==='enter')&&!boundEntry(e,id)))fail('フィールド入場イベントの記録不正');
  }
  if(s.fieldEntry?.history!==undefined){
    const history=s.fieldEntry.history;
    if(!Array.isArray(history)||history.length>10000)fail('進入イベントの到着履歴不正');
    else for(const e of history){
      const m=data.maps[e?.map];
      if(!isRecord(e)||Object.keys(e).some(k=>!['map','x','y','z','fired'].includes(k))||!m||!integer(e.x,0,m.tiles[0].length-1)||!integer(e.y,0,m.tiles.length-1)||!integer(e.z,-32,32)||!Array.isArray(e.fired)||new Set(e.fired).size!==e.fired.length||e.fired.some(id=>!m.objects.some(o=>o.id===id&&o.trigger==='enter')&&!Object.entries(data.cellEvents??{}).some(([key,event])=>cellEntryId(key)===id&&event.trigger==='enter')&&!boundEntry(e,id)))fail('進入イベントの到着履歴不正');
    }
  }
  if(data.game.world){
    if(s.mode==='town'?!data.locations?.[s.townLocation]:s.townLocation!==null)fail('町ロケーションの参照不正');
    errors.push(...journeyErrors(data,s));
  }
  if(s.presentation.message!==undefined&&(!isRecord(s.presentation.message)||typeof s.presentation.message.text!=='string'||typeof s.presentation.message.speaker!=='string'))fail('メッセージ本文不正');
  if(s.waiting?.type==='choice'&&((s.waiting.text!==undefined&&typeof s.waiting.text!=='string')||(s.waiting.speaker!==undefined&&typeof s.waiting.speaker!=='string')))fail('選択肢の本文不正');
  if(s.presentation.sequence!==undefined&&(!Number.isSafeInteger(s.presentation.sequence)||s.presentation.sequence<1))fail('演出番号不正');
  if(s.presentation.castCue!==undefined&&(!castCueValid(s.presentation.castCue,data)||!Number.isSafeInteger(s.presentation.sequence)||s.presentation.castCue.id>s.presentation.sequence))fail('人物切替演出不正');
  if(s.presentation.cast!==undefined&&!castValid(s.presentation.cast,data))fail('人物演出不正');
  for(const message of [s.presentation.message,s.waiting])if(message?.speakerId!==undefined&&(typeof message.speakerId!=='string'||!Object.hasOwn(data.characters,message.speakerId)))fail('発話人物不正');
  if(!layersValid(s.presentation.layers))fail('画面レイヤー不正');
  if(s.members.length<1||s.members.length>data.system.maxParty||new Set(s.members).size!==s.members.length||s.members.some(id=>!data.actors[id]))fail('隊員不正');
  if(!validRosterOrder(data,s))fail('酒場の並び順不正');
  if(Object.keys(s.actors).some(id=>!Object.hasOwn(data.actors,id)))fail('未知の隊員状態');
  for(const [id,definition] of Object.entries(data.actors)){
    const actor=s.actors[id];if(!isRecord(actor)||!isRecord(actor.equipment)||!Array.isArray(actor.statuses)){fail('隊員状態不正');continue;}
    if(!integer(actor.level,1,data.system.maxLevel)||!integer(actor.xp,0,1e9)||actor.xp<xpThreshold(data,actor.level-1)||actor.level<data.system.maxLevel&&actor.xp>=xpThreshold(data,actor.level))fail('個人レベル・経験値不正');
    let stats;
    try{stats=actorStats(data,s,id,false);}catch{fail('職業または能力不正');continue;}
    for(const [slot,itemId] of Object.entries(actor.equipment)){const item=data.items[itemId];if(!item||item.slot!==slot)fail('装備不正');}
    errors.push(...statusStateErrors(data,actor));
    if(actor.id!==id||!integer(actor.hp,0,stats.hp)||!integer(actor.mp,0,stats.mp)||actor.statuses.some(x=>!data.statuses[x]))fail('HP・MP・状態異常不正');
  }
  errors.push(...gearErrors(data,s),...carriedErrors(data,s),...validateJobState(data,s),...battleTurnSaveErrors(s),...gridSaveErrors(s),...frontlineSaveErrors(s,data));
  for(const [id,count] of Object.entries(s.inventory))if(!data.items[id]||!integer(count,0,data.system.maxStack))fail('所持品不正');
  for(const [id,q] of Object.entries(data.quests)){
    if(q.model?.preserveAcceptedRoute){
      const current=s.flags.currentStoryRoutes?.[id],legacy=s.flags.legacyStoryRoutes?.[id],stage=s.quests[id]?.stage;
      if(q.model.preserveAcceptedStory){
        const preserved=s.flags.preservedStoryRoutes?.[id],prefix=q.model.currentStoryScriptPrefix;
        if(stage==='available'?(current!==undefined||preserved!==undefined||legacy!==undefined):!((current===true&&preserved===undefined&&legacy===undefined)||(preserved===true&&current===undefined)))fail('依頼の採用経路が不正です');
        if(s.vm.some(frame=>typeof frame.script==='string'&&frame.script.startsWith(id+'.')&&(preserved===true?frame.script.startsWith(prefix):!frame.script.startsWith(prefix))))fail('旧物語と新しい経路の命令列が混在しています');
        const resume=s.flags.questResume?.[id];
        if(typeof resume==='string'&&(preserved===true?resume.startsWith(prefix):!resume.startsWith(prefix)))fail('旧物語と新しい経路の再開先が混在しています');
      }else{
        if(stage==='available'?(current!==undefined||legacy!==undefined):!((current===true&&legacy===undefined)||(legacy===true&&current===undefined)))fail('依頼の採用経路が不正です');
        if(legacy===true&&s.stories?.[id])fail('旧経路と新しい物語状態が混在しています');
      }
    }
    const qs=s.quests[id];if(!isRecord(qs)||!['available','active','completed'].includes(qs.stage)||!Array.isArray(qs.evidence)){fail('依頼状態不正');continue;}
    if(data.game.recordVersion===1&&qs.stage==='active'&&!s.records?.baselines?.[id])fail('受注時の戦績がありません');
    const evidenceKeys=q.locations.filter(loc=>loc.role!=='decision').map(loc=>loc.role);
    if(qs.evidence.some(e=>!evidenceKeys.includes(e))||new Set(qs.evidence).size!==qs.evidence.length)fail('証拠不正');
    if(qs.stage==='completed'?!q.outcomes[qs.outcome]:qs.outcome!==null)fail('結末不正');
  }
  if(data.game.storyVersion===1){
    if(!isRecord(s.stories))fail('物語状態不正');
    else for(const [id,story] of Object.entries(s.stories)){
      const def=data.quests[id]?.story;
      if(!def){fail('不明な物語状態');continue;}
      try{errors.push(...storyStateErrors(def,story,s,id,{scene:s.quests[id]?.stage==='active',world:true,legacyWorld:true,data}));}catch{fail('物語状態不正');}
      if(def.worldPlaces&&s.waiting&&hasWorldConversation(data,s,id)&&!atWorldPlace(s,resolveStoryWorldPlace(def,story,def.scenes[story.scene]?.place))&&!savedWorldConversation(data,s,id))fail('会話と実際の現在地が一致しません');
    }
    for(const [id,q] of Object.entries(data.quests))if(q.story&&s.quests[id]?.stage==='completed'&&!s.flags.legacyStoryRoutes?.[id])try{storyEnding({data,state:s},id,s.quests[id].outcome);}catch{fail('物語の結末条件不正');}
  }
  if(s.trackedQuest!==null&&!data.quests[s.trackedQuest])fail('追跡依頼不正');
  for(const [id,cells] of Object.entries(s.discovered)){const map=data.maps[id];if(!map||!Array.isArray(cells)||cells.some(c=>typeof c!=='string'||!(map.voxels?/^\d+,\d+,-?\d+$/:/^\d+,\d+$/).test(c)||map.voxels&&voxelAt(map,null,voxelPoint(c))===null))fail('地図不正');}
  if(s.vm.length>32)fail('スタック超過');
  if(!integer(s.nextScope,1,1e9))fail('スクリプトスコープ不正');
  for(const frame of s.vm){try{if(!isRecord(frame)||!Array.isArray(frame.path)||!isRecord(frame.local)||!integer(frame.scope,1,s.nextScope-1)||typeof frame.branch!=='boolean'||frame.path.some(p=>typeof p!=='string'&&!Number.isInteger(p))||frame.path.some(p=>['__proto__','constructor','prototype'].includes(p)))throw Error();const commands=commandsAt(data,frame);if(!integer(frame.index,0,commands.length))throw Error();}catch{fail('スクリプト位置不正');}}
  if(s.waiting!==null){
    if(!isRecord(s.waiting)||!['text','choice','battle','command','battle_result','presentation','incident'].includes(s.waiting.type))fail('待機状態不正');
    else if(s.waiting.type==='text'&&(!s.vm.length||typeof s.waiting.text!=='string'||typeof s.waiting.speaker!=='string'))fail('会話不正');
    else if(s.waiting.type==='presentation'){
      try{
        const w=s.waiting,f=s.vm.at(-1),c=commandsAt(data,f)[f.index-1];
        const kind=c.op==='wait'?'wait':['scene.cast','scene.cast.clear'].includes(c.op)&&c.transition?.wait?'cast':c.op==='effect.play'&&c.wait?'effect':null;
        const duration=kind==='wait'?c.duration:kind==='cast'?transitionDuration(c.transition):c.delay!==undefined?c.delay+data.effects[c.effect]?.duration:null;
        if(kind==='effect'&&(w.duration<data.effects[c.effect]?.duration||w.duration>5000+data.effects[c.effect]?.duration))fail('効果の待機時間不正');
        if(!kind||w.kind!==kind||w.id!==s.presentation.sequence||!integer(w.id,1,Number.MAX_SAFE_INTEGER)||!integer(w.duration,1,15000)||duration!==null&&w.duration!==duration||Object.keys(w).some(k=>!['type','kind','id','duration'].includes(k)))fail('演出待機位置不正');
      }catch{fail('演出待機位置不正');}
    }
    else if(s.waiting.type==='command'){
      const w=s.waiting;
      if(s.vm.length||s.battle||!['interact','inspect','retreat','portable','environment','result'].includes(w.command)||(w.command!=='result'&&s.mode!=='dungeon')||(w.target!==undefined&&typeof w.target!=='string')||(!['result','retreat'].includes(w.command)&&typeof w.origin!=='string')||(w.command==='result'&&typeof w.text!=='string')||Object.keys(w).some(k=>!['type','command','target','text','origin'].includes(k)))fail('コマンドの確認状態不正');
    }
    else if(s.waiting.type==='choice'){try{const f=s.vm.at(-1),c=commandsAt(data,f)[s.waiting.index];if(c?.op!=='choice'||f.index!==s.waiting.index+1)fail('選択肢位置不正');}catch{fail('選択肢不正');}}
  }
  errors.push(...battleResultErrors(data,s));
  if((s.battle?.traps!==undefined||s.battle?.cocoonSaved!==undefined||s.battle?.trapExpenses!==undefined) && !trapsValid(data,s))fail('戦闘罠の設置状態不正');
  if(s.battle!==null){
    const b=s.battle,e=data.encounters[b?.encounter],roster=reinforcementRoster(e,b?.reinforcements,b?.round,data.enemies);
    if(!isRecord(b)||!e||!Array.isArray(b.enemies)||!roster||b.enemies.length!==roster.length||!Array.isArray(b.acted)||!Array.isArray(b.guards)||!Array.isArray(b.log)||!integer(b.round,1,1e6)){fail('戦闘状態不正');}
    else{
      if(b.departures!==undefined){
        const units=new Map([...s.members.map(id=>['actor:'+id,s.actors[id]]),...b.enemies.map(u=>['enemy:'+u?.instance,u])]);
        if(b.mode!=='classic'||!isRecord(b.departures)||Object.entries(b.departures).some(([id,reason])=>{
          const u=units.get(id);
          return !u||!['skill','defeated','shrink'].includes(reason)||
            reason==='shrink'&&(u.instance||u.hp!==0)||reason==='defeated'&&(!u.instance||u.hp!==0);
        }))fail('戦闘離脱の記録不正');
      }
      if(!familySaveValid(data,s))fail('魔物職種の戦闘状態不正');
      if(b.enemies.some(unit=>!validKnightState(s,unit)))fail('重装蜂騎士の戦闘状態不正');
      if(!validMonsterEquipment(data,s))fail('魔物の戦闘装備・所持品の所在不正');
      if(!validBestiaryState(data,s))fail('魔物の習性状態不正');
      if(b.reinforcements&&b.enemies.filter(u=>u?.hp>0&&!u.mirrorOf&&!battleDeparture(b,`enemy:${u.instance}`)).length>Math.max(5,e.enemies.length))fail('増援戦の生存数超過');
      if(b.pacedExperience!==undefined&&(b.pacedExperience!==true||!data.encounters[b.encounter]?.progression))fail('経験値設定不正');
      if(b.unlit!==undefined&&b.unlit!==true||b.fieldDoused!==undefined&&b.fieldDoused!==true||b.shadePending!==undefined&&b.shadePending!==true||b.shadowThrough!==undefined&&b.shadowThrough!==b.round)fail('戦闘中の灯火状態が不正です');
      if(b.enemyScale!==undefined&&(!Number.isFinite(b.enemyScale)||b.enemyScale<.1||b.enemyScale>5))fail('敵の環境倍率不正');
      if(data.game.recordVersion===1&&(!Array.isArray(b.recordedKills)||new Set(b.recordedKills).size!==b.recordedKills.length||b.recordedKills.some(id=>!b.enemies.some(e=>e?.instance===id&&(e.hp===0||b.mode==='frontline'||battleDeparture(b,'enemy:'+id))))))fail('撃破記録不正');
      if(new Set(b.acted).size!==b.acted.length||new Set(b.guards).size!==b.guards.length||b.acted.some(id=>!s.members.includes(id))||b.guards.some(id=>!s.members.includes(id)))fail('行動済み隊員不正');
      for(const enemy of b.enemies){
        if(enemy?.reviveRound!==undefined||enemy?.sealed!==undefined){
          const def=data.enemies[enemy.id];
          if(!def?.habits?.includes('bone_revival')||enemy.hp!==0||
             (enemy.sealed!==undefined ? enemy.sealed!==true||enemy.reviveRound!==undefined :
              !integer(enemy.reviveRound,1,b.round+3)||b.recordedKills?.includes(enemy.instance)||battleDeparture(b,'enemy:'+enemy.instance)))fail('仮死・鎮魂状態不正');
        }
        if(enemy?.guardTurns!==undefined && !integer(enemy.guardTurns,1,guardCycleLimit(data.enemies[enemy.id]?.ai)??2))fail('連続防御の手番数不正');
        if(enemy?.rollingShellRound!==undefined && !integer(enemy.rollingShellRound,1,b.round))fail('転がり甲羅の割り込み巡不正');
      }
      b.enemies.forEach((enemy,i)=>{if(Array.isArray(enemy?.statuses))errors.push(...statusStateErrors(data,enemy));const def=scaledEnemy(data.enemies[roster[i]],i,b.enemyScale??1);
        if(enemy?.barbSpent!==undefined && (enemy.barbSpent!==true || !def.ai.some(r=>r.skill==='colony_barb')))fail('返し針の使用状態不正');
        if (enemy?.drumStacks !== undefined) {
          if (!integer(enemy.drumStacks,1,drumLimit) || !b.enemies.some(u=>u!==enemy && data.enemies[u?.id]?.classSkill==='family_orc_5_drummer')) fail('骨太鼓の段階不正');
          else def.stats=drumStats(def.stats,enemy.drumStacks);
        }
        if(b.unlit)scaleForDarkness(def,true);
        if(Boolean(enemy?.darkBoost)!==Boolean(def.darkBoost))fail('暗所の能力補正が一致しません');
        if (enemy?.forgedBy !== undefined && !b.enemies.some(u=>u!==enemy && u?.instance===enemy.forgedBy && data.enemies[u?.id]?.classSkill==='family_orc_10_smith') ||
            enemy?.forgeRound !== undefined && (!enemy.forgedBy || !integer(enemy.forgeRound,1,b.round))) fail('鍛冶強化の状態不正');
        if(!isRecord(enemy)||enemy.id!==def.id||enemy.frontlineDefeat!==def.frontlineDefeat||enemy.instance!==`enemy_${i}`||JSON.stringify(enemy.stats)!==JSON.stringify(def.stats)||JSON.stringify(enemy.resist)!==JSON.stringify(def.resist)||JSON.stringify(enemy.ai)!==JSON.stringify(def.ai)||JSON.stringify(enemy.rewards)!==JSON.stringify(def.rewards)||!integer(enemy.hp,0,def.stats.hp)||!integer(enemy.mp,0,def.stats.mp)||!Array.isArray(enemy.statuses)||enemy.statuses.some(x=>!data.statuses[x]))fail('敵状態不正');});
      const c=b.continuations;
      if(!isRecord(c))fail('戦闘継続不正');
      else if(c.frame){try{const cmd=commandsAt(data,c.frame)[c.index];if(cmd?.op!=='battle.start'||cmd.encounter!==b.encounter||c.win!=='on_win'||c.lose!=='on_lose'||c.escape!=='on_escape')throw Error();}catch{fail('戦闘継続不正');}}
    }
    try{
      const definition=battleDefinition(data,b),events=definition?.events??[];
      if(!Array.isArray(b.firedEvents)||new Set(b.firedEvents).size!==b.firedEvents.length||b.firedEvents.some(id=>!events.some(e=>e.id===id)))fail('戦闘イベントの実行記録不正');
      if(b.pendingResult!==null&&!['win','lose','escape','repel'].includes(b.pendingResult))fail('戦闘終了待ち不正');
      if(b.event){
        const a=b.event,event=events[a.index],frame=s.vm[a.depth],c=b.continuations;
        if((a.phase==='before_end')!==(b.pendingResult!==null))fail('戦闘イベントの終了待ち不整合');
        if(!event||event.id!==a.id||!b.firedEvents.includes(a.id)||!event.triggers.includes(a.phase)||!integer(a.depth,1,s.vm.length-1)||!frame||frame.script!==c.frame.script||JSON.stringify(frame.path)!==JSON.stringify([...c.frame.path,c.index,'events',a.index,'commands'])||!['text','choice','presentation'].includes(s.waiting?.type))fail('戦闘イベントの継続位置不正');
      }else if(s.waiting?.type!=='battle'||b.pendingResult!==null)fail('戦闘待機不正');
    }catch{fail('戦闘イベント状態不正');}
  }else if(s.waiting?.type==='battle')fail('戦闘がありません');
  if(s.vm.length&&!s.waiting)fail('待機位置がありません');
  if(s.flags.questResume!==undefined){
    if(!isRecord(s.flags.questResume))fail('依頼の再開経路が不正です');
    else for(const [id,resume] of Object.entries(s.flags.questResume)){
      const q=data.quests[id];if(!q){fail('依頼の再開経路が不正です');continue;}
      if(resume===null)continue;
      const route=q.model.interruptionRoutes?.find(r=>r.resume===resume);
      if(!route||s.quests[id].stage!=='active'){fail('依頼の再開経路が不正です');continue;}
      const scene=data.scripts[route.from].commands.find(c=>c.op==='story.scene'||c.op==='set'&&c.target.endsWith('.node'));
      if(scene&&(scene.op==='story.scene'?s.stories[id]?.scene!==scene.scene:evaluate({ref:scene.target},s)!==scene.value))fail('依頼の再開場面が一致しません');
    }
  }
  if (!validIncidents(data,s)) fail('突発イベントの探索記録が不正です');
  errors.push(...expeditionSaveErrors(data,s),...validateDungeonState(data,s),...validateDungeonRestrictions(data,s),...validateEventCheckpoints(data,s));
  return [...new Set(errors)];
}
