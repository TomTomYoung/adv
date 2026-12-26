function icon(id) {
 const wrap=s=>'<svg aria-hidden="true" viewBox="0 0 48 48" class="product-icon" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#141719" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+s+'</svg>';
 const bottle=(high,mid,deep,mark)=>wrap(`
 <ellipse cx="24" cy="43" rx="15" ry="2.7" fill="#030607" opacity=".57" stroke="none"/>
 <path d="M17 3Q24 .6 31 3L30 11H18Z" fill="#915329"/><path d="M17 3Q24 1 31 3L29 5H18Z" fill="#f4ca87" stroke="#b37641"/><path d="M20 5L21 10" stroke="#ce8646" stroke-width="3"/>
 <path d="M17 10H31V16C31 18 40 20 41 29C43 40 34 45 24 45S5 40 7 29C8 20 17 18 17 16Z" fill="#4d6770" stroke="#0a1217" stroke-width="1.8"/>
 <path d="M18 12H30V16Q30 18 35 21C46 31 37 43 24 43S3 31 13 21Q18 18 18 16Z" fill="#223545" stroke="#b1c6c7" stroke-width="1.2"/>
 <path d="M10 25Q17 21 25 24T38 24Q46 42 24 43Q3 42 10 25" fill="${deep}" stroke="#192633"/>
 <path d="M10 25Q17 21 25 24T38 24C40 37 29 43 16 39Q8 34 10 25" fill="${mid}" stroke="none"/>
 <path d="M10 26Q18 22 25 25Q31 28 38 24" stroke="${high}" stroke-width="2"/>
 <path d="M12 35Q19 39 31 37Q25 42 18 40Z" fill="${high}" opacity=".61" stroke="none"/>
 <path d="M12 23L18 18L20 18Q14 23 14 27L11 29Z" fill="#d9f1ee" stroke="none" opacity=".82"/><path d="M12 30L13 33" stroke="#fff4ce" stroke-width="1.7"/><path d="M35 21Q39 24 38 31" stroke="#e5e9cf" opacity=".57"/>
 <path d="M16 8L32 8L33 12L30 13H18L15 12Z" fill="#80959b"/><path d="M17 9H30" stroke="#dbe1d1"/><path d="M19 10L20 11" stroke="#fffbe5" stroke-width="2"/>
 <path d="M16 14H32L31 17L17 17Z" fill="#bd803b"/><path d="M18 15H26" stroke="#ffe9a6"/>
 <path d="M31 15Q39 12 39 17L32 19L36 25L31 22L29 16" fill="#c28b44"/><path d="M31 15L36 15" stroke="#ffda88"/>
 ${mark}`);
 const metal='#c2d4d6',gold='#edb866',wood='#ae6743';
 if(id==='charm')return wrap('<path d="M6 4Q23 35 42 4" stroke="#e1b463" stroke-width="3"/><path d="M24 13L39 29 24 45 9 29Z" fill="#e8af59"/><path d="M24 18L33 29 24 39 15 29Z" fill="#9a71d6"/><path d="M24 18L15 29 24 26Z" fill="#f3e4ff"/>');
 if(id==='heavy'||id==='light'||id==='robe'){
   const clr=id==='heavy'?metal:id==='light'?wood:'#7577b1';
   return wrap(`<path d="M16 4L5 10 2 22 12 25 8 42Q24 48 40 42L36 25 46 22 43 10 32 4Q24 17 16 4Z" fill="${clr}"/><path d="M24 15L37 11 36 27 39 42 24 45" fill="#0b2236" opacity=".4"/><path d="M12 25L12 13M36 25L36 13M13 23Q24 27 35 23M11 32H37" stroke="#344559" stroke-width="2"/><path d="M15 6L24 14 33 6M12 34H36" stroke="#fbca77" stroke-width="2.7"/><path d="M20 30H28V37H20Z" fill="${gold}"/>`);
 }
 if(id==='sword'||id==='dagger')return wrap(`<path d="M4 39L17 26 22 31 9 44Z" fill="${wood}"/><path d="M13 28L34 6 45 3 42 14 20 35Z" fill="${metal}"/><path d="M19 32L42 6 16 29Z" fill="white" stroke="#fff"/><path d="M7 23L11 20 29 38 25 42ZM2 40L8 46 12 42 6 36Z" fill="${gold}"/>`);
 if(id==='axe')return wrap(`<path d="M4 41L32 5 37 9 10 46Z" fill="${wood}"/><path d="M18 3Q24 8 31 10L36 15Q37 23 45 26Q37 37 26 36Q30 20 9 17Q12 7 18 3" fill="${metal}"/><path d="M10 15Q32 19 28 35" stroke="white" stroke-width="2"/><path d="M25 8L31 3 41 12 36 18Z" fill="${gold}"/>`);
 if(id==='spear'||id==='staff')return wrap(`<path d="M3 42L32 11 37 16 7 46Z" fill="${wood}"/><path d="M24 17L30 6 46 2 40 18 31 24Z" fill="${metal}"/><path d="M29 17L43 5" stroke="white" stroke-width="2"/><path d="M22 20L26 16 33 23 29 27Z" fill="${gold}"/>`+(id==='staff'?'<circle cx="35" cy="13" r="10" fill="#62409c" stroke="#ffce79" stroke-width="3"/><circle cx="32" cy="10" r="3" fill="#c8baff"/>':''));
 if(id==='bow')return wrap('<path d="M4 8L40 44" stroke="#dfd4b1"/><path d="M4 8Q40 7 40 44" stroke="#ac6b3d" stroke-width="6"/><path d="M4 8Q40 7 40 44" stroke="#fcce83" stroke-width="2"/><path d="M7 41L40 8" stroke="#e6e1bf" stroke-width="2.4"/><path d="M32 7L45 3 41 16Z" fill="#d2e9e9"/>');
 if(id==='instrument')return wrap('<path d="M16 18L36 3 42 9 28 28Q26 47 10 43Q-4 36 16 18Z" fill="#c2844b"/><circle cx="18" cy="30" r="6" fill="#302522"/><path d="M9 38L39 6" stroke="#ffdb8e" stroke-width="2"/>');
 if(id==='fist')return wrap('<path d="M7 25V10L14 8 16 5 24 4 31 6 39 11 39 23 33 34 32 43 12 41 11 32Z" fill="#97b1bf"/><path d="M15 9L16 20M24 5L23 19M31 6L30 20M8 18L36 21 32 30 11 28ZM11 34L33 36" fill="#536a79" stroke="#36494c" stroke-width="2.5"/><path d="M11 34L33 36" stroke="#e8b45e" stroke-width="4"/>');
 if(id==='tool'||id==='bag')return wrap('<path d="M15 16V7H33V16" stroke="#e7b975" stroke-width="4"/><rect x="4" y="14" width="40" height="28" rx="5" fill="#966044"/><path d="M4 25H44M11 15V41M37 15V41" stroke="#e4b479" stroke-width="3"/><path d="M21 19H27V24H32V30H27V35H21V30H16V24H21Z" fill="#fff0d4"/>');
 if(id==='hand_lantern'||id==='hand_light')return wrap('<path d="M17 13Q24 -6 31 13" stroke="#edc07d" stroke-width="3"/><path d="M9 18H39L36 39H12Z" fill="#ffdc73"/><path d="M8 18L16 9H32L40 18ZM10 38H38L41 44H7Z" fill="#bd8547"/><path d="M18 18V38M30 18V38" stroke="#886240" stroke-width="2"/>');
 if(id==='machine_part'||id==='flint'||id==='diving_kit')return wrap('<path d="M24 3L42 15V33L24 45 6 33V15Z" fill="#889ea6"/><circle cx="24" cy="24" r="11" fill="#324851" stroke="#dbdcce" stroke-width="3"/>');
 if(id==='potion')return bottle('#ff9974','#cf3943','#661526','<path d="M21.6 24H26.4V28.3H31V33H26.4V37.5H21.6V33H17V28.3H21.6Z" fill="#ffe7b2" stroke="#872428" stroke-width="1.2"/>');
 if(id==='antidote')return bottle('#b9f99b','#409962','#1d4f41','<path d="M20 35Q14 27 31 24Q32 38 20 35L28 28" fill="#ddf3b4" stroke="#385936"/>');
 if(id==='torch')return wrap('<path d="M18 5H28V13H18Z" fill="#ba7739"/><path d="M30 15C50 13 46 36 33 36" stroke="#ca9d56" stroke-width="4"/><path d="M15 12H32V17L38 25V39L32 44H14L9 39V25L15 17Z" fill="#754626"/><path d="M16 16H29L33 24V38L30 41H14L12 38V24Z" fill="#ce8532"/><path d="M16 16H29L34 24H11Z" fill="#ffe095"/><path d="M15 10H31V15H15Z" fill="#b58d51"/><path d="M13 25V37" stroke="#ffe08a" stroke-width="3"/><path d="M24 23Q38 38 24 39Q10 38 24 23" fill="#62361c"/><path d="M24 30Q31 37 24 37Q18 37 24 30" fill="#ffd86d"/>');
 if(id==='ration')return wrap('<path d="M4 21L28 9L43 19L44 34L20 44L5 34Z" fill="#925936"/><path d="M4 21L28 9L43 19L20 31Z" fill="#e5bc7b"/><path d="M20 31V44L44 34V19Z" fill="#b68143"/><path d="M7 16Q2 6 16 6L32 10Q44 14 40 20L24 24L8 20Z" fill="#d59547"/><path d="M9 12Q10 8 16 9M17 16L22 11M25 17L29 14" stroke="#ffe2a0" stroke-width="3"/><path d="M11 38V26L33 14M11 17L30 26V40" stroke="#71442c" stroke-width="5"/><path d="M11 38V26L33 14M11 17L30 26V40" stroke="#ecd298" stroke-width="2.5"/>');
 if(id==='rope')return wrap('<g stroke="#674329" stroke-width="7"><ellipse cx="23" cy="24" rx="16" ry="16"/><circle cx="23" cy="24" r="10"/></g><g stroke="#dca458" stroke-width="4"><circle cx="23" cy="24" r="16"/><circle cx="23" cy="24" r="10"/><path d="M39 23L42 40"/></g><g stroke="#ffe0a2" stroke-width="2.8" stroke-dasharray="1.5 4"><circle cx="23" cy="24" r="16"/><circle cx="23" cy="24" r="10"/></g><path d="M21 32H29V43H21Z" fill="#aa7950"/><path d="M24 32V43M27 32V43" stroke="#f2cc83"/>');
 if(id==='hand_torch')return wrap('<path d="M13 44L9 42L23 19L30 23Z" fill="#ad7237"/><path d="M20 18L34 26L29 31L18 24Z" fill="#79654e"/><path d="M22 19L34 26M20 23L30 29" stroke="#ccb585" stroke-width="2.5"/><path d="M23 20Q19 14 29 4L29 11L39 3L37 13L43 9Q43 29 23 20" fill="#e46831"/><path d="M25 20L32 11L31 17L38 14Q35 25 25 20" fill="#ffe68a" stroke="none"/>');
 if(id==='blasting_charge')return wrap('<path d="M29 14Q28 5 37 7" stroke="#f2c685" stroke-width="3"/><path d="M22 11L35 16L32 24L18 19Z" fill="#816b51"/><circle cx="22" cy="29" r="15" fill="#524c52"/><path d="M10 34Q18 44 35 29Q32 51 10 39" fill="#292835" stroke="none"/><path d="M12 27Q12 21 19 20" stroke="#aeacac" stroke-width="4"/><path d="M40 3L42 11M37 8L44 5" stroke="#ffc05e" stroke-width="2.5"/>');
 if(id.includes('spores'))return wrap('<path d="M9 40L20 21H29L33 40Q21 46 9 40Z" fill="#cfb793"/><path d="M17 39L21 27" stroke="#fff1c6" stroke-width="4"/><path d="M4 24Q24 -13 44 24Q30 30 4 24Z" fill="'+(id==='cool_spores'?'#579db3':'#9681bb')+'"/><path d="M12 18Q17 10 23 11" stroke="#e5edda" stroke-width="3"/><circle cx="29" cy="16" r="3" fill="#ece2b8"/><circle cx="18" cy="23" r="2" fill="#ece2b8"/>');
 const c=({nectar_seed:'#df6861',bridge_seed:'#89b473',thorn_seed:'#bd96df',vine_seed:'#96b771'})[id]||'#dbab5b';
 return wrap('<path d="M23 30Q20 8 7 11Q5 25 23 25" fill="#619055"/><path d="M23 30Q24 9 42 6Q44 23 23 25" fill="#9dbb5d"/><path d="M24 24L34 14M22 24L15 17" stroke="#395d3a"/><path d="M8 35Q10 26 18 26L25 38Q14 45 8 35" fill="'+c+'"/><path d="M24 39Q25 22 39 26Q42 43 24 39" fill="'+c+'"/><path d="M12 33L15 30M30 32L34 29" stroke="#ffe1ac" stroke-width="2.5"/>')
}

// Only local, fixed SVG shapes are encoded. No item text is inserted in the markup.
const sources=new Map();
export function shopIcon(item){
  const key=item.equipmentType??item.id;
  if(!sources.has(key))sources.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon(key)));
  const img=document.createElement('img');
  img.alt='';img.className='shop-icon';img.src=sources.get(key);
  return img;
}
