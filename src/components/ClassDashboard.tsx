import { useMemo } from 'react';
import { Users, TrendingUp, Award } from 'lucide-react';
import type { DemoStudent } from '../data/demo';

type ClassDashboardProps = {
  students: DemoStudent[];
};

export function ClassDashboard({ students }: ClassDashboardProps) {
  const classStats = useMemo(() => {
    const perSiswa = students.map((s) => {
      let tepat = 0;
      let total = s.jurnal.length * 5;
      for (const hari of s.jurnal) {
        for (const status of [hari.subuh, hari.dzuhur, hari.ashar, hari.maghrib, hari.isya]) {
          if (status === 'tepat') tepat++;
        }
      }
      return { name: s.name, nis: s.nis, tepat, total, pct: Math.round((tepat / total) * 100) };
    });

    const sorted = [...perSiswa].sort((a, b) => b.pct - a.pct);

    return {
      perSiswa: sorted,
      avgPct: Math.round(sorted.reduce((sum, s) => sum + s.pct, 0) / sorted.length),
      totalTepat: sorted.reduce((sum, s) => sum + s.tepat, 0),
      totalSholat: sorted.reduce((sum, s) => sum + s.total, 0),
      top5: sorted.slice(0, 5),
    };
  }, [students]);

  const barMax = classStats.perSiswa[0]?.pct || 100;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-5">
        <h2 className="text-2xl font-extrabold">Rekap Kepatuhan Kelas</h2>
        <p className="mt-1 text-sm text-primary/70">
          {students[0]?.kelas} • {students.length} siswa
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#C8A95B]/25 bg-[#003326] p-5 text-center">
          <TrendingUp aria-hidden="true" className="mx-auto h-8 w-8 text-[#C8A95B]" />
          <p className="mt-3 text-3xl font-extrabold text-primary">{classStats.avgPct}%</p>
          <p className="mt-1 text-sm text-primary/60">Rata-rata Kelas</p>
          <div className="mt-3 h-2 rounded-full bg-[#001a14]">
            <div
              className="h-2 rounded-full bg-[#78B96A] transition-all"
              style={{ width: `${classStats.avgPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-[#C8A95B]/25 bg-[#003326] p-5 text-center">
          <Users aria-hidden="true" className="mx-auto h-8 w-8 text-[#C8A95B]" />
          <p className="mt-3 text-3xl font-extrabold text-primary">{students.length}</p>
          <p className="mt-1 text-sm text-primary/60">Total Siswa</p>
        </div>

        <div className="rounded-3xl border border-[#C8A95B]/25 bg-[#003326] p-5 text-center">
          <Award aria-hidden="true" className="mx-auto h-8 w-8 text-[#C8A95B]" />
          <p className="mt-3 text-2xl font-extrabold text-[#C8A95B]">
            {classStats.top5[0]?.name.split(' ')[0]}
          </p>
          <p className="mt-1 text-sm text-primary/60">Peringkat 1 • {classStats.top5[0]?.pct}%</p>
        </div>
      </div>

      <div className="rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-5">
        <h3 className="mb-4 text-lg font-bold">Kepatuhan per Siswa</h3>
        <div className="space-y-3">
          {classStats.perSiswa.map((s, i) => (
            <div key={s.nis} className="flex items-center gap-3">
              <span className="w-6 text-right text-xs font-bold text-primary/50">{i + 1}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-primary">{s.name}</span>
                  <span className="text-xs text-primary/60">{s.pct}%</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-[#001a14]">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-[#C8A95B] to-[#78B96A] transition-all"
                    style={{ width: `${(s.pct / barMax) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-5">
        <h3 className="mb-4 text-lg font-bold">5 Besar</h3>
        <div className="space-y-3">
          {classStats.top5.map((s, i) => {
            const medals = ['🥇', '🥈', '🥉'];
            return (
              <div
                key={s.nis}
                className="flex items-center justify-between rounded-2xl border border-[#C8A95B]/20 bg-[#00281f] px-4 py-3"
              >
                <span className="flex items-center gap-3">
                  <span className="text-xl">{medals[i] || `#${i + 1}`}</span>
                  <span className="text-sm font-bold text-primary">{s.name}</span>
                </span>
                <span className="text-lg font-extrabold text-[#78B96A]">{s.pct}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
