/** @type {import('tailwindcss').Config} */
const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;
module.exports = {
  content: ['./pages/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: v('paper'), card: v('card'), soft: v('soft'), ink: v('ink'), mute: v('mute'),
        blue: v('blue'), bluef: v('bluef'), red: v('red'), line: v('line'),
        ok: v('ok'), okbg: v('okbg'), bad: v('bad'), badbg: v('badbg'), warn: v('warn'), warnbg: v('warnbg'),
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        head: ['Sora', 'Inter', 'sans-serif'],
        hand: ['Caveat', 'cursive'],
      },
      boxShadow: { card: '0 1px 2px rgba(16,24,64,.06), 0 4px 16px rgba(16,24,64,.06)' },
    },
  },
  plugins: [],
};
