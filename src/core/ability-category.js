// Display categories are explicit: MP costs, elements and healing alone do not
// distinguish a spell from alchemy, breathing, songs or weapon techniques.
const magicSkills=new Set(['gust_spell','skeleton_frost','family_skeleton_20_twoheads','fire','heal','cleanse','ice','lightning','firestorm','ice_bind','rune_armor','thundercloud','twin_thunder','flameblade','watergate_spellblade','greater_heal','purify','holy_guard','holy_light','lamplight','roots','blood_light','homeward','repel_kuragari','valley_curse','waterway_spark','mine_salt_bolt','exp_chain_flame','exp_ice_needles','exp_chain_thunder']);
const magicAbilities=new Set(['kuragari_ward','kindle_calm','kindle_lure','read_path','field_prayer','water_breath','dry_clothes','exp_oil_spark']);
// Class spell IDs encode the authored category in both battle and exploration catalogs.
export function abilityCategory(id,field=false){
  const spell=(field?magicAbilities:magicSkills).has(id)||(typeof id==='string'&&id.startsWith('class_magic_'));
  return spell?'magic':'skills';
}

export function abilityKind(id, field) {
  const kind = abilityCategory(id, field) === 'magic' ? 'magic' : 'skill';
  return field ? 'field-' + kind : kind;
}
