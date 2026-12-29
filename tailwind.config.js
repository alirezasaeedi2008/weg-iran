/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F2F6FA',
          100: '#E4ECF4',
          200: '#C8D8E9',
          300: '#9FB9D4',
          400: '#7094BA',
          500: '#4D739D',
          600: '#365A82',
          700: '#274767',
          800: '#1C3553',
          DEFAULT: '#14283F',
          900: '#14283F',
          950: '#0C1B2C',
        },
        accent: {
          50: '#FFF7EE',
          100: '#FFEBD6',
          200: '#FDD5AB',
          300: '#FAB978',
          400: '#F6A04A',
          DEFAULT: '#F28C28',
          500: '#F28C28',
          600: '#DD7618',
          700: '#B85C11',
          800: '#914812',
          900: '#743B13',
        },
        bg: '#F5F7FA',
        surface: '#FFFFFF',
        ink: '#202B38',
        muted: '#788493',
        line: 'rgba(20, 40, 63, 0.08)',
        'line-strong': 'rgba(20, 40, 63, 0.14)',
        glass: 'rgba(255, 255, 255, 0.55)',
        'glass-border': 'rgba(255, 255, 255, 0.65)',
        success: {
          50: '#ECFDF3',
          100: '#D1FADF',
          500: '#12A15B',
          600: '#0B7F46',
          700: '#0A6539',
        },
        warning: {
          50: '#FFF8E8',
          100: '#FEEFC7',
          500: '#D99A0B',
          600: '#B57C05',
          700: '#8D6007',
        },
        danger: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          500: '#DC3D43',
          600: '#C22B31',
          700: '#9F2429',
        },
        info: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#2F7BD9',
          600: '#2566B8',
          700: '#1E5092',
        },
      },
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        card: '0 1px 0 rgba(255, 255, 255, 0.72) inset, 0 14px 40px -24px rgba(20, 40, 63, 0.22)',
        soft: '0 1px 0 rgba(255, 255, 255, 0.72) inset, 0 20px 50px -28px rgba(20, 40, 63, 0.25)',
        lift: '0 1px 0 rgba(255, 255, 255, 0.7) inset, 0 24px 70px -28px rgba(20, 40, 63, 0.3)',
        header: '0 1px 0 rgba(255, 255, 255, 0.7) inset, 0 12px 36px -20px rgba(20, 40, 63, 0.22)',
        glass:
          '0 1px 0 rgba(255, 255, 255, 0.8) inset, 0 18px 50px -28px rgba(20, 40, 63, 0.26), 0 2px 8px -4px rgba(20, 40, 63, 0.06)',
        'glass-lg':
          '0 1px 0 rgba(255, 255, 255, 0.85) inset, 0 30px 80px -36px rgba(20, 40, 63, 0.34), 0 6px 18px -10px rgba(20, 40, 63, 0.1)',
        float: '0 1px 0 rgba(255, 255, 255, 0.8) inset, 0 44px 100px -44px rgba(20, 40, 63, 0.42)',
      },
      transitionTimingFunction: {
        apple: 'cubic-bezier(0.22, 1, 0.36, 1)',
        soft: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'modal-in': {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'sheet-up': {
          '0%': { opacity: '0.6', transform: 'translateY(100%)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'drawer-in': {
          '0%': { opacity: '0', transform: 'translateX(-28px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(14px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'float-soft': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(0, -18px, 0) scale(1.04)' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.35s ease-out both',
        'modal-in': 'modal-in 0.32s cubic-bezier(0.22, 1, 0.36, 1) both',
        'sheet-up': 'sheet-up 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'drawer-in': 'drawer-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'toast-in': 'toast-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 7s ease-in-out infinite',
        'float-soft': 'float-soft 14s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
