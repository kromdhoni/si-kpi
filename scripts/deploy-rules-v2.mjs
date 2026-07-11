import { readFileSync } from 'fs';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const sa = require(path.join(__dirname, '..', 'service-account.json'));

const { initializeApp, cert, getApps } = require('firebase-admin');
const { getSecurityRules } = require('firebase-admin/security-rules');

if (getApps().length === 0) {
  initializeApp({ credential: cert(sa) });
}

const rulesContent = readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf-8');

const rulesClient = getSecurityRules();

const ruleset = await rulesClient.createRuleset({
  name: 'firestore.rules',
  content: rulesContent,
});
console.log('Ruleset created:', ruleset.name);

await rulesClient.releaseFirestoreRuleset(ruleset.name);
console.log('Release successful!');
console.log('\nVerifying current release:');
const current = await rulesClient.getRulesetForRelease('cloud.firestore');
console.log('Current ruleset:', current.name, '| Created:', current.createTime);
