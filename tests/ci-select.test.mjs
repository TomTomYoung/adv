import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {changedFiles,select,suites} from '../tools/ci-select.mjs';

const cases=['guide-catalog','labyrinth-guide','monster-catalog','class-skill-expansion','battle-rulesets','jobs','skill-learning','expedition-workshop','shop-facilities','equipment','quests','q027-world-route','q024-world-route','q106-world-route','q110-world-route','ci-scope','ci-select','natural-braziers','audio','scene-view'];
const tests=new Map(cases.map(n=>['tests/'+n+'.test.mjs','']));
const plan=(files,opts={})=>select({files,tests,...opts});
const registry=path.resolve(import.meta.dirname,'../.github/workflows');
const read=name=>fs.readFileSync(path.join(registry,name+'.yml'),'utf8');

test('Guide rendering never dispatches every quest. Reproduce the input set of #516.',()=>{
 const r=plan(['README.md','labyrinth-guide.html','runtime.json','src/application/guide-catalog.js',
   'src/application/labyrinth-guide.js','src/application/ruleset-skills.js','src/labyrinth-catalog.js',
   'src/labyrinth-guide.js','src/view/catalog-emblems.js','src/view/labyrinth-guide.css','tests/guide-catalog.test.mjs']);
 assert.equal(r.mode,'diff');
 assert.ok(r.tests.includes('tests/guide-catalog.test.mjs'));
 assert.ok(r.tests.includes('tests/labyrinth-guide.test.mjs'));
 assert.ok(r.suites.includes('runtime-update'));
 assert.ok(!r.suites.some(k=>/^q\d/.test(k)));
 assert.ok(!r.tests.some(k=>/\/q\d/.test(k)));
 assert.deepEqual(plan(['src/view/labyrinth-guide.css','runtime.json']).suites,['runtime-update']);
});

test('A quest selects its own checks, shared stories, and only affected matrix rows',()=>{
 const r=plan(['data/scenario-editions/e2/q027.json','data/scenario-editions.json','runtime.json']);
 assert.equal(r.mode,'diff');
 assert.ok(r.suites.includes('q027-world-route'));
 assert.ok(!r.suites.includes('q024-world-route'));
 assert.ok(!r.suites.includes('q028-world-route'));
 assert.ok(plan(['authoring/editions/e2/story-q024.mjs']).suites.includes('q027-world-route'));
 const path='data/scenario-editions/e2/q106.json';
 const canal=plan([path]);
 assert.deepEqual(canal.targets['canal-world-routes'],['q106']);
 assert.deepEqual(canal.live,[]);
 assert.ok(plan([path],{event:'push'}).live.includes('canal-world-routes'));
 assert.equal(plan([path,'tools/measure-world-routes.mjs']).targets['canal-world-routes'].length,10);
 assert.deepEqual(plan(['data/scenario-editions/e2/q121.json']).targets['remaining-field-routes'],['q121,q122,q123,q124,q125']);
});

test('Equipment, learning, site bonuses and documentation choose different scopes',()=>{
 const items=plan(['data/items.json']);
 assert.ok(items.tests.includes('tests/expedition-workshop.test.mjs'));
 assert.ok(items.suites.includes('profile-shops'));
 const skill=plan(['src/core/skill-learning.js']);
 assert.ok(skill.tests.includes('tests/skill-learning.test.mjs'));
 assert.ok(skill.suites.includes('event-controls'));
 const fire=plan(['src/core/flame.js']);
 assert.ok(fire.tests.includes('tests/natural-braziers.test.mjs'));
 assert.ok(fire.tests.includes('tests/labyrinth-guide.test.mjs'));
 const docs=plan(['README.md','doc/development/CI.md']);
 assert.deepEqual([docs.mode,docs.checks,docs.suites],['docs',['docs'],[]]);
 assert.notEqual(plan(['doc/dungeons/REGIONAL_RELOCATION_CHECK.md']).mode,'docs');
});

test('Large, cross-cutting, unknown, manual and scheduled changes fail over to the complete suite',()=>{
 const full=plan(null,{event:'schedule'});
 assert.equal(full.mode,'full');
 assert.deepEqual(full.suites.sort(),Object.keys(suites).sort());
 assert.deepEqual(full.live.sort(),Object.keys(suites).filter(k=>suites[k].published).sort());
 assert.equal(plan(['README.md'],{event:'workflow_dispatch'}).mode,'full');
 for(const files of [null,[],['src/core/save.js'],['src/core/engine.js'],['mystery.txt'],
  Array.from({length:30},(_,i)=>'assets/'+i+'.png'),[5,6,7,8,9].map(i=>'data/quests/q00'+i+'.json')]){
   const r=plan(files);
   assert.equal(r.mode,'full');
   assert.deepEqual(r.live,[]);
   assert.ok(!r.suites.includes('market-published-trial'));
 }
 assert.equal(plan(['README.md'],{force:true}).mode,'full');
 assert.equal(plan(Array.from({length:29},(_,i)=>'assets/'+i+'.png')).mode,'diff');
});

test('Two entry points cover every browser workflow once and schedule the same daily window',()=>{
 const referred=[];
 for(const root of ['ci','ci-quests']){
  const source=read(root);
  assert.equal(source.match(/cron: '17 18 \* \* \*'/g)?.length,1);
  const names=[...source.matchAll(/uses: \.\/.github\/workflows\/([\w-]+)\.yml/g)].map(m=>m[1]);
  assert.ok(names.length<=50);
  assert.equal(names.filter(s=>s==='ci-plan').length,1);
  for(const name of names.filter(n=>n!=='ci-plan')){
   const body=read(name);
   assert.match(body,/^  workflow_call:/m);
   assert.doesNotMatch(body,/^  (?:pull_request|push|schedule):/m);
   assert.ok(source.includes("contains(fromJSON(needs.plan.outputs.suites), '"+name+"')"));
   referred.push(name);
  }
 }
 assert.deepEqual(referred.sort(),Object.keys(suites).sort());
 assert.deepEqual(fs.readdirSync(registry).filter(n=>/\.ya?ml$/.test(n)).sort(),
  ['ci','ci-quests','ci-plan',...referred].map(s=>s+'.yml').sort());
});

test('Trial merge diff includes both sides of a rename and falls back if Git history is unavailable',t=>{
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'adv-plan-'));
 t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}));
 const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim();
 git('init','-q','-b','master');git('config','user.name','CI');git('config','user.email','ci@example.invalid');
 fs.writeFileSync(path.join(cwd,'a.js'),'export {}');
 git('add','.');git('commit','-qm','base');
 const base=git('rev-parse','HEAD');
 git('checkout','-qb','change');git('mv','a.js','README.md');git('commit','-qm','move');
 git('checkout','-q','master');git('merge','--no-ff','-qm','trial','change');
 const expected=['README.md','a.js'];
 assert.deepEqual(changedFiles(cwd,'pull_request',{pull_request:{base:{sha:base}}}).sort(),expected);
 assert.deepEqual(changedFiles(cwd,'push',{before:base}).sort(),expected);
 for(const before of ['0'.repeat(40),'f'.repeat(40),'HEAD'])assert.equal(changedFiles(cwd,'push',{before}),null);
 assert.equal(changedFiles(cwd,'pull_request',{pull_request:{base:{sha:git('rev-parse','HEAD')}}}),null);
});
