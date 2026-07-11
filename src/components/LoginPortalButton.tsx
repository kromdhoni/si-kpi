import { ChevronDown, GraduationCap, ShieldCheck, UsersRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LoginDialog } from './LoginDialog';

export type PortalKey = 'siswa' | 'orang-tua' | 'guru-admin';

const portals = [
  {
    key: 'siswa',
    label: 'Portal Siswa',
    description: 'Jurnal ibadah dan progress ngaji',
    icon: GraduationCap,
  },
  {
    key: 'orang-tua',
    label: 'Portal Orang Tua',
    description: 'Verifikasi dan ringkasan anak',
    icon: UsersRound,
  },
  {
    key: 'guru-admin',
    label: 'Portal Guru/Admin',
    description: 'Input kelas dan laporan KPI',
    icon: ShieldCheck,
  },
] satisfies Array<{
  key: PortalKey;
  label: string;
  description: string;
  icon: typeof GraduationCap;
}>;

type LoginPortalButtonProps = {
  onPortalOpen?: (portal: PortalKey) => void;
};

export function LoginPortalButton({ onPortalOpen }: LoginPortalButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loginRole, setLoginRole] = useState<PortalKey | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((current) => !current)}
        className="flex min-h-7 items-center gap-1 rounded-full border border-primary/20 bg-[#DEDBC8] px-2.5 py-1 text-[9px] font-bold text-black shadow-glow transition hover:bg-[#ebe8d5] sm:min-h-11 sm:gap-2 sm:px-5 sm:text-sm"
      >
        Login
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-3 w-[min(18rem,calc(100vw-2rem))] rounded-3xl border border-primary/15 bg-[#07130F]/95 p-2 text-[#E1E0CC] shadow-2xl shadow-black/50 backdrop-blur-xl"
        >
          {portals.map(({ key, label, description, icon: Icon }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                if (key === 'siswa' || key === 'orang-tua' || key === 'guru-admin') {
                  setLoginRole(key);
                } else {
                  onPortalOpen?.(key);
                }
              }}
              className="flex min-h-14 w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-primary/10 focus-visible:bg-primary/10"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-bold">{label}</span>
                <span className="mt-1 block text-xs leading-snug text-gray-400">{description}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {loginRole ? (
        <LoginDialog
          role={loginRole}
          onClose={() => setLoginRole(null)}
          onSuccess={() => {
            setLoginRole(null);
            onPortalOpen?.(loginRole);
          }}
        />
      ) : null}
    </div>
  );
}
