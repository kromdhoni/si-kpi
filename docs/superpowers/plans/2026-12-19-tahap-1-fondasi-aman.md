# Tahap 1: Fondasi Aman & Benar — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membuat repo & sistem akun SI-KPI aman dan konsisten — menghapus secrets/PII/bloat dari history git, memperbaiki celah integritas akun Firebase, merapikan script, dan memverifikasi login berfungsi — tanpa merusak 300 akun siswa yang sudah jalan.

**Architecture:** Rencana operasional 4 fase: (A) commit hygiene git, (B) perbaikan akun Firebase (tergantung key baru), (C) rewrite history + force-push (butuh persetujuan eksplisit), (D) verifikasi. Tidak ada fitur baru. Fase B dan C independen; jika key belum siap, C boleh jalan setelah A.

**Tech Stack:** git + `git-filter-repo`, firebase-admin (script Node `.mjs`), React/TypeScript (LoginDialog), Playwright (verify-siswa), Vite/tsc (build), Python openpyxl (baca manifest — offline, tanpa dependency npm baru).

**Spec:** `docs/superpowers/specs/2026-12-19-tahap-1-fondasi-aman-design.md`

## Global Constraints

- Repo **PUBLIC**; **force-push WAJIB persetujuan eksplisit user** (anti-goal). Jangan pernah force-push tanpa gate.
- **JANGAN** menghapus/mengubah 300 akun siswa `@ypm14.id` atau data jurnal apa pun. Operasi destruktif Firebase hanya menarget uid spesifik di bawah.
- **JANGAN** men-commit PIN, `service-account.json`, `*.xlsx`, atau PII ke repo (termasuk history baru).
- Windows; **git tidak ada di PATH PowerShell** → pakai `& "C:\Program Files\Git\bin\git.exe"`. Node & `firebase-admin` (node_modules) tersedia. Python + openpyxl tersedia.
- **Tidak ada unit-test framework** di project → verifikasi = `npm run build` + script Playwright + diagnostik read-only.
- **Prasyarat Fase B:** user sudah membuat `service-account.json` BARU (untracked). Validasi key dulu (Task 6) sebelum Firebase ops.
- Kode staff guru = **`9000`** (terverifikasi non-bentro). PIN guru = diberikan user saat eksekusi (Task 8).
- File yang dipurge dari history: `service-account.json`, `username-guru.md`, `username-siswa.md`, `payload.json`, `dist.zip`, `.firebase/hosting.ZGlzdA.cache`.
- Urutan yang direkomendasikan: **A → B → C → D** (B butuh key; C butuh approval). Jika key belum siap: A → C → (tunggu key) → B → D.

## Review Focus

- **Force-push tanpa approval** → menghancurkan history remote. *Guard: gate persetujuan eksplisit di Task 11.*
- **filter-repo menghapus file di luar daftar** → kehilangan kode. *Guard: dry-run + tampilkan daftar file sebelum rewrite (Task 10).*
- **Operasi Firebase destruktif mengenai akun salah** → data siswa hilang. *Guard: mode `--dry-run` + target uid eksak + safety check jumlah siswa (Task 7–9).*
- **Commit WIP tanpa sengaja men-stage `*.xlsx` (berisi PIN)** → bocor lagi. *Guard: `.gitignore` + cek daftar staged sebelum commit (Task 1–2).*
- **Fase B jalan tanpa key valid** → kegagalan membingungkan. *Guard: validasi key sebelum Task 7 (Task 6).*

---

## Phase A — Git hygiene & sinkronisasi kode (tanpa key)

### Task 1: Perbarui `.gitignore` & untrack file sensitif/bloat

**Files:**
- Modify: `.gitignore`
- Untrack (git rm --cached): `service-account.json`, `username-guru.md`, `username-siswa.md`, `payload.json`, `dist.zip`, `.firebase/hosting.ZGlzdA.cache`

**Interfaces:**
- Produces: `.gitignore` yang mencegah re-add file sensitif; keenam file di atas tidak lagi tracked (tapi masih di history — dipurge di Task 10).

- [ ] **Step 1: Tambahkan pola ke `.gitignore`** (append; jangan hapus yang sudah ada — beberapa duplikat tidak apa-apa):
  ```
  # Data akun & kredensial (JANGAN commit — berisi PIN/PII)
  *.xlsx
  ~$*
  username-*.md
  payload.json
  dist.zip
  seed-credentials*.csv
  scripts/gen-final.py
  .firebase/hosting*.cache
  .verify-test.json
  ```
  (`service-account.json` sudah ada di `.gitignore` sejak awal.)
- [ ] **Step 2: Untrack file yang sedang tracked** (pertahankan file lokal):
  ```
  & "C:\Program Files\Git\bin\git.exe" rm --cached service-account.json payload.json dist.zip .firebase/hosting.ZGlzdA.cache username-guru.md username-siswa.md
  ```
  Setelah untrack, **hapus dari disk** `username-guru.md` & `username-siswa.md` (roster basi). `service-account.json` lokal dibiarkan (akan ditimpa key baru).
- [ ] **Step 3: Verifikasi staging** — `& "C:\Program Files\Git\bin\git.exe" status --short`; pastikan yang STAGED hanya 6 penghapusan + (nanti) `.gitignore`; file kode WIP masih UNSTAGED; `*.xlsx` tidak ter-track.
- [ ] **Step 4: Stage `.gitignore` lalu commit HANYA yang ter-stage:**
  ```
  & "C:\Program Files\Git\bin\git.exe" add .gitignore
  & "C:\Program Files\Git\bin\git.exe" commit -m "chore: untrack secrets/PII/bloat & perketat .gitignore"
  ```
  Tanpa pathspec → commit hanya isi staging (6 penghapusan + `.gitignore`). **JANGAN `git add .`** (akan menyedot WIP/xlsx).

### Task 2: Commit kode WIP (repo sesuai kenyataan live)

**Files:**
- Commit (modified, sudah ada): `src/context/AuthContext.tsx`, `scripts/seed.ts`, `src/data/students.ts`, `src/data/demo.ts`, `src/components/DashboardDialog.tsx`, `src/components/LoginDialog.tsx`, `src/components/MateriPage.tsx`, `src/utils/materials.ts`, `package-lock.json`

**Interfaces:**
- Consumes: Task 1 (`.gitignore` mengecualikan `*.xlsx`/`gen-final.py`; staging bersih).
- Produces: repo HEAD memakai `@ypm14.id` + NIS 4-digit (sama seperti situs live).

- [ ] **Step 1: Stage eksplisit 9 file** (bukan `git add .`):
  ```
  & "C:\Program Files\Git\bin\git.exe" add src/context/AuthContext.tsx scripts/seed.ts src/data/students.ts src/data/demo.ts src/components/DashboardDialog.tsx src/components/LoginDialog.tsx src/components/MateriPage.tsx src/utils/materials.ts package-lock.json
  ```
- [ ] **Step 2: Verifikasi staged** — `& "C:\Program Files\Git\bin\git.exe" diff --cached --name-only`; harus tepat 9 file di atas, TANPA `.xlsx`/kredensial/`gen-final.py`.
- [ ] **Step 3: Commit**
  ```
  & "C:\Program Files\Git\bin\git.exe" commit -m "feat: sinkron WIP — migrasi domain @ypm14.id, roster kelas X-XII (300 siswa), fitur Materi"
  ```

### Task 3: Arsipkan script migrasi/deploy usang

**Files:**
- Move ke `scripts/archive/`: `remap-email.ts`, `seed.ts`, `seed.mjs`, `seed.cjs`, `gen-credentials.ts`, `deploy-rules.mjs`, `deploy-rules-v2.mjs`, `deploy-rules.ts`, `gen-final.py`
- Tetap (JANGAN disentuh): `seed-materi.mjs`, `inspect.ts`

**Interfaces:**
- Produces: `scripts/` hanya berisi script relevan; `scripts/archive/` menyimpan one-off historis.

- [ ] **Step 1: Pindahkan.** File tracked → `git mv`; untracked → `Move-Item`. Cek tracked via `git ls-files`:
  ```
  New-Item -ItemType Directory -Force scripts/archive | Out-Null
  foreach ($f in 'remap-email.ts','seed.ts','seed.mjs','seed.cjs','gen-credentials.ts','deploy-rules.mjs','deploy-rules-v2.mjs','deploy-rules.ts','gen-final.py') {
    if (-not (Test-Path "scripts/$f")) { continue }
    if (& "C:\Program Files\Git\bin\git.exe" ls-files "scripts/$f") { & "C:\Program Files\Git\bin\git.exe" mv "scripts/$f" "scripts/archive/$f" }
    else { Move-Item "scripts/$f" "scripts/archive/$f" }
  }
  ```
  Pastikan `scripts/seed-materi.mjs` & `scripts/inspect.ts` TIDAK ikut pindah.
- [ ] **Step 2: Verifikasi** — `Get-ChildItem scripts -Name` (sisa: `seed-materi.mjs`, `inspect.ts`, `archive/`); `Get-ChildItem scripts/archive -Name`.
- [ ] **Step 3: Commit**
  ```
  & "C:\Program Files\Git\bin\git.exe" add scripts
  & "C:\Program Files\Git\bin\git.exe" commit -m "chore: arsipkan script migrasi/deploy one-off yang sudah usang"
  ```

### Task 4: Perbaiki judul portal guru di `LoginDialog`

**Files:**
- Modify: `src/components/LoginDialog.tsx` (baris ~29)

**Interfaces:**
- Produces: `roleLabel` benar untuk semua role.

- [ ] **Step 1: Ganti** `const roleLabel = role === 'siswa' ? 'Portal Siswa' : 'Portal Orang Tua';` menjadi:
  ```tsx
  const roleLabel =
    role === 'siswa' ? 'Portal Siswa'
    : role === 'guru-admin' ? 'Portal Guru/Admin'
    : 'Portal Orang Tua';
  ```
- [ ] **Step 2: Verifikasi build** — `npm run build`; expected: tsc `--noEmit` + vite lolos tanpa error.
- [ ] **Step 3: Commit**
  ```
  & "C:\Program Files\Git\bin\git.exe" add src/components/LoginDialog.tsx
  & "C:\Program Files\Git\bin\git.exe" commit -m "fix: judul LoginDialog untuk role guru-admin (sebelumnya 'Portal Orang Tua')"
  ```

### Task 5: Perbarui `verify-siswa.mjs` agar baca kredensial dari file gitignored

**Files:**
- Modify: `verify-siswa.mjs` (root)
- Create (gitignored): `.verify-test.json`
- Modify: `.gitignore` (sudah memuat `.verify-test.json` dari Task 1)

**Interfaces:**
- Consumes: `data-akun-all.xlsx` (untracked; sheet per kelas; kolom B=NIS, C=Nama, E=PIN).
- Produces: `verify-siswa.mjs` membaca `.verify-test.json` (`{nis, pin, nama}`) — tanpa hardcode, tanpa men-commit PIN, **tanpa dependency npm baru**.

- [ ] **Step 1: Ekstrak 1 baris uji** dari `data-akun-all.xlsx` (Python openpyxl, offline) → tulis `.verify-test.json` = `{"nis":"...","pin":"...","nama":"..."}` (sheet pertama, baris data pertama).
- [ ] **Step 2: Ubah `verify-siswa.mjs`** — hapus hardcode `NIS='0001'`/`ADINDA`/`123456`. Ganti: baca `.verify-test.json`; login dengan `nis`/`pin`; assert `/Selamat datang/i` muncul + `nama` tampil; assert TIDAK ada `/NIS atau PIN salah/i`. Pertahankan mekanisme Playwright (goto `https://si-kpi-ypm14.web.app`, Login → Portal Siswa → isi → Masuk). **Jangan cetak PIN** (samarkan, mis. `***`).
- [ ] **Step 3: Jalankan** — `node verify-siswa.mjs`; expected: login berhasil, nama siswa tampil, PIN tidak tercetak.
- [ ] **Step 4: Commit** (hanya `verify-siswa.mjs`; `.verify-test.json` TIDAK ikut):
  ```
  & "C:\Program Files\Git\bin\git.exe" add verify-siswa.mjs
  & "C:\Program Files\Git\bin\git.exe" commit -m "test: verify-siswa baca kredensial dari .verify-test.json (gitignored), tanpa PIN di repo"
  ```

---

## Phase B — Perbaikan akun Firebase (BUTUH key baru yang valid)

### Task 6: Validasi key Firebase baru (GATE)

**Files:**
- Read: `service-account.json` (key baru dari user)
- Create (sementara, hapus setelah): `scripts/_keycheck.mjs`

- [ ] **Step 1: Pastikan user sudah menyimpan key baru.** Jika belum, STOP dan pandu user (spec §7.1.1b).
- [ ] **Step 2: Tulis `_keycheck.mjs`** (read-only): init app dengan `cert(sa)`, lalu `getAuth().getUser('9753')`. Cetak `KEY_STATUS: ALIVE` jika berhasil, else `DEAD/ERROR` + kode.
- [ ] **Step 3: Jalankan** — `node scripts/_keycheck.mjs`; expected: `KEY_STATUS: ALIVE — uid 9753 email=9753@ypm14.id`.
- [ ] **Step 4: Hapus** `scripts/_keycheck.mjs`. Jika DEAD → hentikan Fase B, minta user buat key lagi.

### Task 7: Buat profil siswa `3530` yang hilang

**Files:**
- Create (sementara, hapus setelah): `scripts/_fix-3530.mjs`
- Firebase: buat doc `users/3530`

**Interfaces:**
- Consumes: key valid (Task 6).
- Produces: `users/3530` = `{role:'siswa', nama:'ZAKIYATUL INAYAH', nis:'3530', kelas:'XII TKRO 2'}`.

- [ ] **Step 1: Tulis `_fix-3530.mjs`** dengan mode `--dry-run` (default dry-run). Operasi: `db.doc('users/3530').get()` → jika belum ada, `set({role:'siswa', nama:'ZAKIYATUL INAYAH', nis:'3530', kelas:'XII TKRO 2'})`. Cetak aksi.
- [ ] **Step 2: Dry-run** — `node scripts/_fix-3530.mjs --dry-run`; expected: "akan membuat users/3530 (ZAKIYATUL INAYAH)".
- [ ] **Step 3: Eksekusi** — `node scripts/_fix-3530.mjs`; expected: "users/3530 dibuat".
- [ ] **Step 4: Verifikasi read-only** — baca ulang `users/3530`, pastikan field benar. Hapus `_fix-3530.mjs`.

### Task 8: Perbaiki login guru (`admin-guru`)

**Files:**
- Create (sementara, hapus setelah): `scripts/_fix-guru.mjs`
- Firebase: update email + password Auth `admin-guru`

**Interfaces:**
- Consumes: key valid; **PIN guru dari user** (tanyakan sebelum eksekusi; jangan hardcode).
- Produces: Auth `admin-guru` email `9000@ypm14.id` + password = PIN user. uid & doc Firestore `users/admin-guru` TIDAK berubah.

- [ ] **Step 1: Minta PIN guru ke user** (atau generate PIN kuat acak 6-digit lalu komunikasikan).
- [ ] **Step 2: Tulis `_fix-guru.mjs`** (`--dry-run` default): `auth.getUser('admin-guru')` → tampilkan email lama; rencana `auth.updateUser('admin-guru', { email:'9000@ypm14.id', emailVerified:true, password:<PIN> })`.
- [ ] **Step 3: Cek bentrok** — `auth.getUserByEmail('9000@ypm14.id')` harus `user-not-found`. Jika ada → STOP, pilih kode lain.
- [ ] **Step 4: Dry-run lalu eksekusi** — `node scripts/_fix-guru.mjs --dry-run` lalu tanpa flag; expected: email admin-guru menjadi `9000@ypm14.id`.
- [ ] **Step 5: Verifikasi read-only** — `getUser('admin-guru').email === '9000@ypm14.id'`. Hapus `_fix-guru.mjs`.

### Task 9: Hapus akun ortu yatim + 5 akun sampah

**Files:**
- Create (sementara, hapus setelah): `scripts/_cleanup-accounts.mjs`
- Firebase: hapus Auth + (untuk ortu) doc Firestore

**Interfaces:**
- Consumes: key valid.
- Produces: penghapusan HANYA uid berikut:
  - Auth-only (5 junk): `CRN1UFtE1wcXMmdV4Uz6IcbnCP92`, `IiZ33ocapzUOlLuzJcGanKuNXFj2`, `SYMfklYnaJV238VsnuWoWTYbYF43`, `cioAVhxyx9RbJrJWjO15X66HnS53`, `haDVYghMCIaJbG1OFARI3glACcO2`.
  - Auth + Firestore: `ortu-20240001` (Auth) dan doc `users/ortu-20240001`.

- [ ] **Step 1: Tulis `_cleanup-accounts.mjs`** (`--dry-run` default). Untuk tiap uid: cetak email/ada-tidaknya, lalu (saat eksekusi) `auth.deleteUser(uid)`; khusus `ortu-20240001` juga `db.doc('users/ortu-20240001').delete()`.
- [ ] **Step 2: SAFETY CHECK** — skrip menolak jalan jika ada uid di daftar yang bukan salah satu dari 7 uid di atas; assert jumlah user `@ypm14.id` sebelum = 300 (siswa tak tersentuh).
- [ ] **Step 3: Dry-run** — `node scripts/_cleanup-accounts.mjs --dry-run`; expected: mencetak 7 akun yang akan dihapus + konfirmasi 300 siswa aman.
- [ ] **Step 4: Eksekusi** — `node scripts/_cleanup-accounts.mjs`; expected: 7 akun terhapus.
- [ ] **Step 5: Verifikasi read-only** — hitung ulang: total user = 301 (300 siswa + admin-guru), domain `@ypm14.id` = 300, tidak ada `ortu-20240001`. Hapus `_cleanup-accounts.mjs`.

---

## Phase C — Rewrite history & force-push (BUTUH APPROVAL USER)

### Task 10: Purge secrets/PII/bloat dari seluruh history

**Files:**
- Modify: seluruh history git (destructif pada history lokal)
- Tool: `git-filter-repo` (pip) atau BFG

**Interfaces:**
- Consumes: Phase A selesai (semua commit legit sudah ada).
- Produces: history tanpa 6 file sensitif/bloat.

- [ ] **Step 1: Siapkan tool** — `pip install git-filter-repo` (atau konfirmasi BFG). Jika gagal, STOP & laporkan.
- [ ] **Step 2: Backup `.git`** (hanya folder `.git` yang di-rewrite) — `Copy-Item -Recurse .git ..\si-kpi-git-backup-pre-rewrite`.
- [ ] **Step 3: Konfirmasi daftar ke user** — file yang dihapus HANYA: `service-account.json`, `username-guru.md`, `username-siswa.md`, `payload.json`, `dist.zip`, `.firebase/hosting.ZGlzdA.cache`. Tampilkan sebelum eksekusi.
- [ ] **Step 4: Jalankan filter-repo:**
  ```
  git filter-repo --invert-paths --path service-account.json --path username-guru.md --path username-siswa.md --path payload.json --path dist.zip --path .firebase/hosting.ZGlzdA.cache --force
  ```
- [ ] **Step 5: Verifikasi history bersih** — `git log --all --oneline -- service-account.json username-siswa.md payload.json dist.zip` harus KOSONG; `git log --oneline` masih menampilkan commit Phase A; `git status` bersih.

### Task 11: Force-push (GATE PERSETUJUAN USER)

**Files:**
- Remote: `origin` (`https://github.com/kromdhoni/si-kpi.git`)

- [ ] **Step 1: GATE — minta persetujuan eksplisit user.** JANGAN lanjut tanpa "ya".
- [ ] **Step 2: Re-add remote** (filter-repo menghapus origin) — `git remote add origin https://github.com/kromdhoni/si-kpi.git`.
- [ ] **Step 3: Force-push** — `git push --force origin main`.
- [ ] **Step 4: Verifikasi di GitHub** — `service-account.json`/`username-*.md`/`payload.json`/`dist.zip` tidak ada di history; commit Phase A terlihat.
- [ ] **Step 5: Informasikan user** — commit lama mungkin masih reachable via SHA untuk sementara (butuh GitHub Support jika ingin dihapus permanen).

---

## Phase D — Verifikasi

### Task 12: Build & login siswa end-to-end

- [ ] **Step 1: Build** — `npm run build`; expected: tsc `--noEmit` + vite build lolos.
- [ ] **Step 2: Login siswa** — `node verify-siswa.mjs`; expected: `/Selamat datang/i` muncul, nama siswa tampil, TIDAK ada `/NIS atau PIN salah/i`.
- [ ] **Step 3: (Opsional) Login guru** — uji `9000` + PIN via browser/Playwright; expected: Portal Guru/Admin terbuka dengan judul benar.

### Task 13: Re-check integritas Firebase

**Files:**
- Create (sementara, hapus setelah): `scripts/_integrity.mjs`

- [ ] **Step 1: Tulis `_integrity.mjs`** (read-only): hitung user Auth per domain; hitung doc Firestore per role; diff uid `@ypm14.id` vs doc `users` role siswa.
- [ ] **Step 2: Jalankan** — `node scripts/_integrity.mjs`; expected: **Auth `@ypm14.id` = 300**, **Firestore siswa = 300**, **guru-admin = 1** (`admin-guru`), **0 akun non-`@ypm14.id`**, diff siswa kosong.
- [ ] **Step 3: Hapus** `_integrity.mjs`. Laporkan hasil akhir ke user.

---

## Selesai — kriteria Tahap 1

- Repo (tree & history) bebas `service-account.json`, `username-*.md`, `payload.json`, `dist.zip`, hosting cache.
- Firebase: 300 siswa lengkap (termasuk `3530`), guru bisa login (`9000` + PIN), 0 akun yatim/sampah.
- Script `scripts/` bersih; `verify-siswa.mjs` tidak hardcode kredensial.
- Build lolos; login siswa terverifikasi end-to-end.
- Tahap 2 (portal siswa/ortu live) & Tahap 3 (tampilan) siap dimulai.