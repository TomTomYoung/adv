import {playableBattleMode} from '../core/battle-modes.js';
import {battleAlive,frontlineState,frontlineRows,frontlineObjectErrors} from '../core/frontline-lifecycle.js';
import {xpThreshold} from '../core/progression.js';
import {GameEngine} from '../core/engine.js';
import {frontlineTargetingErrors,frontlineProfile,frontlineTargetPlan} from '../core/frontline-targeting.js';
import {battleSkillPlan,activeActor,continuePreemptive} from '../core/battle.js';
import {frontlineUnits,frontPosition,twoRankPositions} from '../core/battle-frontline.js';
import {unitKey} from '../core/buffs.js';
import {applyStatus} from '../core/status-effects.js';
export const testerProfile=(overrides={})=>({aim:'unit',range:{min:1,max:5},allyRange:{min:0,max:2},area:{shape:'single'},friendlyFire:false,maxAffected:30,resolution:'simultaneous',order:'front_to_back',reevaluate:'alive',damageSeries:{mode:'constant',basis:'power',start:1,step:0},...overrides});
export function testerPreset(data,name='ranks'){
 const actor=id=>({id,depth:0,lane:0,hp:500,mp:100,str:30,vit:8,int:30,agi:20,range:1,status:''}),eid=Object.keys(data.enemies)[0],enemy=(i,depth=0,lane=i)=>({id:eid,depth,lane,hp:500,mp:100,str:20,vit:4,int:20,agi:10,range:1,status:'',reaction:false});
 const allies=data.game.initial.members.slice(0,2).map((id,i)=>({...actor(id),lane:i*4}));let enemies=[enemy(0,0,0),enemy(1,0,4),enemy(2,1,2),enemy(3,2,2)];
 if(name==='rear_only'){allies.splice(1);allies[0].depth=1;enemies=[enemy(0,2,2)];}
 if(name==='no_front'){allies[0].depth=1;allies[1].depth=1;enemies=[enemy(0,1,0),enemy(1,2,2)];}
 if(name==='front_rear'){allies[1].depth=1;enemies=[enemy(0,0,2),enemy(1,2,2)];}
 if(name==='crowd')enemies=Array.from({length:5},(_,i)=>enemy(i,0,i));
 if(name==='widths'){const ids=[...new Map(Object.values(data.enemies).map(e=>[e.sprite,e.id])).values()];enemies=Array.from({length:5},(_,i)=>({...enemy(i),id:ids[i%ids.length]}));}
 if(name==='cross')enemies=[enemy(0,0,2),enemy(1,1,2),enemy(2,1,1),enemy(3,1,3),enemy(4,2,2),enemy(5,2,3)];
 if(name==='interrupt'){enemies=Array.from({length:3},(_,i)=>({...enemy(i),reaction:i===0}));}
 if(['body_retreat','revive_expand'].includes(name)){
  const ids=Object.keys(data.actors).slice(0,6);allies.splice(0,allies.length,...ids.map((id,i)=>({...actor(id),depth:i===5?1:0,lane:i%5,down:name==='body_retreat'?i<5:i>0})));
 }
 if(name==='two_rows'){allies[1].depth=1;}
 if(name==='zombies'){enemies=[{...enemy(0,0,0),down:true,remain:true},enemy(1,1,0),enemy(2,2,2)];}
 return {version:1,seed:20261014,mode:playableBattleMode(data,'frontline'),allies,enemies,profile:testerProfile({area:{shape:name==='cross'?'cross4':name==='interrupt'?'row':'single'},resolution:name==='interrupt'?'sequential':'simultaneous'}),presentation:{overlap:.33,rowScale:[1,.85,.7]},preemptive:null};
}
// A normal battle with the real species AI and level-up grants.
export function createSkeletonTrial(base,mode=playableBattleMode(base,'frontline')){
 if(playableBattleMode(base,mode)!==mode)throw Error(mode==='grid'?'Grid戦闘は凍結中です。':'前中後衛戦闘は凍結中です。');
 if(!['classic','grid','frontline'].includes(mode))throw Error('戦闘方式が不正です。');
 const id='skeleton_trial', encounter={id,text:'白骨の一団が現れた。',escape:true,
   enemies:['skeleton_5_blades','skeleton_5_buckler','skeleton_5_ribbow'],
   enemyPositions:[{x:2,y:2},{x:1,y:2},{x:2,y:0}],
   frontlinePositions:[{lane:2,depth:0},{lane:1,depth:0},{lane:2,depth:2}]};
 const g=new GameEngine({...base,encounters:{...base.encounters,[id]:encounter}},42);
 while(g.state.waiting?.type==='text')g.dispatch({type:'advance'});
 g.award(0,xpThreshold(base,7),g.state.members);
 g.startBattle(id,{win:[],lose:[],escape:[]},{battleMode:mode});
 return g;
}
// A prototype overrides audio only in this tester. The adopted trial uses the game catalog.
export function createSkillSparkTrial(base,mode,candidate='adopted'){
  if(!['classic','grid','frontline'].includes(mode)||!['adopted','a','b','c','d','e'].includes(candidate))throw Error('閃きの試聴設定が不正です。');
  const audio='se_skill_spark',dummy='spark_training_dummy',opponent=base.enemies.guard_1;
  const data={...base,
    game:{...base.game,initial:{...base.game.initial,members:['ada']},battle:{...base.game.battle,gridEnabled:true,frontlineEnabled:true}},
    enemies:{...base.enemies,[dummy]:{...opponent,id:dummy,name:'練習相手',stats:{...opponent.stats,hp:999,agi:0},ai:[{priority:1,skill:'guard',target:'self'}]}},
    encounters:{...base.encounters,skill_spark_trial:{text:'閃きの試聴',escape:true,enemies:[dummy]}}
  };
  if(candidate!=='adopted'){
    data.assets={...base.assets,audio:{...base.assets.audio,[audio]:`assets/audio/auditions/skill-spark/se_skill_spark_${candidate}.wav`}};
    data.sounds={...base.sounds,[audio]:{asset:audio,name:'閃き試聴 '+candidate.toUpperCase(),gain:.82}};
  }
  const g=new GameEngine(data,42);
  while(g.state.waiting?.type==='text')g.dispatch({type:'advance'});
  g.state.actors.ada.weaponTypeUses={sword:14};
  g.state.actors.ada.learnedSkills=['weapon_sword_cut'];
  g.startBattle('skill_spark_trial',{win:[],lose:[],escape:[]},{battleMode:mode,naturalPreemptive:false});
  g.state.rng=1; // Replay the same successful first attack with every sound and ruleset.
  return g;
}
// Convert an older case on import; invalid or overlapping source slots still fail validation.
export function importTesterCase(c){
 if(c?.mode!=='frontline'||!Array.isArray(c.allies)||!c.allies.some(u=>u.depth===2))return c;
 if(c.allies.some(u=>!Number.isInteger(u.depth)||u.depth<0||u.depth>2||!Number.isInteger(u.lane)||u.lane<0||u.lane>4)||
    new Set(c.allies.map(u=>u.depth*5+u.lane)).size!==c.allies.length)return c;
 const positions=twoRankPositions(Object.fromEntries(c.allies.map(u=>[u.id,u])));
 return {...c,allies:c.allies.map(u=>({...u,...positions[u.id]}))};
}
export function validateTesterCase(data,c){
 if(playableBattleMode(data,c?.mode)!==c?.mode)return [c.mode==='grid'?'Grid戦闘は凍結中です。':'前中後衛戦闘は凍結中です。'];
 const errors=[];if(c?.version!==1||!['classic','grid','frontline'].includes(c.mode)||!Number.isInteger(c.seed))return ['テストケースの版・方式・シードが不正です。'];
 for(const [side,db] of [['allies',data.actors],['enemies',data.enemies]]){
  const maxDepth=c.mode==='frontline'&&side==='allies'?1:2,maxUnits=(maxDepth+1)*5;
  const rows=c[side];if(!Array.isArray(rows)||rows.length<1||rows.length>maxUnits){errors.push(`${side}: 個体数は1〜${maxUnits}です。`);continue;}
  const slots=new Set();for(const u of rows){if(!db[u.id]||!Number.isInteger(u.depth)||u.depth<0||u.depth>maxDepth||!Number.isInteger(u.lane)||u.lane<0||u.lane>4||slots.has(`${u.depth},${u.lane}`))errors.push(`${side}: 個体・段・左右順が不正または重複しています。`);slots.add(`${u.depth},${u.lane}`);for(const k of ['hp','mp','str','vit','int','agi','range'])if(!Number.isInteger(u[k])||u[k]<(k==='hp'||k==='range'?1:0)||u[k]>(k==='range'?5:9999))errors.push(`${side}: ${k}が範囲外です。`);if(u.status&&!data.statuses[u.status])errors.push('状態異常が不正です。');}
 }
 for(const u of [...(c.allies??[]),...(c.enemies??[])])for(const k of ['down','remain'])if(u[k]!==undefined&&typeof u[k]!=='boolean')errors.push('戦闘不能・残留指定不正');
 if(c.mode!=='frontline'&&[...(c.allies??[]),...(c.enemies??[])].some(u=>u.down||u.remain))errors.push('戦闘不能・残留の開始設定はFrontline専用です。');
 errors.push(...frontlineObjectErrors(c.objects));
 if(c.knockback&&(!Number.isInteger(c.knockback.distance)||c.knockback.distance<1||c.knockback.distance>3||!Number.isInteger(c.knockback.collisionDamage)||c.knockback.collisionDamage<0||c.knockback.collisionDamage>9999))errors.push('ノックバック設定不正');
 if(new Set(c.allies?.map(u=>u.id)).size!==c.allies?.length)errors.push('味方人物が重複しています。');
 if(c.presentation&&(!Number.isFinite(c.presentation.overlap)||c.presentation.overlap<0||c.presentation.overlap>.5||!Array.isArray(c.presentation.rowScale)||c.presentation.rowScale.length!==3||c.presentation.rowScale.some(v=>!Number.isFinite(v)||v<=0||v>1.5)))errors.push('描画設定不正');
 errors.push(...frontlineTargetingErrors(c.profile));return errors;
}
export function createTesterEngine(base,config,{manualTurns=true}={}){
 const errors=validateTesterCase(base,config);if(errors.length)throw Error(errors.join('\n'));
 const data=structuredClone(base);data.game.initial.members=config.allies.map(u=>u.id);data.system.maxParty=15;
 const configureSkill=(id,u)=>{data.skills[id]={name:'検証用通常攻撃',mp:0,target:'enemy',effects:[{type:'damage',formula:'physical',element:'physical'}],frontlineTargeting:testerProfile({range:{min:1,max:u.range}})};};
 data.skills.lab_strike={name:'設定攻撃',mp:2,maxTargets:8,target:'enemy',effects:[{type:'damage',formula:'physical',element:'physical'}],frontlineTargeting:structuredClone(config.profile)};
 const labSkills={
 lab_revive:{name:'検証：復活（フロントライン専用）',target:'ally',states:['down'],effects:[{type:'heal',amount:100}]},
 lab_remove:{name:'検証：敵を排除（フロントライン専用）',target:'enemy',states:['alive','down'],effects:[{type:'frontline_remove'}]},
 lab_exile:{name:'検証：味方を排除（フロントライン専用）',target:'ally',states:['alive','down'],effects:[{type:'frontline_remove'}]},
 lab_push:{name:'検証：敵を押す（フロントライン専用）',target:'enemy',effects:[{type:'frontline_knockback',...(config.knockback??{distance:1,collisionDamage:25})}]},
 lab_push_ally:{name:'検証：味方を押す（フロントライン専用）',target:'ally',effects:[{type:'frontline_knockback',...(config.knockback??{distance:1,collisionDamage:25})}]},
 lab_corpse_mp:{name:'検証：戦闘不能者のMP回復（フロントライン専用）',target:'ally',states:['down'],effects:[{type:'restore_mp',amount:10}]}
 };
 if(config.mode==='frontline')for(const [id,{states,...skill}] of Object.entries(labSkills))data.skills[id]={...skill,mp:0,frontlineTargeting:testerProfile({targetStates:states??['alive']})};
 const grants=id=>[id,'lab_strike',...(config.mode==='frontline'?Object.keys(labSkills):[])].map(skill=>({skill,level:1,api:'battle.skill',target:data.skills[skill].target,maxTargets:8,lifetime:'equipped'}));
 for(const u of config.allies){const spec=data.actors[u.id],job=structuredClone(data.jobs[spec.initialJob]),jid=`lab_${u.id}`,sid=`lab_${u.id}_attack`;configureSkill(sid,u);job.id=jid;job.stats=Object.fromEntries(Object.keys(job.stats).map(k=>[k,0]));job.grants.push(...grants(sid));data.jobs[jid]=job;spec.initialJob=jid;spec.initialEquipment=[];Object.assign(spec.stats,Object.fromEntries(['hp','mp','str','vit','int','agi'].map(k=>[k,u[k]])));}
 const enemyIds=config.enemies.map((u,i)=>{const id=`lab_enemy_${i}`,sid=id+'_attack';configureSkill(sid,u);const e=structuredClone(data.enemies[u.id]);e.frontlineDefeat=u.remain?'remain':'remove';e.id=id;e.name+=` ${i+1}`;Object.assign(e.stats,Object.fromEntries(['hp','mp','str','vit','int','agi'].map(k=>[k,u[k]])));e.ai=[{skill:sid,priority:1,target:'weakest'}];delete e.preemptive;delete e.classSkill;delete e.family;data.enemies[id]=e;return id;});
 data.encounters.lab_battle={...(config.mode==='frontline'?{frontlineObjects:structuredClone(config.objects??[]),frontlineDown:[...config.allies.filter(u=>u.down).map(u=>'actor:'+u.id),...config.enemies.flatMap((u,i)=>u.down?['enemy:enemy_'+i]:[])]}:{}),text:'バトルテスター',escape:true,enemies:enemyIds,battleMode:config.mode,frontlinePositions:config.enemies.map(({depth,lane})=>({depth,lane})),enemyPositions:config.enemies.map(({depth,lane})=>({x:lane,y:2-depth})),frontlineReactions:Object.fromEntries(config.enemies.flatMap((u,i)=>u.reaction?[[`enemy:enemy_${i}`,[{on:'onHit',skill:'guard',cancelRemaining:true}]]]:[])),...(config.preemptive?{preemptive:config.preemptive}:{})};
 const engine=new GameEngine(data,config.seed);engine.state.vm=[];engine.state.waiting=null;engine.state.battle=null;engine.state.battleResult=null;engine.state.rng=(config.seed>>>0)||1;engine.state.partyFormation=Object.fromEntries(config.allies.map(({id,depth,lane})=>[id,{x:lane,y:depth}]));engine.state.partyFrontlineFormation=Object.fromEntries(config.allies.map(({id,depth,lane})=>[id,{depth,lane}]));
 delete engine.state.presentation.message;delete engine.state.presentation.cast;delete engine.state.presentation.castCue;
 for(const u of config.allies){const a=engine.state.actors[u.id];a.hp=u.hp;a.mp=u.mp;a.statuses=[];if(u.status)applyStatus(data,engine.state,a,u.status);}
 engine.startBattle('lab_battle',{win:[],lose:[],escape:[]},{battleMode:config.mode,manualTurns:true,naturalPreemptive:false});
 for(let i=0;i<config.enemies.length;i++)if(engine.state.battle&&config.enemies[i].status)applyStatus(data,engine.state,engine.state.battle?.enemies[i],config.enemies[i].status);
 // Install all statuses before allowing the normal queue (including enemy
 // initiative/preemptive actions) to advance. Diagnostic pacing is the default.
 if(!manualTurns&&engine.state.battle){delete engine.state.battle.manualTurns;continuePreemptive(engine);}
 return engine;
}
export function testerCurrentUnit(engine){const b=engine.state.battle;if(!b)return null;const actor=activeActor(engine);if(actor)return 'actor:'+actor;if(b.preemptive?.side==='enemies')return unitKey(b.enemies.filter(e=>battleAlive(engine.state,e)).sort((a,c)=>c.stats.agi-a.stats.agi)[0]);return b.turnQueue?.[b.turnIndex]??null;}
export function testerPlan(engine,sourceKey,skillId,targetKey){
 const source=frontlineUnits(engine.state).find(u=>unitKey(u)===sourceKey);if(!source)return {ok:false,reason:'行動者を選択してください。'};
 if(!source.instance)return battleSkillPlan(engine,source.id,skillId,engine.state.battle.mode==='classic'?targetKey?.replace(/^(actor|enemy):/,''):targetKey);
 if(engine.state.battle.mode==='frontline')return frontlineTargetPlan(engine,source,engine.data.skills[skillId],skillId,targetKey,{limit:8});
 return {ok:false,reason:'敵の指定攻撃プレビューはFrontlineで利用できます。'};
}
export function testerSnapshot(engine){const b=engine.state.battle;return b?{round:b.round,queue:b.turnQueue,index:b.turnIndex,rng:engine.state.rng,rows:frontlineRows(engine.state),removed:structuredClone(b.frontline?.removed??{}),objects:structuredClone(b.frontline?.objects??[]),current:testerCurrentUnit(engine),positions:structuredClone(b.frontline?.positions??b.grid?.positions??{}),units:frontlineUnits(engine.state).map(u=>({key:unitKey(u),hp:u.hp,mp:u.mp,state:frontlineState(engine.state,u),position:frontPosition(engine.state,u)}))}:null;}
