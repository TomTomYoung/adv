const directory=new URL('../doc/battle/catalog/',import.meta.url);

export function unpackCategory({rows,entries}){
  const values=rows.map(([label,classic,frontline=classic])=>({label,classic,frontline}));
  return entries.map(({groups,...entry})=>({
    ...entry,groups:groups.map(([title,indices])=>({title,rows:indices.map(i=>values[i])}))
  }));
}

async function read(file){
  const response=await fetch(new URL(file,directory));
  if(!response.ok)throw Error('性能表を読み込めませんでした（'+response.status+'）。');
  return response.json();
}

export function battleGuideCatalog(mode){
  const cache=new Map();
  function cached(key,load){
    if(!cache.has(key))cache.set(key,load().catch(error=>{cache.delete(key);throw error;}));
    return cache.get(key);
  }
  return async (edition,kind,id)=>{
    const index=await cached('index.json',()=>read('index.json'));
    const routes=index.editions[edition];
    let file=routes[kind==='equipment'?'item':kind];
    if(id){
      for(const url of Object.values(routes)){
        if(index.ids[url.split('?')[0]].includes(id)){file=url;break;}
      }
    }
    return cached(file,async()=>{
      const entries=unpackCategory(await read(file));
      for(const entry of entries){
        const fields=[entry.name,entry.detail,entry.id];
        for(const group of entry.groups)for(const row of group.rows){
          fields.push(row.label,mode==='compare'?row.classic:row[mode]);
          if(mode==='compare')fields.push(row.frontline);
        }
        entry.search=fields.join(' ').toLowerCase();
      }
      return entries;
    });
  };
}
