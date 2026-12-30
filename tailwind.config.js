/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0B0E1C',
          900: '#101426',
          850: '#141930',
          800: '#191E35',
          700: '#232A48',
          600: '#2E375D',
        },
        accent: {
          purple: '#8B5CF6',
          purpleGlow: '#A78BFA',
          cyan: '#22D3EE',
          emerald: '#10B981',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
