import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {data,goTownLocation,newGame} from './helpers.mjs';
import {loadContent} from '../src/core/loader.js';
import {projectGame} from '../src/application/projection.js';
import {restoreGame} from '../src/application/restore.js';

const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8').then(JSON.parse);
const second=await loadContent(read,{edition:'e2'});
const sites={tavern_cistern:'tavern',waterwatch:'square',lamplighter_post:'guild'};

for(const content of [data,second]){
  for(const [site,former] of Object.entries(sites)){
    test(content.scenarioEdition+' '+site+' displays its own background on arrival, old save and reentry',()=>{
      const game=newGame(81,content),id='hikarigaeri_'+site;
      const expected='assets/images/locations/'+id+'.webp';
      goTownLocation(game,id);
      assert.equal(projectGame(game).town.background,expected);
      const parent=content.locations[id].parent;
      assert.notEqual(content.locations[parent].background,content.locations[id].background);

      // Saves from before these rooms were painted contain their old shared background.
      const old=JSON.parse(game.save());
      old.state.presentation.background='location_'+former;
      const {engine,restarted}=restoreGame(content,JSON.stringify(old));
      assert.equal(restarted,false);
      assert.equal(engine.state.townLocation,id);
      assert.equal(projectGame(engine).town.background,expected);

      assert.ok(engine.dispatch({type:'location.move',id:parent}));
      assert.equal(projectGame(engine).town.background,content.assets.images[content.locations[parent].background]);
      assert.ok(engine.dispatch({type:'location.move',id}));
      assert.equal(projectGame(engine).town.background,expected);
    });
  }
}

test('the first dedicated Hikarigaeri images match their source records and legacy copies',async()=>{
  const {entries}=await read('assets/source/world-locations/hikarigaeri-2026-12-12.json');
  assert.deepEqual(entries.map(e=>e.id).sort(),Object.keys(sites).map(id=>'hikarigaeri_'+id).sort());
  const archive=await read('assets/legacy/2026-12-13/manifest.json');
  for(const e of entries){
    const old=archive.entries.find(entry=>entry.original===e.file);
    assert.equal(old.sha256,e.sha256);
    assert.deepEqual(old.current,[{file:data.assets.images[data.locations[e.id].background],location:e.id,formerAsset:e.asset}]);
    assert.equal(data.assets.images[e.asset],e.file);
    assert.ok(e.promptEnglish && e.promptJapanese);
    for(const [path,digest] of [[e.source,e.sourceSha256],[e.file,e.sha256]]){
      const bytes=await readFile(new URL('../'+path,import.meta.url));
      assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,path);
    }
  }
});
