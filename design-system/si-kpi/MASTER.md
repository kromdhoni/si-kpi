# SI-KPI — Design System MASTER (Tahap 3: Emerald Editorial)

Sumber: identitas SMK YPM 14 Sumobito (dipertahankan) + panduan terverifikasi `ui-ux-pro-max`.
Rekomendasi generik `--design-system` (slate/green/Fira Code) **ditolak** karena bertentangan dengan identitas sekolah. Yang diadopsi: pola data-dense scannable, status colors, dan panduan UX/aksesibilitas (empty state, focus visible, focus trap modal, touch target ≥44px + spacing ≥8px, error `role=alert`, reduced motion).

## Brand
- Nama: SI-KPI — Sistem Informasi Kecakapan Penetapan Ibadah
- Sekolah: SMK YPM 14 Sumobito
- Logo: `public/school-logo.png` · Foto: `public/school-front.jpeg`, `public/dhuha-activity.jpeg`
- Ayat: QS. Adz-Dzariyat: 56 · Karakter: Religius, Terampil, Berkarakter, Siap Berkarya

## Warna (semantic tokens)
| Token | Nilai | Pemakaian |
|---|---|---|
| `ink` | `#020806` | latar terdalam, header sticky |
| `body` | `#030F0B` | latar halaman |
| `hero` | `#04150F` | latar hero / overlay |
| `surface` | `#0B1F18` | kartu default |
| `surface-elevated` | `#0F2A21` | dialog / panel |
| `surface-dark` | `#071812` | input, inset |
| `line` | `rgba(200,169,91,0.22)` | border kartu |
| `line-strong` | `rgba(200,169,91,0.55)` | border fokus terang / aksen |
| `primary` | `#EFEDDC` | teks utama (≥7:1 di surface) |
| `muted` | `#B9BFAE` | teks sekunder (≥4.5:1 di surface) |
| `gold` | `#C8A95B` | aksen utama |
| `gold-bright` | `#F3E3B3` | highlight / gradient |
| `on-gold` | `#062017` | teks di atas tombol emas |
| `success` | `#7FCB8F` | status tepat |
| `warning` | `#E9C46A` | status qadha |
| `error` | `#FCA5A5` | error / tidak |
| `info` | `#8FD3E8` | info |

Aturan: jangan pakai `text-primary/50–60` untuk teks informatif → pakai `text-muted`. Status selalu punya label/ikon selain warna.

## Tipografi
- Body/UI: **Almarai** (300/400/700/800) — default
- Wordmark hero: **Cinzel Decorative** 900, `clamp(3rem, 9vw, 6.25rem)`
- Aksen editorial: **Instrument Serif italic** (emas)
- Arab: **Amiri**, **Noto Naskh Arabic** (selector yang ada)
- Skala: eyebrow 11–12px uppercase `tracking-[0.28em]`; body 15px mobile / 16–17px desktop; judul section `text-2xl sm:text-3xl lg:text-4xl` 800; tidak ada teks informatif < 13px.

## Spasi & Bentuk
- Basis 4/8px. Section `py-12 md:py-20`; container `max-w-7xl px-4 sm:px-6 lg:px-8`.
- Radius: kartu `rounded-2xl` (mobile) / `rounded-3xl` (desktop); tombol `rounded-full`; input `rounded-xl`.
- Kartu: bg surface, border 1px line, shadow halus; hover border `line-strong` + `-translate-y-0.5` 200ms.
- Tekstur: noise global ≤6%; motif geometris islami hanya dekoratif (opacity rendah).

## Komponen (kelas di `@layer components`)
- `.btn-primary` — gradient `gold-bright → gold`, teks `on-gold`, `min-h-11 rounded-full px-5 font-bold`
- `.btn-secondary` — outline `gold/55`, teks gold, hover `bg-gold/10`
- `.btn-ghost` — teks `primary/85`, hover `bg-primary/10`
- `.icon-btn` — 44×44, rounded-full, border gold/40
- `.card`, `.card-hover`, `.eyebrow`, `.field`, `.field-label`, `.chip`
- Fokus global: `outline: 2px solid #C8A95B; outline-offset: 2px` via `:focus-visible`
- Dialog: desktop center (`max-w-*`, `rounded-3xl`), mobile bottom sheet (`rounded-t-3xl`, `max-h-[92dvh]`); Esc + backdrop close; focus trap + restore; scroll lock; `aria-modal="true"`.

## Motion
- Entrance/dialog ≤300ms ease-out; tanpa parallax/scroll-jacking; `prefers-reduced-motion` → instan.

## Aksesibilitas (wajib)
- Semua tombol ikon punya `aria-label`; ikon dekoratif `aria-hidden="true"`.
- Target sentuh ≥44px, jarak ≥8px.
- Form: label eksplisit, error inline `aria-describedby` + `role="alert"`, loading state jelas.
- Tabs/filter: `aria-pressed` / `aria-selected` sesuai peran.
- Tidak ada overflow horizontal di 360–390px.
