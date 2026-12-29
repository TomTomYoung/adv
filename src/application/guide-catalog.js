// The guide reads the same grants, receipts, shop gates and recipes as a new game.
import {abilityKind} from '../core/ability-category.js';
import {classBattleThresholds, WEAPON_TYPE_NAMES} from '../core/skill-progression.js';
import {frontlineProfile, frontlineWeaponRange, rangeDamageFactor} from '../core/frontline-targeting.js';
import {lessonPrice} from '../core/expedition.js';
import {grantLevelText, rangeText, targets, percent} from './ruleset-values.js';
import {growth, targetLabels} from './ruleset-skills.js';

export const skillKinds = {skill:'戦闘スキル', magic:'戦闘魔法', 'field-skill':'探索スキル', 'field-magic':'探索魔法'};
export const routes = {common:'全員共通', personal:'人物固有', job:'クラス', shop:'スキル屋', practice:'武器熟練', spark:'閃き', book:'書庫の本', item:'道具の効果', enemy:'魔物専用'};
export const typeName = type => WEAPON_TYPE_NAMES[type];
export const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0)-96));
export function matchesText(row, query) {
  return normalize(query).trim().split(/\s+/).every(word => row.search.includes(word));
}
const ids = (defs, fn) => Object.keys(defs).filter(id => fn(defs[id],id));
const join = a => a.filter(Boolean).join('・');
const qty = (data, items) => Object.entries(items ?? {}).map(([k,n]) => data.items[k].name + '×' + n);
const weaponFits = (spec, id, type) => (!spec.equippedItem || id === spec.equippedItem) &&
  (!spec.weaponTypes?.length || spec.weaponTypes.includes(type));
const linked = (name, section, id) => ({name, section, id});
const stat = (data, key, value) => data.jobProfile.statNames[key] + (value > 0 ? '＋' : '−') + Math.abs(value);

// Script-driven actions that aren't in a monster's ordinary AI table.
const special = {
  skeleton_frost:['skeleton_20_twoheads'], slime_splash:['slime_10_bottle'],
  slime_bump:['slime_15_rubber','slime_20_balloon'], slime_clay:['slime_25_strata'],
  slime_wave:['slime_25_strata'], slime_cure:['slime_20_twins','slime_20_porter','slime_25_pot'],
  slime_relicslash:['slime_25_abyss'], slime_relicspell:['slime_25_abyss'], slime_press:['slime_25_abyss'],
  stone_beetle_throw:['goblin_5_slinger'], hamelin:['goblin_5_piper'],
  oil_blast:['kagaribi_oil_wax'], soot_combustion:['kagaribi_oil_rat']
};
function monsterActions(data) {
  const uses = new Map();
  function add(skill,id) {
    if (!skill || !data.enemies[id]) return;
    if (!uses.has(skill)) uses.set(skill,new Set());
    uses.get(skill).add(id);
  }
  for (const [id,e] of Object.entries(data.enemies)) {
    for (const move of e.ai ?? []) add(move.skill,id);
    add(e.classSkill,id);
    if (e.allyCall) add('colony_call',id);
    for (const h of e.habits ?? []) if (['bomb_rock_throw','armadillo_rampage'].includes(h)) add(h,id);
  }
  for (const [skill,actors] of Object.entries(special)) for (const id of actors) add(skill,id);
  for (const id of Object.keys(data.skills)) {
    if (id.startsWith('medicine_')) add(id,'goblin_5_herbalist');
    if (data.skills[id].effects.some(e=>e.type==='set_trap') || id==='trigger_trap') add(id,'goblin_5_trapper');
  }
  return uses;
}

function shopDetails(data, product, spec) {
  const names = product.jobs.map(id => linked(data.jobs[id].name,'classes',id));
  const camp = data.expedition.camps.find(c=>c.id===product.requiresCamp);
  const stages = [1,2,3].filter(n=>n===1 || spec.levels?.[n]);
  const costs = stages.map(n => 'Lv'+n+'　'+lessonPrice(product,n)+'個');
  const steps = [];
  if (camp) {
    steps.push(data.dungeons[camp.dungeon].name+'「'+camp.name+'」の給油設備を修理'+(product.requiresRelay?'し、中継を起動する。':'する。'));
    if (camp.requirement) steps.push(camp.requirement);
  } else if (product.unlockTier) {
    // expeditionShopTier also accepts non-Kagaribi supply and relay camps.
    steps.push(product.unlockTier===1
      ? '篝火の迷宮4F「交差路の補給営」で給油設備を修理する。地下水道・廃坑・地下庭園の給油設備を修理しても解放。'
      : '篝火の迷宮7F「中継篝火の補給営」で中継を起動する。地下水道・廃坑・地下庭園の中継を起動しても解放。');
  } else steps.push(product.tier===1?'給油設備を修理する。':'中継設備を起動する。');
  if (product.tier===2 && camp && !product.requiresRelay) steps.push('さらに中継設備を起動する。');
  const need = spec.weaponTypes?.length ? '装備条件　'+spec.weaponTypes.map(typeName).join('・')+'のいずれかを装備。' : '';
  if (need) steps.push(need);
  steps.push('対応するクラスで灯帰りの篝火広場にあるスキル屋へ。隊員ごとに習得する。');
  steps.push('技能宝石　'+costs.join(' ／ ')+(stages.length>1?'（各段階の費用。Lv1から順に購入）':''));
  return {kind:'shop', label:'スキル屋　技能宝石'+product.price+'個', steps, links:names};
}

function scope(data,id,s,field) {
  if (field) return targets[s.target];
  const profile=frontlineProfile(data,{equipment:{}},s,id);
  const {classic,front}=targetLabels(id,s,profile);
  const n=s.maxTargets;
  const limit=n && n>1 ? '（最大'+n+'体）' : '';
  const base=classic===targets[s.target] && n && s.target.startsWith('all_')
    ? (s.target==='all_allies'?'味方':'敵')+'最大'+n+'体' : classic;
  if (classic===front || (profile.area.shape==='side_all' && classic===targets[s.target])) return base;
  return 'クラシック　'+base+' ／ フロントライン　'+front+limit;
}

function skillRow(data, id, spec, field, actors, unlocked, loans, enemyIds, weapons) {
  const kind=abilityKind(id,field), paths=[], jobs=[], people=[], itemIds=[];
  const add=(kind,label,steps=[],links=[])=>paths.push({kind,label,steps,links});
  if (data.jobProfile.commonSkills.includes(id)) add('common','全員が最初から使用可能');
  for (const [actor,level] of actors) {
    people.push(actor);
    const name = data.actors[actor].name;
    add('personal',name+'　人物Lv'+level, ['転職後も本人の技能として使える。'],[linked(name,'allies',actor)]);
  }
  const thresholds=classBattleThresholds(data);
  for (const [job,grant] of unlocked) {
    const name=data.jobs[job].name, count=thresholds[(grant.classLevel??1)-1];
    jobs.push(job);
    const step = count ? name+'で通算'+count+'戦に参加。' : name+'に就くと使える。';
    add('job',name+'　'+grantLevelText(grant), [step],[linked(name,'classes',job)]);
  }
  const product=data.expedition.products[id];
  if (product) {
    paths.push(shopDetails(data,product,spec));
    jobs.push(...product.jobs);
  }
  const rule=spec.learn;
  if (rule) {
    const what = rule.weapon ? data.items[rule.weapon].name : typeName(rule.weaponType);
    const spark = rule.mode==='spark';
    const steps = [];
    const classes=(spec.allowedJobs??[]).map(k=>linked(data.jobs[k].name,'classes',k));
    if (classes.length) steps.push('習得時のクラス　'+join(classes.map(c=>c.name)));
    steps.push(what+'を装備して、通常攻撃などこの武器に関係する行動を'+rule.uses+'回行う。'+
      (rule.weapon?'指定した武器の回数だけを数える。':'同じ系統の武器は合算する。')+'連撃や複数の相手への攻撃も1行動で1回。');
    if (spark) steps.push('回数を満たしたうえで、戦闘中に'+rule.skills.map(k=>'「'+data.skills[k].name+'」').join('、')+'のいずれかを実行するたびに'+percent(rule.chance)+'で閃く。確定習得はない。');
    if (rule.weaponType==='tool') steps.push('傷薬などの道具を使う行動や、回復・状態異常の治療も数える。');
    if (rule.weaponType==='instrument') steps.push('楽器を装備して歌を使う行動も数える。');
    add(rule.mode,(classes.length?join(classes.map(c=>c.name))+'・':'')+what+'　'+rule.uses+'回'+(spark?'以上・閃き'+percent(rule.chance):'で習得'),steps,
      [...classes,...(rule.skills??[]).map(k=>linked(data.skills[k].name,'skills',k))]);
  }
  for (const {place,book} of loans) {
    add('book',place+'「'+book.name+'」',['本のあるマスで、自分が覚えた技能を一つ封じて借りる。返却すると元に戻る。']);
  }
  for (const key of ids(data.items,i=>i.battleSkill===id)) {
    itemIds.push(key);
    add('item',data.items[key].name+'を使う',['道具の効果として発動する。仲間が覚える技ではない。']);
  }
  const monsters=[...enemyIds].map(k=>linked(data.enemies[k].name,'monsters',k));
  if (!paths.length && !field) {
    const forge=id.startsWith('forge_');
    const label=forge?'鍛冶屋オークが打ち直した武具で発動':monsters[0]?.name??'魔物の特殊行動';
    add('enemy','魔物専用　'+label,['仲間は習得できない。'],forge?[linked(data.enemies.orc_10_smith.name,'monsters','orc_10_smith')]:[]);
  }
  const restrictions=spec.allowedJobs??[];
  if (restrictions.length) jobs.push(...restrictions);
  const wants=Boolean(spec.equippedItem||spec.weaponTypes?.length||rule);
  const gear=wants?weapons.filter(w=>weaponFits(spec,w.id,w.type)&&(!rule?.weapon||rule.weapon===w.id)&&(!rule?.weaponType||rule.weaponType===w.type)):[];
  const requires=spec.equippedItem?data.items[spec.equippedItem].name:join((spec.weaponTypes??[]).map(typeName));
  const usage=[];
  if (restrictions.length) usage.push('クラス　'+join(restrictions.map(k=>data.jobs[k].name)));
  if (requires) usage.push('装備　'+requires);
  if (spec.requiresAnalyzed) usage.push('解析済みの相手に使用');
  const costs=['MP '+spec.mp, spec.hp?'HP '+spec.hp:null, ...qty(data,spec.materials)].filter(Boolean);
  const advancement=Object.entries(spec.levelUp??{}).map(([n,c])=>'技能Lv'+n+'　'+growth(c,data));
  const effect=spec.description??data.items[itemIds[0]]?.description??('相手に「'+data.statuses[spec.effects[0].status].name+'」を付与する。');
  const search=normalize([id,spec.name,skillKinds[kind],effect,...paths.flatMap(p=>[routes[p.kind],p.label,...p.steps,...p.links.map(l=>l.name)]),
    ...usage,...gear.map(w=>w.name),...monsters.map(m=>m.name)].join(' '));
  return {id,name:spec.name,spec,kind,effect,costs,target:scope(data,id,spec,field),paths,people,jobs,gear,requires,usage,monsters,advancement,search};
}

// Each of the four first victories grants one ticket. The equipment shop
// exchange is a scripted choice, separate from the sale and recipe tables.
const ticketBosses=[
  ['篝火の迷宮','kagaribi_altar_keeper'],['灯守の地下水道','waterway_sluice_beast'],
  ['塩哭きの廃坑','mine_shellbreaker'],['根喰みの地下庭園','garden_great_pruner']
];
function weaponRows(data) {
  const offers=data.shops.goods;
  return ids(data.items,w=>w.slot==='weapon').map(id=>{
    const item=data.items[id], type=item.equipmentType, sale=offers.find(g=>g.item===id);
    const recipe=data.expedition.workshop.recipes[id];
    const stats=Object.entries(item.stats).map(([k,v])=>stat(data,k,v));
    const jobs=ids(data.jobs,j=>j.equipment.weapon.includes(type));
    const initial=ids(data.actors,a=>a.initialEquipment?.includes(id));
    const drops=ids(data.enemies,e=>e.drop?.item===id && e.drop.chance>0);
    const [min,max]=frontlineWeaponRange(data,type);
    const reach=rangeText({min,max}), damage=percent(rangeDamageFactor(type,2));
    const paths=[];
    const add=(kind,label,steps=[],links=[])=>paths.push({kind,label,steps,links});
    if (initial.length) add('initial','初期装備',[],initial.map(k=>linked(data.actors[k].name,'allies',k)));
    const gate=condition=>{
      if (!condition) return [];
      if (condition.op==='or' && condition.args.some(c=>c.left?.ref==='flags.kagaribi.altarGuardianWon')) return ['篝火の迷宮・灯守の地下水道・塩哭きの廃坑・根喰みの地下庭園のうち、どこか1か所の10Fの主を倒す。'];
      if (condition.left?.ref==='expedition.camps.kagaribi_crossroads.supply') return ['「帰らない灯番」を終え、篝火の迷宮3Fの配油分岐室、4F「交差路の補給営」の順に給油設備を修理。修理には1か所につきロープ1本が必要。'];
      return [sale.requirement];
    };
    if (id.startsWith('exp_t2_')) {
      add('ticket',data.items.exp_t2_ticket.name+'　1枚',
        ['下記の迷宮の10Fで、主を初めて倒すと各1枚もらえる。',
         '灯帰りの武器・防具屋で「第2段階の武器を引き換える」を選び、9種から1本を受け取る。お金と材料は不要。'],
        ticketBosses.map(([place,boss])=>linked(place+'・'+data.enemies[boss].name,'monsters',boss)));
    }
    if (sale) add('shop','購入　'+sale.price+'G',['灯帰りの武器・防具屋。価格は割引前。',...gate(sale.condition)]);
    if (recipe) {
      const parts=Object.entries(recipe.materials).map(([key,n])=>{
        const goods=offers.find(g=>g.item===key);
        return data.items[key].name+' × '+n+(goods?'（店頭単価 '+goods.price+'G）':'');
      });
      const same=JSON.stringify(sale?.condition)===JSON.stringify(recipe.condition);
      add('craft','製作　工賃'+recipe.price+'G',[same?'購入と同じ条件で製法を入手。武器・防具屋で品名を開き「1個製作」を選ぶ。何度でも製作できる。':recipe.requirement,...parts,'工賃は通常価格。エンの炉に火を入れると次の1本は15G引き。']);
    }
    if (drops.length) add('drop','魔物の宝箱（基本確率）',[],drops.map(k=>linked(data.enemies[k].name+' '+percent(data.enemies[k].drop.chance),'monsters',k)));
    const search=normalize([item.name,id,typeName(type),...stats,...jobs.map(k=>data.jobs[k].name),
      ...paths.flatMap(p=>[p.label,...p.steps,...p.links.map(a=>a.name)])].join(' '));
    return {id,name:item.name,item,type,stats,paths,price:sale?.price,recipe,initial,jobs,drops,reach,damage,search};
  }).sort((a,b)=>data.jobProfile.equipmentTypes.weapon.indexOf(a.type)-data.jobProfile.equipmentTypes.weapon.indexOf(b.type));
}

export function guideCatalog(data) {
  const arms=weaponRows(data), lessons=new Map(), people=new Map(), library=new Map(), enemies=monsterActions(data);
  function push(map,id,value) {
    if (!map.has(id)) map.set(id,[]);
    map.get(id).push(value);
  }
  for (const [job,def] of Object.entries(data.jobs)) for (const grant of def.grants) push(lessons,grant.skill,[job,grant]);
  for (const [actor,defs] of Object.entries(data.jobProfile.personalSkills)) for (const [id,level] of Object.entries(defs)) push(people,id,[actor,level]);
  for (const dungeon of Object.values(data.dungeons)) for (const system of Object.values(dungeon.systems??{})) {
    if (system.use==='skill_library') for (const book of system.books) push(library,book.skill,{place:dungeon.name,book});
  }
  const skills=[data.skills,data.fieldAbilities].flatMap((db,field)=>Object.entries(db).map(([id,s])=>
    skillRow(data,id,s,Boolean(field),people.get(id)??[],lessons.get(id)??[],library.get(id)??[],enemies.get(id)??[],arms)));
  const order=['common','practice','spark','personal','job','shop','book','item','enemy'];
  skills.sort((a,b)=>order.indexOf(a.paths[0].kind)-order.indexOf(b.paths[0].kind));
  for (const w of arms) w.skills=skills.filter(s=>s.gear.includes(w)&&s.paths[0].kind!=='enemy');
  return {weapons:arms,skills};
}
