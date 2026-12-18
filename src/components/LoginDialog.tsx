import { X } from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

type LoginDialogProps = {
  role: string;
  onClose: () => void;
  onSuccess: () => void;
};

export function LoginDialog({ role, onClose, onSuccess }: LoginDialogProps) {
  const { login } = useAuth();
  const [nis, setNis] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    try {
      await login(nis, pin);
      onSuccess();
    } catch {
      setError('NIS atau PIN salah. Coba lagi.');
    }
  }

  const roleLabel =
    role === 'siswa' ? 'Portal Siswa'
    : role === 'guru-admin' ? 'Portal Guru/Admin'
    : 'Portal Orang Tua';

  return (
    <AnimatePresence>
      <motion.div
        key="login-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      >
        <motion.div
          key="login-content"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="w-full max-w-sm rounded-[2rem] border border-gold/40 bg-surface-elevated p-6 text-primary shadow-2xl"
        >
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-extrabold">{roleLabel}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-primary transition hover:bg-gold/10"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-bold text-primary/75">NIS (4 angka)</label>
              <input
                type="text"
                value={nis}
                onChange={(e) => setNis(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="Contoh: 6026"
                inputMode="numeric"
                className="min-h-12 w-full rounded-xl border border-gold/25 bg-surface-dark px-4 text-primary placeholder-primary/30 outline-none focus:border-gold"
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold text-primary/75">PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN"
                className="min-h-12 w-full rounded-xl border border-gold/25 bg-surface-dark px-4 text-primary placeholder-primary/30 outline-none focus:border-gold"
                required
              />
            </div>

            {error ? (
              <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>
            ) : null}

            <button
              type="submit"
              className="min-h-12 w-full rounded-xl bg-gold font-extrabold text-on-gold transition hover:bg-gold-light"
            >
              Masuk
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}