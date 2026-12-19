import {
  BookOpen,
  Compass,
  LayoutDashboard,
  LogIn,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { portals, type PortalKey } from '../data/portals';
import { LoginPortalButton } from './LoginPortalButton';

type SiteHeaderProps = {
  onOpenMateri: () => void;
  onOpenContact: () => void;
  onOpenUtilities: () => void;
  onOpenDashboard: () => void;
  onSelectPortal: (portal: PortalKey) => void;
};

const sectionLinks = [
  { label: 'Beranda', href: '#beranda', id: 'beranda' },
  { label: 'Tentang', href: '#tentang', id: 'tentang' },
  { label: 'Fitur', href: '#fitur', id: 'fitur' },
];

export function SiteHeader({
  onOpenMateri,
  onOpenContact,
  onOpenUtilities,
  onOpenDashboard,
  onSelectPortal,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('beranda');
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const ids = ['beranda', 'tentang', 'fitur', 'portal'];
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  function closeMenuTo(action: () => void) {
    // Keep focus on the header trigger that stays mounted, so dialogs opened
    // from the drawer restore focus to the menu button instead of <body>.
    menuButtonRef.current?.focus();
    setMenuOpen(false);
    action();
  }

  function handleSelectPortal(portal: PortalKey) {
    closeMenuTo(() => onSelectPortal(portal));
  }

  const navLinkClass = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold transition ${
      active ? 'bg-gold/10 text-gold' : 'text-primary/80 hover:bg-primary/5 hover:text-primary'
    }`;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:h-[72px] lg:gap-4 lg:px-8">
        <a
          href="#beranda"
          onClick={closeMenu}
          className="flex min-h-11 shrink-0 items-center gap-2.5"
          aria-label="SI-KPI SMK YPM 14 Sumobito — Beranda"
        >
          <img
            src="/school-logo.png"
            alt=""
            className="h-10 w-10 rounded-full object-contain"
            loading="eager"
          />
          <span className="leading-tight">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.04em] text-primary sm:text-sm">
              SMK YPM 14
            </span>
            <span className="block text-[11px] font-bold uppercase tracking-[0.04em] text-gold sm:text-sm">
              Sumobito
            </span>
          </span>
        </a>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {sectionLinks.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={activeSection === item.id ? 'location' : undefined}
              className={navLinkClass(activeSection === item.id)}
            >
              {item.label}
            </a>
          ))}
          <button type="button" onClick={onOpenMateri} className={navLinkClass(false)}>
            <BookOpen aria-hidden="true" className="mr-1.5 h-4 w-4" />
            Materi
          </button>
          <button type="button" onClick={onOpenContact} className={navLinkClass(false)}>
            <Phone aria-hidden="true" className="mr-1.5 h-4 w-4" />
            Kontak
          </button>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={onOpenUtilities}
            className="btn-secondary px-4"
          >
            <Compass aria-hidden="true" className="h-4 w-4" />
            Muslim Utilities
          </button>
          <button type="button" onClick={onOpenDashboard} className="btn-ghost">
            <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
            Dashboard
          </button>
          <LoginPortalButton onSelectPortal={onSelectPortal} />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <a href="#portal" onClick={closeMenu} className="btn-primary min-h-11 px-4 text-sm">
            Masuk
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            className="icon-btn"
          >
            {menuOpen ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute left-0 right-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-ink shadow-2xl shadow-black/60 lg:hidden"
          >
            <div className="mx-auto max-w-7xl space-y-4 px-4 pb-6 pt-4 sm:px-6">
              <nav aria-label="Navigasi seluler" className="grid gap-1">
                {sectionLinks.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={activeSection === item.id ? 'location' : undefined}
                    className={`flex min-h-12 items-center rounded-xl px-4 text-sm font-bold transition ${
                      activeSection === item.id
                        ? 'bg-gold/10 text-gold'
                        : 'text-primary hover:bg-gold/10'
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => closeMenuTo(onOpenMateri)}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-left text-sm font-bold text-primary transition hover:bg-gold/10"
                >
                  <BookOpen aria-hidden="true" className="h-4 w-4 text-gold" />
                  Materi
                </button>
                <button
                  type="button"
                  onClick={() => closeMenuTo(onOpenContact)}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-left text-sm font-bold text-primary transition hover:bg-gold/10"
                >
                  <Phone aria-hidden="true" className="h-4 w-4 text-gold" />
                  Kontak
                </button>
                <button
                  type="button"
                  onClick={() => closeMenuTo(onOpenUtilities)}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-left text-sm font-bold text-primary transition hover:bg-gold/10"
                >
                  <Compass aria-hidden="true" className="h-4 w-4 text-gold" />
                  Muslim Utilities
                </button>
                <button
                  type="button"
                  onClick={() => closeMenuTo(onOpenDashboard)}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-left text-sm font-bold text-primary transition hover:bg-gold/10"
                >
                  <LayoutDashboard aria-hidden="true" className="h-4 w-4 text-gold" />
                  Dashboard
                </button>
              </nav>

              <div>
                <p className="eyebrow px-1">Pintu Portal</p>
                <div className="mt-2 grid gap-2">
                  {portals.map(({ key, label, description, icon: Icon }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectPortal(key)}
                      className="flex min-h-14 w-full items-start gap-3 rounded-2xl border border-gold/20 bg-surface-dark px-3 py-3 text-left transition hover:border-gold/50 hover:bg-surface"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold">
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-primary">{label}</span>
                        <span className="mt-0.5 block text-[13px] leading-snug text-muted">
                          {description}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <a
                href="#portal"
                onClick={closeMenu}
                className="btn-primary w-full"
              >
                <LogIn aria-hidden="true" className="h-4 w-4" />
                Login ke Portal
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
