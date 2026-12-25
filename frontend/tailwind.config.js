/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        display: ['Sora', 'Manrope', 'sans-serif'],
      },
      colors: {
        base: 'var(--bg)',
        surface: 'var(--surface)',
        surface2: 'var(--surface2)',
        burgundy: 'var(--burgundy)',
        crimson: '#D92345',
        coral: '#FF526F',
        violet: '#873DAD',
        deepviolet: '#35165B',
        warm: '#FF9B71',
        tx: 'var(--text)',
        tx2: 'var(--text2)',
        txm: 'var(--muted)',
        borderc: 'var(--border)',
      },
      boxShadow: {
        glow: '0 0 40px rgba(217,35,69,0.25)',
        glow2: '0 0 60px rgba(135,61,173,0.2)',
      },
      backgroundImage: {
        'hero-radial': 'radial-gradient(ellipse 80% 60% at 70% 40%, rgba(135,61,173,0.25), transparent 60%), radial-gradient(ellipse 50% 50% at 30% 70%, rgba(217,35,69,0.18), transparent 60%)',
      }
    },
  },
  plugins: [],
}
