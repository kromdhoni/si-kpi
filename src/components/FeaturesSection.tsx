import { Mail, MapPin } from 'lucide-react';
import { features, utilitySources } from '../data/features';
import { FeatureCard } from './FeatureCard';

export function FeaturesSection() {
  return (
    <section id="fitur" className="relative min-h-screen bg-[#020806] px-4 py-16 sm:px-6 md:py-24">
      <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.15]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-balance text-xl font-normal leading-tight text-[#E1E0CC] sm:text-2xl md:text-3xl lg:text-4xl">
            <span className="block">Satu sistem untuk pembiasaan ibadah siswa.</span>
            <span className="block text-gray-500">
              Terhubung dari rumah, sekolah, dan guru pembimbing.
            </span>
          </h2>
        </div>

        <div className="mt-12 grid gap-3 sm:gap-4 md:grid-cols-2 lg:min-h-[480px] lg:grid-cols-4 lg:gap-3">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} index={index} {...feature} />
          ))}
        </div>

        <div
          id="kontak"
          className="mt-12 grid gap-4 rounded-[2rem] border border-primary/10 bg-[#0B1712] p-5 sm:p-6 lg:grid-cols-[1.2fr_0.8fr] lg:p-8"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary/70">
              Roadmap Integrasi
            </p>
            <h3 className="mt-4 max-w-2xl text-2xl font-bold leading-tight text-[#E1E0CC] sm:text-3xl">
              Al-Quran, jadwal sholat, dan arah kiblat disiapkan sebagai modul harian siswa.
            </h3>
          </div>

          <div className="grid gap-3">
            {utilitySources.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="flex min-h-12 items-center gap-3 rounded-2xl border border-primary/10 bg-black/20 px-4 text-sm text-gray-300"
              >
                <Icon aria-hidden="true" className="h-4 w-4 text-primary" />
                <span>{label}</span>
              </div>
            ))}
            <div className="mt-1 flex flex-wrap gap-3 text-sm text-gray-400">
              <span className="inline-flex items-center gap-2">
                <MapPin aria-hidden="true" className="h-4 w-4 text-primary" />
                Sumobito, Jombang
              </span>
              <span className="inline-flex items-center gap-2">
                <Mail aria-hidden="true" className="h-4 w-4 text-primary" />
                kpi.smkypm14sumobito.sch.id
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
