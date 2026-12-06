// Equipment definitions stay item IDs; physical copies have stable identities and statuses.
export const freshGear=()=>({next:1,items:{},bag:{},equipped:{},startingEquipmentApplied:true});
function createGearCopy(gear,item){
 const id=`gear_${gear.next++}`;
 gear.items[id]={item,salt:0};
 return id;
}
export function createEquippedCopy(state,actor,slot,item){
 const slots=state.gear.equipped[actor]??={};
 slots[slot]=createGearCopy(state.gear,item);
}
export function initialActorEquipment(data,state,actor){
 const equipment={};
 for(const item of actor.initialEquipment??[]){
   const slot=data.items[item].slot;
   createEquippedCopy(state,actor.id,slot,item);
   equipment[slot]=item;
 }
 return equipment;
}
export function addGear(state,item,count){
 const g=state.gear,bag=g.bag[item]??=[];
 if(count>0)for(let i=0;i<count;i++)bag.push(createGearCopy(g,item));
 else for(let i=0;i<-count;i++){const shared=bag.findIndex(id=>!g.items[id].holder),personal=state.members.map(actor=>bag.findIndex(id=>g.items[id].holder===actor)).find(at=>at>=0);const [id]=bag.splice(shared<0?(personal??bag.length-1):shared,1);if(!id)throw Error('装備個体の所持数が一致しません');delete g.items[id];}
}
export function equipGear(state,actor,slot,item,holder){
 const g=state.gear,bag=g.bag[item]??[];if(!bag.length)throw Error('装備個体がありません');
 bag.sort((a,b)=>g.items[a].salt-g.items[b].salt);const index=bag.findIndex(id=>holder===undefined||(g.items[id].holder??'shared')===holder);
 if(index<0)throw Error('選んだ持ち主の装備個体がありません');
 const [next]=bag.splice(index,1),slots=g.equipped[actor]??={};delete g.items[next].holder;
 if(slots[slot]){const old=slots[slot];(g.bag[g.items[old].item]??=[]).push(old);if(state.members.includes(actor))g.items[old].holder=actor;}
 slots[slot]=next;
}
export function unequipGear(state,actor,slot){
 const g=state.gear,id=g.equipped[actor]?.[slot];if(!id)return;
 (g.bag[g.items[id].item]??=[]).push(id);delete g.equipped[actor][slot];
 if(state.members.includes(actor))g.items[id].holder=actor;
}
export function destroyGear(state,id){
 const g=state.gear,copy=g.items[id];if(!copy)return;
 const bag=g.bag[copy.item]??[],at=bag.indexOf(id);
 if(at>=0){bag.splice(at,1);state.inventory[copy.item]--;}
 else for(const [actor,slots] of Object.entries(g.equipped))for(const [slot,key] of Object.entries(slots))if(key===id){delete slots[slot];delete state.actors[actor].equipment[slot];}
 delete g.items[id];
}
export function gearErrors(data,state){
 const g=state.gear;if(!g||!Number.isSafeInteger(g.next)||g.next<1||!g.items||!g.bag||!g.equipped)return ['装備個体の保存がありません'];
 if(g.startingEquipmentApplied!==undefined&&g.startingEquipmentApplied!==true)return ['初期装備の配布状態が不正です'];
 const errors=[],seen=new Set(),check=(id,item)=>{if(seen.has(id)||!g.items[id]||g.items[id].item!==item)errors.push('装備個体の所在・種類が不一致です');seen.add(id);};
 for(const [item,list] of Object.entries(g.bag)){if(!data.items[item]?.slot||!Array.isArray(list)){errors.push('装備袋が不正です');continue;}if(list.length!==(state.inventory[item]??0))errors.push('装備袋の個数が不一致です');for(const id of list)check(id,item);}
 for(const [item,n] of Object.entries(state.inventory))if(data.items[item]?.slot&&(g.bag[item]?.length??0)!==n)errors.push('装備袋が不足しています');
 for(const [actor,a] of Object.entries(state.actors))for(const [slot,item] of Object.entries(a.equipment)){const id=g.equipped[actor]?.[slot];check(id,item);if(g.items[id]?.holder!==undefined)errors.push('装備中の品物が持ち物にも存在します');}
 for(const [actor,slots] of Object.entries(g.equipped))for(const slot of Object.keys(slots))if(!state.actors[actor]?.equipment[slot])errors.push('所在不明の装備です');
 for(const enemy of Array.isArray(state.battle?.enemies)?state.battle.enemies:[]){
   const piece=enemy?.monsterKit?.piece;
   if(piece?.copy)check(piece.copy,piece.item);
 }
 for(const [id,c] of Object.entries(g.items))if(!/^gear_[1-9]\d*$/.test(id)||Number(id.slice(5))>=g.next||!data.items[c.item]?.slot||!Number.isSafeInteger(c.salt)||c.salt<0||c.salt>1e9||c.wax!==undefined&&c.wax!==true||!seen.has(id))errors.push('装備個体・塩状態が不正です');
 for(const c of Object.values(g.items))if(c.holder!==undefined&&!state.members.includes(c.holder))errors.push('装備の保持者が不正です');
 return errors;
}
