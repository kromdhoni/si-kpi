import type { DemoStudent } from '../data/demo';

function statusCount(student: DemoStudent, waktu: 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya') {
  let tepat = 0, qadha = 0, tidak = 0;
  for (const h of student.jurnal) {
    if (h[waktu] === 'tepat') tepat++;
    else if (h[waktu] === 'qadha') qadha++;
    else tidak++;
  }
  return { tepat, qadha, tidak };
}

export function exportCsv(students: DemoStudent[]) {
  const header = [
    'NIS', 'Nama', 'Kelas',
    'Subuh_Tepat', 'Subuh_Qadha', 'Subuh_Tidak',
    'Dzuhur_Tepat', 'Dzuhur_Qadha', 'Dzuhur_Tidak',
    'Ashar_Tepat', 'Ashar_Qadha', 'Ashar_Tidak',
    'Maghrib_Tepat', 'Maghrib_Qadha', 'Maghrib_Tidak',
    'Isya_Tepat', 'Isya_Qadha', 'Isya_Tidak',
    'Dhuha_Hari', 'Istighosah_Hari',
    'Total_Tepat', 'Total_Sholat', 'Persen_Tepat',
  ];

  const rows = students.map((s) => {
    const subuh = statusCount(s, 'subuh');
    const dzuhur = statusCount(s, 'dzuhur');
    const ashar = statusCount(s, 'ashar');
    const maghrib = statusCount(s, 'maghrib');
    const isya = statusCount(s, 'isya');

    let dhuha = 0, istighosah = 0;
    for (const h of s.jurnal) {
      if (h.dhuha) dhuha++;
      if (h.istighosah) istighosah++;
    }

    let tepat = 0, total = s.jurnal.length * 5;
    for (const h of s.jurnal) {
      for (const st of [h.subuh, h.dzuhur, h.ashar, h.maghrib, h.isya]) {
        if (st === 'tepat') tepat++;
      }
    }
    const pct = Math.round((tepat / total) * 100);

    return [
      s.nis, `"${s.name}"`, s.kelas,
      subuh.tepat, subuh.qadha, subuh.tidak,
      dzuhur.tepat, dzuhur.qadha, dzuhur.tidak,
      ashar.tepat, ashar.qadha, ashar.tidak,
      maghrib.tepat, maghrib.qadha, maghrib.tidak,
      isya.tepat, isya.qadha, isya.tidak,
      dhuha, istighosah,
      tepat, total, pct,
    ].join(',');
  });

  const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `laporan-${students[0]?.kelas || 'semua'}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
