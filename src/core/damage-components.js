// Elements determine resistance. powerType independently selects the attacker's
// physical/magic power bonuses; STR/INT scaling remains in the damage formula.
export const DAMAGE_ELEMENTS=Object.freeze(['physical','magic','fire','ice','lightning','water','light','earth','wind','dark']);

export function damageComponents(effect){
  if(!effect || effect.type && effect.type!=='damage')return [];
  const entries=Object.hasOwn(effect,'components')?(Array.isArray(effect.components)?effect.components:[]):
    [{element:effect.element??'magic',weight:1}];
  const totals=new Map();
  for(const part of entries){
    if(!part || !DAMAGE_ELEMENTS.includes(part.element) || !Number.isFinite(part.weight) || part.weight<=0)continue;
    totals.set(part.element,(totals.get(part.element)??0)+part.weight);
  }
  const total=[...totals.values()].reduce((sum,value)=>sum+value,0);
  if(!Number.isFinite(total) || total<=0)return [];
  // Canonical order makes elemental reactions independent of definition order.
  return DAMAGE_ELEMENTS.filter(element=>totals.has(element)).map(element=>({element,weight:totals.get(element)/total}));
}

export function damagePowerType(effect){
  if(['physical','magic'].includes(effect?.powerType))return effect.powerType;
  // Legacy definitions classified their attack-side modifier by element.
  return damageComponents(effect).some(part=>part.element==='physical')?'physical':'magic';
}

export const effectHasElement=(effect,element)=>damageComponents(effect).some(part=>part.element===element);

export function damageFormulaContext(context,element){
  if(element==='physical')return context;
  return {...context,target:{...context.target,stats:{...context.target?.stats,vit:0}}};
}

// evaluateFormula receives (formulaId, context). amountFactor is only for flat
// amounts; callers scale STR/INT in context for a power-based damage series.
export function damageRawComponents(effect,context,evaluateFormula,amountFactor=1){
  return damageComponents(effect).map(part=>{
    const value=effect.formula?evaluateFormula(effect.formula,damageFormulaContext(context,part.element)):(effect.amount??0)*amountFactor;
    return {...part,raw:(Number.isFinite(value)?Math.max(0,value):0)*part.weight};
  });
}

// An infusion converts only the physical share, preserving the total budget.
export function infuseDamageEffect(effect,element,fraction=.4){
  const parts=damageComponents(effect),physical=parts.find(part=>part.element==='physical');
  if(!physical || !DAMAGE_ELEMENTS.includes(element) || element==='physical')return effect;
  const converted=physical.weight*Math.max(0,Math.min(1,fraction));
  return {...effect,components:damageComponents({type:'damage',components:[
    ...parts.map(part=>part.element==='physical'?{...part,weight:part.weight-converted}:part),
    {element,weight:converted}
  ]})};
}

export const roundDamage=value=>value>0?Math.max(1,Math.floor(value)):0;

// Hit hooks accept one packet, with only components that passed all defenses.
// Strings remain supported for direct legacy callers of individual hooks.
export function hitHasElement(hit,element){
  if(typeof hit==='string')return hit===element;
  if(Array.isArray(hit))return hit.includes(element);
  if(hit?.elements)return hit.elements.includes(element);
  return hit?.element===element;
}

export function damageHitPacket(parts,loss,extra={}){
  const damageByElement={};
  for(const part of parts)if(part.damage>0)damageByElement[part.element]=(damageByElement[part.element]??0)+part.damage;
  const total=Object.values(damageByElement).reduce((sum,value)=>sum+value,0);
  const elements=DAMAGE_ELEMENTS.filter(element=>damageByElement[element]>0);
  return {...extra,elements,element:elements.length===1?elements[0]:undefined,loss,damageByElement,
    lossByElement:Object.fromEntries(elements.map(element=>[element,total>0?loss*damageByElement[element]/total:0]))};
}
