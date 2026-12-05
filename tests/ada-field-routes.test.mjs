import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {GameEngine} from '../src/core/engine.js';
import {storyPlace} from '../src/core/story.js';
import {projectGame} from '../src/application/projection.js';
import {createQuestTrial} from '../src/application/quest-playtest.js';
import {catalog,data} from './abyss-world-helpers.mjs';
import {go} from './oddland-helpers.mjs';
import {drain} from './helpers.mjs';

const episodes=Object.values(data.quests).filter(q=>q.model?.companion==='ada');
const legacy={...data,quests:{...data.quests}};
for(const q of episodes)legacy.quests[q.id]={...q,story:q.model.storyUpgrades[0].previous};

// These are the names and items whose locations distinguish the authored endings.
const witnesses={
  q211:{protect:{escorts:['plumber'],end:{plumber:'base',innkeeper:'site',correction:'innkeeper'}},quiet:{end:{plumber:'site',correction:'clerk'}}},
  q212:{restore:{escorts:['father'],end:{axle:'site'}},renew:{escorts:['father'],end:{axle:'father'}}},
  q213:{stop:{escorts:['guard'],end:{worker:'site',brace:'site'}},brace:{escorts:['guard'],end:{worker:'site',brace:'guard'}}},
  q214:{pay:{end:{sister:'base',seller:'site',shoes:'sister'}},sort:{end:{shoes:'sister'}}},
  q215:{split:{end:{team:'site'}},widen:{end:{team:'site'}}},
  q216:{private:{end:{witness:'site',statement:'party'}},escort:{end:{witness:'site',statement:'clerk'}}},
  q217:{walk:{escorts:['child'],end:{bearers:'landing'}},carry:{escorts:['child','bearers'],end:{bearers:'base'}}},
  q218:{tag:{end:{tag:'base',parcel:'worker',worker:'shop'}},hold:{end:{tag:'parcel',parcel:'base',courier:'site'}}},
  q219:{watch:{escorts:['guard'],end:{guard:'base'}},relay:{end:{guard:'site'}}},
  q220:{stay:{end:{flowers:'site',father:'site'}},continue:{end:{flowers:'father',father:'site'}}}
};

test('the ten Ada migrations use the originally published revision-one story definitions',()=>{
  const hash=createHash('sha256').update(JSON.stringify(episodes.map(q=>legacy.quests[q.id].story))).digest('hex');
  assert.equal(hash,'3bc48fffc6762c1411cc42f8643e67765f3782c4f329b1e7fe729894bf3e34b0');
  assert.deepEqual(data.characters.q212_father.quests,['q212','q220']);
});

for(const q of episodes)for(const [outcome,expected] of Object.entries(witnesses[q.id])){
  test(q.id+'/'+outcome+' retains the people, item holders and price through both journeys and revision-one reloads',()=>{
    const options={quest:q.id,party:'balanced_ada',level:2,start:'site',outcome};
    const old=createQuestTrial(legacy,catalog,options).engine,current=createQuestTrial(data,catalog,options).engine;
    const members=[...current.state.members],cost=q.story.actions['survey_'+outcome].cost?.gold??0,initialGold=current.state.gold;
    function check(){
      const restored=new GameEngine(data);restored.load(old.save());
      assert.deepEqual(restored.state.stories[q.id],current.state.stories[q.id]);
      const raw=restored.save();restored.load(raw);assert.equal(restored.save(),raw);
      assert.deepEqual(restored.state.members,members);assert.equal(restored.state.gold,current.state.gold);
      const story=current.state.stories[q.id],shown=projectGame(current).dialog?.scene;
      if(shown)for(const c of q.story.scenes[story.scene].cast)assert.equal(storyPlace(q.story,story,c.entity),q.story.scenes[story.scene].place);
    }
    function choose(id){for(const g of [old,current]){assert.ok(g.dispatch({type:'choose',id}));drain(g);}check();}
    function arrive(){for(const g of [old,current]){
      const journey=g.state.journey,story=g.data.quests[q.id].story;
      go(g,story.worldPlaces[story.actions[journey.action].journey.to]);
      if(g.state.journey)assert.ok(g.dispatch({type:'story.resume',quest:q.id}));drain(g);
    }check();}
    drain(old);drain(current);check();choose('go');arrive();choose(outcome);
    assert.equal(current.state.gold,initialGold-cost);choose('return');
    const action=q.story.actions[current.state.journey.action];
    assert.deepEqual(action.journey.companions,['companion',...(expected.escorts??[])]);
    for(const person of action.journey.companions)assert.equal(current.state.stories[q.id].values[person+'At'],'transit');
    assert.equal(current.dispatch({type:'choose',id:'finish'}),false);
    arrive();assert.equal(current.state.quests[q.id].stage,'active');
    for(const [entity,holder] of Object.entries(expected.end))assert.equal(current.state.stories[q.id].values[entity+'At'],holder,entity);
    choose('finish');assert.equal(current.state.quests[q.id].outcome,outcome);
    assert.equal(current.state.gold,initialGold-cost+q.outcomes[outcome].gold);
    const raw=current.save();assert.throws(()=>current.complete(q.id,outcome));assert.equal(current.save(),raw);
  });
}
