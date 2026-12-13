import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {data,newGame,goWorldLocation} from './helpers.mjs';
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
const art=[...town,...posts,...districts];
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

for(const content of [data,second]){
  const expectedArt=content===data?former:{...former,...districtFormer};
  test(content.scenarioEdition+' shows all '+Object.keys(expectedArt).length+' dedicated backgrounds on arrival and when resuming a pre-remake save',()=>{
    for(const [id,old] of Object.entries(expectedArt)){
      const game=newGame(81,content),expected='assets/images/locations/'+id+'.webp';
      goWorldLocation(game,id);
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
  assert.equal(new Set(art.map(e=>e.sha256)).size,art.length);
  for(const entry of art){
    assert.equal(entry.asset,'location_'+entry.id);
    assert.deepEqual([entry.width,entry.height],[1536,1024]);
    if(districts.includes(entry)){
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
        assert.equal(item.formerAsset,'location_'+(district?districtFormer:former)[item.location]);
        assert.equal(data.assets.images[item.formerAsset],old.original);
        assert.equal(content.assets.images[content.locations[item.location].background],item.file);
      }else assert.equal(item.file,old.original);
    }
  }
  assert.equal(current.size,0);
});
