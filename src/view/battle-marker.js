// The battle model owns these states. Drawing a marker never starts a timer or changes a turn.
const markers={
  soot:{label:'煤玉',shape:'●'},wick:{label:'灯芯',shape:'♦'},
  dam:{label:'流木',shape:'━'},smoke:{label:'煙幕',shape:'≋'}
};

export function battleMarker(enemy){
  if(!enemy.marker)return null;
  const {kind,count}=enemy.marker,{label,shape}=markers[kind];
  const node=document.createElement('span');
  node.className='battle-marker battle-marker-'+kind;
  node.dataset.marker=kind;
  node.dataset.owner=enemy.id;
  node.textContent=kind==='dam'?shape.repeat(count)+' '+label+count+'本':shape+' '+label+(kind==='wick'?' '+count+'巡':'');
  node.setAttribute('aria-label',enemy.name+' '+node.textContent);
  return node;
}
