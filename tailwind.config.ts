import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Match monis.rent's clean, professional palette
        ink: {
          DEFAULT: '#0A0A0A',
          soft: '#171717',
          muted: '#525252',
          light: '#A3A3A3',
        },
        paper: {
          DEFAULT: '#FFFFFF',
          soft: '#FAFAFA',
          warm: '#F5F5F4',
        },
        accent: {
          DEFAULT: '#2563EB',
          soft: '#EFF6FF',
        },
        success: {
          DEFAULT: '#16A34A',
          soft: '#F0FDF4',
        },
        danger: {
          DEFAULT: '#DC2626',
          soft: '#FEF2F2',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pop-in': 'pop-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'bump': 'bump 0.3s ease-out',
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0) rotate(-10deg)', opacity: '0' },
          '60%': { transform: 'scale(1.15) rotate(4deg)' },
          '100%': { transform: 'scale(1) rotate(0)', opacity: '1' },
        },
        'bump': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
