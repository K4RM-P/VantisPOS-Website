/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#161B19',
        // Brand ink and light, for dark bands and quiet backgrounds. `ink` stays as is: the testimonials use it.
        night: '#06110E',
        mist: '#F5F8F7',
        mint: '#6FE3BC',
        slate: {
          50: '#F7F8F7',
          100: '#EEF1EF',
          200: '#DCE1DE',
          300: '#C3C9C6',
          400: '#8F9893',
          500: '#566058',
          600: '#434B45',
          700: '#333A35',
          800: '#252A26',
        },
        teal: {
          DEFAULT: '#1D9E75',
          mid: '#0B6B55',
          dark: '#085041',
          light: '#E6F5EF',
          wash: '#F2FAF7',
        },
      },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        body: ['"Public Sans Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: { DEFAULT: '8px' },
    },
  },
}
