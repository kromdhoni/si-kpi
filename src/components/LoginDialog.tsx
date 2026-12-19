import { Eye, EyeOff, GraduationCap, ShieldCheck, UsersRound, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { PortalKey } from '../data/portals';
import { Modal } from './ui/Modal';

type LoginDialogProps = {
  role: string;
  onClose: () => void;
  onSuccess: () => void;
};

const roleContent: Record<PortalKey, { label: string; description: string; icon: typeof GraduationCap }> = {
  siswa: {
    label: 'Portal Siswa',
    description: 'Isi jurnal ibadah harian dan pantau amalan.',
    icon: GraduationCap,
  },
  'orang-tua': {
    label: 'Portal Orang Tua',
    description: 'Verifikasi dan pantau ringkasan ibadah anak.',
    icon: UsersRound,
  },
  'guru-admin': {
    label: 'Portal Guru/Admin',
    description: 'Input dan pantau jurnal siswa per kelas.',
    icon: ShieldCheck,
  },
};

function toPortalKey(role: string): PortalKey {
  if (role === 'guru-admin' || role === 'orang-tua') return role;
  return 'siswa';
}

export function LoginDialog({ role, onClose, onSuccess }: LoginDialogProps) {
  const { login } = useAuth();
  const [nis, setNis] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const content = roleContent[toPortalKey(role)];
  const RoleIcon = content.icon;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(nis, pin);
      onSuccess();
    } catch {
      setError('NIS atau PIN salah. Coba lagi.');
      setSubmitting(false);
    }
  }

  return (
    <Modal open onClose={onClose} labelledBy="login-title" maxWidth="max-w-sm" hideClose>
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
            <RoleIcon aria-hidden="true" className="h-6 w-6" />
          </span>
          <button type="button" onClick={onClose} aria-label="Tutup" className="icon-btn">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <p className="eyebrow mt-4">Masuk Portal</p>
        <h2 id="login-title" className="mt-1.5 text-xl font-extrabold text-primary sm:text-2xl">
          {content.label}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{content.description}</p>

        <div className="mt-4 flex items-center gap-2">
          <img
            src="/school-logo.png"
            alt=""
            className="h-7 w-7 rounded-full object-contain"
            loading="lazy"
          />
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-muted">
            SMK YPM 14 Sumobito
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate={false}>
          <div>
            <label htmlFor="login-nis" className="field-label">
              NIS (4 angka)
            </label>
            <input
              id="login-nis"
              type="text"
              value={nis}
              onChange={(event) => setNis(event.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="Contoh: 6026"
              inputMode="numeric"
              autoComplete="username"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'login-error' : undefined}
              className="field"
              required
            />
          </div>

          <div>
            <label htmlFor="login-pin" className="field-label">
              PIN
            </label>
            <div className="relative">
              <input
                id="login-pin"
                type={showPin ? 'text' : 'password'}
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                placeholder="Masukkan PIN"
                autoComplete="current-password"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'login-error' : undefined}
                className="field pr-14"
                required
              />
              <button
                type="button"
                onClick={() => setShowPin((current) => !current)}
                aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                aria-pressed={showPin}
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-gold/10 hover:text-primary"
              >
                {showPin ? (
                  <EyeOff aria-hidden="true" className="h-5 w-5" />
                ) : (
                  <Eye aria-hidden="true" className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p
              id="login-error"
              role="alert"
              className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm font-bold text-error"
            >
              {error}
            </p>
          ) : null}

          <button type="submit" disabled={submitting} className="btn-primary min-h-12 w-full">
            {submitting ? 'Memproses…' : 'Masuk'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs leading-relaxed text-muted">
          Lupa NIS atau PIN? Hubungi guru agama di sekolah.
        </p>
      </div>
    </Modal>
  );
}
