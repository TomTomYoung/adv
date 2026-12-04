import {validHabits} from './monster-habits.js';
import {worldTravelDefinitionErrors} from './world-travel.js';
import {reinforcementDefinitionErrors} from './battle-reinforcements.js';
import {expeditionDefinitionErrors} from './expedition.js';
import {questOrderErrors} from './quest-order.js';
import {frontlineDefinitionErrors} from './battle-frontline.js';
import {gridDefinitionErrors} from './battle-grid.js';
import {preemptiveValid} from './battle-turns.js';
import {skillDefinition} from './skill-levels.js';
import {impactErrors} from './hazard-effects.js';
import {mapPatchErrors} from './map-mutations.js';
import {statusDefinitionsErrors,statusDurationValid} from './status-effects.js';
import {fireHazardsErrors} from './fire-hazards.js';
import {treasureErrors} from './treasures.js';
import {checkpointCommandValid} from './event-checkpoints.js';
import {interactionRangeValid} from './event-interaction.js';
import {restrictionValid} from './dungeon-restrictions.js';
import {castValid,transitionValid,durationValid} from './cast.js';
import {validateCellLayers} from './cell-layers.js';
import {validateWorld} from './world.js';
import {BATTLE_EVENT_PHASES} from './battle-events.js';
import {voxelAt} from './voxels.js';
import {validateDungeonArt} from './dungeon-art.js';
import {OUTDOOR_THEMES} from './outdoor-appearance.js';
import {INDOOR_THEMES} from './indoor-appearance.js';
import {validateQuestEvents} from './quest-events.js';
import {validateDungeons} from './dungeons.js';
import {validateConditionalFieldEvents} from './field-event-validation.js';
import {validateStories} from './story.js';
import {validatePresentation,colorValid,layerNameValid,targetValid} from './feedback-validation.js';
import {SKILL_EFFECTS} from './jobs.js';
import {validateJobs} from './job-validation.js';
import {COMMANDS} from './script.js';
import {EXPRESSION_OPS,isRecord,pathParts} from './expression.js';
export function validateContent(data){
  const errors=[],fail=(path,message)=>errors.push(`${path}: ${message}`),reference=(collection,id,path)=>{if(typeof id!=='string'||!Object.hasOwn(collection??{},id))fail(path,`参照先がありません: ${id}`);};
  const expression=(value,path,depth=0)=>{
    if(depth>32){fail(path,'式が深すぎます');return;}
    if(!isRecord(value))return;
    if('ref'in value){try{pathParts(value.ref);}catch(e){fail(path,e.message);}return;}
    if('format'in value){if(typeof value.format!=='string')fail(path,'formatは文字列です');Object.values(value.values??{}).forEach(v=>expression(v,path,depth+1));return;}
    if(!EXPRESSION_OPS.has(value.op))fail(path,`未知の式: ${value.op}`);
    if(['eq','ne','gt','gte','lt','lte','in','contains'].includes(value.op)&&(!Object.hasOwn(value,'left')||!Object.hasOwn(value,'right')))fail(path,'left/rightが必要です');
    if(value.op==='not'&&!Object.hasOwn(value,'arg'))fail(path,'argが必要です');
    if(value.op==='exists'&&!Object.hasOwn(value,'value'))fail(path,'valueが必要です');
    for(const key of ['left','right','arg','value'])if(key in value)expression(value[key],`${path}.${key}`,depth+1);
    if(value.args!==undefined){if(!Array.isArray(value.args))fail(path,'argsは配列です');else value.args.forEach(v=>expression(v,path,depth+1));}
    if(['and','or','add','sub','mul','div','mod','min','max','floor','ceil','round','abs','clamp'].includes(value.op)&&(!Array.isArray(value.args)||!value.args.length))fail(path,'argsが必要です');
    if(value.op==='record_count'){if(!['battles','wins','escapes','losses','repels','interruptions','kills','encounters'].includes(value.metric))fail(path,'戦績項目不正');if(value.metric==='kills')reference(data.enemies,value.id,path);if(value.metric==='encounters')reference(data.encounters,value.id,path);if(value.sinceQuest)reference(data.quests,value.sinceQuest,path);}
    if(value.op==='object_state'&&!data.maps[value.map]?.objects.some(o=>o.id===value.object))fail(path,'object_stateの配置物がありません');
    if(value.op==='has_item')reference(data.items,value.item,path);
    if(value.op==='has_member'||value.op==='has_status')reference(data.actors,value.actor,path);
  };
  const checkpointBegins=new Set(),checkpointCommits=[];
  const commands=(list,path,depth=0,inBattleEvent=false)=>{
    if(!Array.isArray(list)){fail(path,'commandsは配列です');return;}
    if(depth>32){fail(path,'入れ子が深すぎます');return;}
    list.forEach((c,i)=>{
      const at=`${path}[${i}]`;if(!isRecord(c)||!COMMANDS.has(c.op)){fail(at,`未知の命令: ${c?.op}`);return;}
      for(const key of ['condition','value','amount','count','text','target'])if(c[key]!==undefined)expression(c[key],at);
      if(['say','narrate'].includes(c.op)&&typeof c.text!=='string'&&!c.text?.format)fail(at,'本文が必要です');
      if(['call','jump'].includes(c.op))reference(data.scripts,c.script,at);
      if(c.op.startsWith('event.checkpoint.')&&!checkpointCommandValid(data,c))fail(at,'イベントチェックポイントの命令が不正です');
      if(c.op==='event.checkpoint.begin'){if(checkpointBegins.has(c.id))fail(at,'イベントチェックポイントIDが重複しています');checkpointBegins.add(c.id);}
      if(c.op==='event.checkpoint.commit')checkpointCommits.push({id:c.id,at});
      if(c.op.startsWith('dungeon.restriction.')&&!restrictionValid(data,c,c.op==='dungeon.restriction.set'))fail(at,'迷宮の封印・禁止命令が不正です');
      if(c.op==='battle.end'&&!inBattleEvent)fail(at,'battle.end は戦闘中イベント専用です');
      if(inBattleEvent&&!['event.checkpoint.commit','dungeon.restriction.set','dungeon.restriction.clear','say','narrate','choice','if','switch','set','add','flag.set','story.action','fire.portable.set','battle.end','scene.cast','scene.cast.clear','wait','effect.play','audio.se','screen.set','screen.clear'].includes(c.op))fail(at,'戦闘中イベントで許可されていない命令です');
      if(c.op==='battle.start'){
        if(c.battleMode!==undefined&&!['classic','grid','frontline'].includes(c.battleMode)||c.movement!==undefined&&!['fixed','step'].includes(c.movement))fail(at,'戦闘モード・移動不正');
        if(c.preemptive!==undefined&&!preemptiveValid(c.preemptive))fail(at,'先制定義不正');
        reference(data.encounters,c.encounter,at);
        if(c.id!==undefined&&(typeof c.id!=='string'||!c.id.trim()))fail(at,'強制戦闘ID不正');
        if(c.events!==undefined){
          if(!Array.isArray(c.events)||!c.events.length)fail(at,'戦闘イベントの配列が必要です');
          const ids=new Set();
          for(const e of Array.isArray(c.events)?c.events:[]){
            if(!isRecord(e)||typeof e.id!=='string'||!e.id||ids.has(e.id)){fail(at,'戦闘イベントID不正・重複');continue;}ids.add(e.id);
            if(!Array.isArray(e.triggers)||!e.triggers.length||new Set(e.triggers).size!==e.triggers.length||e.triggers.some(t=>!BATTLE_EVENT_PHASES.includes(t)))fail(at,'戦闘イベント起動条件不正');
            if(e.condition!==undefined)expression(e.condition,at);
            commands(e.commands,`${at}.events.${e.id}`,depth+1,true);
          }
        }
        if(c.events!==undefined||c.on_interrupt!==undefined)commands(c.on_interrupt,`${at}.on_interrupt`,depth+1);
        for(const key of ['on_win','on_lose','on_escape'])commands(c[key],`${at}.${key}`,depth+1,inBattleEvent);
      }
      if(c.op.startsWith('story.')){
        const story=data.quests[c.quest]?.story;if(!story)fail(at,'物語定義がありません');
        if(['story.action','story.journey'].includes(c.op)&&!story?.actions[c.action])fail(at,'物語行動がありません');
        if(c.op==='story.journey'&&!story?.actions[c.action]?.journey)fail(at,'移動行為の定義がありません');
        if(c.op==='story.scene'&&!story?.scenes[c.scene])fail(at,'物語場面がありません');
      }
      if(c.op.startsWith('quest.'))reference(data.quests,c.quest,at);
      if(c.op==='quest.complete'&&!data.quests[c.quest]?.outcomes[c.outcome])fail(at,'結末がありません');
      if(['item.give','item.take'].includes(c.op)&&typeof c.item==='string')reference(data.items,c.item,at);
      if(c.count!==undefined&&typeof c.count==='number'&&(!Number.isInteger(c.count)||c.count<1))fail(at,'個数は正の整数です');
      if(c.op==='map.teleport'){
        reference(data.maps,c.map,at);const m=data.maps[c.map];if(m?.voxels?voxelAt(m,null,{x:c.x,y:c.y,z:c.z??0})!=='.':(c.z??0)!==0||m?.tiles[c.y]?.[c.x]===undefined||m?.tiles[c.y]?.[c.x]==='#')fail(at,'移動座標が通行不能です');
        if(c.facing!==undefined&&!['north','east','south','west'].includes(c.facing))fail(at,'方角が不正です');
      }
      if(c.op==='hazard.impact')for(const e of impactErrors(data,c))fail(at,e);
      if(c.op==='map.patch')for(const e of mapPatchErrors(data,c.patch))fail(at,e);
      if(c.op==='cell.event.reset'&&(!data.maps[c.map]||data.maps[c.map].tiles[c.y]?.[c.x]===undefined||data.cellEvents[c.event]?.occurrence?.reset!=='manual'))fail(at,'回数リセットはmanualの実在する進入イベントに限ります');
      if(['treasure.collect','treasure.reset'].includes(c.op)){const t=data.maps[c.map]?.objects.find(o=>o.id===c.object)?.treasure;if(!t||c.op==='treasure.reset'&&t.reset!=='manual')fail(at,'トレジャーの参照・リセット規則が不正です');}
      if(c.op==='status.apply'&&c.duration!==undefined&&!statusDurationValid(c.duration))fail(at,'状態異常の持続が不正です');
      if(c.op==='status.apply'&&c.level!==undefined&&(!Number.isInteger(c.level)||c.level<1||c.level>3))fail(at,'状態異常Lvが不正です');
      if(c.op==='fire.portable.set'&&(!Number.isInteger(c.fuel)||c.fuel<0||c.fuel>100000||c.fuel>0&&!Object.values(data.dungeons??{}).some(d=>Object.values(d.systems).some(s=>s.use==='fire_network'&&s.effects[c.effect]))))fail(at,'携行松明の効果・燃料が不正です');
      if(c.op==='object.state.set'){const map=data.maps[c.map];if(!map?.objects.some(o=>o.id===c.object))fail(at,'object.state.setは実在するmap/objectを指定します');}
      if(['say','narrate'].includes(c.op)&&c.character!==undefined)reference(data.characters,c.character,at);
      if(['scene.cast','scene.cast.clear'].includes(c.op)&&!transitionValid(c.transition))fail(at,'人物演出の時間・補間設定不正');
      if(c.op==='wait'&&!durationValid(c.duration))fail(at,'ウェイトは0〜10000msの整数です');
      if(c.op==='effect.play'&&c.wait!==undefined&&typeof c.wait!=='boolean')fail(at,'waitは真偽値です');
      if(c.op==='scene.cast'&&!castValid({mode:c.mode??'stage',cast:c.cast},data))fail(at,'人物演出の配置・参照不正');
      if(c.op==='scene.background')reference(data.assets.images,c.asset,at);
      if(c.op==='audio.bgm')reference(data.assets.audio,c.asset,at);
      if(c.op==='audio.se'){reference(data.assets.audio,c.asset,at);if(c.volume!==undefined&&(!Number.isFinite(c.volume)||c.volume<0||c.volume>1))fail(at,'音量は0〜1です');}
      if(['audio.se','effect.play'].includes(c.op)&&c.delay!==undefined&&(!Number.isFinite(c.delay)||c.delay<0||c.delay>5000))fail(at,'遅延は0〜5000msです');
      if(c.op==='effect.play'){reference(data.effects,c.effect,at);if(c.target!==undefined&&!targetValid(c.target))fail(at,'演出の対象が不正です');if(c.target?.startsWith('actor:'))reference(data.actors,c.target.slice(6),at);}
      if(['screen.set','screen.clear'].includes(c.op)&&!layerNameValid(c.layer))fail(at,'レイヤー名が不正です');
      if(c.op==='screen.set'&&(!colorValid(c.color)||!Number.isFinite(c.opacity)||c.opacity<0||c.opacity>.65||(c.shade!==undefined&&typeof c.shade!=='boolean')))fail(at,'画面レイヤーが不正です');
      if(['status.apply','status.remove'].includes(c.op))reference(data.statuses,c.status,at);
      if(c.op==='skill.train'){reference(data.actors,c.actor,at);if(!skillDefinition(data,c.skill))fail(at,'訓練技能参照不正');}
      if(c.op==='skill.action'){reference(data.actors,c.actor,at);if(!data.jobProfile.skillActions?.includes(c.action))fail(at,'成長行動参照不正');}
      if(c.op==='job.change'){reference(data.actors,c.actor,at);reference(data.jobs,c.job,at);}
      if(c.op==='job.action'){reference(data.actors,c.actor,at);reference(data.fieldAbilities,c.ability,at);}
      if(c.op==='party.join'||c.op==='party.leave')reference(data.actors,c.actor,at);
      if(['set','add','random.set'].includes(c.op)){try{const p=pathParts(c.target);if(!['vars','flags','local'].includes(p[0]))fail(at,'書込先の領域が不正です');}catch(e){fail(at,e.message);}}
      if(c.op==='flag.set'){try{pathParts(`flags.${c.key}`);}catch(e){fail(at,e.message);}}
      if(c.op==='choice'){
        if(!Array.isArray(c.options)||!c.options.length){fail(at,'選択肢が必要です');return;}
        const ids=new Set();for(const option of c.options){if(!option.id||ids.has(option.id))fail(at,'選択肢IDがないか重複しています');ids.add(option.id);if(option.storyAction&&!data.quests[option.storyAction.quest]?.story?.actions[option.storyAction.action])fail(at,'物語選択の参照不正');if(typeof option.text!=='string')fail(at,'選択肢本文がありません');if(option.condition)expression(option.condition,at);if(option.visibleWhen)expression(option.visibleWhen,at);commands(option.commands,at,depth+1,inBattleEvent);}
        if(!c.options.some(o=>o.condition!==false&&o.visibleWhen!==false))fail(at,'選べる可能性のある選択肢が必要です');
        // Conditional choices may cover disjoint reachable states. Scenario route tests
        // verify an enabled route in every reached scene, also without resources.
      }
      if(c.op==='if'){commands(c.then,`${at}.then`,depth+1,inBattleEvent);commands(c.else,`${at}.else`,depth+1,inBattleEvent);}
      if(c.op==='switch'){for(const item of c.cases??[])commands(item.commands,at,depth+1,inBattleEvent);commands(c.default,at,depth+1,inBattleEvent);}
      if(c.op==='random.branch'){if(!Array.isArray(c.branches)||!c.branches.length)fail(at,'分岐が必要です');for(const b of c.branches??[]){if(!(b.weight>0))fail(at,'weightは正です');commands(b.commands,at,depth+1,inBattleEvent);}}
    });
  };
  errors.push(...statusDefinitionsErrors(data));
  for(const d of Object.values(data.dungeons??{}))errors.push(...fireHazardsErrors(data,d,expression));
  errors.push(...expeditionDefinitionErrors(data),...validatePresentation(data),...validateJobs(data),...validateStories(data,expression),...validateWorld(data),...worldTravelDefinitionErrors(data));
  for(const c of data.expedition?.camps??[])if(c.condition!==undefined)expression(c.condition,`expedition.camps.${c.id}.condition`);
  for(const [id,r] of Object.entries(data.expedition?.workshop?.recipes??{}))if(r?.condition!==undefined)expression(r.condition,`expedition.workshop.recipes.${id}.condition`);
  errors.push(...reinforcementDefinitionErrors(data),...gridDefinitionErrors(data),...frontlineDefinitionErrors(data));
  errors.push(...questOrderErrors(data));
  if(data.game.schemaVersion!==1)fail('game','schemaVersion未対応');
  reference(data.scripts,data.game.startScript,'game.startScript');
  for(const id of data.game.initial.members)reference(data.actors,id,'initial.members');
  for(const [key,max] of [['criticalRate',1],['preemptiveRate',0.5]]){
    const rate=data.system[key];
    if(!Number.isFinite(rate)||rate<0||rate>max)fail('system.'+key,'確率が範囲外です');
  }
  if(data.game.initial.members.length>data.system.maxParty)fail('initial.members','人数超過');
  for(const [id,s] of Object.entries(data.scripts))commands(s.commands,`scripts.${id}`);
  for(const {id,at} of checkpointCommits)if(!checkpointBegins.has(id))fail(at,'確定するイベントチェックポイントの開始命令がありません');
  for(const [id,formula] of Object.entries(data.formulas))expression(formula,`formulas.${id}`);
  for(const [id,skill] of Object.entries(data.skills)){
    if(!['enemy','ally','self','all_enemies','all_allies'].includes(skill.target)||!Number.isInteger(skill.mp)||skill.mp<0)fail(id,'スキル対象・MPが不正です');
    for(const effect of skill.effects??[]){if(!SKILL_EFFECTS.has(effect.type))fail(id,'未知のスキル効果');if(effect.formula)reference(data.formulas,effect.formula,id);if(effect.status)reference(data.statuses,effect.status,id);if(effect.amount!==undefined&&(!Number.isFinite(effect.amount)||effect.amount<0))fail(id,'効果量が不正です');}
  }
  for(const [id,a] of Object.entries(data.actors)){for(const skill of a.skills)reference(data.skills,skill,id);if(a.portrait)reference(data.assets.images,a.portrait,id);}
  for(const [id,enemy] of Object.entries(data.enemies)){
    if(enemy.allyCallWhen!==undefined && (!enemy.allyCall || enemy.allyCallWhen!=='equipped_wounded_ally'))fail(id,'増援要請の条件が不正です');
    if(enemy.allyCall!==undefined && (!Object.hasOwn(data.enemies,enemy.allyCall) || data.enemies[enemy.allyCall].allyCall))fail(id,'呼び出す魔物が不正です');
    if(enemy.ecology!==undefined && !['ant','bee','bear'].includes(enemy.ecology))fail(id,'魔物の分類が不正です');
    if(enemy.minEncounterLevel!==undefined&&(!Number.isSafeInteger(enemy.minEncounterLevel)||enemy.minEncounterLevel<1||enemy.minEncounterLevel>data.system.maxLevel))fail(id,'最低遭遇Lvが不正です');
    if(enemy.habits!==undefined&&!validHabits(enemy.habits))fail(id,'習性のIDまたは重複が不正です');
    if(enemy.actionMode!==undefined&&enemy.actionMode!=='rules')fail(id,'未知の行動選択方式です');
  }
  for(const [id,e] of Object.entries(data.enemies)){if(!e.drop||!Object.hasOwn(data.items,e.drop.item)||!Number.isFinite(e.drop.chance)||e.drop.chance<0||e.drop.chance>1)fail(id,'宝箱のアイテム・確率不正');reference(data.assets.images,e.sprite,id);for(const rule of e.ai){reference(data.skills,rule.skill,id);if(!['self','random','weakest','afflicted','unbuffed','guarding','bleeding','wet','injured'].includes(rule.target))fail(id,'敵の対象選択が不正です');if(['guarding','bleeding','wet'].includes(rule.target)&&data.skills[rule.skill]?.target!=='enemy')fail(id,'隊員の状態を指定する対象は単体の敵への技能だけに指定できます');if(rule.target==='injured' && data.skills[rule.skill]?.target!=='ally')fail(id,'負傷した魔物を選ぶ技能は単体支援のみです');if(rule.target==='afflicted'&&(data.skills[rule.skill]?.target!=='ally'||!data.skills[rule.skill]?.effects?.some(e=>e.type==='cleanse')||data.skills[rule.skill].effects.some(e=>!['cleanse','heal'].includes(e.type))))fail(id,'状態異常対象は単体解除技能だけに指定できます');if(rule.target==='unbuffed'&&(data.skills[rule.skill]?.target!=='ally'||!data.skills[rule.skill]?.effects?.length||data.skills[rule.skill].effects.some(e=>e.type!=='buff')))fail(id,'未補強対象は単体補助技能だけに指定できます');if(rule.condition)expression(rule.condition,id);}}
  if(data.game.tavern){const ids=data.game.tavern.candidates;if(!Array.isArray(ids)||new Set(ids).size!==ids.length)fail('tavern','候補一覧が不正です');else for(const id of ids)reference(data.actors,id,'tavern');}
  for(const [id,e] of Object.entries(data.encounters)){if(!e.enemies?.length)fail(id,'敵が必要です');for(const enemy of e.enemies??[])reference(data.enemies,enemy,id);}
  for(const [id,item] of Object.entries(data.items)){if(item.script)reference(data.scripts,item.script,id);if(item.battleSkill)reference(data.skills,item.battleSkill,id);}
  for(const good of data.shops.goods){reference(data.items,good.item,'shop');if(!Number.isInteger(good.price)||good.price<0)fail('shop','価格不正');if(good.condition!==undefined)expression(good.condition,'shop.condition');}
  const serviceIds=new Set();
  for(const service of data.game.services){
    reference(data.scripts,service.script,'services');
    if(!service.id||serviceIds.has(service.id)||service.interior!==undefined&&typeof service.interior!=='boolean')fail('services','施設サービスのID・室内許可が不正です');
    serviceIds.add(service.id);
  }
  for(const d of Object.values(data.dungeons??{}))for(const s of Object.values(d.systems))if(s.use==='map_connections')for(const link of s.links??[])if(link.condition!==undefined)expression(link.condition,`${d.id}/${link.id}`);
  for(const region of data.regions)if(region.kind==='story'){if(!region.name||!region.description||region.entrance!==undefined)fail('region','物語地域は名前・説明が必要で、迷宮入口を持ちません');}else reference(data.maps,region.entrance,'region');
  for(const [id,map] of Object.entries(data.maps)){
    if(map.outdoor!==undefined&&!OUTDOOR_THEMES.includes(map.outdoor))fail(id,'屋外描画テーマが不正です');
    if(map.indoor!==undefined&&!INDOOR_THEMES.includes(map.indoor))fail(id,'室内描画テーマが不正です');
    if(map.indoor!==undefined&&map.outdoor!==undefined)fail(id,'屋外と室内の描画テーマは併用できません');
    if(id!==map.id||!Array.isArray(map.tiles)||!map.tiles.length){fail(id,'マップ構造不正');continue;}
    const width=map.tiles[0].length;
    if(map.tiles.some(row=>typeof row!=='string'||row.length!==width||/[^#.]/.test(row)))fail(id,'タイルは同じ幅の #/. 文字列です');
    const ids=new Set();for(const object of map.objects){
      if(ids.has(object.id))fail(id,`object ID重複: ${object.id}`);ids.add(object.id);
      if(map.voxels?voxelAt(map,null,{x:object.x,y:object.y,z:object.z??0})!=='.':map.tiles[object.y]?.[object.x]!=='.')fail(id,`object座標不正: ${object.id}`);
      if(object.edge!==undefined&&(!['north','east','south','west'].includes(object.edge)||object.trigger!=='interact'||object.blocking))fail(id,'エッジ配置は有効な方向・interact・非blockingが必要です');
      if(!['enter','interact'].includes(object.trigger))fail(id,'トリガーが不正です');
      if(!interactionRangeValid(object))fail(id,`操作位置が不正です: ${object.id}`);
      if(object.treasure){errors.push(...treasureErrors(data,object.treasure));if(object.treasure.condition!==undefined)expression(object.treasure.condition,id);if(object.trigger!=='interact'||object.once)fail(id,'トレジャーはinteract・once:falseを指定します');}
      reference(data.scripts,object.script,id);for(const key of ['condition','visibleWhen','markerWhen'])if(object[key]!==undefined)expression(object[key],id);
    }
    reference(data.encounters,map.encounter,id);reference(data.assets.images,map.background,id);reference(data.assets.audio,map.music,id);
    for(const pool of [map.encounterPool,map.frontlineEncounterPool])if(pool!==undefined){if(!Array.isArray(pool)||!pool.length)fail(id,'遭遇候補が必要です');else for(const e of pool){reference(data.encounters,e.encounter,id);if(!Number.isFinite(e.weight)||e.weight<=0)fail(id,'遭遇重みは正数です');}}
    const start=map.entrance;if(map.voxels?voxelAt(map,null,{x:start.x,y:start.y,z:start.z??0})!=='.':map.tiles[start.y]?.[start.x]!=='.')fail(id,'入口不正');
    // Ignore locked objects when checking geometric connectivity; their scripts unlock them.
    const seen=new Set([`${start.x},${start.y}`]),queue=[[start.x,start.y]];
    for(let n=0;n<queue.length;n++){const [x,y]=queue[n];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const key=`${x+dx},${y+dy}`;if(map.tiles[y+dy]?.[x+dx]==='.'&&!seen.has(key)){seen.add(key);queue.push([x+dx,y+dy]);}}}
    for(const o of map.objects)if(!map.voxels&&!seen.has(`${o.x},${o.y}`))fail(id,`到達不能: ${o.id}`);
  }
  for(const [id,q] of Object.entries(data.quests)){
    if(q.schemaVersion!==1||q.id!==id||typeof q.title!=='string')fail(id,'依頼定義不正');
    if(q.requires)expression(q.requires,id);for(const o of Object.values(q.outcomes??{}))if(o.requires)expression(o.requires,id);
    if(q.requiredParty!==undefined){if(!Array.isArray(q.requiredParty)||!q.requiredParty.length||new Set(q.requiredParty).size!==q.requiredParty.length)fail(id,'同行者一覧が不正です');else for(const actor of q.requiredParty)reference(data.actors,actor,id);}
    if(!q.model?.world?.truth||!q.model?.agents?.length||!Array.isArray(q.model?.reveal?.retroactiveTargets))fail(id,'シナリオモデルが不足しています');
    if(Object.keys(q.outcomes??{}).length<2)fail(id,'結末は2つ以上必要です');
    for(const [name,outcome] of Object.entries(q.outcomes??{}))if(!outcome.text||!Number.isInteger(outcome.gold)||outcome.gold<0||!Number.isInteger(outcome.xp)||outcome.xp<0||outcome.gems!==undefined&&(!Number.isSafeInteger(outcome.gems)||outcome.gems<0||outcome.gems>1e9))fail(`${id}/${name}`,'結末・報酬不正');
    for(const spot of q.locations??[]){const m=data.maps[spot.map];if(!m?.objects.some(o=>o.id===spot.object))fail(id,'依頼の探索地点がありません');}
  }
  errors.push(...validateCellLayers(data,expression),...validateDungeons(data),...validateDungeonArt(data),...validateQuestEvents(data,expression),...validateConditionalFieldEvents(data,expression));
  return errors;
}
