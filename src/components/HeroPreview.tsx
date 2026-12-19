import { CheckCircle2, TrendingUp } from 'lucide-react';

const prayers = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];

export function HeroPreview() {
  return (
    <div aria-label="Pratinjau Jurnal Harian" className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div
        aria-hidden="true"
        className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-gold/15 via-transparent to-success/10 blur-2xl"
      />
      <div className="card bg-surface/95 p-5 shadow-2xl shadow-black/40 backdrop-blur-md md:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Jurnal Hari Ini</p>
            <p className="mt-1.5 text-lg font-extrabold text-primary">Amaliyah Harian</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1.5 text-xs font-bold text-success">
            <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
            5/5 tepat
          </span>
        </div>

        <ul className="mt-5 space-y-2">
          {prayers.map((prayer) => (
            <li
              key={prayer}
              className="flex items-center justify-between rounded-xl border border-gold/15 bg-surface-dark px-4 py-2.5"
            >
              <span className="text-sm font-bold text-primary">{prayer}</span>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-success">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                Tepat
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap gap-2">
          {['Dhuha', 'Istighosah'].map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold"
            >
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="card mt-3 flex items-center gap-4 bg-surface/95 p-4 shadow-xl shadow-black/30 backdrop-blur-md md:ml-8">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
          <TrendingUp aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-bold text-primary">Kepatuhan Mingguan</p>
            <p className="text-lg font-extrabold text-gold">92%</p>
          </div>
          <div
            role="progressbar"
            aria-label="Kepatuhan mingguan"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={92}
            className="mt-2 h-2 overflow-hidden rounded-full bg-surface-dark"
          >
            <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-gold to-gold-bright" />
          </div>
          <p className="mt-1.5 text-xs text-muted">6 dari 7 hari konsisten ibadah</p>
        </div>
      </div>
    </div>
  );
}
