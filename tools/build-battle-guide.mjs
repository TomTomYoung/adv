import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {loadContent} from '../src/core/loader.js';
import {battleRuleEntries} from '../src/application/battle-rulesets.js';

// Identical performance rows are common across abilities, levels and opponents.
function packCategory(entries){
  const rows=[],index=new Map();
  function rowNumber({label,classic,frontline}){
    const cells=classic===frontline?[label,classic]:[label,classic,frontline];
    const key=JSON.stringify(cells);
    if(!index.has(key)){index.set(key,rows.length);rows.push(cells);}
    return index.get(key);
  }
  const records=entries.map(({groups,...entry})=>({
    ...entry,groups:groups.map(group=>[group.title,group.rows.map(rowNumber)])
  }));
  return JSON.stringify({rows,entries:records})+'\n';
}

export async function buildBattleGuide({base,check}){
  const directory=path.join(base,'doc/battle/catalog');
  const read=async file=>JSON.parse(await fs.readFile(path.join(base,file),'utf8'));
  const catalog=await read('data/scenario-editions.json');
  const files=new Map(),editions={},ids={};
  for(const edition of Object.keys(catalog.editions)){
    const entries=battleRuleEntries(await loadContent(read,{edition}));
    const categories=Map.groupBy(entries,entry=>entry.category);
    const routes={};
    for(const [kind,category] of categories){
      const content=packCategory(category);
      // Reuse the same URL and browser cache when editions have identical data.
      const common=kind+'.json';
      const file=files.has(common)&&files.get(common)!==content?kind+'-'+edition+'.json':common;
      files.set(file,content);
      const version=createHash('sha256').update(content).digest('hex').slice(0,16);
      routes[kind]=file+'?v='+version;
      ids[file]=category.map(entry=>entry.id);
    }
    editions[edition]=routes;
  }
  files.set('index.json',JSON.stringify({editions,ids})+'\n');
  if(!check)await fs.mkdir(directory,{recursive:true});
  for(const [file,content] of files){
    const dest=path.join(directory,file);
    if(await fs.readFile(dest,'utf8').catch(err=>{if(err.code!=='ENOENT')throw err;})===content)continue;
    if(check)throw Error('性能表の配信データが古くなっています: '+file+' (npm run build:runtime)');
    await fs.writeFile(dest,content);
  }
  for(const file of await fs.readdir(directory)){
    if(!file.endsWith('.json')||files.has(file))continue;
    if(check)throw Error('未使用の性能表の配信データ: '+file);
    await fs.unlink(path.join(directory,file));
  }
}
