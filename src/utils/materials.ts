import {
  collection, getDocs, getDoc, doc, addDoc, updateDoc, deleteDoc,
  query, orderBy, where, Timestamp, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

export type MaterialKategori = 'pembelajaran' | 'amaliyah';

export type Material = {
  id: string;
  judul: string;
  kategori: MaterialKategori;
  subKategori: string;
  konten: string;         // HTML / teks kaya
  fileURL: string;        // URL lampiran (PDF dll)
  fileName: string;       // Nama file asli
  imageURL?: string;      // ponytail: opsional, dipakai di MateriPage card
  featured?: boolean;     // ponytail: opsional, label ★ Unggulan
  createdBy: string;      // uid guru/admin
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type MaterialInput = {
  judul: string;
  kategori: MaterialKategori;
  subKategori: string;
  konten: string;
  fileURL: string;
  fileName: string;
};

export async function getMaterials(): Promise<Material[]> {
  const q = query(collection(db, 'materials'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Material));
}

export async function getMaterialsByKategori(kategori: MaterialKategori): Promise<Material[]> {
  const q = query(
    collection(db, 'materials'),
    where('kategori', '==', kategori),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Material));
}

export async function getMaterialById(id: string): Promise<Material | null> {
  const ref = doc(db, 'materials', id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Material;
}

export async function createMaterial(input: MaterialInput, uid: string): Promise<string> {
  const ref = await addDoc(collection(db, 'materials'), {
    ...input,
    createdBy: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateMaterial(id: string, input: Partial<MaterialInput>): Promise<void> {
  const ref = doc(db, 'materials', id);
  await updateDoc(ref, { ...input, updatedAt: serverTimestamp() });
}

export async function deleteMaterial(id: string): Promise<void> {
  await deleteDoc(doc(db, 'materials', id));
}
