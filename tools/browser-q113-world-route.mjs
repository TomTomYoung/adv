import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import * as snow from '../tests/q113-world-helpers.mjs';
import {worldRouteFixtures} from './world-route-browser-fixtures.mjs';
import {runCharacterArtSmoke} from './character-art-browser.mjs';
import {measureWorldRoutes} from './measure-world-routes.mjs';

const output=process.env.ADV_BROWSER_OUTPUT??'/tmp/q113-snow';
await fs.mkdir(output,{recursive:true});process.env.ADV_BROWSER_OUTPUT=output;
const trials=measureWorldRoutes(snow,[1,2,3],snow.catalog.quests.e2.q113.parties);
assert.equal(trials.length,snow.routes.q113.length*18);
await fs.writeFile(path.join(output,'normal-trials.json'),JSON.stringify(trials,null,2));
await runCharacterArtSmoke({...worldRouteFixtures('q113',snow),group:'q113-snow',folder:'generated'});
