import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Save, Trash2, FileText } from 'lucide-react';
import type { Material, MaterialInput, MaterialKategori } from '../utils/materials';

type Props = {
  isOpen: boolean;
  uid: string;
  onClose: () => void;
};

const SUB_OPTIONS: Record<MaterialKategori, string[]> = {
  pembelajaran: ['Al-Quran', 'Hadits', 'Fiqih', 'Akidah', 'Lainnya'],
  amaliyah: ['Tata Cara', 'Dzikir', 'Doa', 'Lainnya'],
};

export function KelolaMateriDialog({ isOpen, uid, onClose }: Props) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState<MaterialKategori>('pembelajaran');
  const [subKategori, setSubKategori] = useState('');
  const [konten, setKonten] = useState('');
  const [fileURL, setFileURL] = useState('');
  const [fileName, setFileName] = useState('');
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    loadMaterials();
  }, [isOpen]);

  async function loadMaterials() {
    setLoading(true);
    try {
      const { getMaterials } = await import('../utils/materials');
      const data = await getMaterials();
      setMaterials(data);
    } catch { /* silent */ }
    setLoading(false);
  }

  function resetForm() {
    setJudul('');
    setKategori('pembelajaran');
    setSubKategori('');
    setKonten('');
    setFileURL('');
    setFileName('');
    setEditId(null);
  }

  async function handleSave() {
    if (!judul.trim()) return;
    setSaving(true);
    try {
      const { createMaterial, updateMaterial } = await import('../utils/materials');
      const input: MaterialInput = {
        judul: judul.trim(),
        kategori,
        subKategori: subKategori || '-',
        konten: konten.trim(),
        fileURL: fileURL.trim(),
        fileName: fileName.trim(),
      };
      if (editId) {
        await updateMaterial(editId, input);
      } else {
        await createMaterial(input, uid);
      }
      resetForm();
      await loadMaterials();
    } catch { /* silent */ }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Hapus materi ini?')) return;
    try {
      const { deleteMaterial } = await import('../utils/materials');
      await deleteMaterial(id);
      await loadMaterials();
    } catch { /* silent */ }
  }

  function handleEdit(m: Material) {
    setEditId(m.id);
    setJudul(m.judul);
    setKategori(m.kategori);
    setSubKategori(m.subKategori);
    setKonten(m.konten);
    setFileURL(m.fileURL || '');
    setFileName(m.fileName || '');
  }

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[150] flex items-end bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="mx-auto max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-gold/55 bg-surface-elevated p-4 text-primary shadow-[0_30px_120px_rgba(0,0,0,0.65)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-gold/25 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">SI-KPI</p>
            <h2 className="mt-2 text-xl font-extrabold sm:text-2xl">
              {editId ? 'Edit Materi' : 'Kelola Materi'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-primary transition hover:bg-gold/10"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          {/* Form */}
          <div className="rounded-2xl border border-gold/20 bg-surface p-4 space-y-4">
            <h3 className="font-bold flex items-center gap-2">
              <Plus aria-hidden="true" className="h-4 w-4 text-gold" />
              {editId ? 'Edit Materi' : 'Tambah Materi Baru'}
            </h3>

            <label className="block text-sm font-bold text-primary/75">
              Judul Materi
              <input
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Fiqih Sholat Berjamaah"
                className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-sm text-primary placeholder:text-primary/30"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-bold text-primary/75">
                Kategori
                <select
                  value={kategori}
                  onChange={(e) => { setKategori(e.target.value as MaterialKategori); setSubKategori(''); }}
                  className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-sm text-primary"
                >
                  <option value="pembelajaran">📖 Pembelajaran</option>
                  <option value="amaliyah">🕌 Amaliyah</option>
                </select>
              </label>
              <label className="block text-sm font-bold text-primary/75">
                Sub-Kategori
                <select
                  value={subKategori}
                  onChange={(e) => setSubKategori(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-sm text-primary"
                >
                  <option value="">Pilih</option>
                  {SUB_OPTIONS[kategori].map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-sm font-bold text-primary/75">
              Konten (teks)
              <textarea
                value={konten}
                onChange={(e) => setKonten(e.target.value)}
                placeholder="Tulis konten materi di sini..."
                rows={5}
                className="mt-1 min-h-[7rem] w-full rounded-xl border border-gold/25 bg-surface-dark px-3 py-2 text-sm text-primary placeholder:text-primary/30"
              />
            </label>

            <label className="block text-sm font-bold text-primary/75">
              URL File Lampiran (opsional)
              <input
                type="text"
                value={fileURL}
                onChange={(e) => setFileURL(e.target.value)}
                placeholder="https://storage.googleapis.com/..."
                className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-sm text-primary placeholder:text-primary/30"
              />
            </label>

            <label className="block text-sm font-bold text-primary/75">
              Nama File
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="Modul Fiqih Sholat.pdf"
                className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-sm text-primary placeholder:text-primary/30"
              />
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !judul.trim()}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gold px-4 text-sm font-bold text-on-gold transition hover:bg-gold-light disabled:opacity-50"
              >
                {saving ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-on-gold border-t-transparent" />
                ) : (
                  <Save aria-hidden="true" className="h-4 w-4" />
                )}
                {editId ? 'Simpan Perubahan' : 'Tambah Materi'}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="min-h-11 rounded-xl border border-gold/40 px-4 text-sm font-bold text-gold"
                >
                  Batal
                </button>
              )}
            </div>
          </div>

          {/* Daftar Materi */}
          <div className="rounded-2xl border border-gold/20 bg-surface p-4">
            <h3 className="mb-3 font-bold">Daftar Materi ({materials.length})</h3>
            {loading ? (
              <div className="animate-pulse space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 rounded-xl bg-surface-dark" />
                ))}
              </div>
            ) : materials.length === 0 ? (
              <p className="py-8 text-center text-sm text-primary/50">Belum ada materi.</p>
            ) : (
              <div className="space-y-2 max-h-[28rem] overflow-y-auto">
                {materials.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 rounded-xl border border-gold/15 bg-surface-dark p-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate">{m.judul}</p>
                      <p className="text-[10px] text-primary/50">
                        <span className={m.kategori === 'pembelajaran' ? 'text-blue-400' : 'text-emerald-400'}>
                          {m.kategori === 'pembelajaran' ? '📖' : '🕌'} {m.kategori}
                        </span>
                        {m.subKategori !== '-' ? ` • ${m.subKategori}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleEdit(m)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/10 text-gold transition hover:bg-gold/20"
                      title="Edit"
                    >
                      <FileText aria-hidden="true" className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-400 transition hover:bg-red-500/20"
                      title="Hapus"
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
