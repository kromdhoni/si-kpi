# Tahap 3: Upgrade Tampilan & UX (Emerald Editorial) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade tampilan dan pengalaman pakai SI-KPI menjadi mobile-first, konsisten, dan aksesibel, tanpa meninggalkan identitas SMK YPM 14 Sumobito (hijau–emas, logo, Almarai/Cinzel/Instrument Serif, Amiri/Noto Naskh).

**Architecture:** Tambah lapisan design token + kelas komponen di Tailwind/CSS, satu primitif dialog (`Modal`) dengan Esc/focus-trap/scroll-lock, lalu refactor bertahap komponen landing → dialog → dashboard → portal. Logika auth, Firestore, API, dan rules tidak disentuh.

**Tech Stack:** React 18 + TypeScript + Vite + Tailwind 3 + framer-motion + lucide-react + Playwright (verifikasi). Tanpa dependency baru.

**Spec:** `docs/superpowers/specs/2026-12-19-tahap-3-upgrade-tampilan-design.md`
**Design system:** `design-system/si-kpi/MASTER.md`

## Global Constraints

- Identitas sekolah wajib dipertahankan: logo `public/school-logo.png`, nama **SMK YPM 14 Sumobito**, palet hijau zamrud–emas, ayat QS. Adz-Dzariyat: 56, font Almarai/Cinzel Decorative/Instrument Serif/Amiri/Noto Naskh Arabic, teks identitas yang sudah ada.
- Ikon hanya `lucide-react`; ikon dekoratif `aria-hidden="true"`; tombol ikon wajib `aria-label` dan ≥44×44px.
- Target sentuh ≥44px (`min-h-11`), jarak antar kontrol utama ≥8px.
- Fokus terlihat: outline emas 2px, offset 2px, di semua kontrol termasuk dalam dialog.
- Dialog: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, Esc menutup, focus trap + restore focus, scroll lock, klik backdrop menutup.
- Mobile-first: kelas dasar untuk HP, `sm:`/`md:`/`lg:` untuk layar lebih besar; tanpa overflow horizontal di 360–390px.
- `prefers-reduced-motion`: semua animasi/transisi instan.
- **Jangan ubah:** `src/context/AuthContext.tsx`, `src/firebase.ts`, `src/utils/firestore.ts`, `firestore.rules`, `src/utils/export.ts`, `src/utils/materials.ts`, skema data, API eksternal (myquran, equran.id), PIN/NIS/kredensial.
- **Jangan commit:** `.verify-test.json`, `service-account.json`, `*.xlsx`, `payload.json`, `dist.zip`, screenshot verifikasi.
- Branch: `tahap-3-upgrade-tampilan`. Git: `& "C:\Program Files\Git\bin\git.exe"`. Build: `npm run build` (harus exit 0).
- Tidak ada unit-test framework → gate tiap task = `npm run build` + verifikasi Playwright/inspeksi sesuai task, dicatat di `.superpowers/sdd/tahap-3-upgrade-tampilan/progress.md`.
- Token warna: `ink #020806`, `body #030F0B`, `hero #04150F`, `surface #0B1F18`, `surface-elevated #0F2A21`, `surface-dark #071812`, `line rgba(200,169,91,0.22)`, `line-strong rgba(200,169,91,0.55)`, `primary #EFEDDC`, `muted #B9BFAE`, `gold #C8A95B`, `gold-bright #F3E3B3`, `on-gold #062017`, `success #7FCB8F`, `warning #E9C46A`, `error #FCA5A5`, `info #8FD3E8`. Alias lama (`body-bg`, `bg-hero`, `bg-wrap`, `surface.card`, `gold.light/dark`, dll.) tetap dipertahankan agar komponen yang belum dimigrasi tidak rusak.
- Jangan pakai `text-primary/50–60` untuk teks informatif → ganti `text-muted` (≥4.5:1 di `surface`).

## Review Focus

- **Dashboard dengan jurnal kosong / siswa tanpa jurnal** → tidak boleh ada `NaN%`; kartu menampilkan `—` + empty state. Dikunci Task 5.
- **Kelas tanpa siswa atau semua tanpa jurnal** (ClassDashboard, ClassDashboard di DashboardDialog) → tidak boleh `NaN%`/`0/0`; empty state tampil. Dikunci Task 5.
- **Nested dialog** (Kartu Kendali / Kelola Materi dibuka di atas Portal Guru; LoginDialog di atas landing) → Esc hanya menutup dialog teratas, scroll body tetap terkunci sampai dialog terakhir tertutup, fokus kembali ke pemicu. Dikunci Task 2 (stack) + Task 4 + Task 7.
- **Login siswa dengan kredensial `.verify-test.json`** → portal tetap terbuka setelah refactor login (state `loginRole` pindah ke `PosterLanding`). Dikunci Task 4 + Task 8.
- **Guru mengisi jurnal/klik tombol di HP 390px** → kontrol di kartu mobile memanggil handler yang sama (`updateStudent`, `saveStudent`) dan tabel desktop tetap `hidden md:block`. Dikunci Task 7 + Task 8.

---

### Task 0: Commit dokumen desain (gate brainstorming)

- [ ] **Step 1: Commit spec, MASTER, dan plan ini by path di branch `tahap-3-upgrade-tampilan`.**

```powershell
& "C:\Program Files\Git\bin\git.exe" add "design-system/si-kpi/MASTER.md" "docs/superpowers/specs/2026-12-19-tahap-3-upgrade-tampilan-design.md" "docs/superpowers/plans/2026-12-19-tahap-3-upgrade-tampilan.md"
& "C:\Program Files\Git\bin\git.exe" commit -m "docs: design + plan Tahap 3 - upgrade tampilan mobile-first"
```

### Task 1: Token warna, kelas komponen, dan basis CSS

**Files:**
- Modify: `tailwind.config.js`
- Modify: `src/index.css`
- Modify: `index.html` (theme-color `#030F0B`)

**Interfaces:**
- Produces kelas: `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-danger`, `.icon-btn`, `.card`, `.card-hover`, `.eyebrow`, `.field`, `.field-label`, `.chip`, `.chip-active`, `.segmented`, `.segmented-item`, `.segmented-item-active`.
- Produces warna Tailwind: `muted`, `line` (+ `line-strong` via arbitrary `border-line-strong`? gunakan `border-gold/55`), `warning`, `info`, `hero`, `surface.elevated/dark`, `gold.bright`, `on-gold`; alias lama tetap.
- Produces font: `font-sans` = Almarai.

- [ ] **Step 1:** Tambahkan token baru di `tailwind.config.js` sesuai Global Constraints; pertahankan semua kunci lama. Tambah `fontFamily.sans: ['Almarai', ...]`.
- [ ] **Step 2:** Di `src/index.css`, ganti `:root color/background` ke token baru, turunkan noise global (`.bg-noise` dipakai opacity rendah di komponen), tambah `html { scroll-padding-top: 5.5rem }`, `body { background: linear-gradient(180deg,#030F0B 0%,#020806 55%,#010403 100%) }`, fokus global `outline: 2px solid #C8A95B; outline-offset: 2px` untuk `:focus-visible` pada `button, a, input, select, textarea, [tabindex]`.
- [ ] **Step 3:** Tambah `@layer components` berisi kelas tombol/kartu/field/segmented/chip dengan nilai dari §5.1 spec; `btn-primary` gradient `gold-bright→gold`, `min-h-11 rounded-full px-5 font-bold text-on-gold`; `btn-secondary` outline `gold/55`; `btn-ghost`; `btn-danger` outline `error/40`; `icon-btn` `h-11 w-11`; `card` `rounded-2xl border border-gold/20 bg-surface md:rounded-3xl`; `field` `min-h-12 w-full rounded-xl border border-gold/25 bg-surface-dark px-4 text-primary placeholder:text-muted/60 focus:border-gold`; `segmented` container `inline-flex rounded-full border border-gold/20 bg-surface-dark p-1`; `segmented-item` `min-h-10 rounded-full px-4 text-sm font-bold text-muted`; `segmented-item-active` `bg-gold text-on-gold`.
- [ ] **Step 4:** Update `index.html` theme-color ke `#030F0B`.
- [ ] **Step 5: Verifikasi** `npm run build` → exit 0. Commit.

### Task 2: Primitif UI (`Modal`, `EmptyState`, `SectionHeading`) + data portal

**Files:**
- Create: `src/components/ui/Modal.tsx`
- Create: `src/components/ui/EmptyState.tsx`
- Create: `src/components/ui/SectionHeading.tsx`
- Create: `src/data/portals.ts`
- Modify: `src/components/LoginPortalButton.tsx` (pakai tipe dari `data/portals.ts`)

**Interfaces:**
- `Modal`: props `{ open: boolean; onClose: () => void; labelledBy: string; children: ReactNode; maxWidth?: string; panelClassName?: string; zIndex?: number; hideClose?: boolean }`. Perilaku: `useModalA11y` internal, stack module-level `modalStack: symbol[]` (hanya topmost menangani Esc; scroll lock dihitung per stack), simpan `document.activeElement` sebelum buka & restore saat tutup, trap Tab di dalam panel, fokus awal ke panel atau `[data-autofocus]`. Markup: backdrop `fixed inset-0 flex items-end justify-center bg-black/75 p-2 backdrop-blur-sm sm:items-center sm:p-4` + panel `relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-gold/40 bg-surface-elevated text-primary shadow-2xl sm:rounded-3xl` + default `maxWidth='max-w-lg'`.
- `EmptyState`: props `{ icon: LucideIcon; title: string; description?: string; action?: ReactNode; className?: string }` — ikon gold dalam kotak `bg-gold/10`, judul, deskripsi `text-muted`, aksi opsional; `role="status"`.
- `SectionHeading`: props `{ eyebrow: string; title: ReactNode; accent?: ReactNode; description?: ReactNode; align?: 'left' | 'center' }`.
- `src/data/portals.ts`: `export type PortalKey = 'siswa' | 'orang-tua' | 'guru-admin'`; `export const portals: Array<{ key: PortalKey; label: string; description: string; icon: LucideIcon }>` (3 portal, ikon GraduationCap/UsersRound/ShieldCheck, deskripsi sama seperti sekarang); `export const portalTitles: Record<PortalKey, string>`.
- `LoginPortalButton`: props `{ onSelectPortal: (portal: PortalKey) => void; onRequestLogin?: () => void }` — trigger pill `Login` + dropdown 3 portal (tanpa `LoginDialog` internal); item memanggil `onSelectPortal(key)`.

- [ ] **Step 1:** Tulis `Modal.tsx` (termasuk hook `useModalA11y` di file yang sama, tidak di-export kecuali perlu). Pastikan cleanup menghapus listener, mengembalikan overflow body, dan restore fokus.
- [ ] **Step 2:** Tulis `EmptyState.tsx`, `SectionHeading.tsx`, `data/portals.ts`.
- [ ] **Step 3:** Refactor `LoginPortalButton.tsx` agar memakai `portals` dan `onSelectPortal`; hapus state `loginRole` & render `LoginDialog`.
- [ ] **Step 4: Verifikasi** `npm run build` → exit 0 (PosterLanding masih memakai API lama → sesuaikan import tipe `PortalKey` di PosterLanding minimal agar build lolos; perubahan penuh di Task 4).
- [ ] **Step 5:** Commit.

### Task 3: Landing "Emerald Editorial" (header sticky, hero ringkas, portal cepat, tentang, fitur, footer, kontak)

**Files:**
- Create: `src/components/SiteHeader.tsx`
- Create: `src/components/HeroPreview.tsx`
- Create: `src/components/ContactDialog.tsx`
- Rewrite: `src/components/PosterLanding.tsx`

**Interfaces:**
- `SiteHeader` props: `{ onOpenMateri: () => void; onOpenContact: () => void; onOpenUtilities: () => void; onOpenDashboard: () => void; onSelectPortal: (p: PortalKey) => void }` — sticky header, nav desktop (Beranda `#beranda`, Tentang `#tentang`, Fitur `#fitur`, Materi button, Kontak button), kanan desktop: Muslim Utilities (`btn-secondary`), Dashboard (`btn-ghost`), Login (`LoginPortalButton` varian pill krem). Mobile: logo 40px + teks "SMK YPM 14 / Sumobito" + tombol `Masuk` (anchor `#portal`, `.btn-primary min-h-11 px-4 text-sm`) + hamburger 44×44 (`aria-expanded`, `aria-controls="mobile-menu"`, label `Buka menu`/`Tutup menu`). Drawer `id="mobile-menu"`: nav 5 item + Muslim Utilities + Dashboard + 3 portal (label + deskripsi) + tombol Login; Esc & klik tautan menutup; scroll body tidak dikunci (drawer inline di bawah header); fokus kembali ke hamburger saat Esc.
- `HeroPreview` tanpa props (statis): kartu "Jurnal Hari Ini" (Subuh..Isya `Tepat` dengan CheckCircle2, Dhuha & Istighosah aktif) + kartu kecil "Kepatuhan Mingguan 92%" dengan bar; `aria-label="Pratinjau Jurnal Harian"`.
- `ContactDialog` props `{ open: boolean; onClose: () => void }`; data 3 kontak guru agama (nama, role, telepon, link `tel:`); memakai `Modal` `maxWidth="max-w-md"`.
- `PosterLanding`: state `activePortal`, `loginRole`, `isUtilitiesOpen`, `isDashboardOpen`, `isContactOpen`, `isMateriOpen`. `handleSelectPortal(p)` → `setLoginRole(p)`; `LoginDialog` `onSuccess` → `setActivePortal(loginRole); setLoginRole(null)`. Render `<SiteHeader .../>`, `<main>`, `<footer>`, `<PortalWorkspace>`, `<MuslimUtilitiesDialog>`, `<DashboardDialog>`, `<Modal>` untuk Materi (panel `p-0 max-w-4xl`), `<ContactDialog>`, `<LoginDialog>`.
- Section landing: hero `#beranda` (foto `school-front.jpeg` + overlay emerald, kiri teks/kanan `HeroPreview` di `lg:grid-cols-[1.05fr_0.95fr]`; badge القرآن · QS. Adz-Dzariyat: 56; h1 `SI-KPI` `font-display text-[clamp(3rem,9vw,6.25rem)]`; subtitle "Mutaba'ah Digital SMK YPM 14 Sumobito"; paragraf yang ada; CTA `Mulai Pantau Ibadah` → `#fitur`, `Masuk Portal` → `#portal`), `#portal` (3 kartu portal dari `portals`, tombol `Masuk` → `onSelectPortal`), `#tentang` (teks yang ada + 4 prinsip grid `grid-cols-2 lg:grid-cols-4`), `#fitur` (4 fitur dari `features`, ikon kotak emas, 3 checklist, tombol aksi sesuai `portalMap`), band quote (teks quote lama dipertahankan) + footer 3 kolom + bottom bar `© 2026 SI-KPI · SMK YPM 14 Sumobito`.

- [ ] **Step 1:** Tulis `HeroPreview.tsx`, `ContactDialog.tsx`, `SiteHeader.tsx`.
- [ ] **Step 2:** Rewrite `PosterLanding.tsx` merangkai semuanya; pastikan semua teks identitas & kontak tetap.
- [ ] **Step 3: Verifikasi** `npm run build` → exit 0; jalankan preview + Playwright screenshot 1440×900 & 390×844: tidak ada error console, `scrollWidth <= innerWidth` di 390 & 375.
- [ ] **Step 4:** Commit.

### Task 4: Login, Dashboard, StudentDashboard, ClassDashboard

**Files:**
- Rewrite: `src/components/LoginDialog.tsx`
- Rewrite: `src/components/DashboardDialog.tsx`
- Rewrite: `src/components/StudentDashboard.tsx`
- Rewrite: `src/components/ClassDashboard.tsx`

**Interfaces:**
- `LoginDialog`: props tetap `{ role: string; onClose: () => void; onSuccess: () => void }`; pakai `Modal` (`labelledBy="login-title"`, `maxWidth="max-w-sm"`); state `nis`, `pin`, `error`, `submitting`, `showPin`; label eksplisit `NIS (4 angka)` & `PIN`; tombol lihat/sembunyikan PIN `aria-label` (44px); error `role="alert"`; tombol submit `.btn-primary w-full` teks `Memproses…` saat submit; `login()` logic sama.
- `DashboardDialog`: props tetap `{ isOpen, onClose }`; pakai `Modal` (`maxWidth` = `desktopMode ? 'max-w-[98vw]' : 'max-w-2xl'`, `panelClassName` tinggi `h-[90vh] sm:h-auto` → gunakan `flex max-h-[90dvh] flex-col`); tabs segmented `role="tablist"`/`role="tab"` `aria-selected`; tombol Desktop/Mobile `aria-pressed`; dropdown kelas `aria-expanded`; skeleton & error state; empty state `EmptyState` bila kelas tidak punya siswa. Logika `getAllJournals`, `classRosters`, viewport meta tetap.
- `StudentDashboard`: `DemoStudent` (boleh `jurnal` kosong). `total === 0` → persentase `null` → tampil `—`, bar 0%, `EmptyState` "Belum ada jurnal" (ikon BookOpen, deskripsi singkat) menggantikan kalender/tabel kosong; tidak ada `NaN`. Streak, welcome card, 3 kartu statistik `.card`, kalender & tabel mingguan pakai token (header `text-muted`, judul `text-base font-bold`).
- `ClassDashboard`: `students` bisa kosong atau semua `jurnal.length === 0`; `pct` dibagi `total` hanya jika `total > 0` (selain itu 0); `avgPct` hanya jika `sorted.length > 0` (selain itu 0); jika tidak ada data jurnal sama sekali (`totalSholat === 0`) tampilkan `EmptyState` "Belum ada data jurnal kelas ini" + tetap tampilkan daftar siswa tanpa bar persen; 5 besar pakai ikon `Medal`/`Award` (lucide) bukan emoji; hindari `text-primary/50–60`.

- [ ] **Step 1:** Rewrite `LoginDialog.tsx`; verifikasi visual login (opsional screenshot).
- [ ] **Step 2:** Rewrite `DashboardDialog.tsx`, `StudentDashboard.tsx`, `ClassDashboard.tsx`.
- [ ] **Step 3: Verifikasi** `npm run build` → exit 0; Playwright: buka Dashboard, pastikan tidak ada teks `NaN`, tekan Esc → `[role=dialog]` hilang, fokus kembali ke tombol Dashboard.
- [ ] **Step 4:** Commit.

### Task 5: MateriPage & MuslimUtilitiesDialog

**Files:**
- Rewrite: `src/components/MateriPage.tsx`
- Modify: `src/components/MuslimUtilitiesDialog.tsx`

**Interfaces:**
- `MateriPage` props tetap `{ onClose: () => void }`; root berupa div konten `p-4 sm:p-6` (Modal di PosterLanding yang menyediakan panel/scroll/ESC); tanpa `motion.div` pembungkus modal; header dengan tombol tutup 44px (label `Tutup`) tetap (jika Modal sudah punya tombol tutup, `MateriPage` cukup header judul + tombol tutup internal dengan `aria-label="Tutup materi"` — hindari dua tombol bernama sama persis untuk memudahkan verifikasi); TABS pakai ikon lucide (`BookOpen` Pembelajaran, `Sparkles`/`MoonStar` Amaliyah) tanpa emoji; chip filter `aria-pressed` + `.chip`/`.chip-active`; search input `.field` dengan `aria-label="Cari materi"`; `MateriImageFallback` gradient emerald + motif + ikon emas (bukan blok gelap kosong), label sub-kategori; badge kategori pakai ikon lucide; empty state `EmptyState` (ikon Search bila pencarian kosong / BookOpen bila belum ada materi); kartu `.card .card-hover`; detail materi memakai token baru + tombol unduh `.btn-primary`/`.btn-secondary`. Logika `getMaterials` tidak berubah.
- `MuslimUtilitiesDialog`: props tetap; pakai `Modal` (`labelledBy="muslim-utilities-title"`, `maxWidth="max-w-6xl"`, `panelClassName="flex max-h-[92dvh] flex-col overflow-hidden"`); tab menjadi segmented control di dalam `p-3 sm:p-4` (`aria-pressed`); panel konten `overflow-y-auto p-4 sm:p-6`; `PrayerTimesPanel` kartu kiri diisi rapi: label lokasi, judul, tanggal, kartu "Sholat berikutnya", plus baris info `Zona waktu: WIB (Asia/Jakarta)` dan `Sumber: myquran.com` sehingga tidak ada ruang kosong besar; kartu waktu pakai `.card`; ganti `text-primary/50–70` informatif → `text-muted`; `InfoPill` pakai `.card`; error state & loading state pakai token baru; logika fetch, `getNextPrayer`, `calculateQiblaBearing`, `arabicFontClass` tidak berubah.

- [ ] **Step 1:** Rewrite `MateriPage.tsx`.
- [ ] **Step 2:** Edit `MuslimUtilitiesDialog.tsx` (wrapper Modal, tabs, prayer panel, token).
- [ ] **Step 3: Verifikasi** `npm run build` → exit 0; Playwright: buka Materi → Esc menutup; buka Muslim Utilities → tab Jadwal/Al-Quran/Kiblat tampil, tidak ada overflow horizontal 390px.
- [ ] **Step 4:** Commit.

### Task 6: PortalWorkspace, KartuKendaliDialog, KelolaMateri

**Files:**
- Modify: `src/components/PortalWorkspace.tsx`
- Modify: `src/components/KartuKendaliDialog.tsx`

**Interfaces:**
- `PortalWorkspace`: shell pakai `Modal` (`open={!!activePortal}`, `labelledBy="portal-title"`, `maxWidth="max-w-6xl"`, `panelClassName="p-4 sm:p-6"`, `zIndex={100}`) — header + tombol tutup `Tutup portal` tetap; konten per portal sama.
- `StudentPortal`: welcome card `.card`; tombol `Keluar` `.btn-danger` 44px; form "Jurnal Hari Ini": `<select>` tiap sholat pakai `.field` (tetap label `capitalize`), Dhuha & Istighosah jadi kartu centang `<label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border ...">` dengan `<input type="checkbox" className="peer sr-only">` + kotak ikon centang (`Check` dari lucide, tampil saat checkbox `checked` via state) + teks; tombol `Simpan Jurnal` `.btn-primary`; `StatCard` pakai `.card` + token (`text-muted`); kalender & tabel 7 hari pakai token; pastikan tidak ada `NaN` (stats sudah guard `!total`).
- `ParentPortal`: section `.card`, `InfoRow` token (`text-muted`), tombol "Setujui Jurnal Hari Ini" `.btn-primary` (perilaku tombol tetap).
- `TeacherPortal`: welcome card `.card`; `Keluar` `.btn-danger`; `select` Kelas `.field`; daftar siswa: wrapper tabel `hidden md:block overflow-x-auto` (min-w tetap), dan **kartu mobile `md:hidden`** per siswa menampilkan NIS + nama, kontrol identik: select Dzuhur, tombol kunci Dzuhur (44×44, `aria-label={inp.dzuhur_locked ? 'Buka kunci Dzuhur' : 'Kunci Dzuhur'}`), select Ashar, tombol kunci Ashar (`aria-label` serupa), select Ngaji, input Catatan, tombol simpan (`aria-label={`Simpan ${s.nama}`}`, 44×44) memanggil `updateStudent`/`saveStudent` yang sama; empty state `EmptyState` bila siswa kosong; tombol aksi kanan (Ekspor, Kartu Kendali, Kelola Materi) pakai `.btn-secondary w-full`; dashboard KPI `.card`.
- `KartuKendaliDialog`: pakai `Modal` (`open={isOpen}`, `onClose`, `labelledBy="kartu-title"`, `maxWidth="max-w-4xl"`, `panelClassName="flex h-[92dvh] flex-col overflow-hidden sm:h-auto"`), tombol `Cetak` `.btn-secondary` + tombol tutup internal (atau andalkan tombol close Modal), dropdown kelas `aria-expanded`, kartu siswa `.card`, teks `text-primary/50–60` → `text-muted`; mode cetak (`print:block`, `break-inside-avoid`) dipertahankan. Empty "Data tidak ditemukan" pakai `EmptyState` di dalam Modal (bukan early-return sebelum Modal).
- `MateriKelolaList` & `KelolaMateriDialog` (di dalam `PortalWorkspace.tsx`): bungkus dengan `Modal` (label masing-masing, `maxWidth="max-w-3xl"` / `"max-w-2xl"`), pertahankan logika state & handler; field/select/textarea pakai `.field`; select kategori tanpa emoji (opsi `Pembelajaran`/`Amaliyah`); checkbox unggulan sebagai kartu centang; tombol simpan `.btn-primary`, batal `.btn-secondary`, hapus `.btn-danger`; empty state `EmptyState`.

- [ ] **Step 1:** Edit shell + StudentPortal + ParentPortal + StatCard.
- [ ] **Step 2:** Edit TeacherPortal (tabel desktop + kartu mobile, token, aria-label) & tombol aksi.
- [ ] **Step 3:** Edit `KartuKendaliDialog.tsx` + `MateriKelolaList` + `KelolaMateriDialog`.
- [ ] **Step 4: Verifikasi** `npm run build` → exit 0; Playwright login siswa (`.verify-test.json`) → portal siswa terbuka, jurnal form tampil; buka Dashboard → Kelas; cek tidak ada overflow horizontal 390px di halaman utama.
- [ ] **Step 5:** Commit.

### Task 7: Script verifikasi UI & QA akhir

**Files:**
- Create: `scripts/verify-ui.mjs` (tanpa kredensial hardcoded; baca `.verify-test.json` bila ada)
- Modify: `package.json` (opsional: script `"verify:ui": "node scripts/verify-ui.mjs"`)

**Interfaces:**
- Env: `BASE_URL` (default `http://127.0.0.1:4173`); `SCREENSHOT_DIR` (default `%TEMP%/si-kpi-verify`).
- Cek: (1) landing 1440×900 & 390×844 tanpa console error/pageerror, `scrollWidth <= innerWidth` di 375 & 390; (2) mobile menu buka/tutup + `aria-expanded`; (3) semua tombol interaktif punya accessible name di 390px; (4) dialog Dashboard, Login (via tombol Login), Materi, Kontak, Muslim Utilities, Portal (login siswa) bisa ditutup Esc & `[role=dialog]` hilang; (5) Dashboard tanpa `NaN`; (6) login siswa dengan `.verify-test.json` → teks sambutan muncul; (7) target sentuh kontrol utama ≥44px (allowlist link teks inline); (8) screenshot desktop/mobile landing, login dialog, dashboard, portal siswa tersimpan di `SCREENSHOT_DIR`.
- [ ] **Step 1:** Tulis `scripts/verify-ui.mjs`. Jalankan `npm run build` lalu preview (`node ./node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173`) dan `node scripts/verify-ui.mjs` → semua cek PASS.
- [ ] **Step 2:** Perbaiki temuan sampai PASS; screenshot review manual 390px & 1440px.
- [ ] **Step 3:** Commit kode + script; update ledger `.superpowers/sdd/tahap-3-upgrade-tampilan/progress.md`; laporkan hasil ke user (belum push/deploy kecuali diminta).

---

## Self-Review Notes

- Spec §5.1 → Task 1; §5.2 → Task 3; §5.3 → Task 2; §5.4 → Task 4, 5, 6; §5.5 → Task 7 + verifikasi tiap task; §8 → Task 7.
- Type konsisten: `PortalKey` bersumber dari `src/data/portals.ts`; `Modal` props sama di semua pemakai; `EmptyState`/`SectionHeading` signature sama.
- Review Focus tiap butir dipetakan ke task (lihat atas).
