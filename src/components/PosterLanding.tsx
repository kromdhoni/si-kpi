import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  Landmark,
  LayoutDashboard,
  LogIn,
  Phone,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { features } from '../data/features';
import { portals, type PortalKey } from '../data/portals';
import { useAuth } from '../context/AuthContext';
import { SiteHeader } from './SiteHeader';
import { HeroPreview } from './HeroPreview';
import { ContactDialog } from './ContactDialog';
import { LoginDialog } from './LoginDialog';
import { MuslimUtilitiesDialog } from './MuslimUtilitiesDialog';
import { PortalWorkspace } from './PortalWorkspace';
import { DashboardDialog } from './DashboardDialog';
import { MateriPage } from './MateriPage';
import { SectionHeading } from './ui/SectionHeading';
import { Modal } from './ui/Modal';

const principles = [
  {
    title: 'Religius',
    text: 'Berakhlak mulia, berbudaya islami, dan bermanfaat bagi sesama.',
    icon: BookOpen,
  },
  {
    title: 'Terampil',
    text: 'Kreatif, inovatif, dan bijak dalam mengambil keputusan.',
    icon: UsersRound,
  },
  {
    title: 'Berkarakter',
    text: 'Mampu memanajemen waktu, berani usaha, dan adaptif.',
    icon: ShieldCheck,
  },
  {
    title: 'Siap Berkarya',
    text: 'Produktif, berteknologi, dan siap menghadapi dunia kerja.',
    icon: BarChart3,
  },
];

const featureActionMap: Record<string, PortalKey | 'utilities'> = {
  'Jurnal Sholat Harian': 'siswa',
  'Verifikasi Orang Tua': 'orang-tua',
  'Input Guru/Admin': 'guru-admin',
  'Muslim Utilities': 'utilities',
};

export function PosterLanding() {
  const { profile } = useAuth();
  const [activePortal, setActivePortal] = useState<PortalKey | null>(null);
  const [loginRole, setLoginRole] = useState<PortalKey | null>(null);
  const loginOriginRef = useRef<HTMLElement | null>(null);
  const [isUtilitiesOpen, setIsUtilitiesOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isMateriOpen, setIsMateriOpen] = useState(false);

  function handleSelectPortal(portal: PortalKey) {
    // Simpan elemen pemicu yang stabil (tombol Login / menu mobile / tombol
    // portal) agar fokus bisa dikembalikan setelah dialog login ditutup atau
    // setelah alur login berlanjut ke portal.
    const active = document.activeElement;
    loginOriginRef.current = active instanceof HTMLElement && active !== document.body ? active : null;
    setLoginRole(portal);
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-body-bg text-primary">
      <a
        href="#beranda"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
      >
        Lewati ke konten
      </a>

      <SiteHeader
        onOpenMateri={() => setIsMateriOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
        onOpenUtilities={() => setIsUtilitiesOpen(true)}
        onOpenDashboard={() => setIsDashboardOpen(true)}
        onSelectPortal={handleSelectPortal}
      />

      <main>
        {/* Hero */}
        <section id="beranda" className="relative isolate overflow-hidden border-b border-line bg-hero">
          <img
            src="/school-front.jpeg"
            alt=""
            className="absolute inset-0 -z-20 h-full w-full object-cover opacity-45 saturate-75"
            loading="eager"
          />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(4,21,15,0.96)_0%,rgba(4,21,15,0.88)_45%,rgba(4,21,15,0.64)_100%)]" />
          <div className="noise-overlay pointer-events-none absolute inset-0 -z-10 opacity-30" />

          <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:px-8 lg:pb-20 lg:pt-20">
            <div>
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-gold/30 bg-ink/50 px-4 py-2 text-sm font-bold text-gold">
                <span className="font-arabic-amiri text-lg leading-none" lang="ar" dir="rtl">
                  القرآن
                </span>
                <span aria-hidden="true" className="h-3.5 w-px bg-gold/40" />
                <span>QS. Adz-Dzariyat: 56</span>
              </div>

              <h1 className="mt-5 font-display text-[clamp(3rem,9vw,6.25rem)] font-black leading-[0.95] tracking-[-0.04em] text-primary drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
                SI-KPI
              </h1>
              <p className="mt-3 text-xl font-bold text-gold sm:text-2xl lg:text-3xl">
                Mutaba&apos;ah Digital SMK YPM 14 Sumobito
              </p>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-primary/85 sm:text-base lg:text-lg">
                Sistem Informasi Kecakapan Penetapan Ibadah untuk mendukung visi sekolah
                yang religius, terampil, dan berkarakter.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <a href="#fitur" className="btn-primary min-h-12 px-6 text-base">
                  <Landmark aria-hidden="true" className="h-5 w-5" />
                  Mulai Pantau Ibadah
                </a>
                <a href="#portal" className="btn-secondary min-h-12 px-6 text-base">
                  <LogIn aria-hidden="true" className="h-5 w-5" />
                  Masuk Portal
                </a>
              </div>
            </div>

            <HeroPreview />
          </div>
        </section>

        {/* Portal Cepat */}
        <section id="portal" className="border-b border-line bg-body-bg">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8">
            <SectionHeading
              eyebrow="Portal Cepat"
              title="Masuk sesuai"
              accent="peran Anda."
              description="Satu pintu untuk siswa, orang tua, dan guru/admin SMK YPM 14 Sumobito."
            />
            <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
              {portals.map(({ key, label, description, icon: Icon }) => (
                <article key={key} className="card card-hover flex flex-col p-5 md:p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
                    <Icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-primary">{label}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{description}</p>
                  <button
                    type="button"
                    onClick={() => handleSelectPortal(key)}
                    className="btn-secondary mt-5 w-full"
                  >
                    Masuk
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Tentang */}
        <section id="tentang" className="border-b border-line bg-surface-dark/60">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8">
            <SectionHeading
              eyebrow="Tentang SI-KPI"
              title="Terwujudnya Sekolah yang Religius,"
              accent="Terampil, dan Berkarakter."
              description="SI-KPI membantu membiasakan sholat berjamaah, sholat dhuha, istighosah, pembacaan Asmaul Husna, dan membaca Al-Quran dalam satu sistem pemantauan yang terstruktur, transparan, dan berkelanjutan."
            />

            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {principles.map(({ title, text, icon: Icon }) => (
                <div key={title} className="card p-4 text-center sm:p-5">
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gold/10 text-gold">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3 text-base font-bold text-primary">{title}</h3>
                  <p className="mt-1.5 text-[13px] leading-snug text-muted sm:text-sm">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Fitur */}
        <section id="fitur" className="border-b border-line bg-body-bg">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8">
            <SectionHeading
              eyebrow="Fitur Utama"
              title="Fitur untuk Membina Amaliyah Harian dan Karakter Siswa"
            />

            <div className="mt-8 grid gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
              {features.map(({ title, description, items, icon: Icon }) => {
                const action = featureActionMap[title];
                return (
                  <article key={title} className="card card-hover flex flex-col p-5 md:p-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
                      <Icon aria-hidden="true" className="h-6 w-6" />
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-primary">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
                    <ul className="mt-4 space-y-2">
                      {items.map((item) => (
                        <li key={item} className="flex gap-2 text-sm text-primary/90">
                          <CheckCircle2
                            aria-hidden="true"
                            className="mt-0.5 h-4 w-4 shrink-0 text-success"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => {
                        if (action === 'utilities') {
                          setIsUtilitiesOpen(true);
                        } else if (action) {
                          handleSelectPortal(action);
                        }
                      }}
                      className="btn-secondary mt-6 w-full"
                    >
                      {action === 'utilities' ? 'Buka Fitur' : 'Masuk Portal'}
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quote band */}
        <section
          aria-label="Pesan sekolah"
          className="border-b border-gold/25 bg-gradient-to-r from-surface-dark via-surface to-surface-dark"
        >
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 py-10 text-center sm:px-6 md:py-12">
            <BookOpen aria-hidden="true" className="h-7 w-7 text-gold" />
            <p className="text-balance font-serif text-2xl italic leading-snug text-primary sm:text-3xl">
              Menjadi generasi yang dekat dengan Allah, disiplin beribadah, dan unggul dalam berkarya.
            </p>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
              SMK YPM 14 Sumobito
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-ink">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr_1fr] md:gap-10">
            <div>
              <div className="flex items-center gap-2.5">
                <img
                  src="/school-logo.png"
                  alt="Logo SMK YPM 14 Sumobito"
                  className="h-11 w-11 rounded-full object-contain"
                  loading="lazy"
                />
                <div className="leading-tight">
                  <p className="text-sm font-extrabold uppercase tracking-[0.04em] text-primary">
                    SMK YPM 14
                  </p>
                  <p className="text-sm font-bold uppercase tracking-[0.04em] text-gold">Sumobito</p>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
                SI-KPI — Mutaba&apos;ah Digital SMK YPM 14 Sumobito. Membiasakan sholat berjamaah,
                sholat dhuha, istighosah, pembacaan Asmaul Husna, dan membaca Al-Quran.
              </p>
            </div>

            <div>
              <p className="eyebrow">Navigasi</p>
              <ul className="mt-3 space-y-1">
                <li>
                  <a href="#beranda" className="inline-flex min-h-11 min-w-11 items-center text-sm font-bold text-muted transition hover:text-primary">
                    Beranda
                  </a>
                </li>
                <li>
                  <a href="#tentang" className="inline-flex min-h-11 min-w-11 items-center text-sm font-bold text-muted transition hover:text-primary">
                    Tentang
                  </a>
                </li>
                <li>
                  <a href="#fitur" className="inline-flex min-h-11 min-w-11 items-center text-sm font-bold text-muted transition hover:text-primary">
                    Fitur
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsMateriOpen(true)}
                    className="inline-flex min-h-11 min-w-11 items-center text-sm font-bold text-muted transition hover:text-primary"
                  >
                    Materi
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsContactOpen(true)}
                    className="inline-flex min-h-11 min-w-11 items-center text-sm font-bold text-muted transition hover:text-primary"
                  >
                    Kontak
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <p className="eyebrow">Layanan &amp; Kontak</p>
              <ul className="mt-3 space-y-1">
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectPortal('siswa')}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted transition hover:text-primary"
                  >
                    <UsersRound aria-hidden="true" className="h-4 w-4 text-gold" />
                    Portal Siswa
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectPortal('orang-tua')}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted transition hover:text-primary"
                  >
                    <UsersRound aria-hidden="true" className="h-4 w-4 text-gold" />
                    Portal Orang Tua
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectPortal('guru-admin')}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted transition hover:text-primary"
                  >
                    <ShieldCheck aria-hidden="true" className="h-4 w-4 text-gold" />
                    Portal Guru/Admin
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsUtilitiesOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted transition hover:text-primary"
                  >
                    <Compass aria-hidden="true" className="h-4 w-4 text-gold" />
                    Muslim Utilities
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsDashboardOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted transition hover:text-primary"
                  >
                    <LayoutDashboard aria-hidden="true" className="h-4 w-4 text-gold" />
                    Dashboard
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsContactOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-muted transition hover:text-primary"
                  >
                    <Phone aria-hidden="true" className="h-4 w-4 text-gold" />
                    Kontak Guru Agama
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 SI-KPI · SMK YPM 14 Sumobito</p>
            <p>Mutaba&apos;ah Digital · QS. Adz-Dzariyat: 56</p>
          </div>
        </div>
      </footer>

      <PortalWorkspace activePortal={activePortal} profile={profile} onClose={() => setActivePortal(null)} />
      <MuslimUtilitiesDialog isOpen={isUtilitiesOpen} onClose={() => setIsUtilitiesOpen(false)} />
      <DashboardDialog isOpen={isDashboardOpen} onClose={() => setIsDashboardOpen(false)} />
      <ContactDialog open={isContactOpen} onClose={() => setIsContactOpen(false)} />
      {loginRole ? (
        <LoginDialog
          role={loginRole}
          onClose={() => setLoginRole(null)}
          onSuccess={() => {
            // Fokuskan pemicu stabil sebelum portal dibuka supaya dialog portal
            // mencatatnya sebagai target pemulihan fokus (bukan tombol submit
            // LoginDialog yang sedang beranimasi keluar).
            loginOriginRef.current?.focus({ preventScroll: true });
            setActivePortal(loginRole);
            setLoginRole(null);
          }}
        />
      ) : null}

      <Modal
        open={isMateriOpen}
        onClose={() => setIsMateriOpen(false)}
        labelledBy="materi-title"
        maxWidth="max-w-4xl"
        panelClassName="p-0"
        hideClose
      >
        <MateriPage onClose={() => setIsMateriOpen(false)} />
      </Modal>
    </div>
  );
}
