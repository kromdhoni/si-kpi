# Tahap 3 — Upgrade Tampilan & UX SI-KPI (Mobile-First, Identitas SMK YPM 14 Dipertahankan)

**Status:** Draft untuk persetujuan user
**Tanggal:** 2026-12-19
**Tahap:** 3 dari 3 (keamanan → sistem nyata → tampilan)
**Skill:** ui-ux-pro-max (arahan desain) + brainstorming (gate persetujuan)

---

## 1. Tujuan & Kenapa

Tahap 1 sudah membuat sistem aman dan benar. Tahap 3 meng-upgrade **lapisan visual & pengalaman pakai** agar SI-KPI terasa sebagai produk resmi sekolah yang modern, tenang, dan nyaman dipakai dari HP — **tanpa meninggalkan identitas SMK YPM 14 Sumobito**.

Identitas yang dijaga (tidak boleh hilang/berubah arah):
- Logo sekolah & nama **SMK YPM 14 Sumobito**
- Palet **hijau zamrud gelap + emas/krem**
- Ayat **QS. Adz-Dzariyat: 56**, foto sekolah, 4 karakter sekolah, 3 kontak guru agama
- Font **Almarai** (tubuh/UI), **Amiri / Noto Naskh** (Arab), aksen **Instrument Serif italic**, **Cinzel Decorative** untuk wordmark SI-KPI
- Akses Muslim Utilities (Al-Quran, jadwal sholat, kiblat) & portal berbahasa Indonesia

**I think** upgrade ini terutama untuk siswa & orang tua yang membuka dari HP, plus guru yang memakai dashboard dari laptop.

## 2. Temuan Recon (kondisi sekarang)

Landing saat ini berupa "poster" hijau gelap berbingkai emas dengan hero terpusat (judul Cinzel 17vw), 3 section (Hero, Tentang, Fitur + bar quote), dan semua fitur di dalam dialog.

Temuan konkret dari inspeksi kode + screenshot (1440×900 & 390×844):
1. **NaN% di Dashboard** — `StudentDashboard` menghitung persentase dari `jurnal` kosong (Firestore belum punya jurnal) → tampil `NaN%` di 3 kartu statistik. Tidak ada empty state.
2. **DashboardDialog tidak bisa ditutup dengan Esc** (tidak ada key handler); dialog lain (LoginDialog, PortalWorkspace, Materi) juga tidak punya focus trap / restore focus / scroll lock seragam.
3. **Header mobile**: tombol "Muslim Utilities" & "Dashboard" jadi ikon tanpa teks (`hidden sm:inline`) **tanpa aria-label** → tombol tak bernama untuk screen reader; menu hamburger hanya berisi Beranda/Materi/Kontak, 2 tombol tersebut tidak masuk drawer; jarak antar tombol `gap-0.5` (~2px) < 8px.
4. **Hero memakan 1 layar penuh di HP** dan judul 17vw; pesan produk + aksi baru terlihat setelah scroll. Kontras teks sekunder `text-primary/50–60` di permukaan hijau berisiko < 4.5:1.
5. **Materi**: kartu memakai blok gelap kosong + ikon buku besar; badge memakai emoji (📘 🕌) padahal ikon lain konsisten lucide-react.
6. **Portal Siswa**: form jurnal memakai `<select>` native dan checkbox default browser (kotak putih polos) → terlihat belum selesai; checkbox Dhuha/Istighosah tidak seragam dengan identitas.
7. **Muslim Utilities**: kartu kiri tab Jadwal Sholat punya ruang kosong besar di bawah konten.
8. **Landing tidak punya footer**; akses 3 portal tersembunyi di dropdown Login padahal itu 3 fitur utama.
9. **Frame bersarang**: body → kartu luar rounded 2rem border emas → kartu hero rounded + border emas → kartu tentang → kartu fitur; noise overlay 12% + noise lagi di hero 45% → berat & ramai.

## 3. Arahan ui-ux-pro-max (yang dipakai / ditolak)

Dijalankan: `--design-system` (2 query) + domain `ux`, `style`, `color`, `typography`, `product`, stack `html-tailwind` & `react`.

- **Ditolak (tidak cocok dengan identitas):** rekomendasi generik `--design-system` (slate `#1E293B` + hijau `#22C55E` + Fira Code) dan palet light `#FAFAF9` + Montserrat/Cormorant. Itu akan menghapus identitas sekolah. Juga tidak ditemukan match di `landing.csv` untuk "education school platform" → pakai panduan umum + data UX yang cocok.
- **Dipakai (terverifikasi relevan):**
  - Pattern "Real-Time / Operations": trust signals, status colors (green/amber/red), data-dense tapi scannable → untuk area dashboard.
  - UX: **Empty States** (tampilkan pesan + aksi, bukan kosong/NaN), **Focus States** (ring 2px kontras ≥3:1 di semua kontrol termasuk dalam modal), **Keyboard Navigation / focus trap modal + return focus**, **Focusable Error Summary + error `role="alert"` + label form**, **Touch Target & Touch Spacing** (target besar + jarak ≥8px), **Motion Sensitivity** (hormati `prefers-reduced-motion`, tanpa scroll-jacking), **Active State** navigasi.
  - Stack html-tailwind: **mobile-first** (default mobile + md:/lg:), gambar `w-full`, `line-clamp` untuk teks panjang, hindari lebar tetap.
  - Stack react: focus trap + return focus untuk dialog, `aria-live` untuk update dinamis, submit via `<form onSubmit>`.
  - Tipografi Arab: "Arabic Elegant" (Noto Naskh Arabic) — sudah ada di aplikasi; keluarga font tetap yang lama (tidak menambah font baru).

## 4. Pendekatan yang Dipertimbangkan

| Pendekatan | Isi | Trade-off | Putusan |
|---|---|---|---|
| **A. Polish poster yang ada** | Pertahankan layout & frame, perbaiki kontras/touch target/NaN saja | Cepat, risiko rendah, tapi kesan "poster" dan masalah struktur (hero penuh, akses portal tersembunyi, frame bersarang) tetap | Ditolak sebagai tujuan akhir |
| **B. Emerald Editorial — mobile-first** | Identitas hijau-emas + logo + ayat + Almarai/Cinzel tetap; kurangi frame bersarang; header sticky + drawer lengkap; hero ringkas dengan pratinjau produk; section Portal Cepat, Tentang (grid 2×2 di HP), Fitur, footer; sistem dialog & komponen seragam; empty/error/loading state; a11y (Esc, focus trap, label, 44px) | Menyentuh hampir semua komponen UI; butuh QA menyeluruh | **DIPILIH** |
| **C. Redesign total (light/putih)** | Ganti ke tema terang institusional, font baru, layout baru | Meninggalkan identitas hijau-emas yang diminta dipertahankan; risiko persepsi "bukan SI-KPI lagi" | Ditolak |

**Yang dipilih: B — "Emerald Editorial"**, mobile-first, identitas hijau–emas dipertahankan.

## 5. Desain (spesifikasi yang akan dibangun)

### 5.1 Token & Gaya
Palet (dipertahankan, dirapikan peran semantiknya):
- `ink #020806`, `body #030F0B`, `hero #04150F`, `surface #0B1F18`, `surface-elevated #0F2A21`, `surface-dark #071812`, `line` = `rgba(200,169,91,0.22)` (border kartu), `line-strong rgba(200,169,91,0.55)`
- Teks: `primary #EFEDDC` (utama), `muted #B9BFAE` (≈ 4.5:1 di atas surface; ganti pola `text-primary/50–60`), `gold #C8A95B`, `gold-bright #F3E3B3`, `on-gold #062017`, `success #7FCB8F`, `error #FCA5A5`, `warning #E9C46A`, `info #8FD3E8`
- Gaya: kartu radius 1rem (mobile) → 1.5rem (desktop), border hairline emas, tanpa glow berlebih; latar bertekstur sangat halus (<6% noise) + motif geometris islami samar (CSS/SVG opacity rendah) hanya di hero/footer.
- Tombol: `.btn-primary` (gradient gold-bright→gold, teks on-gold), `.btn-secondary` (outline emas, hover `bg-gold/10`), `.btn-ghost` (teks primary/80), `.icon-btn` (44×44). Semua `min-h-11`, `rounded-full`, transisi 150–200ms, focus-visible ring 2px gold offset 2px.
- Input: `.field` bg surface-dark, border gold/25, radius 0.75rem, min-h-12, label di atas (bukan placeholder-only), error inline `aria-describedby`.

Skala tipografi:
- Wordmark SI-KPI: Cinzel Decorative `clamp(3rem, 9vw, 6.25rem)` (tidak lagi 17vw/11.5rem)
- Judul section: Almarai 800 `text-2xl sm:text-3xl lg:text-4xl`; aksen italic Instrument Serif emas
- Eyebrow: 11–12px uppercase `tracking-[0.28em]` emas
- Body: `text-[15px] sm:text-base lg:text-lg` leading-relaxed; tidak ada teks informatif di bawah 13px
- Ritme spasi: basis 4/8px; section `py-12 md:py-20`; gap grid `gap-4 md:gap-6`; card `p-5 md:p-6`

Motion: framer-motion hanya untuk entrance halus (fade/slide ≤ 300ms) & dialog; tanpa parallax/scroll-jacking; `prefers-reduced-motion` → semua instan.

### 5.2 Landing (PosterLanding) — struktur baru
- **Header sticky** (`SiteHeader`): `bg-ink/85 backdrop-blur-xl border-b border-line`, tinggi 64/72px. Logo 40px + "SMK YPM 14 / Sumobito". Nav desktop: Beranda, Tentang, Fitur, Materi (button), Kontak (button) dengan state aktif/hover. Kanan desktop: Muslim Utilities (pill outline emas + ikon), Dashboard (ghost), **Login** (pill krem). Mobile: logo + tombol **Masuk** + hamburger 44×44 (`aria-expanded`, `aria-controls`). Drawer mobile: semua nav + Muslim Utilities + Dashboard + 3 pintu portal berlabel+deskripsi; Esc/klik luar menutup.
- **Hero (`#beranda`)**: full-bleed dalam `max-w-7xl`, latar foto sekolah + overlay zamrud (dari kiri 95% → kanan 65%) + teks kiri / pratinjau kanan di desktop; di HP satu kolom. Isi: badge ayat (القرآن · QS. Adz-Dzariyat: 56), wordmark SI-KPI, subjudul "Mutaba'ah Digital SMK YPM 14 Sumobito", paragraf ringkas, CTA utama "Mulai Pantau Ibadah" → `#fitur`, CTA sekunder "Masuk Portal" → `#portal`. Pratinjau produk (statis): kartu "Jurnal Hari Ini" (5 sholat + Dhuha/Istighosah dengan penanda tepat) dan kartu kecil "Mingguan"; di mobile ditampilkan ringkas di bawah CTA.
- **Portal Cepat (`#portal`)**: 3 kartu (Portal Siswa, Portal Orang Tua, Portal Guru/Admin) — ikon, judul, deskripsi, tombol "Masuk" → membuka `LoginDialog` peran terkait. 1 kolom di HP, 3 kolom di `md+`.
- **Tentang (`#tentang`)**: eyebrow + judul + paragraf yang ada; 4 karakter dalam grid `grid-cols-2 lg:grid-cols-4` (di HP 2×2, bukan menumpuk 4 tinggi), tiap kartu ikon emas + judul + teks; teks tetap.
- **Fitur (`#fitur`)**: eyebrow + judul (teks tetap); grid `sm:grid-cols-2 xl:grid-cols-4`; kartu baru: ikon kotak emas di kiri atas (bukan lingkaran 96px), judul, deskripsi, 3 checklist, tombol outline emas → membuka portal/utilitas yang sama. Hover: naik halus + border emas (dimatikan saat reduced motion).
- **Quote + Footer**: band quote emas yang ada dipertahankan sebagai CTA penutup; footer 3 kolom (brand + deskripsi, Navigasi, Layanan/Portal + Kontak) + bar bawah "© 2026 SI-KPI · SMK YPM 14 Sumobito". Semua tautan berfungsi.
- **Kontak**: modal baru yang memakai `Modal` bersama (data 3 kontak tetap).

### 5.3 Sistem Dialog & Komponen (baru: `src/components/ui/`)
- `Modal` / `useModalA11y`: backdrop blur, panel tengah di `sm+` dan **bottom-sheet** (`rounded-t-3xl`, max-h 92dvh) di HP; **Esc menutup**, klik backdrop menutup, **focus trap** + fokus awal + **restore focus**, scroll lock, `role="dialog"`, `aria-modal`, `aria-labelledby`. Semua dialog memakainya: Login, Dashboard, Materi, Muslim Utilities, Kontak, PortalWorkspace, KartuKendali, KelolaMateri.
- `EmptyState` (ikon + judul + deskripsi + aksi opsional) untuk data kosong.
- `SectionHeading` (eyebrow + judul + aksen italic) agar ritme seragam.
- Utilitas kelas di `index.css` (`@layer components`): `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.icon-btn`, `.card`, `.card-hover`, `.eyebrow`, `.field`, `.field-label`, `.chip`.

### 5.4 Dialog & Alur — perubahan per komponen
- **LoginDialog**: ikon peran + judul + deskripsi peran, identitas kecil sekolah, label eksplisit, `inputMode="numeric"`, `autoComplete`, tombol lihat/sembunyikan PIN, error `role="alert"` kontras, tombol loading ("Memproses…") disabled saat submit. Logika auth tidak berubah.
- **LoginPortalButton**: trigger tetap; dropdown dirapikan dengan token baru (teks deskripsi `text-muted` ≥4.5:1), item 3 portal tetap; bisa dibuka dari luar (prop `openPortal`/callback) agar Portal Cepat & Fitur memicu dialog yang sama.
- **DashboardDialog**: pakai `Modal` (Esc/focus trap); tab Saya/Kelas jadi segmented control; toggle Desktop/Mobile tetap ada; empty state & skeleton rapi.
- **StudentDashboard**: jika `total === 0` → kartu statistik "—" + `EmptyState` "Belum ada jurnal" (tidak ada NaN); jika ada data, tampilan sama dengan token baru; kalender & tabel mingguan dirapikan.
- **ClassDashboard**: audit pembagian nol; empty state; chart/ranking dirapikan (warna tetap).
- **MateriPage**: full-screen sheet di HP, modal lebar di desktop; kartu sampul baru (gradient emerald + motif + ikon kategori emas, bukan blok gelap kosong); badge kategori pakai ikon lucide (bukan emoji); filter chip `aria-pressed`; empty state pencarian; detail materi ikut token.
- **MuslimUtilitiesDialog**: tab jadi segmented control ramah HP; tab Jadwal Sholat kartu kiri diisi rapi (lokasi, tanggal, sholat berikutnya) tanpa ruang kosong besar; panel lain (Al-Quran, Kiblat) hanya penyesuaian token & responsif — logika API tidak disentuh.
- **PortalWorkspace**:
  - Shell: header + tombol keluar/tutup memakai token; mobile bottom-sheet.
  - **Portal Siswa**: kartu sambutan; form "Jurnal Hari Ini" — select bergaya `.field`, Dhuha & Istighosah jadi **kartu centang** (checkbox asli tersembunyi visual, label + ikon centang) yang bisa diklik di HP; tombol "Simpan Jurnal" `btn-primary`; kartu statistik & riwayat memakai token; logout tombol ghost bahaya dengan konfirmasi tetap seperti ada.
  - **Portal Orang Tua** (jika ada tampilan): samakan token, tidak mengubah logika.
  - **Portal Guru/Admin**: tab & toolbar dirapikan; daftar siswa: tabel di `md+`, **kartu di HP** (tidak scroll horizontal paksa); tombol aksi (Kartu Kendali, Kelola Materi, Ekspor) konsisten; pencarian/aksi tetap berfungsi.
  - **KartuKendaliDialog & KelolaMateriDialog**: token baru + Modal; mode cetak tetap.
- **Semua ikon**: lucide-react saja; dekoratif `aria-hidden`, tombol ikon punya `aria-label`; semua tombol ikon ≥44px.

### 5.5 Aksesibilitas & Responsif (kriteria lulus)
- Fokus terlihat di semua kontrol (outline emas 2px, offset 2px) termasuk di dalam dialog.
- Semua tombol ikon punya nama aksesibel; ikon dekoratif `aria-hidden`.
- Dialog: Esc menutup, fokus terperangkap, fokus kembali ke pemicu, scroll terkunci.
- Kontras teks utama ≥ 7:1, teks sekunder ≥ 4.5:1 di permukaan kartu/hero.
- Target sentuh ≥ 44px; jarak antar target utama ≥ 8px.
- Tanpa overflow horizontal di 360/375/390px; diuji 390×844 & 1440×900 (plus 768).
- `prefers-reduced-motion`: semua animasi instan.
- Form: label eksplisit, error diumumkan (`role="alert"`), status loading jelas.

## 6. Non-Goals / Anti-Goals
- **Tidak** mengubah Firestore rules, Auth, data akun, API eksternal (AlAdhan, EQuran.id), skema data, atau logika bisnis.
- **Tidak** menambah fitur Tahap 2 (verifikasi ortu nyata, input guru real-time, dll.).
- **Tidak** mengganti font keluarga, logo, palet hijau–emas, atau teks identitas sekolah.
- **Tidak** menambah dependency baru (tetap React 18 + TS + Tailwind 3 + framer-motion + lucide-react).
- **Tidak** menambah gambar/foto baru yang butuh aset eksternal; aset yang ada (`school-logo.png`, `school-front.jpeg`, `dhuha-activity.jpeg`) dipakai.
- **Anti-goal:** tampilan terasa seperti template SaaS generik / kehilangan nuansa sekolah Islam; atau "cantik" tapi ada fitur yang rusak.

## 7. File yang Akan Disentuh (perkiraan)
Baru: `src/components/ui/Modal.tsx` (+ `useModalA11y`), `src/components/ui/EmptyState.tsx`, `src/components/SiteHeader.tsx`, `src/components/HeroPreview.tsx` (opsional), `design-system/si-kpi/MASTER.md`, `docs/...`.
Ubah: `tailwind.config.js`, `src/index.css`, `index.html` (theme-color), `src/components/PosterLanding.tsx`, `LoginPortalButton.tsx`, `LoginDialog.tsx`, `DashboardDialog.tsx`, `StudentDashboard.tsx`, `ClassDashboard.tsx`, `MateriPage.tsx`, `MuslimUtilitiesDialog.tsx`, `PortalWorkspace.tsx`, `KartuKendaliDialog.tsx`, `KelolaMateriDialog.tsx`.
Tidak disentuh: `src/context/AuthContext.tsx`, `src/firebase.ts`, `src/utils/firestore.ts` (kecuali bug murni yang menghalangi UI — dilaporkan dulu), `firestore.rules`, script Firebase.

## 8. Verifikasi
- `npm run build` → exit 0 (tsc `--noEmit` + vite build).
- Script Playwright baru (`scripts/verify-ui.mjs`, memakai `.verify-test.json` yang gitignored): dijalankan terhadap `vite preview` lokal:
  1. Landing 1440×900 & 390×844: tidak ada console error / pageerror; `scrollWidth <= innerWidth` di 375 & 390.
  2. Header mobile: drawer buka/tutup; tombol tak bernama = 0 (semua tombol punya accessible name).
  3. Semua dialog (Dashboard, Login, Muslim Utilities, Materi, Kontak, Portal) buka/tutup via Esc; fokus kembali ke pemicu.
  4. Dashboard: teks `NaN` tidak muncul; `role=dialog` hilang setelah Esc.
  5. Login siswa (`NIS`/`PIN` dari `.verify-test.json`) → portal terbuka, nama tampil.
  6. Portal guru (via `9000` + PIN dari env saat verifikasi manual, bila tersedia) → dashboard guru terbuka.
  7. Audit kasar target sentuh kontrol utama di 390px (≥44px) dan kontras token kunci.
- Screenshot sebelum/sesudah (desktop + mobile) disimpan untuk laporan akhir.
- Review visual manual pada 390px (HP kecil) & 1440px.

## 9. Risiko & Mitigasi
- **Regresi fungsi di PortalWorkspace (1237 baris)** → perubahan dibatasi pada markup/kelas; logika handler & query tidak diubah; verifikasi login siswa + buka portal + simpan jurnal (jika aman di data uji) / minimal render tanpa error.
- **Perubahan `index.css` global memengaruhi semua komponen** → tambah utilitas di `@layer components`, tidak menghapus kelas lama sampai semua pemakai dimigrasi.
- **Focus trap bentrok dengan framer-motion AnimatePresence** → hook menunggu elemen panel muncul, mendengarkan keydown di document saat open, mengembalikan fokus setelah close.
- **Ukuran diff besar** → dikerjakan per-task berurutan dengan commit per task di branch `tahap-3-upgrade-tampilan`, ledger `.superpowers/sdd/tahap-3-upgrade-tampilan/progress.md`.
- **`verify-siswa.mjs` menunjuk produksi** → verifikasi UI memakai server preview lokal dulu; deploy/push dilakukan terpisah di akhir (normal push ke `main`).

## 10. Yang Masih Terbuka untuk Builder
- Nilai persis spacing/ukuran mengikuti token di §5.1.
- Konten pratinjau hero statis (bukan data Firestore).
- Memilih apakah `Modal` menggantikan markup tiap dialog sekaligus atau bertahap (rekomendasi: komponen `Modal` dipakai untuk Login/Kontak/Materi/Dashboard dulu, lalu PortalWorkspace/KartuKendali/KelolaMateri).
- Nama file `SiteHeader.tsx` dsb. boleh disesuaikan selama konsisten.
