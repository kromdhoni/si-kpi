import { useScroll } from 'framer-motion';
import { useRef } from 'react';
import { AnimatedLetter } from './AnimatedLetter';

const paragraph =
  'SI-KPI membantu SMK YPM 14 Sumobito memantau sholat, ngaji, dan verifikasi orang tua dalam satu sistem digital yang real-time, transparan, dan mudah digunakan.';

export function AboutSection() {
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: paragraphRef,
    offset: ['start 0.8', 'end 0.2'],
  });
  const characters = Array.from(paragraph);

  return (
    <section id="tentang" className="bg-[#020806] px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto max-w-6xl rounded-[2rem] border border-primary/10 bg-[#0B1712] px-5 py-14 text-center shadow-glow sm:px-8 md:px-12 md:py-20">
        <p className="mb-6 text-[10px] font-bold uppercase tracking-[0.24em] text-primary sm:text-xs">
          Tentang SI-KPI
        </p>

        <h2 className="mx-auto max-w-4xl text-balance text-3xl font-normal leading-[1.08] text-[#E1E0CC] sm:text-4xl md:text-5xl lg:text-6xl">
          <span className="block">Kartu kendali ibadah,</span>
          <span className="block font-serif italic">dihadirkan ulang secara digital.</span>
          <span className="block">Real-time untuk sekolah, siswa, dan orang tua.</span>
        </h2>

        <p
          ref={paragraphRef}
          className="mx-auto mt-9 max-w-3xl text-sm leading-relaxed text-[#DEDBC8] sm:text-base md:text-lg"
        >
          <span className="sr-only">{paragraph}</span>
          {characters.map((character, index) => (
            <AnimatedLetter
              key={`${character}-${index}`}
              character={character}
              index={index}
              total={characters.length}
              progress={scrollYProgress}
            />
          ))}
        </p>

        <div className="mt-10 overflow-hidden rounded-[1.75rem] border border-primary/10 bg-black/20 text-left">
          <div className="relative aspect-[16/9] min-h-64">
            <img
              src="/dhuha-activity.jpeg"
              alt="Kegiatan ibadah berjamaah siswa SMK YPM 14 Sumobito di halaman sekolah"
              className="h-full w-full object-cover opacity-70 mix-blend-luminosity saturate-75"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#020806] via-[#061A13]/35 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
              <p className="max-w-2xl text-sm font-bold leading-tight text-[#E1E0CC] sm:text-base md:text-lg">
                Dokumentasi pembiasaan ibadah siswa menjadi konteks utama desain SI-KPI:
                sederhana diisi, mudah diverifikasi, dan transparan untuk sekolah.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
