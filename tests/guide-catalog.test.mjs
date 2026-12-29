import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {guideCatalog, matchesText} from '../src/application/guide-catalog.js';
import {loadGuide, guideActor, gearStages} from '../src/application/labyrinth-guide.js';
import {classBattleThresholds} from '../src/core/skill-progression.js';
import {lessonPrice} from '../src/core/expedition.js';

const data=await loadGuide(path=>readFile(new URL('../'+path,import.meta.url),'utf8').then(JSON.parse));
const {weapons,skills}=guideCatalog(data);
const byId=rows=>Object.fromEntries(rows.map(r=>[r.id,r]));
const arms=byId(weapons), arts=byId(skills);
const entries={allies:data.actors,classes:data.jobs,monsters:data.enemies,skills:arts,weapons:arms};

test('Both indexes cover their game databases, with real sources and valid destinations',()=>{
  const ids=Object.keys(data.items).filter(id=>data.items[id].slot==='weapon');
  assert.deepEqual(weapons.map(w=>w.id).sort(),ids.sort());
  assert.deepEqual(skills.map(s=>s.id).sort(),[...Object.keys(data.skills),...Object.keys(data.fieldAbilities)].sort());
  for (const r of [...weapons,...skills]) {
    assert.ok(r.paths.length,r.id);
    assert.doesNotMatch([r.search,r.target,r.advancement,r.costs].join(' '),/undefined|NaN|\[object Object\]/,r.id);
    for (const p of r.paths) {
      assert.ok(p.label,r.id);
      for (const link of p.links) assert.ok(entries[link.section][link.id],r.id+' → '+link.id);
    }
  }
  for (const s of skills) {
    assert.ok(s.target && s.effect,s.id);
    if (s.paths[0].kind==='enemy') assert.ok(s.monsters.length||s.paths[0].links.length,s.id);
    for (const w of s.gear) if (s.paths[0].kind!=='enemy') assert.ok(w.skills.includes(s),s.id);
  }
});

test('Weapon sources include starters, shop gates, repeatable recipes and chest rates',()=>{
  for (const w of weapons) {
    const sale=data.shops.goods.find(o=>o.item===w.id);
    assert.equal(w.price,sale.price);
    assert.ok(w.jobs.length);
    if (w.recipe) {
      const recipe=w.paths.find(p=>p.kind==='craft');
      assert.ok(recipe.label.includes(w.recipe.price+'G'));
      for (const [id,n] of Object.entries(w.recipe.materials))
        assert.ok(recipe.steps.some(t=>t.includes(data.items[id].name+' × '+n)));
    }
  }
  assert.ok(arms.iron_sword.initial.length);
  assert.ok(arms.iron_sword.paths.find(p=>p.kind==='drop').links.some(l=>l.id==='vault_mouse'&&l.name.includes('%')));
  assert.ok(matchesText(arms.exp_t1_sword,'交差路 ロープ'));
  assert.ok(matchesText(arms.exp_t2_sword,'水切り剣 10Ｆ'));
});

test('Class and personal grants stay separate, including class battle counts',()=>{
  for (const [job,def] of Object.entries(data.jobs)) for (const g of def.grants) {
    const p=arts[g.skill].paths.find(p=>p.kind==='job' && p.links[0].id===job);
    assert.ok(p?.label.includes('クラスLv'+g.classLevel),g.skill);
    if (g.classLevel>1) assert.ok(p.steps[0].includes(classBattleThresholds(data)[g.classLevel-1]+'戦'));
  }
  assert.ok(matchesText(arts.trip,'にお 人物Ｌｖ３ 斥候 52戦'));
  assert.match(arts.trip.advancement[1],/人物Lv10.*15回/);
});

test('Guaranteed practice and chance-only sparks show the relevant gear and actions',()=>{
  const water=arts.watergate_spellblade, flash=arts.spark_sword_flash;
  assert.deepEqual(water.gear.map(w=>w.id),['exp_t2_sword']);
  assert.ok(matchesText(water,'魔法剣士 水切り剣 20回'));
  assert.equal(arts.weapon_sword_cut.gear.length,3);
  assert.ok(matchesText(flash,'剣 15回 4% 強打 払い斬り'));
  assert.match(flash.target,/最大2体/);
  assert.equal(flash.paths[0].kind,'spark');
});

test('Skill shop stages retain class restrictions, facilities, costs and equipment',()=>{
  for (const [id,product] of Object.entries(data.expedition.products)) {
    const row=arts[id], p=row.paths.find(p=>p.kind==='shop');
    assert.deepEqual(p.links.map(l=>l.id),product.jobs);
    if (product.requiresCamp) assert.ok(p.steps[0].includes(data.expedition.camps.find(c=>c.id===product.requiresCamp).name));
    for (const n of [1,2,3]) if (n===1||row.spec.levels?.[n])
      assert.ok(p.steps.at(-1).includes('Lv'+n+'　'+lessonPrice(product,n)+'個'));
  }
  assert.ok(matchesText(arts.exp_row_sweep,'4F 剣 斧 480個'));
});

test('Loans, item effects and scripted monster actions do not count as party lessons',()=>{
  assert.deepEqual(arts.read_path.paths.map(p=>p.kind),['book','book']);
  assert.ok(matchesText(arts.read_path,'灰時計 返却'));
  assert.equal(arts.potion.paths[0].kind,'item');
  assert.equal(arts.forge_crush.paths[0].links[0].id,'orc_10_smith');
  assert.ok(arts.slime_press.monsters.some(l=>l.id==='slime_25_abyss'));
});

test('Every exchange choice matches a ticket weapon and lists all four first victories',async()=>{
  const script=async name=>JSON.parse(await readFile(new URL('../data/scripts/'+name+'.json',import.meta.url),'utf8')).scripts;
  const k=await script('kagaribi'), d=await script('dungeon-systems');
  const choices=k['kagaribi.weapon_exchange'].commands.find(c=>c.op==='choice').options;
  const granted=choices.flatMap(c=>c.commands??[]).filter(c=>c.op==='item.give').map(c=>c.item);
  const eligible=weapons.filter(w=>w.paths.some(p=>p.kind==='ticket'));
  assert.deepEqual(eligible.map(w=>w.id).sort(),granted.sort());
  const grantsTicket=v=>v&&typeof v==='object'&&((v.op==='item.give'&&v.item==='exp_t2_ticket')||Object.values(v).some(grantsTicket));
  const bosses=Object.values({...k,...d}).filter(grantsTicket);
  assert.equal(bosses.length,4);
  for (const w of eligible) assert.equal(w.paths.find(p=>p.kind==='ticket').links.length,bosses.length);
  assert.ok(matchesText(arms.exp_t2_sword,'引換券 水門獣 大剪定虫'));
});

test('All actor cards and equipment presets can be opened from the guide outside a dungeon',()=>{
  for (const mode of Object.keys(gearStages)) for (const [id,actor] of Object.entries(data.actors)) {
    const preview=guideActor(data,id,actor.initialJob,1,mode,1);
    assert.ok(Number.isFinite(preview.stats.str),id+' '+mode);
  }
});
