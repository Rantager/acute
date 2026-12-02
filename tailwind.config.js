// Colores del sitio público: salen de variables CSS (src/styles/global.css) para que
// el tema claro y el oscuro cambien con un solo atributo en <html>.
// Los números `brand-*` originales se conservan porque el panel admin todavía los usa.
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ['./src/**/*.{astro,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"Instrument Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          900: '#0f172a',
          700: '#1e293b',
          500: '#3b82f6'
        },
        page: token('bg'),
        ink: { DEFAULT: token('ink'), 2: token('ink2') },
        accent: {
          DEFAULT: token('accent'),
          solid: token('solid'),
          'solid-hover': token('solid-hover'),
          on: token('on-solid')
        },
        line: token('line'),
        field: token('field'),
        ok: token('ok'),
        err: token('err')
      },
      boxShadow: {
        soft: '0 18px 50px rgba(15, 23, 42, 0.12)'
      }
    }
  },
  plugins: []
};
