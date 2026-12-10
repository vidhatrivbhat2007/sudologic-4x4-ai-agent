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
      boxShadow: {
        glowPurple: '0 0 28px -6px rgba(139, 92, 246, 0.45)',
        glowCyan: '0 0 24px -6px rgba(34, 211, 238, 0.4)',
        glowEmerald: '0 0 24px -6px rgba(16, 185, 129, 0.4)',
      },
      keyframes: {
        pulseRing: {
          '0%, 100%': { transform: 'scale(0.96)', opacity: '0.7' },
          '50%': { transform: 'scale(1.04)', opacity: '1' },
        },
        popIn: {
          '0%': { transform: 'scale(0.85)', opacity: '0' },
          '70%': { transform: 'scale(1.05)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        pulseRing: 'pulseRing 2s ease-in-out infinite',
        popIn: 'popIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
    },
  },
  plugins: [],
};
