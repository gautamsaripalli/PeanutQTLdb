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
        // PeanutQTLdb: neutral greys ("wheat" in the framework) and one accent, the red clay of Georgia's peanut belt ("green").
        wheat: { 50: '#ffffff', 100: '#f5f5f2', 200: '#e4e3dd', 300: '#cbc9c0', 400: '#8d8b80', 500: '#69675d', 600: '#514f46', 700: '#3b3932', 800: '#282720', 900: '#171613' },
        green: { 50: '#fdf3ef', 100: '#fae2d9', 200: '#f3c2b1', 300: '#e99a80', 400: '#db6f4f', 500: '#c4512f', 600: '#a63f21', 700: '#87321b', 800: '#6b2a19', 900: '#5a2516', 950: '#2f120b' },
        ink: { 700: '#3a2c22', 800: '#241b14', 900: '#16100b' },
      },
      fontFamily: {
        sans: ['Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Headings use the same family (the framework calls the heading face "serif").
        serif: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}
