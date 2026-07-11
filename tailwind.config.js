/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#DEDBC8',
        ink: '#020806',
        'green-hero': '#061A13',
        'green-card': '#102018',
        'green-surface': '#0B1712',
      },
      fontFamily: {
        display: ['"Cinzel Decorative"', 'serif'],
        serif: ['"Instrument Serif"', 'serif'],
      },
      boxShadow: {
        glow: '0 24px 100px rgba(222, 219, 200, 0.08)',
      },
    },
  },
  plugins: [],
};
