// import { defineConfig } from 'astro/config';
// import tailwind from '@astrojs/tailwind';
// import vercel from '@astrojs/vercel/serverless';

// // https://astro.build/config
// export default defineConfig({
//   integrations: [tailwind()],
//   output: 'hybrid', // Mantiene tu web comercial estática
//   adapter: vercel({
//     // Forzamos quirúrgicamente a que las Serverless Functions se compilen para Node 20
//     runtime: 'nodejs20.x'
//   }),
// });

import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import vercel from '@astrojs/vercel';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.acute.mx',
  integrations: [tailwind(), react(), sitemap({ filter: (page) => !/\/(admin|api)(\/|$)/.test(page) })],
  output: 'static',
  adapter: vercel(),

  // Dominios propios: sin esto, Astro ignora el dominio que envía Vercel, cree que está en
  // "localhost" y el panel rechaza sus propias peticiones ("Origen no permitido").
  security: {
    allowedDomains: [
      { hostname: 'www.acute.mx', protocol: 'https' },
      { hostname: 'acute.mx', protocol: 'https' }
    ]
  },

  vite: {
    build: {
      rollupOptions: {
        // Esto le dice a Rollup de forma global (exactamente lo que pide el error en tu log):
        // "Si ves el paquete 'ws', no intentes resolverlo ni meterlo en ningún bundle"
        external: ['ws']
      }
    }
  }
});