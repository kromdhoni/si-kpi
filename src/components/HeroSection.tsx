import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Clock3, MapPinned } from 'lucide-react';
import { TopNav } from './TopNav';
import { WordsPullUp } from './WordsPullUp';

const ease = [0.16, 1, 0.3, 1] as const;

export function HeroSection() {
  return (
    <section id="beranda" className="min-h-dvh bg-[#020806] p-4 md:p-6">
      <div className="relative min-h-[calc(100dvh-2rem)] overflow-hidden rounded-2xl border border-primary/10 bg-[#061A13] shadow-glow md:min-h-[calc(100dvh-3rem)] md:rounded-[2rem]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_18%,rgba(222,219,200,0.22),transparent_16rem),radial-gradient(circle_at_22%_78%,rgba(40,91,67,0.5),transparent_18rem),linear-gradient(135deg,#10291E_0%,#061A13_42%,#010403_100%)]" />
        <img
          src="/school-front.jpeg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-60 mix-blend-luminosity saturate-50"
          loading="eager"
        />
        <div className="pointer-events-none absolute inset-0 bg-[#061A13]/62" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_35%,rgba(222,219,200,0.12),transparent_18rem),linear-gradient(90deg,rgba(2,8,6,0.25),rgba(2,8,6,0.72))]" />
        <div className="noise-overlay pointer-events-none absolute inset-0 opacity-[0.5] mix-blend-overlay" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/70" />

        <div className="absolute right-6 top-24 hidden w-64 rounded-[2rem] border border-primary/10 bg-black/20 p-4 backdrop-blur-sm md:block lg:right-10 lg:top-28">
          <div className="mb-4 flex items-center gap-2 text-xs font-bold text-primary/80">
            <Clock3 aria-hidden="true" className="h-4 w-4" />
            Preview Utilitas
          </div>
          <div className="grid gap-2 text-xs text-gray-300">
            <div className="flex items-center justify-between rounded-2xl bg-primary/10 px-3 py-3">
              <span>Dzuhur</span>
              <span className="font-bold text-primary">11:36</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-black/25 px-3 py-3">
              <span>Al-Quran</span>
              <BookOpen aria-hidden="true" className="h-4 w-4 text-primary" />
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-black/25 px-3 py-3">
              <span>Arah Kiblat</span>
              <MapPinned aria-hidden="true" className="h-4 w-4 text-primary" />
            </div>
          </div>
        </div>

        <TopNav />

        <div className="absolute bottom-0 left-0 right-0 z-10 px-5 pb-7 sm:px-8 md:px-10 md:pb-10 lg:px-12">
          <div className="grid items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h1 className="text-[25vw] font-medium leading-[0.85] tracking-[-0.07em] text-[#E1E0CC] sm:text-[22vw] md:text-[18vw] lg:text-[16vw] xl:text-[15vw] 2xl:text-[14vw]">
                <WordsPullUp text="SI-KPI" showAsterisk />
              </h1>
              <p className="mt-3 max-w-xl text-xs font-bold uppercase tracking-[0.2em] text-primary/75 sm:text-sm">
                Mutaba&apos;ah Digital SMK YPM 14 Sumobito
              </p>
            </div>

            <div className="max-w-md lg:col-span-4 lg:justify-self-end">
              <motion.p
                className="text-sm leading-[1.25] text-primary/75 sm:text-base md:text-lg"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5, ease }}
              >
                Sistem informasi mutaba&apos;ah digital untuk memantau sholat, ngaji, dan
                verifikasi ibadah siswa SMK YPM 14 Sumobito secara real-time.
              </motion.p>

              <motion.a
                href="#fitur"
                className="group mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-bold text-black transition-[gap,background-color] hover:gap-3 hover:bg-[#ebe8d5] sm:text-base"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.7, ease }}
              >
                Mulai Pantau Ibadah
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-primary transition-transform group-hover:scale-110 sm:h-10 sm:w-10">
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </span>
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
