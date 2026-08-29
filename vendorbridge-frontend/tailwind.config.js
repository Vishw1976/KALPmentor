/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        odoo: {
          primary: '#714B67',        // Classic Odoo Aubergine
          'primary-dark': '#56384E',
          'primary-light': '#8E6382',
          teal: '#008784',           // Odoo Secondary Teal
          'teal-dark': '#006B68',
          bg: '#F8F9FA',             // Professional Light ERP Background
          surface: '#FFFFFF',
          sidebar: '#1E293B',        // Clean Dark Slate Sidebar
          border: '#E2E8F0',
          'border-dark': '#CBD5E1',
          text: '#0F172A',
          muted: '#64748B',
          success: '#107C41',
          warning: '#B45309',
          danger: '#BE123C',
          info: '#1D4ED8',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        heading: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
