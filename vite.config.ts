import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';

// GitHub Pages não aceita cabeçalhos: a CSP de public/_headers entra como <meta> no build (no dev quebraria o HMR).
// frame-ancestors e upgrade-insecure-requests não valem em <meta>, então saem.
function cspMeta(): Plugin {
  return {
    name: 'csp-meta',
    apply: 'build',
    transformIndexHtml(html) {
      const line = readFileSync('public/_headers', 'utf8').split('\n').find((l) => l.trim().startsWith('Content-Security-Policy:'));
      if (!line) throw new Error('CSP não encontrada em public/_headers');
      const csp = line.split(':').slice(1).join(':').split(';').map((d) => d.trim())
        .filter((d) => d && !d.startsWith('frame-ancestors') && !d.startsWith('upgrade-insecure-requests')).join('; ');
      return html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${csp}">`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), cspMeta()],
  // duas páginas: o site (index.html) e o painel do dono (admin/index.html)
  build: { rollupOptions: { input: { site: fileURLToPath(new URL('./index.html', import.meta.url)), admin: fileURLToPath(new URL('./admin/index.html', import.meta.url)) } } },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
