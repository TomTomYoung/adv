export const gridBattleEnabled = data => data.game.battle?.gridEnabled === true;

export const frontlineBattleEnabled = data => data.game.battle?.frontlineEnabled === true;

export function battleModes(data) {
  const modes = ['classic'];
  if (gridBattleEnabled(data)) modes.push('grid');
  if (frontlineBattleEnabled(data)) modes.push('frontline');
  return modes;
}

// Keep archived preferences and encounter definitions readable under either release setting.
export function playableBattleMode(data, mode) {
  if (mode === 'frontline' && !frontlineBattleEnabled(data)) return 'classic';
  return mode === 'grid' && !gridBattleEnabled(data) ? 'classic' : mode;
}

// Legacy saves may request auto or a now-frozen mode. A running battle keeps its own mode.
export function playerBattleMode(data,preference){
  const mode=preference&&preference!=='auto'?preference:data.game.battle?.defaultMode??'classic';
  return playableBattleMode(data,mode);
}

export function floorBattlePool(data, state, map) {
  if (playerBattleMode(data, state.battleModePreference) === 'frontline' && map.frontlineEncounterPool) {
    return map.frontlineEncounterPool;
  }
  return map.encounterPool;
}
