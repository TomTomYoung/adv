// Surface scenes belonging to the inherited village stories. The fallen
// bridge is fixed terrain; the island can only be reached by the lake boat.
export function extendRoyalSites(bundle){
 const {locations,maps,dungeons}=bundle.additions,t=bundle.travel;
 for(const [id,name,description,parent] of [
  ['royal_lender','エルドの家','壁の赤い織物には、代々の盾の形が丸く残っている。長椅子には成人式の帯が畳んである。'],
  ['royal_hall','村の集会所','低い壇を囲んで長椅子が並ぶ。いちばん端の席からでも、壇に立つ人の小さな声がよく通る。'],
  ['royal_shipyard','村の船大工の工房','組みかけの舟の骨が、竜骨から左右に伸びている。奥は魔力灯の作業場。中庭を渡れば別棟へ出る。'],
  ['royal_lockshop','修理を依頼した店','店の勘定台に色違いの帳簿が二冊。奥の扉の先に、立会人と入る金庫室がある。'],
  ['royal_vault','店の立会い金庫室','石壁に囲まれた小部屋。金庫のそばに、立ち会った者が署名を残す机がある。','royal_lockshop'],
  ['royal_lamp','船大工の魔力灯','真鍮の枠に雫形の結晶が収まっている。窓から差す光だけが、結晶の縁を細く照らす。','royal_shipyard'],
  ['royal_other_lamp','別棟の故障灯','中庭を挟んだ別棟。赤い布を結んだ銅の灯が、取り外した蓋と並べてある。','royal_shipyard'],
  ['royal_sender','マオの家','机の上に広げた地図には、昔たどった道が引いてある。端を押さえているのは小さな指輪の箱だ。'],
  ['royal_recipient','かつての旅仲間の家','花の鉢をよけて、閉じた扉の前に立つ。手紙を差し入れる口が、真鍮の縁取りに光っている。']
 ])locations[id]={id,name,parent:parent??'oddland_village',description,background:'location_'+id,links:[]};
 // The lamp stays dark during diagnosis and while the twins are reunited.
 locations.royal_lamp.storyBackdrop={
  quest:'q168',flag:'repaired',asset:'location_royal_lamp_lit',label:'点灯試験後',
  description:'雫形の結晶に青白い光がともった。真鍮の枠を伝う光が、敷布の上に水色の輪をつくっている。'
 };
 const specs=[['bridge','荷車が倒れた橋'],['trial','石喰い獣の試験場'],['fort','落ちた橋と尾根の砦'],['lakeshore','湖の渡し場'],['island','湖の島の野営地']];
 for(const [key,name] of specs){
  const id='e2_royal_'+key,tiles=['###############','#.............#','#.###.###.###.#','#.............#','#.###.###.###.#','#.............#','#.###.###.###.#','#.............#','###############'];
  if(key==='fort')tiles[1]='#.....#.......#';
  maps[id]={id,name,region:7,dungeon:'royal_sites',floor:1,background:'corridor',music:'exploration',encounter:'roaming_7',encounterRate:0,tiles,entrance:{x:1,y:1,facing:'east'},objects:[],cells:{legend:{W:'stone_wall',F:'stone_floor'},rows:tiles.map(r=>r.replaceAll('#','W').replaceAll('.','F')),overrides:{}}};
  for(let y=0;y<tiles.length;y++)for(let x=0;x<tiles[y].length;x++)if(tiles[y][x]==='.')maps[id].cells.overrides[`${x},${y}`]={parameters:{safe:true,illumination:8}};
  t.mapCountries[id]='oddland';t.mapRegistrations[id]='oddland_entry';
  if(key!=='island')t.routes.push({id:id+'_surface',name:'旧王領の村と'+name+'の道',a:{kind:'town',location:'oddland_village'},b:{kind:'dungeon',dungeon:'royal_sites',map:id,x:1,y:1,facing:'east'}});
 }
 t.routes.push({id:'royal_lake_boat',name:'湖岸と島を結ぶ渡し舟',a:{kind:'dungeon',dungeon:'royal_sites',map:'e2_royal_lakeshore',x:13,y:7,facing:'west'},b:{kind:'dungeon',dungeon:'royal_sites',map:'e2_royal_island',x:1,y:1,facing:'east'}});
 t.dungeonSettlements.royal_sites='oddland_village';
 dungeons.royal_sites={schemaVersion:1,id:'royal_sites',name:'旧王領の村の調査地',description:'橋、試験場、砦、湖の渡し場。島へは湖岸から渡し舟で渡る。',region:7,recommendedLevel:1,profile:'classic',entries:{main:{map:'e2_royal_bridge',point:'entrance'}},maps:specs.map(([key])=>'e2_royal_'+key),systems:{},art:structuredClone(dungeons.oddland_roads.art)};
 return bundle;
}
