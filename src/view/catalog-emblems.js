// Small, scalable catalogue illustrations. The linework is independent of the game's sprites.
const svg = 'http://www.w3.org/2000/svg';
function shape(tag, props) {
  const n = document.createElementNS(svg, tag);
  for (const [key,value] of Object.entries(props)) n.setAttribute(key,value);
  return n;
}
function canvas() {
  return shape('svg',{viewBox:'0 0 88 88','aria-hidden':'true',focusable:'false',class:'catalog-art'});
}
const metals = [
  ['#d8dfdc','#78979d','#c48b46','#76462f'],
  ['#e5e8d5','#6d9395','#dfa951','#934331'],
  ['#c4f3ef','#408498','#ffce66','#285a68']
];
export function weaponArt(type,tier) {
  const art=canvas(), [light,steel,gold,grip]=metals[tier], edge='#233c41';
  const g=shape('g',{'stroke-linecap':'round','stroke-linejoin':'round',transform:'rotate('+
    ({tool:0,fist:19,bow:34,instrument:32}[type]??39)+' 44 44)'});
  art.append(g);
  const path=(d,fill=light,stroke=edge,w=1.8)=>g.append(shape('path',{d,fill,stroke,'stroke-width':w}));
  const line=(d,c=edge,w=1.6)=>path(d,'none',c,w);
  const dot=(x,y,r,fill=gold)=>g.append(shape('circle',{cx:x,cy:y,r,fill,stroke:edge,'stroke-width':1.5}));
  function handle(top) {
    path('M41 '+top+' H47 V77 H41Z',grip);
    for(let i=60;i<76;i+=4) line('M42 '+i+'l4 -2',gold,1.3);
    path('M39 76H49V81H39Z',gold);
  }
  switch(type) {
    case 'sword': case 'dagger': {
      handle(48);
      const tip=type==='dagger'?24:4;
      const x=type==='dagger'?10:6+tier;
      path('M44 '+tip+' l'+x+' 13 L49 54 H39 L'+(44-x)+' '+(tip+13)+' Z');
      path('M44 '+(tip+3)+' L'+(43+x)+' '+(tip+13)+' L48 53 H44Z',steel,'none');
      line('M44 '+(tip+9)+'V49',edge,1);
      path(['M30 52H58V57H30Z','M27 49L40 52H48L61 49L58 57H30Z','M25 47L38 52L44 48L50 52L63 47L58 58L44 56L30 58Z'][tier],gold);
      dot(44,55,3,grip);break;
    }
    case 'axe':
      handle(12);
      path('M39 13L51 15Q60 16 66 8Q77 23 68 39Q57 28 50 29H39Z',steel);
      path('M66 8Q77 23 68 39L62 34Q70 24 61 13Z');
      path('M39 15L'+(tier?22:32)+' 10L'+(tier?18:31)+' 30L39 25Z',tier===2?light:steel);
      path('M39 12H49V30H39Z',gold);dot(44,20,2.5,grip);break;
    case 'spear':
      handle(23);
      path('M44 0L'+(50+tier*2)+' 20L44 31L'+(38-tier*2)+' 20Z');
      path('M44 3V28L'+(49+tier*2)+' 20Z',steel,'none');
      path('M38 26H50V32H38Z',gold);
      if(tier)path('M42 32Q29 27 24 44L32 40L31 47Q36 36 42 36Z',grip);break;
    case 'staff':
      handle(24);
      path('M39 34Q24 27 31 10L38 6Q30 21 44 25Q58 21 50 6L57 10Q64 27 49 34Z',gold);
      dot(44,15,6+tier,steel);dot(42,13,2,light);
      line('M40 37H48M40 40H48',gold,2);break;
    case 'bow':
      line('M31 6V82',edge,1.4);
      path('M30 6Q60 17 56 38V50Q60 71 30 82Q51 64 49 49V39Q51 24 30 6Z',grip);
      path('M49 37H57V51H49Z',gold);
      line('M13 44H72',edge,2.6);path('M64 38L78 44L64 50L66 44Z');
      path('M28 44L20 39H10L15 44L10 49H20Z',tier===2?steel:gold);
      if(tier)line('M47 19L42 23M47 69L42 65',gold,3);break;
    case 'fist':
      path('M24 32H64L60 64H26Z',grip);
      for(let i=0;i<4;i++){
        const x=20+i*11,y=14+Math.abs(1-i)*3;
        path('M'+x+' '+y+'h11v20h-11Z',i%2?light:steel);line('M'+x+' '+(y+8)+'h10');
      }
      path('M22 34L61 33L56 57H30Z',steel);
      path('M60 51L71 36L64 30L49 43Z');
      path('M26 57H60V72H26Z',gold);line('M27 66H59');
      dot(42,44,5+tier,gold);break;
    case 'tool':
      path('M32 29V19H56V29H50V24H38V29Z',gold);
      path('M13 28H75V70H13Z',grip);
      path('M13 28H75V43H13Z',steel);
      for(const x of [20,61])path('M'+x+' 28h6v42h-6Z',gold);
      path('M39 37H49V44H56V54H49V61H39V54H32V44H39Z',light);
      if(tier) {dot(23,34,2);dot(64,34,2);}break;
    case 'instrument':
      if(tier===2){
        path('M25 17Q13 31 27 55L39 71H49L61 55Q75 31 63 17L56 21Q66 49 45 58Q22 49 32 21Z',gold);
        for(let x=33;x<=55;x+=5.5)line('M'+x+' 24V56',grip,1.4);
        path('M22 20H66V26H22Z',grip);dot(44,64,4,steel);
      }else{
        path('M40 10H48V46H40Z',grip);path('M38 7H50V20H38Z',gold);
        path('M44 33C34 33 20 57 28 70Q44 85 60 70C68 57 54 33 44 33Z',gold);
        dot(44,54,7,grip);line('M36 67H52',edge,3);
        for(let x=42;x<=46;x+=2)line('M'+x+' 15V67',light,1);
      }break;
  }
  return art;
}

const glyphs={
  attack:'M20 66L34 52M24 42L46 64M32 47L65 14L73 13L71 24L39 55M51 43L66 58M53 62L69 46M20 19L33 32',
  magic:'M44 10Q49 38 72 42Q49 46 44 75Q39 46 16 42Q39 38 44 10ZM64 14V28M57 21H71M23 59V73M16 66H30',
  field:'M44 12V22M44 66V76M12 44H22M66 44H76M18 44A26 26 0 1 0 70 44A26 26 0 1 0 18 44M56 29L48 48L32 59L40 40Z',
  guard:'M44 14Q53 22 67 22V40Q67 59 44 74Q21 59 21 40V22Q35 22 44 14ZM44 24V62M30 36H58',
  heal:'M35 16H53V35H72V53H53V72H35V53H16V35H35Z',
  trap:'M14 31L25 48L32 32L41 50M74 31L63 48L56 32L47 50M14 31Q13 70 44 70Q75 70 74 31M44 15V27M30 18L35 27M58 18L53 27',
  flask:'M34 13H54M37 14V34L19 62Q16 72 27 72H61Q72 72 69 62L51 34V14M29 48Q36 44 44 48T59 48M37 60H38M50 56H51',
  bolt:'M49 12L20 48H40L35 76L68 35H47Z',
  fire:'M44 75Q13 69 24 36Q26 42 35 43Q32 29 48 11Q49 33 59 31L63 24Q80 63 44 75ZM44 74Q30 64 45 49Q59 62 44 74Z'
};
export function skillArt(s) {
  const effects=s.spec.effects??[], first=effects[0], element=first?.element;
  const key=s.id.startsWith('trap_')?'trap':s.id.startsWith('medicine_')?'flask':
    ['heal','cleanse','restore_mp'].includes(first?.type)?'heal':
    ['guard','buff','cover'].includes(first?.type)?'guard':
    element==='fire'?'fire':element==='thunder'?'bolt':s.kind.startsWith('field')?'field':s.kind==='magic'?'magic':'attack';
  const art=canvas();
  art.append(shape('path',{d:glyphs[key],stroke:'currentColor','stroke-width':4,fill:'none','stroke-linejoin':'round','stroke-linecap':'round'}));
  return art;
}
