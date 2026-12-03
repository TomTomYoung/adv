import assert from 'node:assert/strict';
import {grantAvailable} from '../src/core/jobs.js';
import {classLevel} from '../src/core/skill-progression.js';

// Compare the complete old state after checking the two deliberate migration
// additions separately. Resource, position, VM, battle and reward fields are
// still compared exactly; a new field cannot silently disappear from this test.
export function assertClassMigrationOnly(actual,expected,data){
  const preserved=structuredClone(actual);
  assert.ok(data.jobProfile.classProgression,'class progression is enabled for the migration');
  for(const [actorId,before] of Object.entries(expected.actors)){
    const after=actual.actors[actorId];
    assert.equal(before.classBattles,undefined,'fixture predates class battle recording');
    assert.deepEqual(after.classBattles,{},`${actorId}: loading must not invent any class battles`);
    assert.deepEqual(after.weaponTypeUses,before.weaponTypeUses,`${actorId}: loading must not invent weapon uses`);
    assert.deepEqual(after.learnedSkills,before.learnedSkills,`${actorId}: loading must not award a new learned skill`);
    const compatibility={};
    for(const [jobId,job] of Object.entries(data.jobs)){
      assert.equal(classLevel(data,actual,actorId,jobId),1,`${actorId}/${jobId}: character level does not stand in for class battles`);
      const previous=job.grants.filter(g=>g.legacyActorLevel!==undefined&&g.legacyActorLevel<=before.level);
      if(previous.length)compatibility[jobId]=[...new Set(previous.map(g=>g.skill))];
      const switched={...actual,actors:{...actual.actors,[actorId]:{...after,job:jobId}}};
      for(const grant of previous)assert.equal(grantAvailable(data,switched,actorId,grant),true,`${actorId}/${jobId}/${grant.skill}: an old permission is retained`);
    }
    assert.deepEqual(after.legacyJobSkills??{},compatibility,`${actorId}: preserve only the old person-level permissions`);
    delete preserved.actors[actorId].classBattles;
    delete preserved.actors[actorId].legacyJobSkills;
  }
  assert.deepEqual(preserved,expected,'all pre-existing save fields remain unchanged');
}
