import {hitHasElement} from './damage-components.js';
import {battleAlive} from './frontline-lifecycle.js';
import {applyStun,stunned} from './battle-turns.js';
import {statusControl} from './status-effects.js';
import {unitWeaponType} from './monster-loadouts.js';

const holdsArms = unit => unit?.monsterKit?.piece?.at === unit?.instance && Boolean(unit?.instance);
export function heavyKnightSkill(unit) {
  if (!holdsArms(unit)) return;
  switch (unit.monsterKit.role) {
    case 'gate_plates': return unit.gatePlates === undefined ? 'gate_wall' : undefined;
    case 'siege_ram': return unit.ramRecovery ? 'ram_recover' : unit.ramTarget ? 'ram_charge' : 'ram_brace';
    case 'vesper_bracers': return 'vesper_ring';
    case 'anchor_winch': return unit.anchorTarget ? 'anchor_reel' : 'anchor_cast';
    case 'furnace_gauntlets': return unit.furnaceHeat === 2 ? 'furnace_fists' : 'furnace_stoke';
  }
}
export function fixedKnightTarget(unit,id) {
  if (id === 'ram_charge') return unit.ramTarget;
  if (id === 'anchor_reel') return unit.anchorTarget;
}
export function followsAnchor(data,actor,knight) {
  return Boolean(actor.id) && !actor.instance && knight?.anchorTarget === actor.id && holdsArms(knight) &&
    !['bow','thrown'].includes(unitWeaponType(data,actor));
}
export function settleKnightMarks(state) {
  for (const unit of state.battle.enemies) {
    for (const key of ['anchorTarget','ramTarget']) {
      if (unit[key] && (!holdsArms(unit) || !battleAlive(state,unit) || !battleAlive(state,state.actors[unit[key]]))) delete unit[key];
    }
  }
}
function ring(engine,unit) {
  const s=engine.state,b=s.battle;
  unit.bellCount=(unit.bellCount??0)+1;
  b.log.push(unit.name+'の晩鐘が鳴った（'+unit.bellCount+'/3）。');
  if (unit.bellCount<3) return;
  unit.bellCount=0;
  for (const other of [...s.members.map(id=>s.actors[id]),...b.enemies]) {
    if (other!==unit && battleAlive(s,other) && !stunned(b,other)) applyStun(engine,other,{count:1});
  }
  b.log.push('三打目の晩鐘。鳴らした騎士以外は、敵も味方も次の行動を失う。');
}
function stoke(engine,unit) {
  unit.furnaceHeat=Math.min(2,(unit.furnaceHeat??0)+1);
  engine.state.battle.log.push(unit.name+'の炉熱は'+unit.furnaceHeat+'/2。'+(unit.furnaceHeat===2?'次の手番に双炉拳を放つ。':''));
}
export function prepareKnightAction(engine,unit,id,target) {
  const log=engine.state.battle.log;
  switch (id) {
    case 'gate_wall':
      unit.gatePlates=4;log.push(unit.name+'が踵を据え、四枚の城門盾を閉じた。');return true;
    case 'ram_brace':
    case 'anchor_cast': {
      if (!target || target.instance || !battleAlive(engine.state,target)) return false;
      const name=engine.data.actors[target.id].name;
      if (id==='ram_brace') {
        unit.ramTarget=target.id;log.push(unit.name+'が'+name+'へ破城槌の照準を合わせた。次の手番に突撃する。');
      } else {
        unit.anchorTarget=target.id;log.push(unit.name+'の錨鎖が'+name+'に掛かった。巻き取り前なら鎖をたどって近接攻撃できる。');
      }
      return true;
    }
    case 'ram_recover':
      delete unit.ramRecovery;log.push(unit.name+'は食い込んだ破城槌を引き抜いた。');return true;
    case 'ram_charge': delete unit.ramTarget;break;
    case 'anchor_reel': delete unit.anchorTarget;break;
    case 'vesper_ring': ring(engine,unit);return true;
    case 'furnace_stoke': stoke(engine,unit);return true;
    case 'furnace_fists': unit.furnaceHeat=0;break;
  }
}
export function knightHit(engine,target,element,contact) {
  if (!holdsArms(target) || target.hp<=0) return;
  if (target.monsterKit.role==='vesper_bracers' && contact) ring(engine,target);
  if (target.monsterKit.role!=='furnace_gauntlets') return;
  if (hitHasElement(element,'fire')) stoke(engine,target);
  if (hitHasElement(element,'water') && target.furnaceHeat) {
    target.furnaceHeat=0;engine.state.battle.log.push(target.name+'の炉が冷え、炉熱がすべて消えた。');
  }
}
export function closedGate(engine,unit) {
  return unit.gatePlates>0 && holdsArms(unit) && !unit.drumStacks && battleAlive(engine.state,unit) &&
    !stunned(engine.state.battle,unit) && !statusControl(engine.data,engine.state,unit);
}
export function knightLabels(engine,unit) {
  const role=unit.monsterKit?.role;
  if (!holdsArms(unit)) return [];
  if (role==='gate_plates' && unit.gatePlates!==undefined) return ['城門盾 '+unit.gatePlates+'/4'];
  if (role==='vesper_bracers') return ['晩鐘 '+(unit.bellCount??0)+'/3'];
  if (role==='furnace_gauntlets') return ['炉熱 '+(unit.furnaceHeat??0)+'/2'];
  if (unit.ramRecovery) return ['破城槌が食い込み中'];
  if (unit.ramTarget) return ['突撃予告・'+engine.data.actors[unit.ramTarget].name];
  if (unit.anchorTarget) return ['錨鎖・'+engine.data.actors[unit.anchorTarget].name];
  return [];
}

export function validKnightState(state,unit) {
  const role=unit?.monsterKit?.role;
  const counter=(n,max)=>Number.isInteger(n) && n>=0 && n<=max;
  const mark=id=>state.members.includes(id);
  return Boolean(unit) &&
    (unit.gatePlates===undefined || role==='gate_plates' && counter(unit.gatePlates,4)) &&
    (unit.bellCount===undefined || role==='vesper_bracers' && counter(unit.bellCount,2)) &&
    (unit.furnaceHeat===undefined || role==='furnace_gauntlets' && counter(unit.furnaceHeat,2)) &&
    (unit.ramTarget===undefined || role==='siege_ram' && mark(unit.ramTarget) && !unit.ramRecovery) &&
    (unit.ramRecovery===undefined || role==='siege_ram' && unit.ramRecovery===true) &&
    (unit.anchorTarget===undefined || role==='anchor_winch' && mark(unit.anchorTarget));
}
