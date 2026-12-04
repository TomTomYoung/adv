import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {loadContent} from '../src/core/loader.js';
import {battleRuleEntries} from '../src/application/battle-rulesets.js';
import {battleGuideCatalog} from '../src/battle-guide-catalog.js';

const root=new URL('../',import.meta.url);
const read=async url=>JSON.parse(await fs.readFile(new URL(url,root),'utf8'));

test('each edition and category reproduces the full game catalog, including portraits and repeated effects',async t=>{
  t.mock.method(globalThis,'fetch',async url=>Response.json(await read(url)));
  const category=battleGuideCatalog('compare');
  for(const edition of ['e1','e2']){
    const game=await loadContent(read,{edition});
    const expected=Map.groupBy(battleRuleEntries(game),entry=>entry.category);
    for(const [kind,entries] of expected){
      const actual=await category(edition,kind);
      // JSON omits the group builder methods that the UI never calls.
      assert.deepEqual(actual.map(({search,...entry})=>entry),JSON.parse(JSON.stringify(entries)),edition+' '+kind);
    }
  }
});

test('a skill deep link only fetches the index and skills, retries a failed fetch and reuses the loaded category',async t=>{
  const paths=[];
  let fail=true;
  t.mock.method(globalThis,'fetch',async url=>{
    paths.push(url.pathname.split('/').at(-1));
    if(fail&&paths.at(-1)==='skill.json'){fail=false;return new Response(null,{status:503});}
    return Response.json(await read(url));
  });
  const category=battleGuideCatalog('classic');
  await assert.rejects(category('e2','magic','venom'),/503/);
  const skills=await category('e2','magic','venom');
  assert.ok(skills.find(entry=>entry.id==='venom').search.includes('80%'));
  assert.equal(await category('e2','skill'),skills);
  assert.deepEqual(paths,['index.json','skill.json','skill.json']);
});

test('all abilities exposes overlapping character and class grants and keeps purchase and equipment requirements distinct',async t=>{
  const files=[];
  t.mock.method(globalThis,'fetch',async url=>{
    files.push(url.pathname.split('/').at(-1));
    return Response.json(await read(url));
  });
  const category=battleGuideCatalog('frontline'),all=await category('e2','abilities');
  const skill=id=>all.find(entry=>entry.id===id);
  assert.ok(skill('trip').skillSources.personal.nio);
  assert.ok(Object.keys(skill('trip').skillSources.class).length);
  assert.ok(skill('ambush').skillSources.personal.nio);
  assert.equal(skill('ambush').category,'field-skill');
  assert.ok(skill('venom').skillSources.class.rogue);
  assert.equal(skill('venom').skillSources.personal,undefined);
  assert.ok(skill('water_edge').skillSources.personal.ada);
  assert.ok(skill('guard').skillSources.common);
  assert.ok(all.some(entry=>entry.skillSources?.weapon?.medicine_kit));
  assert.ok(all.some(entry=>entry.skillSources?.training&&!entry.skillSources.class));
  const subset=await category('e2','skill');
  assert.equal(subset.find(entry=>entry.id==='trip'),skill('trip'));
  assert.deepEqual(files.sort(),['field-magic.json','field-skill.json','index.json','magic.json','skill.json']);
});

test('typed links prefer the requested category when an item or encounter shares an ID',async t=>{
  t.mock.method(globalThis,'fetch',async url=>Response.json(await read(url)));
  const readCategory=battleGuideCatalog('compare');
  for(const [kind,id] of [['item','potion'],['skill','potion'],['encounter','guard_1'],['enemy','guard_1']]){
    const entries=await readCategory('e2',kind,id);
    assert.equal(entries.find(e=>e.id===id)?.category,kind);
  }
});

test('mechanic tables preserve skill-specific rolls, status levels, mode differences and habit owners',async t=>{
  t.mock.method(globalThis,'fetch',async url=>Response.json(await read(url)));
  const catalog=battleGuideCatalog('frontline');
  const field=(entry,label)=>entry.groups.flatMap(group=>group.rows).find(row=>row.label===label);
  for(const edition of ['e1','e2']){
    const [effects,statuses,habits]=await Promise.all(['effect','status','habit'].map(kind=>catalog(edition,kind)));
    const poison=statuses.find(row=>row.id==='poison');
    assert.match(poison.skillRefs.find(ref=>ref.id==='venom').note,/命中後 80%/);
    assert.match(field(poison,'Lv1').classic,/HP−3/);
    assert.match(field(poison,'Lv3').frontline,/HP−300/);
    assert.match(poison.search,/毒の刃/);
    const roots=field(effects.find(row=>row.id==='buff/exp_rooted'),'作用');
    assert.match(roots.classic,/10ポイント/);
    assert.match(roots.frontline,/隊列移動 禁止/);
    const smoke=habits.find(row=>row.id==='soot_smoke');
    assert.deepEqual(Object.values(smoke.monsters),['煤ネズミ']);
    assert.equal(field(smoke,'有効になる魔物Lv').classic,'Lv5以上');
    assert.match(field(smoke,'条件成立時の抽選').frontline,/25%.*必ず/);
    for(const entry of effects.concat(statuses)){
      for(const ref of entry.skillRefs){
        const skills=await catalog(edition,ref.kind);
        assert.equal(skills.find(s=>s.id===ref.id)?.name,ref.name);
      }
    }
    assert.ok(habits.every(row=>Object.keys(row.monsters).length));
  }
});
