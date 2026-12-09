import {fireContext,fireEnvironment} from './systems/fire-network.js';
import {signalFieldChange} from './field-signals.js';
import {currentIllumination} from './lighting.js';
import {partyLamps,fireRun,lampName,publishLamps} from './personal-lights.js';
import {summonKuragari} from './battle-reinforcements.js';
import {battleAlive} from './frontline-lifecycle.js';

export function scaleForDarkness(unit,enabled,heal=true){
  if(unit.id==='kuragari'||Boolean(unit.darkBoost)===enabled)return;
  for(const k of Object.keys(unit.stats))unit.stats[k]=enabled?unit.stats[k]*2:unit.stats[k]/2;
  const recover=enabled&&heal&&unit.hp>0;
  unit.hp=recover?unit.stats.hp:Math.min(unit.hp,unit.stats.hp);
  unit.mp=recover?unit.stats.mp:Math.min(unit.mp,unit.stats.mp);
  if(enabled)unit.darkBoost=true;else delete unit.darkBoost;
}
export function updateBattleLight(engine,opening=false){
  const {state:s,data}=engine,b=s.battle;
  if(!b||s.mode!=='dungeon'||!s.location||!s.personalLights)return;
  const dark=currentIllumination(data,s)===0;
  if(Boolean(b.unlit)!==dark){
    if(dark)b.unlit=true;else {delete b.unlit;delete b.shadePending;}
    for(const enemy of b.enemies)scaleForDarkness(enemy,dark,battleAlive(s,enemy));
    b.log.push(dark?'戦場が真っ暗になった。くらがり以外の敵は全能力が2倍になり、生存中の敵のHP・MPが全回復した。':'戦場に灯りが戻った。敵の能力が元に戻った。');
    if(dark&&!opening&&fireRun(data,s)?.spec.threat.encounterPool.some(e=>data.encounters[e.encounter]?.enemies.includes('kuragari')))b.shadePending=true;
  }
  if(b.shadePending&&(b.enemies.some(e=>e.id==='kuragari'&&battleAlive(s,e))||summonKuragari(engine)))delete b.shadePending;
}
const oilHunters=new Set(['kagaribi_oil_rat','kagaribi_oil_wax','kagaribi_oil_beetle','slime_5_oil','slime_15_codliver','slime_25_oilking']);
export function enemyLampAction(engine,enemy){
  const {state:s,data}=engine,b=s.battle;
  if(s.mode!=='dungeon'||!s.personalLights)return false;
  if(oilHunters.has(enemy.id)&&b.round%2===0){
    const l=partyLamps(s).filter(l=>l.fuel>0).sort((a,b)=>b.fuel-a.fuel||a.id-b.id)[0];
    if(!l)return false;
    const n=Math.min(l.fuel,enemy.id==='slime_25_oilking'?20:10);l.fuel-=n;
    if(!l.fuel)l.lit=false;
    b.log.push(`${enemy.name}が${lampName(data,l)}から燃料を${n}吸い取った。残り${l.fuel}。`);
    publishLamps(data,s);updateBattleLight(engine);return true;
  }
  if(enemy.id==='rainmantle_archer_ant'&&b.round%3===0&&!b.fieldDoused){
    const ctx=fireContext(data,s);
    if(ctx){
      for(const {id} of fireEnvironment(ctx).sources){
        const fixture=ctx.persistent.fixtures[id];
        if(fixture)Object.assign(fixture,{lit:false,effect:null,fuel:0});
        else if(data.maps[s.location.map].objects.some(o=>o.id===id&&o.fire))s.objects[s.location.map+'/'+id]='extinguished';
      }
      signalFieldChange(data,s,'light','object');
    }
    b.fieldDoused=true;b.log.push(`${enemy.name}の雨矢が戦場の灯火を消した。`);updateBattleLight(engine);return true;
  }
  if(enemy.id==='slime_25_pot'&&b.round%3===0&&b.shadowThrough!==b.round){
    b.shadowThrough=b.round;b.log.push(`${enemy.name}が戦場を暗闇で覆った。この巡は灯具の光も届かない。`);updateBattleLight(engine);return true;
  }
  return false;
}
