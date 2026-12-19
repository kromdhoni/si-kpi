# Design — Tahap 1: Fondasi Aman & Benar (SI-KPI)

**Tanggal:** 2026-12-19
**Status:** Draf final — semua pertanyaan reviewer terjawab; **menunggu persetujuan user**
**Tahap:** 1 dari 3 (keamanan → sistem nyata → tampilan)
**Produk:** SI-KPI Mutaba'ah Digital, SMK YPM 14 Sumobito
**Repo:** `github.com/kromdhoni/si-kpi` — **PUBLIC**

---

## 1. Intent & Why

SI-KPI sedang di-upgrade menyeluruh dalam tiga tahap. Tahap 1 adalah **fondasi**: membuat sistem yang ada menjadi **aman dan benar secara data** sebelum fitur baru dibangun (Tahap 2) dan tampilan di-upgrade (Tahap 3).

Alasan Tahap 1 harus duluan:

1. **Repo PUBLIC membocorkan rahasia.** `service-account.json` (key Firebase Admin = akses penuh ke project), `username-siswa.md` (209 siswa: NIS + nama + password `123456`), `username-guru.md`, dan `payload.json` sudah ter-commit dan ter-push ke GitHub publik.
2. **Sistem akun sudah dimigrasi tapi ada bolong.** Migrasi ke NIS 4-digit + `@ypm14.id` + PIN unik **sudah jalan** (300 siswa live), tapi ada 1 siswa tanpa profil Firestore, akun guru masih di domain lama (guru tidak bisa login), akun ortu yatim, dan 5 akun sampah test.
3. **Script berserakan.** Beberapa script migrasi lama masih merujuk domain/NIS/PIN usang dan bisa menyesatkan kalau dijalankan.

Tahap 1 **tidak** membangun fitur baru — ia membersihkan, memperbaiki, dan memverifikasi.

## 2. Goals

- Hilangkan semua rahasia & PII dari working tree **dan** history git.
- Perbaiki integritas data akun Firebase live (profil hilang, login guru, ortu yatim, akun sampah).
- Selaraskan script dengan kondisi target (atau arsipkan yang usang).
- Verifikasi: login siswa asli berfungsi, build lolos, tidak ada akun tersisa yang tidak konsisten.

## 3. Non-goals

- **Tidak** membangun fitur portal siswa/ortu baru (jurnal asli, verifikasi ortu) → Tahap 2.
- **Tidak** mengubah tampilan/visual → Tahap 3.
- **Tidak** mengulang migrasi akun (sudah selesai & terverifikasi).
- **Tidak** mengubah `firestore.rules` (sudah benar) kecuali ada temuan saat eksekusi.

## 4. Anti-goals (yang bikin gagal walau terlihat selesai)

- **JANGAN** force-push tanpa eksplisit persetujuan user.
- **JANGAN** menghapus/mengubah data jurnal siswa atau 300 akun siswa yang sudah benar.
- **JANGAN** men-commit PIN, `service-account.json`, atau PII apa pun ke repo (bahkan ke history baru).
- **JANGAN** mengandalkan "history sudah dibersihkan" sebagai ganti revoke key — data yang sudah ter-push bisa ter-fork/cache; **revoke adalah remediasi sebenarnya**.

## 5. Constraints

- Repo **public** → rewrite history + force push diperlukan (dengan persetujuan).
- **Revoke service account key adalah aksi user** di Google Cloud Console (tidak bisa dilakukan agent). Agent hanya memandu.
- Login siswa yang sudah jalan (300 akun, PIN unik) **tidak boleh rusak**.
- Environment: Windows; git di `C:\Program Files\Git\bin\git.exe`; node_modules firebase-admin tersedia.
- Design doc & semua artefak **tidak boleh memuat PIN asli** (referensi ke `data-akun-all.xlsx` yang untracked).

## 6. Approaches (dipertimbangkan → dipilih)

### 6.1 Pembersihan history git
| Opsi | Trade-off | Keputusan |
|------|-----------|-----------|
| **A. `git filter-repo`** | Modern, presisi, tanpa Java; perlu `pip install git-filter-repo` | **DIPILIH** |
| B. BFG Repo-Cleaner | Populer, cepat; butuh Java | Cadangan jika filter-repo unavailable |
| C. Hanya revoke + gitignore, history dibiarkan |_termasuk_ rahasia tetap terlihat di repo public | **Ditolak** (tidak cukup untuk repo public) |

File yang dihapus dari **seluruh history**: `service-account.json`, `username-guru.md`, `username-siswa.md`, `payload.json`, `dist.zip`, `.firebase/hosting.ZGlzdA.cache`.

### 6.2 Login guru
| Opsi | Trade-off | Keputusan |
|------|-----------|-----------|
| **A. Email staff-code 4 digit** (`{kode}@ypm14.id`, uid `admin-guru` tetap, Firestore doc `users/admin-guru` tetap) | Minim perubahan kode; cocok dengan form login yang ada | **DIPILIH** |
| B. Alur login guru terpisah (terima email penuh) | Lebih bersih jangka panjang; ubah kode UI (ranah Tahap 2) | Ditunda |
| C. Biarkan rusak | Portal guru tak terpakai | Ditolak |

**Syarat penting:** kode staff **tidak boleh bentrok** dengan NIS siswa mana pun (email Firebase Auth unik). Builder wajib memilih kode 4-digit yang tidak ada di roster 300 siswa, atau konfirmasi ke user.

### 6.3 Script usang
| Opsi | Trade-off | Keputusan |
|------|-----------|-----------|
| **A. Arsipkan one-off, sisakan verify + sync baru** | Bersih, ada script kanonik untuk roster berikutnya | **DIPILIH** |
| B. Update semua script lama | Rapuh, banyak duplikasi | Ditolak |
| C. Hapus semua | Kehilangan referensi sejarah | Arsip > hapus |

## 7. Work items

### 7.1 Keamanan (P0)
1. ~~**[AKSI USER]** Revoke service account key lama.~~ **SUDAH DILAKUKAN** — key lama terverifikasi MATI (`invalid-credential`). kebocoran kredensial teratasi.
   1b. **[AKSI USER — PRASYARAT]** Buat key BARU di GCP Console (IAM → Service Accounts → Keys → Add Key → JSON), simpan sebagai `service-account.json` baru (untracked). **Semua kerja Firebase (§7.2, §7.4) terblokir tanpa ini.**
2. Hapus dari index git (working tree): `service-account.json` (key lama), `username-guru.md`, `username-siswa.md` (roster basi), `payload.json`, `dist.zip`.
3. Perbarui `.gitignore`: `*.xlsx`, `username-*.md`, `payload.json`, `dist.zip`, `~$*`, `.firebase/hosting*.cache`, `seed-credentials*.csv` (sebagian sudah ada).
4. Rewrite history (`git filter-repo` / BFG) untuk file di 6.1 → `git push --force`.
5. Verifikasi di GitHub: file tidak lagi ada di history.

### 7.2 Integritas data akun (P0/P1)
1. **Buat profil siswa `3530`**: Firestore `users/3530` = `{role:'siswa', nama:'ZAKIYATUL INAYAH', nis:'3530', kelas:'XII TKRO 2'}`.
2. **Perbaiki login guru**: update email Auth `admin-guru` → `9000@ypm14.id` (kode terverifikasi non-bentro), set PIN baru (user tentukan saat eksekusi). uid & doc Firestore tetap. *Bug terkait ditemukan: `LoginDialog` memberi judul "Portal Orang Tua" untuk role `guru-admin` — perbaiki label → "Portal Guru/Admin".*
3. **Hapus ortu yatim**: Auth `ortu-20240001` + Firestore `users/ortu-20240001`. [default — konfirmasi]
4. **Hapus 5 akun sampah** (Auth-only, tanpa doc Firestore): uid `CRN1UFtE1wcXMmdV4Uz6IcbnCP92`, `IiZ33ocapzUOlLuzJcGanKuNXFj2`, `SYMfklYnaJV238VsnuWoWTYbYF43`, `cioAVhxyx9RbJrJWjO15X66HnS53`, `haDVYghMCIaJbG1OFARI3glACcO2`.

### 7.3 Bereskan script (P1)
- **Arsipkan** ke `scripts/archive/`: `gen-final.py`, `remap-email.ts`, `seed.ts`, `seed.mjs`, `seed.cjs`, `gen-credentials.ts`, `deploy-rules*.mjs/ts` (one-off migrasi/deploy yang sudah lewat).
- **Perbarui** `verify-siswa.mjs`: pakai NIS+PIN asli dari `data-akun-all.xlsx` (bukan `0001`/ADINDA yang basi).
- **(Opsional) Buat** `scripts/sync-accounts.mjs`: script idempoten yang membaca manifest akun dan menyinkronkan Auth + Firestore (berguna saat roster berubah, mis. siswa baru). Ini menggantikan seed/migrasi ad-hoc.

### 7.4 Verifikasi (P1)
1. Jalankan `verify-siswa.mjs` (NIS+PIN asli) → login siswa + dashboard termuat.
2. `npm run build` → tsc + vite lolos.
3. (Opsional) Verifikasi login guru dengan kode+PIN baru.
4. Re-run diagnostik integritas → Auth `@ypm14.id` = 300, Firestore siswa = 300, tidak ada akun leftover.

## 8. Keputusan (terkonfirmasi user + default builder)

| # | Keputusan | Usulan/Status | Alasan |
|---|-----------|--------|--------|
| 1 | Kode staff guru | **`9000`** (dipilih builder) | Terverifikasi aman: tidak ada di 300 NIS students.ts **maupun** xlsx (roster sinkron 100%). Cadangkan untuk guru/admin — jangan asign NIS ini ke siswa |
| 2 | PIN guru baru | User tentukan saat eksekusi | User ingin tentukan sendiri; alternatif: builder generate PIN kuat lalu komunikasikan |
| 3 | Akun ortu yatim | Hapus | Fase 2 belum dibangun; buat ulang nanti dengan benar |
| 4 | 5 akun sampah | Hapus | Jelas test/dev |
| 5 | Script usang | Arsipkan (bukan hapus) | Menjaga referensi sejarah |

## 9. What's left to the builder

- Perintah `git filter-repo`/BFG persis + urutan aman (stash/commit WIP dulu, lalu rewrite, lalu force push dengan persetujuan).
- Script Firebase perbaikan (buat profil 3530, update email guru, hapus akun) — idempoten & read-only-check dulu.
- Pemilihan kode staff guru (dengan cek bentrok terhadap roster).
- Keputusan arsip vs hapus per script.
- Detail verifikasi.

## 10. Urutan eksekusi yang aman (usulan)

1. User revoke key (P0, mandiri).
2. **Commit** WIP (10 file modified — dikonfirmasi user) agar repo sesuai kenyataan live. File untracked sensitif (`*.xlsx`, `gen-final.py`, `~$*`) TIDAK di-commit (gitignore).
3. Perbaikan data Firebase (7.2) — aman, tidak destruktif terhadap siswa.
4. Hapus file sensitif dari index + perbarui `.gitignore` (7.1.2–3).
5. Rewrite history + force push (7.1.4) — **butuh persetujuan eksplisit user**.
6. Bereskan script (7.3).
7. Verifikasi (7.4).

## 11. Out of scope (tahap berikutnya)

- **Tahap 2:** portal siswa live (jurnalFirestore asli), portal ortu (Fase 2), input guru nyata, alur login guru yang lebih bersih.
- **Tahap 3:** upgrade visual/tampilan (mobile-first, identitas hijau-emas dipertahankan).

---

## 12. Update — hasil builder check & verifikasi key (2026-12-19)

Reviewer independen sudah membaca draf ini lalu membandingkannya dengan repo (seluruh history git, state WIP, bundle live, GitHub API) + uji key Firebase.

**Terkonfirmasi (menjawab kekhawatiran reviewer):**
- **Key service-account LAMA sudah MATI** (verifikasi agent: `app/invalid-credential` / `invalid_grant: Invalid JWT Signature`). User sudah revoke → **kebocoran kredensial teratasi**; key di history tidak lagi berbahaya. Namun **key BARU wajib** untuk semua kerja Firebase (§7.2, §7.4).
- **Inventaris Auth lengkap** (diagnostik read-only sebelumnya): **307 user** = 300 `@ypm14.id` (siswa) + 7 sisa (5 junk + `admin-guru` + `ortu-20240001`). **TIDAK ADA** akun `@si-kpi.sch.id` maupun siswa NIS-8-digit yang tersisa. → pembersihan hanya ~6 akun, **bukan ratusan**. Kekhawatiran reviewer (akumulasi 3 generasi akun) tidak terbukti di sistem live.
- Daftar scrub §6.1 **lengkap** — tidak ada file kredensial/PII lain yang pernah ter-commit; `seed-credentials*.csv` tidak pernah masuk.
- Force-push akan **bersih total**: 0 fork, 0 star, 1 branch `main`, tanpa tag, tanpa GitHub Pages.

**Keputusan minor (dibuat builder — bukan pertanyaan user):**
- §7.4.4 kriteria sukses diperbaiki → "**300 siswa + tepat 1 guru-admin** di `@ypm14.id`, tanpa akun sisa".
- `verify-siswa.mjs` (root, hardcode `ADINDA`/`0001`/`123456`) → baca NIS+PIN dari `data-akun-all.xlsx` yang **untracked** (tambah devDependency `xlsx`), supaya PIN tidak pernah masuk repo.
- `scripts/seed-materi.mjs` & `scripts/inspect.ts` **tetap** (tidak diarsipkan).
- Situs live sudah serve bundle domain baru → **tidak perlu deploy** sebelum verifikasi §7.4.1.

**Catatan (ranah Tahap 2, bukan keamanan):** `username-guru.md` (basi) menyebut 3 guru (`guru001/002/003@si-kpi.sch.id`), tetapi sistem live hanya punya 1 guru (`admin-guru`). Jika sekolah butuh lebih banyak akun guru, itu dibangun di Tahap 2.

**Jawaban user (theirs pile) — 2026-12-19:**
1. **Key Firebase baru**: user **belum membuatnya** → builder memandu langkah pembuatan (prasyarat seluruh kerja Firebase).
2. **Commit kode WIP**: **YA** → 10 file WIP di-commit agar repo sesuai kenyataan live; force-push membawa kode baru + history bersih.
3. **Kode staff guru**: builder memilih **`9000`** (terverifikasi non-bentro terhadap students.ts + xlsx); PIN guru user tentukan saat eksekusi.

**Verifikasi tambahan:** roster `students.ts` ↔ `data-akun-all.xlsx` **sinkron 100%** (300 NIS identik) — mendukung goal "benar" Tahap 1.