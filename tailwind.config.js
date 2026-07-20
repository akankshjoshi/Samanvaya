/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // Small phones (iPhone SE / most Android) sit below this; the header
      // drops its optional labels under it so nothing overflows.
      screens: {
        xs: '420px',
      },
      colors: {
        forest: {
          50: '#e8f5e9',
          100: '#c8e6c9',
          200: '#a5d6a7',
          300: '#81c784',
          400: '#66bb6a',
          500: '#4caf50', // Leaf Green
          600: '#43a047',
          700: '#388e3c',
          800: '#2e7d32',
          900: '#1b5e20', // Forest Green
        },
        leafGreen: '#4CAF50',
        forestGreen: '#1B5E20',
        amberWarning: '#FFC107',
        dangerRed: '#E53935',
        skyBlue: '#42A5F5',
        appBg: '#F8FAFC',
        appBgDark: '#0F172A', // Premium slate/dark blue background
        cardDark: '#1E293B',
        darkText: '#263238',
        lightText: '#F8FAFC',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Open Sans', 'Helvetica Neue', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'premium-hover': '0 12px 40px 0 rgba(31, 38, 135, 0.12)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.08)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
