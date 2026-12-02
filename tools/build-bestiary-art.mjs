import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

export async function buildBestiaryArt(root=path.resolve(import.meta.dirname,'..')){
  const read=async file=>JSON.parse(await fs.readFile(path.join(root,file),'utf8'));
  const write=(file,data)=>fs.writeFile(path.join(root,file),JSON.stringify(data,null,2)+'\n');
  const {subjects}=await read('assets/source/monsters/bestiary-art.json');
  const enemies=await read('data/enemies.json'),assets=await read('data/assets.json');
  for(const id of Object.keys(subjects)){
    if(!enemies[id])throw Error('画像の割当先がありません '+id);
    const sprite='monster_'+id,file='assets/images/monsters/'+id+'.webp';
    await fs.access(path.join(root,file));
    enemies[id].sprite=sprite;assets.images[sprite]=file;
  }
  await write('data/enemies.json',enemies);await write('data/assets.json',assets);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await buildBestiaryArt();
