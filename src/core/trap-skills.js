export const TRAP_KINDS = ['barb','net','siphon','soot','snare','bell','ceiling','fireline','vise','coffin','treadle','legacy','ring','gutter','fork','return','cup','beacon','chime','lifeline','pendulum','dummy'];

export function trapSkillChoices(data,level) {
  return Object.entries(data.jobProfile.personalSkills.nio).filter(([id,lv])=>
    lv<=level && data.skills[id]?.effects[0]?.type==='set_trap').map(([id])=>id);
}

export const TRAP_DURATION = {dummy:3,legacy:3,ring:3,gutter:3,fork:2,return:3,cup:3,beacon:4,chime:4,lifeline:3};
