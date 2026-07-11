# SI-KPI Landing Page Design Spec

Date: 2026-06-20  
Product: SI-KPI (Sistem Informasi Kecakapan Penetapan Ibadah)  
Organization: SMK YPM 14 Sumobito  
Scope: Public landing page design specification

## 1. Goal

Create a public landing page for **SI-KPI: Mutaba'ah Digital SMK YPM 14 Sumobito** that presents the product as an official, school-backed digital worship monitoring system.

The landing page introduces SI-KPI, explains the value of replacing manual worship control cards with a real-time digital system, and provides a clear **Login** entry point for the future three-role portal:

- Siswa
- Orang Tua
- Guru/Admin

The first implementation should focus on the landing page only. The role portals, full Muslim utilities, and backend integrations are roadmap modules.

## 2. Selected Approach

Use the **Institutional Cinematic** approach.

The page should feel official, calm, premium, and Islamic. It adapts the visual language of the provided "Prisma" reference: large typography, cinematic hero, rounded inset container, noise texture, motion-led section reveals, dark cards, and warm cream text. The content and product meaning remain SI-KPI.

## 3. Visual Direction

The original Prisma reference uses black and warm cream. SI-KPI should shift that mood into a **deep Islamic green cinematic palette**.

### Color System

- Global background: `#020806` or `#030F0B`
- Hero/card dark green: `#061A13`
- Section card surface: `#0B1712`
- Feature card surface: `#102018` or `#14251C`
- Primary text: `#E1E0CC`
- Tailwind primary/accent: `#DEDBC8`
- Secondary text: `text-gray-400` and `text-gray-500`
- Borders: cream with low opacity, such as `rgba(222, 219, 200, 0.14)`

Avoid bright green, neon green, or high-saturation palettes. The green should be nearly black, with cream/gold accents for warmth and readability.

### Typography

Load two Google Fonts:

- **Almarai** weights `300`, `400`, `700`, `800` as the global default.
- **Instrument Serif italic** for limited italic accent text in the About section.

Global font rule:

```css
* {
  font-family: 'Almarai', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
    'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
}
```

Tailwind extension:

```js
colors: {
  primary: '#DEDBC8',
},
fontFamily: {
  serif: ['"Instrument Serif"', 'serif'],
},
```

### Texture and Motion

Use subtle SVG noise overlays:

- `.noise-overlay` over the hero visual.
- `.bg-noise` over the features section.

Motion should use `framer-motion`:

- Pull-up text animation for large headings.
- Fade-up animation for supporting copy and CTA.
- Scroll-linked opacity reveal for the About paragraph.
- Staggered card entrances in the Features section.

Respect `prefers-reduced-motion` by reducing or disabling non-essential animation.

## 4. Page Structure

### 4.1 Hero

Purpose: establish official product identity and the school context immediately.

Layout:

- Full viewport height.
- Outer section padding: `p-4 md:p-6`.
- Inner container: rounded, overflow hidden, deep green cinematic background.
- Background can use a video/image related to Islamic school life, mosque ambience, student activity, or abstract deep green texture.
- If media fails, fallback to deep green radial/linear gradient with noise overlay.

Top navigation:

- Pill-style navigation, positioned top center.
- Right-top Login button remains clearly visible.
- Navigation items:
  - Beranda
  - Tentang
  - Fitur
  - Roadmap
  - Kontak

Hero content:

- Large heading: `SI-KPI`
- Eyebrow or subtitle: `Mutaba'ah Digital SMK YPM 14 Sumobito`
- Supporting copy: SI-KPI is a digital worship monitoring system for sholat, ngaji, parent verification, and teacher/admin reporting.
- Primary CTA: `Mulai Pantau Ibadah`
- Secondary/login CTA: `Login`

Login behavior in this spec:

- The button is an entry point for future portal selection.
- It may open a simple dropdown/modal placeholder with:
  - Portal Siswa
  - Portal Orang Tua
  - Portal Guru/Admin
- Actual authentication and portal screens are outside this landing spec.

Responsive behavior:

- Desktop: 12-column hero layout, large heading left, copy and CTA right.
- Mobile: single column, title and copy stacked, nav compressed.
- No horizontal scroll at 375px.

### 4.2 About

Purpose: explain why SI-KPI exists and what operational problem it solves.

Container:

- Deep section background.
- Centered content card with `#0B1712`.
- Max width around `max-w-6xl`.

Content:

- Label: `Tentang SI-KPI`
- Main heading:
  - `Kartu kendali ibadah,`
  - italic accent: `dihadirkan ulang secara digital.`
  - `Real-time untuk sekolah, siswa, dan orang tua.`

Body paragraph:

> SI-KPI membantu SMK YPM 14 Sumobito memantau sholat, ngaji, dan verifikasi orang tua dalam satu sistem digital yang real-time, transparan, dan mudah digunakan.

Use scroll-linked character opacity reveal for the body paragraph.

### 4.3 Features

Purpose: show the product capabilities without turning the landing page into the full application.

Header:

- Line 1: `Satu sistem untuk pembiasaan ibadah siswa.`
- Line 2: `Terhubung dari rumah, sekolah, dan guru pembimbing.`

Grid:

- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 4 columns

Feature cards:

1. **Jurnal Sholat Harian**
   - Tracks Subuh, Dzuhur, Ashar, Maghrib, Isya, and Dhuha.
   - Supports status such as not prayed, alone, and jamaah.
   - Dzuhur/Ashar school entries can be locked when submitted by teacher.

2. **Verifikasi Orang Tua**
   - One-click confirmation for home worship journals.
   - Monthly compliance summary for the child.
   - Clear pending verification state.

3. **Input Guru/Admin**
   - Bulk school prayer checklist.
   - Ngaji assessment with grade and note.
   - Data export and reporting direction for future production.

4. **Muslim Utilities**
   - Prayer times.
   - Al-Quran digital.
   - Qibla direction.
   - Roadmap: tasbih, daily dua/hadith, and adhan audio.

Each card should use a Lucide icon, a small number label, checklist rows, and a subtle `Pelajari` link with an arrow.

## 5. Muslim Utilities Research Notes

These utilities are roadmap modules. The landing page should mention them as product capabilities and future integration points.

### 5.1 Al-Quran

Recommended source: **EQuran.id API v2**.

Useful endpoints:

- `GET /api/v2/surat` for surah list.
- `GET /api/v2/surat/{nomor}` for surah detail, ayat, translation, and audio fields.
- `GET /api/v2/tafsir/{nomor}` for tafsir.

Design implication:

- Landing card can say: 114 surat, Indonesian translation, tafsir, and murottal audio.
- Full reader, audio player, bookmarking, and caching are outside this landing spec.

Reference: https://equran.id/apidev/v2

### 5.2 Jadwal Sholat

Recommended source: **AlAdhan Prayer Times API**.

Production flow:

1. Ask for geolocation permission.
2. Use latitude and longitude to fetch prayer times.
3. Display Subuh, Dzuhur, Ashar, Maghrib, Isya, and the next prayer countdown.
4. If geolocation is denied or unavailable, fallback to Sumobito/Jombang, East Java.

Design implication:

- Landing card should show this as a preview/teaser, not a live dependency.
- Full live data belongs in the portal/dashboard module.

References:

- https://aladhan.com/prayer-times-api
- https://aladhan.com/

### 5.3 Arah Kiblat

Recommended implementation:

- Primary: AlAdhan Qibla Direction endpoint when online.
- Fallback/offline: great-circle bearing calculation from the user's latitude/longitude to the Ka'bah.

Ka'bah coordinate reference:

- Latitude: approximately `21.4225`
- Longitude: approximately `39.8261` to `39.8262`

Production behavior:

- Require location permission.
- Combine qibla bearing with device orientation sensor for a mobile compass.
- Show calibration and accuracy states:
  - `Aktifkan lokasi`
  - `Kalibrasi kompas`
  - `Arah kiblat bergantung pada sensor perangkat`

References:

- https://aladhan.com/prayer-times-api
- https://www.geomete.com/abdali/papers/qibcomp.pdf

## 6. Component Design

Recommended components:

- `App`: page composition.
- `HeroSection`: hero media, navigation, title, CTAs.
- `TopNav`: centered nav pill and right-side login entry.
- `LoginPortalButton`: login entry point/dropdown for future portals.
- `AboutSection`: centered card with animated heading and paragraph reveal.
- `FeaturesSection`: heading and feature grid.
- `FeatureCard`: reusable feature card with icon, number, checklist, and link.
- `WordsPullUp`: splits text by words and animates each word upward.
- `WordsPullUpMultiStyle`: supports multiple text segments with per-segment styling.
- `AnimatedLetter`: scroll-linked opacity reveal for paragraph characters.

Use Lucide icons consistently. Do not use emoji as structural icons.

## 7. Technical Requirements

Target stack:

- Vite
- React 18
- TypeScript
- Tailwind CSS 3
- framer-motion
- lucide-react

Implementation constraints:

- Landing page should be static-first.
- External APIs should not block initial landing render.
- Hero media must have gradient/noise fallback.
- UI must remain usable on slow networks.
- All interactive controls need keyboard focus states and accessible labels.

## 8. Error and Empty States

Landing:

- Hero visual fails: show deep green gradient with noise.
- Reduced motion enabled: show static content and minimal fades.
- Login portal not implemented yet: show clear portal options as placeholders or route targets.

Future utilities:

- Location denied: fallback to Sumobito/Jombang for prayer times.
- Prayer API fails: show `Jadwal belum tersedia` and retry action.
- Quran API fails: show `Data Al-Quran belum tersedia` and retry action.
- Qibla unavailable: explain that GPS and compass sensor are required.

## 9. Accessibility and UX Requirements

- Body text contrast should meet WCAG AA against deep green surfaces.
- Touch targets should be at least 44px, preferably 48px on mobile.
- Navbar and CTA controls must be keyboard accessible.
- Icon-only buttons must have `aria-label`.
- Do not rely on color alone for status.
- Avoid horizontal scrolling on mobile.
- Use semantic headings in order.
- Respect `prefers-reduced-motion`.

## 10. Testing Plan

Minimum checks after implementation:

- `npm run build`
- TypeScript compile check through Vite build.
- Manual responsive check at:
  - 375px mobile
  - 768px tablet
  - 1024px desktop
  - wide desktop
- Keyboard navigation check for nav, CTA, Login, and feature links.
- Reduced motion check.
- Hero media fallback check.
- No horizontal scroll at 375px.
- Visual contrast review for cream text on deep green backgrounds.

## 11. Out of Scope

The following are not part of the first landing page implementation:

- Laravel backend.
- MySQL schema.
- Authentication.
- Real role-based portals.
- Live student/parent/teacher data.
- Full Quran reader.
- Live prayer schedule widget.
- Live qibla compass.
- Push notifications or WhatsApp gateway.
- PWA offline-first architecture.

These items should be handled in later implementation specs.
