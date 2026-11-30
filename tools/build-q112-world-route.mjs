import {rescueSource} from '../authoring/editions/e2/story-q112.mjs';
import {compilePreservedWorldQuest,buildPreservedWorldFile} from './preserved-world-quest.mjs';

export function buildRescueRoute(options){
  return buildPreservedWorldFile('q112',(original,items)=>{
    const q=compilePreservedWorldQuest(original,items,rescueSource(),'rescue');
    q.unlockHint='廃坑の地上搬出口でリオに会い、塩哭きの廃坑へ下りる。';
    const scene=id=>'q112.rescue.'+id;
    const fight=q.scripts[scene('injured')].commands.at(-1).options.find(o=>o.id==='fight').commands[0];
    fight.on_escape=[{op:'narrate',text:'切羽まで引いた。三人はリオと待っている。'}, {op:'jump',script:scene('injured')}];
    // The party has already been rescued. The surface team now brings out the miners.
    fight.on_lose=[{op:'story.action',quest:q.id,action:'injured_loss'},{op:'jump',script:scene('end.delegate')}];
    for(const key of Object.keys(q.outcomes))
      q.scripts[scene('end.'+key)]={commands:[{op:'jump',script:'q112.end.'+key}]};
    return q;
  },options);
}
