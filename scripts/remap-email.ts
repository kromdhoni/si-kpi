// Remap email Auth: {nis}@si-kpi.sch.id -> {nis}@sikpi.ypm14.com
// Firestore users/{nis} tetap (uid = nis tidak berubah).
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const sa = JSON.parse(readFileSync(resolve(process.cwd(), 'service-account.json'), 'utf8'));
if (!getApps().length) initializeApp({ credential: cert(sa), projectId: 'si-kpi-ypm14' });
const auth = getAuth();

async function main() {
  let next: string | undefined;
  let count = 0;
  let errCount = 0;
  do {
    const list = await auth.listUsers(1000, next);
    for (const u of list.users) {
      const oldEmail = u.email || '';
      if (oldEmail.endsWith('@si-kpi.sch.id')) {
        const nis = oldEmail.split('@')[0];
        const newEmail = `${nis}@sikpi.ypm14.com`;
        try {
          await auth.updateUser(u.uid, { email: newEmail, emailVerified: true });
          count++;
        } catch (e: any) {
          errCount++;
          if (errCount <= 5) console.error('Gagal', nis, e.code);
        }
      }
    }
    next = list.pageToken;
  } while (next);
  console.log(`[SELESAI] Email di-remap: ${count} | gagal: ${errCount}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
