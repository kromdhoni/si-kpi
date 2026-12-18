import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, LayoutDashboard, Users, ChevronDown, Smartphone, Monitor } from 'lucide-react';
import { StudentDashboard } from './StudentDashboard';
import { ClassDashboard } from './ClassDashboard';
import { getAllJournals } from '../utils/firestore';
import { classRosters } from '../data/students';
import type { JurnalEntry } from '../utils/firestore';

type DashboardProps = {
  isOpen: boolean;
  onClose: () => void;
};

type DashboardStudent = {
  nis: string;
  name: string;
  kelas: string;
  jurnal: JurnalEntry[];
};

const classList = classRosters.map((r) => r.className);

export function DashboardDialog({ isOpen, onClose }: DashboardProps) {
  const [tab, setTab] = useState<'saya' | 'kelas'>('saya');
  const [selectedKelas, setSelectedKelas] = useState(classList[0]);
  const [selectedStudent, setSelectedStudent] = useState<DashboardStudent | null>(null);
  const [showClassDropdown, setShowClassDropdown] = useState(false);
  const [desktopMode, setDesktopMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentsByClass, setStudentsByClass] = useState<Record<string, DashboardStudent[]>>({});
  const prevViewport = useRef('');

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    // 1. Load student names from local data immediately
    const grouped: Record<string, DashboardStudent[]> = {};
    for (const roster of classRosters) {
      grouped[roster.className] = roster.students.map((s) => ({
        nis: s.nis,
        name: s.nama,
        kelas: roster.className,
        jurnal: [],
      }));
    }
    if (!cancelled) {
      setStudentsByClass(grouped);
      const firstClass = grouped[classList[0]];
      setSelectedStudent(firstClass?.[0] || null);
      setLoading(false);
    }

    // 2. Fetch journals from Firestore in background
    getAllJournals(30)
      .then((journals) => {
        if (cancelled) return;
        const byNis: Record<string, JurnalEntry[]> = {};
        for (const entry of journals) {
          if (!byNis[entry.nis]) byNis[entry.nis] = [];
          byNis[entry.nis].push(entry);
        }
        const groupedWithJournals: Record<string, DashboardStudent[]> = {};
        for (const roster of classRosters) {
          groupedWithJournals[roster.className] = roster.students.map((s) => ({
            nis: s.nis,
            name: s.nama,
            kelas: roster.className,
            jurnal: (byNis[s.nis] || []).sort((a, b) => a.tanggal.localeCompare(b.tanggal)),
          }));
        }
        setStudentsByClass(groupedWithJournals);
        setError('');
      })
      .catch(() => {
        // ponytail: journals gagal, siswa tetap tampil tanpa data jurnal
      });

    return () => { cancelled = true; };
  }, [isOpen]);

  useEffect(() => {
    const meta = document.querySelector('meta[name=viewport]');
    if (!meta) return;
    if (!prevViewport.current) {
      prevViewport.current = meta.getAttribute('content') || '';
    }
    meta.setAttribute('content', desktopMode ? 'width=1400' : prevViewport.current);
  }, [desktopMode]);

  if (!isOpen) return null;

  const currentStudents = studentsByClass[selectedKelas] || [];
  const currentStudent = selectedStudent && currentStudents.find((s) => s.nis === selectedStudent.nis)
    ? selectedStudent
    : currentStudents[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="dashboard-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboard-title"
          className="fixed inset-0 z-[130] flex items-end bg-black/75 p-2 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <motion.div
            key="dashboard-content"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`mx-auto flex h-[90vh] w-full flex-col overflow-hidden rounded-[2rem] border border-gold/55 bg-surface-elevated text-primary shadow-[0_30px_120px_rgba(0,0,0,0.7)] ${
              desktopMode
                ? 'max-w-[98vw]'
                : 'max-w-2xl sm:h-auto sm:max-h-[85vh]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
        <div className="flex items-start justify-between gap-4 border-b border-gold/25 p-4 sm:p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-gold">
              SI-KPI
            </p>
            <h2 id="dashboard-title" className="mt-1 text-xl font-extrabold">
              Dashboard Mutaba&apos;ah
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDesktopMode((v) => !v)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition sm:gap-2 sm:px-4 sm:py-2 sm:text-xs ${
                desktopMode
                  ? 'border-success/60 bg-success/15 text-success'
                  : 'border-gold/40 bg-black/20 text-primary/80 hover:bg-gold/10'
              }`}
            >
              {desktopMode ? (
                <Smartphone aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Monitor aria-hidden="true" className="h-4 w-4" />
              )}
              {desktopMode ? 'Mobile' : 'Desktop'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-primary transition hover:bg-gold/10"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 border-b border-gold/15 px-4 pt-3 sm:px-5">
          <button
            type="button"
            onClick={() => setTab('saya')}
            className={`flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'saya'
                ? 'bg-surface text-gold'
                : 'text-primary/50 hover:text-primary'
            }`}
          >
            <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
            Saya
          </button>
          <button
            type="button"
            onClick={() => setTab('kelas')}
            className={`flex items-center gap-2 rounded-t-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'kelas'
                ? 'bg-surface text-gold'
                : 'text-primary/50 hover:text-primary'
            }`}
          >
            <Users aria-hidden="true" className="h-4 w-4" />
            Kelas
          </button>
        </div>

        <div className="relative border-b border-gold/10 bg-surface-dark px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={() => setShowClassDropdown((v) => !v)}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-gold/30 bg-surface px-4 py-2.5 text-sm font-bold text-primary transition hover:bg-gold/10"
          >
            {selectedKelas}
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 transition ${showClassDropdown ? 'rotate-180' : ''}`}
            />
          </button>
          {showClassDropdown && (
            <div className="absolute left-4 right-4 top-full z-20 mt-1 rounded-xl border border-gold/30 bg-surface-elevated py-1 shadow-xl sm:left-5 sm:right-5">
              {classList.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setSelectedKelas(k);
                    setShowClassDropdown(false);
                    setSelectedStudent(studentsByClass[k]?.[0]);
                  }}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-bold transition hover:bg-gold/10 ${
                    k === selectedKelas ? 'text-gold' : 'text-primary/70'
                  }`}
                >
                  <span>{k}</span>
                  <span className="ml-auto text-xs text-primary/40">
                    {studentsByClass[k]?.length || 0} siswa
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {loading ? (
            <div className="space-y-4 p-4" aria-label="Memuat data dashboard">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse rounded-2xl bg-surface/50 p-5">
                  <div className="h-4 w-3/4 rounded bg-surface-dark" />
                  <div className="mt-3 h-3 w-1/2 rounded bg-surface-dark" />
                  <div className="mt-4 flex gap-2">
                    <div className="h-8 w-8 rounded-full bg-surface-dark" />
                    <div className="h-8 w-8 rounded-full bg-surface-dark" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-center text-sm text-red-400">{error}</p>
            </div>
          ) : tab === 'kelas' ? (
            <ClassDashboard students={currentStudents} />
          ) : (
            <div>
              <div className="mb-4 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
                {currentStudents.map((s) => (
                  <button
                    key={s.nis}
                    type="button"
                    onClick={() => setSelectedStudent(s)}
                    className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold transition hover:scale-[1.02] sm:text-xs ${
                      currentStudent?.nis === s.nis
                        ? 'bg-gold text-on-gold'
                        : 'border border-gold/30 text-primary/70 hover:bg-gold/10'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
              {currentStudent && <StudentDashboard student={currentStudent} />}
            </div>
          )}
        </div>
      </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
}
