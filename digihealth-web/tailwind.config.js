/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        ink: 'var(--ink)',
        'ink-soft': 'var(--ink-soft)',
        line: 'var(--line)',
        evergreen: 'var(--evergreen)',
        'evergreen-deep': 'var(--evergreen-deep)',
        'evergreen-soft': 'var(--evergreen-soft)',
        gold: 'var(--gold)',
        'signal-low': 'var(--signal-low)',
        'signal-high': 'var(--signal-high)',
        'signal-normal': 'var(--signal-normal)',
        emergency: 'var(--emergency-accent)',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 35, 29, 0.04), 0 12px 28px -18px rgba(20, 35, 29, 0.22)',
        lift: '0 2px 6px rgba(20, 35, 29, 0.06), 0 28px 50px -24px rgba(20, 35, 29, 0.32)',
      },
      letterSpacing: {
        widest2: '0.22em',
      },
    },
  },
  plugins: [],
};
