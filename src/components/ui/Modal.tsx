import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

type ModalStackEntry = {
  id: symbol;
  onClose: () => void;
};

const modalStack: ModalStackEntry[] = [];
let previousBodyOverflow: string | null = null;
let hasBodyOverflowSnapshot = false;

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  maxWidth?: string;
  panelClassName?: string;
  zIndex?: number;
  hideClose?: boolean;
  closeLabel?: string;
};

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function useModalA11y(id: symbol, panelRef: React.RefObject<HTMLDivElement>, onCloseRef: React.MutableRefObject<() => void>) {
  useEffect(() => {
    const previousActive = document.activeElement as HTMLElement | null;

    modalStack.push({ id, onClose: () => onCloseRef.current() });
    if (modalStack.length === 1) {
      previousBodyOverflow = document.body.style.overflow;
      hasBodyOverflowSnapshot = true;
      document.body.style.overflow = 'hidden';
    }

    const rafId = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const autofocus = panel.querySelector<HTMLElement>('[data-autofocus]');
      (autofocus ?? panel).focus({ preventScroll: true });
    });

    function handleKeyDown(event: KeyboardEvent) {
      const top = modalStack[modalStack.length - 1];
      if (!top || top.id !== id) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;

      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) =>
          !element.hasAttribute('disabled') &&
          element.getAttribute('aria-hidden') !== 'true' &&
          element.getClientRects().length > 0,
      );

      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown);
      const index = modalStack.findIndex((entry) => entry.id === id);
      if (index !== -1) {
        modalStack.splice(index, 1);
      }
      if (modalStack.length === 0 && hasBodyOverflowSnapshot) {
        document.body.style.overflow = previousBodyOverflow ?? '';
        previousBodyOverflow = null;
        hasBodyOverflowSnapshot = false;
      }
      if (previousActive && typeof previousActive.focus === 'function' && document.contains(previousActive)) {
        previousActive.focus({ preventScroll: true });
      }
    };
  }, [id, onCloseRef, panelRef]);
}

type ModalContentProps = Omit<ModalProps, 'open'>;

function ModalContent({
  onClose,
  labelledBy,
  children,
  maxWidth = 'max-w-lg',
  panelClassName = '',
  zIndex = 120,
  hideClose = false,
  closeLabel = 'Tutup dialog',
}: ModalContentProps) {
  const [id] = useState(() => Symbol('modal'));
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useModalA11y(id, panelRef, onCloseRef);

  const reduced = prefersReducedMotion();

  return (
    <motion.div
      key="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
      className="fixed inset-0 flex items-end justify-center bg-black/75 p-2 backdrop-blur-sm sm:items-center sm:p-4"
      style={{ zIndex }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCloseRef.current();
        }
      }}
    >
      <motion.div
        key="modal-panel"
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        data-modal-panel="true"
        initial={{ opacity: 0, y: reduced ? 0 : 24, scale: reduced ? 1 : 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reduced ? 0 : 24, scale: reduced ? 1 : 0.97 }}
        transition={{ duration: reduced ? 0 : 0.2, ease: 'easeOut' }}
        className={`relative max-h-[92dvh] w-full ${maxWidth} overflow-y-auto rounded-t-3xl border border-gold/40 bg-surface-elevated text-primary shadow-2xl focus:outline-none sm:rounded-3xl ${panelClassName}`}
      >
        {!hideClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="icon-btn absolute right-3 top-3 z-20 bg-surface-dark/90 sm:right-4 sm:top-4"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        )}
        {children}
      </motion.div>
    </motion.div>
  );
}

export function Modal({ open, ...props }: ModalProps) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence>
      {open ? <ModalContent {...props} /> : null}
    </AnimatePresence>,
    document.body,
  );
}
