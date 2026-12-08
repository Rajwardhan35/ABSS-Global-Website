/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'abss-dark': 'rgb(var(--bg-dark-rgb) / <alpha-value>)',
        'abss-dark-secondary': 'rgb(var(--bg-dark-secondary-rgb) / <alpha-value>)',
        'abss-gold': 'rgb(var(--accent-gold-rgb) / <alpha-value>)',
        'abss-gold-hover': 'var(--accent-gold-hover)',
        'abss-amber': 'var(--accent-on-light)',
        'abss-amber-hover': 'var(--accent-on-light-hover)',
        'abss-surface': 'rgb(var(--bg-page-rgb) / <alpha-value>)',
        'abss-card': 'rgb(var(--bg-card-rgb) / <alpha-value>)',
        'abss-tile': 'var(--bg-tile)',
        'abss-border': 'var(--border-line)',
        'abss-dark-border': 'var(--border-dark)',
        'abss-text': 'rgb(var(--text-primary-rgb) / <alpha-value>)',
        'abss-muted': 'rgb(var(--text-muted-rgb) / <alpha-value>)',
        'abss-light': 'rgb(var(--bg-page-rgb) / <alpha-value>)',
        'abss-light-muted': 'rgb(var(--text-on-dark-muted-rgb) / <alpha-value>)',
        'abss-error': 'var(--error)',
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
        serif: ['Libre Baskerville', 'Georgia', 'serif'],
        display: ['Libre Baskerville', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
