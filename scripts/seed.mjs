import admin from 'firebase-admin';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const serviceAccount = require(path.join(__dirname, '..', 'service-account.json'));

if (!getApps().length) {
  initializeApp({ credential: cert(serviceAccount) });
}

const auth = getAuth();
const db = getFirestore();

const DEFAULT_PIN = '123456';
const DAYS = 30;

function randomStatus(tepatWeight = 0.6, qadhaWeight = 0.25) {
  const r = Math.random();
  if (r < tepatWeight) return 'tepat';
  if (r < tepatWeight + qadhaWeight) return 'qadha';
  return 'tidak';
}

function generateJurnal(days) {
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const tanggal = d.toISOString().slice(0, 10);
    result.push({
      tanggal,
      subuh: randomStatus(),
      dzuhur: randomStatus(0.7),
      ashar: randomStatus(0.7),
      maghrib: randomStatus(0.75),
      isya: randomStatus(0.65),
      dhuha: Math.random() < 0.6,
      istighosah: Math.random() < 0.5,
    });
  }
  return result;
}

const classData = {
  'XI TJKT': [
    'ADINDA DWI SALSABILA', 'AHMAD MIQDAR ZULFIKAR', 'AKHMAD YULIANTO CAHYONO ADI',
    'ARGA ALFIAN AGUSTINO', 'DESTA ZARQY AMALIYAH', 'EVAN SETIAWAN',
    'GADIS NAZWA AINIS RACHAM', 'HILMI AHMAD KHOLIL', 'LIAN NOVIA MUSLIM',
    'M. FITRAH UBAIDILLAH', 'M. SEFTYAN AUNUR ROHMAN', 'MUHAMMAD ZIDAN AMRULLOH',
    'MUKHAMMAT WAHYU DWI SAPUTRA', 'RAKA SETIYAWAN', 'REHAN SEBASTIAN SALIM',
    'REZA HIJROTUL ISLAMIYAH', 'ERICK RAFFISHA PUTRA PRATAMA', 'NATASYA VIVIANA AVIVA',
  ],
  'XI TKRO 1': [
    'ABDUL WAHAB', 'ACHMAD LUKMAN NUR AFANDI', 'ACHMAD RENNO FIRANSYAH PUTRA',
    'ACHMAD RIZAL ZULIANTO', 'ADITYA SETIAWAN', 'AHCMAT MUHAJIR',
    'AHMAD DIKI SANTOSO', 'AHMAD FEBIANTO AGUSTINA', 'AHMAD IBRAHIM',
    'AHMAD IKMALUDIN ARSAFI', 'AHMAD RIFKI FIRMANSYAH', 'AHMAD ZENDI SAPUTRA',
    'ALFAN WAHYU OCTA', 'ALFIN WAHYU OCTA', 'ALHABSI ALFIAN SUSENO',
    'ALI NUR FAIZIN', 'ALIF ARDIANSYAH SAPUTRA', 'ALVIAN DWI PERMANA',
    'ALVINO NAUVAL DZAKI', 'BAMBANG ARDIANSYAH PUTRA', 'BARA BAJA ANDROMEDA',
    'BIMA ADE JABBARUDIN AKBAR', 'CATUR PUTRA ADI NATA', 'DIMAS ANDRIAN MAULANA PUTRA',
    'DINO ANJASARI', 'DION ADIT YULIANTO', 'DYGTO FAUSTA YUDHISTIRA',
    'FAHRI ADITYA PUTRA PRATAMA', 'FAISAL IBRAHIM', 'FAIZUL ANWAR ALGIFARI',
    'FAJAR DWIE FEBRIANTOH',
  ],
  'XI TKRO 2': [
    'FARDHAN AL-FIANDA SAHARA', 'FEBRIANTO ADITYA PRATAMA', 'FEBY DWI CAHYO',
    'FIKI ADI SAPUTRA', 'FIRMAN ADI PRASETYA', 'FIRMANSYAH AZIZ SAPUTRA',
    'GILANG AL-AMIN', 'HABIB MAULANA', 'HENDRIK PRASETYA',
    'ILHAM ARDIANSYAH', 'ILHAM MAULANA CANDRA', 'IMAM WAHYUDI',
    'IQBAL PRATAMA', 'JUANDA KURNIAWAN', 'KHOIRUR ROZIQIN',
    'M. AGUS BUDIARTO', 'M. DIMAS ADI SAPUTRA', 'M. FEBRIAN DWI SAPUTRA',
    'M. RIZAL ZAINURI', 'M. YOGA PRATAMA', 'MIFTAHUL RIDHO',
    'MOCH. NASRULLOH MIFTAKUL I.', 'MOHAMMAD ALIF ALFIN NUR H.', 'MOHAMMAD FEBRIANTO',
    'MOHAMMAD FIRMANSYAH', 'MOHAMMAD RIZAL EFENDI', 'MOHAMMAD SYAHRUL MUBAROK',
    'MUHAMMAD ALIFFIANDIKA FEBRIAN', 'MUHAMMAD BAGUS SUPRIATNA', 'MUHAMMAD FAIZ ABROR',
    'MUHAMMAD LUTFI ARDIANSYAH', 'MUHAMMAD MAULANA IBRAHIM', 'MUHAMMAD RIDHO FIRMANSYAH',
  ],
  'XI TKRO 3': [
    'MUHAMMAD SYAHFA AL-GIFARI', 'MUKHAMMAD ARIFAI', 'NANDA DWI FIRMANSYAH',
    'NOVAL PRATAMA', 'OKTA RIDHO FIRMANSYAH', 'PRASETYO ADI NUGROHO',
    'RADITYA ARDIANSYAH', 'RENO ADITYA WIJAYA', 'REZA ARDIAN SAPUTRA',
    'RIDHO FEBRIAN ANDRIAN', 'RIDHO PRASETYA', 'RIZAL HUMAIDI ABROR',
    'RIZKY PRATAMA ADITYA', 'SEPTIAN DWI FIRMANSYAH', 'SURYADI ARDIANSYAH',
    'SYAMSUL ARIFIN', 'TEGUH ADI SAPUTRA', 'TRI AGUNG PRIBADI',
    'TRI SETYO NUGROHO', 'VICKY FERNANDA', 'WISNU AJI PRASETYO',
    'MOKHAMMAD AGUS FIRMANSYAH', 'RAKA MAULANA SYAH', 'RIZALDI RAMADHANI',
    'MOHAMMAD DIMAS OKTAVIAN', 'GILANG DWI PRAYOGA', 'MOHAMMAD IQBAL ALAMSYAH',
    'ACHMAD CHOIRU ROZIKIN',
  ],
  'XII TJKT': [
    'ACHMAD FAHRURROZI', 'ACHMAD FEBRIANTO', 'ACHMAD KHOLIS SYUKRON',
    'ACHMAD SYAH ALAM AL FARIZI', 'ADITYA FIRMANSYAH', 'ADITYA IRAWAN SAPUTRA',
    'AHMAD NUR ANSHORI', 'AHMAD RASYID AL FATAH', 'AKHMAT LUTFI',
    'ALIF DWI SAPUTRA', 'ANANG FAUZI', 'ANGGUN NOVITASARI',
    'ANJAS SETIAWAN', 'ARMAN NUR FAIZI', 'AYU WULAN DARI',
    'BAGUS RIZAL ARDIAN', 'BAYU PRATAMA', 'CHUSNUL CHOTIMAH',
    'DEA AYU NOVITA SARI', 'DEVI ANDRIANI', 'DEVI FITRIANA',
    'DEWI MASITHOH', 'DIAH AYU PUSPITA SARI', 'DIMAS ARDIAN SAPUTRA',
    'DIMAS HERLAMBANG', 'DWI SUSANTI', 'FIKI ARIYANTI SAFITRI',
    'FINDA WIJAYANTI', 'GANDIS PROBOWATI', 'HALIMATUS SA DIYAH',
  ],
  'XII TKRO 1': [
    'IMAM SYAFII', 'INTAN PERMATA SARI', 'IRMA DWI LESTARI',
    'ISNAINI NOVIANTI', 'KHOLIFATUZ ZAKIYAH', 'LAILATUL MAGHFIROH',
    'M. FAHRUR ROSI', 'M. RENDI IRAWAN', 'MASRURIN',
    'MIFTAHUR ROHMAN', 'MOH. IQBAL MAULANA MALIK', 'MOHAMMAD FARIH ULINNUHA',
    'MOHAMMAD SYAHRUL ADI SAPUTRA', 'MUHAMMAD ADIB FAWAID', 'MUHAMMAD ALIFFIAN MAULANA',
    'MUHAMMAD ANDRE SAPUTRA', 'MUHAMMAD ARIFIN ILMI', 'MUHAMMAD FIRMANSYAH',
    'MUHAMMAD IBNU HIBATULLOH', 'MUHAMMAD IKHSAN BACHTIAR', 'MUHAMMAD IMAMUL MUTTAQIN',
    'MUHAMMAD KHOIRUL ANAM', 'MUHAMMAD NAJIB', 'MUHAMMAD NASRULLOH',
    'MUHAMMAD NUR FAUZI', 'MUHAMMAD RIDWAN FEBRIANTO', 'MUHAMMAD ZIDAN AL GHIFARI',
    'MUKHAMMAD ICHWANUDIN', 'NUR LAILATUL FITRIA', 'OKTA VIAN SAPUTRA',
  ],
  'XII TKRO 2': [
    'RENDI DWI SAPUTRA', 'REZA ADITYA PRATAMA', 'REZA FAUZI', 'RISKI',
    'RIZKI APRILLIYANTO', 'ROBIATUL ADAWIYAH', 'SALSABILA PUTRI FEBRIANTI',
    'SELFIANDINI', 'SELVI ARIANTI', 'SELVIA RAHAYU', 'SITI MAGHFIROTUN NAJAH',
    'SITI NUR HALIZA', 'SRI ULFA NUR AINI', 'SULISTIANI', 'TEGUH DWI SAPUTRO',
    'VICKY DWI SAPUTRA', 'VIVI NURUL AINI', 'WIWIK IRMAYANTI', 'YULIANINGSIH',
    'ZAKIYATUL INAYAH', 'ZIDAN', 'MOH. AGUS SETIAWAN',
  ],
  'XII TKRO 3': [
    'ACHMAD ADI PRASETYO', 'ACHMAD FAHRUDIN', 'ACHMAD YUSRON NAUFAL',
    'ADITYA PRATAMA', 'AHMAD HERIYANTO', 'AHMAD NIZAR ZULFIKAR',
    'AHMAD RIYAN SAPUTRA', 'AHMAD SYAIFULLOH', 'ALFAN ALIEF ALFARIZI',
    'ALI MAHFUDZ', 'ALIF RIZALDI', 'ALVIN DWI CAHYO', 'ANANG FEBRIANTO',
    'ANDIKA DWI SAPUTRA', 'ANDRE YOGA PRATAMA', 'AWALUDIN DWI SAPUTRO',
    'BAGUS SATRIA MAHARDIKA',
  ],
};

async function seed() {
  console.log('Memulai seed data...\n');

  let nisCounter = 1;
  let total = 0;

  for (const [kelas, names] of Object.entries(classData)) {
    console.log(`📋 Kelas ${kelas} (${names.length} siswa)`);

    for (const name of names) {
      const nis = `2024${String(nisCounter++).padStart(4, '0')}`;
      const email = `${nis}@si-kpi.sch.id`;
      const jurnal = generateJurnal(DAYS);

      try {
        const userRecord = await auth.createUser({
          email,
          password: DEFAULT_PIN,
          displayName: name,
        });

        await db.collection('users').doc(userRecord.uid).set({
          uid: userRecord.uid,
          role: 'siswa',
          nama: name,
          nis,
          kelas,
          email,
        });

        const batch = db.batch();
        for (const entry of jurnal) {
          const docRef = db.collection('journals').doc();
          batch.set(docRef, { nis, ...entry });
        }
        await batch.commit();

        total++;
        if (total % 20 === 0) {
          console.log(`  ✅ ${total} siswa terproses...`);
        }
      } catch (err) {
        if (err.code === 'auth/email-already-exists') {
          console.log(`  ⏭️  ${nis} sudah ada, skip`);
        } else {
          console.error(`  ❌ ${nis} (${name}): ${err.message}`);
        }
      }
    }
  }

  console.log(`\n🎉 Selesai! ${total} siswa berhasil di-seed.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Gagal:', err);
  process.exit(1);
});
