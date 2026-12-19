import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { useMemo } from 'react';
import type { DemoStudent } from '../data/demo';
import { EmptyState } from './ui/EmptyState';

type StudentDashboardProps = {
  student: DemoStudent;
};

function StatusIcon({ status }: { status: string }) {
  if (status === 'tepat') {
    return (
      <span className="inline-flex items-center justify-center text-success">
        <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
        <span className="sr-only">Tepat</span>
      </span>
    );
  }
  if (status === 'qadha') {
    return (
      <span className="inline-flex items-center justify-center text-gold">
        <RotateCcw aria-hidden="true" className="h-4 w-4" />
        <span className="sr-only">Qadha</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center text-error">
      <XCircle aria-hidden="true" className="h-4 w-4" />
      <span className="sr-only">Tidak</span>
    </span>
  );
}

export function StudentDashboard({ student }: StudentDashboardProps) {
  const stats = useMemo(() => {
    const total = student.jurnal.length;
    let tepat = 0;
    let qadha = 0;
    let tidak = 0;
    let dhuhaCount = 0;
    let istighosahCount = 0;
    let streak = 0;
    let maxStreak = 0;

    for (const hari of student.jurnal) {
      if (hari.dhuha) dhuhaCount++;
      if (hari.istighosah) istighosahCount++;

      const allDone = [hari.subuh, hari.dzuhur, hari.ashar, hari.maghrib, hari.isya].every(
        (s) => s !== 'tidak',
      );

      if (allDone) {
        streak++;
        if (streak > maxStreak) maxStreak = streak;
      } else {
        streak = 0;
      }

      for (const s of [hari.subuh, hari.dzuhur, hari.ashar, hari.maghrib, hari.isya]) {
        if (s === 'tepat') tepat++;
        else if (s === 'qadha') qadha++;
        else tidak++;
      }
    }

    const totalSholat = total * 5;
    if (total === 0) {
      return {
        tepatPct: null as number | null,
        qadhaPct: null as number | null,
        tidakPct: null as number | null,
        dhuhaPct: null as number | null,
        istighosahPct: null as number | null,
        streak: 0,
        total: 0,
      };
    }

    return {
      tepatPct: Math.round((tepat / totalSholat) * 100),
      qadhaPct: Math.round((qadha / totalSholat) * 100),
      tidakPct: Math.round((tidak / totalSholat) * 100),
      dhuhaPct: Math.round((dhuhaCount / total) * 100),
      istighosahPct: Math.round((istighosahCount / total) * 100),
      streak: maxStreak,
      total,
    };
  }, [student]);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const calendarDays = useMemo(() => {
    const days: Array<{ date: number; status: 'tepat' | 'qadha' | 'tidak' | 'kosong' | 'campur' }> = [];
    for (let i = 0; i < firstDay; i++) {
      days.push({ date: 0, status: 'kosong' });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const jurnal = student.jurnal.find((j) => j.tanggal === dateStr);
      if (!jurnal) {
        days.push({ date: d, status: 'kosong' });
      } else {
        const statuses = [jurnal.subuh, jurnal.dzuhur, jurnal.ashar, jurnal.maghrib, jurnal.isya];
        const allTepat = statuses.every((s) => s === 'tepat');
        const allTidak = statuses.every((s) => s === 'tidak');
        days.push({
          date: d,
          status: allTepat ? 'tepat' : allTidak ? 'tidak' : 'campur',
        });
      }
    }
    return days;
  }, [student, year, month, daysInMonth, firstDay]);

  const weekData = student.jurnal.slice(-7);
  const hasData = stats.total > 0;
  const showPct = (value: number | null) => (value === null ? '—' : `${value}%`);

  const statCards = [
    {
      label: 'Sholat Tepat Waktu',
      value: stats.tepatPct,
      icon: Target,
      barClass: 'bg-success',
    },
    {
      label: 'Dhuha',
      value: stats.dhuhaPct,
      icon: CalendarDays,
      barClass: 'bg-gold',
    },
    {
      label: 'Istighosah',
      value: stats.istighosahPct,
      icon: Sparkles,
      barClass: 'bg-gold-bright',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="card p-5">
        <h2 className="text-xl font-extrabold text-primary sm:text-2xl">
          Selamat datang, {student.name}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {student.kelas} • NIS: {student.nis}
        </p>
        {stats.streak >= 3 && (
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-gold/15 px-4 py-1.5 text-sm font-bold text-gold">
            <Flame aria-hidden="true" className="h-5 w-5" />
            Streak {stats.streak} hari berturut-turut!
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon, barClass }) => (
          <div key={label} className="card p-5 text-center">
            <Icon aria-hidden="true" className="mx-auto h-7 w-7 text-gold" />
            <p className="mt-3 text-3xl font-extrabold text-primary">{showPct(value)}</p>
            <p className="mt-1 text-sm text-muted">{label}</p>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-surface-dark"
              role="progressbar"
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={value ?? 0}
            >
              <div
                className={`h-2 rounded-full transition-all ${barClass}`}
                style={{ width: `${value ?? 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {!hasData ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada jurnal"
          description="Jurnal ibadah harian belum tercatat. Ringkasan kalender dan tabel akan tampil setelah siswa mengisi jurnal."
        />
      ) : (
        <>
          <div className="card p-5">
            <h3 className="mb-4 text-base font-bold text-primary">
              {now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
              {['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'].map((day) => (
                <div key={day} className="py-1 font-bold text-muted">
                  {day}
                </div>
              ))}
              {calendarDays.map((d, i) => (
                <div
                  key={i}
                  className={`rounded-lg py-1.5 text-xs font-bold ${
                    d.status === 'kosong'
                      ? 'text-muted/40'
                      : d.status === 'tepat'
                        ? 'bg-success/25 text-success'
                        : d.status === 'campur'
                          ? 'bg-gold/20 text-gold'
                          : 'bg-error/20 text-error'
                  }`}
                >
                  {d.date || ''}
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-success/30" /> Tepat
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-gold/30" /> Campur/Qadha
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-error/20" /> Tidak
              </span>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="mb-4 text-base font-bold text-primary">7 Hari Terakhir</h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[30rem] text-center text-sm">
                <thead>
                  <tr className="text-xs font-bold text-muted">
                    <th className="p-2 text-left">Tanggal</th>
                    <th className="p-2">Subuh</th>
                    <th className="p-2">Dzuhur</th>
                    <th className="p-2">Ashar</th>
                    <th className="p-2">Maghrib</th>
                    <th className="p-2">Isya</th>
                    <th className="p-2">Dhuha</th>
                  </tr>
                </thead>
                <tbody>
                  {weekData.map((hari) => (
                    <tr key={hari.tanggal} className="border-t border-line">
                      <td className="p-2 text-left text-xs text-muted">
                        {new Date(hari.tanggal).toLocaleDateString('id-ID', {
                          weekday: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="p-2"><StatusIcon status={hari.subuh} /></td>
                      <td className="p-2"><StatusIcon status={hari.dzuhur} /></td>
                      <td className="p-2"><StatusIcon status={hari.ashar} /></td>
                      <td className="p-2"><StatusIcon status={hari.maghrib} /></td>
                      <td className="p-2"><StatusIcon status={hari.isya} /></td>
                      <td className="p-2">
                        {hari.dhuha ? (
                          <span className="inline-flex items-center justify-center text-success">
                            <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                            <span className="sr-only">Ya</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center text-error">
                            <XCircle aria-hidden="true" className="h-4 w-4" />
                            <span className="sr-only">Tidak</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
