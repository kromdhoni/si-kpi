import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Book,
  BookMarked,
  BookOpen,
  Download,
  FileText,
  Hand,
  Heart,
  LayoutGrid,
  MessageSquare,
  MoonStar,
  Scale,
  Search,
  Star,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { Material, MaterialKategori } from '../utils/firestore';
import { EmptyState } from './ui/EmptyState';

type Props = {
  onClose: () => void;
};

type FilterTab = MaterialKategori | 'semua';

const TABS: { label: string; value: FilterTab; icon: LucideIcon }[] = [
  { label: 'Semua', value: 'semua', icon: LayoutGrid },
  { label: 'Pembelajaran', value: 'pembelajaran', icon: BookOpen },
  { label: 'Amaliyah', value: 'amaliyah', icon: MoonStar },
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

const fallbackVisuals: Record<string, { icon: LucideIcon; label: string }> = {
  quran: { icon: Book, label: 'Al-Quran' },
  hadits: { icon: MessageSquare, label: 'Hadits' },
  fiqih: { icon: Scale, label: 'Fiqih' },
  akidah: { icon: Sun, label: 'Akidah' },
  tatacara: { icon: Hand, label: 'Tata Cara' },
  dzikir: { icon: Heart, label: 'Dzikir' },
  doa: { icon: BookMarked, label: 'Doa' },
  lainnya: { icon: BookOpen, label: 'Lainnya' },
};

function scrollActivePanelTop() {
  const panels = document.querySelectorAll<HTMLElement>('[data-modal-panel="true"]');
  panels[panels.length - 1]?.scrollTo({ top: 0 });
}

function MateriImageFallback({ subKategori }: { subKategori: string }) {
  const key = SUB_KATEGORI[subKategori] ?? 'lainnya';
  const { icon: Icon, label } = fallbackVisuals[key] ?? fallbackVisuals.lainnya;

  return (
    <div className="relative flex h-32 w-full items-center justify-center overflow-hidden border-b border-gold/15 bg-[radial-gradient(circle_at_25%_20%,rgba(200,169,91,0.2),transparent_55%),linear-gradient(135deg,#0F2A21_0%,#071812_55%,#04150F_100%)] sm:h-40">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(45deg,#C8A95B_0,#C8A95B_1px,transparent_1px,transparent_14px)]"
      />
      <span
        aria-hidden="true"
        className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/30 bg-ink/40 text-gold shadow-inner shadow-black/40"
      >
        <Icon className="h-8 w-8" />
      </span>
      <span className="absolute bottom-3 left-3 rounded-full border border-gold/25 bg-ink/70 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-gold">
        {label}
      </span>
    </div>
  );
}

function CategoryBadge({ kategori }: { kategori: MaterialKategori }) {
  const isPembelajaran = kategori === 'pembelajaran';
  const Icon = isPembelajaran ? BookOpen : MoonStar;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
        isPembelajaran
          ? 'border-gold/25 bg-gold/10 text-gold'
          : 'border-info/25 bg-info/10 text-info'
      }`}
    >
      <Icon aria-hidden="true" className="h-3 w-3" />
      {isPembelajaran ? 'Pembelajaran' : 'Amaliyah'}
    </span>
  );
}

function formatDate(ts: any): string {
  if (!ts?.toDate) return '';
  return ts.toDate().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function MateriPage({ onClose }: Props) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>('semua');
  const [activeSub, setActiveSub] = useState('semua');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Material | null>(null);

  useEffect(() => {
    import('../utils/firestore').then(({ getMaterials }) => {
      getMaterials()
        .then((data) => {
          setMaterials(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    });
  }, []);

  const subCategories = useMemo(() => {
    const names = new Set<string>();
    materials.forEach((material) => {
      if (material.subKategori) names.add(material.subKategori);
    });
    return Array.from(names);
  }, [materials]);

  const filtered = materials.filter((m) => {
    if (activeTab !== 'semua' && m.kategori !== activeTab) return false;
    if (activeSub !== 'semua' && m.subKategori !== activeSub) return false;
    if (search && !m.judul.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const hasActiveFilter = activeTab !== 'semua' || activeSub !== 'semua' || search.trim() !== '';

  function resetFilters() {
    setActiveTab('semua');
    setActiveSub('semua');
    setSearch('');
  }

  if (selected) {
    return (
      <MateriDetail
        material={selected}
        onBack={() => {
          setSelected(null);
          scrollActivePanelTop();
        }}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div className="min-w-0">
          <p className="eyebrow">SI-KPI</p>
          <h2 id="materi-title" className="mt-2 text-2xl font-extrabold text-primary sm:text-3xl">
            Pusat Materi
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Materi pembelajaran dan amaliyah untuk pengembangan ibadah harian.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup materi"
          className="icon-btn shrink-0"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      {/* Tabs, search, chips */}
      <div className="mt-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="segmented grid w-full grid-cols-3 sm:inline-flex sm:w-auto" role="group" aria-label="Filter kategori materi">
            {TABS.map(({ label, value, icon: Icon }) => {
              const active = activeTab === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveTab(value)}
                  className={`segmented-item whitespace-nowrap px-1.5 text-xs sm:px-4 sm:text-sm ${
                    active ? 'segmented-item-active' : ''
                  }`}
                >
                  <Icon aria-hidden="true" className="hidden h-4 w-4 sm:block" />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              aria-label="Cari materi"
              placeholder="Cari materi..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="field pl-10"
            />
          </div>
        </div>

        {subCategories.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter sub-kategori">
            <button
              type="button"
              aria-pressed={activeSub === 'semua'}
              onClick={() => setActiveSub('semua')}
              className={`chip min-h-11 ${activeSub === 'semua' ? 'chip-active' : ''}`}
            >
              Semua sub-kategori
            </button>
            {subCategories.map((sub) => {
              const active = activeSub === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveSub(sub)}
                  className={`chip min-h-11 ${active ? 'chip-active' : ''}`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2" aria-label="Memuat materi">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card overflow-hidden p-0">
              <div className="h-32 w-full animate-pulse bg-surface-dark sm:h-40" />
              <div className="animate-pulse p-5">
                <div className="h-5 w-3/4 rounded bg-surface-dark" />
                <div className="mt-3 h-3 w-1/3 rounded bg-surface-dark" />
                <div className="mt-4 h-4 w-full rounded bg-surface-dark" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className="mt-6">
          {hasActiveFilter ? (
            <EmptyState
              icon={Search}
              title="Materi tidak ditemukan"
              description="Coba kata kunci lain atau ubah filter kategori untuk melihat materi lainnya."
              action={
                <button type="button" onClick={resetFilters} className="btn-secondary">
                  Reset filter
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={BookOpen}
              title="Belum ada materi"
              description="Guru/Admin dapat menambahkan materi melalui portal."
            />
          )}
        </div>
      )}

      {/* Grid */}
      {!loading && filtered.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {filtered.map((m) => {
            const formattedDate = formatDate(m.createdAt);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelected(m);
                  scrollActivePanelTop();
                }}
                className="card card-hover group w-full overflow-hidden p-0 text-left"
              >
                {m.imageURL ? (
                  <div className="relative h-32 w-full overflow-hidden border-b border-gold/15 sm:h-40">
                    <img
                      src={m.imageURL}
                      alt=""
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface/80 to-transparent" />
                  </div>
                ) : (
                  <MateriImageFallback subKategori={m.subKategori} />
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <CategoryBadge kategori={m.kategori} />
                        {m.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                            <Star aria-hidden="true" className="h-3 w-3 fill-current" />
                            Unggulan
                          </span>
                        )}
                      </span>
                      <h3 className="mt-2 font-bold text-primary transition group-hover:text-gold">
                        {m.judul}
                      </h3>
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-1 h-5 w-5 shrink-0 text-muted transition group-hover:text-gold"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-muted">
                    {m.subKategori}
                    {formattedDate ? ` • ${formattedDate}` : ''}
                  </p>
                  {m.fileURL && (
                    <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gold/20 bg-gold/5 px-2.5 py-1 text-xs font-bold text-gold">
                      <FileText aria-hidden="true" className="h-3.5 w-3.5" />
                      {m.fileName || 'Lampiran'}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MateriDetail({
  material,
  onBack,
  onClose,
}: {
  material: Material;
  onBack: () => void;
  onClose: () => void;
}) {
  const formattedDate = formatDate(material.createdAt);

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={onBack} aria-label="Kembali" className="icon-btn shrink-0">
            <ArrowLeft aria-hidden="true" className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="eyebrow">SI-KPI</p>
            <h2 id="materi-title" className="mt-1 text-xl font-extrabold text-primary sm:text-2xl">
              Detail Materi
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup materi"
          className="icon-btn shrink-0"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      {/* Content */}
      <div className="mt-5 space-y-5">
        {material.imageURL ? (
          <div className="overflow-hidden rounded-2xl border border-gold/20">
            <img
              src={material.imageURL}
              alt=""
              className="h-48 w-full object-cover sm:h-64"
              loading="lazy"
            />
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gold/20">
            <MateriImageFallback subKategori={material.subKategori} />
          </div>
        )}

        <div>
          <span className="flex flex-wrap items-center gap-1.5">
            <CategoryBadge kategori={material.kategori} />
            {material.featured && (
              <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                <Star aria-hidden="true" className="h-3 w-3 fill-current" />
                Unggulan
              </span>
            )}
          </span>
          <h3 className="mt-2 text-2xl font-extrabold text-primary sm:text-3xl">{material.judul}</h3>
          <p className="mt-1.5 text-xs text-muted">
            {material.subKategori}
            {formattedDate ? ` • ${formattedDate}` : ''}
          </p>
        </div>

        {material.fileURL && (
          <a
            href={material.fileURL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            {material.fileName || 'Unduh Lampiran'}
          </a>
        )}

        <div className="card space-y-3 p-5 text-[15px] leading-relaxed text-primary/90">
          {material.konten.split('\n').map((line, i) =>
            line ? <p key={i}>{line}</p> : <br key={i} />,
          )}
        </div>
      </div>
    </div>
  );
}
