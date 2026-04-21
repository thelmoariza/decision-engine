/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        engine: {
          bg: '#0a0e1a',
          surface: '#111827',
          panel: '#1a2235',
          border: '#2d3748',
          accent: '#00d4ff',
          success: '#00ff88',
          warning: '#ffaa00',
          danger: '#ff4466',
          purple: '#a855f7',
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 20px rgba(0, 212, 255, 0.3)',
        'neon-green': '0 0 20px rgba(0, 255, 136, 0.3)',
        'neon-red': '0 0 20px rgba(255, 68, 102, 0.3)',
      }
    }
  },
  plugins: [],
}
