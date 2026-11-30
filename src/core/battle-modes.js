export const gridBattleEnabled = data => data.game.battle?.gridEnabled === true;

export function battleModes(data) {
  return gridBattleEnabled(data) ? ['classic', 'grid', 'frontline'] : ['classic', 'frontline'];
}

// Keep archived preferences and encounter definitions readable under either release setting.
export function playableBattleMode(data, mode) {
  return mode === 'grid' && !gridBattleEnabled(data) ? 'classic' : mode;
}
