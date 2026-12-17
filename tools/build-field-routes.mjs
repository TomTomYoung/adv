import fs from 'node:fs';
import {O,and,eq,not,or,ref,set} from '../authoring/story-kit.mjs';
import {facilityQuest} from '../authoring/editions/e2/facility-quest.mjs';
import {escortDistricts,escortQuests} from '../authoring/editions/e2/field-routes/escort.mjs';
import {fieldDistricts,regionRoads} from '../authoring/editions/e2/field-routes/regions.mjs';
import {buildPreservedWorldFile,compilePreservedWorldQuest} from './preserved-world-quest.mjs';

const ns='field';
const district=(id,parent,name,description)=>({id,parent,name,description,links:[],background:'location_'+id});
const regionId=region=>'e2_field_road_'+region;
const regions=Object.entries(regionRoads).map(([region,[parent,name,description]])=>district(regionId(region),parent,name,description));
const districts=[...escortDistricts,...regions];
function adapt(original,plan){
  const {id,region,model,outcomes}=original,{name,sites,guides,work}=plan;
  const parent='e2_'+id+'_district',people={},escort=[],locals={};
  for(const [place,[,,person]] of Object.entries(sites)){
    locals[place]=[];
    if(person){const key=place+'Resident';locals[place].push(key);people[key]=[person,place,sites[place][1]];}
  }
  for(const [index,person] of guides.entries()){
    const key='guide'+index;people[key]=[person,'entry',original.brief];escort.push(key);
  }
  if(id==='q121'){people.hunter=['老猟師バスク','entry','羊を守り、猟帳の最後の印をどうするか考える'];delete people.talkResident;locals.talk=[];}
  if(id==='q156'){
    people.termsResident=['外交官ユセ','entry','取り残された市民の避難を見届けたい'];
    people.civilians=['避難を待つ市民','terms','交渉席で乗船の知らせを待つ'];
    locals.terms=['civilians'];locals.boat=['civilians'];escort.push('termsResident');
  }
  if(id==='q158'){locals.entry=[];escort.push('entryResident');}
  districts.push(district(parent,regionId(region),name,plan.description));
  const stops=Object.fromEntries(Object.entries(sites).map(([key,[label,description]])=>[key,[label,description]]));
  return facilityQuest(plan.number,parent,stops,people,(s,scene)=>{
    if(id==='q156')s.story.entities.civilians.kind='group';
    const nodes=new Map(model.graph.map(n=>[n.id,n])),fields=new Map(),callbacks=[],walk={once:false,companions:escort};
    // Expression trees in the draft refer to the original quest's local flags.
    // External predicates, such as kills recorded since acceptance, stay bound to the engine.
    function local(v){
      if(Array.isArray(v))return v.map(local);
      if(!v||typeof v!=='object')return v;
      if(v.ref&&['flags.quest.'+id+'.','flags.flow.'+id+'.'].some(prefix=>v.ref.startsWith(prefix)))return s.v(v.ref.split('.').at(-1));
      return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,local(x)]));
    }
    for(const n of nodes.values())for(const o of n.options)for(const [key,value] of Object.entries(o.set??{})){
      if(!fields.has(key))fields.set(key,[]);fields.get(key).push(value);
    }
    for(const [key,values] of fields){
      if(values.every(v=>typeof v==='boolean'))s.bool(key);
      else if(values.every(v=>typeof v==='string'))s.enum(key,'unset',['unset',...new Set(values)]);
      else s.int(key,0,0,({groups:3,deliveries:2})[key]??Number.MAX_SAFE_INTEGER);
    }
    s.enum('resolution','open',['open',...Object.keys(outcomes)],'現場で確定した結末');
    const terminal=to=>set('resolution',to.slice(1));
    const completed=action=>({op:'contains',left:ref('stories.'+id+'.events'),right:action});
    function flags(n,o){
      const effects=Object.entries(o.set??{}).map(([key,value])=>set(key,local(value)));
      if(id!=='q195')return effects;
      // Older field saves can retain the arrival even when the furnace visit erased the count.
      const receipt={...set('deliveries',1),when:and(s.is('deliveries',0),completed('deliver_one_done_continue'))};
      if(n.id==='fuel'&&o.id==='aid')return [receipt];
      if(n.id==='deliver'&&o.id==='one')return [receipt,...effects];
      return effects;
    }
    function answeredProposal(place){
      const visitOffers=[completed(place+'_visits')];
      if(place==='lighthouse')visitOffers.push(completed('household_visit'));
      return or(completed('reply_'+place+'_reply'),
        and(s.is('intent','visits'),or(...visitOffers)),
        and(s.is('intent','release'),completed(place+'_release')));
    }
    const cast=place=>[...escort,...(id==='q121'?['hunter']:[]),...locals[place]];
    const sceneAt=(key,place,text,options)=>scene(key,place,cast(place),text,options);

    function companions(from,to,n,o){
      if(id==='q156'&&o.id==='evacuate')return [...escort,'civilians'];
      if(id==='q158'&&o.id==='remain')return [];
      if(id!=='q121')return escort;
      if(from==='entry'&&to==='talk'||from==='hunt'&&to==='report'&&o.id==='hunt'||from==='talk'&&to==='hunt'&&o.id==='hunt')return ['hunter'];
      if(from==='fence'&&to==='talk'&&o.id==='fence')return ['hunter'];
      if(from==='entry'&&to==='fence'||from==='fence'&&to==='entry')return ['hunter'];
      if(from==='hunt'&&to==='talk'&&o.id==='hunt')return ['hunter'];
      return [];
    }
    const fieldsFor=(n,o)=>{
      const all=(o.need??[]).map(key=>s.is(key));
      if(o.when)all.push(local(o.when));
      if(id==='q200'&&n.id==='reply'&&['release','visits'].includes(o.id))all.push(answeredProposal('lighthouse'),answeredProposal('river'));
      return all.length?and(...all):true;
    };
    function buildChoice(n,o){
      const from=n.id,place=work[from+'.'+o.id]??work[o.id]??from;
      if(id==='q199'&&o.id==='plan'){
        const pending=not(s.is('consent'));
        sceneAt('future_plan_site','council',sites.council[1],[
          O('perform','町の維持当番と、40Gでの買い取り条件を決める','future_plan_done',[],{...walk,when:pending}),
          O('back','ミルの修理机へ戻る','future',[],walk)]);
        sceneAt('future_plan_done','council','町が塔の維持を引き受けた。40Gで買い取る案を持って、ミルの返事を聞きに戻る。',[
          O('continue','買い取り案を持ってミルの修理机へ戻る','future',[],walk)]);
        return O('plan','町の当番会所へ','future_plan_site',[],{...walk,when:pending});
      }
      if(!Object.hasOwn(sites,place))throw Error(id+'/'+from+'/'+o.id+' unknown place '+place);
      const offsite=place!==from,stem=from+'_'+o.id,workScene=offsite?stem+'_site':from;
      const effects=flags(n,o),condition=fieldsFor(n,o),end=o.to.startsWith('@');
      if(end)effects.push(terminal(o.to));
      const options={once:false,when:condition,...(o.cost&&{cost:o.cost}),...(o.combat&&{combat:o.combat,resumeOnEscape:!o.escape})};
      const destination=end?null:o.to;
      const changesPlace=destination!==null&&place!==destination;
      const needsReceipt=changesPlace&&(o.cost||o.combat||o.textAfter||(offsite&&effects.length));
      const arriving=(id==='q123'&&o.id==='escort')||(id==='q195'&&o.id==='one');
      let target=o.to;
      if(needsReceipt){
        target=stem+'_done';
        const onward=O('continue',sites[destination][0]+'へ',destination,[],{once:false,companions:companions(place,destination,n,o),arrive:arriving?effects:[]});
        sceneAt(target,place,local(o.textAfter??sites[place][1]),[onward]);
      }else if(!end&&o.textAfter){
        target=stem+'_done';sceneAt(target,place,local(o.textAfter),[O('continue','続きを聞く',destination,[],walk)]);
      }
      const directArrival=changesPlace&&!needsReceipt;
      const action=O(offsite?'perform':o.id,o.text,target,arriving||directArrival?[]:effects,{
        ...options,companions:companions(place,destination,n,o),...(directArrival&&{arrive:effects})
      });
      if(o.combat)callbacks.push({key:workScene+'_'+action.id,scene:workScene,place,from,o});
      if(!offsite)return action;
      const comeBack=O('back',sites[from][0]+'へ戻る',from,[],{once:false,companions:companions(place,from,n,o)});
      let siteText=sites[place][1],travelLabel=sites[place][0]+'へ';
      if(id==='q158'&&place==='exit')travelLabel=o.id==='remain'?'トルを残し、兄に返事を届ける':'トルと外門へ向かう';
      if(id==='q156'&&o.id==='only')siteText='ユセと桟橋に着いた。今ここで乗れるのはユセ一人だ。市民のことをどうするか、乗船前にもう一度話せる。';
      if(id==='q156'&&o.id==='evacuate')siteText='ユセと避難する市民が桟橋にそろった。乗船を決めるまでは、一緒に交渉席へ戻れる。';
      if(id==='q158'&&o.id==='remain'){
        siteText=from==='entry'?'トルは面会室に残った。外門で待つ兄に、弟が残る理由を伝える。':'トルは交代者の詰所に残った。外門で待つ兄に、引継ぎは済んだが弟は今日の退出を見送ると伝える。';
        action.text='トルの返事を兄に伝える';
      }
      sceneAt(workScene,place,siteText,[action,comeBack]);
      return O(o.id,travelLabel,workScene,[],{once:false,when:condition,companions:companions(from,place,n,o)});
    }
    for(const n of nodes.values()){
      const options=n.options.flatMap(o=>{
        if(id!=='q128'||n.id!=='test'||o.id!=='replica')return buildChoice(n,o);
        const paid=completed('test_replica'),unpaid=not(paid);
        sceneAt('replica_ready','test','職人が複製鎧に磨き薬を塗った。武器商ベルが運ぶのを手伝ってくれる。',[
          O('carry','複製鎧を倉へ運ぶ','replica_swarm',[],walk),
          O('back','作業台に置いて選び直す','test',[],walk)]);
        sceneAt('replica_swarm','swarm','ベルが複製鎧を棚の前に置いた。蛾が集まり始めている。',[
          O('perform','複製鎧で蛾を誘い、巣の核を除く',o.to,[terminal(o.to)]),
          O('back','複製鎧を作業台へ持ち帰る','test',[],walk)]);
        return [
          O(o.id,'40Gで複製鎧を用意する','replica_ready',[],{cost:o.cost,when:unpaid,visibleWhen:unpaid}),
          O('carry_replica','用意した複製鎧を倉へ運ぶ','replica_swarm',[],{...walk,when:paid,visibleWhen:paid})];
      });
      if(id==='q199'&&n.id==='future'){
        const canAsk=and(completed('future_plan_done_continue'),not(s.is('consent')));
        options.push(O('offer','町の維持当番と40Gの条件を伝え、ミルの返事を聞く','future_agreed',[set('consent')],{when:canAsk,visibleWhen:canAsk}));
        sceneAt('future_agreed','future','「町が塔の面倒を見てくれるなら、私はここで小時計を直せます。部品は40Gでお譲りします」とミルが答えた。',[
          O('continue','部品の使い道を決める','future',[],walk)]);
      }
      if(id==='q200'&&n.id==='reply'){
        for(const [key,place] of [['a','lighthouse'],['b','river']]){
          const condition=not(answeredProposal(place)),stop='reply_'+place;
          options.unshift(O('visit_'+place,sites[place][0]+'へ',stop,[],{...walk,when:condition,visibleWhen:condition}));
          sceneAt(stop,place,'修理師トワが先方の返事を伝えた。ここでも条件を読み合わせ、本人がうなずくのを待つ。',[
            O('reply','本人の返事を届ける','reply',[set(key)],walk)]);
        }
      }
      sceneAt(n.id,n.id,local(n.text),options);
    }
    // Escape and defeat have their own continuations in the source graph. A
    // failed attempt never receives the success effects or pays the success cost.
    for(const row of callbacks)for(const kind of ['escape','loss']){
      const {key,scene:fromScene,place,o}=row,to=o[kind];if(!to)continue;
      const ending=to.startsWith('@'),branch=key+'_'+kind;
      let next=to;
      if(!ending&&place!==to){
        next=branch+'_return';
        sceneAt(next,place,'作戦を切り上げた。次の相談先は'+sites[to][0]+'だ。',[
          O('return',sites[to][0]+'へ',to,[],{once:false,companions:companions(place,to,nodes.get(row.from),o)})]);
      }
      s.story.actions[branch]={from:[fromScene],...(ending?{ending:to.slice(1)}:{to:next}),requires:true,once:false,
        effects:ending?[terminal(to)]:[]};
      const a=s.story.actions[key];a[kind+'Action']=branch;
    }
    return Object.fromEntries(Object.keys(outcomes).map(key=>[key,s.is('resolution',key)]));
  });
}

const adapted=fieldDistricts.map(plan=>{
  const file=new URL('../data/quests/q'+plan.number+'.json',import.meta.url);
  const q=JSON.parse(fs.readFileSync(file,'utf8'));
  return adapt(q,plan);
});
export const fieldQuests=[...escortQuests,...adapted];
export const fieldIds=fieldQuests.map(q=>q.id);
export function addFieldGeography(bundle){
  for(const p of districts)bundle.additions.locations[p.id]=p;
  for(const q of fieldQuests)Object.assign(bundle.additions.locations,q.locations);
}
export function addFieldCast(characters){
  for(const q of fieldQuests)Object.assign(characters,q.characters);
}
export async function buildFieldRoutes(options){
  for(const quest of fieldQuests)await buildPreservedWorldFile(quest.id,(original,items)=>{
    const q=compilePreservedWorldQuest(original,items,quest.source(),ns);
    q.model.source=quest.id<='q120'?'authoring/editions/e2/field-routes/escort.mjs':'authoring/editions/e2/field-routes/regions.mjs';
    const start=q.story.scenes.entry.place,location=quest.locations[q.story.worldPlaces[start].location];
    q.unlockHint=districts.find(d=>d.id===location.parent).name+'の'+location.name+'へ向かう。';
    for(const key of Object.keys(q.outcomes)){
      const end=original.type==='authored_progression'?'.flow.end.':'.end.';
      q.scripts[q.id+'.field.end.'+key]={commands:[{op:'jump',script:q.id+end+key}]};
    }
    for(const n of q.model.graph)for(const o of n.options){
      const action=q.story.actions[o.action];
      if(!o.combat)continue;
      const script=q.scripts[q.id+'.field.'+n.id];
      const choice=script.commands.at(-1).options.find(x=>x.id===o.id);
      const battle=choice.commands[0];
      // The rescue already presents its result in town. Dialogue at the field
      // site must wait until the player physically returns there.
      battle.on_lose=[];
      for(const [outcome,list] of [['escape','on_escape'],['loss','on_lose']]){
        const key=action[outcome+'Action'];if(!key)continue;
        const branch=q.story.actions[key],apply={op:'story.action',quest:q.id,action:key};
        const jump={op:'jump',script:q.id+'.field.'+(branch.ending?'end.'+branch.ending:branch.to)};
        if(outcome==='loss'&&!branch.ending){
          const flag='flags.fieldRescue.'+q.id;
          battle[list]=[{op:'set',target:flag,value:key}];
          script.commands.splice(1,0,{op:'if',condition:{op:'eq',left:{ref:flag},right:key},
            then:[apply,{op:'set',target:flag,value:null},jump],else:[]});
        }else battle[list]=[apply,jump];
      }
    }
    if(q.id==='q156'||q.id==='q158')upgradeEscortLocations(q);
    return q;
  },options);
}


// Old field saves left the rescued person fixed at one site. Restore their
// location from the last story scene, even when the party has since wandered.
function upgradeEscortLocations(q){
  const previous=JSON.parse(fs.readFileSync(new URL('../authoring/compat/'+q.id+'-story-v1.json',import.meta.url),'utf8'));
  const scene=ref('stories.'+q.id+'.scene'),values=[];
  const traveler=q.id==='q156'?'termsResident':'entryResident';
  const holder=q.story.entities[traveler].holder;
  for(const [id,site] of Object.entries(previous.scenes)){
    values.push({key:holder,value:site.place,when:eq(scene,id)});
  }
  const traveling=eq(ref('journey.quest'),q.id);
  values.push({key:holder,value:'transit',when:traveling});
  if(q.id==='q156'){
    values.push({key:'civiliansAt',value:'terms'},
      {key:'civiliansAt',value:'boat',when:eq(scene,'terms_evacuate_site')},
      {key:'civiliansAt',value:'transit',when:and(traveling,{op:'in',left:ref('journey.action'),right:['terms_evacuate','terms_evacuate_site_back']})});
  }
  q.story.revision=2;q.model.edition.revision=2;
  q.model.storyUpgrades=[{fromRevision:1,toRevision:2,previous,values}];
}
