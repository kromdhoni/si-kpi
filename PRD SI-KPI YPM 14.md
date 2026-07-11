# PRD SI-KPI YPM 14

**Product:** SI-KPI (Sistem Informasi Kecakapan Penetapan Ibadah)  
**Subtitle:** Mutaba'ah Digital SMK YPM 14 Sumobito  
**Organisasi:** SMK YPM 14 Sumobito  
**Status:** Dalam Pengembangan (Landing Page + Dashboard + Portal Guru — Demo Data)

---

## 1. Latar Belakang

Siswa SMK YPM 14 Sumobito selama ini menggunakan **kartu kendali ibadah fisik** untuk mencatat sholat, ngaji, dan memverifikasi ibadah harian. Sistem manual ini memiliki beberapa masalah:

- Kartu mudah hilang atau rusak
- Verifikasi orang tua tidak real-time
- Guru kesulitan merekap data mingguan/bulanan
- Tidak ada dashboard visual untuk memantau progress ibadah

SI-KPI hadir sebagai solusi digital yang menggantikan kartu kendali fisik dengan sistem berbasis web yang real-time, transparan, dan mudah digunakan.

---

## 2. Tujuan Produk

Membangun sistem monitoring ibadah digital untuk:

1. **Siswa** — Mencatat sholat, ngaji, dan ibadah harian
2. **Orang Tua** — Memverifikasi ibadah anak dari rumah
3. **Guru/Admin** — Memantau, merekap, dan mengekspor data ibadah siswa

---

## 3. Fase Pengembangan

### Fase 0 — Landing Page ✅ (SELESAI)

Halaman publik yang memperkenalkan SI-KPI sebagai produk resmi sekolah.

**Komponen:**
- Hero section dengan identitas sekolah
- About section — menjelaskan masalah dan solusi
- Features section — 4 fitur utama (Jurnal Sholat, Verifikasi Orang Tua, Input Guru, Muslim Utilities)
- Navigasi: Beranda, Kontak
- Tombol: Muslim Utilities, Dashboard, Login Portal

**Teknis:**
- React 18 + Vite + TypeScript + Tailwind CSS + framer-motion + lucide-react
- Deep Islamic green palette (hampir hitam dengan aksen krem/emas)
- Cinematic, noise texture, motion-led reveal
- Almarai sebagai font default

### Fase 1 — Portal Siswa 🔜

### Fase 2 — Portal Orang Tua & Guru 🔜

### Fase 3 — Dashboard & Grafik (Demo Data) ✅ (SELESAI)

Dashboard dengan data contoh (237 siswa, 30 hari jurnal) untuk visualisasi progress ibadah.

**Komponen:**
- `StudentDashboard` — streak sholat, kartu statistik, kalender warna, tabel mingguan
- `ClassDashboard` — rata-rata kelas, bar chart per siswa, ranking 5 besar
- `DashboardDialog` — container dengan tab "Saya" & "Kelas", class selector dropdown
- `KartuKendaliDialog` — grid kartu per siswa dengan status tepat/qadha/tidak per waktu sholat + dhuha/istighosah + tombol Cetak
- Toggle Desktop/Mobile viewport

**Data Demo:**
- 237 siswa, 8 kelas: XI TJKT, XI TKRO 1-3, XII TJKT, XII TKRO 1-3
- Random jurnal 30 hari
- Status sholat: tepat/qadha/tidak
- Dhuha & Istighosah: boolean

### Fase 4 — Portal Guru/Admin ✅ (Data Demo)

**Komponen:**
- `PortalWorkspace` — workspace overlay dengan login NIS + PIN (simulasi)
- `PortalGuruDashboard` — tabel daftar siswa per kelas, lengkap dengan ringkasan ibadah
- Tombol **Ekspor Laporan (CSV)** — unduh data per kelas via `exportCsv()`
- Tombol **Kartu Kendali** — buka `KartuKendaliDialog`

---

## 4. Fitur Detail

### 4.1 Jurnal Sholat Harian
- Catat status per waktu sholat: Subuh, Dzuhur, Ashar, Maghrib, Isya
- Status: Tepat Waktu, Qadha, Tidak
- Dhuha & Istighosah (boolean)
- Dzuhur/Ashar sekolah bisa dikunci setelah diinput guru

### 4.2 Verifikasi Orang Tua
- Konfirmasi 1-klik untuk jurnal ibadah di rumah
- Ringkasan kepatuhan bulanan
- Status pending verification

### 4.3 Input Guru/Admin
- Checklist sholat sekolah per kelas
- Penilaian ngaji dengan grade dan catatan
- Ekspor data dan laporan (CSV sudah implementasi)

### 4.4 Muslim Utilities
- **Jadwal Sholat** (via AlAdhan API, fallback Sumobito/Jombang)
- **Al-Quran Digital** (via EQuran.id API v2, 114 surat + tafsir + audio)
- **Arah Kiblat** (via AlAdhan API + sensor compass)
- Font selector Arab: Almarai, Amiri, Noto Naskh Arabic
- Roadmap: tasbih digital, doa harian/hadits, adhan audio

---

## 5. Arsitektur Teknis

### Stack
| Layer | Teknologi |
|-------|-----------|
| Frontend | React 18, TypeScript |
| Build | Vite |
| Styling | Tailwind CSS 3 |
| Animasi | framer-motion |
| Ikon | lucide-react |
| Ikon Aplikasi | `sikpi.png` (sakura — perlu diupload ke `public/`) |

### Struktur Proyek
```
root/
├── public/             # Static assets (logo, favicon)
├── src/
│   ├── components/     # React components
│   │   ├── PosterLanding.tsx       # Main landing page
│   │   ├── DashboardDialog.tsx     # Dashboard container
│   │   ├── StudentDashboard.tsx    # Student dashboard view
│   │   ├── ClassDashboard.tsx      # Class dashboard view
│   │   ├── KartuKendaliDialog.tsx  # Kartu kendali grid + cetak
│   │   ├── PortalWorkspace.tsx     # Portal Guru overlay
│   │   ├── PortalGuruDashboard.tsx # Guru dashboard
│   │   ├── MuslimUtilitiesDialog.tsx # Muslim utilities 3-tab
│   │   ├── QuranPanel.tsx          # Al-Quran reader
│   │   ├── QuranDetailView.tsx     # Ayat detail view
│   │   ├── LoginPortalButton.tsx   # Login portal dropdown
│   │   └── ...                     # UI components
│   ├── data/
│   │   ├── demo.ts                 # 237 siswa, 30 hari jurnal
│   │   └── students.ts             # Class rosters
│   ├── utils/
│   │   └── export.ts               # CSV export utility
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── docs/superpowers/specs/         # Design specifications
└── dist/                           # Build output (deploy target)
```

### Deploy
- **Platform:** Anyclaw Store REST API
- **App ID:** `si-kpi-ypm14`
- **URL:** `https://si-kpi-ypm14.anyclaw.store/`
- **Proses:** `npm run build` → ZIP `dist/` → base64 → POST ke API

---

## 6. User Flow

```
[Landing Page]
    │
    ├── [Kontak] → Popup kontak (Pak Siamin, Bu Diyah, Pak Kholikun)
    │
    ├── [Muslim Utilities] → Dialog 3 tab:
    │   ├── Jadwal Sholat (live via AlAdhan)
    │   ├── Al-Quran (via EQuran.id API)
    │   └── Arah Kiblat (kompas + GPS)
    │
    ├── [Dashboard] → Dialog tab Saya/Kelas
    │   ├── Tab Saya: streak, stats, kalender, tabel mingguan
    │   └── Tab Kelas: rata-rata, bar chart, ranking
    │
    └── [Login] → Dropdown portal:
        ├── Portal Siswa (NIS + PIN) → Dashboard pribadi 🔜
        ├── Portal Orang Tua 🔜
        └── Portal Guru/Admin → PortalWorkspace
              ├── Ekspor CSV
              └── Kartu Kendali (grid + cetak)
```

---

## 7. Status Terkini

| Fitur | Status | Catatan |
|-------|--------|---------|
| Landing Page | ✅ Selesai | Nav: Beranda, Kontak saja |
| Header 1 Baris | ✅ Selesai | Logo + nav + buttons flex-nowrap |
| Kontak Popup | ✅ Selesai | 3 kontak guru |
| Muslim Utilities | ✅ Selesai | Jadwal sholat, Quran, Kiblat |
| Font Selector Arab | ✅ Selesai | Almarai, Amiri, Noto Naskh |
| Dashboard Siswa | ✅ Selesai | Streak, stats, kalender, tabel |
| Dashboard Kelas | ✅ Selesai | Rata-rata, chart, ranking |
| Dashboard Toggle Desktop/Mobile | ✅ Selesai | 1400px vs responsive |
| Portal Guru | ✅ Selesai | Login NIS+PIN, workspace |
| Ekspor CSV | ✅ Selesai | Per kelas |
| Kartu Kendali | ✅ Selesai | Grid + cetak |
| Data Demo 237 Siswa | ✅ Selesai | 8 kelas, 30 hari random |
| Logo `sikpi.png` | ⏳ Blocked | Perlu diupload manual ke `public/` |
| Firebase Auth | 🔜 Rencana | Untuk real auth & database |
| Portal Siswa (Live) | 🔜 Rencana | Fase 1 |
| Portal Orang Tua | 🔜 Rencana | Fase 2 |
| Dashboard Guru (Live) | 🔜 Rencana | Fase backend |

---

## 8. Akses Demo

| Portal | Akses | Data |
|--------|-------|------|
| Dashboard | Klik tombol "Dashboard" di header | Demo 237 siswa |
| Portal Guru | Login: NIS `12345`, PIN `12345` | Demo data per kelas |
| Dashboard Desktop | Toggle "Desktop" di kanan atas dialog | Viewport 1400px |
| Dashboard Mobile | Toggle "Mobile" | Responsive/full-width |
| Ekspor CSV | Tombol "Ekspor Laporan" di portal Guru | Download per kelas |
| Kartu Kendali | Tombol "Kartu Kendali" di portal Guru | Grid + Cetak |

---

## 9. Catatan Teknis

### Build & Deploy
```bash
npm run build          # tsc --noEmit + vite build
npm run dev -- --host 0.0.0.0   # dev server
```

### API Eksternal (Sudah Terintegrasi)
- **Jadwal Sholat:** AlAdhan Prayer Times API
- **Al-Quran:** EQuran.id API v2 (surat, ayat, tafsir, audio)
- **Arah Kiblat:** AlAdhan Qibla Direction API + great-circle bearing

### Font Eksternal
- **Almarai** (300, 400, 700, 800) — default
- **Amiri** — klasik mushaf
- **Noto Naskh Arabic** — balanced
- **Instrument Serif** — italic accent

### Warna Utama
| Token | Value | Penggunaan |
|-------|-------|-----------|
| Global bg | `#020806` / `#030F0B` | Background halaman |
| Hero/card surface | `#061A13` | Container hero |
| About card | `#0B1712` | Card tentang |
| Feature card | `#102018` / `#14251C` | Card fitur |
| Primary text | `#E1E0CC` | Teks utama |
| Accent | `#DEDBC8` | Aksen krem |
| Gold gradient | `from-[#F7E7B5] to-[#C8A95B]` | Tombol Muslim Utilities |

---

## 10. Glossary

| Istilah | Arti |
|---------|------|
| SI-KPI | Sistem Informasi Kecakapan Penetapan Ibadah |
| Mutaba'ah | Monitoring/evaluasi ibadah harian |
| KPI | Kecakapan Penetapan Ibadah (bukan Key Performance Indicator) |
| Qadha | Sholat yang dikerjakan di luar waktu (mengganti) |
| YPM | Yayasan Pendidikan Ma'arif |
