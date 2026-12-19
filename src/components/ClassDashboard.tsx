import { useMemo } from 'react';
import { Award, BookOpen, Medal, TrendingUp, Users } from 'lucide-react';
import type { DemoStudent } from '../data/demo';
import { EmptyState } from './ui/EmptyState';

type ClassDashboardProps = {
  students: DemoStudent[];
};

export function ClassDashboard({ students }: ClassDashboardProps) {
  const classStats = useMemo(() => {
    const perSiswa = students.map((s) => {
      let tepat = 0;
      const total = s.jurnal.length * 5;
      for (const hari of s.jurnal) {
        for (const status of [hari.subuh, hari.dzuhur, hari.ashar, hari.maghrib, hari.isya]) {
          if (status === 'tepat') tepat++;
        }
      }
      return {
        name: s.name,
        nis: s.nis,
        tepat,
        total,
        hasData: total > 0,
        pct: total > 0 ? Math.round((tepat / total) * 100) : 0,
      };
    });

    const sorted = [...perSiswa].sort((a, b) => b.pct - a.pct);
    const withData = sorted.filter((s) => s.hasData);
    const totalSholat = sorted.reduce((sum, s) => sum + s.total, 0);

    return {
      perSiswa: sorted,
      hasAnyData: totalSholat > 0,
      avgPct: withData.length
        ? Math.round(withData.reduce((sum, s) => sum + s.pct, 0) / withData.length)
        : 0,
      totalTepat: sorted.reduce((sum, s) => sum + s.tepat, 0),
      totalSholat,
      top5: sorted.slice(0, 5),
    };
  }, [students]);

  if (students.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Belum ada siswa di kelas ini"
        description="Data kepatuhan kelas akan tampil setelah daftar siswa tersedia."
      />
    );
  }

  const hasData = classStats.hasAnyData;
  const barMax = Math.max(...classStats.perSiswa.map((s) => s.pct), 1);
  const topStudent = classStats.top5[0];

  return (
    <div className="space-y-5">
      <div className="card p-5">
        <h2 className="text-xl font-extrabold text-primary sm:text-2xl">Rekap Kepatuhan Kelas</h2>
        <p className="mt-1 text-sm text-muted">
          {students[0]?.kelas} • {students.length} siswa
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5 text-center">
          <TrendingUp aria-hidden="true" className="mx-auto h-7 w-7 text-gold" />
          <p className="mt-3 text-3xl font-extrabold text-primary">
            {hasData ? `${classStats.avgPct}%` : '—'}
          </p>
          <p className="mt-1 text-sm text-muted">Rata-rata Kelas</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-dark">
            <div
              className="h-2 rounded-full bg-success transition-all"
              style={{ width: `${hasData ? classStats.avgPct : 0}%` }}
            />
          </div>
        </div>

        <div className="card p-5 text-center">
          <Users aria-hidden="true" className="mx-auto h-7 w-7 text-gold" />
          <p className="mt-3 text-3xl font-extrabold text-primary">{students.length}</p>
          <p className="mt-1 text-sm text-muted">Total Siswa</p>
        </div>

        <div className="card p-5 text-center">
          <Award aria-hidden="true" className="mx-auto h-7 w-7 text-gold" />
          <p className="mt-3 truncate text-xl font-extrabold text-gold sm:text-2xl">
            {hasData && topStudent ? topStudent.name.split(' ')[0] : '—'}
          </p>
          <p className="mt-1 text-sm text-muted">
            {hasData && topStudent ? `Peringkat 1 • ${topStudent.pct}%` : 'Belum ada data'}
          </p>
        </div>
      </div>

      {!hasData ? (
        <>
          <EmptyState
            icon={BookOpen}
            title="Belum ada data jurnal kelas ini"
            description="Bar persentase kepatuhan akan muncul setelah siswa mengisi jurnal ibadah harian."
          />
          <div className="card p-5">
            <h3 className="mb-3 text-base font-bold text-primary">Daftar Siswa</h3>
            <ul className="divide-y divide-line">
              {classStats.perSiswa.map((s) => (
                <li key={s.nis} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0 truncate text-sm font-bold text-primary">{s.name}</span>
                  <span className="shrink-0 rounded-full border border-gold/20 px-2.5 py-1 text-xs text-muted">
                    Belum ada jurnal
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <>
          <div className="card p-5">
            <h3 className="mb-4 text-base font-bold text-primary">Kepatuhan per Siswa</h3>
            <div className="space-y-3">
              {classStats.perSiswa.map((s, i) => (
                <div key={s.nis} className="flex items-center gap-3">
                  <span className="w-5 text-right text-xs font-bold text-muted">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-bold text-primary">{s.name}</span>
                      <span className="shrink-0 text-xs text-muted">
                        {s.hasData ? `${s.pct}%` : '—'}
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-dark">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-gold to-success transition-all"
                        style={{ width: `${s.hasData ? (s.pct / barMax) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="mb-4 text-base font-bold text-primary">5 Besar</h3>
            <div className="space-y-3">
              {classStats.top5.map((s, i) => (
                <div
                  key={s.nis}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-gold/20 bg-surface-elevated px-4 py-3"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {i < 3 ? (
                      <Medal
                        aria-hidden="true"
                        className={`h-5 w-5 shrink-0 ${
                          i === 0 ? 'text-gold' : i === 1 ? 'text-primary/80' : 'text-gold-dark'
                        }`}
                      />
                    ) : (
                      <span className="w-5 shrink-0 text-center text-xs font-bold text-muted">
                        #{i + 1}
                      </span>
                    )}
                    <span className="truncate text-sm font-bold text-primary">
                      <span className="sr-only">Peringkat {i + 1}: </span>
                      {s.name}
                    </span>
                  </span>
                  <span className="shrink-0 text-lg font-extrabold text-success">
                    {s.hasData ? `${s.pct}%` : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
