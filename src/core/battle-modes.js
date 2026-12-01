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
