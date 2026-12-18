import { useEffect, useState } from 'react';
import {
  BookOpen, Compass, FileText, Search, X, Download, ArrowLeft,
  Book, Heart, Sun, Scale, Hand, MessageSquare, BookMarked,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Material, MaterialKategori } from '../utils/firestore';

type Props = {
  onClose: () => void;
};

const TABS: { label: string; value: MaterialKategori | 'semua' }[] = [
  { label: 'Semua', value: 'semua' },
  { label: '📖 Pembelajaran', value: 'pembelajaran' },
  { label: '🕌 Amaliyah', value: 'amaliyah' },
];

const SUB_KATEGORI: Record<string, string> = {
  'Al-Quran': 'quran',
  Hadits: 'hadits',
  Fiqih: 'fiqih',
  Akidah: 'akidah',
  'Tata Cara': 'tatacara',
  Dzikir: 'dzikir',
  Doa: 'doa',
  Lainnya: 'lainnya',
};

function MateriImageFallback({ kategori, subKategori }: { kategori: MaterialKategori; subKategori: string }) {
  const map: Record<string, { icon: typeof Book; gradient: string; label: string }> = {
    quran:     { icon: Book, gradient: 'from-emerald-900/60 to-emerald-950/90', label: 'Al-Quran' },
    hadits:    { icon: MessageSquare, gradient: 'from-blue-900/60 to-blue-950/90', label: 'Hadits' },
    fiqih:     { icon: Scale, gradient: 'from-amber-900/60 to-amber-950/90', label: 'Fiqih' },
    akidah:    { icon: Sun, gradient: 'from-orange-900/60 to-orange-950/90', label: 'Akidah' },
    tatacara:  { icon: Hand, gradient: 'from-teal-900/60 to-teal-950/90', label: 'Tata Cara' },
    dzikir:    { icon: Heart, gradient: 'from-rose-900/60 to-rose-950/90', label: 'Dzikir' },
    doa:       { icon: BookMarked, gradient: 'from-violet-900/60 to-violet-950/90', label: 'Doa' },
    lainnya:   { icon: BookOpen, gradient: 'from-slate-900/60 to-slate-950/90', label: 'Lainnya' },
  };
  const fallback = { icon: BookOpen, gradient: 'from-slate-900/60 to-slate-950/90', label: 'Materi' };
  const { icon: Icon, gradient, label } = map[subKategori] ?? fallback;

  return (
    <div className={`relative flex h-32 w-full items-center justify-center sm:h-40 bg-gradient-to-br ${gradient}`}>
      <Icon aria-hidden="true" className="h-14 w-14 text-white/20" />
      <span className="absolute bottom-2 left-3 rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/70">
        {label}
      </span>
    </div>
  );
}

function formatDate(ts: any): string {
  if (!ts?.toDate) return '';
  return ts.toDate().toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function MateriPage({ onClose }: Props) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<MaterialKategori | 'semua'>('semua');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Material | null>(null);

  useEffect(() => {
    import('../utils/firestore').then(({ getMaterials }) => {
      getMaterials().then((data) => {
        setMaterials(data);
        setLoading(false);
      }).catch(() => setLoading(false));
    });
  }, []);

  const filtered = materials.filter((m) => {
    if (activeTab !== 'semua' && m.kategori !== activeTab) return false;
    if (search && !m.judul.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (selected) {
    return (
      <MateriDetail
        material={selected}
        onBack={() => setSelected(null)}
        onClose={onClose}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="mx-auto max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-gold/55 bg-surface-elevated p-4 text-primary shadow-[0_30px_120px_rgba(0,0,0,0.65)] sm:p-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-gold/25 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">SI-KPI</p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Pusat Materi</h2>
          <p className="mt-1 text-sm text-primary/60">
            Materi pembelajaran dan amaliyah untuk pengembangan ibadah harian.
          </p>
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

      {/* Search & Filter */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Tabs */}
        <div className="flex gap-1 rounded-xl bg-surface-dark p-1 text-xs font-bold">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`rounded-lg px-3 py-2 transition ${
                activeTab === tab.value
                  ? 'bg-gold text-on-gold'
                  : 'text-primary/70 hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/40" />
          <input
            type="text"
            placeholder="Cari materi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-10 w-full rounded-xl border border-gold/25 bg-surface-dark pl-9 pr-3 text-sm text-primary placeholder:text-primary/30"
          />
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-gold/20 bg-surface/50 p-5">
              <div className="h-5 w-3/4 rounded bg-surface-dark" />
              <div className="mt-3 h-3 w-1/3 rounded bg-surface-dark" />
              <div className="mt-4 h-4 w-full rounded bg-surface-dark" />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className="mt-10 text-center text-primary/50">
          <Compass aria-hidden="true" className="mx-auto h-12 w-12 text-primary/30" />
          <p className="mt-3 font-bold">Belum ada materi</p>
          <p className="mt-1 text-sm">Guru/Admin dapat menambahkan materi melalui portal.</p>
        </div>
      )}

      {/* Grid */}
      {!loading && filtered.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelected(m)}
              className="group rounded-2xl border border-gold/20 bg-surface text-left transition hover:border-gold/50 hover:bg-surface/80 overflow-hidden"
            >
              {m.imageURL ? (
                  <div className="relative h-32 w-full overflow-hidden sm:h-40">
                    <img
                      src={m.imageURL}
                      alt=""
                      className="h-full w-full object-cover transition group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface/80 to-transparent" />
                  </div>
                ) : (
                  <MateriImageFallback kategori={m.kategori} subKategori={m.subKategori} />
                )}
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        m.kategori === 'pembelajaran'
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {m.kategori === 'pembelajaran' ? '📖 Pembelajaran' : '🕌 Amaliyah'}
                      </span>
                      {m.featured && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                          ★ Unggulan
                        </span>
                      )}
                    </span>
                    <h3 className="mt-2 font-bold text-primary group-hover:text-gold transition">
                      {m.judul}
                    </h3>
                  </div>
                  <BookOpen aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-primary/30 group-hover:text-gold transition" />
                </div>
                <p className="mt-1 text-xs text-primary/50">
                  {m.subKategori} • {formatDate(m.createdAt)}
                </p>
                {m.fileURL && (
                  <p className="mt-2 inline-flex items-center gap-1 text-xs text-gold">
                    <FileText aria-hidden="true" className="h-3 w-3" />
                    {m.fileName || 'Lampiran'}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function MateriDetail({ material, onBack, onClose }: {
  material: Material;
  onBack: () => void;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="mx-auto max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-gold/55 bg-surface-elevated p-4 text-primary shadow-[0_30px_120px_rgba(0,0,0,0.65)] sm:p-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-gold/25 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-primary transition hover:bg-gold/10"
          >
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">SI-KPI</p>
            <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">Detail Materi</h2>
          </div>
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

      {/* Content */}
      <div className="mt-5 space-y-5">
        {material.imageURL && (
          <div className="overflow-hidden rounded-2xl">
            <img
              src={material.imageURL}
              alt=""
              className="h-48 w-full object-cover sm:h-64"
              loading="lazy"
            />
          </div>
        )}

        <div>
          <span className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              material.kategori === 'pembelajaran'
                ? 'bg-blue-500/20 text-blue-400'
                : 'bg-emerald-500/20 text-emerald-400'
            }`}>
              {material.kategori === 'pembelajaran' ? '📖 Pembelajaran' : '🕌 Amaliyah'}
            </span>
            {material.featured && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                ★ Unggulan
              </span>
            )}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{material.judul}</h1>
          <p className="mt-1 text-xs text-primary/50">
            {material.subKategori} • {formatDate(material.createdAt)}
          </p>
        </div>

        {material.fileURL && (
          <a
            href={material.fileURL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-gold/15 px-4 py-2 text-sm font-bold text-gold transition hover:bg-gold/25"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            {material.fileName || 'Unduh Lampiran'}
          </a>
        )}

        <div className="prose prose-invert max-w-none text-sm leading-relaxed text-primary/90">
          {material.konten.split('\n').map((line, i) => (
            line ? <p key={i}>{line}</p> : <br key={i} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
