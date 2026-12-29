import {itemHealing} from './flame.js';
import {refillLamps} from './personal-lights.js';
import {syncFrontFormation} from './battle-frontline.js';
import {nextFormation} from './battle-formation.js';
import {trainSkill,recordSkillAction} from './skill-levels.js';
import {returnRecon,rearmTrap} from './scouting.js';
import {attemptIgnition} from './fire-hazards.js';
import {collectTreasure,treasureKey} from './treasures.js';
import {applyImpact} from './hazard-effects.js';
import {applyMapPatch} from './map-mutations.js';
import {applyStatus,removeStatus} from './status-effects.js';
import {cellEventKey,cellEntryId} from './cell-layers.js';
import {beginEventCheckpoint,commitEventCheckpoint} from './event-checkpoints.js';
import {setDungeonRestriction,clearDungeonRestriction} from './dungeon-restrictions.js';
import {initStory,enterStoryScene,applyStoryAction,storyCanAct,beginStoryJourney} from './story.js';
import {emitFeedback,setScreenLayer} from './feedback.js';
import {clone,setPath,pathParts} from './expression.js';
import {resumeBattleEvent,interruptBattle} from './battle-events.js';
import {signalFieldChange} from './field-signals.js';
import {setCast,beginPresentationWait} from './cast.js';
import {finishWorldConversations} from './world.js';
export const COMMANDS=new Set(['skill.train','skill.action','treasure.collect','treasure.reset','hazard.impact','map.patch','cell.event.reset','event.checkpoint.begin','event.checkpoint.commit','dungeon.restriction.set','dungeon.restriction.clear','story.journey','fire.portable.set','story.init','story.scene','story.action','jump','say','narrate','choice','if','switch','call','return','set','add','flag.set','random.set','random.branch','item.give','item.take','gold.change','actor.heal','actor.damage','actor.restore_mp','party.heal_all','party.join','party.leave','status.apply','status.remove','map.teleport','map.reveal','facing.set','object.state.set','event.mark_done','battle.start','battle.end','quest.accept','quest.evidence','quest.complete','scene.background','scene.cast','scene.cast.clear','wait','audio.bgm','audio.se','rest','town.return','ending.set','light.refill','effect.play','screen.set','screen.clear','job.change','job.action']);
export function commandsAt(data,frame){
  let commands=data.scripts[frame.script]?.commands;
  for(const part of frame.path) commands=commands?.[part];
  if(!Array.isArray(commands))throw new Error('スクリプト継続位置が不正です');
  return commands;
}
export function pushBranch(engine,frame,index,path){
  engine.state.vm.push({script:frame.script,path:[...frame.path,index,...path],index:0,scope:frame.scope,branch:true,local:clone(frame.local)});
}
export function runScript(engine,id,args={}){
  if(!engine.data.scripts[id])throw new Error(`不明なスクリプト: ${id}`);
  if(!args.target)returnRecon(engine);
  finishWorldConversations(engine);
  if(!engine.state.vm.length){delete engine.state.presentation.message;delete engine.state.presentation.cast;delete engine.state.presentation.castCue;}
  engine.state.vm.push({script:id,path:[],index:0,scope:engine.state.nextScope++,branch:false,local:{args:clone(args)}});pump(engine);
}
export function advanceScript(engine){
  if(engine.state.waiting?.type!=='text')return false;
  engine.state.waiting=null;pump(engine);return true;
}
export function finishPresentation(engine,intent){
  const w=engine.state.waiting;
  if(w?.type!=='presentation'||intent.id!==w.id||intent.session!==engine.feedback.session)return false;
  engine.state.waiting=null;pump(engine);return true;
}
export function chooseOption(engine,id){
  const wait=engine.state.waiting;if(wait?.type!=='choice')return false;
  const frame=engine.state.vm.at(-1),command=commandsAt(engine.data,frame)[wait.index];
  const optionIndex=command.options.findIndex(o=>o.id===id),option=command.options[optionIndex];
  if(!option||(option.visibleWhen!==undefined&&!engine.value(option.visibleWhen))||(option.condition!==undefined&&!engine.value(option.condition)))return false;
  if(option.storyAction&&!storyCanAct(engine,option.storyAction.quest,option.storyAction.action))return false;
  engine.state.waiting=null;delete engine.state.presentation.message;engine.log(`選択：${option.text}`);pushBranch(engine,frame,wait.index,['options',optionIndex,'commands']);pump(engine);return true;
}
export function pump(engine){
  const state=engine.state;
  let fuel=engine.data.system.scriptBudget;
  while(state.vm.length&&!state.waiting&&(!state.battle||state.battle.event)){
    if(state.battle?.event&&state.vm.length<=state.battle.event.depth){resumeBattleEvent(engine);return;}
    if(--fuel<0||state.vm.length>32)throw new Error('スクリプトが実行上限に達しました');
    const frame=state.vm.at(-1),commands=commandsAt(engine.data,frame);
    if(frame.index>=commands.length){state.vm.pop();const parent=state.vm.at(-1);if(frame.branch&&parent?.scope===frame.scope)parent.local=clone(frame.local);continue;}
    const index=frame.index++,c=commands[index],v=x=>engine.value(x),branch=path=>pushBranch(engine,frame,index,path);
    switch(c.op){
      case 'treasure.collect':frame.local.collected=collectTreasure(engine,c.map,c.object);frame.local.receipt=state.notice;break;
      case 'treasure.reset':delete state.events[treasureKey(c.map,c.object)];break;
      case 'hazard.impact':if(!applyImpact(engine,c))return;break;
      case 'map.patch':applyMapPatch(engine,c.patch);break;
      case 'cell.event.reset':{rearmTrap(state,cellEventKey(c.map,c.x,c.y,c.event));delete state.events[cellEventKey(c.map,c.x,c.y,c.event)];const e=state.fieldEntry,id=cellEntryId(c.event);if(e?.map===c.map&&e.x===c.x&&e.y===c.y&&!e.fired.includes(id))e.fired.push(id);break;}
      case 'event.checkpoint.begin':beginEventCheckpoint(engine,c,frame,index);break;
      case 'event.checkpoint.commit':commitEventCheckpoint(engine,c.id);break;
      case 'story.init':initStory(engine,c.quest);break;
      case 'story.scene':enterStoryScene(engine,c.quest,c.scene);break;
      case 'story.journey':beginStoryJourney(engine,c.quest,c.action);return;
      case 'story.action':applyStoryAction(engine,c.quest,c.action,{afterDefeat:frame.path.at(-1)==='on_lose'});break;
      case 'say':case 'narrate':{
        const text=String(v(c.text)),speaker=c.name??c.speaker??engine.data.characters[c.character]?.name??'';
        const message={text,speaker,...(c.character?{speakerId:c.character}:{})};state.waiting={type:'text',...message};state.presentation.message=message;engine.log(text);break;
      }
      case 'choice':state.waiting={type:'choice',index,...state.presentation.message};break;
      case 'if':branch(v(c.condition)?['then']:['else']);break;
      case 'switch':{const ci=c.cases.findIndex(x=>x.equals===v(c.value));branch(ci>=0?['cases',ci,'commands']:['default']);break;}
      case 'call':{
        const args=Object.fromEntries(Object.entries(c.args??{}).map(([k,val])=>[k,v(val)]));
        if(!engine.data.scripts[c.script])throw new Error(`不明なスクリプト: ${c.script}`);
        state.vm.push({script:c.script,path:[],index:0,scope:state.nextScope++,branch:false,local:{args}});break;
      }
      case 'jump':{
        if(!engine.data.scripts[c.script])throw new Error(`不明なスクリプト: ${c.script}`);
        while(state.vm.at(-1)?.scope===frame.scope)state.vm.pop();
        state.vm.push({script:c.script,path:[],index:0,scope:state.nextScope++,branch:false,local:clone(frame.local)});break;
      }
      case 'return':while(state.vm.at(-1)?.scope===frame.scope)state.vm.pop();break;
      case 'set':case 'add':case 'random.set':{
        const root=pathParts(c.target)[0];if(!['flags','vars','local'].includes(root))throw new Error('この状態は専用命令で変更します');
        const target=root==='local'?frame:state;
        const value=c.op==='random.set'?c.min+Math.floor(engine.random()*(c.max-c.min+1)):c.op==='add'?(engine.value({ref:c.target})??0)+v(c.value):v(c.value);
        const changed=JSON.stringify(engine.value({ref:c.target}))!==JSON.stringify(value);
        setPath(target,c.target,value);if(changed&&root!=='local')signalFieldChange(engine.data,state,'state');break;
      }
      case 'flag.set':{
        const value=v(c.value),target=`flags.${c.key}`,changed=JSON.stringify(engine.value({ref:target}))!==JSON.stringify(value);
        setPath(state,target,value);if(changed)signalFieldChange(engine.data,state,'state');break;
      }
      case 'random.branch':{
        let roll=engine.random()*c.branches.reduce((sum,b)=>sum+b.weight,0),selected=c.branches.length-1;
        for(let i=0;i<c.branches.length;i++){roll-=c.branches[i].weight;if(roll<0){selected=i;break;}}
        branch(['branches',selected,'commands']);break;
      }
      case 'item.give':case 'item.take':engine.give(v(c.item),v(c.count??1)*(c.op==='item.take'?-1:1));break;
      case 'gold.change':state.gold=Math.max(0,state.gold+v(c.amount));break;
      case 'actor.heal':case 'actor.damage':case 'actor.restore_mp':{
        const ids=c.target==='party'?state.members:[v(c.target)];
        const amount=Math.floor(v(c.amount)*(c.op==='actor.damage'&&engine.trapContext()?engine.partyEffect('trapDamage'):1));
        for(const id of ids){const actor=state.actors[id];if(!actor)throw new Error(`不明な隊員: ${id}`);const key=c.op==='actor.restore_mp'?'mp':'hp',max=engine.stats(id)[key];actor[key]=Math.max(0,Math.min(max,actor[key]+Math.floor(amount*(c.op==='actor.heal'&&frame.script.startsWith('item.')?itemHealing(state,actor,max):1))*(c.op==='actor.damage'?-1:1)));}
        if(state.members.every(id=>state.actors[id].hp<=0)){engine.defeat();return;}
        break;
      }
      case 'job.change':engine.changeJob(c.actor,c.job);break;
      case 'job.action':engine.jobAction(c.actor,c.ability,c.target);break;
      case 'skill.train':trainSkill(engine,c.actor,c.skill);break;
      case 'skill.action':recordSkillAction(engine,c.actor,c.action);break;
      case 'party.heal_all':engine.healAll(c.ratio??1);if(state.personalLights)refillLamps(engine.data,state);else state.light=engine.data.system.lightCapacity;break;
      case 'party.join':returnRecon(engine);if(!state.members.includes(c.actor)&&state.members.length<engine.data.system.maxParty){state.members.push(c.actor);state.partyFormation=nextFormation(state.members,state.partyFormation);syncFrontFormation(state);}break;
      case 'party.leave':returnRecon(engine);if(state.members.length>1&&state.members.some(id=>id!==c.actor&&state.actors[id].hp>0)){state.members=state.members.filter(id=>id!==c.actor);state.partyFormation=nextFormation(state.members,state.partyFormation);syncFrontFormation(state);}break;
      case 'status.apply':case 'status.remove':{
        for(const id of c.target==='party'?state.members:[v(c.target)]){const a=state.actors[id];if(c.op==='status.apply')applyStatus(engine.data,state,a,c.status,c.duration,c.level??1);else removeStatus(a,c.status);}break;
      }
      case 'map.teleport':engine.teleport(c.map,c.x,c.y,c.facing,c.z??0,true);break;
      case 'map.reveal':engine.reveal(c.radius??2);break;
      case 'dungeon.restriction.set':setDungeonRestriction(engine,c);signalFieldChange(engine.data,state,'state');break;
      case 'dungeon.restriction.clear':clearDungeonRestriction(engine,c);signalFieldChange(engine.data,state,'state');break;
      case 'fire.portable.set':engine.setPortableFire(c);break;
      case 'light.refill':if(state.personalLights||attemptIgnition(engine)){if(state.personalLights)refillLamps(engine.data,state);else state.light=engine.data.system.lightCapacity;engine.eventCue('light');}break;
      case 'facing.set':state.location.facing=c.direction;break;
      case 'object.state.set':{
        const key=`${c.map??state.location.map}/${c.object}`;
        if(state.objects[key]!==c.state){state.objects[key]=c.state;signalFieldChange(engine.data,state,'object','light');}break;
      }
      case 'event.mark_done':state.events[c.event]=1;break;
      case 'battle.start':engine.startBattle(c.encounter,{frame:clone(frame),index,win:'on_win',lose:'on_lose',escape:'on_escape'},{preemptive:c.preemptive,movement:c.movement});break;
      case 'battle.end':interruptBattle(engine);return;
      case 'quest.accept':engine.accept(c.quest);break;
      case 'quest.evidence':engine.evidence(c.quest,c.key,c.text);break;
      case 'quest.complete':engine.complete(c.quest,c.outcome);break;
      case 'scene.cast':case 'scene.cast.clear':setCast(engine,c);break;
      case 'wait':beginPresentationWait(engine,c.duration);break;
      case 'scene.background':state.presentation.background=c.asset;break;
      case 'audio.bgm':state.presentation.music=c.asset;break;
      case 'audio.se':emitFeedback(engine,{sound:c.asset,at:c.delay??engine.feedback.clock,gain:c.volume??1});break;
      case 'effect.play':{const at=c.delay??engine.feedback.clock;emitFeedback(engine,{effects:[c.effect],targets:[c.target??'scene'],at});if(c.wait)beginPresentationWait(engine,at+engine.data.effects[c.effect].duration,'effect');break;}
      case 'screen.set':case 'screen.clear':setScreenLayer(engine,c);break;
      case 'rest':{
        if(state.gold<(c.cost??0)){engine.notify('宿代が足りません。施療所で応急手当を受けられます。');break;}
        engine.eventCue('recovery');state.gold-=c.cost??0;engine.healAll(c.ratio??1);if(state.personalLights)refillLamps(engine.data,state);else state.light=engine.data.system.lightCapacity;break;
      }
      case 'town.return':engine.returnTown();break;
      case 'ending.set':state.ending={title:c.title,text:c.text};break;
      default:throw new Error(`未対応の命令: ${c.op}`);
    }
    if(['item.give','item.take','party.join','party.leave','quest.accept','quest.complete','story.action','event.mark_done'].includes(c.op))signalFieldChange(engine.data,state,'state');
    if(['light.refill','party.heal_all','rest'].includes(c.op))signalFieldChange(engine.data,state,'light');
  }
  if(!state.vm.length){delete state.presentation.cast;delete state.presentation.castCue;finishWorldConversations(engine);}
}
