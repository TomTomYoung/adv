import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import * as ferry from '../tests/q114-world-helpers.mjs';
import {worldRouteFixtures} from './world-route-browser-fixtures.mjs';
import {runCharacterArtSmoke} from './character-art-browser.mjs';
import {measureWorldRoutes} from './measure-world-routes.mjs';

const output=process.env.ADV_BROWSER_OUTPUT??'/tmp/q114-ferry';
await fs.mkdir(output,{recursive:true});process.env.ADV_BROWSER_OUTPUT=output;
const trials=measureWorldRoutes(ferry,[1,2,3],ferry.catalog.quests.e2.q114.parties);
assert.equal(trials.length,ferry.routes.q114.length*18);
await fs.writeFile(path.join(output,'normal-trials.json'),JSON.stringify(trials,null,2));
await runCharacterArtSmoke({...worldRouteFixtures('q114',ferry),group:'q114-ferry',folder:'generated'});
