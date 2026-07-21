import { collection, getDocs, query, where, addDoc, updateDoc, doc, setDoc, orderBy, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';

export type SholatStatus = 'tepat' | 'qadha' | 'tidak';

export type JurnalEntry = {
  nis: string;
  tanggal: string;
  subuh: SholatStatus;
  dzuhur: SholatStatus;
  ashar: SholatStatus;
  maghrib: SholatStatus;
  isya: SholatStatus;
  dhuha: boolean;
  istighosah: boolean;
  dzuhur_guru?: SholatStatus;
  ashar_guru?: SholatStatus;
  dzuhur_locked?: boolean;
  ashar_locked?: boolean;
  ngaji?: string;
  catatan_guru?: string;
};

export async function getAllJournals(days = 30): Promise<JurnalEntry[]> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startStr = startDate.toISOString().slice(0, 10);

  const q = query(
    collection(db, 'journals'),
    where('tanggal', '>=', startStr),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as JurnalEntry);
}

export async function getJournalsByNis(nis: string, days = 30): Promise<JurnalEntry[]> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  const startStr = startDate.toISOString().slice(0, 10);

  const q = query(collection(db, 'journals'), where('nis', '==', nis));
  const snap = await getDocs(q);
  return snap.docs
    .map((doc) => doc.data() as JurnalEntry)
    .filter((entry) => entry.tanggal >= startStr)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

export type JurnalInput = {
  tanggal: string;
  subuh: SholatStatus;
  dzuhur: SholatStatus;
  ashar: SholatStatus;
  maghrib: SholatStatus;
  isya: SholatStatus;
  dhuha: boolean;
  istighosah: boolean;
};

export async function saveJournal(nis: string, uid: string, entry: JurnalInput) {
  const ref = doc(db, 'journals', `${uid}_${entry.tanggal}`);
  await setDoc(ref, { nis, uid, ...entry }, { merge: true });
}

export type TeacherJournalInput = {
  dzuhur_guru: SholatStatus | '';
  ashar_guru: SholatStatus | '';
  dzuhur_locked?: boolean;
  ashar_locked?: boolean;
  ngaji: string;
  catatan_guru: string;
};

export async function saveTeacherJournal(nis: string, uid: string | null, tanggal: string, data: TeacherJournalInput) {
  const payload: Record<string, unknown> = {};
  if (data.dzuhur_guru) payload.dzuhur_guru = data.dzuhur_guru;
  if (data.ashar_guru) payload.ashar_guru = data.ashar_guru;
  if (data.dzuhur_locked !== undefined) payload.dzuhur_locked = data.dzuhur_locked;
  if (data.ashar_locked !== undefined) payload.ashar_locked = data.ashar_locked;
  if (data.ngaji) payload.ngaji = data.ngaji;
  if (data.catatan_guru) payload.catatan_guru = data.catatan_guru;

  if (uid) {
    const ref = doc(db, 'journals', `${uid}_${tanggal}`);
    await setDoc(ref, { nis, uid, tanggal, ...payload }, { merge: true });
  } else {
    const q = query(collection(db, 'journals'), where('nis', '==', nis), where('tanggal', '==', tanggal));
    const snap = await getDocs(q);
    if (snap.empty) {
      await addDoc(collection(db, 'journals'), { nis, tanggal, ...payload });
    } else {
      await updateDoc(snap.docs[0].ref, payload);
    }
  }
}

export async function getTodayJournals(): Promise<JurnalEntry[]> {
  const today = new Date().toISOString().slice(0, 10);
  const q = query(collection(db, 'journals'), where('tanggal', '==', today));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as JurnalEntry);
}

export async function getStudentsByClass(kelas: string): Promise<Array<{ nis: string; nama: string; kelas: string }>> {
  const q = query(collection(db, 'users'), where('kelas', '==', kelas), where('role', '==', 'siswa'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { nis: data.nis, nama: data.nama, kelas: data.kelas };
  });
}

// ── Material (Pembelajaran & Amaliyah) ──

export type MaterialKategori = 'pembelajaran' | 'amaliyah';

export type Material = {
  id: string;
  judul: string;
  kategori: MaterialKategori;
  subKategori: string;
  konten: string;
  fileURL?: string;
  fileName?: string;
  imageURL?: string;
  featured?: boolean;
  createdBy: string;
  createdAt: any;
};

export async function getMaterials(): Promise<Material[]> {
  const q = query(collection(db, 'materials'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Material);
  // Sort featured items to top (Firestore needs composite index for multi-field sort)
  all.sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return 0;
  });
  return all;
}

export async function addMaterial(data: Omit<Material, 'id' | 'createdAt'>) {
  const docRef = await addDoc(collection(db, 'materials'), {
    ...data,
    createdAt: new Date(),
  });
  return docRef.id;
}

export async function updateMaterial(id: string, data: Partial<Omit<Material, 'id' | 'createdAt'>>) {
  await updateDoc(doc(db, 'materials', id), data);
}

export async function deleteMaterial(id: string) {
  await deleteDoc(doc(db, 'materials', id));
}
