/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  darkMode: 'class', // Enable dark mode with class strategy
  theme: {
    extend: {
      colors: {
        // Primary color palette
        primary: {
          DEFAULT: '#6843fe', // Vibrant violet - modern, energetic
          50: '#f4f1ff',
          100: '#ebe5ff',
          200: '#d9d0ff',
          300: '#bfadff',
          400: '#9f7fff',
          500: '#6843fe', // Main primary
          600: '#5d25f6',
          700: '#5118e2',
          800: '#4416be',
          900: '#39179b',
          950: '#220a69'
        },
        // Background colors
        dark: {
          DEFAULT: '#191a21', // Deep gray - sleek and techy
          50: '#f8f8f9',
          100: '#f1f1f3',
          200: '#e4e4e8',
          300: '#d1d1d7',
          400: '#b8b8c2',
          500: '#9c9ca9',
          600: '#7e7e8f',
          700: '#666673',
          800: '#55555f',
          900: '#484851',
          950: '#191a21' // Main dark
        },
        light: {
          DEFAULT: '#fefeff', // Near-white - clean
          50: '#fefeff', // Main light
          100: '#fdfefe',
          200: '#fafbfc',
          300: '#f6f7f9',
          400: '#f0f2f5',
          500: '#e8eaef',
          600: '#d3d6df',
          700: '#b8bcc8',
          800: '#999eab',
          900: '#7d8290'
        },
        // Text colors
        text: {
          primary: '#000000', // Black
          secondary: '#FFFFFF', // White
          muted: '#6b7280', // Gray for less important text
          accent: '#6843fe' // Primary color for accents
        },
        // Status colors (keeping modern feel)
        success: {
          DEFAULT: '#10b981',
          50: '#ecfdf5',
          500: '#10b981',
          600: '#059669'
        },
        warning: {
          DEFAULT: '#f59e0b',
          50: '#fffbeb',
          500: '#f59e0b',
          600: '#d97706'
        },
        error: {
          DEFAULT: '#ef4444',
          50: '#fef2f2',
          500: '#ef4444',
          600: '#dc2626'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      fontSize: {
        'xs': '0.75rem',
        'sm': '0.875rem',
        'base': '1rem',
        'lg': '1.125rem',
        'xl': '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem'
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem'
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem'
      },
      boxShadow: {
        'soft': '0 2px 15px 0 rgba(104, 67, 254, 0.1)',
        'medium': '0 4px 25px 0 rgba(104, 67, 254, 0.15)',
        'hard': '0 10px 40px 0 rgba(104, 67, 254, 0.2)',
        'glow': '0 0 20px rgba(104, 67, 254, 0.3)'
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #6843fe 0%, #5d25f6 100%)',
        'gradient-dark': 'linear-gradient(135deg, #191a21 0%, #2a2b35 100%)'
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography')
  ],
}
