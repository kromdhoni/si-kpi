// Deploy firestore.rules via Firebase Rules REST API pakai service-account token.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createSign } from 'node:crypto';
import https from 'node:https';

const sa = JSON.parse(readFileSync(resolve(process.cwd(), 'service-account.json'), 'utf8'));
const PROJECT = 'si-kpi-ypm14';
const BASE = `https://firebaserules.googleapis.com/v1/projects/${PROJECT}`;

// 1) JWT -> access token
const iat = Math.floor(Date.now() / 1000);
const jwtHeader = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
const jwtPayload = Buffer.from(JSON.stringify({
  iss: sa.client_email,
  scope: 'https://www.googleapis.com/auth/cloud-platform',
  aud: 'https://oauth2.googleapis.com/token',
  iat, exp: iat + 3600,
})).toString('base64url');
const sign = createSign('RSA-SHA256');
sign.update(`${jwtHeader}.${jwtPayload}`);
const jwt = `${jwtHeader}.${jwtPayload}.${sign.sign(sa.private_key, 'base64url')}`;

function postToken() {
  return new Promise((resolve, reject) => {
    const body = new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }).toString();
    const req = https.request('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(body) },
    }, (res) => {
      let d = ''; res.on('data', (c) => (d += c));
      res.on('end', () => resolve(JSON.parse(d)));
    });
    req.on('error', reject); req.write(body); req.end();
  });
}

function api(path, method, token, bodyObj) {
  return new Promise((resolve, reject) => {
    const data = bodyObj ? JSON.stringify(bodyObj) : '';
    const u = new URL(BASE + path);
    const req = https.request({
      hostname: u.hostname, path: u.pathname + u.search, method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
    }, (res) => {
      let d = ''; res.on('data', (c) => (d += c));
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch { resolve(d); } });
    });
    req.on('error', reject); if (data) req.write(data); req.end();
  });
}

const tok = await postToken();
const accessToken = tok.access_token || tok.id_token;
if (!accessToken) { console.error('Token gagal:', tok); process.exit(1); }
console.log('Token didapat (', tok.access_token ? 'access' : 'id', ')');

const rulesSource = readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8');
const rs = await api('/rulesets', 'POST', accessToken, {
  source: { files: [{ name: 'firestore.rules', content: rulesSource }] },
});
const rulesetName = rs.name;
console.log('Ruleset dibuat:', rulesetName);

// Create release dengan name fully-qualified di body
const rel = await api('/releases', 'POST', accessToken, {
  name: `${BASE}/releases/firebase.rules`,
  rulesetName,
});
console.log('Release:', rel.name || JSON.stringify(rel).slice(0, 150));
console.log('[SELESAI] firestore.rules ter-deploy');
