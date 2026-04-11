/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FFFDF5',
        beige: '#F5F0E8',
        sand: '#E8DFD0',
        tan: '#C4A882',
        brown: {
          DEFAULT: '#8B6F47',
          dark: '#5C4033',
        },
        espresso: '#3C2A1E',
        'off-white': '#FAF8F3',
        accent: '#B8860B',
        'warm-gray': '#A89F91',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(92, 64, 51, 0.08), 0 4px 6px -4px rgba(92, 64, 51, 0.05)',
        'elevated': '0 10px 40px -10px rgba(92, 64, 51, 0.12)',
        'card': '0 1px 3px rgba(92, 64, 51, 0.06), 0 1px 2px rgba(92, 64, 51, 0.04)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}
