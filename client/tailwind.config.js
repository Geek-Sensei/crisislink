/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        critical: '#DC2626',
        'critical-bg': '#FEF2F2',
        'critical-muted': '#FCA5A5',
        high: '#D97706',
        'high-bg': '#FFFBEB',
        safe: '#059669',
        'safe-bg': '#ECFDF5',
        guest: '#0D9488',
        hotel: '#1D4ED8',
        responder: '#7C3AED',
        surface0: '#0A0A0F',
        surface1: '#13131A',
        surface2: '#1C1C28',
        light0: '#FFFFFF',
        light1: '#F9FAFB',
        light2: '#F3F4F6',
        'text-primary': '#0F172A',
        'text-secondary': '#64748B',
        'text-tertiary': '#94A3B8',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '16px',
        xl: '24px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        raised: '0 4px 16px rgba(0,0,0,0.10), 0 1px 4px rgba(0,0,0,0.06)',
        critical: '0 0 0 3px rgba(220,38,38,0.2)',
        'dark-card': '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
      },
      animation: {
        'panic-pulse': 'panic-pulse 2.5s ease-out infinite',
        'slide-in-top': 'slide-in-top 300ms cubic-bezier(0.4,0,0.2,1)',
        'responder-ping': 'responder-ping 1.5s ease-out infinite',
      },
    },
  },
  plugins: [],
}
