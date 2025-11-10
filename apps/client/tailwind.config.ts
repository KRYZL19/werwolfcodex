import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: {
          900: '#05030a',
          800: '#0f0620',
          700: '#1a1033',
          accent: '#7f5af0',
          danger: '#ef4565',
          success: '#2cb67d',
        },
      },
      fontFamily: {
        display: ['\"Cinzel\"', 'serif'],
        body: ['\"Inter\"', 'sans-serif'],
      },
      boxShadow: {
        'glow-purple': '0 0 30px rgba(127, 90, 240, 0.45)',
      },
    },
  },
  plugins: [],
} satisfies Config;
