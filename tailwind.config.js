/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary text
        primary: '#EFEDDC',
        muted: '#B9BFAE',

        // Backgrounds
        ink: '#020806',
        'body-bg': '#030F0B',
        hero: '#04150F',
        'bg-hero': '#04150F',
        'bg-wrap': '#071812',

        // Gold accent palette
        gold: {
          DEFAULT: '#C8A95B',
          bright: '#F3E3B3',
          light: '#D4B96A',
          dark: '#B8954A',
        },

        // Hairline borders
        line: 'rgba(200, 169, 91, 0.22)',
        'line-strong': 'rgba(200, 169, 91, 0.55)',

        // Surface greens (from dark to light)
        surface: {
          DEFAULT: '#0B1F18', // card bg
          elevated: '#0F2A21', // dialog/container bg
          dark: '#071812', // input/table bg
          hero: '#04150F', // hero section
          card: '#0B1F18',
          'card-light': '#071812',
          hover: '#12352A', // hover state
        },

        // Status semantic colors
        success: '#7FCB8F',
        warning: '#E9C46A',
        info: '#8FD3E8',
        error: '#FCA5A5',

        // Text on gold buttons
        'on-gold': '#062017',
      },
      fontFamily: {
        sans: ['Almarai', 'system-ui', 'sans-serif'],
        display: ['"Cinzel Decorative"', 'serif'],
        serif: ['"Instrument Serif"', 'serif'],
      },
      boxShadow: {
        glow: '0 24px 100px rgba(225, 224, 204, 0.08)',
      },
    },
  },
  plugins: [],
};
