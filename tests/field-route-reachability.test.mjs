import assert from 'node:assert/strict';
import test from 'node:test';
import {projectGame} from '../src/application/projection.js';
import {data,fieldIds,ready} from './field-route-helpers.mjs';
import {arrive,checkpoint,depart,go,resume} from './world-route-helpers.mjs';
import {drain,fight} from './helpers.mjs';

for(const q of fieldIds)test(q+' every authored choice, work site and battle continuation is reachable',()=>{
  const g=ready(q),story=data.quests[q].story,seen=new Set(),queue=[],actions=new Set(),scenes=new Set();
  const shortages=new Set(),testedRescues=new Set();
  function enqueue(){
    if(g.state.quests[q].stage!=='active')return;
    if(!g.state.waiting){
      go(g,q,story.scenes[g.state.stories[q].scene].place);
      if(!g.state.waiting)resume(g,q);
    }
    const s=g.state.stories[q],choices=projectGame(g).dialog.options.filter(o=>o.enabled).map(o=>o.id);
    const signature=JSON.stringify([s.scene,s.values,choices]);
    if(seen.has(signature))return;seen.add(signature);queue.push(g.save());
  }
  enqueue();
  for(let i=0;i<queue.length;i++){
    g.load(queue[i]);const site=g.state.stories[q].scene;scenes.add(site);
    const choices=projectGame(g).dialog.options.filter(o=>o.enabled&&!o.id.endsWith('_supplies'));
    for(const choice of choices){
      const key=site+'_'+choice.id,action=story.actions[key];actions.add(key);
      // Once per priced action, cover the resupply entrance without changing the work history.
      if(action.cost&&!shortages.has(key)){
        shortages.add(key);g.load(queue[i]);
        for(const [item,cost] of Object.entries(action.cost)){
          if(item==='gold')g.state.gold=cost-1;else g.state.inventory[item]=cost-1;
        }
        const before=structuredClone(g.state.stories[q]);
        assert.equal(g.dispatch({type:'choose',id:choice.id}),false);
        depart(g,choice.id+'_supplies');checkpoint(g);assert.deepEqual(g.state.stories[q],before);
        assert.ok(g.state.flags.questResume[q]);
      }
      g.load(queue[i]);depart(g,choice.id);
      if(g.state.battle){
        const before=checkpoint(g);
        for(const kind of ['escape','loss']){
          g.load(before);
          if(kind==='escape'){g.random=()=>0;assert.ok(g.dispatch({type:'battle',action:'escape'}));delete g.random;}
          else g.finishBattle('lose');
          drain(g);checkpoint(g);if(g.state.journey)arrive(g,q);enqueue();
        }
        g.load(before);fight(g);drain(g);
      }
      if(g.state.journey){
        if(!testedRescues.has(key)){
          testedRescues.add(key);
          const save=g.save(),journey=structuredClone(g.state.journey),values=structuredClone(g.state.stories[q].values);
          g.defeat();drain(g);checkpoint(g);assert.deepEqual(g.state.journey,journey);assert.deepEqual(g.state.stories[q].values,values);
          arrive(g,q);checkpoint(g);g.load(save);
        }
        arrive(g,q);
      }
      enqueue();
    }
  }
  const options=data.quests[q].model.graph.flatMap(n=>n.options.map(o=>o.action));
  assert.deepEqual([...new Set(options)].filter(k=>!actions.has(k)),[],q+' unreachable choices');
  assert.deepEqual(Object.keys(story.scenes).filter(k=>!scenes.has(k)),[],q+' unreachable scenes');
  assert.equal(testedRescues.size,Object.values(story.actions).filter(a=>a.journey).length);
});
