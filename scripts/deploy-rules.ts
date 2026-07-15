import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { initializeApp, cert, getApps } from 'firebase-admin/app';

const sa = JSON.parse(readFileSync(resolve(process.cwd(), 'service-account.json'), 'utf8'));
if (!getApps().length) initializeApp({ credential: cert(sa), projectId: 'si-kpi-ypm14' });

// Ambil OAuth2 access token dari service account (scope firebaserules)
// Cara langsung: buat JWT assertion manual ke OAuth endpoint
import { createSign } from 'node:crypto';
import { request } from 'node:https';

const iat = Math.floor(Date.now() / 1000);
const exp = iat + 3600;
const jwtHeader = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
const jwtPayload = Buffer.from(JSON.stringify({
  iss: sa.client_email,
  scope: 'https://www.googleapis.com/auth/cloud-platform',
  aud: 'https://oauth2.googleapis.com/token',
  iat, exp,
})).toString('base64url');
const sign = createSign('RSA-SHA256');
sign.update(`${jwtHeader}.${jwtPayload}`);
const signature = sign.sign(sa.private_key, 'base64url');
const jwt = `${jwtHeader}.${jwtPayload}.${signature}`;

const body = new URLSearchParams({
  grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
  assertion: jwt,
}).toString();

const tokenReq = request('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body) },
}, (res) => {
  let data = '';
  res.on('data', (c) => (data += c));
  res.on('end', () => {
    console.error('TOKEN RESP:', data.slice(0, 300));
    const tok = JSON.parse(data);
    const accessToken = tok.access_token || tok.id_token;
    if (!accessToken) { console.error('No token:', data); process.exit(1); }
    deployRules(accessToken);
  });
});
tokenReq.write(body);
tokenReq.end();

async function deployRules(token: string) {
  const rulesSource = readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8');
  const base = 'https://firebaserules.googleapis.com/v1/projects/si-kpi-ypm14';
  // 1) create ruleset
  const rs = await api(`${base}/rulesets`, 'POST', token, {
    source: { files: [{ name: 'firestore.rules', content: rulesSource }] },
  });
  if (!rs || !rs.name) { console.error('Ruleset create gagal:', JSON.stringify(rs)); process.exit(1); }
  console.error('RULESET NAME:', rs.name);
  const rulesetId = rs.name.split('/').pop();
  console.log('Ruleset:', rulesetId);
  // 2) create release: POST /releases, name relative
  const rel2 = await api(`${base}/releases`, 'POST', token, {
    name: 'firebase.rules',
    rulesetName: `${base}/rulesets/${rulesetId}`,
  });
  console.log('Release done:', JSON.stringify(rel2).slice(0, 200));
}

function api(url: string, method: string, token: string, bodyObj: any) {
  return new Promise<any>((resolve, reject) => {
    const data = JSON.stringify(bodyObj);
    const u = new URL(url);
    const req = request({
      hostname: u.hostname,
      path: u.pathname + u.search,
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
    }, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch { resolve(d); } });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}
