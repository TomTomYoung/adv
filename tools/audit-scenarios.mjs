// Run from any folder with node tools/audit-scenarios.mjs [q201 | --json].
// A state is the local story prefix. No external party, resource or battle
// constraint is silently assumed true. A conditional edge remains a candidate.
import {readFile} from 'node:fs/promises';
import {loadStoryContent} from '../src/core/loader.js';
import {orderedQuests} from '../src/core/quest-order.js';
import {storyPlace} from '../src/core/story.js';
import {storyOpposition} from '../src/core/story-opposition.js';
import {evaluate} from '../src/core/expression.js';

const data=await loadStoryContent(async file=>JSON.parse(await readFile(new URL('../'+file,import.meta.url),'utf8')),{edition:'e2'});
const checkpoints=JSON.parse(await readFile(new URL('./scenario-checkpoints.json',import.meta.url),'utf8'));
const unknown=Symbol('external');
function* objects(o) {
  if(!o || typeof o!=='object')return;
  yield o;
  for(const child of Object.values(o))yield* objects(child);
}

function audit(q,index) {
  const id=q.id, d=q.story, messages=new Set(), edges=new Set(), scenes=new Set(), ends=new Set();
  const units=new Map(q.model.narrative.units.map(u=>[u.id,u.script]));
  const scripts=new Set(), checks=new Set(), events=new Set();
  const texts=[], prompts=[], conditional=new Set(), encounters=[];
  const scriptForAction=new Map();
  // Keep the order of lines within each scene. Only a line on the same
  // side of a script condition can be a premise for an option there.
  function prefix(commands,prev=[]){
    const before=[...prev];
    for(const c of commands){
      if(c.op==='say'||c.op==='narrate')before.push(c.text.format??c.text);
      if(c.op==='if'){
        if(c.condition===true)before.push(...prefix(c.then));
        else {prefix(c.then,before);prefix(c.else??[],before);}
      }
      if(c.op==='choice')for(const o of c.options){
        if(o.storyAction)scriptForAction.set(o.storyAction.action,{before:before.join(' '),prompt:o.text});
        prefix(o.commands??[],[...before,o.text]);
      }
    }
    return before;
  }
  function scan(script) {
    if(scripts.has(script))return;
    scripts.add(script);
    for(const c of objects(q.scripts[script].commands)){
      if(c.op==='say'||c.op==='narrate')texts.push([script, c.text.format??c.text]);
      if(c.op==='choice')for(const o of c.options)prompts.push([script,o.id,o.text]);
      if(c.op==='battle.start'){
        const enc=data.encounters[c.encounter];
        encounters.push({script,id:c.encounter,foes:storyOpposition(data,script,c.encounter)?.foes.map(f=>f.name) ?? enc.enemies.map(k=>data.enemies[k].name)});
      }
      if(c.op==='jump')scan(c.script);
    }
  }
  for(const script of units.values()){
    scan(script);prefix(q.scripts[script].commands);
  }
  for(const [key,a] of Object.entries(d.actions))if(a.once!==false)events.add(key);
  for(const e of objects([d.actions,d.invariants,d.scenes,d.endings])){
    if(e.op==='contains'&&e.left?.ref?.endsWith('.events'))events.add(e.right);
    if(e.op==='in'&&e.right?.ref?.endsWith('.events'))events.add(e.left);
  }
  // Three-valued guards. Preserve local clauses even when siblings depend on
  // a nonlocal variable (e.g. the current party).
  function value(expr,s) {
    if(expr===undefined)return true;
    if(typeof expr!=='object'||expr===null)return expr;
    if(s.assumed?.[JSON.stringify(expr)]!==undefined)return s.assumed[JSON.stringify(expr)];
    if(['and','or'].includes(expr.op)){
      const parts=expr.args.map(e=>value(e,s)), target=expr.op==='or';
      return parts.includes(target)?target:parts.includes(unknown)?unknown:!target;
    }
    if(expr.op==='not'){
      const b=value(expr.arg,s);
      return b===unknown?unknown:!b;
    }
    for(const x of objects(expr)){
      if((x.ref&&!x.ref.startsWith('stories.'+id+'.'))||['has_member','record_count','has_item'].includes(x.op))return unknown;
    }
    return evaluate(expr,{stories:{[id]:s}});
  }
  const initial={scene:'entry',values:Object.fromEntries(Object.entries(d.registry).map(([k,v])=>[k,v.initial])),
    knowledge:structuredClone(d.initialKnowledge),events:[]};
  const queue=[[initial,[]]], seen=new Set(), paths={}, observations=[], joins=new Map();
  const arcs=new Map(), choices=new Map();
  let steps=0;
  for(const [state,trail] of queue){
    const at=state.scene;
    const key=JSON.stringify(state);
    if(seen.has(key))continue;
    seen.add(key);
    if(seen.size>50000)throw Error(id+' state limit');
    const place=x=>storyPlace(d,state,x);
    const node=d.scenes[at];
    const check=(ok,label)=>{if(!ok)messages.add([at,label,trail.join('>')].join(' / '));};
    scenes.add(at);
    check(place('party')===node.place,'party');
    check(value(node.requires,state)!==false,'scene guard');
    for(const c of node.cast){
      if(value(c.when,state)===false)continue;
      if(c.mode==='remote')check(value(c.requires,state)!==false,'remote '+c.entity);
      else check(place(c.entity)===place('party'),'absent '+c.entity);
    }
    const known=state.knowledge.party??[];
    if(!joins.has(at))joins.set(at,new Set());
    joins.get(at).add(known.join(','));
    for(const [action,a] of Object.entries(d.actions)){
      if(!a.from.includes(at)||(a.once!==false&&state.events.includes(action)))continue;
      const guard=value(a.requires,state);
      if(guard===false)continue;
      if(guard===unknown)conditional.add(action);
      edges.add(action);steps++;
      if(!arcs.has(key))arcs.set(key,new Map());
      if(!arcs.get(key).has(action))arcs.get(key).set(action,new Set());
      // Split on unresolved effect guards, retaining the same answer on a revisit.
      let variants=[state];
      for(const {when} of [...(a.depart??[]),...a.effects]){
        if(value(when,state)!==unknown)continue;
        conditional.add(action);
        variants=variants.flatMap(v=>[true,false].map(b=>({...v,assumed:{...v.assumed,[JSON.stringify(when)]:b}})));
      }
      for(const e of a.effects){
        if(e.op!=='set'||value(e.value,state)!==unknown)continue;
        const counts=e.value.op==='record_count' && e.value.metric==='escapes';
        if(!counts && e.value.arg?.ref!=='records.historyComplete')throw Error('nonlocal write '+action);
        conditional.add(action);
        variants=variants.flatMap(v=>(counts?[0,1]:[true,false]).map(b=>({...v,assumed:{...v.assumed,[JSON.stringify(e.value)]:b}})));
      }
      for(const variant of variants){
        const s=structuredClone(variant), pos=x=>storyPlace(d,s,x);
        const setOwner=(obj,to)=>{s.values[d.entities[obj].holder]=to;};
        const fail=(ok,label)=>check(ok,action+' '+label);
        function apply(list){
          for(const e of list){
            const enabled=value(e.when,s);
            if(enabled===false)continue;
            if(enabled===unknown)throw Error(id+' unsupported conditional effect '+action);
            switch(e.op){
              case 'transfer':
                fail(s.values[d.entities[e.entity].holder]===e.from &&pos(e.from)===pos(e.to),'transfer '+e.entity);
                setOwner(e.entity,e.to);break;
              case 'move':
                for(const who of e.entities){
                  fail(s.values[d.entities[who].holder]===e.path[0],'start '+who);
                  setOwner(who,e.path.at(-1));
                }break;
              case 'set':
                s.values[e.key]=value(e.value,s);
                if(s.values[e.key]===unknown)throw Error('nonlocal write '+action);
                break;
              case 'observe':{
                fail(!!d.propositions[e.proposition]&&value(e.requires,s)!==false&&pos(e.observer)===pos(e.source),'observe '+e.proposition);
                const k=s.knowledge[e.observer]??=[];
                if(!k.includes(e.proposition)){
                  k.push(e.proposition);k.sort();
                  observations.push([action,e.observer,e.source,e.proposition]);
                }
                break;
              }
              case 'pour':case 'consume':
                s.values[e.from??e.key]-=e.amount;s.values[e.to??e.sink]+=e.amount;break;
              default:throw Error('unhandled '+e.op);
            }
          }
        }
        if(a.journey){
          apply(a.depart);
          for(const who of ['party',...a.journey.companions])setOwner(who,'transit');
        }
        apply(a.effects);
        if(events.has(action)&&!s.events.includes(action)){s.events.push(action);s.events.sort();}
        for(const inv of d.invariants)fail(value(inv.condition,s)!==false,'invariant '+inv.id);
        const next=[...trail,action];
        if(a.to){
          s.scene=a.to;
          arcs.get(key).get(action).add(JSON.stringify(s));
          queue.push([s,next]);
        }else{
          ends.add(a.ending);
          fail(value(d.endings[a.ending],s)!==false,'ending '+a.ending);
          paths[a.ending]??=next;
        }
      }
    }
  }
  // Read only the spoken/narrated prefix. The prompt under review, its
  // siblings, later reveals and private author notes cannot supply a premise.
  function inspectPrefix([route,cues]){
    const timeline=[], via=[];
    let pending, option;
    for(const [scene,key] of route){
      const step=queue.find(([state,path])=>state.scene===scene && path.length===via.length && path.every((v,i)=>v===via[i]));
      if(!step)throw Error(id+' stale path '+scene);
      const [state]=step;
      function collect(commands){
        for(const c of commands){
          if(c.op==='if'){
            const b=value(c.condition,state);
            // Exclude optional speech if a full game state is needed.
            if(b!==unknown)collect(b?c.then:c.else);
          }
          if(c.op==='say'||c.op==='narrate')timeline.push({scene,text:c.text.format??c.text});
          if(c.op==='choice')return c;
        }
      }
      option=collect(pending??q.scripts[units.get(scene)].commands)?.options.find(o=>o.id===key);
      if(!option)throw Error(id+' stale option '+scene+'/'+key);
      const action=option.storyAction?.action;
      if(action&&!edges.has(action))throw Error(id+' unavailable '+action);
      if(action)via.push(action);
      pending=action?undefined:option.commands;
    }
    const missing=cues.filter(cue=>!timeline.some(c=>c.text.includes(cue)));
    return {route,cues,timeline,prompt:option.text,missing};
  }
  const checkpoint=inspectPrefix(checkpoints[id]);
  // A second, broad pass. Propagate the intersection of explicit words
  // over predecessor histories to a fixed point, including loops. Mere
  // word overlap never establishes knowledge, ownership or consent.
  const words=t=>new Set(t.match(/[一-龠々]{2,}|[ァ-ヴー]{2,}|[0-9]+G/g)??[]);
  const corpus=[...texts.map(x=>x[1]),...Object.values(q.outcomes).map(o=>o.text)].join(' ');
  const start=JSON.stringify(initial), work=[start], given=new Map([[start,words(q.brief)]]);
  const intersection=(old,next)=>old?new Set([...old].filter(w=>next.has(w))):next;
  const wordWarnings=[], resultWarnings=[], repeats=[];
  for(const at of work){
    for(const [action,targets] of arcs.get(at)??[]){
      const row=scriptForAction.get(action);
      const now=new Set([...given.get(at),...words(row?.before??'')]);
      choices.set(action,intersection(choices.get(action),now));
      const after=new Set([...now,...words(row?.prompt??'')]);
      for(const dest of targets){
        const old=given.get(dest), both=intersection(old,after);
        if(!old||old.size!==both.size){given.set(dest,both);work.push(dest);}
      }
    }
  }
  for(const [k,known] of choices){
    const desc=d.actions[k], row=scriptForAction.get(k);
    const prompt=row?.prompt??'';
    const fresh=[...words(prompt)].filter(w=>!known.has(w)&&corpus.includes(w));
    if(fresh.length)wordWarnings.push({action:k,prompt,fresh});
    if(desc.ending){
      const outcome=q.outcomes[desc.ending].text;
      const terms=[...words(outcome)].filter(w=>!known.has(w)&&!prompt.includes(w));
      if(terms.length)resultWarnings.push({action:k,ending:desc.ending,terms});
    }
    if(row?.before.length>10 && desc.to && desc.to!==desc.from[0] &&
        [...choices.keys()].some(x=>d.actions[x].from.includes(desc.to) && scriptForAction.get(x)?.before===row.before))
      repeats.push({action:k,prompt,next:desc.to});
  }
  // Narrative review prompts are search aids. Do not turn them into verdicts.
  const flags={
    attribution:/誤解|誤認|仕立て|疑[わいうっ]|裏切|騙|だま|嘘|恨|怒[りっる]|信じ|思い込/,
    grounds:/証明|断定|確定|判明|違いない|に決まって|分かった|わかった|突き止め/,
    consent:/了承|承諾|許可|同意|無断|拒[否んむ]|署名|代わりに|本人/,
    timing:/間に合|今夜|明日|昨日|先ほど|直前|締切|期限|二度目|初めて/,
    cost:/[0-9０-９]+[ＧG]|立て替|前渡|代金/,
    motive:/ために|守[るりっ]|嫌[いだが]|恐れ|願い|ほしい|怖[いか]|報酬|責任/
  };
  const lines=[['brief',q.brief],...texts,...prompts.map(([scr,k,t])=>[scr+'/'+k,t]),
    ...Object.entries(q.outcomes).map(([k,o])=>[k,o.text])];
  for(const [tag,re] of Object.entries(flags))if(lines.some(([,t])=>re.test(t)))checks.add(tag);
  const missing=(all,visited)=>Object.keys(all).filter(k=>!visited.has(k));
  return {no:index+1,id,title:q.title,checkpoint,states:seen.size,steps,scenes:scenes.size,actions:edges.size,endings:ends.size,
    checkedPrompts:[...choices.keys()].filter(k=>scriptForAction.has(k)).length,
    wordWarnings,resultWarnings,repeats,encounters,
    external:[...conditional],unseen:missing(d.scenes,scenes),unused:missing(d.actions,edges),unreached:missing(q.outcomes,ends),
    failures:[...messages], review:[...checks], observations:[...new Set(observations.map(x=>x.join('/')))],
    differentKnowledge:Object.fromEntries([...joins].filter(([,v])=>v.size>1).map(([k,v])=>[k,[...v]])),paths,lines};
}
const requested=process.argv[2],all=orderedQuests(data).map(audit);
if(requested==='--json')console.log(JSON.stringify(all));
else if(requested){
  const item=all.find(q=>q.id===requested);
  if(!item)throw Error('Unknown quest '+requested);
  console.log(JSON.stringify(item,null,2));
}else{
  console.log(Object.fromEntries(['states','steps','scenes','actions','endings'].map(k=>[k,all.reduce((n,x)=>n+x[k],0)])));
  console.log('quests',all.length);
  for(const q of all)if(q.checkpoint.missing.length)
    console.log(q.id,q.title,'review',q.checkpoint.missing,q.checkpoint.prompt);
  for(const q of all)if(q.failures.length||q.unseen.length||q.unused.length||q.unreached.length)
    console.log(q.id,q.title,q.unseen,q.unused,q.unreached,q.failures.slice(0,3));
}
if(all.some(q=>q.failures.length||q.unreached.length))process.exitCode=1;
