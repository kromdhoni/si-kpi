import { readFileSync } from 'fs';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const sa = require(path.join(__dirname, '..', 'service-account.json'));

const { GoogleAuth } = require('google-auth-library');
const authClient = new GoogleAuth({ credentials: sa, scopes: 'https://www.googleapis.com/auth/cloud-platform' });
const token = await authClient.getAccessToken();

const project = sa.project_id;

// Step 1: read rules file
const rules = readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf-8');

// Step 2: create ruleset
const createRes = await fetch(`https://firebaserules.googleapis.com/v1/projects/${project}/rulesets`, {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
  body: JSON.stringify({ source: { files: [{ name: 'firestore.rules', content: rules }] } }),
});
const created = await createRes.json();
if (!created.name) { console.error('Create failed:', JSON.stringify(created)); process.exit(1); }
console.log('Ruleset created:', created.name);

// Step 3: Check current release
const getRes = await fetch(`https://firebaserules.googleapis.com/v1/projects/${project}/releases/cloud.firestore`, {
  headers: { Authorization: 'Bearer ' + token },
});
if (getRes.status === 200) {
  const existing = await getRes.json();
  console.log('Existing release:', existing.name);
}

// Step 4: create or update release
const releaseRes = await fetch(`https://firebaserules.googleapis.com/v1/projects/${project}/releases`, {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: `projects/${project}/releases/cloud.firestore`,
    rulesetName: created.name,
  }),
});
const released = await releaseRes.json();
if (released.error) {
  // Try PATCH if already exists
  console.log('POST failed, trying PATCH:', released.error.message);
  const patchRes = await fetch(`https://firebaserules.googleapis.com/v1/projects/${project}/releases/cloud.firestore`, {
    method: 'PATCH',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: `projects/${project}/releases/cloud.firestore`,
      rulesetName: created.name,
    }),
  });
  const patched = await patchRes.json();
  console.log('Patch result:', JSON.stringify(patched, null, 2));
  process.exit(0);
}
console.log('Release result:', JSON.stringify(released, null, 2));
