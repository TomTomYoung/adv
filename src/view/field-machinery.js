// Original 160 x 120 pixel sprites. Use integer coordinates so the same gears,
// contacts and wire ends line up at every display size and after a reload.
const ink='#100f1c',dark='#202337',steel='#405163',rim='#91a8ac',ivory='#ffe9aa';
const bronze='#693531',copper='#b56439',gold='#eda958',red='#e94c39',light='#74fff1';

function painter(ctx){
  const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  function line(x,y,u,v,color,n=1){
    const steps=Math.max(1,Math.abs(x-u),Math.abs(y-v));
    for(let i=0;i<=steps;i++)box(Math.round(x+(u-x)*i/steps),Math.round(y+(v-y)*i/steps),n,n,color);
  }
  function path(points,color,n=1){
    for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],color,n);
  }
  function disk(x,y,r,color){
    for(let i=-r;i<=r;i++){
      const w=Math.round(Math.sqrt(r*r-i*i));box(x-w,y+i,2*w+1,1,color);
    }
  }
  function plate(x,y,w,h,warm=false){
    box(x-2,y-2,w+4,h+4,ink);
    box(x,y,w,h,warm?bronze:dark);
    box(x,y,w-2,h-3,warm?copper:steel);
    box(x,y,w-2,1,warm?ivory:rim);
    box(x,y+1,2,h-4,warm?gold:'#728695');
    box(x+2,y+1,w-4,1,warm?gold:'#697e8f');
  }
  function rivet(x,y){
    disk(x,y,3,ink);disk(x,y-1,2,copper);box(x-1,y-2,3,1,ivory);box(x-1,y,3,1,bronze);
  }
  function coil(x,y,r){
    for(let a=0;a<12;a++){
      const u=x+Math.round(r*Math.sin(a*Math.PI/6)),v=y+Math.round(r*Math.cos(a*Math.PI/6));
      box(u-4,v-4,9,9,ink);box(u-2,v-2,5,5,copper);box(u-2,v-2,4,1,gold);
    }
    for(const [n,c] of [[r,bronze],[r-2,gold],[r-4,ink],[r-6,dark]])if(n>0)disk(x,y,n,c);
    rivet(x,y);
  }
  function glow(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color+'ab');g.addColorStop(1,color+'00');box(x-r,y-r,r*2,r*2,g);
  }
  function bulb(x,y,on){
    disk(x,y,6,ink);disk(x,y,5,bronze);disk(x,y-1,4,on?'#008892':'#913931');
    if(on)glow(x,y,13,'#25f8e4');
    disk(x,y-1,3,on?light:red);box(x-1,y-3,2,2,ivory);
  }
  return {box,line,path,disk,plate,rivet,coil,glow,bulb};
}

function switchboard(p,on){
  const {plate,box,rivet,disk,line,bulb}=p;
  plate(29,20,102,73);plate(34,25,92,62,true);box(39,30,81,50,ink);
  for(const x of [57,101]){
    disk(x,48,16,bronze);disk(x,47,15,gold);disk(x,47,13,ink);disk(x,47,11,ivory);
    for(let i=-2;i<=2;i++)box(x+4*i,37+i*i,1,3,bronze);
    line(x,51,x+(on?7:-8),on?42:46,red,2);disk(x,51,3,dark);
  }
  for(const x of [48,107])bulb(x,70,on);
  plate(65,60,29,20);box(69,64,21,11,ink);
  const tip=on?47:79;
  line(78,69,78,tip,ink,5);line(79,69,79,tip,rim,2);
  box(68,tip-3,24,9,ink);box(70,tip-2,20,6,on?light:red);box(72,tip-2,16,1,ivory);
  for(const x of [33,126])rivet(x,23);
}

function gate(p,on,lift){
  const {box,plate,line,rivet,bulb}=p;
  plate(40,14,80,79);box(48,21,64,70,ink);
  for(const x of [35,112]){
    plate(x,24,13,69,true);box(x+4,30,4,56,bronze);
    for(let i=0;i<5;i++)box(x+2,32+i*11,8,2,gold);
  }
  const gap=on?20:0;
  for(let i=0;i<2;i++){
    const x=i===0?49:81+gap,w=30-gap;
    plate(x,28,w,59);box(x+3,32,w-6,50,dark);
    for(let j=5;j<w-3;j+=8)box(x+j,33,2,48,steel);
  }
  if(lift){
    for(let i=0;i<3;i++){
      const y=37+13*i;
      line(66,y+9,78,y,on?light:rim,3);line(78,y,90,y+9,on?light:rim,3);
    }
    plate(52,on?76:84,56,7,true);
    for(let x=57;x<104;x+=9)line(x,on?77:85,x-3,on?81:89,ink,2);
  }else if(!on){
    plate(45,49,70,11,true);plate(70,43,20,25);rivet(79,54);box(78,55,3,8,ink);
  }else{
    for(let i=0;i<4;i++)box(62-i,73+i*4,36+i*2,2,steel);
    line(66,48,60,54,light,2);line(60,54,66,60,light,2);
    line(92,48,98,54,light,2);line(98,54,92,60,light,2);
  }
  plate(31,12,98,13,true);for(const x of [39,120])rivet(x,18);bulb(80,18,on);
}

function guardian(p,on,defeated){
  const {box,plate,line,disk,glow,coil,rivet}=p;
  for(const x of [35,123]){
    coil(x,62,19);plate(x-11,70,23,21,true);rivet(x,80);
  }
  plate(50,60,60,32);plate(57,65,46,22,true);
  for(let i=0;i<5;i++)box(63+i*7,69,4,14,ink);
  const y=defeated?35:on?12:23;
  for(const side of [-1,1]){
    line(77+side*22,y+15,77+side*37,y,ink,6);
    line(78+side*22,y+15,78+side*37,y+1,gold,3);
  }
  plate(53,y+7,54,34,true);plate(62,y,36,14,true);
  box(55,y+16,50,15,ink);
  for(const x of [67,92]){
    disk(x,y+23,6,dark);
    if(on){glow(x,y+23,22,'#ff682f');disk(x,y+23,4,'#ff8634');box(x-1,y+19,3,8,ivory);}
    else line(x-4,y+23,x+4,y+23,steel,2);
  }
  plate(74,y+11,12,34);rivet(80,y+15);
  if(defeated)p.path([[93,35],[84,45],[90,49],[79,57],[87,62],[76,77]],ink,3);
}

function infirmary(p,on,m){
  const {box,plate,line,disk,glow,rivet}=p;
  plate(30,28,100,64);plate(34,32,92,56,true);box(39,37,82,46,ink);
  for(const x of [44,104]){
    plate(x-2,20,16,62);box(x,26,12,48,ink);
    const level=Math.round(40*m.remaining/m.limit);
    if(level)box(x+2,70-level,8,level,on?'#13dfcb':'#41727b');
    box(x+3,29,1,39,rim);
    for(let i=0;i<3;i++)box(x+8,33+13*i,4,2,ivory);
    for(const y of [18,74])plate(x-4,y,20,7,true);
  }
  disk(80,57,22,bronze);disk(80,56,21,gold);disk(80,56,18,dark);
  if(on)glow(80,56,30,'#00ffcc');
  box(75,42,10,28,on?light:rim);box(66,51,28,10,on?light:rim);
  if(!m.remaining){line(65,68,91,42,ink,5);line(66,69,92,43,red,3);}
  for(const x of [67,80,93])rivet(x,84);
}

function wiring(p,m){
  const {plate,box,line,path,disk,glow,rivet,bulb}=p;
  const fixed=m.mode==='fixed',scraped=m.mode==='scraped';
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    const x=17+32*i+(j%2?3:0),y=12+19*j;
    plate(x,y,30,17);box(x+4,y+4,20,2,'#546376');box(x+15,y+11,11,1,dark);
  }
  for(const x of [30,116]){
    plate(x,21,15,73,true);box(x+5,26,4,62,bronze);
    for(const y of [27,79]){plate(x-4,y,23,8);rivet(x+7,y+4);}
  }
  if(!fixed&&!scraped){
    disk(79,51,24,dark);disk(79,51,18,ink);
    path([[82,13],[75,29],[84,40],[70,61],[84,78],[78,99]],ink,3);
    for(const y of [43,50,57])line(79,51,102,y,bronze,2);
  }
  for(const y of [42,59]){
    box(34,y-2,91,10,ink);box(36,y,87,6,copper);box(37,y,85,2,gold);
    if(fixed){
      plate(63,y-3,34,12);box(65,y-2,30,9,'#387879');
      for(let i=0;i<4;i++)line(67+i*7,y+6,71+i*7,y-2,rim,2);
    }else{
      box(72,y,16,6,ink);line(73,y+2,79,y+4,gold,2);line(82,y+3,87,y+1,gold,2);
    }
  }
  if(!fixed){
    line(66,35,89,70,ink,4);line(67,35,90,70,rim,2);rivet(67,34);
    if(m.live){
      glow(80,52,28,'#34adff');
      const arc=[[75,24],[82,40],[74,50],[86,48],[79,61],[85,77]];
      path(arc,'#41caff',3);path(arc,'#edffff');line(81,51,99,38,light,2);
    }
  }
  for(const x of [37,123])bulb(x,92,m.live);
  if(m.mode==='fenced'){
    for(const x of [15,51,105,141]){plate(x-3,56,8,57,true);disk(x,54,5,gold);}
    for(const y of [68,93]){
      plate(9,y,143,10,true);
      for(let x=14;x<146;x+=14)line(x,y+7,x+6,y,ink,4);
    }
  }
}

export function drawMachine(ctx,m){
  const p=painter(ctx),{box,plate,coil,bulb,line,rivet,glow}=p;
  ctx.clearRect(0,0,160,120);
  for(let i=0;i<4;i++)box(7+i*3,110+i*2,146-i*6,2,'#08061288');
  if(m.kind==='wiring'){wiring(p,m);return;}
  const on=m.mode==='running';
  for(const x of [25,133]){
    coil(x,70,16);plate(x-5,39,11,53,true);
    for(const y of [43,75])plate(x-8,y,17,6);
  }
  if(on)glow(80,42,62,'#00dabc');
  if(m.kind==='switchboard')switchboard(p,on);
  if(m.kind==='door'||m.kind==='elevator')gate(p,on,m.kind==='elevator');
  if(m.kind==='guardian')guardian(p,on,m.defeated);
  if(m.kind==='repair')infirmary(p,on,m);
  plate(17,91,126,17);plate(22,107,116,6,true);
  for(const x of [25,134])rivet(x,99);
  box(37,95,87,10,ink);
  if(m.mode==='detached'){
    for(const x of [39,100]){box(x,98,21,4,copper);plate(x===39?58:91,95,9,10,true);}
    for(const x of [73,82])line(x,103,x+4,95,red,2);
  }else{
    box(40,98,79,4,m.live?light:steel);
    for(const x of [57,94])plate(x,95,9,10,true);
    bulb(80,100,m.live);
  }
}

export function machineFigure(machine,withCast){
  const figure=document.createElement('figure'),canvas=document.createElement('canvas'),caption=document.createElement('figcaption');
  figure.className='field-machine'+(withCast?' beside-cast':'');
  figure.dataset.machine=machine.kind;figure.dataset.state=machine.mode;
  figure.setAttribute('role','img');
  figure.setAttribute('aria-label',machine.name+'、'+machine.label);
  canvas.width=160;canvas.height=120;canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');if(ctx)drawMachine(ctx,machine);
  caption.textContent=machine.label;figure.append(canvas,caption);return figure;
}
