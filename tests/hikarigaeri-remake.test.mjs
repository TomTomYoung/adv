import * as granary from './q009-helpers.mjs';
import * as wagon from './q111-world-helpers.mjs';
import {choose as chooseOnRoad,depart as departOnRoad} from './world-route-helpers.mjs';
import {storyBackdrops} from '../src/core/world.js';
import {ready as salomeGame,go as visitSalome} from './library-helpers.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {data,newGame,goWorldLocation} from './helpers.mjs';
import {border,go as visitWorldPlace} from './oddland-helpers.mjs';
import {loadContent} from '../src/core/loader.js';
import {projectGame} from '../src/application/projection.js';
import {restoreGame} from '../src/application/restore.js';
import {MAP_ASSETS,mapAssetPath} from '../src/view/minimap.js';

const bytes=file=>readFile(new URL('../'+file,import.meta.url));
const read=async file=>JSON.parse(await bytes(file));
const digest=async file=>createHash('sha256').update(await bytes(file)).digest('hex');
const {entries:town}=await read('assets/source/world-locations/hikarigaeri-2026-12-13.json');
const {entries:posts}=await read('assets/source/world-locations/watchposts-2026-12-13.json');
const {entries:districts}=await read('assets/source/world-locations/canals-2026-12-13.json');
const {entries:firstSites,variants:firstVariants}=await read('assets/source/world-locations/canal-interiors-2026-12-16.json');
const {entries:lastSites,variants:lastVariants}=await read('assets/source/world-locations/canal-quarters-2026-12-16.json');
const canalSites=[...firstSites,...lastSites],variants=[...firstVariants,...lastVariants];
const {entries:companionSites}=await read('assets/source/world-locations/companion-scenes-2026-12-16.json');
const {entries:plateauSites}=await read('assets/source/world-locations/pilgrim-plateau-2026-12-16.json');
const {entries:oddlandSites,variants:oddlandVariants}=await read('assets/source/world-locations/oddland-stops-2026-12-16.json');
const {entries:royalSites,variants:royalVariants}=await read('assets/source/world-locations/royal-harbor-2026-12-16.json');
const {entries:salomeSites,variants:salomeVariants}=await read('assets/source/world-locations/salome-2026-12-17.json');
const {entries:passSites}=await read('assets/source/world-locations/mine-and-passes-2026-12-17.json');
const {entries:returnSites}=await read('assets/source/world-locations/return-roads-2026-12-17.json');
const art=[...town,...posts,...districts,...canalSites,...variants,...companionSites,...plateauSites,...oddlandSites,...oddlandVariants,...royalSites,...royalVariants,...salomeSites,...salomeVariants,...passSites,...returnSites];
const {entries:archive}=await read('assets/legacy/2026-12-13/manifest.json');
const locations=await read('config/locations.json');
const second=await loadContent(read,{edition:'e2'});
const townFormer={
  square:'square',shop:'shop',equipment_shop:'shop',skill_shop:'guild',guild:'guild',
  tavern:'tavern',medical:'medical',medical_specimens:'specimens',insurance:'insurance'
};

const former={
  ...Object.fromEntries(Object.entries(townFormer).map(([key,old])=>['hikarigaeri_'+key,old])),
  waterway_checkpoint:'checkpoint',waterway_checkpoint_holding:'checkpoint',kagaribi_post:'checkpoint',
  hikarigaeri_pass_registry:'insurance',hikarigaeri_lamplighter_post:'lamplighter_post',
  hikarigaeri_tavern_cistern:'tavern_cistern',hikarigaeri_waterwatch:'waterwatch'
};

const districtFormer={
  e2_sakashita:'square',e2_wharf:'square',e2_road:'square',e2_canal_quarter:'square',
  e2_rat_lane:'square',e2_cart_surface:'checkpoint',e2_ferry_landing:'square',
  library_dancer:'guild',library_flower_rest:'guild',
  e2_canal_locksmith:'shop',e2_canal_bell_square:'square',e2_canal_kitchens:'tavern',
  e2_canal_fountain_square:'square',e2_canal_bridgehead:'square',e2_canal_night_market:'square',
  e2_canal_mora_inn:'tavern',e2_canal_cat_market:'shop',e2_canal_forge:'shop',e2_canal_festival:'square'
};

const canalFormer={
  e2_q101_counter:'shop',e2_q101_door:'square',e2_q101_bench:'shop',
  e2_q102_tower:'square',e2_q102_parlor:'square',e2_q102_inn:'tavern',e2_q102_board:'square',e2_q102_lane:'square',
  e2_q103_pot:'tavern',e2_q103_inn:'tavern',e2_q103_bench:'square',e2_q103_kitchen:'tavern',
  e2_q104_stall:'shop',e2_q104_fountain:'square',e2_q104_window:'square',
  e2_q105_hall:'tavern',e2_q105_bridge:'square',e2_q105_shop:'shop',e2_q105_bank:'square',e2_q105_cart:'square',
  e2_q106_bakery:'shop',e2_q106_alley:'square',e2_q106_door:'square',e2_q106_table:'tavern',
  e2_q107_desk:'tavern',e2_q107_dining:'tavern',e2_q107_door:'square',e2_q107_room:'tavern',
  e2_q108_stall:'shop',e2_q108_feeder:'shop',e2_q108_warehouse:'square',
  e2_q109_yard:'square',e2_q109_forge:'shop',e2_q109_bench:'shop',e2_q109_counter:'shop',
  e2_q110_fitting:'tavern',e2_q110_desk:'shop',e2_q110_lane:'square',e2_q110_square:'square'
};

const companionFormer={
  e2_admin:'square',e2_underground:'square',e2_docks:'square',e2_market:'square',e2_culvert:'square',
  e2_settlement:'square',e2_levee:'square',e2_chapel:'square',e2_grove:'square',
  e2_rescue:'square',e2_watch:'square',e2_herbs:'square',e2_garden:'square',
  e2_archive:'specimens',e2_stacks:'specimens',e2_workshop:'specimens',e2_relic:'specimens',e2_storage:'square'
};
const plateauFormer={
  pilgrim_board:'guild',pilgrim_guesthouse:'tavern',pilgrim_meeting:'guild',
  pilgrim_first:'tavern',pilgrim_second:'tavern',pilgrim_third:'tavern',
  pilgrim_union:'guild',pilgrim_master:'guild',pilgrim_parcel_owner:'guild',
  pilgrim_workshop:'guild',pilgrim_archive:'guild',pilgrim_rescue:'guild',
  oddland_plateau_inn:'tavern',oddland_plateau_clinic:'medical',oddland_plateau_supply:'shop',
  oddland_plateau_equipment_shop:'shop',oddland_plateau_skills:'guild'
};
const oddlandFormer={
  oddland_inn:'tavern',oddland_clinic:'medical',oddland_supply:'shop',oddland_equipment_shop:'shop',
  oddland_skill_shop:'guild',oddland_board:'guild',oddland_cart_yard:'square',oddland_canteen:'tavern',
  oddland_cobbler:'shop',oddland_registry:'guild',oddland_warehouse:'shop',oddland_annex:'tavern',oddland_oil_yard:'shop',
  oddland_market_inn:'tavern',oddland_market_clinic:'medical',oddland_market_supply:'shop',
  oddland_market_equipment_shop:'shop',oddland_market_skills:'guild',
  oddland_village_inn:'tavern',oddland_village_clinic:'medical',oddland_village_supply:'shop',
  oddland_village_equipment_shop:'shop',oddland_village_skills:'guild'
};
const royalFormer={
  royal_board:'guild',royal_harbor:'square',royal_rescue:'guild',royal_exhibit:'guild',
  royal_witness:'guild',royal_archive:'guild',royal_bay:'square',royal_fishers:'guild',
  royal_refuge:'square',royal_lender:'guild',royal_hall:'guild',royal_shipyard:'guild',
  royal_lockshop:'guild',royal_vault:'guild',royal_lamp:'guild',royal_other_lamp:'guild',
  royal_sender:'guild',royal_recipient:'guild',observatory_notice:'guild',observatory_platform:'square',
  observatory_vendor:'guild',observatory_calendar:'guild',observatory_archive:'guild',observatory_workshop:'guild',
  observatory_haku:'guild',observatory_family:'guild',observatory_families:'guild',observatory_relief:'guild',
  observatory_muster:'guild',observatory_home:'guild',observatory_room:'guild',observatory_backroom:'guild',
  observatory_lodging:'guild',library_other_record:'guild'
};
const salomeFormer={
  salome_inn:'tavern',salome_clinic:'medical',salome_supply:'shop',salome_equipment_shop:'shop',
  salome_skills:'guild',salome_board:'guild',library_registry:'guild',library_clock:'square',
  library_market:'square',library_review:'guild',library_council:'guild',library_deposit:'guild',
  library_copy_room:'guild',library_warehouse:'guild',library_home_record:'guild',library_joint:'guild',
  library_laundry:'guild',library_stage:'square',library_buyer:'guild',library_tailor:'guild',
  library_spirits:'guild',library_rehearsal:'guild',library_garden_home:'guild',library_garden:'square',
  library_post:'guild',library_auction:'guild',machine_registry:'guild',machine_parts:'guild',
  machine_clinic:'guild',machine_hammer:'guild',machine_needle:'guild',machine_shoes:'guild',
  machine_home:'guild',machine_lui:'guild',machine_mother:'guild',machine_tera:'guild',
  machine_hut:'guild',machine_mirror:'guild',machine_family:'guild',machine_morning:'guild',
  machine_scripts:'guild'
};
const passFormer={
  e2_voice_port:'tavern',e2_voice_booth:'checkpoint',e2_rat_granary:'shop',e2_rat_store:'shop',
  e2_cart_clinic:'medical',e2_cart_home:'square',e2_pillar_archive:'medical',e2_pillar_records:'checkpoint',
  e2_pillar_families:'square',e2_pillar_display:'square',e2_two_graves_cemetery:'square',e2_q115_district:'square',
  e2_q115_gate:'square',e2_q115_alley:'square',e2_q115_market:'square',e2_q115_kitchen:'tavern',
  e2_q115_port:'square',e2_q111_depot:'shop',e2_q111_road:'square',e2_q111_ferry:'square',
  e2_q111_gate:'square',e2_q111_workshop:'shop',e2_q111_village:'square',e2_q113_inn:'tavern',
  e2_q113_lookout:'square',e2_q113_post:'square',e2_q113_pass:'square',e2_q113_freight:'shop',
  e2_q113_bed:'square',e2_q113_home:'square',e2_crown_registry:'guild',e2_crown_archive:'guild',
  e2_wagon_pass:'square',e2_snow_road:'square'
};
const returnFormer=Object.fromEntries(returnSites.map(site=>[site.id,'square']));
const secondOnly={...districtFormer,...canalFormer,...companionFormer,...plateauFormer,...oddlandFormer,...royalFormer,...salomeFormer,...passFormer,...returnFormer};

test('all second-edition town backgrounds are unique and district introductions differ from their stops',async()=>{
  const {files:shippedBackgrounds}=await read('assets/manifest.json');
  const locations=Object.values(second.locations);
  const files=locations.map(site=>second.assets.images[site.background]);
  assert.equal(returnSites.length,185);
  assert.equal(locations.length,432);
  assert.ok(files.every(Boolean));
  assert.equal(new Set(files).size,locations.length);
  const images=new Map(shippedBackgrounds.map(entry=>[entry.file,entry.sha256]));
  const hashes=files.map(path=>images.get(path));
  assert.ok(hashes.every(Boolean));
  assert.equal(new Set(hashes).size,locations.length);
  for(const {id} of returnSites){
    const site=second.locations[id];
    assert.ok(site.description?.trim(),id);
    if(id.endsWith('_district')){
      const stops=locations.filter(stop=>stop.parent===id);
      assert.ok(stops.length,id);
      for(const stop of stops)assert.notEqual(site.description,stop.description,id);
    }
  }
});

test('the plateau and its 17 facilities have distinct views and each town has its own five service backgrounds',()=>{
  const sites=Object.values(second.locations).filter(l=>l.parent==='oddland_plateau');
  assert.deepEqual(sites.map(l=>l.id).sort(),Object.keys(plateauFormer).sort());
  const paths=[second.locations.oddland_plateau,...sites].map(l=>second.assets.images[l.background]);
  assert.ok(paths.every(Boolean));
  assert.equal(new Set(paths).size,paths.length);
  const services=Object.values(second.worldTravel.settlements).filter(s=>s.country==='oddland');
  for(const field of ['shopLocation','equipmentShopLocation','skillShopLocation']){
    const ids=services.map(s=>s[field]);
    assert.ok(ids.length>=4);
    assert.equal(new Set(ids.map(id=>second.locations[id].background)).size,ids.length);
  }
  const all=['oddland_border','oddland_market','oddland_plateau','oddland_village',...Object.keys(plateauFormer),...Object.keys(oddlandFormer)];
  assert.equal(new Set(all.map(id=>second.assets.images[second.locations[id].background])).size,44);
});

test('all companion locations have distinct final artwork including the existing stagecoach stop and Salome gate',async()=>{
  const {locations}=await read('data/scenario-editions/e2/companions.json');
  const ids=Object.keys(locations);
  assert.deepEqual(ids.sort(),[...Object.keys(companionFormer),'e2_road','e2_academy'].sort());
  assert.equal(second.locations.e2_road.background,'location_e2_road');
  assert.equal(second.locations.e2_academy.background,'location_salome_gate');
  const paths=ids.map(id=>second.assets.images[second.locations[id].background]);
  assert.ok(paths.every(Boolean));
  assert.equal(new Set(paths).size,ids.length);
});

for(const content of [data,second]){
  const expectedArt=content===data?former:{...former,...secondOnly};
  test(content.scenarioEdition+' shows all '+Object.keys(expectedArt).length+' dedicated backgrounds on arrival and when resuming a pre-remake save',()=>{
    for(const [id,old] of Object.entries(expectedArt)){
      const inOddland=Object.hasOwn(plateauFormer,id)||Object.hasOwn(oddlandFormer,id)||Object.hasOwn(royalFormer,id);
      const inSalome=Object.hasOwn(salomeFormer,id);
      const game=inSalome?salomeGame():inOddland?border():newGame(81,content),expected='assets/images/locations/'+id+'.webp';
      // The Oddland road starts beyond the border, reached through the first dungeon.
      if(inSalome)visitSalome(game,{kind:'town',location:id});
      else if(inOddland||Object.hasOwn(companionFormer,id))visitWorldPlace(game,{kind:'town',location:id});
      else goWorldLocation(game,id);
      assert.equal(projectGame(game).town.background,expected);
      const save=JSON.parse(game.save());
      save.state.presentation.background='location_'+old;
      const {engine,restarted}=restoreGame(content,JSON.stringify(save));
      assert.equal(restarted,false);
      assert.equal(engine.state.townLocation,id);
      assert.equal(projectGame(engine).town.background,expected);
      assert.equal(content.assets.images['location_'+old],'assets/images/locations/'+old+'.webp');
    }
  });
}

test('town artwork matches its source, authoring data and deployed files',async()=>{
  assert.deepEqual([...town,...posts].map(e=>e.id).sort(),Object.keys(former).sort());
  assert.deepEqual(districts.map(e=>e.id).sort(),Object.keys(districtFormer).sort());
  assert.deepEqual(canalSites.map(e=>e.id).sort(),Object.keys(canalFormer).sort());
  assert.deepEqual(companionSites.map(e=>e.id).sort(),Object.keys(companionFormer).sort());
  assert.deepEqual(plateauSites.map(e=>e.id).sort(),Object.keys(plateauFormer).sort());
  assert.deepEqual(oddlandSites.map(e=>e.id).sort(),Object.keys(oddlandFormer).sort());
  assert.deepEqual(oddlandVariants.map(e=>e.id),['oddland_annex_ready']);
  assert.deepEqual(royalSites.map(e=>e.id).sort(),Object.keys(royalFormer).sort());
  assert.deepEqual(royalVariants.map(e=>e.id),['royal_lamp_lit']);
  assert.deepEqual(passSites.map(e=>e.id).sort(),Object.keys(passFormer).sort());
  assert.deepEqual(salomeSites.map(e=>e.id).sort(),Object.keys(salomeFormer).sort());
  assert.deepEqual(salomeVariants.map(e=>e.id),['library_garden_half','library_garden_open','machine_morning_empty','machine_morning_letter']);
  assert.equal(new Set(art.map(e=>e.sha256)).size,art.length);
  for(const entry of art){
    assert.equal(entry.asset,'location_'+entry.id);
    assert.deepEqual([entry.width,entry.height],[1536,1024]);
    if(entry.location){
      const site=second.locations[entry.location];
      assert.ok(storyBackdrops(site).some(v=>v.asset===entry.asset),entry.id);
      assert.equal(data.assets.images[site.background],entry.reference);
      assert.equal(data.locations[entry.location],undefined);
    }else if(Object.hasOwn(secondOnly,entry.id)){
      assert.equal(data.locations[entry.id],undefined);
      assert.equal(second.locations[entry.id].background,entry.asset);
      assert.equal(second.locations[entry.id].name,entry.name);
    }else assert.equal(locations[entry.id].background,entry.asset);
    assert.equal(data.assets.images[entry.asset],entry.file);
    assert.ok(entry.promptEnglish && entry.promptJapanese);
    assert.equal(await digest(entry.source),entry.sourceSha256,entry.source);
    assert.equal(await digest(entry.file),entry.sha256,entry.file);
  }
});

test('legacy originals are intact, excluded from gameplay and linked to all replacements in both directions',async()=>{
  const runtime=await read('runtime.json');
  const catalog=new Map((await read('asset-library/catalog.json')).items.map(row=>[row.path,row]));
  assert.equal(catalog.get('assets/images/locations/e2_q125_district.webp').name,'角獣の斜面・入口・背景');
  assert.equal(catalog.get('assets/images/locations/e2_q125_after.webp').name,'角獣の斜面・現場・背景');
  const current=new Set([...art.map(e=>e.file),...MAP_ASSETS.map(mapAssetPath)]);
  const shipped=new Map((await read('assets/manifest.json')).files.map(entry=>[entry.file,entry.sha256]));
  assert.equal(archive.length,29);
  for(const old of archive){
    assert.equal(await digest(old.file),old.sha256,old.file);
    assert.ok(!runtime.files[old.file]);
    const row=catalog.get(old.file);
    assert.equal(row.state,'レガシー');
    assert.deepEqual(row.successors,old.current.map(item=>item.file));
    for(const item of old.current){
      assert.ok(current.delete(item.file),item.file);
      assert.equal(catalog.get(item.file).previous,old.file);
      assert.ok(runtime.files[item.file],item.file);
      const hash=await digest(item.file);
      assert.notEqual(hash,old.sha256,item.file);
      assert.equal(hash,shipped.get(item.file),item.file);
      if(item.location){
        const district=item.edition==='e2',content=district?second:data;
        assert.equal(item.formerAsset,'location_'+(district?secondOnly:former)[item.location]);
        assert.equal(data.assets.images[item.formerAsset],old.original);
        const site=content.locations[item.location];
        const variant=storyBackdrops(site).find(v=>content.assets.images[v.asset]===item.file);
        if(item.storyFlag)assert.equal(variant.flag,item.storyFlag);
        if(item.afterAnyAction)assert.deepEqual(variant.afterAnyAction,item.afterAnyAction);
        if(item.duringScene)assert.equal(variant.duringScene,item.duringScene);
        if(item.anyOf)assert.deepEqual(variant.anyOf,item.anyOf);
        const replacement=item.storyFlag||item.afterAnyAction?variant.asset:site.background;
        assert.equal(content.assets.images[replacement],item.file);
      }else assert.equal(item.file,old.original);
    }
  }
  assert.equal(current.size,0);
});

test('a battle resumed in the granary or on the pass uses the current town art without rewriting the save',()=>{
  const rats=granary.ready();
  granary.choose(rats,'hunt');granary.depart(rats,'hunt');
  const cart=wagon.ready('q111');
  chooseOnRoad(cart,'q111','flag');departOnRoad(cart,'fight');
  for(const [game,id,former] of [[rats,'e2_rat_granary','location_shop'],[cart,'e2_q111_road','location_square']]){
    const old=JSON.parse(game.save());
    old.state.presentation.background=former;
    const {engine,restarted}=restoreGame(game.data,JSON.stringify(old));
    assert.equal(restarted,false);
    const projected=projectGame(engine);
    assert.equal(projected.town.id,id);
    assert.equal(projected.battle.background,'assets/images/locations/'+id+'.webp');
    assert.equal(projected.battle.background,projected.town.background);
    assert.deepEqual(JSON.parse(engine.save()),old);
  }
});

test('a pre-relocation battle in the mine keeps the dungeon artwork',()=>{
  const game=wagon.ready('q111',{old:true});
  departOnRoad(game,'flag');
  const loaded=wagon.migrated(game),model=projectGame(loaded);
  assert.equal(model.town,null);
  assert.ok(model.dungeon);
  assert.equal(model.battle.background,loaded.data.assets.images[loaded.state.presentation.background]);
});
