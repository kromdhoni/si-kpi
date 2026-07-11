import type { LucideIcon } from 'lucide-react';
import { BookOpen, CalendarClock, CheckSquare, Compass, UserCheck } from 'lucide-react';

export type Feature = {
  title: string;
  description: string;
  items: string[];
  icon: LucideIcon;
};

export const features: Feature[] = [
  {
    title: 'Jurnal Sholat Harian',
    description: 'Mendukung misi pembiasaan sholat berjamaah, dhuha, dan amaliyah harian.',
    icon: CheckSquare,
    items: ['Sholat 5 waktu', 'Dhuha dan jamaah', 'Amaliyah terpantau'],
  },
  {
    title: 'Verifikasi Orang Tua',
    description: 'Menguatkan pembinaan karakter siswa melalui kolaborasi sekolah dan keluarga.',
    icon: UserCheck,
    items: ['Setujui satu klik', 'Ringkasan kepatuhan', 'Catatan pembinaan'],
  },
  {
    title: 'Input Guru/Admin',
    description: 'Membantu guru membina budaya tepat waktu, disiplin, dan terstruktur.',
    icon: CalendarClock,
    items: ['Checklist kelas', 'Nilai ngaji', 'Laporan pembimbing'],
  },
  {
    title: 'Muslim Utilities',
    description: 'Membiasakan peserta didik dekat dengan Al-Quran dan ibadah harian.',
    icon: Compass,
    items: ['Jadwal sholat', 'Al-Quran digital', 'Arah kiblat'],
  },
];

export const utilitySources = [
  { label: 'EQuran.id API v2', icon: BookOpen },
  { label: 'AlAdhan Prayer Times', icon: CalendarClock },
  { label: 'Qibla bearing', icon: Compass },
];
