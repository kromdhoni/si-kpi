# Fase 3: Dashboard & Grafik (Demo Data)

## Ringkasan

Dashboard siswa dan kelas dengan data contoh (statis) untuk menampilkan visualisasi progress ibadah sebelum Fase 1 & 2 selesai.

## Layout

### Tab "Saya"
- Header: Nama siswa, kelas
- 3 Kartu Stat: Streak sholat, % sholat tepat waktu, rasio dhuha
- Kalender bulanan (warna: H=tepat, M=qadha, T=tidak, kosong)
- Detail minggu ini: baris per hari, kolom Subuh–Isya

### Tab "Kelas"
- Rata-rata kepatuhan kelas
- Bar chart per siswa
- Ranking 5 besar

## Komponen

| File | Isi |
|------|-----|
| `src/data/demo.ts` | Data contoh (10 siswa, 30 hari jurnal) |
| `src/components/StudentDashboard.tsx` | Dashboard siswa |
| `src/components/ClassDashboard.tsx` | Dashboard kelas |
| `src/components/DashboardDialog.tsx` | Container dengan tab Saya/Kelas |
| `PosterLanding.tsx` | Tambah tombol akses Dashboard |

## Data Demo (`demo.ts`)
- 10 siswa, masing-masing 30 hari jurnal
- Status sholat: `tepat` / `qadha` / `tidak`
- Dhuha & Istighosah: boolean

## Akses
Tombol "Dashboard" di navigasi atas, sejajar dengan tombol Muslim Utilities
