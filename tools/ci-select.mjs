// One policy for the Node tests and both disjoint browser partitions.
import {execFileSync,spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {isDocumentation} from './ci-scope.mjs';

export const suites=JSON.parse(fs.readFileSync(new URL('./ci-suites.json',import.meta.url),'utf8'));
const groups=Object.entries(suites);
const checks=['runtime','data','editions','config','static','docs'];
const common=/^(?:package(?:-lock)?\.json|index\.html|data\/(?:game|system|formulas)\.json|tests\/helpers\.mjs|src\/(?:bootstrap|core\/(?:engine|save|loader|world|script|expression|validation|read-content-json)|application\/(?:projection|runtime-content|restore)|view\/(?:view|scene-view))\.js)$/;
const globalStyle=/^src\/view\/(?:scene-)?style\.css$/;
const generated=/^(?:runtime\.json|data\/scenario-editions\.json|doc\/battle\/catalog\/)/;
const questIds=file=>file.match(/q\d{3}(?!\d)/g)??[];
const testName=/^tests\/[^/]+\.test\.mjs$/;
const idsOf=source=>new Set(questIds(source));
const matches=(file,patterns)=>patterns.some(pattern=>pattern===file||(/[?*\[]/.test(pattern)&&path.matchesGlob(file,pattern)));
const keys=values=>[...values].sort();

// Match domain terms on file names, not on all "src" or "data" paths.
// Each entry expands both the test families and the UI flows exercising them.
const domains=[
 [/guide|labyrinth-catalog|catalog-emblems|monster-catalog|ruleset-|battle-rulesets|mechanic-(sources|tables)|BATTLE_RULESETS/,
   /guide|monster-catalog|battle-rulesets|class-skill/,'runtime-update'],
 [/skill|ability-category|field-abilities|progression|jobs|job-|classes/,
   /skill|progression|jobs|battle-rulesets|battle-turns|expedition|guide|field-target/,'runtime-update event-controls profile-shops'],
 [/items|weapon|equipment|inventory|shops?|workshop|expedition|medicines|treasure/,
   /inventory|weapon|shop|equipment|expedition|jobs|guide|skill-learning|battle-rulesets|medicines/,'profile-shops event-controls runtime-update'],
 [/battle|frontline|damage|buffs|status|traps?|combat|resistances|action-statuses|player-commands|feigned-death|wet\./,
   /battle|frontline|damage|buff|status|trap|combat|resistances|counterplay|attack-|freeze|skill-commands/,'damage-components event-controls battle-feedback'],
 [/monster|enem(?:y|ies)|bestiary|encounter|slime|skeleton|soot-rat|heavy-bee|soot-smoke|regional-monster/,
   /monster|encounter|bestiary|slime|skeleton|soot-rat|guide|battle-turns/,'event-controls runtime-update'],
 [/flame|lamp|lights?|oil|fire-|firecraft|brazier|camp-route|hazard/,
   /lamp|light|oil|fire|brazier|kagaribi|expedition|battle|guide|natural-|fixed-/,'event-controls profile-shops runtime-update'],
 [/dungeon|maps?\/|map-|voxel|terrain|floor|generat|cell-|kagaribi|mine-|waterway|garden|flood|machinery|field-|explor|indoor|outdoor|scout|systems\/|connection-geometry|edge-layers/,
   /dungeon|map|voxel|field|kagaribi|mine|garden|waterway|explor|cell-|encounter|floor|scouting|indoor|outdoor/,'indoor-exploration outdoor-exploration event-controls'],
 [/actors|characters|character-|portrait|cast|backdrop|appearance/,
   /character|cast|appearance|guide|backdrop/,'cast-presentation runtime-update profile-shops'],
 [/sounds?|audio|music|ambience|presentation|feedback|impact/,
   /audio|music|sounds|ambience|feedback|impact|presentation|phrase|playback/,'battle-feedback'],
 [/quest-|quests\.|event-|story-|scenario-|world-|locations|incidents|party-order|edition-|records/,
   /^(?:quests|quest-|event-|scenario|story-|world-|incident|party-order|edition-two)/,'quest-party-playtest event-controls'],
 [/keyboard|key-|layout|window|controls|theme|focus|message-|view\//,
   /keyboard|key-|layout|window|view|message|controls|scene/,'event-controls'],
 [/runtime|asset-library|^assets\/|asset[s.]|inspection|config|editor|studio|preview|\.html$/,
   /runtime|config|studio|inspection|preview/,'runtime-update']
];
const slug=key=>key.replace(/.*\//,'').replace(/\.test\.mjs$/,'');
const documentationOnly=file=>isDocumentation(file)||file==='.gitignore';
const ciFile=file=>/^(?:\.github\/|(?:tools|tests)\/ci[-.])/.test(file);
const numbers=(ids,a,b)=>[...ids].some(q=>+q.slice(1)>=a&&+q.slice(1)<=b);
function selectQuest(ids,choose,unit){
  choose('quest-party-playtest');
  unit(/^(?:quests|quest-structures|scenario-editions|quest-order|quest-route-summary)$/);
  if(numbers(ids,1,4)) choose('event-controls');
  if(numbers(ids,31,50)||numbers(ids,61,90)||numbers(ids,131,150)||numbers(ids,161,190)||numbers(ids,201,210)) choose('cast-presentation');
  if(numbers(ids,41,50)||numbers(ids,141,150)){choose('salome-quests');unit(/salome|library|observatory/);}
  if(numbers(ids,171,180)){choose('machine-quests');unit(/machine|machinery/);}
  if(numbers(ids,181,190)){choose('oddland-quests');unit(/oddland/);}
  if(numbers(ids,52,60))choose('market-world-routes');
  if(numbers(ids,96,100))choose('deep-abyss-world-routes');
  if(numbers(ids,101,110))choose('canal-world-routes');
  if(numbers(ids,115,130)||numbers(ids,151,160)||numbers(ids,191,200))choose('remaining-field-routes');
  for(const [key,spec] of groups) {
    if([...ids].some(id=>key.startsWith(id+'-')||spec.paths.some(p=>p.includes(id))))choose(key);
  }
}
export function select({files,tests=new Map(),event='pull_request',force=false}){
 const liveAllowed=event==='schedule'||event==='push'||event==='workflow_dispatch';
 const targets=Object.fromEntries(groups.filter(([,v])=>v.matrix).map(([k,v])=>[k,v.matrix]));
 const full=reason=>({mode:'full',reason,checks,targets,tests:[],
   suites:groups.filter(([k])=>liveAllowed||k!=='market-published-trial').map(([k])=>k),
   live:liveAllowed?groups.filter(([,v])=>v.published).map(([k])=>k):[]});
 if(!['pull_request','push'].includes(event)||force)return full(force?'explicit full-ci':event);
 if(!files?.length)return full('no reliable diff');
 const changed=[...new Set(files)];
 const direct=changed.filter(f=>!documentationOnly(f)&&!generated.test(f));
 const ids=idsOf(direct.join('\n'));
 if(direct.length>=30||ids.size>=5)return full('large change');
 if(direct.some(f=>common.test(f)||globalStyle.test(f)||f==='src/core/systems/common.js'))return full('shared engine or layout');
 const work=new Set(),live=new Set(),validation=new Set(),selected=new Set();
 const unit=pattern=>{for(const file of tests.keys())if(pattern.test(slug(file)))selected.add(file);};
 const choose=key=>{
   if(!suites[key])throw Error('Unknown suite: '+key);
   if(key==='market-published-trial'&&!liveAllowed)return;
   work.add(key);
 };
 for(const file of changed){
   if(documentationOnly(file)){validation.add('docs');continue;}
   if(file==='runtime.json'){
     validation.add('runtime');
     if(!direct.length){choose('runtime-update');unit(/runtime-release/);}
     continue;
   }
   if(/^doc\/battle\/catalog\//.test(file)){validation.add('runtime');unit(/ruleset|guide/);continue;}
   if(file==='data/scenario-editions.json'){
     validation.add('editions');unit(/scenario-edition/);
     if(!direct.length)choose('runtime-update');
     continue;
   }
   if(ciFile(file)){
     unit(/^ci-/);
     const id=file.match(/^\.github\/workflows\/(.+)\.yml$/)?.[1];
     if(id&&suites[id])choose(id);
     continue;
   }
   if(/^doc\//.test(file))validation.add('docs');
   if(/^(src|data|assets)\/|^index\.html$/.test(file))validation.add('runtime');
   if(/^(src|assets)\/|\.html$/.test(file))validation.add('static');
   if(/^(data|assets|config|authoring)\//.test(file))validation.add('data');
   if(/^(authoring|data\/(scenario-editions|quests))\//.test(file))validation.add('editions');
   if(/config|editor/.test(file))validation.add('config');
   let related=false;
   for(const [key,spec] of groups){
     if(matches(file,spec.paths)){choose(key);related=true;}
     if(spec.published&&matches(file,spec.published)){
       if(liveAllowed){choose(key);live.add(key);}
       related=true;
     }
   }
   // A changed test and any tests that explicitly name its source/fixture.
   for(const [name,source] of tests)if(name===file||(!ciFile(name)&&source.includes(file))){
     selected.add(name);related=true;
   }
   if(questIds(file).length)continue;
   if(/^tools\/browser-[^/]+\.mjs$/.test(file)&&related)continue;
   if(testName.test(file)&&tests.has(file))continue;
   if(/^assets\//.test(file)){
     unit(/runtime-release|presentation/);
     if(/\.(?:ogg|wav|mp3)$/i.test(file)){choose('battle-feedback');unit(/audio|sounds|music/);}
     else {choose('runtime-update');if(/character|actors|portrait|cast/.test(file))choose('cast-presentation');}
     continue;
   }
   for(const [fileRule,testRule,ui] of domains){
     if(!fileRule.test(file))continue;
     unit(testRule);
     for(const name of ui.split(' '))choose(name);
     related=true;
     // A guide renderer in src/view must not select game controls as well.
     if(/guide|labyrinth-catalog|catalog-emblems|monster-catalog|ruleset-|battle-rulesets/.test(file))break;
   }
   if(!related)return full('unclassified input: '+file);
 }
 if(ids.size){
   selectQuest(ids,choose,unit);
   for(const [name,source] of tests)if(!ciFile(name)&&[...ids].some(id=>name.includes(id)||source.includes(id)))selected.add(name);
 }
 // Restrict quest matrices only for a pure quest diff. A shared change must
 // still exercise every case in its affected groups.
 if(ids.size&&direct.every(f=>questIds(f).length))for(const [key,values] of Object.entries(targets)){
   const rows=values.filter(value=>value.split(',').some(q=>ids.has(q)));
   if(rows.length)targets[key]=rows;
 }
 for(const key of work){
   const spec=suites[key];
   if(liveAllowed&&spec.published)live.add(key);
   const patterns=spec.paths.filter(p=>p.startsWith('tests/')&&p.endsWith('.mjs'));
   for(const name of tests.keys())if(matches(name,patterns))selected.add(name);
 }
 if(!direct.length&&changed.every(documentationOnly))return {mode:'docs',reason:'documentation',checks:['docs'],suites:[],live:[],targets,tests:[]};
 if(work.size>=35)return full('cross-cutting change');
 if(!selected.size)unit(/^ci-/);
 if(!selected.size)return full('no applicable Node tests');
 return {mode:'diff',reason:changed.length+' changed paths',checks:keys(validation),suites:keys(work),live:keys(live),targets,tests:keys(selected)};
}

const git=(cwd,...args)=>execFileSync('git',args,{cwd,encoding:'utf8',maxBuffer:16*1024*1024,stdio:['ignore','pipe','pipe']});
export function changedFiles(cwd,event,payload){
 // On pull_request, checkout resolves to GitHub's trial merge. Its first
 // parent is the base, so a two-commit-depth checkout suffices even on forks.
 const before=event==='pull_request'?payload.pull_request?.base?.sha:payload.before;
 if(!['pull_request','push'].includes(event)||!/^[a-f0-9]{40}$/.test(before??'')||/^0+$/.test(before))return null;
 try {
   if(event==='pull_request'&&git(cwd,'rev-parse','HEAD^1').trim()!==before)return null;
   return git(cwd,'diff','--name-only','--no-renames','-z',before,'HEAD','--').split('\0').filter(Boolean);
 } catch{return null;}
}
function plan(){
 const event=process.env.GITHUB_EVENT_NAME;
 const payload=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
 const force=/\[full-ci\]/i.test(payload.pull_request?.title??payload.head_commit?.message??'');
 const files=changedFiles(process.cwd(),event,payload);
 const tests=new Map(fs.readdirSync('tests').filter(n=>n.endsWith('.test.mjs')).map(name=>{
   const file='tests/'+name;
   return [file,fs.readFileSync(file,'utf8')];
 }));
 const result=select({files,tests,event,force});
 const summary=[result.mode,result.reason.replace(/unclassified input:.*/, 'unclassified input'),
   (result.mode==='full'?tests.size:result.tests.length)+' Node test files',
   result.suites.length+' browser suites',result.suites.join(', ')].join(' · ');
 console.log(summary);
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary+'\n');
 for(const field of ['mode','checks','suites','tests','targets','live']){
   const value=result[field];
   fs.appendFileSync(process.env.GITHUB_OUTPUT,field+'='+(typeof value==='string'?value:JSON.stringify(value))+'\n');
 }
}
function run(){
 const files=JSON.parse(process.env.CI_TEST_FILES);
 if(!Array.isArray(files)||!files.length||!files.every(f=>typeof f==='string'&&testName.test(f)&&fs.existsSync(f)))throw Error('Invalid or empty test plan');
 console.log('Selected:',files.join(' '));
 const child=spawnSync(process.execPath,['--test',...files],{stdio:'inherit'});
 if(child.error)throw child.error;
 process.exitCode=child.status??1;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv[2]==='plan')plan();
 else if(process.argv[2]==='test')run();
 else throw Error('Use plan or test');
}
