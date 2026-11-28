/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        robot: {
          dark: '#0a0d14',
          panel: '#111726',
          card: '#161e31',
          border: '#232f4c',
          accent: '#00f0ff',
          neon: '#7928ca',
          glow: '#00e5ff',
          cyan: '#00f2fe',
          pink: '#ff007f',
          amber: '#ffaa00',
          emerald: '#00ff88',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
      }
    },
  },
  plugins: [],
}
