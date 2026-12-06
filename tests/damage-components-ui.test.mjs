import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {data} from './helpers.mjs';
import {damageElementText,damageExampleAmount,monsterActionEffects} from '../src/application/skill-effects.js';
import {classSkillPreview} from '../src/application/class-skill-preview.js';
import {effectSection} from '../src/application/ruleset-effects.js';
import {battleRuleEntries} from '../src/application/battle-rulesets.js';
import {skillDefinitionErrors} from '../src/core/job-validation.js';
import {damageDefinitionErrors,resistanceDefinitionErrors} from '../src/core/damage-validation.js';
import {validateSchema} from '../config/shared/schema.js';
import {effectSchema} from '../config/shared/studio/supplemental.js';
import {createDefinitions,createValidator} from '../config/shared/validation.js';
import {checkWorkspace} from '../config/shared/studio/checks.js';
import {referenceData} from '../config/shared/reference-catalog.js';
import {editors} from '../config/shared/catalog.js';

const read=async path=>JSON.parse(await fs.readFile(new URL('../'+path,import.meta.url),'utf8'));
const mixture=(a='magic',b='fire')=>({type:'damage',formula:'component_preview',element:'physical',powerType:'magic',components:[{element:a,weight:.4},{element:b,weight:.6}]});
const formula={op:'sub',args:[{ref:'source.stats.str'},{ref:'target.stats.vit'}]};
const context={source:{stats:{str:20,int:20}},target:{stats:{vit:10}}};
const content={...data,formulas:{...data.formulas,component_preview:formula}};
const skill=effect=>({name:'配合検証',description:'独立した属性の攻撃です。',mp:0,target:'enemy',effects:[effect]});

test('mixed attributes use component weights in labels and damage examples without the legacy label',()=>{
  const effect=mixture();
  assert.equal(damageElementText(effect),'魔力40%＋炎60%');
  assert.equal(damageElementText({type:'damage',element:'fire'}),'炎');
  assert.equal(damageExampleAmount(content,effect,context),20);
  assert.equal(damageExampleAmount(content,effect,{...context,target:{stats:{vit:1000}}}),20);
  assert.equal(damageExampleAmount(content,mixture('physical'),context),16);
  const amount={...effect,formula:undefined,amount:3.9};
  assert.equal(damageExampleAmount(content,amount,context,{finalFactor:1.5}),5);
  assert.equal(damageExampleAmount(content,{...amount,amount:0},context),0);
  assert.equal(damageExampleAmount(content,{...amount,amount:.2},context),1);
  assert.deepEqual(context.target.stats,{vit:10});
});

test('class previews, monster actions and comparison formulas show the same composition',()=>{
  const effect=mixture(),value=skill(effect),game={...content,skills:{...content.skills,component_preview:value}};
  const preview=classSkillPreview(game,{skill:'component_preview',api:'battle.skill',maxTargets:1});
  assert.match(preview,/魔力40%＋炎60%・20ダメージ/);
  assert.match(monsterActionEffects(game,{stats:{str:20,int:20}},'component_preview').join(''),/魔力40%＋炎60%ダメージ（目安20）/);
  const group=effectSection(game,value,effect,'効果1',{damageSeries:{basis:'power',start:1.25}},'component_preview');
  const row=label=>group.rows.find(value=>value.label===label);
  assert.equal(row('属性配合').classic,'魔力40%＋炎60%');
  assert.equal(row('威力補正の区分').classic,'魔法威力');
  assert.doesNotMatch(row('基礎ダメージ式').classic,/対象の防御/);
  assert.match(row('基礎ダメージ式').frontline,/使用者の力 × 1.25/);
  assert.match(row('ダメージの端数処理').classic,/最後に1回/);
  assert.equal(row('物理ダメージの追加判定'),undefined);
});

test('resistance tables include the independent magic attribute with a default multiplier of one',()=>{
  const entries=battleRuleEntries(data),enemy=entries.find(e=>e.category==='enemy');
  const row=enemy.groups.flatMap(g=>g.rows).find(r=>r.label==='魔力属性の被ダメージ係数');
  assert.equal(row.classic,(data.enemies[enemy.id].resist?.magic??1)+'倍');
});

test('current damage definitions and legacy single-attribute definitions validate',()=>{
  assert.deepEqual(skillDefinitionErrors(content,skill(mixture())),[]);
  assert.deepEqual(skillDefinitionErrors(content,skill({type:'damage',amount:12,element:'fire'})),[]);
  for(const [id,definition] of Object.entries(data.skills)){
    for(const level of [definition,...Object.values(definition.levels??{})])for(const effect of [...level.effects??[],...level.selfEffects??[]]){
      if(effect.type!=='damage')continue;
      assert.ok(Array.isArray(effect.components),id);
      assert.ok(['physical','magic'].includes(effect.powerType),id);
      assert.deepEqual(damageDefinitionErrors(effect),[],id);
    }
  }
});

test('invalid component structures and weights cannot pass core or schema validation',()=>{
  for(const change of [
    e=>e.components=[],e=>e.components=null,e=>e.components[0]=null,
    e=>e.components[0].element='unknown',e=>e.components[1].element='magic',
    e=>e.components[0].weight=.3,e=>e.components[0].weight=-1,
    e=>e.components[0].weight=0,e=>e.components[0].weight=NaN,
    e=>e.components[0].weight=Infinity,e=>delete e.components[0].weight,
    e=>e.components[0].future=true,e=>e.powerType='fire',e=>delete e.powerType,
  ]){
    const effect=mixture();change(effect);
    assert.ok(damageDefinitionErrors(effect).length,JSON.stringify(effect));
    assert.ok(skillDefinitionErrors(content,skill(effect)).length,JSON.stringify(effect));
  }
  assert.deepEqual(validateSchema(mixture(),effectSchema),[]);
  for(const change of [e=>e.components[0].weight=NaN,e=>e.components[0].weight=-1,e=>e.components[0].element='unknown',e=>delete e.powerType]){
    const effect=mixture();change(effect);assert.ok(validateSchema(effect,effectSchema).length);
  }
  assert.ok(damageDefinitionErrors({type:'heal',amount:5,powerType:'magic',components:mixture().components}).length);
});

test('attribute resistance validation accepts absent or independent values and rejects unknown or non-finite values',()=>{
  for(const value of [undefined,{}, {magic:.5,fire:2,physical:0}])assert.deepEqual(resistanceDefinitionErrors(value),[]);
  for(const value of [null,[],{unknown:1},{magic:-1},{magic:NaN},{magic:Infinity}])assert.ok(resistanceDefinitionErrors(value).length);
});

test('both configuration validation paths reject incorrect sums and duplicate components, including later skill levels',async()=>{
  const entry=editors.find(e=>e.file==='jobs.json'),original=await read('config/jobs.json');
  const validate=createValidator(read),schema=await createDefinitions(read)(entry);
  const document=structuredClone(original);
  document.formulas.component_preview=formula;
  document.skills.component_preview=skill(mixture());
  assert.deepEqual(await validate(entry,document),[]);
  const schemas=new Map([[entry.file,schema]]);
  assert.deepEqual(checkWorkspace(new Map([[entry.file,document]]),[entry.file],referenceData,schemas),[]);
  for(const invalid of [
    [{element:'magic',weight:.3},{element:'fire',weight:.6}],
    [{element:'magic',weight:.4},{element:'magic',weight:.6}],
  ]){
    const bad=structuredClone(document);
    bad.skills.component_preview.levels={2:{effects:[{...mixture(),components:invalid}]}};
    assert.ok((await validate(entry,bad)).some(e=>/合計|重複/.test(e)));
    assert.ok(checkWorkspace(new Map([[entry.file,bad]]),[entry.file],referenceData,schemas).some(e=>/合計|重複/.test(e.message)));
  }
});
