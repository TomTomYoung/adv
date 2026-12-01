import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {projectGame} from '../src/application/projection.js';
import {drain} from '../tests/helpers.mjs';
import {arrive,checkpoint,depart} from '../tests/world-route-helpers.mjs';
import * as field from '../tests/field-route-helpers.mjs';
import {measureWorldRoutes} from './measure-world-routes.mjs';
import {runCharacterArtSmoke} from './character-art-browser.mjs';
const ids=process.argv.slice(2);
assert.ok(ids.length&&ids.every(id=>field.fieldIds.includes(id)));
const root=process.env.ADV_BROWSER_OUTPUT??'/tmp/field-routes';
for(const q of ids){
  const output=path.join(root,q);await fs.mkdir(output,{recursive:true});process.env.ADV_BROWSER_OUTPUT=output;
  const plan=field.catalog.quests.e2[q],routes=field.routes[q];
  const trials=measureWorldRoutes({...field,routes:{[q]:routes}},[...new Set(Object.values(plan.level))],plan.parties);
  await fs.writeFile(path.join(output,'normal-trials.json'),JSON.stringify(trials));
  const fixtures=[],g=field.ready(q),seenScenes=new Map(),trips=new Set(),story=field.data.quests[q].story;
  function capture(variant,scene){
    const save=checkpoint(g),d=projectGame(g).dialog,cast=d.scene?.cast.map(c=>c.id)??[];
    fixtures.push({edition:'e2',quest:q,variant,scene,save,expectedText:d.text,cast,textOnlyCast:cast,
      checkMobileChoiceFit:!!d.scene,availableChoice:d.options.find(o=>o.enabled).id,
      blockedChoices:d.options.filter(o=>!o.enabled).map(o=>o.id),...(!d.scene&&{absentStoryScene:true})});
  }
  const {current,legacy}=field.screens(q);
  for(const row of current){
    g.load(row.save);
    const options=projectGame(g).dialog.options,signature=JSON.stringify(options.map(o=>[o.id,o.enabled]));
    if(!seenScenes.has(row.scene))seenScenes.set(row.scene,new Set());
    const variants=seenScenes.get(row.scene);
    if(!variants.has(signature)){
      capture(variants.size?'current-'+(variants.size+1):'current',row.scene);
      variants.add(signature);
    }
    for(const option of options.filter(o=>o.enabled)){
      const key=row.scene+'_'+option.id;
      if(!story.actions[key]?.journey||trips.has(key))continue;
      trips.add(key);g.load(row.save);depart(g,option.id);
      g.defeat();drain(g);checkpoint(g);arrive(g,q);
      capture('rescued-'+key,g.state.stories[q].scene);
    }
  }
  for(const row of legacy){g.load(row.save);capture('legacy',row.scene);}
  await runCharacterArtSmoke({fixtures,outcomes:[...new Set(routes.map(r=>'e2/'+q+'/'+r.outcome))],group:q+'-field',folder:'generated'});
}
