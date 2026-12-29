/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  // Scoped, not global: dark: variants only take effect inside an ancestor
  // carrying the "dark" class, which only the Map page's plot panel ever
  // applies (a local per-viewer toggle, not a site-wide theme).
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // PeanutQTLdb: "wheat" is the framework's neutral scale (warm stone); Tailwind's green is remapped to a
        // roasted-peanut amber, the only accent colour.
        wheat: {
          50: '#ffffff',
          100: '#f9f8f6',
          200: '#eee8e3',
          300: '#dfd1c7',
          400: '#c0a089',
          500: '#9f704e',
          600: '#774f33',
          700: '#573923',
          800: '#372315',
          900: '#21150c',
        },
        ink: { 700: '#3a2c22', 800: '#241b14', 900: '#16100b' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Headings use the same family (the framework calls the heading face "serif").
        serif: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}
