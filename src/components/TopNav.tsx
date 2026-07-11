import { LoginPortalButton } from './LoginPortalButton';

const navItems = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Fitur', href: '#fitur' },
  { label: 'Roadmap', href: '#fitur' },
  { label: 'Kontak', href: '#kontak' },
];

export function TopNav() {
  return (
    <header className="pointer-events-none absolute left-0 right-0 top-0 z-30 flex items-start justify-between px-4 sm:px-6">
      <a
        href="#beranda"
        aria-label="Beranda SI-KPI SMK YPM 14 Sumobito"
        className="pointer-events-auto absolute left-4 top-3 hidden min-h-12 items-center gap-3 rounded-full border border-primary/15 bg-[#020806]/85 py-2 pl-2 pr-4 text-[#E1E0CC] backdrop-blur-md transition hover:border-primary/35 sm:left-6 md:flex"
      >
        <img
          src="/school-logo.png"
          alt=""
          className="h-10 w-10 rounded-full object-contain"
          loading="eager"
        />
        <span className="leading-none">
          <span className="block text-xs font-extrabold tracking-[0.12em]">SMK YPM 14</span>
          <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.18em] text-primary/65">
            Sumobito
          </span>
        </span>
      </a>

      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto mx-auto max-w-[calc(100vw-7.5rem)] overflow-x-auto rounded-b-2xl bg-[#020806]/95 px-3 py-2 backdrop-blur-md md:rounded-b-3xl md:px-8"
      >
        <div className="flex min-h-10 items-center gap-3 whitespace-nowrap sm:gap-6 md:gap-12 lg:gap-14">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="flex min-h-10 items-center text-[10px] font-bold text-[rgba(225,224,204,0.8)] transition hover:text-[#E1E0CC] sm:text-xs md:text-sm"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="pointer-events-auto absolute right-4 top-3 sm:right-6">
        <LoginPortalButton />
      </div>
    </header>
  );
}
