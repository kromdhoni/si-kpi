import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { classRosters } from '../src/data/students';

const sa = JSON.parse(readFileSync(resolve(process.cwd(), 'service-account.json'), 'utf8'));
initializeApp({ credential: cert(sa), projectId: 'si-kpi-ypm14' });
const db = getFirestore();
const PIN = process.env.SEED_PIN || '123456';

async function main() {
  const rows = ['nis,email,pin,nama,kelas,role'];
  const all = classRosters.flatMap((r) => r.students.map((s) => ({ ...s, kelas: r.className })));
  for (const s of all) {
    rows.push(`${s.nis},${s.nis}@si-kpi.sch.id,${PIN},${s.nama},${s.kelas},siswa`);
  }
  // guru-admin
  const gsnap = await db.collection('users').where('role', '==', 'guru-admin').get();
  gsnap.forEach((d) => {
    const u = d.data();
    rows.push(`${d.id},${u.email},${PIN},${u.nama},-,guru-admin`);
  });
  // ortu
  const osnap = await db.collection('users').where('role', '==', 'orang-tua').get();
  osnap.forEach((d) => {
    const u = d.data();
    rows.push(`${d.id},${u.email},${PIN},${u.nama},${u.kelas || ''},orang-tua`);
  });
  const out = resolve(process.cwd(), 'seed-credentials.csv');
  writeFileSync(out, rows.join('\n'), 'utf8');
  console.log(`✅ Tulis ${rows.length - 1} baris -> ${out}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
