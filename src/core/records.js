import {settleKnightMarks} from './heavy-bee-knights.js';
import {settleTrapDeaths} from './battle-traps.js';
import {sootOnDeath} from './soot-smoke.js';
import {frontlineState,syncFrontlineDefeats} from './frontline-lifecycle.js';
// Objective history. Script commands can read it, but cannot write it.
export const freshRecords=(historyComplete=true)=>({historyComplete,battles:0,wins:0,escapes:0,losses:0,repels:0,interruptions:0,kills:{},encounters:{},baselines:{}});
export function snapshotRecords(records){return {battles:records.battles,wins:records.wins,escapes:records.escapes,losses:records.losses,repels:records.repels??0,interruptions:records.interruptions??0,kills:{...records.kills},encounters:{...records.encounters}};}
export function recordCount(records,{metric,id,sinceQuest}){
  if(!records)return undefined;
  const base=sinceQuest?records.baselines[sinceQuest]:null;
  if(sinceQuest&&!base)return undefined;
  const count=r=>['kills','encounters'].includes(metric)?(r?.[metric]?.[id]??0):(r?.[metric]??0);
  return count(records)-count(base);
}
export function recordDefeated(engine,victory=false,attacker=null,deferLinkedDamage=false){
  const b=engine.state.battle,r=engine.state.records;
  syncFrontlineDefeats(engine);b.recordedKills??=[];
  if(b.traps)settleTrapDeaths(engine,deferLinkedDamage);
  settleKnightMarks(engine.state);
  for(const enemy of b.enemies)if((victory||!enemy.reviveRound)&&(enemy.hp===0||frontlineState(engine.state,enemy)==='removed')&&!b.recordedKills.includes(enemy.instance)){
    b.recordedKills.push(enemy.instance);if(enemy.mirrorOf||enemy.instinct?.ran)continue;
    r.kills[enemy.id]=(r.kills[enemy.id]??0)+1;
    sootOnDeath(engine,enemy,attacker);
  }
}
export function recordResult(engine,result){
  recordDefeated(engine,result==='win');
  const r=engine.state.records;
  const key={win:'wins',escape:'escapes',lose:'losses',repel:'repels',interrupted:'interruptions'}[result];r[key]=(r[key]??0)+1;
  if(result==='win'){const id=engine.state.battle.encounter;r.encounters[id]=(r.encounters[id]??0)+1;}
}
export function recordsValid(r,data){
  const n=v=>Number.isInteger(v)&&v>=0&&v<=1e9;
  const dict=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([k,x])=>Object.hasOwn(keys,k)&&n(x));
  const counts=v=>v&&['battles','wins','escapes','losses'].every(k=>n(v[k]))&&dict(v.kills,data.enemies)&&dict(v.encounters,data.encounters)&&n(v.repels??0)&&n(v.interruptions??0)&&v.wins+v.escapes+v.losses+(v.repels??0)+(v.interruptions??0)<=v.battles;
  return typeof r?.historyComplete==='boolean'&&counts(r)&&r.baselines&&typeof r.baselines==='object'&&!Array.isArray(r.baselines)&&Object.entries(r.baselines).every(([id,b])=>Object.hasOwn(data.quests,id)&&counts(b)&&['battles','wins','escapes','losses','repels','interruptions'].every(k=>(b[k]??0)<=(r[k]??0))&&['kills','encounters'].every(k=>Object.entries(b[k]).every(([id,n])=>n<=(r[k][id]??0))));
}
