import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // dark dashboard palette
        bg: '#0a0e1f',
        panel: '#0f152e',
        border: '#1d2647',
        muted: '#7a86ad',
        text: '#e6eaff',
        accent: '#7c5cff',
        accent2: '#22d3ee',
        // chat (whatsapp-ish without using the trademark green directly)
        chatBg: '#0b141a',
        chatPanel: '#111b21',
        chatBorder: '#222d34',
        chatBubbleMe: '#005c4b',
        chatBubbleOther: '#202c33',
        chatText: '#e9edef',
        chatMuted: '#8696a0',
        chatHeader: '#202c33',
        chatAccent: '#00a884',
        success: '#22c55e',
        warn: '#f59e0b',
        danger: '#ef4444',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
        'bounce-soft': 'bounce-soft 1.4s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        'bounce-soft': {
          '0%, 80%, 100%': { transform: 'translateY(0)', opacity: '0.4' },
          '40%': { transform: 'translateY(-6px)', opacity: '1' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
