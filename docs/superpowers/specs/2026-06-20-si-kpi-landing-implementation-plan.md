# SI-KPI Landing Page Implementation Plan

Date: 2026-06-20  
Design spec: `docs/superpowers/specs/2026-06-20-si-kpi-landing-design.md`  
Scope: React + Vite + TypeScript + Tailwind CSS public landing page

## 1. Implementation Goal

Build the SI-KPI public landing page described in the design spec. The result should be a responsive, cinematic, deep Islamic green landing page with:

- Hero section
- About section
- Features section
- Login entry point for future three-role portal
- Motion components inspired by the Prisma reference
- Static preview content for Muslim utilities

Do not implement real authentication, Laravel backend, database, live Quran reader, live prayer times, or live qibla compass in this phase.

## 2. Project Setup

Because the current project directory has no app files, create a new Vite React app in place.

Expected stack:

- Vite
- React 18
- TypeScript
- Tailwind CSS 3
- framer-motion
- lucide-react

Setup tasks:

1. Initialize `package.json`, Vite, TypeScript, and React files.
2. Install dependencies:
   - `@vitejs/plugin-react`
   - `vite`
   - `typescript`
   - `react`
   - `react-dom`
   - `tailwindcss`
   - `postcss`
   - `autoprefixer`
   - `framer-motion`
   - `lucide-react`
3. Add standard scripts:
   - `dev`
   - `build`
   - `preview`
   - `lint` only if ESLint is configured during setup.

## 3. File Structure

Target structure:

```text
.
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── src
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── components
    │   ├── AboutSection.tsx
    │   ├── AnimatedLetter.tsx
    │   ├── FeatureCard.tsx
    │   ├── FeaturesSection.tsx
    │   ├── HeroSection.tsx
    │   ├── LoginPortalButton.tsx
    │   ├── TopNav.tsx
    │   ├── WordsPullUp.tsx
    │   └── WordsPullUpMultiStyle.tsx
    └── data
        └── features.ts
```

Keep components focused and small. Avoid putting all UI in `App.tsx`.

## 4. Styling Tasks

### 4.1 Fonts

In `index.html`, load:

- Almarai weights `300`, `400`, `700`, `800`
- Instrument Serif italic

In `src/index.css`:

- Add Tailwind directives.
- Set global background to deep green-black.
- Set the global font family to Almarai.
- Add `noise-overlay` and `bg-noise` utilities with inline SVG `feTurbulence`.
- Add base focus ring styles.
- Add reduced-motion handling where useful.

In `tailwind.config.js`:

- Extend `colors.primary` as `#DEDBC8`.
- Extend `fontFamily.serif`.

### 4.2 Visual Palette

Use the final palette from the spec:

- Global background: `#020806` / `#030F0B`
- Hero/card surface: `#061A13`
- About card: `#0B1712`
- Feature cards: `#102018` / `#14251C`
- Primary text: `#E1E0CC`
- Accent: `#DEDBC8`

## 5. Component Tasks

### 5.1 `App.tsx`

Compose the page:

1. `HeroSection`
2. `AboutSection`
3. `FeaturesSection`

No router is needed for the first phase.

### 5.2 `HeroSection`

Build:

- Full viewport hero with inset padding.
- Rounded deep-green cinematic container.
- Optional video/image area with gradient and noise fallback.
- `TopNav`.
- Large `SI-KPI` heading using `WordsPullUp`.
- Subtitle: `Mutaba'ah Digital SMK YPM 14 Sumobito`.
- Supporting copy about digital worship monitoring.
- CTA button: `Mulai Pantau Ibadah`.
- Login entry point.

Use `ArrowRight` from `lucide-react` for CTA icon.

### 5.3 `TopNav`

Nav items:

- Beranda
- Tentang
- Fitur
- Roadmap
- Kontak

Desktop:

- Centered pill nav.
- Login button at top-right.

Mobile:

- Keep touch targets at least 44px.
- Use compressed spacing or horizontal overflow only if it does not create page-level horizontal scroll.

### 5.4 `LoginPortalButton`

Create a small accessible dropdown or popover placeholder.

Options:

- Portal Siswa
- Portal Orang Tua
- Portal Guru/Admin

Behavior:

- Toggle on click.
- Close with Escape.
- Use proper `aria-expanded`.
- Portal options can be buttons or placeholder links.

### 5.5 `AboutSection`

Build:

- Deep surface card.
- Label: `Tentang SI-KPI`.
- Animated multi-style heading:
  - `Kartu kendali ibadah,`
  - italic serif `dihadirkan ulang secara digital.`
  - `Real-time untuk sekolah, siswa, dan orang tua.`
- Body paragraph from the spec.
- Use `AnimatedLetter` for progressive text reveal when motion is allowed.

### 5.6 `FeaturesSection`

Build:

- Noise background.
- Animated two-line heading.
- Responsive grid:
  - 1 column mobile
  - 2 columns tablet
  - 4 columns desktop
- Feature cards from `src/data/features.ts`.

### 5.7 `FeatureCard`

Props:

- `index`
- `title`
- `description`
- `items`
- `icon`

Each card:

- Uses a Lucide icon.
- Shows number `01`, `02`, `03`, `04`.
- Shows checklist with `Check` icon.
- Shows `Pelajari` link with rotated `ArrowRight`.
- Animates in with staggered scale/fade.

## 6. Motion Tasks

Implement:

- `WordsPullUp`
- `WordsPullUpMultiStyle`
- `AnimatedLetter`

Use:

- `useInView` for section/word entrance.
- `useScroll` and `useTransform` for paragraph reveal.
- Easing arrays from the Prisma prompt where appropriate:
  - `[0.16, 1, 0.3, 1]`
  - `[0.22, 1, 0.36, 1]`

Reduced motion:

- Use `useReducedMotion`.
- If reduced motion is enabled, render text normally and avoid scroll-linked character animation.

## 7. Content Mapping

Use Indonesian copy throughout.

Hero copy:

> Sistem informasi mutaba'ah digital untuk memantau sholat, ngaji, dan verifikasi ibadah siswa SMK YPM 14 Sumobito secara real-time.

About paragraph:

> SI-KPI membantu SMK YPM 14 Sumobito memantau sholat, ngaji, dan verifikasi orang tua dalam satu sistem digital yang real-time, transparan, dan mudah digunakan.

Features:

1. Jurnal Sholat Harian
2. Verifikasi Orang Tua
3. Input Guru/Admin
4. Muslim Utilities

Mention Al-Quran, jadwal sholat, and qibla as preview capabilities only.

## 8. Verification Plan

Run:

```bash
npm run build
```

If a lint script exists:

```bash
npm run lint
```

Manual checks:

- Start dev server.
- Open page in browser.
- Check desktop layout.
- Check 375px mobile width.
- Check tablet width.
- Check no horizontal scroll.
- Check Login dropdown keyboard behavior.
- Check reduced motion if practical.
- Check hero fallback still readable if media is unavailable.

## 9. Completion Criteria

Implementation is complete when:

- Landing page renders correctly.
- Mobile/tablet/desktop layouts are responsive.
- Build passes.
- No TypeScript errors.
- No obvious accessibility regressions in keyboard navigation.
- Final answer lists files changed and commands run.
