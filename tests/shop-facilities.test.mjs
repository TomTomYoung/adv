import test from 'node:test';
import assert from 'node:assert/strict';
import {data,newGame,drain,goTownLocation} from './helpers.mjs';
import {GameEngine} from '../src/core/engine.js';
import {skillPurchasePlan,expeditionDefinitionErrors} from '../src/core/expedition.js';
import {projectGame} from '../src/application/projection.js';
import {validateSave} from '../src/core/save.js';
import {purchasePlan,heldCount} from '../src/core/inventory.js';
import {weaponCraftPlan,capacityUpgradePlan} from '../src/core/expedition-workshop.js';
import {validateContent} from '../src/core/validation.js';
import {data as e2Data,fresh as e2Game,town as goLocal} from './oddland-helpers.mjs';
import {installDOM} from './view-dom.mjs';
import {replaceView} from '../src/view/view-layout.js';

function ready(){
  const g=newGame();g.data=structuredClone(data);delete g.data.quests.q001.story;
  g.accept('q001');g.complete('q001','informed');drain(g);
  g.state.flags.kagaribi={kilnGate:true};g.teleport('kagaribi_relay',1,1,'east');
  assert.ok(g.dispatch({type:'expedition.action',camp:'kagaribi_relay',action:'repair'}));
  assert.ok(g.dispatch({type:'expedition.action',camp:'kagaribi_relay',action:'relay'}));
  assert.ok(g.returnTown());g.state.expedition.gems=1000;g.give('iron_sword',1);
  assert.ok(g.dispatch({type:'equip',actor:'ada',item:'iron_sword'}));
  return g;
}
const purchase={type:'skill.buy',actor:'ada',skill:'exp_row_sweep',level:1};

test('the square connects separate goods, equipment and skill stores with exclusive purchase permissions',()=>{
  const g=ready(),square=projectGame(g);
  const stores=[data.expedition.shopLocation,data.expedition.equipmentShopLocation,data.expedition.skillShopLocation];
  assert.equal(new Set(stores).size,3);
  for(const id of stores)assert.ok(square.town.links.some(l=>l.id===id));
  goTownLocation(g,data.expedition.shopLocation);let model=projectGame(g);
  assert.equal(model.town.shop,true);assert.equal(model.expedition.shop,true);assert.equal(model.expedition.skillShop,false);assert.deepEqual(model.expedition.products,[]);
  const gems=g.state.expedition.gems;assert.equal(g.dispatch(purchase),false);assert.equal(g.state.expedition.gems,gems);
  assert.match(skillPurchasePlan(g.data,g.state,'ada','exp_row_sweep',1).reason,/スキル屋/);
  assert.ok(g.dispatch({type:'buy',item:'potion',actor:'ada'}));
  assert.equal(g.dispatch({type:'buy',item:'iron_sword',actor:'ada'}),false);
  goTownLocation(g,data.expedition.equipmentShopLocation);model=projectGame(g);
  assert.equal(model.town.shop,true);assert.equal(model.town.shopKind,'equipment');assert.equal(model.expedition.shop,false);assert.equal(model.expedition.skillShop,false);
  assert.equal(g.dispatch({type:'buy',item:'potion',actor:'ada'}),false);assert.equal(g.dispatch(purchase),false);
  g.state.gold=1000;assert.ok(g.dispatch({type:'buy',item:'iron_sword',actor:'ada'}));
  goTownLocation(g,data.expedition.skillShopLocation);model=projectGame(g);
  assert.equal(model.town.shop,false);assert.equal(model.expedition.shop,false);assert.equal(model.expedition.skillShop,true);
  assert.equal(model.expedition.products.length,Object.keys(data.expedition.products).length);
  const gold=g.state.gold;
  assert.equal(g.dispatch({type:'buy',item:'potion',actor:'ada'}),false);
  assert.equal(g.dispatch({type:'weapon.craft',item:'exp_t1_sword'}),false);
  assert.equal(g.dispatch({type:'expedition.action',action:'upgrade_capacity'}),false);
  assert.equal(g.dispatch({type:'expedition.action',action:'withdraw'}),false);assert.equal(g.state.gold,gold);
  assert.ok(g.dispatch(purchase));assert.equal(g.state.expedition.gems,gems-120);
  assert.equal(g.state.expedition.learned.ada.exp_row_sweep,1);
});

test('saved visits keep the old goods-store position and learned skills, then save each separate store position',()=>{
  const original=ready();goTownLocation(original,data.expedition.skillShopLocation);assert.ok(original.dispatch(purchase));
  goTownLocation(original,data.expedition.shopLocation);
  const oldShopSave=original.save(),restored=new GameEngine(original.data);restored.load(oldShopSave);
  assert.equal(restored.save(),oldShopSave);assert.equal(restored.state.townLocation,'hikarigaeri_shop');
  assert.equal(restored.state.expedition.learned.ada.exp_row_sweep,1);
  for(const location of [data.expedition.equipmentShopLocation,data.expedition.skillShopLocation]){
    goTownLocation(restored,location);
    const newShopSave=restored.save();assert.deepEqual(validateSave(JSON.parse(newShopSave),original.data),[]);
    restored.load(newShopSave);assert.equal(restored.save(),newShopSave);assert.equal(restored.state.townLocation,location);
  }
  const invalid=structuredClone(data);invalid.expedition.skillShopLocation=invalid.expedition.shopLocation;
  assert.ok(expeditionDefinitionErrors(invalid).length,'the two stores cannot be merged by a config edit');
});

for(const layout of ['classic','scene'])test(`${layout}: goods, equipment, supply and skill screens have separate entry/exit and preserve learner selection`,()=>{
  const g=ready(),dom=installDOM();let view;const intents=[];
  const ui={status(){},menu(){},help(){},sound(){},soundEnabled:()=>false,effectsMode:()=> 'off'};
  const dispatch=intent=>{intents.push(intent);const accepted=g.dispatch(intent);view.render(projectGame(g));return accepted;};
  const click=label=>{const b=[...dom.root.querySelectorAll('.location-choices button')].find(b=>b.textContent===label);assert.ok(b,`${label} command`);b.focus();b.click();};
  try{
    view=replaceView(null,layout,dom.root,dispatch,ui);view.render(projectGame(g));
    click('道具屋');click('道具屋を見る');
    assert.equal(view.tab,'shop');assert.ok(dom.root.querySelector('.shop-products'));
    assert.equal(dom.root.querySelector('.shop-heading h2').textContent,'道具屋');assert.equal(dom.root.querySelector('.shop-panel').dataset.shopKind,'goods');
    assert.ok(dom.root.querySelector('[data-focus="shop:item:potion"]'));assert.equal(dom.root.querySelector('[data-focus="shop:item:iron_sword"]'),null);
    assert.equal(dom.root.querySelector('.skill-shop'),null);assert.equal(dom.root.querySelector('.supply-panel'),null);
    view.cancel();assert.equal(view.tab,'location');click('補給・容器改修を見る');
    assert.equal(view.tab,'supply');assert.ok(dom.root.querySelector('.supply-panel'));
    assert.equal(dom.root.querySelector('.shop-products'),null);assert.equal(dom.root.querySelector('.skill-shop'),null);
    assert.ok([...dom.root.querySelectorAll('.supply-panel button')].some(b=>b.textContent==='空き容量まで保管油を受け取る'));
    view.cancel();click('灯帰り・篝火広場へ戻る');click('武器・防具屋');
    assert.ok(![...dom.root.querySelectorAll('.location-choices button')].some(b=>b.textContent==='補給・容器改修を見る'));
    click('武器・防具屋を見る');assert.equal(view.tab,'shop');
    assert.equal(dom.root.querySelector('.shop-heading h2').textContent,'武器・防具屋');assert.equal(dom.root.querySelector('.shop-panel').dataset.shopKind,'equipment');
    assert.ok(dom.root.querySelector('[data-focus="shop:item:iron_sword"]'));assert.ok(dom.root.querySelector('[data-focus="shop:item:focus"]'));assert.equal(dom.root.querySelector('[data-focus="shop:item:potion"]'),null);
    dom.root.querySelector('[data-focus="shop:item:iron_sword"]').click();assert.equal(view.inventoryAction.item,'iron_sword');dom.root.querySelector('.shop-products').scrollTop=180;
    goTownLocation(g,data.expedition.shopLocation);view.render(projectGame(g));assert.equal(view.inventoryAction,null);view.tab='shop';view.render(projectGame(g));assert.notEqual(view.shopItem,'iron_sword');
    assert.equal(dom.root.querySelector('.shop-products').scrollTop,0);assert.equal(dom.root.querySelector('.shop-heading h2').textContent,'道具屋');
    view.cancel();assert.equal(view.tab,'location');view.cancel();assert.equal(g.state.townLocation,data.game.world.townRoot);click('スキル屋');click('スキル屋を見る');
    assert.equal(view.tab,'skills');assert.equal(dom.root.querySelector('.shop-products'),null);assert.equal(dom.root.querySelector('.supply-panel'),null);
    assert.equal(dom.root.querySelectorAll('.skill-shop-card').length,Object.keys(data.expedition.products).length);
    const before=g.save(),actor=dom.root.querySelector('[data-focus="skill-shop:actor:sera"]');actor.focus();actor.click();
    assert.equal(view.skillShopActor,'sera');assert.equal(g.save(),before);
    assert.equal(dom.document.activeElement.dataset.focus,'skill-shop:actor:sera');
    view=replaceView(view,layout==='scene'?'classic':'scene',dom.root,dispatch,ui);view.render(projectGame(g));
    assert.equal(view.tab,'skills');assert.equal(view.skillShopActor,'sera');
    assert.equal(dom.root.querySelector('[data-focus="skill-shop:actor:sera"]').getAttribute('aria-pressed'),'true');
    const ada=dom.root.querySelector('[data-focus="skill-shop:actor:ada"]');ada.focus();ada.click();
    dom.root.querySelector('.skill-shop-products').scrollTop=240;
    const buy=dom.root.querySelector('[data-focus="skill-shop:exp_row_sweep:ada"]');buy.focus();buy.click();
    assert.equal(intents.filter(i=>i.type==='skill.buy').length,1);assert.equal(g.state.expedition.learned.ada.exp_row_sweep,1);
    assert.equal(dom.root.querySelector('.skill-shop-products').scrollTop,240);
    assert.equal(dom.document.activeElement.dataset.focus,'skill-shop:exp_row_sweep:ada');
    view.cancel();assert.equal(view.tab,'location');view.cancel();assert.equal(g.state.townLocation,data.game.world.townRoot);
    view.tab='skills';view.render(projectGame(g));assert.equal(view.tab,'location');
    view.tab='supply';view.render(projectGame(g));assert.equal(view.tab,'location');
  }finally{view?.destroy();dom.restore();}
});


const resources=g=>structuredClone({gold:g.state.gold,inventory:g.state.inventory,gear:g.state.gear,carried:g.state.carried});
function rejectedWithoutPayment(g,intent){const before=resources(g);assert.equal(g.dispatch(intent),false);assert.deepEqual(resources(g),before);}

test('store stock forms a complete disjoint catalog and commands reject goods from the other store',()=>{
  const g=newGame();g.state.gold=10000;
  for(const [location,kind,allowed,rejected] of [
    [data.expedition.shopLocation,'goods',['potion','rope'],['iron_sword','leather','focus']],
    [data.expedition.equipmentShopLocation,'equipment',['iron_sword','leather','focus'],['potion','rope']]
  ]){
    goTownLocation(g,location);const model=projectGame(g),expected=data.shops.goods.filter(good=>Boolean(data.items[good.item].slot)===(kind==='equipment'));
    assert.equal(model.town.shopKind,kind);assert.deepEqual(model.shop.map(item=>item.id),expected.map(good=>good.item));
    for(const good of expected){const item=model.shop.find(item=>item.id===good.item);assert.equal(item.basePrice,good.price);assert.equal(item.price,g.price(good.price));}
    for(const item of rejected){assert.match(purchasePlan(g,item,'ada').reason,/取り扱っていません/);rejectedWithoutPayment(g,{type:'buy',item,actor:'ada'});}
    for(const item of allowed){const before=heldCount(g.data,g.state,item,'ada'),gold=g.state.gold,price=projectGame(g).shop.find(i=>i.id===item).price;assert.ok(g.dispatch({type:'buy',item,actor:'ada'}));assert.equal(heldCount(g.data,g.state,item,'ada'),before+1);assert.equal(g.state.gold,gold-price);}
  }
  assert.equal(projectGame(g).shop.find(item=>item.id==='exp_t2_sword').canBuy,false);rejectedWithoutPayment(g,{type:'buy',item:'exp_t2_sword',actor:'ada'});
  g.state.flags.mine={shellbreakerWon:true};assert.equal(projectGame(g).shop.find(item=>item.id==='exp_t2_sword').canBuy,true);
});

test('untyped merchants preserve the mixed legacy catalog and both categories remain purchasable',()=>{
  const legacy=structuredClone(data);legacy.locations.legacy_merchant={id:'legacy_merchant',name:'旅の商人',description:'従来の商品を扱う商人。',parent:legacy.game.world.townRoot,background:'location_shop',links:[],services:[],shop:true};
  const g=newGame(42,legacy);g.state.gold=1000;goTownLocation(g,'legacy_merchant');
  const model=projectGame(g);assert.equal(model.town.shopKind,null);assert.equal(model.town.shopLabel,'ショップ');assert.deepEqual(model.shop.map(item=>item.id),data.shops.goods.map(good=>good.item));
  for(const item of ['potion','iron_sword','focus'])assert.ok(g.dispatch({type:'buy',item,actor:'ada'}));
});

test('weapon exchange and reconstruction belong to equipment stores while oil and capacity remain at goods stores',()=>{
  const g=ready();g.state.gold=1000;g.state.flags.mine={shellbreakerWon:true};
  for(const [item,count] of Object.entries(data.expedition.workshop.recipes.exp_t2_sword.materials))g.give(item,count);
  goTownLocation(g,data.expedition.shopLocation);
  assert.ok(!projectGame(g).town.services.some(s=>s.id==='kagaribi_weapon_exchange'));
  rejectedWithoutPayment(g,{type:'service',id:'kagaribi_weapon_exchange'});rejectedWithoutPayment(g,{type:'weapon.craft',item:'exp_t2_sword'});assert.match(weaponCraftPlan(g.data,g.state,'exp_t2_sword').reason,/武器・防具屋/);
  goTownLocation(g,data.expedition.equipmentShopLocation);
  assert.ok(projectGame(g).town.services.some(s=>s.id==='kagaribi_weapon_exchange'));assert.equal(weaponCraftPlan(g.data,g.state,'exp_t2_sword').ok,true);
  rejectedWithoutPayment(g,{type:'expedition.action',action:'withdraw'});rejectedWithoutPayment(g,{type:'expedition.action',action:'upgrade_capacity'});assert.match(capacityUpgradePlan(g.data,g.state).reason,/道具屋/);
  assert.ok(g.dispatch({type:'weapon.craft',item:'exp_t2_sword'}));assert.ok(g.dispatch({type:'service',id:'kagaribi_weapon_exchange'}));drain(g);assert.ok(g.dispatch({type:'choose',id:'leave'}));drain(g);
});

for(const [id,settlement] of Object.entries(e2Data.worldTravel.settlements))test(`${id}: both stores are reachable from the settlement, save locally and return to their own entrance`,()=>{
  const g=e2Game();g.state.worldTravel.visited[id]=true;if(settlement.registration)g.state.worldTravel.registrations[settlement.registration]=true;g.arriveSettlement(settlement.root);g.state.gold=1000;
  assert.notEqual(settlement.shopLocation,settlement.equipmentShopLocation);
  for(const [location,kind,item,forbidden] of [[settlement.shopLocation,'goods','potion','iron_sword'],[settlement.equipmentShopLocation,'equipment','iron_sword','potion']]){
    const parent=e2Data.locations[location].parent;goLocal(g,parent);assert.ok(projectGame(g).town.links.some(l=>l.id===location));
    assert.ok(g.dispatch({type:'location.move',id:location}));const model=projectGame(g);assert.equal(model.town.shopKind,kind);assert.equal(model.town.parent.id,parent);assert.equal(model.expedition.shop,kind==='goods');
    assert.ok(g.dispatch({type:'buy',item,actor:'ada'}));rejectedWithoutPayment(g,{type:'buy',item:forbidden,actor:'ada'});
    const saved=g.save();assert.deepEqual(validateSave(JSON.parse(saved),e2Data),[]);g.load(saved);assert.equal(g.save(),saved);assert.equal(g.state.townLocation,location);
    assert.ok(g.dispatch({type:'location.move',id:parent}));assert.equal(g.state.townLocation,parent);
  }
});

test('content validation rejects invalid store categories, mixed equipment facilities and shops in another settlement',()=>{
  for(const mutate of [
    d=>d.locations.hikarigaeri_shop.shopKind='weapons',
    d=>d.locations.hikarigaeri_tavern.shopKind='goods',
    d=>d.expedition.equipmentShopLocation=d.expedition.shopLocation,
    d=>d.worldTravel.settlements.salome.equipmentShopLocation='salome_supply',
    d=>d.worldTravel.settlements.salome.equipmentShopLocation='hikarigaeri_equipment_shop'
  ]){const invalid=structuredClone(e2Data);mutate(invalid);assert.ok(validateContent(invalid).length);}
});

test('equipment shop previews actual replacement and level-cap growth without changing ownership',async()=>{
  const {awardExperience,xpThreshold}=await import('../src/core/progression.js');
  const g=newGame();
  goTownLocation(g,data.expedition.equipmentShopLocation);
  assert.ok(g.changeJob('ada','mage'));
  awardExperience(g,xpThreshold(data,3),['ada']);
  assert.ok(g.changeJob('ada','warrior'));
  g.give('mail',1);
  assert.ok(g.dispatch({type:'equip',actor:'ada',item:'mail'}));
  const before=g.save(),model=projectGame(g);
  const item=model.shop.find(i=>i.id==='leather');
  const preview=item.recipients.find(r=>r.actor==='ada').preview;
  assert.equal(preview.current,data.items.mail.name);
  assert.equal(preview.after.vit,g.stats('ada').vit-1);
  assert.equal(preview.after.agi,g.stats('ada').agi+1);
  assert.equal(preview.maxLevel,data.system.maxLevel);
  const blocked=model.shop.find(i=>i.id==='iron_sword').recipients.find(r=>r.actor==='sera');
  assert.equal(blocked.preview.after,null);
  assert.equal(g.save(),before);
  assert.ok(g.dispatch({type:'buy',item:item.id,actor:'ada'}));
  assert.equal(g.state.actors.ada.equipment.armor,'mail');
  assert.ok(g.dispatch({type:'equip',actor:'ada',item:item.id,source:'ada'}));
  assert.deepEqual(g.stats('ada'),preview.after);
  awardExperience(g,1e9,['ada']);
  assert.equal(g.state.actors.ada.level,preview.maxLevel);
  assert.deepEqual(g.stats('ada'),preview.atCap);
});
