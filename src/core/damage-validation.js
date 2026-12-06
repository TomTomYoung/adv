import {DAMAGE_ELEMENTS} from './damage-components.js';

const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);

export function damageDefinitionErrors(effect){
  const errors=[];
  if(!record(effect))return errors;
  if(effect.type!=='damage'){
    if(effect.components!==undefined||effect.powerType!==undefined)errors.push('属性成分・威力区分はダメージ効果だけに指定できます');
    return errors;
  }
  if(effect.element!==undefined&&!DAMAGE_ELEMENTS.includes(effect.element))errors.push('ダメージ属性が不正です');
  if(effect.powerType!==undefined&&!['physical','magic'].includes(effect.powerType))errors.push('威力区分はphysicalかmagicです');
  if(effect.components===undefined)return errors;
  if(!Array.isArray(effect.components)||!effect.components.length||effect.components.length>DAMAGE_ELEMENTS.length){
    errors.push('属性成分は1〜'+DAMAGE_ELEMENTS.length+'件の配列で指定してください');
    return errors;
  }
  if(effect.powerType===undefined)errors.push('属性成分を使うダメージ効果には威力区分が必要です');
  const seen=new Set();let total=0,validWeights=true;
  for(const component of effect.components){
    if(!record(component)){
      errors.push('属性成分は属性と配合比率の組で指定してください');
      validWeights=false;continue;
    }
    if(!DAMAGE_ELEMENTS.includes(component.element))errors.push('属性成分に未知の属性があります');
    if(seen.has(component.element))errors.push('属性成分の属性が重複しています');
    seen.add(component.element);
    if(!Number.isFinite(component.weight)||component.weight<=0||component.weight>1){
      errors.push('属性成分の配合比率は0より大きく1以下の有限数です');
      validWeights=false;
    }else total+=component.weight;
    if(Object.keys(component).some(key=>!['element','weight'].includes(key)))errors.push('属性成分に未知の項目があります');
  }
  if(validWeights&&Math.abs(total-1)>1e-9)errors.push('属性成分の配合比率の合計は1にしてください');
  return [...new Set(errors)];
}

export function resistanceDefinitionErrors(resist){
  if(resist===undefined)return [];
  if(!record(resist))return ['属性耐性は属性ごとの被ダメージ係数で指定してください'];
  return Object.entries(resist).some(([element,rate])=>!DAMAGE_ELEMENTS.includes(element)||!Number.isFinite(rate)||rate<0)
    ? ['属性耐性の属性または被ダメージ係数が不正です'] : [];
}
