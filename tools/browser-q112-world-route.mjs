import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import * as rescue from '../tests/q112-world-helpers.mjs';
import {worldRouteFixtures} from './world-route-browser-fixtures.mjs';
import {runCharacterArtSmoke} from './character-art-browser.mjs';
import {measureWorldRoutes} from './measure-world-routes.mjs';

const output=process.env.ADV_BROWSER_OUTPUT??'/tmp/q112-rescue';
await fs.mkdir(output,{recursive:true});process.env.ADV_BROWSER_OUTPUT=output;
const trials=measureWorldRoutes(rescue,[1,2,3],rescue.catalog.quests.e2.q112.parties);
assert.equal(trials.length,rescue.routes.q112.length*18);
await fs.writeFile(path.join(output,'normal-trials.json'),JSON.stringify(trials,null,2));
await runCharacterArtSmoke({...worldRouteFixtures('q112',rescue),group:'q112-rescue',folder:'generated'});
