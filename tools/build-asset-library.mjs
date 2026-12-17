import {fieldBackdrops} from '../src/application/field-backdrops.js';
import {storyBackdrops} from '../src/core/world.js';
import {readFile, writeFile, readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadPlayableContent} from '../src/core/loader.js';
import {fieldAmbiences} from '../src/core/field-ambiences.js';
import {regionalTracks,fieldMusic,fieldAmbience} from '../src/core/regional-music.js';
import {needs} from '../asset-library/needs.js';
import {habitActiveAtLevel} from '../src/core/monster-habits.js';
import {MAP_ASSETS,mapAssetPath} from '../src/view/minimap.js';
import {FEIGNED_BONE_IMAGE} from '../src/core/feigned-death.js';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const design = await read('config/battle-presentation.json');
const rows = new Map();
const labels = new Map();
const entries = Object.entries;
const title = (name,id) => name && name !== id ? name+'（'+id+'）' : id;
const sort = (a,b) => a < b ? -1 : a > b ? 1 : 0;
function record(key, kind, name, path) {
  if (!rows.has(key)) rows.set(key,{key,kind,name,path,ids:new Set(),use:new Map(),registered:false});
  return rows.get(key);
}
function use(row, label, edition) {
  if (!row || !label) return;
  row.use.set(label,(row.use.get(label)??0)|edition);
}
function visit(node, fn) {
  if (!node || typeof node!=='object') return;
  fn(node);
  for (const child of Object.values(node)) visit(child,fn);
}
const fileKind = path => {
  if (path.startsWith('assets/source/')) return '制作原稿';
  if (/\.mp4$/.test(path)) return '比較動画';
  if (/\.(wav|ogg)$/.test(path)) return '試聴音源';
  if (/\.(png|svg|webp)$/.test(path)) return '画像';
  return '制作資料';
};
async function list(dir) {
  for (const ent of await readdir(dir,{withFileTypes:true})) {
    const path=dir+'/'+ent.name;
    if (ent.isDirectory()) await list(path);
    else if (dir!=='assets') record(path,fileKind(path),basename(path),path);
  }
}
await list('assets');
const files = (category,id) => rows.get(category+'/'+id);
for (const [category,kind] of entries({profiles:'合成SE',particles:'粒子',paths:'軌道',timelines:'複合演出'})) {
  for (const [id,def] of entries(design[category])) {
    const r=record(category+'/'+id,kind,def.name);r.ids.add(id);r.registered=true;
  }
}
const histories=await read('asset-library/sound-history.json');
const historicalDigests=new Map();
const auditionNames=new Map();
const historyIds=new Set();
async function verifyHistoryFile(path, sha256) {
  if (!rows.has(path)) throw Error('Missing history file: '+path);
  if (!historicalDigests.has(path)) {
    historicalDigests.set(path,createHash('sha256').update(await readFile(path)).digest('hex'));
  }
  if (historicalDigests.get(path)!==sha256) throw Error('History file changed: '+path);
}
for(const entry of histories){
  if(historyIds.has(entry.id)||!rows.has(entry.asset)||!entry.versions.length)throw Error('Invalid sound history: '+entry.id);
  historyIds.add(entry.id);
  for(const version of entry.versions){
    await verifyHistoryFile(version.file,version.sha256);
    if (version.workshop) {
      const {recipe,recipeSha256,wav=version.file,wavSha256=version.sha256}=version.workshop;
      if (!recipe.endsWith('.se.json') || !wav.endsWith('.wav')) throw Error('Invalid workshop pair: '+entry.id);
      await verifyHistoryFile(recipe,recipeSha256);
      await verifyHistoryFile(wav,wavSha256);
      const pair={recipe,wav};
      const paths=new Set([version.file,wav,recipe]);
      if (version===entry.versions.at(-1)) paths.add(entry.asset);
      for (const path of paths) {
        const row=rows.get(path);
        if (row.workshop && (row.workshop.recipe!==recipe || row.workshop.wav!==wav)) {
          throw Error('Conflicting workshop pair: '+path);
        }
        row.workshop=pair;
      }
    }
    if(version.file.startsWith('assets/audio/auditions/history/')){
      if(!auditionNames.has(version.file))auditionNames.set(version.file,new Set());
      auditionNames.get(version.file).add(entry.name+'（'+version.label+'）');
    }
  }
}
for(const [file,names] of auditionNames){
  rows.get(file).name='試聴記録・'+(names.size===1?[...names][0]:basename(file).split('-')[0]);
}
const sparkScores=await read('assets/source/audio/skill-spark-v1.json');
for(const [id,clip] of entries(sparkScores.clips)){
  rows.get('assets/audio/auditions/skill-spark/se_skill_'+id+'.wav').name='閃き候補 '+id.slice(-1).toUpperCase()+'・'+clip.name;
}
const auditionDir='assets/audio/auditions/attack-v1/';
for (const item of await read(auditionDir+'catalog.json')) rows.get(auditionDir+item.file).name=item.name;
for(const [path,name] of Object.entries({
  'assets/audio/auditions/wall-contact/previous.ogg':'壁への接触（修正前）',
  'assets/audio/exploration.ogg':'探索曲（初版・音量調整前）',
  'assets/audio/battle.ogg':'戦闘曲（初版・音量調整前）'
})) rows.get(path).name=name;
const groups={skills:'技',weapons:'通常攻撃',actions:'操作',objects:'探索物',events:'出来事'};
const words={sword:'剣',dagger:'短剣',axe:'斧',spear:'槍',bow:'弓',fist:'拳',staff:'杖',tool:'薬箱',instrument:'楽器',advance:'進む',choose:'選択',buy:'購入',equip:'装備',unequip:'装備解除',party:'仲間の編成',accept:'依頼受注','job.change':'転職',chest:'宝箱',door:'扉',trap:'罠',fountain:'泉',clue:'手掛かり',step:'歩行',bump:'衝突',enter:'入場',stairs:'階段',return:'帰還',complete:'依頼達成',encounter:'遭遇',victory:'勝利',defeat:'敗北',escape:'逃走',field_poison:'探索中の毒',recovery:'回復',light:'灯火',item:'道具'};
const habitSkills={saw_hook:'saw_catch',wax_fuse:'oil_blast',bomb_rock_throw:'bomb_rock_throw',flower_lance:'flower_lance_dive',furnace_gauntlets:'furnace_fists',freeze_wet:'skeleton_frost',castle_tide:'slime_wave'};
const materials={flesh:'肉体',metal:'金属',shield:'盾',stone:'石',wood:'木',water:'水'};
const reactions={rat_run:'笛吹きの呼び寄せ',soot_gather:'煤玉をためる',soot_return:'打撃で煤玉を返す',soot_wash:'水で煤玉を流す',dam_first:'堰の流木1本目',dam_second:'堰の流木2本目',dam_break:'堰の破壊',dam_rush:'堰の決壊',wick_ignite:'燭芯への着火'};
for (const [index,edition] of ['e1','e2'].entries()) {
  const bit=1<<index, data=await loadPlayableContent(read,{edition});
  const lookup={};
  for (const [type,mapping] of entries(data.assets)) {
    lookup[type]={};
    for (const [id,path] of entries(mapping)) {
      const r=rows.get(path);
      if (!r) throw Error('登録ファイルなし '+path);
      lookup[type][id]=r;r.registered=true;r.ids.add(id);
      if (type==='audio') {
        const se=data.sounds[id],ambience=fieldAmbiences[id];
        r.kind=se?'収録SE':ambience?'環境音':'BGM';
        r.name=se?.name??ambience?.name??({battle:'戦闘曲',exploration:'探索曲',...regionalTracks}[id]??id);
      }
    }
  }
  const image=(id,label,displayName)=> {
    const r=lookup.images[id];use(r,label,bit);
    if (r && displayName && r.name===basename(r.path)) r.name=displayName;
  };
  const sound=(id,label)=>use(lookup.audio[data.sounds[id]?.asset??id],label,bit);
  function effect(id,label) {
    const def=data.effects[id];if(!def)return;
    const r=record('effects/'+id,'画面効果',def.name);
    r.ids.add(id);r.registered=true;use(r,label,bit);
    for (const track of def.tracks) if(track.asset) image(track.asset,label,def.name+'・連番画像');
  }
  function timeline(id,label) {
    const def=design.timelines[id];if(!def)return;
    use(files('timelines',id),label,bit);
    for (const t of def.tracks) {
      if(t.kind==='sound') for (const s of [t.sound,...t.alternates??[]]) sound(s,label);
      else if(t.kind==='effect') effect(t.effect,label);
      else use(files(({synth:'profiles',particles:'particles',path:'paths'})[t.kind],t.profile),label,bit);
    }
  }
  for (const id of Object.keys(data.effects)) effect(id);
  for (const [category,bindings] of entries(data.presentation.bindings)) {
    for (const [id,cueId] of entries(bindings)) {
      const c=data.presentation.cues[cueId];
      const label=groups[category]+'・'+title(category==='skills'?data.skills[id]?.name:words[id],id);
      sound(c.sound,label);
      for (const fx of [...c.effects,c.battle?.anticipation,c.battle?.actorAnticipation,c.battle?.projectile]) effect(fx,label);
      if(c.battle?.anticipation&&!c.battle.actorAnticipation) effect('actor_strike',label);
      timeline(c.battle?.timeline,label);timeline(c.battle?.repeatTimeline,label);
    }
  }
  for (const [id,t] of entries(design.bindings)) timeline(t,'戦闘・'+title(design.timelines[t].name,id));
  for (const [id,label] of entries(reactions)) timeline(id,'魔物の行動・'+label);
  for (const [k,name] of entries({cleanse_release:'状態異常の解除',wick_embers:'炎を含む複合ダメージ'})) use(files('particles',k),'戦闘・'+name,bit);
  for (const [material,profile] of entries(design.materials)) use(files('profiles',profile),'命中時の材質・'+(materials[material]??material),bit);
  for (const skill of Object.values(data.skills)) {
    if (skill.learn?.mode === 'spark') sound('se_skill_spark', '閃き・' + skill.name + 'を初めて習得');
  }
  sound('se_skill_trap_set','戦闘・罠を設置');
  sound('se_skill_trap_trigger','戦闘・罠の自然発動と強制誘発');
  sound('se_skill_trap_disarm','戦闘・本物またはダミーを解除');
  sound('se_skill_parry_contact','戦闘・受け流しで物理ダメージを軽減したとき');
  sound('se_guard','戦闘・攻撃を防御したとき');sound('se_enemy_fall','戦闘・対象を倒したとき');effect('fade_out','戦闘・撃破時の消失');
  sound('se_skill_ward_absorb','戦闘・イージスフィールドで飛び道具を無効化');
  for (const [id,e] of entries(data.enemies)) {
    const label=title(e.name,id);
    image(e.sprite,'魔物・'+label,e.name);
    const skillIds=new Set([e.skill,e.classSkill,...(e.ai??[]).map(rule=>rule.skill)]);
    for(const habit of e.habits??[])if(habitSkills[habit]&&habitActiveAtLevel(habit,e.level??e.levelBand??1))skillIds.add(habitSkills[habit]);
    if(e.classSkill==='family_skeleton_20_twoheads')skillIds.add('skeleton_frost');
    for(const skill of skillIds){
      const id=data.presentation.cues[data.presentation.bindings.skills[skill]]?.sound;
      if(lookup.audio[id]?.path?.startsWith('assets/audio/battle-phrases/'))
        sound(id,'魔物・'+label+'／'+data.skills[skill].name);
    }
    if(e.habits?.includes('bone_revival')){
      sound('se_skill_bone_collapse','魔物・'+label+'／仮死に移るとき');
      sound('se_bone_revive','魔物・'+label+'／骨を組み直して復活するとき');
    }
    if(e.habits?.some(h=>h==='windup_counter'||h==='watch_counter'))sound('se_skill_parry_return','魔物・'+label+'／迎撃反応');
    if (e.habits?.includes('bone_revival')) image(FEIGNED_BONE_IMAGE,'仮死・'+label,'スケルトンの仮死');
    const material=e.impactMaterial??design.materialSprites[e.sprite]??'flesh';
    use(files('profiles',design.materials[material]),'該当材質の魔物・'+label,bit);
  }
  const character=(c,label,display)=>{if(!c)return;image(c.portrait,label,c.name+'・肖像');image(c.sprite,label,c.name+'・立ち絵');if(display?.asset)image(display.asset,label);};
  for (const [id,c] of entries(data.actors)) character(c,'仲間・'+title(c.name,id));
  for (const [id,c] of entries(data.characters)) character(c,'登場人物・'+title(c.name,id));
  for (const [id,s] of entries(data.locations)) {
    const label='施設・'+title(s.name,id);
    // A district and one of its stops can share a story name (q125).
    const sameAsParent=s.name===data.locations[s.parent]?.name;
    const sameAsChild=id.endsWith('_district')&&Object.values(data.locations).some(child=>child.parent===id&&child.name===s.name);
    const view=sameAsParent?'・現場':sameAsChild?'・入口':'';
    image(s.background,label,s.name+view+'・背景');
    for(const {asset,label:state} of storyBackdrops(s)){
      image(asset,label+'／'+state,s.name+'・'+state);
    }
    const state={mode:'town',townLocation:id};
    sound(fieldAmbience(data,state),label);
    const music=fieldMusic(data,state,'exploration');
    if(music!=='exploration')sound(music,label);
  }
  for(const entry of fieldBackdrops){
    if(entry.edition!==edition)continue;
    const q=data.quests[entry.quest],place=q.story.worldPlaces[entry.place];
    if(place?.kind!=='dungeon'||!lookup.images[entry.asset])throw Error('現場背景の場所または画像がありません '+entry.asset);
    for(const [id,scene] of entries(q.story.scenes)){
      if(scene.place===entry.place)image(entry.asset,'依頼・'+title(q.title,q.id)+'／'+title(scene.title,id),entry.label);
    }
  }
  for (const [id,dungeon] of entries(data.dungeons)) {
    for (const [part,art] of entries(dungeon.art??{})) {
      if(art.asset) image(art.asset,'迷宮・'+title(dungeon.name,id)+'／'+({walls:'壁',wall:'壁',floor:'床',devices:'装置',device:'装置'}[part]??part));
    }
  }
  image('monster_slime_molt_shell','戦闘・スライムが脱皮して列に残した殻','脱皮後の抜け殻');
  for (const [id,m] of entries(data.maps)) {
    const label='マップ・'+title(m.name,id);
    const state={mode:'dungeon',location:{map:id}};
    image(m.background,label,m.name+'・背景');
    sound(fieldMusic(data,state,m.music),label);
    sound(fieldAmbience(data,state),label);
  }
  sound('battle','戦闘開始から戦闘終了まで');sound('exploration','町・帰還後の探索');
  for (const [id,script] of entries(data.scripts)) {
    const q=data.quests[script.storyQuest??id.split('.')[0]];
    const label=q?'依頼・'+title(q.title,q.id):'場面・'+id;
    visit(script,c=>{
      if(c.op==='scene.background') image(c.asset,label);
      if(c.op==='audio.bgm'||c.op==='audio.se') sound(c.asset,label);
      if(c.op==='effect.play') effect(c.effect,label);
      if(c.op==='scene.cast') for(const p of c.cast??[]) character(data.characters[p.character],label,p.display);
    });
  }
  for (const q of Object.values(data.quests)) {
    if(!q.story)continue;
    const label='依頼・'+title(q.title,q.id);
    for (const [id,action] of entries(q.story.actions)) {
      if(action.journey?.departSound){
        const destination=q.story.scenes[action.to].title;
        sound(action.journey.departSound,label+'／'+title(destination+'への出発',id));
      }
      if(action.sound){
        const scene=q.story.scenes[action.to??action.from[0]];
        sound(action.sound,label+(action.journey?'／到着・':'／行動成立・')+title(scene.title,id));
      }
    }
    for (const scene of Object.values(q.story.scenes)) {
      for (const role of scene.cast??[]) {
        const id=q.story.entities[role.entity]?.character;
        character(data.characters[id],label,role.display);
      }
    }
  }
}
for (const id of MAP_ASSETS) use(rows.get(mapAssetPath(id)),'探索・ミニマップ（'+id+'）',3);
// A shared background can have several successors, each in a different room.
const archive=await read('assets/legacy/2026-12-13/manifest.json');
for(const entry of archive.entries){
  await verifyHistoryFile(entry.file,entry.sha256);
  const old=rows.get(entry.file);
  old.name='レガシー・'+entry.name;
  old.successors=entry.current.map(({file})=>{
    const active=rows.get(file);
    if(!active?.use.size || active.previous) throw Error('Invalid replacement: '+file);
    if(active.name===basename(file)) active.name=entry.name;
    active.previous=entry.file;
    return file;
  });
}
const ordered=[...rows.values()].sort((a,b)=>sort(a.key,b.key));
const items=ordered.map(r=>{
  const refs=[...r.use].sort(([a],[b])=>sort(a,b)).map(([name,mask])=>{
    if(!labels.has(name)) labels.set(name,labels.size);
    return labels.get(name)*4+mask;
  });
  const state=r.successors?'レガシー':refs.length?'本編に割当':r.registered?'登録・用途未特定':r.kind==='制作原稿'?'制作原稿':r.key.includes('/auditions/')?'試聴・比較用':'登録外';
  return {key:r.key,kind:r.kind,name:r.name,...(r.path?{path:r.path}:{}),...(r.workshop?{workshop:r.workshop}:{}),previous:r.previous,successors:r.successors,ids:[...r.ids].sort(),state,refs};
});
const relatedIds=new Set(items.flatMap(r=>[r.key,...r.ids]));
for(const [,name,,,related] of needs) {
  for(const id of related) if(!relatedIds.has(id)) throw Error(name+' の関連素材なし '+id);
}
const lines=values=>values.map(value=>JSON.stringify(value)).join(',\n');
const output='{"labels":[\n'+lines([...labels.keys()])+ '\n],"items":[\n'+lines(items)+'\n]}\n';
const path='asset-library/catalog.json';
if(process.argv.includes('--check')) {
  if(await readFile(path,'utf8')!==output) throw Error('素材台帳を npm run build:assets で更新してください。');
} else await writeFile(path,output);
console.log(items.length+' 素材 / '+labels.size+' 用途');
