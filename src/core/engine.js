import {tickSites} from './fire-sites.js';
import {rareEvidence} from './rare-lamps.js';
import {fireAction} from './oil-actions.js';
import {routeEvidence} from './oil-sources.js';
import {kit,onArrival,walkFire,encounterModifier,oilPool} from './flame.js';
import {questLockReason} from './quest-reception.js';
import {tryIncident,newIncidents,chooseIncident} from './incidents.js';
import {initLamps,publishLamps,settleLampStock,burnLamps,addLampCopies,actOnLamp,lampItemName} from './personal-lights.js';
import {recoverMonsterLoot} from './monster-equipment.js';
import {SHIFTING_DUNGEON,shiftingDungeonData,savedShiftingSeed} from './shifting-dungeon.js';
import {freshWorldTravel,rememberDeparture,returnLocation,crossWorldRoute,publicSupply,rideShuttle,questReceptionReason,departureSettlementReason} from './world-travel.js';
import {craftWeapon} from './expedition-workshop.js';
import {acceptedRouteSource,acceptedStoryRouteData} from './accepted-story-routes.js';
import {freshExpedition,expeditionAction,buySkill,travelCheckpoint,campSafe,addGems} from './expedition.js';
import {rememberOil,restoreOil,balanceOil,managesOil} from './expedition-oil.js';
import {setFrontFormation,syncFrontFormation,restorePartyRanks} from './battle-frontline.js';
import {syncFamilyBattle} from './monster-family-field.js';
import {updateBattleLight} from './battle-light.js';
import {stepBattle} from './battle.js';
import {floorBattlePool,battleModes,playerBattleMode,gridBattleEnabled,frontlineBattleEnabled} from './battle-modes.js';
import {resumeFrontlineAsClassic} from './frontline-lifecycle.js';
import {resumeGridAsClassic} from './battle-grid.js';
import {nextFormation,setFormation} from './battle-formation.js';
import {syncSkillGrowth} from './skill-levels.js';
import {recordWeaponUse} from './skill-progression.js';
import {learnAfterAction} from './skill-learning.js';
import {oilStepSaved,expireOilSaving,clearExpeditionTrip} from './expedition-field.js';
import {advanceCampRoute} from './camp-route.js';
import {stepScouting,returnRecon,clearScoutingTrip,camouflageRate,expireScoutingEffects} from './scouting.js';
import {ignitionReason} from './fire-hazards.js';
import {treasurePlan} from './treasures.js';
import {removeStatus,tickStatuses,applyStatusClock,fieldItemUser,clearWaterWardConflicts} from './status-effects.js';
import {rollbackEventCheckpoints} from './event-checkpoints.js';
import {edgeBetween} from './edge-layers.js';
import {dungeonRestrictionReason} from './dungeon-restrictions.js';
import {reorderParty} from './party-order.js';
import {collapseAfterLeaving} from './cell-behaviors.js';
import {canInteractAt} from './event-interaction.js';
import {finishInspection} from './inspection.js';
import {openPlayerCommand,advanceCommand,chooseCommand} from './player-commands.js';
import {freshGear,initialActorEquipment,addGear,equipGear,unequipGear} from './equipment.js';
import {applyLegacyStartingEquipment,SHARED_BAG,validHolder,holderName,heldCount,moveHolding,settleHoldings,purchasePlan,transferPlan,equipmentPlan} from './inventory.js';
import {connectionMove} from './systems/map-connections.js';
import {compartmentBlocked} from './systems/compartment-water.js';
import {voxelMapState,voxelAt,voxelKey,faceRules,voxelOccupancyReason,enterVoxelMap} from './voxels.js';
import {freshDungeons,enterDungeon,leaveDungeon,stepDungeon,dungeonReplacesLight,dungeonUseItem,dungeonDanger,dungeonEncounter,dungeonAction,dungeonTile,dungeonBlock,dungeonEffectActive,dungeonAbilityReason,dungeonWaterAccess,dungeonCell} from './dungeons.js';
import {setPortableFire} from './systems/fire-network.js';
import {openQuestEvent,objectVisible,objectBlocks} from './quest-events.js';
import {storyEnding,resumeWorldStory,encounterStoryJourney} from './story.js';
import {townRoot,townLocation,syncWorldStories,restoreWorldConversations,locationRoot,dungeonInterior,interiorEntrances} from './world.js';
import {questEntryPlan,trackedTownPath} from './quest-navigation.js';
import {processFieldEvents,recordFieldEntry} from './field-events.js';
import {freshFieldReactions,signalFieldChange} from './field-signals.js';
import {freshRecords,snapshotRecords} from './records.js';
import {clone,evaluate,getPath,setPath,random} from './expression.js';
import {startBattle,endBattle,battleAction,continuePreemptive} from './battle.js';
import {runScript,advanceScript,chooseOption,pump,finishPresentation} from './script.js';
import {validateSave,migrateSave,floorsForSave} from './save.js';
import {freshFeedback,beginFeedback,playCue} from './feedback.js';
import {actorStats,initializeJob,knownSkills,changeJob,fieldAction,partyEffect,purchasePrice} from './jobs.js';
import {awardExperience} from './progression.js';
import {advanceBattleResult} from './battle-results.js';
import {useFieldSkill} from './field-skills.js';
import {resolveScenarioEdition,scenarioSaveRevision} from './scenario-editions.js';
export const DIRECTIONS=['north','east','south','west'];
export const DELTAS=[[0,-1],[1,0],[0,1],[-1,0]];

export class GameEngine {
  constructor(data, seed = 20260909) {
    this.data=data;this.feedback=freshFeedback();
    this.state={version:1,gameId:data.game.id,contentVersion:data.game.version,scenarioEdition:resolveScenarioEdition(data.scenarioEditions,data.scenarioEdition??'e1'),gear:freshGear(),rng:(seed>>>0)||1,mode:'town',location:null,townLocation:townRoot(data)??null,journey:null,flags:{},vars:{},stories:{},records:freshRecords(),gold:data.game.initial.gold,battleResult:null,steps:0,light:data.system.lightCapacity,members:clone(data.game.initial.members),actors:{},inventory:clone(data.game.initial.inventory),quests:{},objects:{},events:{},discovered:{},journal:[],log:[],vm:[],waiting:null,battle:null,trackedQuest:null,ending:null,presentation:{background:'corridor',music:'exploration'},notice:''};
    if(scenarioSaveRevision(data)>1)this.state.scenarioRevision=scenarioSaveRevision(data);
    for(const [item,count] of Object.entries(this.state.inventory))if(data.items[item]?.slot)addGear(this.state,item,count);
    for(const actor of Object.values(data.actors)) this.state.actors[actor.id]={id:actor.id,level:1,xp:0,hp:actor.stats.hp,mp:actor.stats.mp,statuses:[],equipment:initialActorEquipment(data,this.state,actor)};
    this.state.partyFormation=nextFormation(this.state.members);this.state.battleModePreference=playerBattleMode(data);
    this.state.carried={};initLamps(data,this.state);
    if(data.expedition)this.state.expedition=freshExpedition();
    if(data.worldTravel)this.state.worldTravel=freshWorldTravel(data);
    if(data.jobs)for(const actor of Object.values(this.state.actors)){initializeJob(data,actor);const stats=actorStats(data,this.state,actor.id,false);actor.hp=stats.hp;actor.mp=stats.mp;}
    for(const quest of Object.values(data.quests)) this.state.quests[quest.id]={stage:'available',evidence:[],outcome:null};
    if(data.game.dungeonVersion)this.state.dungeons=freshDungeons();
    this.state.nextScope=1;
    this.state.fieldEntry=null;
    this.state.inspections={};
    this.state.inspectionActive=null;
    this.state.fieldReactions=freshFieldReactions();
    this.state.dungeonRestrictions=[];
    this.state.eventCheckpoints=[];
    this.run(data.game.startScript);
  }
  cue(id,targets){playCue(this,id,targets);}
  eventCue(event,targets){this.cue(this.data.presentation?.bindings.events[event],targets);}
  context(extra={}) {
    const {data,state}=this;
    return {...state,local:state.vm.at(-1)?.local??{},
      get leaderStats(){return state.members.length?actorStats(data,state,state.members[0],false):{};},...extra};
  }
  value(value,extra={}) {return evaluate(value,this.context(extra));}
  random(){return random(this.state);}
  log(text){this.state.log.push(String(text));this.state.log=this.state.log.slice(-80);}
  notify(text){this.state.notice=text;this.log(text);}
  run(id,args={}){runScript(this,id,args);}
  stats(id) {return actorStats(this.data,this.state,id);}
  skills(id) {return knownSkills(this.data,this.state,id);}
  changeJob(id,job) {return changeJob(this,id,job);}
  jobAction(id,ability,target) {return fieldAction(this,id,ability,target);}
  partyEffect(key,neutral=1,mode='min') {return partyEffect(this.data,this.state,key,neutral,mode);}
  price(price) {return purchasePrice(this.data,this.state,price);}
  trapContext() {
    return this.state.vm.some(f=>this.data.maps[f.local?.args?.map]?.objects.some(o=>o.id===f.local?.args?.object&&o.kind==='trap'));
  }
  healAll(ratio=1) {
    for(const id of this.state.members){const actor=this.state.actors[id],stats=this.stats(id);actor.hp=Math.max(actor.hp,Math.ceil(stats.hp*ratio));actor.mp=Math.max(actor.mp,Math.ceil(stats.mp*ratio));removeStatus(actor);}
  }
  award(gold,xp,recipients){
    this.state.gold=Math.max(0,Math.min(1e9,this.state.gold+gold));
    const levels=awardExperience(this,xp,recipients);
    for(const row of levels)this.log(`${this.data.actors[row.actor].name}はレベル${row.level}になった。`);
    return levels;
  }
  unlocked(quest){return !questLockReason(this,quest);}
  give(item,count){
    if(!this.data.items[item]) throw new Error(`不明な道具: ${item}`);
    const next=(this.state.inventory[item]??0)+count;
    if(next<0) throw new Error('所持数が足りません');
    const capped=Math.min(this.data.system.maxStack,next);if(this.data.items[item].slot)addGear(this.state,item,capped-(this.state.inventory[item]??0));
    addLampCopies(this.data,this.state,item,capped-(this.state.inventory[item]??0));
    this.state.inventory[item]=capped;
    if(count>0)balanceOil(this.data,this.state);
    if(!this.dispatching)settleHoldings(this.data,this.state);
  }
  accept(id){
    const q=this.data.quests[id];if(!Object.hasOwn(this.data.quests,id))return false;
    const qs=this.state.quests[id];if(qs.stage==='completed')return false;
    const reception=qs.stage==='available'&&questReceptionReason(this.data,this.state,id);if(reception){this.notify(reception);return false;}
    const lock=questLockReason(this,q);if(lock){this.notify(lock);return false;}
    if(qs.stage==='available'){this.state.records.baselines[id]=snapshotRecords(this.state.records);if(q.model?.preserveAcceptedRoute)(this.state.flags.currentStoryRoutes??={})[id]=true;}
    qs.stage='active';this.state.trackedQuest=id;
    this.notify(`依頼「${q.title}」を手帳に記しました。`);return true;
  }
  complete(id,outcome){
    const q=this.data.quests[id],qs=this.state.quests[id];
    if(qs.stage!=='active')throw new Error(`受注していない依頼です: ${id}`);
    const ending=storyEnding(this,id,outcome);if(!ending)throw new Error(`不明な結末: ${id}/${outcome}`);
    if(ending.requires!==undefined&&!this.value(ending.requires))throw new Error(`結末の条件を満たしていません: ${id}/${outcome}`);
    qs.stage='completed';qs.outcome=outcome;
    if(this.state.flags.questResume?.[id])this.state.flags.questResume[id]=null;
    this.state.vars.completed=(this.state.vars.completed??0)+1;
    const key=`region_${q.region}`;this.state.vars[key]=(this.state.vars[key]??0)+1;
    this.award(ending.gold,ending.xp);addGems(this.state,ending.gems??0);this.eventCue('complete');
    this.state.journal.push({quest:id,title:q.title,type:'outcome',text:ending.text});
    this.notify(`依頼完了：${q.title} / ${ending.label}（${ending.gold}G・${ending.xp}EXP${ending.gems?`・技能宝石${ending.gems}`:''}）`);
  }
  evidence(id,key,text){
    const qs=this.state.quests[id];if(qs.stage!=='active')return;
    if(!qs.evidence.includes(key)){qs.evidence.push(key);this.state.journal.push({quest:id,title:this.data.quests[id].title,type:'evidence',key,text});}
  }
  map(){return this.data.maps[this.state.location?.map];}
  objectState(object){return this.state.objects[`${this.map().id}/${object.id}`]??object.initialState??'ready';}
  objectAt(x,y,z=this.state.location?.z??0){return this.map()?.objects.filter(o=>o.x===x&&o.y===y&&(o.z??0)===z)??[];}
  walkable(map,x,y,z=map?.id===this.state.location?.map?(this.state.location.z??0):0){
    if(compartmentBlocked(this.data,this.state,map?.id))return false;
    if(map?.voxels){const terrain=voxelMapState(this.data,this.state,map);if(voxelOccupancyReason(map,terrain,{x,y,z},{waterAccess:dungeonWaterAccess(this.data,this.state)}))return false;return !map.objects.some(o=>o.x===x&&o.y===y&&(o.z??0)===z&&objectBlocks(this.state,map,o));}
    if(z!==0)return false;
    if(!map||y<0||y>=map.tiles.length||x<0||x>=map.tiles[0].length||dungeonTile(this.data,this.state,map,x,y)!=='.'||dungeonBlock(this.data,this.state,map,x,y))return false;
    return !map.objects.some(o=>o.x===x&&o.y===y&&objectBlocks(this.state,map,o));
  }
  reveal(radius=this.partyEffect('revealRadius',1,'max')){
    const loc=this.state.location;if(!loc)return;
    const seen=new Set(this.state.discovered[loc.map]??[]),map=this.map();
    for(let y=loc.y-radius;y<=loc.y+radius;y++)for(let x=loc.x-radius;x<=loc.x+radius;x++)if(y>=0&&y<map.tiles.length&&x>=0&&x<map.tiles[0].length)seen.add(map.voxels?`${x},${y},${loc.z??0}`:`${x},${y}`);
    this.state.discovered[loc.map]=[...seen];
  }
  teleport(mapId,x,y,facing='north',z=0,continueEntry=false){
    const from=this.state.location;
    const freshLayout=this.data.maps[mapId]?.dungeon===SHIFTING_DUNGEON && this.state.dungeons?.active?.id!==SHIFTING_DUNGEON;
    let destination=this.data;
    if(freshLayout){
      // Alternating widths guarantee a different footprint even if the random bits repeat.
      const parity=1-savedShiftingSeed(this.state)%2;
      const seed=(globalThis.crypto.getRandomValues(new Uint32Array(1))[0] & 0x7ffffffe) + parity || 2;
      destination=acceptedStoryRouteData(shiftingDungeonData(acceptedRouteSource(this.data),seed),this.state);
      if(mapId===destination.dungeons[SHIFTING_DUNGEON].entries.main.map && x===1 && y===1)facing=destination.maps[mapId].entrance.facing;
    }
    const map=destination.maps[mapId];if(!this.walkable(map,x,y,z))throw new Error(`移動できない座標: ${mapId} ${x},${y}`);
    rememberDeparture(this.data,this.state);
    rememberOil(this.data,this.state);
    if(this.state.scouting?.recon?.map!==mapId)returnRecon(this);
    collapseAfterLeaving(this,this.state.location,{map:mapId,x,y});
    this.eventCue(this.state.mode==='town'?'enter':'stairs');
    if(this.state.dungeons?.active&&!this.data.dungeons[this.state.dungeons.active.id]?.maps.includes(mapId))leaveDungeon(this);
    if(freshLayout){
      this.data=destination;
      for(const id of destination.dungeons[SHIFTING_DUNGEON].maps)delete this.state.discovered[id];
    }
    this.state.mode='dungeon';this.state.townLocation=null;this.state.location={map:mapId,x,y,facing,...(map.voxels?{z}: {})};enterDungeon(this,mapId);
    if (this.data.incidents?.sites[mapId]) this.state.dungeons.incidents??=newIncidents();
    if(freshLayout)this.state.dungeons.persistent[SHIFTING_DUNGEON].layoutSeed=destination.shiftingLayoutSeed;
    onArrival(this.state,from);
    restoreOil(this.data,this.state);publishLamps(this.data,this.state);enterVoxelMap(this.data,this.state,map);this.reveal();syncWorldStories(this);
    this.state.presentation.background=map.background;this.state.presentation.music=map.music;
    recordFieldEntry(this.state,continueEntry);
    signalFieldChange(this.data,this.state,'enter');
  }
  returnTown(emergency=false,quiet=false){
    const reason=dungeonRestrictionReason(this.state,emergency?'return_mark':'return');
    if(reason){this.notify(reason);return false;}
    this.#arriveTown(emergency,quiet);return true;
  }
  arriveSettlement(location){this.#arriveTown(false,false,location);}
  #arriveTown(emergency=false,quiet=false,location=returnLocation(this.data,this.state)){
    recoverMonsterLoot(this);
    clearScoutingTrip(this);clearExpeditionTrip(this.state);
    collapseAfterLeaving(this,this.state.location,null);
    rememberOil(this.data,this.state);leaveDungeon(this);
    if (this.state.dungeons) delete this.state.dungeons.incidents;
    if (this.nextFloors && !locationRoot(this.nextFloors,location)?.dungeonEntrance) {
      const current=shiftingDungeonData(this.nextFloors,savedShiftingSeed(this.state));
      this.data=acceptedStoryRouteData(current,this.state);
      this.nextFloors=null;
    }
    if(!quiet)this.eventCue('return');
    if(emergency){const cost=Math.ceil(this.state.gold*this.data.system.retreatGoldRate*this.partyEffect('retreatCost'));this.state.gold-=cost;this.notify(`帰還印で脱出した。救援費 ${cost}G。依頼と手掛かりは維持される。`);}
    if(this.state.firecraft)this.state.firecraft.trip={};
    this.state.mode='town';this.state.townLocation=location??null;this.state.location=null;this.state.battle=null;this.state.presentation.music='exploration';this.state.presentation.background=townLocation(this.data,this.state)?.background??'corridor';syncWorldStories(this);
    this.state.fieldEntry=null;
    this.state.fieldReactions=freshFieldReactions();
  }
  // Defeat rescue is forced recovery. Roll back unfinished event checkpoints
  // before synchronizing the party to its rescued location.
  defeat(){
    const rolledBack=rollbackEventCheckpoints(this);
    delete this.state.presentation.cast;delete this.state.presentation.castCue;delete this.state.presentation.message;
    this.state.gold=Math.floor(this.state.gold*(1-this.data.system.defeatGoldRate));
    this.state.vm=[];this.state.waiting=null;this.state.battleResult=null;this.#arriveTown(false,true);this.eventCue('defeat');this.healAll(this.data.system.recoveryRatio);
    this.notify('隊は救助されました。所持金の一部を救援費に充て、町で目覚めました。依頼は再挑戦できます。');
    return rolledBack;
  }
  move(direction){
    if(this.state.mode!=='dungeon'||this.state.waiting)return false;
    const loc=this.state.location,face=DIRECTIONS.indexOf(loc.facing);
    if(direction==='left'||direction==='right'){loc.facing=DIRECTIONS[(face+(direction==='left'?3:1))%4];syncWorldStories(this);return true;}
    const moveOffset={forward:0,back:2,strafe_left:3,strafe_right:1}[direction];
    if(moveOffset===undefined)return false;
    const moveFace=(face+moveOffset)%4,[dx,dy]=DELTAS[moveFace],x=loc.x+dx,y=loc.y+dy;
    const connection=connectionMove(this.data,this.state,DIRECTIONS[moveFace]);
    if(connection)return dungeonAction(this,connection);
    const map=this.map(),point={x,y,z:loc.z??0};
    if(map.voxels){const terrain=voxelMapState(this.data,this.state,map),reason=voxelOccupancyReason(map,terrain,point,{waterAccess:dungeonWaterAccess(this.data,this.state)})||(!faceRules(map,terrain,loc,point).passage?'境界の壁が閉じています。':'');if(reason){this.notify(reason);this.eventCue('bump');return false;}}
    if(!map.voxels&&edgeBetween(this.data,map,loc,point,this.state)?.passage==='#'){this.notify('境界が通行を妨げている。');this.eventCue('bump');return false;}
    if(!this.walkable(map,x,y,point.z)){this.notify(dungeonBlock(this.data,this.state,map,x,y)??'ここへは通行できません。正面を調べてください。');this.eventCue('bump');return false;}
    const moved=this.finishMove(point);let expected=point;
    // Every slide crosses real cells and runs the usual entry / battle pipeline.
    for(let remaining=map.tiles.length+map.tiles[0].length;moved&&remaining>0;remaining--){
      const current=this.state.location;if(this.state.mode!=='dungeon'||current?.map!==map.id||current.x!==expected.x||current.y!==expected.y||this.state.waiting||this.state.battle||this.state.vm.length||this.state.fieldEntry?.fired.length||!dungeonCell(this.data,this.state,map,current.x,current.y)?.parameters.slippery)break;
      if(connectionMove(this.data,this.state,null))break;
      const next={x:current.x+dx,y:current.y+dy};if(!this.walkable(map,next.x,next.y)||edgeBetween(this.data,map,current,next,this.state)?.passage==='#')break;this.finishMove(next);expected=next;
    }
    return moved;
  }
  finishMove(point){
    const effects=this.state.scouting?.effects,oilSaving=this.state.expedition?.oilSaving;
    try{
    const loc=this.state.location,{x,y}=point,z=point.z??0;
    const from={...loc};collapseAfterLeaving(this,from,{...loc,x,y});loc.x=x;loc.y=y;if(this.map().voxels)loc.z=z;syncWorldStories(this);this.state.steps++;walkFire(this.state,from);tickSites(this);this.eventCue('step');advanceCampRoute(this.state);if(!dungeonReplacesLight(this.data,this.state)&&!oilStepSaved(this)){
      if(this.state.personalLights)burnLamps(this);else this.state.light=Math.max(0,this.state.light-1);
    }this.reveal();
    for(const id of this.state.members){const actor=this.state.actors[id];if(actor.hp<=0)continue;const max=this.stats(id);for(const status of actor.statuses)applyStatusClock(this.data,this.state,actor,status,'steps',max,{lethal:false});}
    if(this.state.members.some(id=>this.state.actors[id].statuses.some(status=>['poison','virulent_poison','curse_poison','hollow_curse'].includes(status))))this.eventCue('field_poison');
    for(const id of this.state.members)if(this.state.actors[id].hp>0)tickStatuses(this.data,this.state,this.state.actors[id],'steps');
    stepScouting(this);
    recordFieldEntry(this.state);
    stepDungeon(this,{from,to:{...loc}});
    if(this.state.mode==='dungeon'&&this.state.location===loc)signalFieldChange(this.data,this.state,'enter','move','light');
    if(this.state.waiting||this.state.battle)return true;
    if(this.state.mode!=='dungeon'||loc.map!==from.map||loc.x!==x||loc.y!==y||(loc.z??0)!==z)return true;
    if(processFieldEvents(this))return true;
    if(dungeonDanger(this))return true;
    const map=this.map(),environment=dungeonEncounter(this.data,this.state);
    if(!campSafe(this.data,this.state)&&!dungeonCell(this.data,this.state,map,x,y)?.parameters.safe&&!this.objectAt(x,y).some(o=>o.safe) && this.state.steps%this.data.system.encounterCheckSteps===0 && this.random()<Math.min(1,(environment.encounterRate??(map.encounterRate+(this.state.light===0?this.data.system.darkEncounterBonus:0)))*this.partyEffect('encounterRate')*environment.rate*camouflageRate(this.state)*encounterModifier(this.state))){
      let encounter=map.encounter;
      const pool=environment.encounterPool??oilPool(this.data,this.state,floorBattlePool(this.data,this.state,map),encounter);
      if(!environment.encounter&&pool?.length===0)return true;
      if(pool?.length){let roll=this.random()*pool.reduce((sum,e)=>sum+e.weight,0);encounter=pool.at(-1).encounter;for(const entry of pool){roll-=entry.weight;if(roll<0){encounter=entry.encounter;break;}}}
      encounter=environment.encounter??encounter;
      if(map.dungeon==='region_4'&&!environment.encounter){
        const t=kit(this.state).trip;
        if(t.forecast?.[map.id]&&pool?.some(r=>r.encounter===t.forecast[map.id]))encounter=t.forecast[map.id];
        if(t.forecast)delete t.forecast[map.id];
        const count=t.nextFight??={};count[map.id]=(count[map.id]??0)+1;
      }
      if(!encounterStoryJourney(this,encounter))this.startBattle(encounter,{win:[],escape:[],lose:[]},{enemyScale:environment.enemyScale,normal:true});
    } else if (this.data.incidents) {
      tryIncident(this,dungeonCell(this.data,this.state,map,x,y));
    }
    return true;
    }finally{expireScoutingEffects(this,effects);expireOilSaving(this.state,oilSaving);}
  }
  interactionObjects(){return this.triggerCandidates('interact');}
  nearbyObjects(){
    const loc=this.state.location;if(!loc)return [];
    return this.map().objects.filter(o=>canInteractAt(this.data,this.state,{map:loc.map,...o}));
  }
  triggerCandidates(kind){
    const loc=this.state.location;if(!loc)return [];
    const [dx,dy]=DELTAS[DIRECTIONS.indexOf(loc.facing)];
    const at=this.objectAt(loc.x,loc.y),ahead=kind==='interact'&&!edgeBetween(this.data,this.map(),loc,{x:loc.x+dx,y:loc.y+dy},this.state)?.visual.opaque&&(!this.map().voxels||faceRules(this.map(),voxelMapState(this.data,this.state,this.map()),loc,{x:loc.x+dx,y:loc.y+dy,z:loc.z}).passage)?this.objectAt(loc.x+dx,loc.y+dy):[];
    // Closed doors in front take precedence over a reusable stair/fountain at the feet.
    const blockers=ahead.filter(o=>o.blocking&&this.objectState(o)!=='open');
    return [...new Set([...blockers,...at,...ahead.filter(o=>!blockers.includes(o))])].filter(object=>(kind!=='interact'||canInteractAt(this.data,this.state,{map:loc.map,...object}))&&objectVisible(this.state,this.map(),object)&&object.trigger===kind&&!(object.once&&this.state.events[`${loc.map}/${object.id}`])&&(object.condition===undefined||this.value(object.condition)));
  }
  trigger(kind,id){
    const loc=this.state.location;
    for(const object of this.triggerCandidates(kind)){
      if(id!==undefined&&object.id!==id)continue;
      const route=this.data.worldTravel?.routes.find(r=>r.exitObject?.map===loc.map&&r.exitObject.id===object.id);
      if(route)return crossWorldRoute(this,route.id);
      const reason=object.kind==='exit'&&dungeonRestrictionReason(this.state,'return');
      if(reason){this.notify(reason);return false;}
      const treasure=treasurePlan(this.data,this.state,loc.map,object);if(!treasure.ok&&!treasure.exhausted){this.notify(treasure.reason);return false;}
      const key=`${loc.map}/${object.id}`;
      this.state.events[key]=(this.state.events[key]??0)+1;
      this.cue(this.data.presentation?.bindings.objects[object.kind]);
      const quest=this.data.quests[object.quest];
      if(quest?.story?.worldPlaces&&this.state.quests[quest.id].stage==='active'&&object.script===quest.model.entryScript){
        if(!resumeWorldStory(this,quest.id))this.notify('この場面を進めるには、現在の目的地へ向かう。');
        return true;
      }
      this.run(object.script,{object:object.id,map:loc.map});return true;
    }
    return false;
  }
  interact(){return openPlayerCommand(this,'interact');}
  finishBattle(result,skipEvents=false){endBattle(this,result,skipEvents);}
  startBattle(id,continuations,options){startBattle(this,id,continuations,options);}
  dispatch(intent){
    if(intent?.type==='party.frontline.set'||intent?.type==='party.formation.set'||(intent?.type==='party.order'&&intent.group==='party'))return this.perform(intent);
    settleLampStock(this.data,this.state);beginFeedback(this);const commandPrompt=this.state.waiting?.type==='command',before=this.state.inventory[intent?.item]??0;this.dispatching=true;
    try{
      const changed=this.perform(intent);
      // Attribute direct item consumption before follow-up scripts can award more.
      settleHoldings(this.data,this.state,intent?.type==='item'&&changed?{item:intent.item,source:intent.source,spent:Math.max(0,before-(this.state.inventory[intent.item]??0))}:{});
      finishInspection(this);
      if(changed&&intent.type!=='battle.mode.set')syncSkillGrowth(this);
      if(changed&&intent.type!=='battle.mode.set'&&!commandPrompt&&this.state.waiting?.type!=='command'){processFieldEvents(this);if(intent.type!=='battle')dungeonDanger(this);this.cue(this.data.presentation?.bindings.actions[intent.type]);}
      if(changed){routeEvidence(this);rareEvidence(this);balanceOil(this.data,this.state);}
      return changed;
    }finally{this.dispatching=false;settleHoldings(this.data,this.state);}
  }
  perform(intent){
    const type=intent?.type;if(typeof type!=='string')return false;
    this.state.notice='';
    if(this.state.waiting?.type==='incident')return type==='choose'&&chooseIncident(this,intent.id);
    if(type==='presentation.complete')return finishPresentation(this,intent);
    if(type==='advance')return this.state.waiting?.type==='battle_result'?advanceBattleResult(this):this.state.waiting?.type==='command'?advanceCommand(this):advanceScript(this);
    if(type==='choose')return this.state.waiting?.type==='command'?chooseCommand(this,intent.id):chooseOption(this,intent.id);
    if(type==='battle.step')return stepBattle(this,intent);
    if(type==='party.order')return reorderParty(this,intent.group,intent.actor,intent.direction);
    if(type==='party.formation.set')return gridBattleEnabled(this.data)&&setFormation(this,intent.actor,intent.x,intent.y);
    if(type==='party.frontline.set')return frontlineBattleEnabled(this.data)&&setFrontFormation(this,intent.actor,intent.depth,intent.lane);
    if(type==='battle')return battleAction(this,intent);
    if(type==='battle.mode.set'){if(!battleModes(this.data).includes(intent.mode))return false;this.state.battleModePreference=intent.mode;return true;}
    if(this.state.waiting||this.state.battle)return false;
    if(type==='firecraft')return fireAction(this,intent);
    if(type==='lamp'&&this.state.mode==='dungeon')return actOnLamp(this,intent.actor,intent.lamp,intent.method);
    if(type==='world.cross')return crossWorldRoute(this,intent.route);
    if(type==='world.supply')return publicSupply(this);
    if(type==='world.ride')return rideShuttle(this,intent.route);
    if(type==='expedition.action')return expeditionAction(this,intent);
    if(type==='weapon.craft')return craftWeapon(this,intent.item);
    if(type==='skill.buy')return buySkill(this,intent);
    if(type==='checkpoint.travel')return travelCheckpoint(this,intent.camp);
    if(type==='location.move')return this.moveLocation(intent.id);
    if(type==='location.enter')return this.enterLocation(intent.id);
    if(type==='location.exit')return this.exitLocation();
    if(dungeonInterior(this.data,this.state)&&['accept','travel','quest.travel','party','job.change'].includes(type))return false;
    if(type==='story.resume')return resumeWorldStory(this,intent.quest);
    if(type==='quest.event')return openQuestEvent(this,intent.quest,intent.id);
    if(type==='dungeon.action')return dungeonAction(this,intent);
    if(type==='move')return this.move(intent.direction);
    if(type==='player.command')return openPlayerCommand(this,intent.id);
    if(type==='interact')return this.interact();
    if(type==='retreat'&&this.state.mode==='dungeon')return this.returnTown(true);
    if(type==='accept'&&this.state.mode==='town')return this.accept(intent.id);
    if(type==='track'&&this.state.quests[intent.id]?.stage==='active'){this.state.trackedQuest=intent.id;return true;}
    if(type==='quest.town'){
      const path=trackedTownPath(this.data,this.state,intent.id);
      if(!path.length)return false;
      for(const id of path){if(!this.moveLocation(id))break;if(this.state.waiting||this.state.vm.length)break;}
      return true;
    }
    if(type==='quest.travel'){
      const plan=questEntryPlan(this.data,this.state,intent.id);
      if(!plan.ok){this.notify(plan.reason);return false;}
      const mapId=this.data.dungeons[plan.place.dungeon].entries.main.map,start=this.data.maps[mapId].entrance;
      if(!managesOil(this.state)&&!this.data.worldTravel)this.state.light=this.data.system.lightCapacity;
      this.teleport(mapId,start.x,start.y,start.facing,start.z??0);return true;
    }
    if(type==='travel'&&this.state.mode==='town'){
      const dungeon=intent.dungeon?this.data.dungeons?.[intent.dungeon]:null;
      if(intent.dungeon&&!dungeon)return false;
      const region=this.data.regions.find(r=>r.id===intent.region);
      const mapId=dungeon?.entries.main.map??region?.entrance;if(!mapId)return false;
      const owner=this.data.maps[mapId].dungeon;
      const reason=departureSettlementReason(this.data,this.state,owner);if(reason){this.notify(reason);return false;}
      if(this.data.game.world&&!townLocation(this.data,this.state)?.dungeons?.includes(owner))return false;
      if(!managesOil(this.state)&&!this.data.worldTravel)this.state.light=this.data.system.lightCapacity;
      const start=this.data.maps[mapId].entrance;this.teleport(mapId,start.x,start.y,start.facing,start.z??0);
      return true;
    }
    if(type==='service'&&this.state.mode==='town'){
      const service=this.data.game.services.find(s=>s.id===intent.id);if(!service)return false;
      if(dungeonInterior(this.data,this.state)&&service.interior!==true)return false;
      if(this.data.game.world&&!townLocation(this.data,this.state)?.services?.includes(service.id))return false;
      this.run(service.script);return true;
    }
    if(type==='job.change')return this.changeJob(intent.actor,intent.job);
    if(type==='job.action')return this.jobAction(intent.actor,intent.ability,intent.target);
    if(type==='field.skill')return useFieldSkill(this,intent.actor,intent.skill,intent.target);
    if(type==='party')return this.changeParty(intent.action,intent.actor,intent.replace);
    if(type==='unequip')return this.unequip(intent.actor,intent.slot);
    if(type==='buy'){
      const actor=intent.actor??SHARED_BAG,plan=purchasePlan(this,intent.item,actor);if(!plan.ok){this.state.notice=plan.reason;return false;}
      this.state.gold-=plan.price;this.give(intent.item,1);
      if(this.data.items[intent.item].slot){if(actor!==SHARED_BAG)this.state.gear.items[this.state.gear.bag[intent.item].at(-1)].holder=actor;}
      else moveHolding(this.data,this.state,intent.item,SHARED_BAG,actor);
      this.notify(`${this.data.items[intent.item].name}を購入し、${holderName(this.data,actor)}へ渡した。`);return true;
    }
    if(type==='inventory.transfer'){
      const count=intent.count??1,plan=transferPlan(this,intent.item,intent.from,intent.to,count,intent.lamp);if(!plan.ok){this.state.notice=plan.reason;return false;}
      moveHolding(this.data,this.state,intent.item,intent.from,intent.to,count,intent.lamp);
      this.notify(`${this.data.items[intent.item].name}を${count}個、${holderName(this.data,intent.from)}から${holderName(this.data,intent.to)}へ渡した。`);return true;
    }
    if(type==='equip')return this.equip(intent.actor,intent.item,intent.source);
    if(type==='item'){
      if(intent.source!==undefined&&(!validHolder(this.state,intent.source)||heldCount(this.data,this.state,intent.item,intent.source)<1)){this.state.notice='選んだ持ち主は、その品物を持っていません。';return false;}
      if(intent.item==='flint')return this.state.mode==='dungeon'&&actOnLamp(this,intent.actor,intent.lamp,'flint');
      if(intent.item==='torch'&&this.state.personalLights){
        if(!(this.state.inventory.torch>0)||!this.state.members.includes(intent.actor))return false;
        const lamps=this.state.personalLights.filter(l=>l.owner===intent.actor),l=intent.lamp===undefined?lamps.find(l=>l.fuel<l.capacity):lamps.find(l=>l.id===intent.lamp);
        if(!l||l.fuel===l.capacity){this.notify('燃料を補充する灯具を持つ仲間を選んでください。');return false;}
        const user=fieldItemUser(this.data,this.state,intent.source);if(!user.ok){this.notify(user.reason);return false;}
        if(!dungeonEffectActive(this.data,this.state,'item','torch'))return false;
        this.give('torch',-1);l.fuel=l.capacity;delete l.oil;publishLamps(this.data,this.state);this.reveal(3);
        signalFieldChange(this.data,this.state,'light');this.notify(`${lampItemName(this.state,l)}を満タンにしました。`);return true;
      }
      return this.useItem(intent.item,intent.actor,intent.source);
    }
    return false;
  }
  moveLocation(id){
    const s=this.state,here=townLocation(this.data,s),dest=this.data.locations?.[id];
    if(s.mode!=='town'||s.waiting||s.battle||!here||!dest)return false;
    if(dest.parent!==here.id&&here.parent!==id&&!(here.links??[]).includes(id))return false;
    if(locationRoot(this.data,here.id)?.id!==locationRoot(this.data,id)?.id)return false;
    s.townLocation=id;s.presentation.background=dest.background;syncWorldStories(this);this.notify(dest.description);return true;
  }
  enterLocation(id){
    const s=this.state,dest=interiorEntrances(this.data,s).find(l=>l.id===id);
    if(!dest||s.waiting||s.battle||s.vm.length)return false;
    returnRecon(this);
    s.mode='town';s.townLocation=id;s.location=null;s.fieldEntry=null;
    s.presentation.background=dest.background;syncWorldStories(this);this.notify(dest.description);return true;
  }
  exitLocation(){
    const s=this.state,entrance=dungeonInterior(this.data,s);
    if(!entrance||townLocation(this.data,s)?.parent||s.waiting||s.battle||s.vm.length)return false;
    if(!this.walkable(this.data.maps[entrance.map],entrance.x,entrance.y,entrance.z??0))return false;
    this.teleport(entrance.map,entrance.x,entrance.y,entrance.facing,entrance.z??0);this.notify(`${this.data.maps[entrance.map].name}へ戻った。`);return true;
  }
  equip(actorId,itemId,source){
    const item=this.data.items[itemId],actor=this.state.actors[actorId];
    const plan=equipmentPlan(this,actorId,itemId,source);if(!plan.ok){this.state.notice=plan.reason;return false;}
    const previous=actor.equipment[item.slot];
    equipGear(this.state,actorId,item.slot,itemId,source);this.state.inventory[itemId]--;if(previous)this.state.inventory[previous]=(this.state.inventory[previous]??0)+1;actor.equipment[item.slot]=itemId;
    const stats=this.stats(actorId);actor.hp=Math.min(actor.hp,stats.hp);actor.mp=Math.min(actor.mp,stats.mp);return true;
  }
  changeParty(action,actorId,replaceId){
    const s=this.state;if(s.mode!=='town'||dungeonInterior(this.data,s)||s.waiting||s.battle||!this.data.game.tavern?.candidates.includes(actorId))return false;
    const next=[...s.members],at=next.indexOf(actorId);
    if(action==='join'){if(at!==-1||next.length>=this.data.system.maxParty)return false;next.push(actorId);}
    else if(action==='leave'){if(at===-1||next.length===1)return false;next.splice(at,1);}
    else if(action==='swap'){const replaceAt=next.indexOf(replaceId);if(at!==-1||replaceAt===-1)return false;next[replaceAt]=actorId;}
    else return false;
    if(!next.some(id=>s.actors[id].hp>0))return false;
    const formation=nextFormation(next,s.partyFormation,action==='swap'?{from:replaceId,to:actorId}:null);if(!formation)return false;
    s.partyFormation=formation;s.members=next;publishLamps(this.data,s);syncFrontFormation(s,action==='swap'?{from:replaceId,to:actorId}:null);this.notify(`${this.data.actors[actorId].name}は${action==='leave'?`${this.data.worldTravel?townLocation(this.data,this.state)?.name??'拠点':'帰り火亭'}で待機します`:'隊に加わりました'}。`);return true;
  }
  unequip(actorId,slot){
    const s=this.state,a=s.actors[actorId];if(s.waiting||s.battle||!a||(s.mode!=='town'||dungeonInterior(this.data,s))&&!s.members.includes(actorId))return false;
    const item=a.equipment[slot];if(!item||(s.inventory[item]??0)>=this.data.system.maxStack)return false;
    unequipGear(s,actorId,slot);delete a.equipment[slot];s.inventory[item]=(s.inventory[item]??0)+1;const stats=this.stats(actorId);a.hp=Math.min(a.hp,stats.hp);a.mp=Math.min(a.mp,stats.mp);return true;
  }
  useItem(itemId,actorId,source='shared'){
    const user=fieldItemUser(this.data,this.state,source);if(!user.ok){this.notify(user.reason);return false;}
    const handled=dungeonUseItem(this,itemId);if(handled!==null)return handled;
    const item=this.data.items[itemId];if(!item||!item.field||!(this.state.inventory[itemId]>0)||!this.state.members.includes(actorId))return false;
    if(!dungeonEffectActive(this.data,this.state,'item',itemId)||item.battleSkill&&dungeonAbilityReason(this.data,this.state,item.battleSkill,'battle.skill')){this.notify('この場所では道具の術を使用できません。');return false;}
    const wetReason=ignitionReason(this.data,this.state);if(wetReason&&this.data.scripts[item.script]?.commands.some(c=>c.op==='light.refill')){this.notify(wetReason);return false;}
    this.give(itemId,-1);this.eventCue('item');this.run(item.script,{target:actorId});
    // Medicinal items reuse their battle effects to identify the tool action.
    // Attribute it to the actual user, never to the treatment recipient.
    if(item.battleSkill&&recordWeaponUse(this,user.actor,item.battleSkill,{itemId,skill:this.data.skills[item.battleSkill]}))learnAfterAction(this,user.actor,item.battleSkill,{itemId});
    return true;
  }
  setPortableFire(command){setPortableFire(this.data,this.state,command,this);if(this.state.battle)updateBattleLight(this);}
  save(){const snapshot=clone(this.state);settleLampStock(this.data,snapshot);return JSON.stringify({saveVersion:1,...(this.data.floorPlan?{floorPlan:this.data.floorPlan}:{}),...(Object.values(this.state.actors).some(a=>a.level>=30)?{levelCap:this.data.system.maxLevel}:{}),gameId:this.data.game.id,contentVersion:this.data.game.version,scenarioEdition:this.state.scenarioEdition,...(this.state.scenarioRevision?{scenarioRevision:this.state.scenarioRevision}:{}),state:snapshot});}
  load(text){
    if(typeof text!=='string'||text.length>this.data.system.maxSaveBytes)throw new Error('セーブのサイズが不正です');
    const current=this.nextFloors??acceptedRouteSource(this.data);
    const save=migrateSave(JSON.parse(text),current),errors=validateSave(save,current);
    if(errors.length)throw new Error(`セーブを読み込めません：${errors.join(' / ')}`);
    const source=floorsForSave(current,save);
    this.nextFloors=source===current?null:current;
    const seed=savedShiftingSeed(save.state);
    const catalog=seed || source.shiftingLayoutSeed!==undefined ? shiftingDungeonData(source,seed) : source;
    this.data=acceptedStoryRouteData(catalog,save.state);
    this.state=clone(save.state);
    initLamps(this.data,this.state);
    applyLegacyStartingEquipment(this.data,this.state);
    this.restoredCastCueId=this.state.presentation.castCue?.id;this.state.carried??={};this.feedback=freshFeedback();restoreWorldConversations(this);
    if(this.state.battle && !this.state.battle.familyField)syncFamilyBattle(this);
    if(!gridBattleEnabled(this.data))resumeGridAsClassic(this.state);
    if(!frontlineBattleEnabled(this.data))resumeFrontlineAsClassic(this.state);
    restorePartyRanks(this.state);
    for (const enemy of this.state.battle?.enemies ?? []) {
      const currentName = this.data.enemies[enemy.id].name;
      if (currentName.startsWith('殻甲アルマジロ') && enemy.name === currentName.replace('殻甲アルマジロ','根殻甲')) enemy.name = currentName;
    }
    // Earlier battles could save oil or flames together with a water ward.
    for (const unit of [...Object.values(this.state.actors), ...(this.state.battle?.enemies ?? [])]) {
      if (unit.statuses.includes('water_ward')) clearWaterWardConflicts(unit);
    }
    // Same-version saves from the side-based scheduler do not contain a turn queue.
    // Rebuild remaining turns without replaying allies already recorded in acted.
    if(this.state.battle&&this.state.battle.turnQueue===undefined){
      this.state.battle.turnQueue=null;this.state.battle.turnIndex=0;
      if(this.state.waiting?.type==='battle')continuePreemptive(this);
    }
    return true;
  }
}
