/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      colors: {
        sage:  { DEFAULT: '#46594D', dark: '#2C3A31', mid: '#6E8275', soft: '#E8EDE8' },
        gold:  { DEFAULT: '#F8C624', soft: '#FCE9A6', deep: '#E0AC09' },
        cream: { DEFAULT: '#FBF7EE', deep: '#F4EDDD' },
        ink:   '#2B322D',
      },
      fontFamily: {
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 20px 50px -24px rgba(44,58,49,0.35)',
        card: '0 10px 30px -18px rgba(44,58,49,0.30)',
      },
    },
  },
  plugins: [],
}
