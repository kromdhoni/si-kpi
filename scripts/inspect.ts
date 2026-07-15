import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const sa = JSON.parse(readFileSync(resolve(process.cwd(), 'service-account.json'), 'utf8'));
const app = initializeApp({ credential: cert(sa), projectId: 'si-kpi-ypm14' });
const auth = getAuth(app);
const db = getFirestore(app);

const users = [];
let next = undefined;
do {
  const page = await auth.listUsers(1000, next);
  users.push(...page.users);
  next = page.pageToken;
} while (next);

console.log('TOTAL AUTH USERS:', users.length);
for (const u of users.slice(0, 15)) {
  console.log(`- uid=${u.uid} email=${u.email} name=${u.displayName}`);
}
// cek apakah ada email ber-pattern NIS
const nisUsers = users.filter((u) => u.email && u.email.endsWith('@si-kpi.sch.id'));
console.log('AUTH users dengan email @si-kpi.sch.id:', nisUsers.length);
for (const u of nisUsers.slice(0, 10)) console.log(`   uid=${u.uid} email=${u.email}`);

// Firestore users docs
const snap = await db.collection('users').get();
console.log('FIRESTORE users docs:', snap.size);
snap.forEach((d) => console.log(`   ${d.id} -> ${JSON.stringify(d.data()).slice(0, 80)}`));

// journals count
const jsnap = await db.collection('journals').limit(5).get();
console.log('journals sample size (limit5):', jsnap.size);
