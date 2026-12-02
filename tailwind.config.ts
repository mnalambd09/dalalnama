import type { Config } from 'tailwindcss';
export default { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { ink: '#102b3f', teal: '#087e78', paper: '#f5f7f4', coral: '#d65b47' }, fontFamily: { sans: ['var(--font-hind-siliguri)', 'sans-serif'] }, boxShadow: { card: '0 14px 40px rgba(16,43,63,.07)' } } }, plugins: [] } satisfies Config;
