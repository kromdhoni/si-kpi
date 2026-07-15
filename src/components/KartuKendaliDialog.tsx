import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Printer } from 'lucide-react';
import { studentsByClass, classList, type DemoStudent } from '../data/demo';

type KartuKendaliProps = {
  isOpen: boolean;
  selectedClass: string;
  onClose: () => void;
};

function countStats(student: DemoStudent) {
  let tepat = 0, qadha = 0, tidak = 0;
  let dhuha = 0, istighosah = 0;
  for (const h of student.jurnal) {
    for (const s of [h.subuh, h.dzuhur, h.ashar, h.maghrib, h.isya]) {
      if (s === 'tepat') tepat++;
      else if (s === 'qadha') qadha++;
      else tidak++;
    }
    if (h.dhuha) dhuha++;
    if (h.istighosah) istighosah++;
  }
  const total = student.jurnal.length * 5;
  return {
    tepat, qadha, tidak, dhuha, istighosah,
    total, pct: Math.round((tepat / total) * 100),
    hari: student.jurnal.length,
  };
}

function countPerWaktu(student: DemoStudent) {
  const w: Record<string, { tepat: number; qadha: number; tidak: number }> = {
    Subuh: { tepat: 0, qadha: 0, tidak: 0 },
    Dzuhur: { tepat: 0, qadha: 0, tidak: 0 },
    Ashar: { tepat: 0, qadha: 0, tidak: 0 },
    Maghrib: { tepat: 0, qadha: 0, tidak: 0 },
    Isya: { tepat: 0, qadha: 0, tidak: 0 },
  };
  for (const h of student.jurnal) {
    w.Subuh[h.subuh]++;
    w.Dzuhur[h.dzuhur]++;
    w.Ashar[h.ashar]++;
    w.Maghrib[h.maghrib]++;
    w.Isya[h.isya]++;
  }
  return w;
}

export function KartuKendaliDialog({ isOpen, selectedClass, onClose }: KartuKendaliProps) {
  const [kelas, setKelas] = useState(selectedClass);
  const [showDropdown, setShowDropdown] = useState(false);

  const students = studentsByClass[kelas];
  if (!students || students.length === 0) {
    return (
      <div
        className="fixed inset-0 z-[140] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <div
          className="rounded-2xl border border-gold/55 bg-surface-elevated p-6 text-center text-primary"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-lg font-bold">Data tidak ditemukan untuk kelas {kelas}</p>
          <button
            type="button"
            onClick={onClose}
            className="mt-4 min-h-11 rounded-xl bg-gold px-5 py-2 font-bold text-on-gold"
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }

  const sorted = [...students]
    .map((s) => ({ student: s, stats: countStats(s) }))
    .sort((a, b) => b.stats.pct - a.stats.pct);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[140] flex items-end bg-black/75 p-2 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            key="kartu-content"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mx-auto flex h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-gold/55 bg-surface-elevated text-primary shadow-[0_30px_120px_rgba(0,0,0,0.7)] sm:h-auto sm:max-h-[88vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-gold/25 p-4 sm:p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">
                  SI-KPI
                </p>
                <h2 id="kartu-title" className="mt-1 text-xl font-extrabold">
                  Rekap Kartu Kendali
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex min-h-11 items-center gap-1.5 rounded-full border border-gold/40 bg-black/20 px-3 py-1.5 text-[11px] font-bold text-primary/80 transition hover:bg-gold/10 sm:gap-2 sm:px-4 sm:py-2 sm:text-xs"
                >
                  <Printer aria-hidden="true" className="h-4 w-4" />
                  Cetak
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-primary transition hover:bg-gold/10"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="relative border-b border-gold/10 bg-surface-dark px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => setShowDropdown((v) => !v)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-gold/30 bg-surface px-4 py-2.5 text-sm font-bold min-h-11 text-primary"
              >
                {kelas} — {students.length} siswa
              </button>
              {showDropdown && (
                <div className="absolute left-4 right-4 top-full z-20 mt-1 rounded-xl border border-gold/30 bg-surface-elevated py-1 shadow-xl sm:left-5 sm:right-5">
                  {classList.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => { setKelas(k); setShowDropdown(false); }}
                      className={`flex w-full items-center px-4 py-2.5 text-left text-sm font-bold min-h-11 transition hover:bg-gold/10 ${
                        k === kelas ? 'text-gold' : 'text-primary/70'
                      }`}
                    >
                      {k} — {studentsByClass[k]?.length || 0} siswa
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:p-5">
              <div className="hidden print:mb-4 print:block print:text-center">
                <h2 className="text-lg font-bold">KARTU KENDALI MUTABA&apos;AH</h2>
                <p className="text-sm">SMK YPM 14 Sumobito — Kelas {kelas}</p>
                <p className="text-xs text-gray-500">Periode: 30 hari terakhir</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sorted.map(({ student, stats: s }) => {
                  const pw = countPerWaktu(student);
                  return (
                    <div
                      key={student.nis}
                      className="break-inside-avoid rounded-2xl border border-gold/25 bg-surface p-4"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <p className="text-sm font-bold text-primary">{student.name}</p>
                        <span className={`text-xs font-bold ${s.pct >= 80 ? 'text-success' : s.pct >= 50 ? 'text-gold' : 'text-red-400'}`}>
                          {s.pct}%
                        </span>
                      </div>
                      <table className="w-full text-center text-[11px]">
                        <thead>
                          <tr className="text-[10px] font-bold text-primary/50">
                            <th className="pb-1 text-left">Waktu</th>
                            <th className="pb-1">✓</th>
                            <th className="pb-1">↻</th>
                            <th className="pb-1">✗</th>
                          </tr>
                        </thead>
                        <tbody className="text-primary/85">
                          {Object.entries(pw).map(([waktu, counts]) => (
                            <tr key={waktu} className="border-t border-gold/10">
                              <td className="py-1 text-left font-bold">{waktu}</td>
                              <td className="py-1 text-success">{counts.tepat}</td>
                              <td className="py-1 text-gold">{counts.qadha}</td>
                              <td className="py-1 text-red-400">{counts.tidak}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="mt-2 flex justify-between border-t border-gold/10 pt-2 text-[11px] text-primary/60">
                        <span>Dhuha: {s.dhuha}/{s.hari}</span>
                        <span>Istighosah: {s.istighosah}/{s.hari}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
