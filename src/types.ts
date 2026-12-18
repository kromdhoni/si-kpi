export interface Student {
  nis: string;
  nama: string;
}

export interface ClassRoster {
  className: string;
  students: Student[];
}