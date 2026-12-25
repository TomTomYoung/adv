// Use entrance dungeons, not quest regions or display numbers. In particular,
// the first region contains both the bonfire labyrinth and the sewers.
const firstByDungeon={
  kagaribi:'q001',region_1:'q002',region_2:'q011',region_3:'q021',
  region_4:'q031',region_5:'q041',region_6:'q051',region_7:'q061',
  region_8:'q071',region_9:'q081',region_10:'q091',
  prayerless_valley:'q193',moving_village:'q194'
};

export function questDungeonIds(data,q){
  return [...new Set([
    ...Object.values(q.story?.worldPlaces??{}).filter(p=>p.kind==='dungeon').map(p=>p.dungeon),
    ...(q.events??[]).flatMap(e=>e.points.map(p=>data.maps[p.map]?.dungeon))
  ].filter(id=>data.dungeons[id]))];
}

export function applyQuestReception(data){
  const rules={},travel=data.worldTravel,home=data.locations[data.game.world.townRoot];
  const entrances=new Set(Object.values(data.locations).flatMap(l=>l.dungeons??[]));
  const starters=Object.fromEntries(Object.entries(firstByDungeon).map(([dungeon,id])=>[id,dungeon]));
  for(const q of Object.values(data.quests)){
    // Side maps share the main entrance. The valley and village stories also
    // have older abyss events, but each has its own entrance and first quest.
    const ids=questDungeonIds(data,q).filter(id=>entrances.has(id));
    if(!ids.length)continue;
    const dungeon=starters[q.id]??ids[0],first=firstByDungeon[dungeon];
    if(!data.quests[first]||!ids.includes(dungeon)||(!starters[q.id]&&ids.length>1))
      throw Error(`依頼の受付迷宮を確認してください：${q.id} / ${ids.join(',')}`);
    const req=q.requires;
    // Replace only the old "finish the first quest" check (q201–q210).
    // Regional completion counts and other story prerequisites still apply.
    const replacesCompletion=req?.op==='eq'&&req.left?.ref===`quests.${first}.stage`&&req.right==='completed';
    rules[q.id]={dungeon,first,replacesCompletion};
    if(!travel||home.dungeons.includes(dungeon)||(travel.questSettlements[q.id]??travel.home)!==travel.home)continue;
    // Unassigned requests for remote dungeons use the same local desk as
    // their introduction. Never override an explicitly regional board.
    const desk=data.quests[first].receptionLocations?.[0],owner=travel.dungeonSettlements[dungeon];
    if(!desk||!owner||travel.questSettlements[first]!==owner)
      throw Error(`迷宮の受付が未設定です：${dungeon}`);
    travel.questSettlements[q.id]=owner;
    travel.questDesks[q.id]=desk;
  }
  for(const [dungeon,id] of Object.entries(firstByDungeon)){
    if(rules[id]?.dungeon!==dungeon)throw Error(`最初の依頼が未設定です：${dungeon}`);
  }
  data.questReception=rules;
}

export function questLockReason(engine,q){
  const {data,state}=engine,rule=data.questReception?.[q.id];
  if(rule){
    if(state.quests[q.id].stage!=='available')return '';
    const {first}=rule;
    if(q.id!==first&&state.quests[first].stage==='available'){
      const elsewhere=data.worldTravel?.questSettlements[q.id]!==data.worldTravel?.questSettlements[first];
      const desk=elsewhere?(data.locations[data.quests[first].receptionLocations?.[0]]?.name??'灯番組合')+'で':'';
      return `先に${desk}「${data.quests[first].title}」を受注してください。完了は不要です。`;
    }
    if(rule.replacesCompletion)return '';
  }
  return q.requires&&!engine.value(q.requires)?q.unlockHint||'受注条件を満たしていません。':'';
}
