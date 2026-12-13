import {fieldIds} from '../tools/build-field-routes.mjs';
// These world routes use places introduced after the historical geography fixtures.
// Load their original quest scripts when rebuilding an edition against those maps.
export function useQuestsBeforeGeographyExpansion(edition) {
  delete edition.geographyUpgrade;
  for (const id of ['q007','q009','q010','q011','q014','q015','q017','q018','q020','q021','q022','q023','q024','q025','q026','q027','q028','q029','q030','q101','q102','q103','q104','q105','q106','q107','q108','q109','q110','q111','q112','q113','q114',...fieldIds]) {
    delete edition.questOverrides[id];
  }
}

// Archived geography patches include the old square background in their input
// hash. Use the matching town data when constructing a pre-remake save, keeping
// the original fingerprints and the production loader's checks intact.
export async function readBeforeSquareRemake(read,file) {
  const value=await read(file);
  if(file==='data/locations.json') value.hikarigaeri_square.background='location_square';
  if(file==='data/scenario-editions/e2/geography.json'){
    // Older Salome upgrades start after this exact first-stage square patch.
    const before=await read('tests/fixtures/e2-geography-before-observatory.json');
    const square=p=>p.group==='locations'&&p.id==='hikarigaeri_square';
    value.patches=value.patches.map(p=>square(p)?before.patches.find(square):p);
  }
  return value;
}
