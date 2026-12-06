import {abilityCategory} from '../src/core/ability-category.js';

// These defaults only migrate legacy authoring. Explicit components and
// powerType remain authoritative, including when a content build is repeated.
const weaponHybrids=new Set(['flameblade','water_edge','water_bash','class_magic_paladin_daybreak']);
const additionalSpells=new Set(['slime_relicspell']);

// Element specialists and a mostly arcane spell demonstrate that the default
// 40:60 split is an authoring choice, rather than a runtime rule for all spells.
export const magicShareOverrides=Object.freeze({
  firestorm:.2,
  class_magic_pyromancer_crown:.2,
  class_magic_cryomancer_winter:.2,
  class_magic_scholar_thesis:.8
});

function expressionRefs(value,refs=new Set()){
  if(!value||typeof value!=='object')return refs;
  if(typeof value.ref==='string')refs.add(value.ref);
  for(const child of Object.values(value))expressionRefs(child,refs);
  return refs;
}

function formulaRefs(effect,formulas){
  const formula=typeof effect.formula==='string'?formulas[effect.formula]:effect.formula;
  return expressionRefs(formula);
}

function defaultComponents(id,effect,refs){
  const element=effect.element??'physical';
  if(element==='physical'||element==='magic')return [{element,weight:1}];
  if(weaponHybrids.has(id)||id.startsWith('class_magic_spellblade_')||refs.has('source.stats.str')){
    return [{element:'physical',weight:.6},{element,weight:.4}];
  }
  if(abilityCategory(id)==='magic'||additionalSpells.has(id)){
    const magic=magicShareOverrides[id]??.4;
    // Use decimal rounding so explicit authoring contains 0.2, not the floating
    // point representation of 1 - 0.8. The component total stays exactly 1.
    return [{element:'magic',weight:magic},{element,weight:Number((1-magic).toFixed(6))}];
  }
  return [{element,weight:1}];
}

function defaultPowerType(effect,refs){
  // Mixed STR/INT weapon formulas keep the existing magicPower benefit of the
  // spellblade profession. Damage attributes do not select this modifier.
  if(refs.has('source.stats.int'))return 'magic';
  if(refs.has('source.stats.str')||refs.has('source.stats.agi'))return 'physical';
  if(effect.element)return effect.element==='physical'?'physical':'magic';
  return effect.components?.some(component=>component.element==='physical')?'physical':'magic';
}

/** Add explicit independent damage attributes to every effect, including levels. */
export function migrateDamageComponents(skills,formulas={}){
  for(const [id,skill] of Object.entries(skills)){
    const visit=value=>{
      if(!value||typeof value!=='object')return;
      if(value.type==='damage'){
        const refs=formulaRefs(value,formulas);
        if(!Object.hasOwn(value,'components'))value.components=defaultComponents(id,value,refs);
        if(!Object.hasOwn(value,'powerType'))value.powerType=defaultPowerType(value,refs);
      }
      for(const child of Object.values(value))visit(child);
    };
    visit(skill);
  }
  return skills;
}
