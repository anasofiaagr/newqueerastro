/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'app-gradient': 'linear-gradient(135deg, #020617, #2e1065, #0f172a)',
        'card-glass': 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
      },
      colors: {
        primary: {
          300: '#a78bfa',
          500: '#7c3aed',
        },
        secondary: {
          400: '#ec4899',
        },
        accent: {
          300: '#60a5fa',
          500: '#3b82f6',
        },
      },
      boxShadow: {
        glass: '0 20px 45px rgba(15, 23, 42, 0.45)',
      },
    },
  },
  plugins: [],
};
