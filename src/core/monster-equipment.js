import {hitHasElement} from './damage-components.js';
import {battleAlive} from './frontline-lifecycle.js';
import {battlePieces,canSheathe,initialMonsterKit,materialNames,stealableBlades,unitWeaponType} from './monster-loadouts.js';
import {isRecord} from './expression.js';

const nameOf=(data,kit)=>battlePieces[kit.role].name??data.items[kit.piece.item].name;
const say=(g,text)=>g.state.battle.log.push(text);
const equipped=(battle,unit)=>battle?.enemies.find(e=>e.monsterKit?.piece?.at===unit.instance)?.monsterKit;

export function monsterWeaponType(g,e) {
  if (e.monsterKit?.role==='scabbard_wait' && equipped(g.state.battle,e)) return 'sword';
  return unitWeaponType(g.data,e);
}

export function monsterEquipmentStats(g,e,stats) {
  if (!e.monsterKit) return;
  if (e.monsterKit.role==='rust_greatblade') stats.str=Math.max(1,Math.floor(stats.str/2));
  const kit=equipped(g.state.battle,e);
  if (!kit) return;
  const spec=battlePieces[kit.role];
  const bonuses=kit.piece.item?g.data.items[kit.piece.item].stats:{[spec.stat]:spec.bonus};
  for (const [stat,bonus] of Object.entries(bonuses)) stats[stat]+=Math.floor(bonus/(1+kit.piece.wear));
}

// The physical copy stays in gear.items. Its sole location while stolen is the
// thief's hand. Restoring the original slots preserves salt, wax and identity.
function recoverBlade(g,kit) {
  const {owner,copy,item}=kit.piece;
  const s=g.state;
  (s.gear.equipped[owner]??={}).weapon=copy;
  s.actors[owner].equipment.weapon=item;
  say(g,g.data.actors[owner].name+'は'+g.data.items[item].name+'を取り戻した。');
  kit.piece={at:'spent',wear:0};
}
export function recoverMonsterLoot(g) {
  for (const e of g.state.battle?.enemies??[]) {
    const kit=e.monsterKit;
    if (kit?.piece?.copy) recoverBlade(g,kit);
  }
}

function releasePiece(g,kit,reason,destroy=false,heated=false) {
  const piece=kit.piece;
  say(g,nameOf(g.data,kit)+reason);
  if (piece.copy) {recoverBlade(g,kit);return;}
  piece.at=destroy?'spent':'floor';
  delete piece.hotRound;
  if (heated) piece.hotRound=g.state.battle.round;
}

export function settleMonsterEquipment(g) {
  const b=g.state.battle;
  for (const source of b?.enemies??[]) {
    const kit=source.monsterKit, piece=kit?.piece;
    if (!piece||piece.at==='spent') continue;
    if (kit.role==='living_blade'&&!battleAlive(g.state,source)) {
      releasePiece(g,kit,'は本体が倒れ、形を失った。',true);
    } else if (piece.at!=='floor') {
      const holder=b.enemies.find(e=>e.instance===piece.at);
      if (!battleAlive(g.state,holder)) releasePiece(g,kit,'が手から落ちた。');
    }
  }
}

export function monsterEquipmentHit(g,target,element,hit,skillId) {
  if (!target.monsterKit) return;
  const kit=equipped(g.state.battle,target);
  if (!kit) return;
  const {material}=battlePieces[kit.role];
  if (material==='iron'&&hitHasElement(element,'fire')) releasePiece(g,kit,'が赤熱し、地面に落ちた。',false,true);
  else if (material==='wood'&&hitHasElement(element,'fire')) releasePiece(g,kit,'が燃え尽きた。',true);
  else if (skillId==='stun_break'||skillId==='exp_stance_break') releasePiece(g,kit,'を叩き落とした。');
  else if (material==='bone'&&hit.blunt) releasePiece(g,kit,'が打撃で砕けた。',true);
  else if (material==='iron'&&hitHasElement(element,'water')) {
    if (kit.piece.wear) releasePiece(g,kit,kit.piece.copy?'が錆びつき、夜盗の手を離れた。':'が錆びて折れた。',true);
    else {kit.piece.wear=1;say(g,nameOf(g.data,kit)+'が錆び、装備補正が半減した。');}
  }
}

function stealBlade(g,e) {
  const s=g.state,kit=e.monsterKit;
  const owner=s.members.map(id=>s.actors[id]).find(a=>battleAlive(s,a)&&stealableBlades.includes(a.equipment.weapon)&&s.gear.equipped[a.id]?.weapon);
  if (!owner) return false;
  const item=owner.equipment.weapon,slots=s.gear.equipped[owner.id];
  kit.piece={at:e.instance,wear:0,copy:slots.weapon,owner:owner.id,item};
  delete owner.equipment.weapon;
  delete slots.weapon;
  say(g,e.name+'が'+g.data.actors[owner.id].name+'から'+g.data.items[item].name+'をかっぱらい、構えた。');
  return true;
}

export function monsterEquipmentTurn(g,e,cast) {
  const kit=e.monsterKit;
  if (!kit) return false;
  const s=g.state,b=s.battle;
  switch (kit.role) {
    case 'field_surgeon': {
      if (!kit.items.potion) return false;
      const patients=b.enemies.filter(u=>battleAlive(s,u)&&u.hp*3<=u.stats.hp)
        .sort((a,c)=>a.hp/a.stats.hp-c.hp/c.stats.hp);
      if (!patients.length||!cast(patients,g.data.items.potion.battleSkill,'救急袋の傷薬','potion')) return false;
      kit.items.potion--;
      return true;
    }
    case 'blade_snatch':
      if (!kit.piece) return stealBlade(g,e);
      if (kit.piece.at!==e.instance) return false;
      break;
    case 'living_blade': {
      const crabs=b.enemies.filter(u=>u.monsterKit?.role==='scabbard_wait'&&battleAlive(s,u));
      if (kit.piece) {
        if (kit.piece.at==='spent') return false;
        if (crabs.length) return true;
        releasePiece(g,kit,'が翼を開き、元の姿に戻った。',true);
        return false;
      }
      if (!crabs.some(u=>!equipped(b,u))) return false;
      kit.piece={at:'floor',wear:0};
      // Its former stance cannot intercept attacks while the bird is a blade.
      for (const key of ['knifeAim','shooter','foldNext','folded']) if (e.instinct) delete e.instinct[key];
      say(g,e.name+'が翼を合わせ、地面に一本の燕刃となって横たわった。');
      return true;
    }
    case 'scabbard_wait': {
      if (equipped(b,e)) break;
      const source=b.enemies.find(u=>u.monsterKit?.piece?.at==='floor'&&canSheathe(u.monsterKit.role)&&u.monsterKit.piece.hotRound!==b.round);
      if (source) {
        const other=source.monsterKit;
        other.piece.at=e.instance;delete other.piece.hotRound;
        say(g,e.name+'が'+nameOf(g.data,other)+'を拾い、鞘に納めた。次は抜刀返し。');
      } else {
        say(g,e.name+'は空の鞘を開いて身を守っている。');
        cast([e],'guard','空鞘待ち');
      }
      return true;
    }
    default:return false;
  }
  const foes=s.members.map(id=>s.actors[id]).filter(u=>battleAlive(s,u));
  cast(foes,kit.role==='scabbard_wait'?'power':'attack',kit.role==='scabbard_wait'?'抜刀返し':'盗み斬り');
  return true;
}

export function monsterEquipmentLabels(g,e) {
  const own=e.monsterKit;
  if (!own) return [];
  const held=equipped(g.state.battle,e),labels=[];
  if (held) labels.push(nameOf(g.data,held)+'（'+materialNames[battlePieces[held.role].material]+(held.piece.wear?'・錆':'')+'）');
  else if (e.armoryForm==='bearer') labels.push(battlePieces[own.role]?.slot==='shield'?'盾なし':'武器なし');
  else if (own.role==='scabbard_wait') labels.push('空の鞘');
  if (own.items?.potion) labels.push('傷薬×'+own.items.potion);
  if (own.role==='living_blade'&&own.piece&&own.piece.at!=='spent') labels.push('燕刃に変身中');
  return labels;
}
export function groundPieceLabels(g) {
  const b=g.state.battle;
  return b.enemies.filter(e=>e.monsterKit?.piece?.at==='floor').map(e=>{
    const kit=e.monsterKit;
    return nameOf(g.data,kit)+(kit.piece.hotRound===b.round?'（赤熱）':kit.piece.wear?'（錆）':'');
  });
}

export function validMonsterEquipment(data,s) {
  const b=s.battle,holders=new Set(),owners=new Set();
  for (const e of b.enemies) {
    const kit=e?.monsterKit;
    if (kit===undefined) continue; // A battle begun before the feature keeps its original loadout.
    const expected=initialMonsterKit(data.enemies[e.id]??{},e.instance);
    if (!isRecord(kit)||!expected||kit.role!==expected.role||e.mirrorOf||Object.keys(kit).some(k=>!['role','piece','items'].includes(k))) return false;
    if (expected.items) {
      if (!isRecord(kit.items)||Object.keys(kit.items).length!==1||![0,1].includes(kit.items.potion)) return false;
    } else if (kit.items!==undefined) return false;
    const p=kit.piece;
    if (p===undefined) {if (expected.piece) return false;continue;}
    if (!isRecord(p)||!battlePieces[kit.role]||![0,1].includes(p.wear)||Object.keys(p).some(k=>!['at','wear','hotRound','copy','owner','item'].includes(k))) return false;
    if (p.wear&&battlePieces[kit.role].material!=='iron') return false;
    if (p.hotRound!==undefined&&(p.at!=='floor'||battlePieces[kit.role].material!=='iron'||!Number.isInteger(p.hotRound)||p.hotRound<1||p.hotRound>b.round)) return false;
    if (p.at!=='floor'&&p.at!=='spent') {
      const holder=b.enemies.find(u=>u?.instance===p.at);
      if (!holder||!battleAlive(s,holder)||holders.has(p.at)) return false;
      if (holder!==e&&(holder.monsterKit?.role!=='scabbard_wait'||!canSheathe(kit.role))||holder===e&&kit.role==='living_blade') return false;
      holders.add(p.at);
    }
    if (kit.role==='living_blade'&&p.at!=='spent'&&!battleAlive(s,e)) return false;
    if (kit.role==='blade_snatch'&&p.at!=='spent') {
      const copy=s.gear?.items?.[p.copy];
      if (p.at!==e.instance||!s.members.includes(p.owner)||owners.has(p.owner)||!stealableBlades.includes(p.item)||!copy||copy.item!==p.item||copy.holder!==undefined||s.actors[p.owner].equipment.weapon) return false;
      owners.add(p.owner);
    } else if (p.copy!==undefined||p.owner!==undefined||p.item!==undefined) return false;
  }
  return true;
}
