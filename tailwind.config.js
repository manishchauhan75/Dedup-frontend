/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // MetR DocManager theme: plum accent on a light canvas.
        brand: {
          DEFAULT: '#5b3a49',
          hover: '#452a37',
          soft: '#f1e7ec',
        },
        canvas: '#f8f9fc',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
