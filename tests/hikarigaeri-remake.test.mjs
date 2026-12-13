import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {data,newGame,goTownLocation} from './helpers.mjs';
import {loadContent} from '../src/core/loader.js';
import {projectGame} from '../src/application/projection.js';
import {restoreGame} from '../src/application/restore.js';
import {MAP_ASSETS,mapAssetPath} from '../src/view/minimap.js';

const bytes=file=>readFile(new URL('../'+file,import.meta.url));
const read=async file=>JSON.parse(await bytes(file));
const digest=async file=>createHash('sha256').update(await bytes(file)).digest('hex');
const {entries:art}=await read('assets/source/world-locations/hikarigaeri-2026-12-13.json');
const {entries:archive}=await read('assets/legacy/2026-12-13/manifest.json');
const locations=await read('config/locations.json');
const second=await loadContent(read,{edition:'e2'});
const former={
  square:'square',shop:'shop',equipment_shop:'shop',skill_shop:'guild',guild:'guild',
  tavern:'tavern',medical:'medical',medical_specimens:'specimens',insurance:'insurance'
};

for(const content of [data,second]){
  test(content.scenarioEdition+' shows all nine dedicated backgrounds on arrival and when resuming a shared-art save',()=>{
    for(const [site,old] of Object.entries(former)){
      const game=newGame(81,content),id='hikarigaeri_'+site,expected='assets/images/locations/'+id+'.webp';
      goTownLocation(game,id);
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
  assert.deepEqual(art.map(e=>e.id).sort(),Object.keys(former).map(k=>'hikarigaeri_'+k).sort());
  assert.equal(new Set(art.map(e=>e.sha256)).size,art.length);
  for(const entry of art){
    assert.equal(locations[entry.id].background,entry.asset);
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
  assert.equal(archive.length,25);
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
        assert.equal(data.assets.images[item.formerAsset],old.original);
        assert.equal(data.assets.images[data.locations[item.location].background],item.file);
      }else assert.equal(item.file,old.original);
    }
  }
  assert.equal(current.size,0);
});
