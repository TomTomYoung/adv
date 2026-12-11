import {describeTarget,emitFeedback} from './feedback.js';
import {unitKey} from './buffs.js';

export const units = s => [...s.members.map(id=>s.actors[id]),...s.battle.enemies];
export const unit = (s,key) => key.startsWith('actor:') ? s.actors[key.slice(6)] : s.battle.enemies.find(u=>unitKey(u)===key);
export const name = (engine,u) => u.name ?? engine.data.actors[u.id].name;
export const enemySide = key => key.startsWith('enemy:');
export const hostile = (trap,u) => enemySide(trap.owner)!==Boolean(u.instance);
export const traps = s => s.battle?.traps ?? [];
export const spec = (engine,t) => engine.data.skills[t.skill].effects[0];
export const owned = (engine,u) => traps(engine.state).find(t=>t.owner===unitKey(u)&&t.skill!=='trap_dummy');
export function remove(s,t) {
  s.battle.traps=traps(s).filter(entry=>entry!==t);
  if(!s.battle.traps.length)delete s.battle.traps;
}
// Several traps can change on the same beat (e.g. an ambush). Play one cue
// of each kind on that beat, preserving the affected positions.
export function trapCue(engine,sound,target) {
  const at=Math.min(5000,engine.feedback.clock);
  const event=engine.feedback.events.find(e=>e.phase==='trap'&&e.at===at&&e.sound===sound);
  if(event){
    if(!event.targets.some(t=>t.key===target))event.targets.push(describeTarget(engine,target));
  }else emitFeedback(engine,{phase:'trap',sound,targets:[target],at});
}
export function trigger(engine,t,spent=true) {
  trapCue(engine,'se_skill_trap_trigger',t.target);
  if(!spent)return;
  remove(engine.state,t);
  engine.state.battle.log.push(name(engine,unit(engine.state,t.owner))+'の'+engine.data.skills[t.skill].name+'が発動した。');
}
export function armChime(state,target) {
  for(const trap of traps(state))if(trap.skill==='trap_chime' && trap.target===unitKey(target) && !trap.charged){
    trap.charged=true;
    state.battle.log.push('反動受けの小鐘が鳴った。次の魔法の消費MPを最大12肩代わりする。');
  }
}
