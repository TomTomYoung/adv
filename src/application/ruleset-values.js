// Display values are shared by the two mode columns until a combat rule supplies an override.
export function section(title){
  const rows=[];
  return {title,rows,add(label,classic,frontline=classic){
    rows.push({label,classic:String(classic),frontline:String(frontline)});
  }};
}
export function grantLevelText(grant) {
  if (!grant.classLevel) return '人物Lv' + grant.level;
  const classText = 'クラスLv' + grant.classLevel;
  return grant.level > 1 ? classText + '・人物Lv' + grant.level : classText;
}
export const percent=n=>Number((n*100).toFixed(4))+'%';
export const times=n=>n+'倍';
export const yesNo=b=>b?'あり':'なし';
export const rangeText=({min,max})=>min===max?String(min):min+'〜'+max;
export const weapons={sword:'剣',axe:'斧',spear:'槍',dagger:'短剣',hammer:'ハンマー',fist:'拳',bow:'弓',staff:'杖',tool:'道具',instrument:'楽器',heavy:'重装',light:'軽装',robe:'ローブ',charm:'護符'};
export const targets={self:'自分',ally:'味方1人',all_allies:'味方全体',enemy:'敵1体',all_enemies:'敵全体',location:'現在地'};
export const ranks=['前衛','中衛','後衛'];
export const amountList=(defs,items)=>Object.entries(items??{}).map(([k,n])=>defs[k].name+' × '+n+'個').join('、')||'なし';
const names={'source.stats.str':'使用者の力','source.stats.int':'使用者の知力','source.stats.agi':'使用者の速さ','source.stats.vit':'使用者の防御','source.stats.agi':'使用者の速さ','target.stats.vit':'対象の防御','target.stats.str':'対象の力','target.stats.int':'対象の知力','target.stats.agi':'対象の速さ','self.hp_ratio':'自分の残りHP割合','self.hp':'自分の残りHP','self.mp':'自分の残りMP','any_ally.hp_ratio':'味方の残りHP割合','ally_min.hp_ratio':'味方の最低残りHP割合'};
const operators={add:'＋',sub:'−',mul:'×',div:'÷',eq:'＝',lt:'＜',le:'≦',lte:'≦',gt:'＞',ge:'≧',gte:'≧',and:'かつ',or:'または'};
const priority={add:1,sub:1,mul:2,div:2};
export function expression(node,factor=1,parent=0){
  if(typeof node!=='object'||node===null)return String(node);
  if(node.ref){
    const name=names[node.ref]??node.ref;
    return factor!==1&&['source.stats.str','source.stats.int'].includes(node.ref)?'（'+name+' × '+factor+'）':name;
  }
  const children=node.args??[node.left,node.right],order=priority[node.op];
  if(order){
    const value=children.map((v,i)=>expression(v,factor,order+(i>0&&['sub','div'].includes(node.op)?1:0))).join(' '+operators[node.op]+' ');
    return order<parent?'（'+value+'）':value;
  }
  const values=children.map(v=>expression(v,factor));
  if(operators[node.op])return values.join(' '+operators[node.op]+' ');
  if(node.op==='max'&&typeof children[0]==='number')return values[1]+'（最低 '+values[0]+'）';
  return ({max:'最大',min:'最小',floor:'切り捨て'}[node.op]??node.op)+'（'+values.join('、')+'）';
}
// List authored constants separately as well as displaying the complete formula.
export function formulaParameters(g,node){
  if(!node?.args)return;
  const [a,b]=node.args;
  if(node.op==='max'&&typeof a==='number')g.add('基礎式の最低値',a);
  if(node.op==='mul'&&a?.ref&&typeof b==='number')g.add(names[a.ref]+'に掛ける基礎式の係数',b);
  if(node.op==='add'&&typeof b==='number')g.add('基礎式の固定加算',b);
  if(node.op==='div'&&typeof b==='number')g.add('基礎式で割る数',b);
  for(const child of node.args)formulaParameters(g,child);
}
