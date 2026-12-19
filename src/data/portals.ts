import { GraduationCap, ShieldCheck, UsersRound, type LucideIcon } from 'lucide-react';

export type PortalKey = 'siswa' | 'orang-tua' | 'guru-admin';

export type PortalDefinition = {
  key: PortalKey;
  label: string;
  description: string;
  icon: LucideIcon;
};

export const portals: PortalDefinition[] = [
  {
    key: 'siswa',
    label: 'Portal Siswa',
    description: 'Jurnal ibadah dan progress ngaji',
    icon: GraduationCap,
  },
  {
    key: 'orang-tua',
    label: 'Portal Orang Tua',
    description: 'Verifikasi dan ringkasan anak',
    icon: UsersRound,
  },
  {
    key: 'guru-admin',
    label: 'Portal Guru/Admin',
    description: 'Input kelas dan laporan KPI',
    icon: ShieldCheck,
  },
];

export const portalTitles: Record<PortalKey, string> = {
  siswa: 'Portal Siswa',
  'orang-tua': 'Portal Orang Tua',
  'guru-admin': 'Portal Guru/Admin',
};
