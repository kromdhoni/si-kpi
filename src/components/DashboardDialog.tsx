import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutDashboard, Monitor, Smartphone, Users, X } from 'lucide-react';
import { StudentDashboard } from './StudentDashboard';
import { ClassDashboard } from './ClassDashboard';
import { getAllJournals } from '../utils/firestore';
import { classRosters } from '../data/students';
import type { JurnalEntry } from '../utils/firestore';
import { Modal } from './ui/Modal';
import { EmptyState } from './ui/EmptyState';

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
    if (!isOpen) {
      setShowClassDropdown(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError('');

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

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    const meta = document.querySelector('meta[name=viewport]');
    if (!meta) return;
    if (!prevViewport.current) {
      prevViewport.current = meta.getAttribute('content') || '';
    }
    meta.setAttribute('content', isOpen && desktopMode ? 'width=1400' : prevViewport.current);
  }, [desktopMode, isOpen]);

  const currentStudents = studentsByClass[selectedKelas] || [];
  const currentStudent =
    selectedStudent && currentStudents.find((s) => s.nis === selectedStudent.nis)
      ? selectedStudent
      : currentStudents[0];

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      labelledBy="dashboard-title"
      maxWidth={desktopMode ? 'max-w-[98vw]' : 'max-w-2xl'}
      panelClassName="flex flex-col sm:max-h-[90dvh]"
      zIndex={130}
      hideClose
    >
      <div className="flex items-start justify-between gap-3 border-b border-line p-4 sm:p-5">
        <div>
          <p className="eyebrow">SI-KPI</p>
          <h2 id="dashboard-title" className="mt-1 text-xl font-extrabold text-primary sm:text-2xl">
            Dashboard Mutaba&apos;ah
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setDesktopMode((v) => !v)}
            aria-pressed={desktopMode}
            className="btn-secondary min-h-11 px-3 text-xs sm:px-4 sm:text-sm"
          >
            {desktopMode ? (
              <Smartphone aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Monitor aria-hidden="true" className="h-4 w-4" />
            )}
            {desktopMode ? 'Mobile' : 'Desktop'}
          </button>
          <button type="button" onClick={onClose} aria-label="Tutup" className="icon-btn">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <div role="tablist" aria-label="Tampilan dashboard" className="segmented">
          <button
            type="button"
            role="tab"
            id="dashboard-tab-saya"
            aria-selected={tab === 'saya'}
            aria-controls="dashboard-panel"
            onClick={() => setTab('saya')}
            className={`segmented-item ${tab === 'saya' ? 'segmented-item-active' : ''}`}
          >
            <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
            Saya
          </button>
          <button
            type="button"
            role="tab"
            id="dashboard-tab-kelas"
            aria-selected={tab === 'kelas'}
            aria-controls="dashboard-panel"
            onClick={() => setTab('kelas')}
            className={`segmented-item ${tab === 'kelas' ? 'segmented-item-active' : ''}`}
          >
            <Users aria-hidden="true" className="h-4 w-4" />
            Kelas
          </button>
        </div>
      </div>

      <div className="relative border-b border-line bg-surface-dark px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setShowClassDropdown((v) => !v)}
          aria-expanded={showClassDropdown}
          aria-haspopup="listbox"
          className="field flex items-center justify-between gap-2 text-left text-sm font-bold"
        >
          <span className="flex items-center gap-2">
            <Users aria-hidden="true" className="h-4 w-4 text-gold" />
            {selectedKelas}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 text-muted transition ${showClassDropdown ? 'rotate-180' : ''}`}
          />
        </button>
        {showClassDropdown && (
          <div
            role="listbox"
            aria-label="Pilih kelas"
            className="absolute left-4 right-4 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border border-gold/30 bg-surface-elevated py-1 shadow-xl sm:left-5 sm:right-5"
          >
            {classList.map((k) => (
              <button
                key={k}
                type="button"
                role="option"
                aria-selected={k === selectedKelas}
                onClick={() => {
                  setSelectedKelas(k);
                  setShowClassDropdown(false);
                  setSelectedStudent(studentsByClass[k]?.[0]);
                }}
                className={`flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-bold transition hover:bg-gold/10 ${
                  k === selectedKelas ? 'text-gold' : 'text-primary/80'
                }`}
              >
                <span>{k}</span>
                <span className="ml-auto text-xs font-normal text-muted">
                  {studentsByClass[k]?.length || 0} siswa
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        id="dashboard-panel"
        role="tabpanel"
        aria-labelledby={tab === 'saya' ? 'dashboard-tab-saya' : 'dashboard-tab-kelas'}
        className="flex-1 p-4 sm:p-5"
      >
        {loading ? (
          <div className="space-y-4" aria-label="Memuat data dashboard">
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
          <p role="alert" className="py-6 text-center text-sm font-bold text-error">
            {error}
          </p>
        ) : tab === 'kelas' ? (
          <ClassDashboard students={currentStudents} />
        ) : currentStudents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Belum ada siswa di kelas ini"
            description="Data siswa akan tampil setelah daftar kelas tersedia."
          />
        ) : (
          <div>
            <div className="mb-4 flex max-h-32 flex-wrap gap-2 overflow-y-auto">
              {currentStudents.map((s) => (
                <button
                  key={s.nis}
                  type="button"
                  onClick={() => setSelectedStudent(s)}
                  aria-pressed={currentStudent?.nis === s.nis}
                  className={`chip min-h-11 whitespace-nowrap ${
                    currentStudent?.nis === s.nis ? 'chip-active' : ''
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
            {currentStudent ? (
              <StudentDashboard student={currentStudent} />
            ) : (
              <EmptyState
                icon={Users}
                title="Pilih siswa"
                description="Pilih salah satu siswa untuk melihat ringkasan jurnalnya."
              />
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
