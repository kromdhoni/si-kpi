import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const serviceAccount = require('../service-account.json');

if (!getApps().length) {
  initializeApp({ credential: cert(serviceAccount) });
}
const db = getFirestore();

const materials = [
  {
    judul: 'Tata Cara Sholat Wajib',
    kategori: 'amaliyah',
    subKategori: 'Tata Cara',
    konten: `Sholat wajib adalah ibadah utama dalam Islam. Berikut tata cara sholat wajib yang benar:\n\n1. **Berdiri tegak** menghadap kiblat\n2. **Takbiratul Ihram** (Allahu Akbar)\n3. **Membaca Doa Iftitah**\n4. **Membaca Al-Fatihah**\n5. **Membaca surat pendek**\n6. **Rukuk** dengan tuma'ninah\n7. **I'tidal**\n8. **Sujud** dengan tuma'ninah\n9. **Duduk di antara dua sujud**\n10. **Sujud kedua**\n11. **Duduk tasyahud awal** (sholat 3/4 rakaat)\n12. **Duduk tasyahud akhir**\n13. **Salam**`,
    fileURL: 'https://firebasestorage.googleapis.com/v0/b/si-kpi-ypm14.firebasestorage.app/o/contoh-modul-sholat.pdf',
    fileName: 'Panduan Sholat Wajib.pdf',
    createdBy: 'seed',
    createdAt: new Date(),
  },
  {
    judul: 'Keutamaan Sholat Dhuha',
    kategori: 'pembelajaran',
    subKategori: 'Hadits',
    konten: `Sholat Dhuha adalah sholat sunnah yang dikerjakan pada waktu dhuha (pagi hari setelah matahari terbit hingga menjelang dzuhur).\n\n**Keutamaan Sholat Dhuha:**\n\n1. **Sedekah untuk seluruh sendi tubuh** - Rasulullah ﷺ bersabda: "Setiap pagi, setiap ruas tubuh kalian harus bersedekah. Maka bacaan tasbih adalah sedekah, tahmid sedekah, tahlil sedekah, takbir sedekah, amar ma'ruf sedekah, nahi munkar sedekah. Semua itu bisa diganti dengan dua rakaat sholat Dhuha." (HR. Muslim)\n\n2. **Pintu rezeki** - Allah berfirman dalam hadits qudsi: "Wahai anak Adam, janganlah engkau malas mengerjakan empat rakaat di awal harimu, niscaya akan Aku cukupkan kebutuhanmu di akhir hari." (HR. Ahmad)\n\n3. **Pahala seperti haji dan umrah** - Rasulullah ﷺ bersabda: "Barangsiapa yang mengerjakan sholat Subuh berjamaah, kemudian duduk berdzikir hingga matahari terbit, lalu sholat dua rakaat (Dhuha), maka ia mendapat pahala seperti haji dan umrah." (HR. Tirmidzi)\n\n**Waktu Pelaksanaan:** Mulai 15-20 menit setelah matahari terbit hingga 15 menit sebelum dzuhur.\n\n**Jumlah Rakaat:** Minimal 2 rakaat, maksimal 8 rakaat (dikerjakan 2-2).`,
    imageURL: 'https://images.unsplash.com/photo-1584556812952-905ffd0c611a?w=600&q=80',
    featured: true,
    createdBy: 'seed',
    createdAt: new Date(),
  },
  {
    judul: 'Hafalan Surat Pendek / Juz Amma',
    kategori: 'pembelajaran',
    subKategori: 'Al-Quran',
    konten: `Juz Amma (Juz 30) adalah juz terakhir dalam Al-Quran yang terdiri dari surat-surat pendek yang mudah dihafal. Cocok untuk pemula dan anak-anak.\n\n**Daftar Surat:**\n1. An-Naba' (ayat 1-40) - Berita Besar\n2. An-Nazi'at (ayat 1-46) - Malaikat yang Mencabut\n3. 'Abasa (ayat 1-42) - Ia Bermuka Masam\n4. At-Takwir (ayat 1-29) - Menggulung\n5. Al-Infithar (ayat 1-19) - Terbelah\n6. Al-Muthaffifin (ayat 1-36) - Orang-orang yang Curang\n7. Al-Insyiqaq (ayat 1-25) - Terbelah\n8. Al-Buruj (ayat 1-22) - Gugusan Bintang\n9. Ath-Thariq (ayat 1-17) - Yang Datang di Malam Hari\n10. Al-A'la (ayat 1-19) - Yang Paling Tinggi\n11. Al-Ghasyiyah (ayat 1-26) - Hari Pembalasan\n12. Al-Fajr (ayat 1-30) - Fajar\n13. Al-Balad (ayat 1-20) - Negeri\n14. Asy-Syams (ayat 1-15) - Matahari\n15. Al-Lail (ayat 1-21) - Malam\n\n**Tips Menghafal:**\n- Baca berulang-ulang setiap ayat minimal 5 kali\n- Gunakan metode talaqqi (menyimak dari guru/qari)\n- Setor hafalan setiap hari\n- Muraja'ah (mengulang) hafalan lama setiap selesai sholat`,
    imageURL: 'https://images.unsplash.com/photo-1609599002809-8d2f2b0d9e2b?w=600&q=80',
    featured: true,
    createdBy: 'seed',
    createdAt: new Date(),
  },
  {
    judul: 'Dzikir Pagi dan Petang',
    kategori: 'amaliyah',
    subKategori: 'Dzikir',
    konten: `Dzikir pagi dan petang adalah amalan yang sangat dianjurkan untuk melindungi diri dan mendekatkan diri kepada Allah.\n\n**Dzikir Pagi (dibaca setelah Sholat Subuh hingga matahari naik):**\n\n1. **Ayat Kursi** (QS. Al-Baqarah: 255) - 1x\n2. **Al-Ikhlas, Al-Falaq, An-Naas** - 3x\n3. **Subhanallah wa bihamdihi** 100x (atau minimal 3x)\n4. **Allahumma bika ashbahna** - Doa pagi\n5. **Bismillahilladzi la yadhurru** - 3x\n\n**Dzikir Petang (dibaca setelah Ashar/Maghrib):**\n\n1. **Ayat Kursi** - 1x\n2. **Al-Ikhlas, Al-Falaq, An-Naas** - 3x\n3. **A'udzu bikalimatillahit tammati** - 3x\n4. **Allahumma bika amsaina** - Doa petang\n\n**Keutamaan:**\n- Dilindungi dari gangguan setan dan bahaya\n- Mendapat ketenangan hati\n- Dicatat sebagai ahli dzikir\n- Dijanjikan surga bagi yang istiqomah`,
    imageURL: 'https://images.unsplash.com/photo-1633623809807-01ad63b5d518?w=600&q=80',
    createdBy: 'seed',
    createdAt: new Date(),
  },
  {
    judul: 'Adab Berdoa',
    kategori: 'pembelajaran',
    subKategori: 'Doa',
    konten: `Doa adalah ibadah yang sangat mulia. Agar doa dikabulkan, perhatikan adab-adab berikut:\n\n**Adab Berdoa:**\n\n1. **Ikhlas karena Allah** - Niatkan semata-mata karena Allah\n2. **Memuji Allah dan bershalawat** - Awali dengan hamdalah, shalawat\n3. **Menghadap kiblat** - Menghadap ke arah Ka'bah saat berdoa\n4. **Mengangkat tangan** - Telapak tangan terbuka, sejajar bahu\n5. **Suara antara lirih dan keras** - Tidak berteriak, tidak terlalu pelan\n6. **Khusyuk dan merendahkan diri** - Sadar bahwa kita hamba yang lemah\n7. **Yakin akan dikabulkan** - Jangan ragu-ragu\n8. **Bersungguh-sungguh** - Ulangi 3x untuk doa penting\n9. **Tidak berdoa untuk keburukan** - Jangan mendoakan keburukan pada diri sendiri, keluarga, atau harta\n10. **Bersabar** - Jangan tergesa-gesa minta dikabulkan segera\n\n**Waktu Mustajab (Waktu yang Paling Baik untuk Berdoa):**\n- Sepertiga malam terakhir (tahajud)\n- Antara adzan dan iqamah\n- Saat sujud dalam sholat\n- Hari Jumat (terutama setelah Ashar)\n- Saat hujan turun\n- Saat berbuka puasa`,
    imageURL: 'https://images.unsplash.com/photo-1591274408497-2c88f28afcf0?w=600&q=80',
    createdBy: 'seed',
    createdAt: new Date(),
  },
];

async function main() {
  const batch = db.batch();
  for (const m of materials) {
    const ref = db.collection('materials').doc();
    batch.set(ref, m);
  }
  await batch.commit();
  console.log(`✅ ${materials.length} materi berhasil di-seed`);
}

main().catch(console.error);
