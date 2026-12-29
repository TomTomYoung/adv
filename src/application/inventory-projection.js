import {partyLamps,lampActionReason,lampName,hasFlint} from '../core/personal-lights.js';
import {weaponCraftPlan} from '../core/expedition-workshop.js';
import {fieldItemUser} from '../core/status-effects.js';
import {actorStats,canEquip} from '../core/jobs.js';
import {dungeonAbilityReason,dungeonEffectActive} from '../core/dungeons.js';
import {SHARED_BAG,heldCount,purchasePlan,equipmentPlan} from '../core/inventory.js';
import {clone} from '../core/expression.js';
import {townLocation} from '../core/world.js';
import {shopGoods} from '../core/shops.js';

// Shop previews use the normal stat rules, including previous jobs' fractional growth.
// A new copy replaces only its own slot. Never mutate the actor or equip a real copy.
function equipmentPreview(data,state,id,itemId,allowed){
  const actor=state.actors[id],slot=data.items[itemId].slot;
  const equipped=actor.equipment[slot];
  const current=equipped?data.items[equipped].name:'なし';
  const maxLevel=data.system.maxLevel;
  const candidate=allowed?{...actor,equipment:{...actor.equipment,[slot]:itemId}}:actor;
  const stats=next=>actorStats(data,{...state,actors:{...state.actors,[id]:next}},id,false);
  const atCap={...candidate,level:maxLevel,statuses:[]};
  if(data.jobs){
    const history={...actor.growthHistory};
    history[actor.job]=(history[actor.job]??0)+maxLevel-actor.level;
    atCap.growthHistory=history;
  }
  return {current,after:allowed?stats(candidate):null,maxLevel,atCap:stats(atCap)};
}

export function projectInventory(engine){
  const d=engine.data,s=engine.state,busy=Boolean(s.waiting||s.battle);
  const details=(id,count,holder='shared')=>{
    const item=d.items[id];
    if(id==='flint'){
      const actors=holder==='shared'?s.members:[holder],lamps=actors.filter(a=>hasFlint(s,a)).flatMap(actor=>partyLamps(s).map(l=>({actor,lamp:l.id,label:d.actors[actor].name+' → '+lampName(d,l),reason:lampActionReason(d,s,actor,l,'flint')})));
      return {id,count,...clone(item),field:true,lamps,useEnabled:!busy&&s.mode==='dungeon'&&lamps.some(l=>!l.reason),useReason:busy?'会話・戦闘中です。':s.mode!=='dungeon'?'探索中に使えます。':lamps.every(l=>l.reason)?'点灯できる灯具がありません。':'',allowedActors:s.members.slice()};
    }
    const reason=busy?'会話・戦闘が終わってから使えます。':!item.field?'探索や仕掛けで使う品物です。':!dungeonEffectActive(d,s,'item',id)||item.battleSkill&&dungeonAbilityReason(d,s,item.battleSkill,'battle.skill')?'この場所では使用できません。':fieldItemUser(d,s,holder).reason??'';
    return {id,count,...clone(item),useEnabled:!reason,useReason:reason,allowedActors:item.slot?s.members.filter(actor=>canEquip(d,s,actor,id)&&s.actors[actor].hp>0):s.members.slice()};
  };
  const inventory=Object.entries(s.inventory).filter(([,n])=>n>0).map(([id,count])=>details(id,count));
  const inventoryHolders=[SHARED_BAG,...s.members].map(holder=>({id:holder,items:inventory.map(item=>{
    const count=heldCount(d,s,item.id,holder);if(!count)return null;
    return {...details(item.id,count,holder),equipmentTargets:item.slot?s.members.map(actor=>{
      const plan=equipmentPlan(engine,actor,item.id,holder),previous=s.actors[actor].equipment[item.slot];
      return {actor,allowed:canEquip(d,s,actor,item.id),enabled:plan.ok,reason:plan.reason??'',current:previous?d.items[previous].name:'なし'};
    }):[]};
  }).filter(Boolean)}));
  const shop=shopGoods(d,townLocation(d,s)).map(g=>{
    const item=details(g.item,s.inventory[g.item]??0),plan=purchasePlan(engine,g.item);
    const recipe=d.expedition?.workshop?.recipes[g.item],craft=recipe?{price:Math.max(0,recipe.price-(s.firecraft?.coupon?15:0)),materials:Object.entries(recipe.materials).map(([id,count])=>({name:d.items[id].name,count,held:s.inventory[id]??0})),...weaponCraftPlan(d,s,g.item)}:null;
    const recipients=s.members.map(actor=>{
      const equipAllowed=item.slot?canEquip(d,s,actor,g.item):null;
      const equippedCount=Object.values(s.actors[actor].equipment).filter(id=>id===g.item).length;
      const preview=item.slot&&s.mode==='town'&&townLocation(d,s)?.shop?equipmentPreview(d,s,actor,g.item,equipAllowed):null;
      return {actor,equipAllowed,count:heldCount(d,s,g.item,actor),equippedCount,preview};
    });
    return {...item,craft,price:engine.price(g.price),basePrice:g.price,canBuy:plan.ok,reason:plan.reason??'',sharedCount:heldCount(d,s,g.item),recipients};
  });
  return {inventory,inventoryHolders,shop};
}
