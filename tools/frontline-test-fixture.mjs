import {readFile} from 'node:fs/promises';
import path from 'node:path';

// Serve an independently re-enabled release only to the archived browser suites.
export async function readFrontlineFixture(root,file){
  const bytes=await readFile(file);
  if(file!==path.join(root,'data','game.json'))return bytes;
  const game=JSON.parse(bytes);
  game.battle.frontlineEnabled=true;
  return JSON.stringify(game);
}
