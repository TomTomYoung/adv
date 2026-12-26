import {renderFrontlineFormation} from './battle-frontline.js';
import {renderFormation} from './battle-grid.js';
import {jobPanel,buffLabels,equipmentName} from './jobs.js';
import {focusButton} from './focus.js';
const make=(tag,className,text)=>{const e=document.createElement(tag);e.className=className??'';if(text!==undefined)e.textContent=text;return e;};
const button=(label,key,fn,disabled=false)=>{const b=make('button','',label);b.type='button';b.dataset.focus=key;b.disabled=disabled;b.addEventListener('click',fn);return b;};
const slots={weapon:'武器',armor:'防具',charm:'装飾品'};
const stats={hp:'最大HP',mp:'最大MP',str:'力',vit:'防御',agi:'素早さ',int:'知力'};
function number(value,boundaries=[0,1]){
  // Keep the usual precision unless rounding would imply immunity or neutrality.
  for(let digits=4;digits<=16;digits++){
    const rounded=Number(value.toFixed(digits));
    if(rounded===value||!boundaries.includes(rounded))return rounded.toLocaleString('ja-JP',{maximumFractionDigits:digits});
  }
  return String(value);
}
function resistanceKind(rate){return rate===0?'immune':rate===1?'normal':rate<1?'resistant':'weak';}
function resistanceValue(rate){
  const kind=resistanceKind(rate),reduction=(1-rate)*100;
  const meaning=kind==='immune'?'無効':kind==='normal'?'等倍':rate===.5?'半減':kind==='weak'?'弱点':reduction===100?'100%未満の軽減':`${number(reduction,[0,100])}%軽減`;
  return `${number(rate)}倍（${meaning}）`;
}
function resistancePanel(actor){
  const values=actor.resistances;if(!values)return null;
  const section=make('section','profile-resistances');section.setAttribute('aria-label',`${actor.name}の耐性`);
  section.append(make('h4','','属性耐性（被ダメージ倍率）'),make('p','profile-resistance-help','小さいほど受けるダメージが減ります。0倍は無効、1倍は等倍、1倍より大きい値は弱点です。'));
  const list=make('dl','profile-resistance-values');
  for(const element of values.elements){
    const row=make('div',`profile-resistance-row ${resistanceKind(element.rate)}`);row.dataset.element=element.id;
    row.append(make('dt','',element.name),make('dd','profile-resistance-value',resistanceValue(element.rate)));
    if(element.sources.length){
      const sources=make('dd','profile-resistance-sources',element.sources.map(source=>`${source.name} ${number(source.rate)}倍`).join(' × '));row.append(sources);
    }
    list.append(row);
  }
  section.append(list,make('p','profile-resistance-general',`職業の被ダメージ補正：${resistanceValue(values.damageTaken)}`),make('p','profile-resistance-help','属性倍率は固有耐性と現在有効な補助効果・状態異常を反映します。物理への防御（VIT）、職業補正、防御行動、距離や罠などの条件は別に計算します。'));
  section.append(make('h4','','状態異常の無効'),make('p','profile-status-immunities',values.statusImmunities.length?values.statusImmunities.map(status=>status.name).join('・'):'なし'));
  if(values.conditional.length){
    section.append(make('h4','','現在の条件付き防御'));
    for(const defense of values.conditional){
      const row=make('p','profile-conditional-defense');row.dataset.defense=defense.id;
      row.append(make('strong','',defense.name+(defense.rate===undefined?'':`：被ダメージ ${number(defense.rate)}倍`)),make('span','',defense.description));section.append(row);
    }
  }
  return section;
}
function refocus(view,key){focusButton([...view.root.querySelectorAll('[data-focus]')].find(e=>e.dataset.focus===key&&!e.disabled));}
function fieldTargets(view,row,actor,ability,context,page){
  const targets=ability.fieldTargets??[],prefix=`profile-${context}-${actor.id}-${ability.id}`;
  row.dataset.fieldSkill=ability.id;
  row.append(make('small','muted','戦闘中・戦闘外で使用'));
  const commonReason=targets.find(target=>target.reasonScope==='ability'&&target.reason)?.reason;
  if(commonReason){const note=make('p','profile-field-reason requirement',commonReason);note.id=`${prefix}-reason`;row.append(note);}
  const list=make('ul','profile-field-targets');list.setAttribute('aria-label',`${ability.name}の対象`);
  for(const target of targets){
    const entry=make('li','profile-field-target');entry.dataset.target=target.id;
    const key=`profile:${context}:use:${ability.id}:${target.id}`,use=button(target.name,key,()=>{
      const scrollTop=use.closest('.profile-content')?.scrollTop;
      view.act({type:'field.skill',actor:actor.id,skill:ability.id,target:target.id});
      // A completed cure must not move confirmation onto a different spell.
      if(view.root.querySelector(`[data-focus="${key}"]`)?.disabled){
        const tab=view.root.querySelector(`[data-focus="profile:${context}:${page}"]`);tab?.focus({preventScroll:true});
        const content=tab?.closest('.character-profile')?.querySelector('.profile-content');if(content&&scrollTop!==undefined)content.scrollTop=scrollTop;
      }
    },!target.enabled);
    use.className='profile-target-use';use.setAttribute('aria-label',`${target.name}に${ability.name}を使う`);
    if(commonReason)use.setAttribute('aria-describedby',`${prefix}-reason`);
    entry.append(use);list.append(entry);
  }
  row.append(list);
}
export function characterCard(view,actor,key,selected,fn){
  const card=button('',key,fn);card.className='character-card'+(actor.hp<=0?' fallen':'');card.setAttribute('aria-pressed',String(selected));
  const body=make('span','character-card-values');body.append(make('span','character-card-name',`${actor.name} Lv.${actor.level}`),make('span','',`HP ${actor.hp}/${actor.maxHp}`),make('span','lamp-fuel',(actor.lamps??[]).join(' ／ ')||'灯具なし'),make('span','',`MP ${actor.mp}/${actor.maxMp}`));
  card.append(view.portrait(actor,'character-card-portrait'),body);return card;
}
function profile(view,actor,m,{context,page='overview',jobs=false,onPage}){
  const panel=make('section','character-profile');panel.dataset.profile=context;panel.dataset.actor=actor.id;panel.setAttribute('aria-label',`${actor.name}のプロフィール`);
  const tabs=make('nav','profile-tabs');tabs.dataset.scroll=`profile-tabs:${context}`;tabs.setAttribute('aria-label',`${actor.name}のプロフィールページ`);
  for(const [id,label] of [['overview','プロフィール'],...(jobs?[['jobs','転職']]:[]),['skills','スキル'],['magic','魔法'],['items','所持アイテム']]){
    const key=`profile:${context}:${id}`,b=button(label,key,()=>{onPage(id);view.render(view.model);refocus(view,key);});b.setAttribute('aria-current',page===id?'page':'false');tabs.append(b);
  }
  panel.append(tabs);const content=make('div','profile-content');content.dataset.scroll=`profile:${context}:${actor.id}:${page}`;panel.append(content);
  if(page==='overview'){
    const head=make('div','profile-heading'),text=make('div');text.append(make('h3','',`${actor.name}　Lv.${actor.level}`),make('p','profile-job',actor.class),make('p','',actor.role));head.append(view.portrait(actor,'profile-portrait'),text);content.append(head);
    if(actor.bio)content.append(make('p','profile-bio',actor.bio));
    if(actor.classLevel!==undefined)content.append(make('p','profile-class-progress',`${actor.class} クラスLv${actor.classLevel}　実戦 ${actor.classBattles??0}回`));
    const proficiencies=(actor.weaponProficiencies??[]).filter(entry=>entry.uses>0);if(proficiencies.length)content.append(make('p','profile-weapon-proficiency',`武器熟練：${proficiencies.map(entry=>`${equipmentName[entry.type]??entry.type} ${entry.uses}回`).join(' / ')}`));
    content.append(make('p','profile-vitals',`HP ${actor.hp}/${actor.maxHp}　MP ${actor.mp}/${actor.maxMp}`));
    content.append(make('p','profile-experience',`累積経験値 ${actor.xp}　${actor.nextXp===null?'最高レベル':`次のレベルまで ${actor.nextXp-actor.xp}`}`));
    const parameters=make('dl','profile-parameters');for(const [key,value] of Object.entries(actor.stats??{}))parameters.append(make('dt','',m.statNames?.[key]??stats[key]??key),make('dd','',String(value)));content.append(parameters);
    const resistances=resistancePanel(actor);if(resistances)content.append(resistances);
    if(actor.statuses?.length)content.append(make('p','requirement',actor.statuses.join('・')));
    if(buffLabels(actor).length)content.append(make('p','',buffLabels(actor).join(' / ')));
    content.append(make('h4','','戦闘時アクション'));const actions=make('div','profile-action-list'),skills=actor.skills??[];
    const groups=actor.commandGroups?[{id:'basic',name:'基本行動',skills:skills.filter(skill=>!skill.commandGroup).map(skill=>skill.id)},...actor.commandGroups]:[{id:'skills',name:'',skills:skills.map(skill=>skill.id)}];
    for(const group of groups){const entries=group.skills.map(id=>skills.find(skill=>skill.id===id)).filter(Boolean);if(!entries.length&&!group.declared)continue;const row=make('div','profile-command-group');row.dataset.commandGroup=group.id;if(group.name)row.append(make('span','profile-command-name',group.name));if(!entries.length)row.append(make('span','muted','戦闘技能未習得'));for(const skill of entries)row.append(make('span','badge',`${skill.name} Lv${skill.skillLevel??1}${skill.mp?` MP${skill.mp}`:''}`));actions.append(row);}content.append(actions);
    content.append(make('h4','','装備'));for(const [slot,label] of Object.entries(slots))content.append(make('p','profile-equipment',`${label}：${actor.equipment?.[slot]??'なし'}`));
  }else if(page==='jobs'){
    content.append(make('h3','',`${actor.name}の転職`));const jobsPanel=jobPanel(actor,m,intent=>view.act(intent));if(jobsPanel){jobsPanel.open=true;content.append(jobsPanel);}
  }else if(page==='items'){
    content.append(make('h3','',`${actor.name}の所持アイテム`));
    if(!actor.items?.length)content.append(make('p','empty','所持アイテムはありません。'));
    for(const item of actor.items??[]){const row=make('article','profile-entry');row.append(make('h4','',`${item.name} ×${item.count}`),make('p','',item.description));content.append(row);}
  }else{
    content.append(make('h3','',`${actor.name}の${page==='magic'?'魔法':'スキル'}`));
    const entries=[...(actor.skills??[]).filter(s=>(s.category??'skills')===page).map(s=>({...s,battle:true})),...(actor.fieldAbilities??[]).filter(s=>(s.category??'skills')===page)];
    if(!entries.length)content.append(make('p','empty',`習得している${page==='magic'?'魔法':'スキル'}はありません。`));
    for(const ability of entries){const row=make('article','profile-entry');row.append(make('h4','',`${ability.name}　技能Lv${ability.skillLevel??1}　MP${ability.mp??0}`),make('p','',ability.description));
      if(ability.commandName)row.append(make('small','profile-skill-command muted',`${ability.battle?'戦闘コマンド':'技能項目'}：${ability.commandName}`));
      if(ability.weaponTypes?.length)row.append(make('small','profile-skill-requirement muted',`必要な武器：${ability.weaponTypes.map(type=>equipmentName[type]??type).join(' / ')}`));
      if(ability.growth)row.append(make('small','profile-skill-growth',`次の技能Lv：${ability.growth}`));
      if(ability.battle){
        if(ability.fieldUse){
          fieldTargets(view,row,actor,ability,context,page);
        }else row.append(make('small','muted','戦闘時に使用'));
      }
      else{if(ability.targets?.length){for(const target of ability.targets)row.append(button(target.name,`profile:${context}:use:${ability.id}:${target.id}`,()=>view.act({type:'job.action',actor:actor.id,ability:ability.id,target:target.id}),!target.enabled));}else row.append(button('使う',`profile:${context}:use:${ability.id}`,()=>view.act({type:'job.action',actor:actor.id,ability:ability.id}),!ability.enabled));if(ability.reason)row.append(make('small','requirement',ability.reason));}
      content.append(row);
    }
  }
  return panel;
}
export function renderCharacter(view,parent,m){
  const actor=(m.roster??m.party).find(a=>a.id===view.profileActor)??m.party[0];
  if(!actor)return;view.profileActor=actor.id;
  const section=make('section','panel-content character-page');section.append(profile(view,actor,m,{context:'town',page:view.profilePage??'overview',jobs:m.mode==='town',onPage:page=>{view.profilePage=page;}}));parent.append(section);
}
export function renderParty(view,parent,m){
  if(view.frontlineFormationOpen){renderFrontlineFormation(view,parent,m);return;}
  if(view.formationOpen&&m.formation){renderFormation(view,parent,m);return;}
  const section=make('section','panel-content party-board');section.setAttribute('aria-label','隊の状態');
  if(m.scouting?.recon)section.append(make('p','requirement',`${m.scouting.recon.name}は偵察中。あと${m.scouting.recon.remaining}歩で合流します。`));
  view.partySelection??={};view.partyPages??={};
  for(const [group,title,actors] of [['party','パーティー',m.party.map(a=>(m.roster??[]).find(r=>r.id===a.id)??a)],['tavern','酒場',(m.roster??[]).filter(a=>!a.active)]]){
    if(group==='tavern'&&m.mode!=='town')continue;
    if(!actors.some(a=>a.id===view.partySelection[group])){view.partySelection[group]=actors[0]?.id??null;view.partyPages[group]='overview';}
    const selected=actors.find(a=>a.id===view.partySelection[group]),choices=make('section',`party-picker ${group}-picker`);choices.setAttribute('aria-label',`${title}キャラクター選択`);
    choices.append(make('h3','',`${title}　${actors.length}${group==='party'?` / ${m.tavern?.maxParty??5}`:''}人`));
    if(group==='party'&&m.frontlineFormation)choices.append(button('隊列変更','front-formation:open',()=>{view.frontlineFormationActor=selected?.id;view.frontlineFormationOpen=true;view.render(m);}));
    if(group==='party'&&m.formation)choices.append(button('戦闘陣形','formation:open',()=>{view.formationOpen=true;view.formationActor=null;view.render(m);}));
    if(group==='party'){
      const management=make('div','party-management');
      const locked=!!(m.busy||m.dialog||m.battle);
      management.append(
        button('灯具管理','party:lamps',()=>view.openLamps(),locked||!m.lampPanel),
        button('アイテム管理','party:items',()=>view.openPartyItems(),locked)
      );
      choices.append(management);
    }
    const cards=make('div','party-card-list');cards.dataset.scroll=`roster:${group}`;
    for(const actor of actors){const key=`roster:${group}:${actor.id}`;cards.append(characterCard(view,actor,key,actor===selected,()=>{view.partySelection[group]=actor.id;view.partyPages[group]='overview';view.render(view.model);refocus(view,key);}));}choices.append(cards);
    if(!actors.length)cards.append(make('p','empty','酒場で待つ仲間はいません。'));
    if(m.mode==='town'){
      const actions=make('div','party-list-actions');
      actions.append(button(group==='party'?'待機':'加入',`roster:${group}:apply`,()=>view.act({type:'party',action:group==='party'?'leave':'join',actor:selected.id}),!selected||!(group==='party'?selected.canLeave:selected.canJoin)));
      for(const [direction,label,enabled] of [['up','△',selected?.canMoveUp],['down','▽',selected?.canMoveDown]]){
        const key=`roster:${group}:${direction}`,move=button(label,key,()=>{
          view.act({type:'party.order',group,actor:selected.id,direction});
          const control=view.root.querySelector(`[data-focus="${key}"]`);
          if(control&&!control.disabled)refocus(view,key);else refocus(view,`roster:${group}:${selected.id}`);
        },!enabled);
        move.setAttribute('aria-label',`${title}の選択キャラクターを${direction==='up'?'一つ上':'一つ下'}へ`);move.title=direction==='up'?'一つ上へ':'一つ下へ';actions.append(move);
      }
      choices.append(actions);
    }
    section.append(choices);
    const details=make('section',`party-detail ${group}-detail`);details.setAttribute('aria-label',`${title}キャラクタープロフィール`);
    if(selected)details.append(profile(view,selected,m,{context:group,page:view.partyPages[group]??'overview',onPage:page=>{view.partyPages[group]=page;}}));else details.append(make('p','empty','表示するキャラクターがいません。'));
    section.append(details);
  }
  parent.append(section);
}
