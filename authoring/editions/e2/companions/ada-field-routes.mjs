import {and,eq,give,move,or,ref} from '../../../story-kit.mjs';

// A person's starting place and the scenes in which they speak are independent.
// The father returns in q220. Both episodes refer to the same character card.
const father={name:'風車を直す父親',goal:'子供たちの風車を直し、墓地へ花を供える。',character:'q212_father'};
const fields={
  211:{
    people:{plumber:{name:'配管工',at:'site',goal:'誤認を解き、けがの補償を受けたい。'},innkeeper:{name:'宿の女将',at:'site',goal:'宿から出した通報を訂正する。'},clerk:{name:'照会の係官',at:'base',goal:'宿から届いた照会を確認する。'}},
    items:{correction:['女将の訂正文','innkeeper']},cast:{site:['plumber','innkeeper'],home_protect:['plumber','clerk'],home_quiet:['clerk']},
    escorts:{result_protect_return:['plumber']},
    effects:{survey_quiet:[give('correction','innkeeper','party')],result_quiet_return:[give('correction','party','clerk')]}
  },
  212:{
    people:{father:{...father,at:'base'}},items:{axle:['刻み目のある古い軸','father']},cast:{entry:['father'],site:['father'],home:['father']},
    escorts:{entry_go:['father'],result_restore_return:['father'],result_renew_return:['father']},
    departures:{entry_go:[give('axle','father','party')]},
    effects:{survey_restore:[give('axle','party','site')],survey_renew:[give('axle','party','father')]}
  },
  213:{
    people:{worker:{name:'治水職人',at:'base',goal:'畑の排水と作業員の安全を守る。'},guard:{name:'若い隊員',at:'site',goal:'足場の修理を手伝い、庁舎へ作業結果を持ち帰る。'}},
    items:{brace:['足場の支柱','site']},cast:{entry:['worker'],site:['worker','guard'],home:['guard']},
    escorts:{entry_go:['worker'],result_stop_return:['guard'],result_brace_return:['guard']},
    effects:{survey_brace:[give('brace','site','guard')]}
  },
  214:{
    people:{sister:{name:'少女の姉',at:'base',goal:'靴底の赤い糸を手掛かりに、妹の靴を取り戻す。'},seller:{name:'骨拾い衆の売り手',at:'site',goal:'持ち主を確かめて遺品を返す。'}},
    items:{shoes:['赤い糸の靴','seller']},cast:{entry:['sister'],site:['seller'],home:['sister']},
    effects:{survey_pay:[give('shoes','seller','party')],survey_sort:[give('shoes','seller','party')],
      result_pay_return:[give('shoes','party','sister')],result_sort_return:[give('shoes','party','sister')]}
  },
  215:{
    people:{team:{name:'避難訓練の隊員',at:'site',kind:'group',goal:'出口ごとの誘導と柵を外す役割を確かめる。'}},cast:{site:['team']}
  },
  216:{
    people:{witness:{name:'救助を受けた男性',at:'site',goal:'居場所を守りながら、自分が見たことを伝える。'},clerk:{name:'供述の受付係',at:'base',goal:'証言で確かめられたことを記録する。'}},
    items:{statement:['救助に関する供述','site']},cast:{site:['witness'],home:['clerk']},
    effects:{survey_private:[give('statement','site','party')],survey_escort:[give('statement','site','party')],result_escort_return:[give('statement','party','clerk')]}
  },
  217:{
    people:{child:{name:'集会所の使い走り',at:'site',goal:'足を休めながら集会所へ帰る。'},bearers:{name:'担架係',at:'landing',kind:'group',goal:'上の道から迎えに来て、子供を寝床まで運ぶ。'}},
    places:{landing:'担架を回せる上の踊り場'},cast:{site:['child'],result_carry:['child','bearers'],home_walk:['child'],home_carry:['child','bearers']},
    escorts:{result_walk_return:['child'],result_carry_return:['child','bearers']},
    effects:{survey_carry:[move('bearers','landing','site')]}
  },
  218:{
    people:{worker:{name:'修理代の受取人',at:'site',goal:'水害で失った道具を修理する。'},courier:{name:'荷揚げ場の運び屋',at:'site',goal:'荷物の受取と預かりの経緯を確かにする。'}},
    places:{shop:'職人の向かった道具屋'},items:{parcel:['修理代の包み','worker'],tag:['結び目のある荷札','parcel']},
    cast:{site:['worker','courier'],result_tag:['courier']},
    effects:{survey_tag:[give('tag','parcel','party'),move('worker','site','shop')],survey_hold:[give('parcel','worker','party')],
      result_tag_return:[give('tag','party','base')],result_hold_return:[give('parcel','party','base')]}
  },
  219:{
    people:{guard:{name:'夜番の若い隊員',at:'site',goal:'水位を見張り、避難の呼びかけを続ける。'}},
    cast:{site:['guard'],home_watch:['guard']},escorts:{result_watch_return:['guard']}
  },
  220:{
    people:{father:{...father,at:'site'}},items:{flowers:['供花','party']},cast:{site:['father']},
    effects:{survey_stay:[give('flowers','party','site')],survey_continue:[give('flowers','party','father')]}
  }
};

export function connectAdaField(quest,characters){
  const field=fields[quest.number],story=quest.story,previous=structuredClone(story),values=[];
  const events=ref('stories.'+quest.id+'.events');
  function addEntity(key,at,meaning,entity){
    const holder=key+'At';
    story.entities[key]={...entity,holder};
    story.registry[holder]={type:'enum',initial:at,values:[at],meaning};
    values.push({key:holder,value:at});
  }
  for(const [place,label] of Object.entries(field.places??{})){
    story.places[place]=label;
    story.connections.push(['site',place]);
  }
  for(const [key,person] of Object.entries(field.people)){
    const id=person.character??quest.id+'_'+key;
    const character=characters[id]??={id,name:person.name,goal:person.goal,quests:[]};
    character.quests.push(quest.id);
    addEntity(key,person.at,person.name+'の所在',{kind:person.kind??'person',character:id});
  }
  for(const [key,[name,at]] of Object.entries(field.items??{}))addEntity(key,at,name+'の所在または保持者',{kind:'item'});
  for(const [sceneId,scene] of Object.entries(story.scenes)){
    const group=scene.place==='site'?'site':sceneId.startsWith('home_')?'home':'entry';
    const participants=field.cast[sceneId]??field.cast[group]??[];
    // Keep the two guest nameplates on opposite sides of Ada's portrait.
    const cast=['companion',...participants],positions=cast.length===3?[50,22,78]:cast.length===2?[31,69]:[50];
    scene.cast=cast.map((entity,i)=>({entity,display:{x:positions[i]}}));
  }
  function remember(entity,destination,when){
    const key=story.entities[entity].holder,allowed=story.registry[key].values;
    if(!allowed.includes(destination))allowed.push(destination);
    values.push({key,value:destination,when});
  }
  function rememberEffect(effect,when){
    if(effect.op==='transfer')remember(effect.entity,effect.to,when);
    else if(effect.op==='move')for(const entity of effect.entities)remember(entity,effect.path.at(-1),when);
    else throw Error(quest.id+' unsupported field effect '+effect.op);
  }
  // Old saves record completed actions and the pending journey separately.
  // Apply the same transfers in action order, including items carried inside a parcel.
  for(const [key,action] of Object.entries(story.actions)){
    const completed={op:'contains',left:events,right:key};
    const travelling=and(eq(ref('journey.quest'),quest.id),eq(ref('journey.action'),key));
    for(const effect of field.departures?.[key]??[]){
      action.depart.push(effect);rememberEffect(effect,or(completed,travelling));
    }
    for(const person of field.escorts?.[key]??[]){
      action.journey.companions.push(person);
      action.effects.find(effect=>effect.op==='move'&&effect.entities.includes('party')).entities.push(person);
      remember(person,'transit',travelling);remember(person,action.journey.to,completed);
    }
    for(const effect of field.effects?.[key]??[]){
      action.effects.push(effect);rememberEffect(effect,completed);
    }
  }
  story.revision=2;
  quest.model.storyUpgrades=[{fromRevision:previous.revision,toRevision:story.revision,previous,values}];
}
