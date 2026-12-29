import {siteMarkers} from '../core/fire-sites.js';
import {lampTiming} from '../core/rare-lamps.js';
import {fireSight} from './fire-sight.js';
import {questLockReason} from '../core/quest-reception.js';
import {incidentView,incidentDialog} from '../core/incidents.js';
import {projectFieldMachinery} from './field-machinery.js';
import {battleLampCommands,fieldLamps} from './lamp-commands.js';
import {lampLine,lowLamps} from '../core/personal-lights.js';
import {elementLabels} from './skill-effects.js';
import {knightLabels} from '../core/heavy-bee-knights.js';
import {monsterEquipmentLabels,groundPieceLabels} from '../core/monster-equipment.js';
import {bestiaryLabels} from '../core/bestiary-combat.js';
import {battleTrapLabels} from '../core/battle-traps.js';
import {slimeSprite} from '../core/slime-actions.js';
import {FEIGNED_BONE_IMAGE,feigning,feignLabel} from '../core/feigned-death.js';
import {familyBattleLabels} from '../core/monster-family-field.js';
import {fieldAmbience,fieldMusic} from '../core/regional-music.js';
import {fieldObjectName,worldTravelView,questReceptionReason} from '../core/world-travel.js';
import {expeditionView,projectExpedition} from '../core/expedition.js';
import {orderedQuests} from '../core/quest-order.js';
import {frontlineState} from '../core/frontline-lifecycle.js';
import {projectFrontline,frontlineItemView,projectFrontFormation} from './frontline-projection.js';
import {isFrontline} from '../core/battle-frontline.js';
import {gridBattleEnabled,frontlineBattleEnabled,playerBattleMode} from '../core/battle-modes.js';
import {projectFormation,projectBattleGrid,gridItemView} from './battle-grid-projection.js';
import {isGrid} from '../core/battle-grid.js';
import {canEditFormation} from '../core/battle-formation.js';
import {effectiveSkill,skillGrowthView} from '../core/skill-levels.js';
import {skillCommandGroups} from '../core/skill-commands.js';
import {trapMarkers} from '../core/scouting.js';
import {stunned} from '../core/battle-turns.js';
import {statusLevel,statusActionReason,statusControl} from '../core/status-effects.js';
import {xpThreshold} from '../core/progression.js';
import {abilityCategory,personalItems,projectFieldSkillTargets} from './character-profile.js';
import {projectActorResistances} from './character-resistances.js';
import {rosterOrder,partyOrderPlan} from '../core/party-order.js';
import {projectInventory} from './inventory-projection.js';
import {projectCast,projectCastDefinition} from './cast-projection.js';
import {playerCommands,commandDialog} from '../core/player-commands.js';
import {projectWorld} from './world-projection.js';
import {dungeonEntryReason} from '../core/quest-navigation.js';
import {projectQuestNavigation} from './quest-navigation.js';
import {objectMarkerVisible,objectHasUnreadInformation} from '../core/event-markers.js';
import {canInteractAt} from '../core/event-interaction.js';
import {projectDungeonSurfaces} from './dungeon-surfaces.js';
import {projectArt,projectQuestNotes,projectQuestLinks,projectDungeonEvents,projectEventArt} from './dungeon-projection.js';
import {dungeonViews,dungeonPreview,dungeonAbilityReason,dungeonEffectActive} from '../core/dungeons.js';
import {storyCanAct} from '../core/story.js';
import {jobCatalog,projectActorJob,projectBattleSkills,projectEnemyJob,projectSkillCommand} from './job-projection.js';
import {activeActor} from '../core/battle.js';
import {commandsAt} from '../core/script.js';
import {dungeonInterior} from '../core/world.js';
import {clone} from '../core/expression.js';
const glyphs={exit:'↑',stairs:'⇵',chest:'▣',fountain:'♧',door:'▥',clue:'?',decision:'!',trap:'×'};
function monsterMarker(enemy){
  if(enemy.hp<=0)return null;
  const st=enemy.instinct;
  if(st?.burnTurns)return {kind:'wick',count:st.burnTurns};
  if(st?.damLogs)return {kind:'dam',count:st.damLogs};
  if(st?.sootBall)return {kind:'soot'};
  if(enemy.statuses.includes('smokescreen'))return {kind:'smoke'};
  return null;
}
function statusLabel(data,state,unit,id){
  const level=statusLevel(unit,id),timer=unit.statusDurations?.[id]?.turns;
  const stage=level>1||id==='bleeding'?' Lv'+level:'';
  const remaining=timer&&['bleeding','smokescreen'].includes(id)?'（残り'+timer+'巡）':'';
  return data.statuses[id].name+stage+remaining+(dungeonEffectActive(data,state,'status',id)?'':'（停止中）');
}
export function projectGame(engine){
  const s=engine.state,d=engine.data,map=engine.map();
  const actorView=id=>{const a=s.actors[id],def=d.actors[id],stats=engine.stats(id);return {id,lamps:(s.personalLights??[]).filter(l=>l.owner===id).map(lampLine),smoke:Boolean(s.battle&&a.statuses.includes('smokescreen')),level:a.level,xp:a.xp,nextXp:a.level<d.system.maxLevel?xpThreshold(d,a.level):null,name:def.name,class:def.class,role:def.role,color:def.color,bio:def.bio??'',portrait:d.assets.images[def.portrait]??null,hp:a.hp,maxHp:stats.hp,mp:a.mp,maxMp:stats.mp,statuses:familyBattleLabels(s,a).concat(s.battle?.bestiary?bestiaryLabels(engine,a):[],a.statuses.map(id=>statusLabel(d,s,a,id))),stats,resistances:projectActorResistances(engine,id),items:personalItems(engine,id),skills:engine.skills(id).map(skillId=>{const skill=effectiveSkill(d,s,id,skillId);return {id:skillId,...clone(skill),...projectSkillCommand(engine,id,skillId),...skillGrowthView(d,s,id,skillId),category:abilityCategory(skillId),fieldTargets:projectFieldSkillTargets(engine,id,skillId)};}),equipment:Object.fromEntries(Object.entries(a.equipment).map(([slot,item])=>[slot,d.items[item].name])),equipmentSlots:Object.entries(a.equipment).map(([slot,item])=>({slot,id:item,name:d.items[item].name,description:d.items[item].description,canRemove:(s.mode==='town'&&!dungeonInterior(d,s)||s.members.includes(id))&&!s.waiting&&!s.battle&&(s.inventory[item]??0)<d.system.maxStack}))};};
  const baseActorView=actorView,jobActorView=id=>{const actor={...baseActorView(id),...projectActorJob(engine,id)};return {...actor,commandGroups:skillCommandGroups(d,s,id,[...actor.skills,...(actor.fieldAbilities??[])])};};
  const party=s.members.map(id=>{const actor=jobActorView(id);if(s.battle?.departures?.['actor:'+id]){actor.state='removed';actor.statuses.push('戦闘離脱');}return actor;}),editable=s.mode==='town'&&!dungeonInterior(d,s)&&!s.waiting&&!s.battle;
  const roster=rosterOrder(d,s).map(id=>{const active=s.members.includes(id),aliveAfterRemoval=s.members.some(other=>other!==id&&s.actors[other].hp>0);return {...jobActorView(id),active,canMoveUp:partyOrderPlan(d,s,active?'party':'tavern',id,'up').ok,canMoveDown:partyOrderPlan(d,s,active?'party':'tavern',id,'down').ok,canJoin:editable&&!active&&s.members.length<d.system.maxParty&&(s.actors[id].hp>0||s.members.some(other=>s.actors[other].hp>0)),canLeave:editable&&active&&s.members.length>1&&aliveAfterRemoval,swapCandidates:editable&&!active?s.members.filter(other=>s.actors[id].hp>0||s.members.some(remaining=>remaining!==other&&s.actors[remaining].hp>0)).map(other=>({id:other,name:d.actors[other].name})):[]};});
  const routeLocations=q=>q.model.flowVersion>=2&&!s.flags.legacyQuestRoutes?.[q.id]?q.locations.filter(l=>l.role==='decision'):q.locations;
  const fieldNotes=projectQuestNotes(d,s);
  const canEnter=id=>!dungeonEntryReason(d,s,id);

  const travel=worldTravelView(engine);
  const quests=orderedQuests(d).map((q,index)=>{
    const reception=questReceptionReason(d,s,q.id),lock=reception||questLockReason(engine,q);
    const rule=d.questReception?.[q.id];
    return {id:q.id,...projectQuestNavigation(d,s,q),
      boardDungeon:rule?.dungeon,firstFor:rule?.first===q.id?d.dungeons[rule.dungeon].name:null,
      receptionHere:!reception,unlocked:!lock,unlockHint:lock||(rule?.replacesCompletion?'':q.unlockHint),
      fieldNotes:fieldNotes.filter(n=>n.quest===q.id),fieldLinks:projectQuestLinks(d,s,q.id),
      number:index+1,title:q.title,client:q.client,brief:q.brief,region:q.region,regionName:d.regions.find(r=>r.id===q.region).name,recommendedLevel:q.recommendedLevel,
      stage:s.quests[q.id].stage,evidenceCount:s.quests[q.id].evidence.length,evidenceTotal:routeLocations(q).filter(l=>l.role!=='decision').length,tracked:s.trackedQuest===q.id,locations:clone(routeLocations(q)),
      outcome:s.quests[q.id].outcome?clone((s.flags.legacyStoryRoutes?.[q.id]?q.legacyOutcomes??q.outcomes:q.outcomes)[s.quests[q.id].outcome]):null};
  });
  let dialog=s.waiting?.type==='incident'?incidentDialog(d,s):null;
  if(s.waiting?.type==='presentation')dialog={...clone(s.presentation.message??{text:'',speaker:''}),type:'presentation'};
  if(['text','battle_result'].includes(s.waiting?.type))dialog={type:'text',text:s.waiting.text,speaker:s.waiting.speaker,...(s.waiting.speakerId?{speakerId:s.waiting.speakerId}:{})};
  if(s.waiting?.type==='choice'){
    const c=commandsAt(d,s.vm.at(-1))[s.waiting.index];dialog={type:'choice',text:s.waiting.text??'どうする？',speaker:s.waiting.speaker??'',...(s.waiting.speakerId?{speakerId:s.waiting.speakerId}:{}),options:c.options.filter(o=>o.visibleWhen===undefined||engine.value(o.visibleWhen)).map(o=>({id:o.id,text:o.text,requirement:o.requirement??'',enabled:(o.condition===undefined||Boolean(engine.value(o.condition)))&&(!o.storyAction||storyCanAct(engine,o.storyAction.quest,o.storyAction.action))}))};
  }
  if(s.waiting?.type==='choice'&&!s.battle&&s.vm.every(f=>f.index>=commandsAt(d,f).length)){
    const command=commandsAt(d,s.vm.at(-1))[s.waiting.index];
    const cancel=command.options.find(o=>o.id==='leave'&&o.commands.length===0&&!o.storyAction&&dialog.options.some(v=>v.id===o.id&&v.enabled));
    if(cancel)dialog.cancelId=cancel.id;
  }
  if(s.waiting?.type==='command'){const prompt=commandDialog(engine);dialog={...prompt,options:prompt.options?.map(({id,text,enabled,requirement})=>({id,text,enabled,requirement}))};if(prompt.type==='choice')dialog.cancelId='cancel';else dialog.cancelAdvance=true;}
  if(s.waiting?.type==='battle_result')dialog.rewardPhase=s.battleResult.phase;
  if(dialog&&!s.battleResult){const scene=projectCast(engine,dialog);if(scene)dialog.scene=scene;}
  if(dialog&&!s.battleResult)dialog.fieldScene=projectEventArt(d,s);
  // An older save can still refer to a shared background during a town encounter.
  const world=projectWorld(engine,dialog);
  let battle=null;
  if(s.battle){const actorId=activeActor(engine),actor=actorId?s.actors[actorId]:null;
    battle={groundPieces:groundPieceLabels(engine),traps:battleTrapLabels(engine),mode:s.battle.mode??'classic',grid:projectBattleGrid(engine,actorId),frontline:projectFrontline(engine,actorId),control:actor?statusControl(d,s,actor):null,stunned:actor?stunned(s.battle,actor):false,openingSide:s.battle.openingSide,preemptive:clone(s.battle.preemptive??null),event:s.battle.event?{id:s.battle.event.id}:null,background:world.town?.background??d.assets.images[s.presentation.background],round:s.battle.round,actorId,actorName:d.actors[actorId]?.name??'',enemies:s.battle.enemies.map(e=>({id:e.instance,enemyId:e.id,marker:monsterMarker(e),...(feigning(e)?{feign:feignLabel(s.battle,e)}:{}),state:frontlineState(s,e),name:e.name,hp:e.hp,maxHp:e.stats.hp,sprite:feigning(e)?d.assets.images[FEIGNED_BONE_IMAGE]:slimeSprite(d,e),...(e.family==='slime'?{pose:e.tactics?.air?'air'+e.tactics.air:e.tactics?.phase}:{}),...(e.tactics?.shellRow!==undefined?{shell:{row:e.tactics.shellRow,image:d.assets.images.monster_slime_molt_shell}}:{}),guarded:e.guard,equipment:monsterEquipmentLabels(engine,e),statuses:familyBattleLabels(s,e).concat(knightLabels(engine,e),s.battle.bestiary?bestiaryLabels(engine,e):[],e.statuses.map(id=>statusLabel(d,s,e,id))),...projectEnemyJob(engine,e)})),skills:projectBattleSkills(engine,actorId),canEscape:d.encounters[s.battle.encounter].escape,log:clone(s.battle.log),items:Object.entries(s.inventory).filter(([id,n])=>n>0&&d.items[id].battleSkill).map(([id,count])=>({id,name:d.items[id].name,count,target:d.skills[d.items[id].battleSkill]?.target??'ally',enabled:Boolean(actor)&&!statusActionReason(d,s,actor,'items')&&!dungeonAbilityReason(d,s,d.items[id].battleSkill,'battle.skill')&&dungeonEffectActive(d,s,'item',id),reason:statusActionReason(d,s,actor,'items'),...(isFrontline(s)?frontlineItemView(engine,actorId,id):isGrid(s)?gridItemView(engine,actorId,id):{})}))};
  }
  if(battle){
    battleLampCommands(engine,battle);
    const timing=lampTiming(engine);if(timing)battle.log.push(timing);
  }
  if(battle)battle.commandGroups=skillCommandGroups(d,s,battle.actorId,battle.skills);
  const objects=map?.objects.filter(o=>(o.z??0)===(s.location?.z??0)&&objectMarkerVisible(d,s,map,o)).map(o=>({id:o.id,name:fieldObjectName(d,s,o),x:o.x,y:o.y,kind:o.kind,inInteractionRange:canInteractAt(d,s,{map:map.id,...o}),...(o.edge?{edge:o.edge}:{}),...(o.kind==='clue'?{unread:objectHasUnreadInformation(d,s,map,o)}:{}),glyph:glyphs[o.kind]??'·',quest:o.quest,open:engine.objectState(o)==='open'}))??[];
  const routePanel=travel&&map?{kind:'world_routes',id:'world_routes',title:'国境への道',summary:`${travel.country} ／ 帰還先：${travel.returnAnchor}`,actions:[],cards:travel.actions.length?[{name:'この場所の通過口',text:'通過口から先も徒歩で進みます。帰還印は出発した拠点へ戻ります。',actions:travel.actions}]:[],markers:travel.markers}:null;
  const {systems,wall,floorArt,scenes}=projectDungeonEvents(engine,[...dungeonViews(d,s),expeditionView(d,s),routePanel].filter(Boolean).filter(v=>!map?.voxels||v.kind!=='waterworks'));objects.push(...systems.flatMap(system=>system.markers??[]),...trapMarkers(d,s));
  if(map)for(const location of Object.values(d.locations??{})){const entrance=location.dungeonEntrance;if(entrance?.map===map.id)objects.push({id:`interior:${location.id}`,name:location.name,x:entrance.x,y:entrance.y,kind:'door',glyph:glyphs.door,inInteractionRange:canInteractAt(d,s,entrance),open:false});}
  if(map)objects.unshift(...siteMarkers(d,s));
  const current=map?objects.filter(o=>o.x===s.location.x&&o.y===s.location.y):[];
  const terrain=projectDungeonSurfaces(engine,systems);
  const feedbackTarget=t=>({...clone(t),image:d.assets.images[t.image]??null,
    ...(t.blockedElements?.length?{blockedElementNames:t.blockedElements.map(id=>elementLabels[id]??id)}:{}),
    ...(t.reactions?{reactions:t.reactions.map(r=>({...r,source:feedbackTarget(r.source),targets:r.targets.map(feedbackTarget)}))}:{})});
  const feedback={session:engine.feedback.session,revision:engine.feedback.revision,events:engine.feedback.events.map(e=>({...clone(e),sound:e.sound?{url:d.assets.audio[e.sound],gain:e.gain*(d.sounds?.[e.sound]?.gain??1),...(d.sounds?.[e.sound]?.durationMs?{durationMs:d.sounds[e.sound].durationMs}:{})}:null,targets:e.targets.map(feedbackTarget),...(e.source?{source:feedbackTarget(e.source)}:{})}))};
  const fire=systems.find(system=>system.kind==='fire_network'),light=fire?fire.portable.fuel:s.light,lightMax=fire?fire.portable.capacity:d.system.lightCapacity;
  const shade=d.presentation?.ambient.shade;
  const atmosphere=map?[{color:shade?.color??'#000000',opacity:shade?.opacity??0,shade:true},{color:'#000000',opacity:.65*Math.max(0,1-(terrain.lighting?.current??8)/8),shade:false,lighting:true}]:[];
  if(map&&lowLamps(s)&&!s.battle?.unlit)atmosphere.push({color:'#000000',opacity:.17,lighting:true});
  atmosphere.push(...Object.values(clone(s.presentation.layers??{})));
  return {
    presentationWait:s.waiting?.type==='presentation'?{...clone(s.waiting),session:engine.feedback.session}:null,
    castCue:s.presentation.castCue&&s.presentation.castCue.id!==engine.restoredCastCueId?{...clone(s.presentation.castCue),from:projectCastDefinition(d,s.presentation.castCue.from),session:engine.feedback.session}:null,
    sounds:clone(d.sounds??{}),soundAssets:clone(d.assets.audio),commands:playerCommands(engine),...world,feedback,effects:clone(d.effects??{}),effectAssets:clone(d.assets.images),atmosphere,
    worldTravel:travel,expedition:projectExpedition(engine),title:d.game.title,subtitle:d.game.subtitle,mode:s.mode,steps:s.steps,gold:s.gold,completed:Object.values(s.quests).filter(q=>q.stage==='completed').length,total:quests.length,light,lightMax,lightLabel:fire?'携帯松明':'灯油',
    scouting:s.scouting?{effects:clone(s.scouting.effects),recon:s.scouting.recon?{actor:s.scouting.recon.actor,name:d.actors[s.scouting.recon.actor].name,remaining:Math.max(0,s.scouting.recon.returnAt-s.steps)}:null}:null,
    party,roster,formation:gridBattleEnabled(d)?projectFormation(engine):null,frontlineFormation:frontlineBattleEnabled(d)?projectFrontFormation(engine):null,frontlineFormationEditable:frontlineBattleEnabled(d)&&s.members.length>0&&canEditFormation(s),battleModePreference:playerBattleMode(d,s.battleModePreference),jobs:jobCatalog(engine),statNames:clone(d.jobProfile?.statNames??{}),tavern:{name:d.worldTravel&&s.mode==='town'&&d.locations[s.townLocation]?.party?d.locations[s.townLocation].name:d.game.tavern?.name??'帰り火亭',description:d.game.tavern?.description??'',maxParty:d.system.maxParty,editable},quests,regions:clone(d.regions),dungeons:d.dungeons?Object.values(d.dungeons).sort((a,b)=>a.region-b.region||Object.keys(a.systems).length-Object.keys(b.systems).length).map(v=>({id:v.id,canEnter:canEnter(v.id),art:projectArt(d,v.art?.wall),name:v.name,description:v.description,preview:dungeonPreview(d,v),region:v.region,mapCount:v.maps.length,recommendedLevel:v.recommendedLevel,color:d.regions.find(r=>r.id===v.region)?.color??'#c6ae77'})):null,tracked:quests.find(q=>q.id===s.trackedQuest&&q.stage==='active')??null,services:clone(d.game.services),
    ...projectInventory(engine),
    lampPanel:!s.battle?fieldLamps(engine,fire):null,
    dungeon:map?{fireSight:fireSight(engine,terrain),incidents:incidentView(d,s,map),machine:projectFieldMachinery(engine,systems,dialog),lowFuel:lowLamps(s),systems,wall,floorArt,scenes,name:map.name,region:map.region,floor:map.floor,location:clone(s.location),width:map.tiles[0].length,height:map.tiles.length,objects,here:current,background:d.assets.images[s.presentation.background]??d.assets.images[map.background],color:d.regions[map.region-1].color,...terrain}:null,
    dialog,battle,fieldNotes,busy:Boolean(s.waiting||s.battle),journal:clone(s.journal),log:s.log.slice(-20),notice:s.notice,ending:clone(s.ending),music:d.assets.audio[fieldMusic(d,s,s.presentation.music)]??null,
    ambience:d.assets.audio[fieldAmbience(d,s)]??null,se:null
  };
}
