// Builds the public site (site/) into cikti/tanitim. tools/publish.mjs copies it into the publish folder.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { PARTS } from './src/parts/index.js';
import { PART_GROUP, SETS } from './src/parts/mechanisms-core.js';

const root = resolve(import.meta.dirname, 'site');

/** Part count and catalogue come from the program's library, so the page never shows a stale number. */
function partCatalogue() {
  const countOf = group => Object.values(PARTS).filter(part => part.group === group).length;
  const rows = JSON.parse(readFileSync(resolve(root, 'media/parts.json'), 'utf8'));
  const items = rows.map(({ group, kinds }, row) => {
    const thumbs = kinds.map((kind, column) => `<i style="--column:${column};--row:${row}"></i>`).join('');
    const names = kinds.map(kind => PARTS[kind]?.name.split(',')[0]).filter(Boolean);
    return `<li><span><b>${group}</b><small>${countOf(group)} parça: ${[...new Set(names)].slice(0, 3).join(', ')}…</small></span><span class="thumbs" aria-hidden="true">${thumbs}</span></li>`;
  });
  return {
    name: 'part-catalogue',
    transformIndexHtml: {
      order: 'pre',
      handler: html =>
        html
          .replace('%PART_COUNT%', Object.values(PARTS).filter(part => part.group !== PART_GROUP).length)
          .replace('%SET_COUNT%', Object.keys(SETS).length)
          .replace(/<!-- part-catalogue:.*?-->/, `<ul class="catalogue">\n${items.join('\n')}\n</ul>`),
    },
  };
}

export default defineConfig({
  root,
  base: '/tanitim/',
  publicDir: resolve(root, 'static'),
  plugins: [partCatalogue()],
  build: {
    target: 'es2022',
    outDir: resolve(import.meta.dirname, 'cikti/tanitim'),
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rollupOptions: { input: { index: resolve(root, 'index.html'), kurtar: resolve(root, 'kurtar.html') } },
  },
  optimizeDeps: { exclude: ['manifold-3d'] },
  server: { fs: { allow: [import.meta.dirname] } },
});
