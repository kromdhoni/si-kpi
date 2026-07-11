# Muslim Utilities: Navigasi & Font Selector

## Ringkasan

Menambahkan tombol akses Muslim Utilities di navigasi atas dan font selector Arab di panel Al-Quran.

## 1. Tombol Muslim Utilities di Navigasi

**Lokasi:** di `PosterLanding.tsx`, tepat di kiri tombol `LoginPortalButton`.

**Spesifikasi:**
- Ikon `Compass` + teks "Muslim Utilities" (`hidden sm:inline` di mobile)
- Warna: `bg-gradient-to-b from-[#F7E7B5] to-[#C8A95B]` (kuning emas, palet existing)
- Bentuk: `rounded-full`, tinggi sama dengan tombol Login
- Mengubah state `isUtilitiesOpen` → true saat diklik (state sudah ada)

**File yang diubah:**
- `src/components/PosterLanding.tsx`

## 2. Font Selector Al-Quran

**Lokasi:** di `QuranPanel` dalam `MuslimUtilitiesDialog.tsx`, sejajar dengan header daftar surah.

**Spesifikasi:**
- Dropdown 3 font:
  - **Almarai** (default, existing)
  - **Amiri** (klasik mushaf)
  - **Noto Naskh Arabic** (balanced)
- State `arabicFont` di `MuslimUtilitiesDialog` → diturunkan ke `QuranPanel` → `QuranDetailView`
- Teks Arab (`teksArab`) menggunakan class font dinamis
- Load font tambahan dari Google Fonts

**File yang diubah:**
- `index.html` — link Google Fonts `Amiri` + `Noto Naskh Arabic`
- `src/components/MuslimUtilitiesDialog.tsx` — state + dropdown + passing font
- `src/index.css` — utility class per font

## Daftar Font

| Font | Class | Penggunaan |
|------|-------|-----------|
| `Almarai` | `.font-arabic-almarai` | Modern, clean (default) |
| `Amiri` | `.font-arabic-amiri` | Klasik mushaf |
| `Noto Naskh Arabic` | `.font-arabic-noto` | Balanced, readable |

## Tidak Diubah

- `TopNav.tsx` — tidak dipakai oleh `PosterLanding.tsx`
- `LoginPortalButton.tsx` — tidak ada perubahan
- Data/state/API fetching — tidak ada perubahan logika
