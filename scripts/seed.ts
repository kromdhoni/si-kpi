/**
 * SEED FINAL SI-KPI — konsisten dengan AuthContext.login(nis, pin)
 *   NIS          = 8 digit (20240001, ...) — lihat src/data/students.ts (classRosters)
 *   email Auth  = `${nis}@sikpi.ypm14.com`   (Firebase valid, tanpa .com ditolak)
 *   password    = PIN (default 123456)
 *   doc users   = users/{nis}  { role, nama, nis, kelas }
 *   journals    = journals/{nis}_{tanggal}
 *
 * Jalankan:
 *   GOOGLE_APPLICATION_CREDENTIALS=$(pwd)/service-account.json \
 *   ./node_modules/.bin/tsx scripts/seed.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const sa = JSON.parse(readFileSync(resolve(process.cwd(), 'service-account.json'), 'utf8'));
if (!getAppsSafe()) initializeApp({ credential: cert(sa), projectId: 'si-kpi-ypm14' });
function getAppsSafe() {
  try { return (require('firebase-admin/app') as any).getApps().length > 0; } catch { return false; }
}

const auth = getAuth();
const db = getFirestore();

const PIN = process.env.SEED_PIN || '123456';
const EMAIL_DOMAIN = 'sikpi.ypm14.com';

// ---- Parse classRosters dari students.ts secara andal ----
const src = readFileSync(resolve(process.cwd(), 'src/data/students.ts'), 'utf8');
const start = src.indexOf('export const classRosters');
if (start < 0) { console.error('classRosters tidak ditemukan'); process.exit(1); }
// cari '[' pertama setelah deklarasi, lalu ']' penutup array pertama
const arrStart = src.indexOf('[', start);
const arrEnd = src.indexOf('];', arrStart) + 1; // indeks ']' penutup
let arrText = src.slice(arrStart, arrEnd);
arrText = arrText.replace(/(\w+):/g, '"$1":'); // quote bare keys
const classRosters: Array<{ className: string; students: Array<{ nis: string; nama: string }> }> = eval('(' + arrText + ')');

function emailFor(nis: string) { return `${nis}@${EMAIL_DOMAIN}`; }

async function ensureAuthUser(email: string, uid: string) {
  try { return await auth.getUser(uid); }
  catch {
    try { return await auth.createUser({ uid, email, emailVerified: true, password: PIN }); }
    catch (e: any) {
      if (e.code === 'auth/email-already-exists') return auth.getUserByEmail(email);
      if (e.code === 'auth/uid-already-exists') return auth.getUser(uid);
      throw e;
    }
  }
}

function todayMinus(i: number): string {
  const d = new Date();
  d.setDate(d.getDate() - i);
  return d.toISOString().slice(0, 10);
}

const STATUS = ['tepat', 'tepat', 'qadha', 'tidak'] as const;
const pick = () => STATUS[Math.floor(Math.random() * STATUS.length)];

async function seed() {
  let siswaKe = 0;
  const credLines = ['NIS,PIN,Email,Nama,Kelas,Role'];

  for (const roster of classRosters) {
    for (const s of roster.students) {
      const nis = s.nis;
      const email = emailFor(nis);
      await ensureAuthUser(email, nis);
      await db.collection('users').doc(nis).set({
        role: 'siswa', nama: s.nama, nis, kelas: roster.className,
      });
      // 30 hari jurnal (batch per siswa)
      const batch = db.batch();
      for (let i = 0; i < 30; i++) {
        const tgl = todayMinus(i);
        const ref = db.collection('journals').doc(`${nis}_${tgl}`);
        batch.set(ref, {
          uid: nis, nis, tanggal: tgl,
          subuh: pick(), dzuhur: pick(), ashar: pick(), maghrib: pick(), isya: pick(),
          dhuha: Math.random() > 0.5, istighosah: Math.random() > 0.5,
          createdAt: new Date().toISOString(),
        });
      }
      await batch.commit();
      credLines.push(`${nis},${PIN},${email},${s.nama},${roster.className},siswa`);
      siswaKe++;
    }
  }
  console.log(`[SEED] Siswa: ${siswaKe} | Jurnal: ${siswaKe * 30}`);

  // Guru-admin
  const guruUid = 'admin-guru';
  await ensureAuthUser(`admin@${EMAIL_DOMAIN}`, guruUid);
  await db.collection('users').doc(guruUid).set({
    role: 'guru-admin', nama: 'Admin SI-KPI', nis: '-', kelas: '-',
  });
  credLines.push(`admin,${PIN},admin@${EMAIL_DOMAIN},Admin SI-KPI,-,guru-admin`);
  console.log(`[SEED] Guru-admin: admin@${EMAIL_DOMAIN}`);

  // Orang tua (anak NIS pertama = 20240001)
  const anakNis = classRosters[0].students[0].nis;
  const ortuUid = `ortu-${anakNis}`;
  await ensureAuthUser(`ortu${anakNis}@${EMAIL_DOMAIN}`, ortuUid);
  await db.collection('users').doc(ortuUid).set({
    role: 'orang-tua', nama: `Ortu ${classRosters[0].students[0].nama}`, nis: anakNis, kelas: '-', anakNis,
  });
  credLines.push(`ortu${anakNis},${PIN},ortu${anakNis}@${EMAIL_DOMAIN},Ortu ${classRosters[0].students[0].nama},-,orang-tua`);
  console.log(`[SEED] Ortu: ortu${anakNis}@${EMAIL_DOMAIN} (anak ${anakNis})`);

  writeFileSync(resolve(process.cwd(), 'seed-credentials.csv'), credLines.join('\n'));
  console.log('[SELESAI] seed-credentials.csv dibuat');
}

seed().catch((e) => { console.error(e); process.exit(1); });
