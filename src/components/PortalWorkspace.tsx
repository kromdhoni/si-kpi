import {
  BookOpen,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  FireExtinguisher,
  Flame,
  Lock,
  LogOut,
  Save,
  Target,
  Unlock,
  UserCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { classRosters, totalStudents } from '../data/students';
import type { PortalKey } from './LoginPortalButton';
import { useAuth } from '../context/AuthContext';
import type { UserProfile } from '../context/AuthContext';
import type { Material } from '../utils/firestore';
import { MuslimUtilitiesDialog } from './MuslimUtilitiesDialog';
import { studentsByClass } from '../data/demo';
import { exportCsv } from '../utils/export';
import { KartuKendaliDialog } from './KartuKendaliDialog';

type PortalWorkspaceProps = {
  activePortal: PortalKey | null;
  profile: UserProfile | null;
  onClose: () => void;
};

const portalTitles: Record<PortalKey, string> = {
  siswa: 'Portal Siswa',
  'orang-tua': 'Portal Orang Tua',
  'guru-admin': 'Portal Guru/Admin',
};

export function PortalWorkspace({ activePortal, profile, onClose }: PortalWorkspaceProps) {
  return (
    <AnimatePresence>
      {activePortal && (
        <motion.div
          key="portal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-title"
          className="fixed inset-0 z-[100] flex items-end bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-6"
        >
          <motion.div
            key="portal-content"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mx-auto max-h-[92dvh] w-full max-w-6xl overflow-y-auto rounded-[2rem] border border-gold/55 bg-surface-elevated p-4 text-primary shadow-[0_30px_120px_rgba(0,0,0,0.65)] sm:p-6"
          >
            <header className="flex items-start justify-between gap-4 border-b border-gold/25 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">
              SI-KPI
            </p>
            <h2 id="portal-title" className="mt-2 text-2xl font-extrabold sm:text-3xl">
              {portalTitles[activePortal]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup portal"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-primary transition hover:bg-gold/10"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </header>

        <div className="pt-5">
          {activePortal === 'siswa' ? <StudentPortal profile={profile} onClose={onClose} /> : null}
          {activePortal === 'orang-tua' ? <ParentPortal profile={profile} /> : null}
          {activePortal === 'guru-admin' ? <TeacherPortal profile={profile} onClose={onClose} /> : null}
        </div>
        </motion.div>
        </motion.div>
        )}
        </AnimatePresence>
        );
        }

function StudentPortal({ profile, onClose }: { profile: UserProfile | null; onClose: () => void }) {
  const { logout } = useAuth();
  const studentName = profile?.nama ?? 'Siswa';
  const studentClass = profile?.kelas ?? 'XI TJKT';
  const studentNis = profile?.nis ?? '';
  const [jurnal, setJurnal] = useState<Array<{
    tanggal: string; subuh: string; dzuhur: string; ashar: string; maghrib: string; isya: string; dhuha: boolean; istighosah: boolean;
    dzuhur_guru?: string; ashar_guru?: string; dzuhur_locked?: boolean; ashar_locked?: boolean;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [isUtilitiesOpen, setIsUtilitiesOpen] = useState(false);
  const [todayForm, setTodayForm] = useState({
    subuh: 'tidak', dzuhur: 'tidak', ashar: 'tidak', maghrib: 'tidak', isya: 'tidak', dhuha: false, istighosah: false,
  });

  const todayStr = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    if (!studentNis) return;
    import('../utils/firestore').then(({ getJournalsByNis }) => {
      getJournalsByNis(studentNis).then((data) => {
        setJurnal(data);
        const todayEntry = data.find((j) => j.tanggal === todayStr);
        if (todayEntry) {
          setTodayForm({
            subuh: todayEntry.subuh,
            dzuhur: todayEntry.dzuhur_locked ? todayEntry.dzuhur_guru || todayEntry.dzuhur : todayEntry.dzuhur,
            ashar: todayEntry.ashar_locked ? todayEntry.ashar_guru || todayEntry.ashar : todayEntry.ashar,
            maghrib: todayEntry.maghrib,
            isya: todayEntry.isya,
            dhuha: todayEntry.dhuha,
            istighosah: todayEntry.istighosah,
          });
        }
        setLoading(false);
      }).catch((err) => {
        console.error('Gagal memuat jurnal:', err);
        setFetchError('Gagal memuat data jurnal. Periksa koneksi atau hubungi admin.');
        setLoading(false);
      });
    }).catch((err) => {
      console.error('Gagal import firestore:', err);
      setFetchError('Gagal memuat modul database.');
      setLoading(false);
    });
  }, [studentNis, todayStr]);

  // Determine which fields are locked by teacher
  const todayEntry = jurnal.find((j) => j.tanggal === todayStr);
  const dzuhurLocked = todayEntry?.dzuhur_locked ?? false;
  const asharLocked = todayEntry?.ashar_locked ?? false;

  const handleSave = useCallback(async () => {
    if (!studentNis || !profile?.uid) return;
    setSaving(true);
    try {
      const { saveJournal } = await import('../utils/firestore');
      const payload = { tanggal: todayStr, ...todayForm } as any;
      // Don't overwrite teacher-locked fields
      if (dzuhurLocked) { delete payload.dzuhur; }
      if (asharLocked) { delete payload.ashar; }
      await saveJournal(studentNis, profile.uid, payload);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      const data = await import('../utils/firestore').then((m) => m.getJournalsByNis(studentNis));
      setJurnal(data);
    } catch {
      // silent
    }
    setSaving(false);
  }, [studentNis, profile?.uid, todayStr, todayForm, dzuhurLocked, asharLocked]);

  const prayerStatuses = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const;

  const stats = useMemo(() => {
    const total = jurnal.length;
    if (!total) return { tepatPct: 0, qadhaPct: 0, tidakPct: 0, dhuhaPct: 0, istighosahPct: 0, streak: 0 };
    let tepat = 0, qadha = 0, tidak = 0, dhuhaCount = 0, istighosahCount = 0;
    let streak = 0, maxStreak = 0;
    for (const hari of jurnal) {
      if (hari.dhuha) dhuhaCount++;
      if (hari.istighosah) istighosahCount++;
      const allDone = [hari.subuh, hari.dzuhur, hari.ashar, hari.maghrib, hari.isya].every((s) => s !== 'tidak');
      if (allDone) { streak++; if (streak > maxStreak) maxStreak = streak; }
      else streak = 0;
      for (const s of [hari.subuh, hari.dzuhur, hari.ashar, hari.maghrib, hari.isya]) {
        if (s === 'tepat') tepat++; else if (s === 'qadha') qadha++; else tidak++;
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
    };
  }, [jurnal]);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const calendarDays = useMemo(() => {
    const days: Array<{ date: number; status: string }> = [];
    for (let i = 0; i < firstDay; i++) days.push({ date: 0, status: 'kosong' });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const entry = jurnal.find((j) => j.tanggal === dateStr);
      if (!entry) { days.push({ date: d, status: 'kosong' }); continue; }
      const vals = [entry.subuh, entry.dzuhur, entry.ashar, entry.maghrib, entry.isya];
      const allTepat = vals.every((s) => s === 'tepat');
      const allTidak = vals.every((s) => s === 'tidak');
      days.push({ date: d, status: allTepat ? 'tepat' : allTidak ? 'tidak' : 'campur' });
    }
    return days;
  }, [jurnal, year, month, daysInMonth, firstDay]);

  const weekData = jurnal.slice(-7);

  if (loading) {
    return (
      <div className="animate-pulse space-y-5" aria-label="Memuat data portal siswa">
        {/* Greeting card skeleton */}
        <div className="rounded-3xl border border-gold/35 bg-surface/50 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="h-7 w-64 rounded bg-surface-dark" />
              <div className="h-4 w-48 rounded bg-surface-dark" />
            </div>
            <div className="h-10 w-24 rounded-xl bg-surface-dark" />
          </div>
        </div>
        {/* Journal form skeleton */}
        <div className="rounded-3xl border border-gold/35 bg-surface/50 p-5">
          <div className="mb-4 h-5 w-40 rounded bg-surface-dark" />
          <div className="grid gap-3 sm:grid-cols-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="rounded-2xl border border-primary/10 bg-black/15 p-3">
                <div className="mb-2 h-4 w-16 rounded bg-surface-dark" />
                <div className="h-11 w-full rounded-xl bg-surface-dark" />
              </div>
            ))}
            <div className="rounded-2xl border border-primary/10 bg-black/15 p-3">
              <div className="h-5 w-16 rounded bg-surface-dark" />
            </div>
            <div className="rounded-2xl border border-primary/10 bg-black/15 p-3">
              <div className="h-5 w-24 rounded bg-surface-dark" />
            </div>
          </div>
          <div className="mt-5 h-12 w-44 rounded-xl bg-surface-dark" />
        </div>
        {/* Stat cards skeleton */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-3xl border border-gold/25 bg-surface/50 p-5 text-center">
              <div className="mx-auto h-8 w-8 rounded-full bg-surface-dark" />
              <div className="mt-3 mx-auto h-8 w-20 rounded bg-surface-dark" />
              <div className="mt-2 mx-auto h-4 w-28 rounded bg-surface-dark" />
              <div className="mt-3 h-2 w-full rounded-full bg-surface-dark" />
            </div>
          ))}
        </div>
      </div>
    );
  }
  
  if (fetchError) {
    return (
      <div className="rounded-3xl border border-red-500/40 bg-red-500/10 p-5 text-center">
        <p className="font-bold text-red-400">{fetchError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-500/20 px-4 text-sm font-bold text-red-400 hover:bg-red-500/30"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-gold/35 bg-surface p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold">Selamat datang, {studentName}</h2>
            <p className="mt-1 text-sm text-primary/70">{studentClass} • NIS: {studentNis}</p>
            {stats.streak >= 3 ? (
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-gold/15 px-4 py-1.5 text-sm font-bold text-gold">
                <Flame aria-hidden="true" className="h-5 w-5" />
                Streak {stats.streak} hari berturut-turut!
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={async () => { await logout(); onClose(); }}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-bold text-red-400 transition hover:bg-red-500/20"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-gold/35 bg-surface p-5">
        <h3 className="mb-4 text-lg font-bold">Jurnal Hari Ini</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {prayerStatuses.map((key) => {
            const locked = key === 'dzuhur' ? dzuhurLocked : key === 'ashar' ? asharLocked : false;
            const guruValue = key === 'dzuhur' ? todayEntry?.dzuhur_guru : key === 'ashar' ? todayEntry?.ashar_guru : null;
            return (
              <label key={key} className={`rounded-2xl border ${locked ? 'border-gold/50 bg-gold/10' : 'border-primary/10 bg-black/15'} p-3 text-sm`}>
                <span className="mb-2 flex items-center gap-1.5 font-bold capitalize">
                  {key}
                  {locked ? <Lock aria-hidden="true" className="h-3 w-3 text-gold" /> : null}
                </span>
                {locked ? (
                  <div className="flex min-h-11 items-center rounded-xl border border-gold/25 bg-surface-dark px-3 text-sm font-bold text-gold">
                    {guruValue === 'tepat' ? 'Tepat waktu (dari guru)' : guruValue === 'qadha' ? 'Qadha (dari guru)' : guruValue === 'tidak' ? 'Tidak sholat (dari guru)' : '-'}
                  </div>
                ) : (
                  <select
                    value={todayForm[key]}
                    onChange={(e) => setTodayForm((f) => ({ ...f, [key]: e.target.value }))}
                    className="min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary"
                  >
                    <option value="tepat">Tepat waktu</option>
                    <option value="qadha">Qadha</option>
                    <option value="tidak">Tidak sholat</option>
                  </select>
                )}
              </label>
            );
          })}
          <label className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-black/15 p-3 text-sm">
            <input
              type="checkbox"
              checked={todayForm.dhuha}
              onChange={(e) => setTodayForm((f) => ({ ...f, dhuha: e.target.checked }))}
              className="h-5 w-5 accent-gold"
            />
            <span className="font-bold">Dhuha</span>
          </label>
          <label className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-black/15 p-3 text-sm">
            <input
              type="checkbox"
              checked={todayForm.istighosah}
              onChange={(e) => setTodayForm((f) => ({ ...f, istighosah: e.target.checked }))}
              className="h-5 w-5 accent-gold"
            />
            <span className="font-bold">Istighosah</span>
          </label>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-gold px-5 font-extrabold text-on-gold transition hover:bg-gold-light disabled:opacity-50"
        >
          {saving ? 'Menyimpan...' : saved ? 'Tersimpan ✓' : <><CheckCircle2 aria-hidden="true" className="h-5 w-5" /> Simpan Jurnal</>}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Target} value={`${stats.tepatPct}%`} label="Sholat Tepat Waktu" barColor="bg-success" barWidth={stats.tepatPct} />
        <StatCard icon={CalendarDays} value={`${stats.dhuhaPct}%`} label="Dhuha" barColor="bg-gold" barWidth={stats.dhuhaPct} />
        <StatCard icon={FireExtinguisher} value={`${stats.istighosahPct}%`} label="Istighosah" barColor="bg-gold-bright" barWidth={stats.istighosahPct} />
      </div>

      <div className="rounded-3xl border border-gold/35 bg-surface p-5">
        <h3 className="mb-4 text-lg font-bold">
          {now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
          {['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'].map((day) => (
            <div key={day} className="py-1 font-bold text-primary/50">{day}</div>
          ))}
          {calendarDays.map((d, i) => (
            <div key={i} className={`rounded-lg py-1.5 text-xs font-bold ${
              d.status === 'kosong' ? 'text-primary/20' : d.status === 'tepat' ? 'bg-success/30 text-success' : d.status === 'qadha' ? 'bg-gold/30 text-gold' : d.status === 'campur' ? 'bg-gold/20 text-gold' : 'bg-red-500/20 text-red-400'
            }`}>{d.date || ''}</div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-primary/60">
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-success/30" /> Tepat</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-gold/30" /> Campur/Qadha</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-500/20" /> Tidak</span>
        </div>
      </div>

      <div className="rounded-3xl border border-gold/35 bg-surface p-5">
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
              {weekData.map((hari) => (
                <tr key={hari.tanggal} className="border-t border-gold/10">
                  <td className="p-2 text-left text-xs text-primary/60">
                    {new Date(hari.tanggal).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' })}
                  </td>
                  <td className="p-2">{badgeSholat(hari.subuh)}</td>
                  <td className="p-2">{badgeSholat(hari.dzuhur_locked ? (hari.dzuhur_guru || hari.dzuhur) : hari.dzuhur)}</td>
                  <td className="p-2">{badgeSholat(hari.ashar_locked ? (hari.ashar_guru || hari.ashar) : hari.ashar)}</td>
                  <td className="p-2">{badgeSholat(hari.maghrib)}</td>
                  <td className="p-2">{badgeSholat(hari.isya)}</td>
                  <td className="p-2">{hari.dhuha ? <span className="text-success">✓</span> : <span className="text-red-400">✗</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function badgeSholat(s: string) {
  if (s === 'tepat') return <span className="text-success">✓</span>;
  if (s === 'qadha') return <span className="text-gold">↻</span>;
  return <span className="text-red-400">✗</span>;
}

function StatCard({ icon: Icon, value, label, barColor, barWidth }: { icon: typeof Flame; value: string; label: string; barColor: string; barWidth: number }) {
  return (
    <div className="rounded-3xl border border-gold/25 bg-surface p-5 text-center">
      <Icon aria-hidden="true" className="mx-auto h-8 w-8 text-gold" />
      <p className="mt-3 text-3xl font-extrabold text-primary">{value}</p>
      <p className="mt-1 text-sm text-primary/60">{label}</p>
      <div className="mt-3 h-2 rounded-full bg-surface-dark">
        <div className={`h-2 rounded-full ${barColor} transition-all`} style={{ width: `${barWidth}%` }} />
      </div>
    </div>
  );
}

function ParentPortal({ profile }: { profile: UserProfile | null }) {
  const studentName = profile?.nama ?? 'Ananda';
  const studentClass = profile?.kelas ?? '';
  const studentNis = profile?.nis ?? '';
  const [jurnal, setJurnal] = useState<Array<{tanggal:string; subuh:string; dzuhur:string; ashar:string; maghrib:string; isya:string; dhuha:boolean}>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!studentNis) return;
    import('../utils/firestore').then(({ getJournalsByNis }) => {
      getJournalsByNis(studentNis).then((data) => {
        setJurnal(data);
        setLoading(false);
      });
    });
  }, [studentNis]);

  const totalDone = jurnal.filter((j) => [j.subuh, j.dzuhur, j.ashar, j.maghrib, j.isya].every((s) => s !== 'tidak')).length;
  const compliance = jurnal.length ? Math.round((totalDone / jurnal.length) * 100) : 0;
  const today = jurnal.find((j) => j.tanggal === new Date().toISOString().slice(0, 10)) ?? jurnal[jurnal.length - 1];

  const prayerRowsLocal = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya', 'Dhuha'];

  if (loading) {
    return (
      <div className="animate-pulse" aria-label="Memuat data portal orang tua">
        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-gold/35 bg-surface/50 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="h-6 w-6 rounded-full bg-surface-dark" />
              <div className="h-6 w-48 rounded bg-surface-dark" />
            </div>
            <div className="grid gap-3 text-sm">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="rounded-2xl border border-primary/10 bg-black/15 p-4">
                  <div className="h-3 w-20 rounded bg-surface-dark" />
                  <div className="mt-1 h-5 w-32 rounded bg-surface-dark" />
                </div>
              ))}
            </div>
            <div className="mt-5 h-12 w-full rounded-xl bg-surface-dark" />
          </div>
          <div className="rounded-3xl border border-gold/35 bg-surface/50 p-5">
            <div className="mb-4 h-6 w-36 rounded bg-surface-dark" />
            <div className="grid gap-3 sm:grid-cols-2">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl border border-primary/10 bg-black/15 p-3">
                  <div className="h-4 w-16 rounded bg-surface-dark" />
                  <div className="mt-1 h-4 w-24 rounded bg-surface-dark" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-3xl border border-gold/35 bg-surface p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <UserCheck aria-hidden="true" className="h-6 w-6 text-gold" />
          <h3 className="text-xl font-bold">Ringkasan Anak</h3>
        </div>
        <div className="grid gap-3 text-sm">
          <InfoRow label="Nama" value={studentName} />
          <InfoRow label="Kelas" value={studentClass} />
          <InfoRow label="Kepatuhan Bulan Ini" value={`${compliance}%`} />
          <InfoRow label="Menunggu Verifikasi" value={today ? 'Jurnal hari ini' : 'Tidak ada jurnal'} />
        </div>
        <button
          type="button"
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold px-5 font-extrabold text-on-gold"
        >
          <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
          Setujui Jurnal Hari Ini
        </button>
      </section>

      <section className="rounded-3xl border border-gold/35 bg-surface p-4 sm:p-5">
        <h3 className="text-xl font-bold">Jurnal Terbaru</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {prayerRowsLocal.map((name, i) => {
            if (name === 'Dhuha') {
              return (
                <div key={name} className="rounded-2xl border border-primary/10 bg-black/15 p-3">
                  <p className="text-sm font-bold">{name}</p>
                  <p className="mt-1 text-sm text-primary/70">{today?.dhuha ? 'Ya' : 'Tidak'}</p>
                </div>
              );
            }
            const key = name.toLowerCase() as 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';
            const status = today?.[key] ?? '-';
            const statusLabel = status === 'tepat' ? 'Tepat waktu' : status === 'qadha' ? 'Qadha' : status === 'tidak' ? 'Belum' : '-';
            return (
              <div key={name} className="rounded-2xl border border-primary/10 bg-black/15 p-3">
                <p className="text-sm font-bold">{name}</p>
                <p className="mt-1 text-sm text-primary/70">{statusLabel}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function TeacherPortal({ profile, onClose }: { profile: UserProfile | null; onClose: () => void }) {
  const { logout } = useAuth();
  const teacherName = profile?.nama ?? 'Guru';
  const [className, setClassName] = useState(classRosters[0].className);
  const [students, setStudents] = useState<Array<{ nis: string; nama: string }>>([]);
  const [todayJournalMap, setTodayJournalMap] = useState<Record<string, any>>({});
  const [inputs, setInputs] = useState<Record<string, { dzuhur_guru: string; ashar_guru: string; dzuhur_locked: boolean; ashar_locked: boolean; ngaji: string; catatan_guru: string }>>({});
  const [savingNis, setSavingNis] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [kartuKendaliOpen, setKartuKendaliOpen] = useState(false);
  const [isMateriKelolaOpen, setIsMateriKelolaOpen] = useState(false);
  const [editMaterial, setEditMaterial] = useState<any>(null);

  const todayStr = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const { getStudentsByClass, getTodayJournals } = await import('../utils/firestore');
        const studentList = await getStudentsByClass(className);
        if (studentList.length === 0) {
          const roster = classRosters.find((r) => r.className === className);
          const fallback = roster?.students ?? [];
          setStudents(fallback);
        } else {
          setStudents(studentList);
        }

        const journals = await getTodayJournals();
        const journalMap: Record<string, any> = {};
        for (const j of journals) {
          journalMap[j.nis] = j;
        }
        setTodayJournalMap(journalMap);

        const initial: Record<string, any> = {};
        const list = studentList.length > 0 ? studentList : (classRosters.find((r) => r.className === className)?.students ?? []);
        for (const s of list) {
          const j = journalMap[s.nis] || {};
          initial[s.nis] = {
            dzuhur_guru: j.dzuhur_guru || '',
            ashar_guru: j.ashar_guru || '',
            dzuhur_locked: j.dzuhur_locked || false,
            ashar_locked: j.ashar_locked || false,
            ngaji: j.ngaji || '',
            catatan_guru: j.catatan_guru || '',
          };
        }
        setInputs(initial);
      } catch { /* fallback to static */ }
      setLoading(false);
    }
    fetchData();
  }, [className, todayStr]);

  function updateStudent(nis: string, field: string, value: any) {
    setInputs((prev) => ({
      ...prev,
      [nis]: { ...prev[nis], [field]: value },
    }));
  }

  async function saveStudent(nis: string) {
    setSavingNis(nis);
    try {
      const { saveTeacherJournal } = await import('../utils/firestore');
      const data = inputs[nis];
      await saveTeacherJournal(nis, null, todayStr, data as any);
      const { getTodayJournals } = await import('../utils/firestore');
      const journals = await getTodayJournals();
      const journalMap: Record<string, any> = {};
      for (const j of journals) journalMap[j.nis] = j;
      setTodayJournalMap(journalMap);
    } catch {}
    setSavingNis(null);
  }

  const savedCount = useMemo(() => {
    let count = 0;
    for (const s of students) {
      const j = todayJournalMap[s.nis];
      if (j?.dzuhur_guru || j?.ashar_guru || j?.ngaji) count++;
    }
    return count;
  }, [students, todayJournalMap]);

  const ngajiValues = inputStudents();

  function inputStudents() {
    const vals: string[] = [];
    for (const s of students) {
      if (inputs[s.nis]?.ngaji) vals.push(inputs[s.nis].ngaji);
    }
    return vals;
  }

  const avgNgaji = useMemo(() => {
    const grades: Record<string, number> = { A: 4, B: 3, C: 2, D: 1 };
    const vals = students.map((s) => inputs[s.nis]?.ngaji).filter(Boolean);
    if (vals.length === 0) return '-';
    const total = vals.reduce((sum, v) => sum + (grades[v] || 0), 0);
    const avg = total / vals.length;
    const letter = avg >= 3.5 ? 'A' : avg >= 2.5 ? 'B' : avg >= 1.5 ? 'C' : 'D';
    return letter + (avg % 1 >= 0.5 ? '+' : '-');
  }, [students, inputs]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-3xl border border-gold/35 bg-surface p-5">
        <div>
          <h2 className="text-xl font-extrabold">Selamat datang, {teacherName}</h2>
          <p className="mt-1 text-sm text-primary/70">Portal Guru/Admin</p>
        </div>
        <button
          type="button"
          onClick={async () => { await logout(); onClose(); }}
          className="flex shrink-0 items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-bold text-red-400 transition hover:bg-red-500/20"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" />
          Keluar
        </button>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl border border-gold/35 bg-surface p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <ClipboardCheck aria-hidden="true" className="h-6 w-6 text-gold" />
              <h3 className="text-xl font-bold">Input Sholat Sekolah</h3>
            </div>
            <label className="text-sm font-bold text-primary/75">
              Kelas
              <select
                value={className}
                onChange={(event) => setClassName(event.target.value)}
                className="mt-2 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary sm:w-48"
              >
                {classRosters.map((classRoster) => (
                  <option key={classRoster.className} value={classRoster.className}>
                    {classRoster.className}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-primary/60">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
              <span className="ml-3">Memuat data...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[48rem] text-left text-sm">
                <thead className="text-gold">
                  <tr>
                    <th className="py-3">Siswa</th>
                    <th>Dzuhur</th>
                    <th>Kunci</th>
                    <th>Ashar</th>
                    <th>Kunci</th>
                    <th>Ngaji</th>
                    <th>Catatan</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/10">
                  {students.map((s) => {
                    const inp = inputs[s.nis] || {};
                    const isSaving = savingNis === s.nis;
                    const todayJournal = todayJournalMap[s.nis];
                    const siswaEntry = todayJournal;
                    return (
                      <tr key={s.nis}>
                        <td className="py-3 pr-2 font-bold">
                          <span className="text-[10px] text-primary/50">{s.nis}</span><br />
                          {s.nama}
                        </td>
                        <td>
                          <select
                            value={inp.dzuhur_guru}
                            onChange={(e) => updateStudent(s.nis, 'dzuhur_guru', e.target.value)}
                            className="min-h-10 w-28 rounded-xl border border-gold/25 bg-surface-dark px-2 text-primary"
                          >
                            <option value="">--</option>
                            <option value="tepat">Tepat</option>
                            <option value="qadha">Qadha</option>
                            <option value="tidak">Tidak</option>
                          </select>
                          {siswaEntry?.dzuhur && !inp.dzuhur_guru ? (
                            <p className="mt-0.5 text-[10px] text-primary/40">Siswa: {badgeSholat(siswaEntry.dzuhur)}</p>
                          ) : null}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => updateStudent(s.nis, 'dzuhur_locked', !inp.dzuhur_locked)}
                            className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                              inp.dzuhur_locked ? 'bg-gold/20 text-gold' : 'bg-black/20 text-primary/40 hover:text-primary/70'
                            }`}
                          >
                            {inp.dzuhur_locked ? <Lock aria-hidden="true" className="h-4 w-4" /> : <Unlock aria-hidden="true" className="h-4 w-4" />}
                          </button>
                        </td>
                        <td>
                          <select
                            value={inp.ashar_guru}
                            onChange={(e) => updateStudent(s.nis, 'ashar_guru', e.target.value)}
                            className="min-h-10 w-28 rounded-xl border border-gold/25 bg-surface-dark px-2 text-primary"
                          >
                            <option value="">--</option>
                            <option value="tepat">Tepat</option>
                            <option value="qadha">Qadha</option>
                            <option value="tidak">Tidak</option>
                          </select>
                          {siswaEntry?.ashar && !inp.ashar_guru ? (
                            <p className="mt-0.5 text-[10px] text-primary/40">Siswa: {badgeSholat(siswaEntry.ashar)}</p>
                          ) : null}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => updateStudent(s.nis, 'ashar_locked', !inp.ashar_locked)}
                            className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                              inp.ashar_locked ? 'bg-gold/20 text-gold' : 'bg-black/20 text-primary/40 hover:text-primary/70'
                            }`}
                          >
                            {inp.ashar_locked ? <Lock aria-hidden="true" className="h-4 w-4" /> : <Unlock aria-hidden="true" className="h-4 w-4" />}
                          </button>
                        </td>
                        <td>
                          <select
                            value={inp.ngaji}
                            onChange={(e) => updateStudent(s.nis, 'ngaji', e.target.value)}
                            className="min-h-10 w-20 rounded-xl border border-gold/25 bg-surface-dark px-2 text-primary"
                          >
                            <option value="">-</option>
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="C">C</option>
                            <option value="D">D</option>
                          </select>
                        </td>
                        <td>
                          <input
                            type="text"
                            value={inp.catatan_guru}
                            onChange={(e) => updateStudent(s.nis, 'catatan_guru', e.target.value)}
                            placeholder="Catatan"
                            className="min-h-10 w-28 rounded-xl border border-gold/25 bg-surface-dark px-2 text-sm text-primary placeholder:text-primary/30"
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => saveStudent(s.nis)}
                            disabled={isSaving}
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/15 text-gold transition hover:bg-gold/25 disabled:opacity-40"
                          >
                            {isSaving ? (
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-gold border-t-transparent" />
                            ) : (
                              <Save aria-hidden="true" className="h-4 w-4" />
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {students.length === 0 ? (
                <p className="py-8 text-center text-sm text-primary/50">Tidak ada siswa di kelas ini</p>
              ) : null}
            </div>
          )}
        </section>

        <section className="grid gap-4">
          <div className="rounded-3xl border border-gold/35 bg-surface p-4 sm:p-5">
            <h3 className="text-xl font-bold">Dashboard KPI</h3>
            <div className="mt-4 grid gap-3 text-sm">
              <InfoRow label="Kelas aktif" value={className} />
              <InfoRow label="Jumlah kelas XI-XII" value={`${classRosters.length} kelas`} />
              <InfoRow label="Total siswa XI-XII" value={`${students.length || totalStudents} siswa`} />
              <InfoRow label="Sudah diinput guru" value={`${savedCount}/${students.length} siswa`} />
              <InfoRow label="Rata-rata ngaji" value={avgNgaji} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const data = studentsByClass[className];
              if (data) exportCsv(data);
            }}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gold/50 bg-gold/10 px-5 font-bold text-gold"
          >
            <Download aria-hidden="true" className="h-5 w-5" />
            Ekspor Laporan
          </button>
          <button
            type="button"
            onClick={() => setKartuKendaliOpen(true)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gold/50 bg-gold/10 px-5 font-bold text-gold"
          >
            <FileText aria-hidden="true" className="h-5 w-5" />
            Rekap Kartu Kendali
          </button>
          <button
            type="button"
            onClick={() => setIsMateriKelolaOpen(true)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-gold/50 bg-gold/10 px-5 font-bold text-gold"
          >
            <BookOpen aria-hidden="true" className="h-5 w-5" />
            Kelola Materi
          </button>
        </section>
        <KartuKendaliDialog
          isOpen={kartuKendaliOpen}
          selectedClass={className}
          onClose={() => setKartuKendaliOpen(false)}
        />
        {isMateriKelolaOpen && !editMaterial && (
          <MateriKelolaList
            onClose={() => setIsMateriKelolaOpen(false)}
            onAdd={() => setEditMaterial({} as any)}
            onEdit={(m) => setEditMaterial(m)}
            createdBy={profile?.uid ?? ''}
          />
        )}
        {isMateriKelolaOpen && editMaterial && (
          <KelolaMateriDialog
            onClose={() => { setIsMateriKelolaOpen(false); setEditMaterial(null); }}
            createdBy={profile?.uid ?? ''}
            editMaterial={editMaterial?.id ? editMaterial : undefined}
          />
        )}
      </div>
    </div>
  );
}

function RosterPicker({
  className,
  studentName,
  onClassChange,
  onStudentChange,
}: {
  className: string;
  studentName: string;
  onClassChange: (className: string) => void;
  onStudentChange: (studentName: string) => void;
}) {
  const selectedClass =
    classRosters.find((classRoster) => classRoster.className === className) ?? classRosters[0];

  return (
    <div className="mb-4 grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-bold text-primary/75">
        Kelas
        <select
          value={className}
          onChange={(event) => onClassChange(event.target.value)}
          className="mt-2 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary"
        >
          {classRosters.map((classRoster) => (
            <option key={classRoster.className} value={classRoster.className}>
              {classRoster.className} ({classRoster.students.length})
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-bold text-primary/75">
        Siswa
        <select
          value={studentName}
          onChange={(event) => onStudentChange(event.target.value)}
          className="mt-2 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary"
        >
          {selectedClass.students.map((student) => (
            <option key={student.nis} value={student.nama}>
              {student.nama}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-primary/10 bg-black/15 px-4 py-3">
      <span className="text-primary/65">{label}</span>
      <span className="max-w-[60%] text-right font-bold text-primary">{value}</span>
    </div>
  );
}

function MateriKelolaList({ onClose, onAdd, onEdit, createdBy }: {
  onClose: () => void; onAdd: () => void; onEdit: (m: Material) => void; createdBy: string
}) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import('../utils/firestore').then(({ getMaterials }) => {
      getMaterials().then((data) => setMaterials(data)).finally(() => setLoading(false));
    });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] flex items-end bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="mx-auto w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-gold/55 bg-surface-elevated p-5 text-primary shadow-[0_30px_120px_rgba(0,0,0,0.7)] max-h-[92dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gold/25 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">SI-KPI</p>
            <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">Kelola Materi</h2>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onAdd}
              className="flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-xs font-extrabold text-on-gold transition hover:bg-gold-light">
              + Tambah Baru
            </button>
            <button type="button" onClick={onClose} aria-label="Tutup"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-primary transition hover:bg-gold/10">
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {loading && (
            <div className="space-y-3">
              {[1,2,3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-surface-dark" />
              ))}
            </div>
          )}
          {!loading && materials.length === 0 && (
            <p className="py-8 text-center text-sm text-primary/50">
              Belum ada materi. Klik "Tambah Baru" untuk membuat materi pertama.
            </p>
          )}
          {!loading && materials.map((m) => (
            <div key={m.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-gold/15 bg-surface p-4 transition hover:border-gold/30"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    m.kategori === 'pembelajaran' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {m.kategori === 'pembelajaran' ? 'Pembelajaran' : 'Amaliyah'}
                  </span>
                  {m.featured && (
                    <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-bold text-gold">★ Unggulan</span>
                  )}
                </div>
                <p className="mt-1 truncate font-bold">{m.judul}</p>
                <p className="text-xs text-primary/50">{m.subKategori}</p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button type="button" onClick={() => onEdit(m)}
                  className="flex min-h-10 items-center gap-1 rounded-xl border border-gold/30 px-3 text-xs font-bold text-gold transition hover:bg-gold/10">
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

const SUB_KATEGORI_LIST = ['Al-Quran', 'Hadits', 'Fiqih', 'Akidah', 'Tata Cara', 'Dzikir', 'Doa', 'Lainnya'];

function KelolaMateriDialog({ onClose, createdBy, editMaterial: existing }: { onClose: () => void; createdBy: string; editMaterial?: Material }) {
  const isEdit = !!existing;
  const [judul, setJudul] = useState(existing?.judul ?? '');
  const [kategori, setKategori] = useState<'pembelajaran' | 'amaliyah'>(existing?.kategori ?? 'pembelajaran');
  const [subKategori, setSubKategori] = useState(existing?.subKategori ?? '');
  const [konten, setKonten] = useState(existing?.konten ?? '');
  const [fileURL, setFileURL] = useState(existing?.fileURL ?? '');
  const [fileName, setFileName] = useState(existing?.fileName ?? '');
  const [imageURL, setImageURL] = useState(existing?.imageURL ?? '');
  const [featured, setFeatured] = useState(existing?.featured ?? false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!judul || !konten) return;
    setSaving(true);
    try {
      const { addMaterial, updateMaterial } = await import('../utils/firestore');
      const data = {
        judul, kategori, subKategori, konten,
        fileURL: fileURL || undefined,
        fileName: fileName || undefined,
        imageURL: imageURL || undefined,
        featured,
        createdBy: isEdit ? (existing?.createdBy ?? '') : createdBy,
      };
      if (isEdit && existing) {
        await updateMaterial(existing.id, data);
      } else {
        await addMaterial(data);
      }
      setSaved(true);
      setTimeout(() => { setSaved(false); onClose(); }, 1500);
    } catch { /* silent */ }
    setSaving(false);
  }

  async function handleDelete() {
    if (!existing) return;
    setSaving(true);
    try {
      const { deleteMaterial } = await import('../utils/firestore');
      await deleteMaterial(existing.id);
      onClose();
    } catch { /* silent */ }
    setSaving(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[150] flex items-end bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="mx-auto w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-gold/55 bg-surface-elevated p-5 text-primary shadow-[0_30px_120px_rgba(0,0,0,0.7)] max-h-[92dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-gold/25 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">SI-KPI</p>
            <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">{isEdit ? 'Edit Materi' : 'Tambah Materi Baru'}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-primary transition hover:bg-gold/10">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="text-sm font-bold text-primary/75">Judul Materi *</label>
            <input
              type="text" value={judul} onChange={(e) => setJudul(e.target.value)}
              required
              className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary"
              placeholder="Contoh: Fiqih Sholat Berjamaah"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-bold text-primary/75">Kategori</label>
              <select value={kategori} onChange={(e) => setKategori(e.target.value as any)}
                className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary">
                <option value="pembelajaran">📖 Pembelajaran</option>
                <option value="amaliyah">🕌 Amaliyah</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-primary/75">Sub Kategori</label>
              <select value={subKategori} onChange={(e) => setSubKategori(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary">
                <option value="">Pilih sub kategori...</option>
                {SUB_KATEGORI_LIST.map((sk) => (
                  <option key={sk} value={sk}>{sk}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold text-primary/75">Konten Materi *</label>
            <textarea
              value={konten} onChange={(e) => setKonten(e.target.value)}
              required rows={6}
              className="mt-1 min-h-[8rem] w-full rounded-xl border border-gold/25 bg-surface-dark px-3 py-2 text-primary"
              placeholder="Tulis isi materi di sini..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-bold text-primary/75">URL Lampiran (PDF/Gambar)</label>
              <input type="url" value={fileURL} onChange={(e) => setFileURL(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary"
                placeholder="https://..." />
            </div>
            <div>
              <label className="text-sm font-bold text-primary/75">Nama File</label>
              <input type="text" value={fileName} onChange={(e) => setFileName(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary"
                placeholder="Contoh: Modul Fiqih.pdf" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-bold text-primary/75">URL Gambar Sampul</label>
              <input type="url" value={imageURL} onChange={(e) => setImageURL(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-gold/25 bg-surface-dark px-3 text-primary"
                placeholder="https://..." />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-gold/25 bg-surface-dark p-3 transition hover:bg-gold/10">
                <input
                  type="checkbox" checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 accent-gold"
                />
                <span className="text-sm font-bold text-primary/75">★ Jadikan Unggulan</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-3">
              <button type="submit" disabled={saving || !judul || !konten}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-gold px-6 font-extrabold text-on-gold transition hover:bg-gold-light disabled:opacity-50">
                {saving ? 'Menyimpan...' : saved ? 'Tersimpan ✓' : isEdit ? 'Simpan Perubahan' : 'Simpan Materi'}
              </button>
              <button type="button" onClick={onClose}
                className="min-h-12 rounded-xl border border-gold/40 px-6 font-bold text-gold transition hover:bg-gold/10">
                Batal
              </button>
            </div>
            {isEdit && (
              <div>
                {confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-red-400">Yakin hapus?</span>
                    <button type="button" onClick={handleDelete} disabled={saving}
                      className="min-h-10 rounded-xl bg-red-500/20 px-4 text-sm font-bold text-red-400 transition hover:bg-red-500/30">
                      {saving ? '...' : 'Ya, Hapus'}
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(false)}
                      className="min-h-10 rounded-xl border border-gold/30 px-3 text-sm font-bold text-primary/70 transition hover:bg-gold/10">
                      Batal
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmDelete(true)}
                    className="min-h-12 rounded-xl border border-red-500/30 px-4 text-sm font-bold text-red-400 transition hover:bg-red-500/10">
                    Hapus Materi
                  </button>
                )}
              </div>
            )}
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
