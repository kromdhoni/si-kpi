import { X } from 'lucide-react';
import { useState } from 'react';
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

  const roleLabel = role === 'siswa' ? 'Portal Siswa' : 'Portal Orang Tua';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-[2rem] border border-[#C8A95B]/40 bg-[#00281f] p-6 text-[#E1E0CC] shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">{roleLabel}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C8A95B]/40 bg-black/20 text-primary transition hover:bg-[#C8A95B]/10"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-bold text-primary/75">NIS</label>
            <input
              type="text"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              placeholder="Masukkan NIS"
              className="min-h-12 w-full rounded-xl border border-[#C8A95B]/25 bg-[#001a14] px-4 text-primary placeholder-primary/30 outline-none focus:border-[#C8A95B]"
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
              className="min-h-12 w-full rounded-xl border border-[#C8A95B]/25 bg-[#001a14] px-4 text-primary placeholder-primary/30 outline-none focus:border-[#C8A95B]"
              required
            />
          </div>

          {error ? (
            <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>
          ) : null}

          <button
            type="submit"
            className="min-h-12 w-full rounded-xl bg-[#C8A95B] font-extrabold text-[#062017] transition hover:bg-[#d4b96a]"
          >
            Masuk
          </button>
        </form>
      </div>
    </div>
  );
}
