import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  Landmark,
  Menu,
  Phone,
  ShieldCheck,
  UsersRound,
  X,
  LayoutDashboard,
} from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { features } from '../data/features';
import { useAuth } from '../context/AuthContext';
import { LoginPortalButton } from './LoginPortalButton';
import { LoginDialog } from './LoginDialog';
import type { PortalKey } from '../data/portals';
import { MuslimUtilitiesDialog } from './MuslimUtilitiesDialog';
import { PortalWorkspace } from './PortalWorkspace';
import { DashboardDialog } from './DashboardDialog';
import { MateriPage } from './MateriPage';

const navItems = ['Beranda', 'Materi', 'Kontak'];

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

const contacts = [
  { name: 'Pak Siamin', role: 'Guru Agama', phone: '0815 5336 3060' },
  { name: 'Bu Diyah', role: 'Guru Agama', phone: '0857 3323 0609' },
  { name: 'Pak Kholikun', role: 'Guru Agama', phone: '0888 3607 850' },
];

export function PosterLanding() {
  const { profile } = useAuth();
  const [activePortal, setActivePortal] = useState<PortalKey | null>(null);
  const [loginRole, setLoginRole] = useState<PortalKey | null>(null);
  const [isUtilitiesOpen, setIsUtilitiesOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isMateriOpen, setIsMateriOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-surface-hero px-3 py-4 text-primary sm:px-5 md:px-8 md:py-8">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(222,219,200,0.12),transparent_22rem),radial-gradient(circle_at_12%_80%,rgba(14,91,58,0.45),transparent_28rem)]" />
      <div className="bg-noise pointer-events-none fixed inset-0 opacity-[0.12]" />

      <div className="relative mx-auto max-w-7xl rounded-[2rem] border border-gold/60 bg-surface-elevated p-4 shadow-[0_30px_120px_rgba(0,0,0,0.55)] sm:p-6 md:rounded-[2.5rem]">
        <div className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(135deg,rgba(222,219,200,0.08),transparent_28%,rgba(0,0,0,0.28))]" />

        <div className="relative z-10">
          <header className="flex flex-wrap items-center justify-between gap-1 px-0 pb-3 sm:flex-nowrap sm:px-1 sm:pb-5">
            <div className="flex shrink items-center gap-1 sm:gap-3 min-w-0">
              <a href="#beranda" className="flex shrink-0 items-center gap-1.5 sm:gap-2.5" onClick={() => setMobileMenuOpen(false)}>
                <img
                  src="/school-logo.png"
                  alt="Logo SMK YPM 14 Sumobito"
                  className="h-8 w-8 rounded-full object-contain sm:h-12 sm:w-12"
                  loading="eager"
                />
                <span className="leading-none">
                  <span className="hidden text-[10px] font-extrabold uppercase tracking-[0.02em] text-primary sm:block sm:text-lg">
                    SMK YPM 14
                  </span>
                  <span className="hidden text-[10px] font-extrabold uppercase tracking-[0.02em] text-primary sm:block sm:text-lg">
                    Sumobito
                  </span>
                </span>
              </a>

              {/* Desktop nav */}
              <nav
                aria-label="Navigasi utama"
                className="hidden gap-0 text-center text-[11px] font-bold text-primary/80 sm:flex sm:gap-2 sm:text-xs"
              >
                {navItems.map((item) =>
                  item === 'Kontak' ? (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setIsContactOpen(true)}
                      className="relative flex shrink-0 items-center justify-center whitespace-nowrap px-1 transition hover:text-primary sm:px-2"
                    >
                      {item}
                    </button>
                  ) : item === 'Materi' ? (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setIsMateriOpen(true)}
                      className="relative flex shrink-0 items-center justify-center whitespace-nowrap px-1 text-gold transition hover:text-gold-light sm:px-2"
                    >
                      {item}
                      <span className="absolute -bottom-0.5 left-1/2 h-px w-6 -translate-x-1/2 bg-gold" />
                    </button>
                  ) : (
                    <a
                      key={item}
                      href="#beranda"
                      className="relative flex shrink-0 items-center justify-center whitespace-nowrap px-1 transition hover:text-primary sm:px-2"
                    >
                      {item}
                      <span className="absolute -bottom-0.5 left-1/2 h-px w-6 -translate-x-1/2 bg-gold" />
                    </a>
                  ),
                )}
              </nav>
            </div>

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              className="flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-gold/30 bg-surface-dark sm:hidden"
            >
              {mobileMenuOpen ? (
                <X aria-hidden="true" className="h-5 w-5 text-gold" />
              ) : (
                <Menu aria-hidden="true" className="h-5 w-5 text-gold" />
              )}
            </button>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
              <button
                type="button"
                onClick={() => setIsUtilitiesOpen(true)}
                className="flex min-h-11 items-center gap-0.5 rounded-full bg-gradient-to-b from-gold-bright to-gold px-2 py-1 text-[10px] font-bold text-on-gold shadow-[0_4px_16px_rgba(200,169,91,0.3)] transition hover:scale-[1.02] sm:min-h-11 sm:gap-1.5 sm:px-4 sm:text-xs"
              >
                <Compass aria-hidden="true" className="h-2.5 w-2.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Muslim Utilities</span>
              </button>
              <button
                type="button"
                onClick={() => setIsDashboardOpen(true)}
                className="flex min-h-11 items-center gap-0.5 rounded-full border border-gold/50 px-2 py-1 text-[10px] font-bold text-gold transition hover:bg-gold/10 sm:min-h-11 sm:gap-1.5 sm:px-4 sm:text-xs"
              >
                <LayoutDashboard aria-hidden="true" className="h-2.5 w-2.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
              <LoginPortalButton onSelectPortal={setLoginRole} />
            </div>
          </header>

          {/* Mobile dropdown menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden sm:hidden"
              >
                <div className="mb-4 flex flex-col gap-1 rounded-2xl border border-gold/20 bg-surface-dark/80 p-2 backdrop-blur-sm">
                  <a
                    href="#beranda"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl px-4 py-3 text-sm font-bold text-primary transition hover:bg-gold/10"
                  >
                    Beranda
                  </a>
                  <button
                    type="button"
                    onClick={() => { setIsMateriOpen(true); setMobileMenuOpen(false); }}
                    className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-gold transition hover:bg-gold/10"
                  >
                    <BookOpen aria-hidden="true" className="h-4 w-4" />
                    Materi
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsContactOpen(true); setMobileMenuOpen(false); }}
                    className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-primary transition hover:bg-gold/10"
                  >
                    <Phone aria-hidden="true" className="h-4 w-4" />
                    Kontak
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <section
            id="beranda"
            className="relative overflow-hidden rounded-[1.75rem] border border-gold/70 bg-surface-hero md:rounded-[2rem]"
          >
            <img
              src="/school-front.jpeg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-luminosity saturate-75"
              loading="eager"
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(222,219,200,0.12),transparent_18rem),linear-gradient(90deg,rgba(0,19,15,0.8),rgba(0,39,31,0.58),rgba(0,19,15,0.82))]" />
            <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.45] mix-blend-overlay" />

            <div className="relative mx-auto flex min-h-[38rem] max-w-5xl flex-col items-center justify-center px-5 py-16 text-center sm:px-8 md:min-h-[42rem]">
              <div className="mb-4 text-gold">
                <Landmark aria-hidden="true" className="mx-auto h-12 w-12" />
              </div>
              <p className="font-serif text-3xl italic text-gold sm:text-4xl">القرآن</p>
              <p className="mt-2 text-xs font-bold text-primary/80 sm:text-sm">
                QS. Adz-Dzariyat: 56
              </p>

              <h1 className="mt-8 font-display text-[17vw] font-black leading-none tracking-[-0.04em] text-primary drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)] sm:text-[7.5rem] md:text-[9.5rem] lg:text-[11.5rem]">
                SI-KPI
              </h1>
              <p className="mt-4 text-2xl font-bold text-gold sm:text-4xl">
                Mutaba&apos;ah Digital SMK YPM 14 Sumobito
              </p>
              <div className="my-5 flex w-full max-w-md items-center gap-3 text-gold">
                <span className="h-px flex-1 bg-gold/55" />
                <span className="h-2 w-2 rotate-45 border border-gold" />
                <span className="h-px flex-1 bg-gold/55" />
              </div>
              <p className="max-w-2xl text-base leading-relaxed text-primary/90 sm:text-lg">
                Sistem Informasi Kecakapan Penetapan Ibadah untuk mendukung visi sekolah
                yang religius, terampil, dan berkarakter.
              </p>

              <a
                href="#fitur"
                className="mt-8 inline-flex min-h-14 items-center gap-3 rounded-xl bg-gradient-to-b from-gold-bright to-gold px-7 text-lg font-extrabold text-on-gold shadow-[0_16px_40px_rgba(0,0,0,0.35)] transition hover:scale-[1.02]"
              >
                <Landmark aria-hidden="true" className="h-6 w-6" />
                Mulai Pantau Ibadah
              </a>
            </div>
          </section>

          <section
            id="tentang"
            className="mt-6 rounded-[1.75rem] border border-gold/55 bg-surface px-5 py-9 text-center shadow-inner md:rounded-[2rem] md:px-10"
          >
            <p className="text-xs font-bold uppercase tracking-[0.32em] text-gold">
              Tentang SI-KPI
            </p>
            <h2 className="mx-auto mt-5 max-w-4xl text-balance text-3xl font-bold leading-tight text-primary sm:text-4xl md:text-5xl">
              Terwujudnya Sekolah yang Religius,
              <span className="block font-serif italic text-gold">
                Terampil, dan Berkarakter.
              </span>
            </h2>
            <p className="mx-auto mt-5 max-w-4xl text-sm leading-relaxed text-primary/85 sm:text-base">
              SI-KPI membantu membiasakan sholat berjamaah, sholat dhuha, istighosah,
              pembacaan Asmaul Husna, dan membaca Al-Quran dalam satu sistem pemantauan
              yang terstruktur, transparan, dan berkelanjutan.
            </p>

            <div className="mt-9 grid gap-6 md:grid-cols-4 md:gap-0">
              {principles.map(({ title, text, icon: Icon }, index) => (
                <div
                  key={title}
                  className={`px-4 ${index > 0 ? 'md:border-l md:border-gold/35' : ''}`}
                >
                  <Icon aria-hidden="true" className="mx-auto h-10 w-10 text-gold" />
                  <h3 className="mt-3 text-base font-bold text-primary">{title}</h3>
                  <p className="mx-auto mt-1 max-w-48 text-sm leading-snug text-primary/75">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="fitur" className="px-1 py-8 text-center sm:px-2">
            <div className="mx-auto mb-4 flex max-w-xl items-center gap-4 text-gold">
              <span className="h-px flex-1 bg-gold/35" />
              <p className="text-xs font-bold uppercase tracking-[0.32em]">Fitur Utama</p>
              <span className="h-px flex-1 bg-gold/35" />
            </div>
            <h2 className="text-balance text-2xl font-bold leading-tight text-primary sm:text-4xl">
              Fitur untuk Membina Amaliyah Harian dan Karakter Siswa
            </h2>

            <div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {features.map(({ title, description, items, icon: Icon }) => {
                const portalMap: Record<string, PortalKey | 'utilities'> = {
                  'Jurnal Sholat Harian': 'siswa',
                  'Verifikasi Orang Tua': 'orang-tua',
                  'Input Guru/Admin': 'guru-admin',
                  'Muslim Utilities': 'utilities',
                };
                const action = portalMap[title];

                return (
                  <article
                    key={title}
                    className="rounded-2xl border border-gold/55 bg-surface p-5 text-left shadow-[0_18px_50px_rgba(0,0,0,0.22)]"
                  >
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-gold/70 bg-gold/10 text-gold">
                      <Icon aria-hidden="true" className="h-11 w-11" />
                    </div>
                    <h3 className="mt-5 text-center text-xl font-bold text-primary">{title}</h3>
                    <p className="mt-3 text-center text-sm leading-relaxed text-primary/78">
                      {description}
                    </p>
                    <ul className="mt-5 space-y-2">
                      {items.map((item) => (
                        <li key={item} className="flex gap-2 text-sm text-primary/82">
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
                          setActivePortal(action);
                        }
                      }}
                      className="mt-5 inline-flex min-h-11 items-center gap-3 rounded-lg border border-gold/70 px-4 text-sm font-bold text-gold transition hover:bg-gold/10"
                    >
                      {action === 'utilities' ? 'Buka Fitur' : action ? 'Masuk Portal' : 'Selengkapnya'}
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <footer
            id="roadmap"
            className="flex flex-col gap-4 rounded-2xl border border-gold/60 bg-surface px-5 py-4 text-sm text-primary/85 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="inline-flex items-center gap-3">
              <BookOpen aria-hidden="true" className="h-7 w-7 text-gold" />
              Menjadi generasi yang dekat dengan Allah, disiplin beribadah, dan unggul dalam berkarya.
            </span>
            <span className="font-bold uppercase tracking-[0.08em] text-gold">
              SMK YPM 14 Sumobito
            </span>
          </footer>

        </div>
      </div>
      <PortalWorkspace activePortal={activePortal} profile={profile} onClose={() => setActivePortal(null)} />
      <MuslimUtilitiesDialog isOpen={isUtilitiesOpen} onClose={() => setIsUtilitiesOpen(false)} />
      <DashboardDialog isOpen={isDashboardOpen} onClose={() => setIsDashboardOpen(false)} />
      {loginRole ? (
        <LoginDialog
          role={loginRole}
          onClose={() => setLoginRole(null)}
          onSuccess={() => {
            setActivePortal(loginRole);
            setLoginRole(null);
          }}
        />
      ) : null}

      <AnimatePresence>
        {isMateriOpen && (
          <motion.div
            key="materi-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="materi-title"
            className="fixed inset-0 z-[130] flex items-end bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-6"
            onClick={() => setIsMateriOpen(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <MateriPage onClose={() => setIsMateriOpen(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isContactOpen && (
          <motion.div
            key="contact-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-popup-title"
            className="fixed inset-0 z-[120] flex items-end bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-6"
            onClick={() => setIsContactOpen(false)}
          >
            <motion.div
              key="contact-content"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-gold/55 bg-surface-elevated text-primary shadow-[0_30px_120px_rgba(0,0,0,0.7)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-gold/25 p-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">
                    Kontak
                  </p>
                  <h2 id="contact-popup-title" className="mt-1 text-xl font-extrabold">
                    Guru Agama SMK YPM 14
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsContactOpen(false)}
                  aria-label="Tutup"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-primary transition hover:bg-gold/10"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-3 p-5">
                {contacts.map(({ name, role, phone }) => (
                  <div
                    key={name}
                    className="rounded-2xl border border-gold/25 bg-surface p-4"
                  >
                    <p className="text-sm font-bold text-primary">{name}</p>
                    <p className="text-xs text-primary/60">{role}</p>
                    <a
                      href={`tel:${phone.replace(/\s/g, '')}`}
                      className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-gold hover:underline"
                    >
                      <Phone aria-hidden="true" className="h-4 w-4" />
                      {phone}
                    </a>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}