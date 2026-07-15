/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary text
        primary: '#E1E0CC',

        // Backgrounds
        ink: '#020806',
        'body-bg': '#030F0B',
        'bg-hero': '#00130f',
        'bg-wrap': '#031A14',

        // Gold accent palette
        gold: {
          DEFAULT: '#C8A95B',
          bright: '#F7E7B5',
          light: '#D4B96A',
          dark: '#B8954A',
        },

        // Surface greens (from dark to light)
        surface: {
          DEFAULT: '#003326',    // card bg
          elevated: '#00281f',   // dialog/container bg
          dark: '#001a14',       // input/table bg
          hero: '#061A13',       // hero section
          card: '#102018',
          'card-light': '#0B1712',
          hover: '#064331',      // hover state
        },

        // Status semantic colors
        success: '#78B96A',
        error: '#EF4444',

        // Text on gold buttons
        'on-gold': '#062017',
      },
      fontFamily: {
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
