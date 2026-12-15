/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        fairway: {
          950: '#0A0F0C',
          900: '#0E1510',
          800: '#141E17',
          700: '#1C2A20',
          600: '#2E4234',
          500: '#3E5C4A',
          400: '#5C7A65',
          300: '#8A9A8E',
          200: '#C5CFC6',
          100: '#F5F3EB',
        },
        gold: {
          300: '#E5CE8C',
          400: '#D9BC6A',
          500: '#C9A84C',
          600: '#B8943A',
          700: '#96762B',
        },
      },
    },
  },
  plugins: [],
};
