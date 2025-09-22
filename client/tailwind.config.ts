import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Sans"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          DEFAULT: '#f97316',
          dark: '#c2410c',
          light: '#fb923c'
        },
        charcoal: '#1f2933',
        parchment: '#fff7ed'
      },
      boxShadow: {
        lifted: '0 20px 45px -15px rgba(15, 23, 42, 0.3)'
      },
      backgroundImage: {
        'hero-texture': "url('https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=1600&q=80')"
      }
    }
  },
  plugins: []
}

export default config
