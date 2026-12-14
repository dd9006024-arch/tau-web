import type { Config } from 'tailwindcss';
export default { content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { clay: '#9B684C', ink: '#292723', paper: '#F4F0E8', sage: '#747B63' }, fontFamily: { serif: ['Georgia', 'Noto Serif TC', 'serif'], sans: ['Arial', 'Noto Sans TC', 'sans-serif'] } } }, plugins: [] } satisfies Config;
