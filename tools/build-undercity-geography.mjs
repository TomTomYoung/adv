import {geographyFingerprint} from '../src/core/edition-geography.js';
import {locations as companionLocations} from '../authoring/editions/e2/companions/kit.mjs';

const cathedral='water_cathedral';
const floorId=n=>cathedral+'_b'+n;
const town=location=>({kind:'town',location});
const point=(dungeon,map,x,y,facing)=>({kind:'dungeon',dungeon,map,x,y,facing});
const cathedralPoint=(n,x,y,facing)=>point(cathedral,floorId(n),x,y,facing);
const floors=[
  ['石柱の玄関廊',[
    '...........',
    '.##.###.##.',
    '...........',
    '.##.###.##.',
    '...........'
  ],'柱の根元に、荷車の車軸がこすった跡が二本ある。地下街行きの道標には「二階は配達屋の辻、三階は赤壺の市場」とある。'],
  ['参道の分かれ道',[
    '.....#.....',
    '.###.#.###.',
    '...........',
    '####.#.####',
    '.....#.....'
  ],'壁のくぼみには、配達人の荷札が束にして置いてある。古い石の道標に、白墨で「辻へ」と書き足してある。'],
  ['水鉢の広間',[
    '...........',
    '##.#####.##',
    '...........',
    '.###.#.###.',
    '.....#.....'
  ],'屋台を畳む音がする。石の水鉢には、赤壺の市場で空いた油瓶が何本も伏せてある。'],
  ['洗い場の回廊',[
    '...#.......',
    '.#.#.#####.',
    '.#.......#.',
    '.#######.#.',
    '.........#.'
  ],'石の流しは手前の縁だけがすり減っている。洗い場の端に、測量のための目盛りが刻まれている。'],
  ['聖歌席',[
    '...........',
    '##.#.#.#.##',
    '...#...#...',
    '.#.#.#.#.#.',
    '.#...#...#.'
  ],'足を止めても、もう一歩ぶん靴音が響く。向かい合う石の席には、端から順に調査番号が振られている。'],
  ['水路橋',[
    '.....#.....',
    '####.#.###.',
    '........#..',
    '.###.##.#.#',
    '...#..#....'
  ],'二つの水路をまたぐ橋。手すりの裏には、橋を架け直した職人たちの名前が三代分残っている。'],
  ['奉納廊',[
    '...#.......',
    '.#.#.#####.',
    '.#...#.....',
    '.#####.###.',
    '.......#...'
  ],'壁一面の棚に、品物を運び出した日付と行き先が貼られている。読めないほど古びた札も多い。'],
  ['大祭壇',[
    '...........',
    '.###...###.',
    '.#.......#.',
    '.###...###.',
    '...........'
  ],'大祭壇の前に、探索を終えた一行の銘板がある。「水礼大聖堂、地下八階。以上をもって全区画の踏査を終える」']
];

function buildCathedral({travel,additions},art){
  const maps=floors.map((_,i)=>floorId(i+1));
  additions.dungeons[cathedral]={
    schemaVersion:1,id:cathedral,name:'水礼大聖堂',region:1,recommendedLevel:1,profile:'classic',
    description:'地下街の表玄関。地下2Fで配達屋の辻、地下3Fで赤壺の市場に出る。地下8Fまですでに開拓し尽くされたといわれる。',
    entries:{main:{map:maps[0],point:'entrance'}},maps,systems:{},art
  };
  additions.scripts??={};
  for(const [i,[name,plan,text]] of floors.entries()){
    const n=i+1,id=maps[i],edge='#'.repeat(plan[0].length+2);
    const tiles=[edge,...plan.map(row=>'#'+row+'#'),edge];
    const script=id+'_inscription';
    additions.scripts[script]={commands:[{op:'narrate',text}]};
    // The surveyed cathedral is a maintained public route, including the two market gates.
    additions.maps[id]={
      id,name:'水礼大聖堂・地下'+n+'F '+name,dungeon:cathedral,region:1,floor:n,
      background:'corridor',music:'exploration',encounter:'roaming_1',encounterRate:0,
      initiallyKnown:tiles.flatMap((row,y)=>Array.from(row,(_,x)=>x+','+y)),
      tiles,entrance:{x:1,y:1,facing:'east'},
      objects:[{id:'inscription',name:n===8?'踏査を終えた一行の銘板':'石に残る記録',kind:'clue',
        x:n===8?6:3,y:n===8?3:1,trigger:'interact',interactionRange:'here',safe:true,script}],
      cells:{legend:{W:'stone_wall',F:'safe_floor'},rows:tiles.map(r=>r.replaceAll('#','W').replaceAll('.','F')),overrides:{}}
    };
    travel.mapCountries[id]='tornea';
    if(i)travel.routes.push({id:id+'_stairs',name:'水礼大聖堂 地下'+i+'Fと地下'+n+'Fの階段',
      a:cathedralPoint(i,11,5,'west'),b:cathedralPoint(n,1,1,'east')});
  }
}

export async function extendUndercity(bundle,previous,baseDungeons){
  const {travel,patches}=bundle,root='e2_underground',market='e2_market',drain='e2_culvert';
  const edit=async(id,changes)=>{
    const original=companionLocations[id]??previous.additions.locations[id];
    patches.push({group:'locations',id,sha256:await geographyFingerprint(original),value:{...original,...changes}});
  };
  const decade=start=>Array.from({length:10},(_,i)=>start+i);
  const gates=[
    [root,['region_3','prayerless_valley'],[...decade(21),193]],
    [market,['region_6','moving_village'],[...decade(51),194]],
    [drain,['region_10'],decade(91)]
  ];
  travel.settlements.undercity={name:'灯帰り・地下街',country:'tornea',root,publicSupply:market,
    shopLocation:market,equipmentShopLocation:'e2_docks'};
  const square=patches.find(p=>p.group==='locations'&&p.id==='hikarigaeri_square').value;
  travel.questDesks={};
  for(const [location,dungeons,numbers] of gates){
    for(const dungeon of dungeons){
      travel.dungeonSettlements[dungeon]='undercity';
      travel.previousDungeonSettlements[dungeon]=travel.home;
    }
    for(const n of numbers){
      const quest='q'+String(n).padStart(3,'0');
      travel.questSettlements[quest]='undercity';
      travel.questDesks[quest]=location;
    }
    square.dungeons=square.dungeons.filter(id=>!dungeons.includes(id));
  }
  square.dungeons.push(cathedral);
  square.description+=' 地下街へは水礼大聖堂の地下2Fか地下3Fから入れる。';
  await edit(root,{parent:null,localName:'地下街2F・配達屋の辻',quests:true,dungeons:gates[0][1],
    description:'大聖堂の参道を荷車が行き交う。地下庭園と祈りの届かない谷の依頼はこの辻で受ける。下の市場からは地下市場と移動集落へ、さらに下の排水回廊からは深淵へ出発できる。'});
  await edit(market,{shop:true,shopKind:'goods',localName:'地下街3F・赤壺の市場',links:['e2_docks'],quests:true,dungeons:gates[1][1],
    description:'大聖堂の水鉢の広間へ通じる市場。道具屋と給油所が並び、荷揚げ場では武器と防具が買える。眠れる地下市場と巨獣上の移動集落の依頼はここで受ける。排水回廊へはここから下りる。'});
  await edit('e2_docks',{localName:'地下街3F・荷揚げ場',links:[market],shop:true,shopKind:'equipment',
    description:'配達屋の辻から低い通路を抜けた先で、鉄鉤組の荷役が交代で巻上機を回している。武具屋の店先には、短剣をぎっしり立てた古い石の水鉢がある。'});
  await edit(drain,{localName:'地下街4F・排水回廊',parent:market,quests:true,dungeons:gates[2][1],
    description:'帰還者の深淵の依頼をここで受ける。篝火迷宮4Fと地下水道4Fに通じる。水道側の水密扉は地下水道3Fか5Fで排水すると開く。'});
  // The two field stories have their own walkable districts, separate from free exploration.
  await edit('e2_q193_district',{parent:root,localName:'祈りの届かない谷・依頼先'});
  await edit('e2_q194_district',{parent:market,localName:'巨獣上の移動集落・依頼先'});
  buildCathedral(bundle,baseDungeons.region_1.art);
  travel.routes.push(
    {id:'cathedral_square',name:'篝火広場へ戻る',departureLabel:'水礼大聖堂へ（地下街方面）',a:town(square.id),b:cathedralPoint(1,1,1,'east')},
    {id:'cathedral_crossing',name:'地下街2F・配達屋の辻へ',departureLabel:'水礼大聖堂 地下2Fへ',a:cathedralPoint(2,1,3,'east'),b:town(root)},
    {id:'cathedral_market',name:'地下街3F・赤壺の市場へ',departureLabel:'水礼大聖堂 地下3Fへ',a:cathedralPoint(3,3,3,'east'),b:town(market)},
    {id:'kagaribi_surface',name:'篝火広場へ戻る',departureLabel:'篝火の迷宮 1Fへ',a:point('kagaribi','kagaribi_f1',1,1,'east'),b:town(square.id),exitObject:{map:'kagaribi_f1',id:'exit'}},
    {id:'undercity_fire',name:'地下街4F・排水回廊へ',departureLabel:'篝火の迷宮 4F・交差路へ',a:point('kagaribi','kagaribi_crossroads',15,5,'west'),b:town(drain)},
    {id:'undercity_water',blockedReason:'地下水道4Fは水没している。地下水道3Fか5Fの操作盤で排水すると通れる。',name:'地下街4F・排水回廊へ',departureLabel:'灯守の地下水道 4F・排水支路へ',a:point('region_1','region_1_canal_b',9,5,'west'),b:town(drain)}
  );
}
