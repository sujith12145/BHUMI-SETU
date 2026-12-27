/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        govNavy: {
          900: '#0b132b',
          800: '#1c2541',
          700: '#1e293b',
          600: '#334155',
          500: '#475569',
        },
        accentGold: {
          500: '#f59e0b',
          600: '#d97706',
        },
        statusGreen: {
          500: '#10b981',
          600: '#059669',
          bg: '#ecfdf5',
        },
        statusAmber: {
          500: '#f59e0b',
          600: '#d97706',
          bg: '#fffbeb',
        },
        statusRed: {
          500: '#ef4444',
          600: '#dc2626',
          bg: '#fef2f2',
        },
      },
    },
  },
  plugins: [],
}
