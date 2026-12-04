import vinext from 'vinext';
import { defineConfig } from 'vite';
import { sites } from './scripts/vite/sites-vite-plugin';

export default defineConfig(async () => {
  const { cloudflare } = await import('@cloudflare/vite-plugin');
  return {
    server: { host: '0.0.0.0', allowedHosts: ['terminal.local'] },
    plugins: [
      vinext(),
      sites({ mockAuth: false }),
      cloudflare({
        viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
        inspectorPort: false,
        config: {
          main: './worker/index.ts',
          compatibility_date: '2026-05-15',
          compatibility_flags: ['nodejs_compat'],
        },
      }),
    ],
  };
});
