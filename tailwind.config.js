/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Sora', 'Lato', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Lato', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -10px rgb(23 23 30 / 0.18)',
        'soft-lg': '0 18px 50px -20px rgb(23 23 30 / 0.28)',
      },
      borderRadius: {
        card: '1rem',
      },
    },
  },
  plugins: [
    require('daisyui'),
  ],
  daisyui: {
    // The whole app is themed through these two palettes. Nothing hard-codes
    // primary/secondary anymore (they were previously pinned in `theme.colors`,
    // which is why dark mode never really applied) — all utilities like
    // bg-primary / text-secondary now follow the active data-theme.
    logs: false,
    themes: [
      {
        light: {
          primary: '#6366f1',
          'primary-content': '#ffffff',
          secondary: '#f97316',
          'secondary-content': '#ffffff',
          accent: '#14b8a6',
          'accent-content': '#06201c',
          neutral: '#1b1b22',
          'neutral-content': '#e7e7f1',
          'base-100': '#ffffff',
          'base-200': '#f4f4fa',
          'base-300': '#e7e7f1',
          'base-content': '#17171e',
          info: '#3b82f6',
          'info-content': '#ffffff',
          success: '#22c55e',
          'success-content': '#052e14',
          warning: '#f59e0b',
          'warning-content': '#2a1802',
          error: '#ef4444',
          'error-content': '#ffffff',
          'rounded-box': '1rem',
          'rounded-btn': '0.625rem',
          'rounded-badge': '2rem',
          'animation-btn': '0.18s',
          'animation-input': '0.2s',
          'btn-focus-scale': '0.97',
          'btn-active-scale': '0.96',
        },
      },
      {
        dark: {
          primary: '#818cf8',
          'primary-content': '#13142a',
          secondary: '#fb923c',
          'secondary-content': '#1c0f02',
          accent: '#2dd4bf',
          'accent-content': '#04211d',
          neutral: '#2a2a35',
          'neutral-content': '#e6e6ef',
          'base-100': '#101016',
          'base-200': '#1a1a22',
          'base-300': '#262631',
          'base-content': '#ececf4',
          info: '#60a5fa',
          'info-content': '#0a1220',
          success: '#4ade80',
          'success-content': '#062e15',
          warning: '#fbbf24',
          'warning-content': '#2a1a02',
          error: '#f87171',
          'error-content': '#2a0a0a',
          'rounded-box': '1rem',
          'rounded-btn': '0.625rem',
          'rounded-badge': '2rem',
          'animation-btn': '0.18s',
          'animation-input': '0.2s',
          'btn-focus-scale': '0.97',
          'btn-active-scale': '0.96',
        },
      },
    ],
  },
}
