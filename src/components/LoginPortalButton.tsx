import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { portals, type PortalKey } from '../data/portals';

export type { PortalKey } from '../data/portals';

type LoginPortalButtonProps = {
  onSelectPortal?: (portal: PortalKey) => void;
};

export function LoginPortalButton({ onSelectPortal }: LoginPortalButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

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
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((current) => !current)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-bold text-ink shadow-glow transition hover:bg-gold-bright"
      >
        Login
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="login-dropdown"
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            role="menu"
            aria-label="Pilih portal"
            className="absolute right-0 z-50 mt-2 w-[min(19rem,calc(100vw-1.5rem))] rounded-2xl border border-gold/25 bg-surface-elevated p-2 text-primary shadow-2xl shadow-black/50"
          >
            {portals.map(({ key, label, description, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="menuitem"
                onClick={() => {
                  // Kembalikan fokus ke tombol Login sebelum dropdown ditutup,
                  // agar dialog yang baru terbuka mencatat tombol itu sebagai
                  // pemicu untuk pemulihan fokus saat ditutup.
                  triggerRef.current?.focus({ preventScroll: true });
                  setIsOpen(false);
                  onSelectPortal?.(key);
                }}
                className="flex min-h-14 w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-gold/10 focus-visible:bg-gold/10"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-primary">{label}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted">{description}</span>
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
