import { FireExtinguisher, Flame, Target, CalendarDays } from 'lucide-react';
import { useMemo } from 'react';
import type { DemoStudent } from '../data/demo';

type StudentDashboardProps = {
  student: DemoStudent;
};

type SholatStatus = 'tepat' | 'qadha' | 'tidak';
const sholatKeys: Array<keyof typeof statusColors> = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];

const statusColors: Record<string, SholatStatus> = {
  subuh: 'tepat',
  dzuhur: 'tepat',
  ashar: 'tepat',
  maghrib: 'tepat',
  isya: 'tepat',
};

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

      const allTepat = [hari.subuh, hari.dzuhur, hari.ashar, hari.maghrib, hari.isya].every(
        (s) => s === 'tepat',
      );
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
        const unique = [...new Set(statuses)];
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

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-5">
        <h2 className="text-2xl font-extrabold">Selamat datang, {student.name}</h2>
        <p className="mt-1 text-sm text-primary/70">{student.kelas} • NIS: {student.nis}</p>
        {stats.streak >= 3 && (
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#C8A95B]/15 px-4 py-1.5 text-sm font-bold text-[#C8A95B]">
            <Flame aria-hidden="true" className="h-5 w-5" />
            Streak {stats.streak} hari berturut-turut!
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#C8A95B]/25 bg-[#003326] p-5 text-center">
          <Target aria-hidden="true" className="mx-auto h-8 w-8 text-[#C8A95B]" />
          <p className="mt-3 text-3xl font-extrabold text-primary">{stats.tepatPct}%</p>
          <p className="mt-1 text-sm text-primary/60">Sholat Tepat Waktu</p>
          <div className="mt-3 h-2 rounded-full bg-[#001a14]">
            <div
              className="h-2 rounded-full bg-[#78B96A] transition-all"
              style={{ width: `${stats.tepatPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-[#C8A95B]/25 bg-[#003326] p-5 text-center">
          <CalendarDays aria-hidden="true" className="mx-auto h-8 w-8 text-[#C8A95B]" />
          <p className="mt-3 text-3xl font-extrabold text-primary">{stats.dhuhaPct}%</p>
          <p className="mt-1 text-sm text-primary/60">Dhuha</p>
          <div className="mt-3 h-2 rounded-full bg-[#001a14]">
            <div
              className="h-2 rounded-full bg-[#C8A95B] transition-all"
              style={{ width: `${stats.dhuhaPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-[#C8A95B]/25 bg-[#003326] p-5 text-center">
          <FireExtinguisher aria-hidden="true" className="mx-auto h-8 w-8 text-[#C8A95B]" />
          <p className="mt-3 text-3xl font-extrabold text-primary">{stats.istighosahPct}%</p>
          <p className="mt-1 text-sm text-primary/60">Istighosah</p>
          <div className="mt-3 h-2 rounded-full bg-[#001a14]">
            <div
              className="h-2 rounded-full bg-[#F7E7B5] transition-all"
              style={{ width: `${stats.istighosahPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-5">
        <h3 className="mb-4 text-lg font-bold">
          {now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
          {['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'].map((day) => (
            <div key={day} className="py-1 font-bold text-primary/50">{day}</div>
          ))}
          {calendarDays.map((d, i) => (
            <div
              key={i}
              className={`rounded-lg py-1.5 text-xs font-bold ${
                d.status === 'kosong'
                  ? 'text-primary/20'
                  : d.status === 'tepat'
                    ? 'bg-[#78B96A]/30 text-[#78B96A]'
                    : d.status === 'qadha'
                      ? 'bg-[#C8A95B]/30 text-[#C8A95B]'
                      : d.status === 'campur'
                        ? 'bg-[#C8A95B]/20 text-[#C8A95B]'
                        : 'bg-red-500/20 text-red-400'
              }`}
            >
              {d.date || ''}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-primary/60">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-[#78B96A]/30" /> Tepat
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-[#C8A95B]/30" /> Campur/Qadha
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-red-500/20" /> Tidak
          </span>
        </div>
      </div>

      <div className="rounded-3xl border border-[#C8A95B]/35 bg-[#003326] p-5">
        <h3 className="mb-4 text-lg font-bold">7 Hari Terakhir</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-center text-sm">
            <thead>
              <tr className="text-xs font-bold text-primary/60">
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
              {weekData.map((hari) => {
                const statusBadge = (s: string) => {
                  if (s === 'tepat') return <span className="text-[#78B96A]">✓</span>;
                  if (s === 'qadha') return <span className="text-[#C8A95B]">↻</span>;
                  return <span className="text-red-400">✗</span>;
                };
                return (
                  <tr key={hari.tanggal} className="border-t border-[#C8A95B]/10">
                    <td className="p-2 text-left text-xs text-primary/60">
                      {new Date(hari.tanggal).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' })}
                    </td>
                    <td className="p-2">{statusBadge(hari.subuh)}</td>
                    <td className="p-2">{statusBadge(hari.dzuhur)}</td>
                    <td className="p-2">{statusBadge(hari.ashar)}</td>
                    <td className="p-2">{statusBadge(hari.maghrib)}</td>
                    <td className="p-2">{statusBadge(hari.isya)}</td>
                    <td className="p-2">{hari.dhuha ? <span className="text-[#78B96A]">✓</span> : <span className="text-red-400">✗</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
