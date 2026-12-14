/** @type {import('tailwindcss').Config} */
// Design language: editorial / print. Warm paper, near-black ink, one
// vermilion accent. Square corners, hairline rules, hard offset shadows,
// serif display type with mono labels. No gradients, blur or glow.
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['"Hanken Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        // Hard, un-blurred "print offset" shadows.
        soft: '3px 3px 0 0 var(--ink)',
        'soft-lg': '6px 6px 0 0 var(--ink)',
        hard: '4px 4px 0 0 var(--ink)',
      },
      borderRadius: { card: '0' },
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    logs: false,
    themes: [
      {
        light: {
          primary: '#d93a17',            // vermilion
          'primary-content': '#fffaf0',
          secondary: '#16130f',          // ink
          'secondary-content': '#f4efe4',
          accent: '#1f5c49',             // deep green
          'accent-content': '#f4efe4',
          neutral: '#16130f',
          'neutral-content': '#f4efe4',
          'base-100': '#f6f1e7',         // paper
          'base-200': '#ece5d6',
          'base-300': '#d9d0bc',
          'base-content': '#16130f',
          info: '#2f5fa8',
          'info-content': '#ffffff',
          success: '#1f7a4d',
          'success-content': '#ffffff',
          warning: '#c98a0b',
          'warning-content': '#1a1100',
          error: '#b3261e',
          'error-content': '#ffffff',
          '--rounded-box': '0',
          '--rounded-btn': '0',
          '--rounded-badge': '0',
          '--animation-btn': '0.12s',
          '--animation-input': '0.12s',
          '--btn-focus-scale': '1',
          '--border-btn': '1.5px',
        },
        dark: {
          primary: '#ff6a42',
          'primary-content': '#16110d',
          secondary: '#f1ebdd',
          'secondary-content': '#16110d',
          accent: '#6fc7a5',
          'accent-content': '#0c1a14',
          neutral: '#f1ebdd',
          'neutral-content': '#16110d',
          'base-100': '#15120f',
          'base-200': '#1e1a15',
          'base-300': '#322c24',
          'base-content': '#f1ebdd',
          info: '#7fa8e6',
          'info-content': '#0a1426',
          success: '#58c58d',
          'success-content': '#06210f',
          warning: '#e6b04a',
          'warning-content': '#201500',
          error: '#ef7a70',
          'error-content': '#2a0a07',
          '--rounded-box': '0',
          '--rounded-btn': '0',
          '--rounded-badge': '0',
          '--animation-btn': '0.12s',
          '--animation-input': '0.12s',
          '--btn-focus-scale': '1',
          '--border-btn': '1.5px',
        },
      },
    ],
  },
}
