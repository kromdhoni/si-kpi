import { useMemo, useState } from 'react';
import { ChevronDown, ClipboardCheck, Printer, X } from 'lucide-react';
import { studentsByClass, classList, type DemoStudent } from '../data/demo';
import { EmptyState } from './ui/EmptyState';
import { Modal } from './ui/Modal';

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
    total, pct: total > 0 ? Math.round((tepat / total) * 100) : 0,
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
  const sorted = useMemo(
    () =>
      (students ?? [])
        .map((s) => ({ student: s, stats: countStats(s) }))
        .sort((a, b) => b.stats.pct - a.stats.pct),
    [students],
  );

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      labelledBy="kartu-title"
      maxWidth="max-w-4xl"
      panelClassName="flex h-[92dvh] flex-col overflow-hidden sm:h-auto sm:max-h-[88dvh]"
      zIndex={140}
      hideClose
    >
      <div className="flex items-start justify-between gap-4 border-b border-line p-4 sm:p-5">
        <div className="min-w-0">
          <p className="eyebrow">SI-KPI</p>
          <h2 id="kartu-title" className="mt-1 text-xl font-extrabold text-primary sm:text-2xl">
            Rekap Kartu Kendali
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary px-4"
          >
            <Printer aria-hidden="true" className="h-4 w-4" />
            Cetak
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kartu kendali"
            className="icon-btn"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="relative border-b border-line bg-surface-dark/60 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setShowDropdown((v) => !v)}
          aria-expanded={showDropdown}
          aria-haspopup="listbox"
          className="field flex items-center justify-between gap-2 text-left font-bold"
        >
          <span>
            {kelas} — {students?.length ?? 0} siswa
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 text-muted transition ${showDropdown ? 'rotate-180' : ''}`}
          />
        </button>
        {showDropdown && (
          <div
            role="listbox"
            aria-label="Pilih kelas"
            className="absolute left-4 right-4 top-full z-20 mt-1 overflow-hidden rounded-xl border border-gold/30 bg-surface-elevated py-1 shadow-xl sm:left-5 sm:right-5"
          >
            {classList.map((k) => (
              <button
                key={k}
                type="button"
                role="option"
                aria-selected={k === kelas}
                onClick={() => { setKelas(k); setShowDropdown(false); }}
                className={`flex min-h-11 w-full items-center px-4 py-2.5 text-left text-sm font-bold transition hover:bg-gold/10 ${
                  k === kelas ? 'text-gold' : 'text-primary/80'
                }`}
              >
                {k} — {studentsByClass[k]?.length ?? 0} siswa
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

        {sorted.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="Data tidak ditemukan"
            description={`Belum ada data siswa untuk kelas ${kelas}. Pilih kelas lain dari daftar di atas.`}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sorted.map(({ student, stats: s }) => {
              const pw = countPerWaktu(student);
              return (
                <div
                  key={student.nis}
                  className="card break-inside-avoid p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-bold text-primary">{student.name}</p>
                    <span className={`shrink-0 text-xs font-bold ${s.pct >= 80 ? 'text-success' : s.pct >= 50 ? 'text-gold' : 'text-error'}`}>
                      {s.pct}%
                    </span>
                  </div>
                  <table className="w-full text-center text-[11px]">
                    <thead>
                      <tr className="text-[10px] font-bold text-muted">
                        <th className="pb-1 text-left">Waktu</th>
                        <th className="pb-1" aria-label="Tepat">✓</th>
                        <th className="pb-1" aria-label="Qadha">↻</th>
                        <th className="pb-1" aria-label="Tidak">✗</th>
                      </tr>
                    </thead>
                    <tbody className="text-primary/85">
                      {Object.entries(pw).map(([waktu, counts]) => (
                        <tr key={waktu} className="border-t border-line">
                          <td className="py-1 text-left font-bold">{waktu}</td>
                          <td className="py-1 text-success">{counts.tepat}</td>
                          <td className="py-1 text-gold">{counts.qadha}</td>
                          <td className="py-1 text-error">{counts.tidak}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-2 flex justify-between border-t border-line pt-2 text-[11px] text-muted">
                    <span>Dhuha: {s.dhuha}/{s.hari}</span>
                    <span>Istighosah: {s.istighosah}/{s.hari}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
