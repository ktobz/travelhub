/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './features/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // TravelHub Royal Blue — used for every primary surface/CTA.
        primary: {
          50: '#EAF2FF',
          100: '#D6E4FF',
          200: '#ADC8FF',
          300: '#84A9FF',
          400: '#3D7BFF',
          500: '#0052CC',
          600: '#0052CC',
          700: '#003D9B',
          800: '#00307A',
          900: '#00245C',
        },
        // Harbor Navy — primary ink.
        navy: {
          50: '#F2F5FA',
          100: '#E2E8F2',
          200: '#C6D1E3',
          300: '#9EB0CB',
          400: '#6E86AC',
          500: '#4A648D',
          600: '#334B72',
          700: '#22385B',
          800: '#16294A',
          900: '#0D2247',
        },
        // Royal Blue variants (kept under the historical `luxury` key so
        // existing gradients resolve to the same brand blue).
        luxury: {
          50: '#EAF2FF',
          100: '#D6E4FF',
          200: '#ADC8FF',
          300: '#84A9FF',
          400: '#3D7BFF',
          500: '#0052CC',
          600: '#0047B3',
          700: '#003D9B',
          800: '#002F75',
          900: '#0D2247',
        },
        surface: '#F7FAFC',
        ink: '#0D2247',
      },
      fontFamily: {
        sans: ['"Radio Canada Big"', 'system-ui', 'sans-serif'],
        display: ['"Red Hat Display"', 'system-ui', 'sans-serif'],
        body: ['"Radio Canada Big"', 'system-ui', 'sans-serif'],
        mono: ['"Fira Code"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        serif: ['"Red Hat Display"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        brand: '0 10px 30px -12px rgba(0, 82, 204, 0.35)',
      },
    },
  },
  plugins: [],
};
