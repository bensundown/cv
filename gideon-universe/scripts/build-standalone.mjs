// Builds the browser-only version: ONE self-contained HTML page (no server, no build tooling at
// runtime). Used for the hosted test page and for running the app from a file or any static host.
//   node scripts/build-standalone.mjs        -> dist/gideon-universe.html (page fragment for publishing)
//                                               dist/index.html          (complete document for static hosting)
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const out = join(ROOT, 'dist');
mkdirSync(out, { recursive: true });

const res = await build({
  entryPoints: [join(ROOT, 'public/js/app.js')], bundle: true, format: 'iife', minify: true, write: false, target: 'es2020', charset: 'utf8', legalComments: 'none',
  plugins: [{ name: 'shared-root', setup(b) { b.onResolve({ filter: /^\/shared\// }, (a) => ({ path: join(ROOT, a.path) })); } }],
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync(join(ROOT, 'public/styles.css'), 'utf8');

// Adjustments for running inside a hosted page frame: web fonts with distinct b/d/p/q letterforms,
// a deliberate single dark look, and side gutters that clear a phone's system bars.
const extra = `
:root { color-scheme: dark; --font: "Nunito", ui-rounded, "Segoe UI", system-ui, sans-serif; --read: "Atkinson Hyperlegible", "Verdana", sans-serif; }
html, body { height: 100%; }
body { background-color: #0b1026; color: #f1f4ff; }
.topbar, .screen, .hud, .stage, .nav, .helpbar { padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
.modal { padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
`;
const page = `<title>Gideon's Universe</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Nunito:wght@500;700;800;900&display=swap">
<style>
${css}
${extra}</style>
<div id="stars" aria-hidden="true"></div>
<div id="app" role="application"><p class="boot">Loading…</p></div>
<div id="modal-root"></div>
<div id="toast" role="status" aria-live="polite"></div>
<script>window.GU_STANDALONE = true;</script>
<script>${js}</script>
`;
writeFileSync(join(out, 'gideon-universe.html'), page);
writeFileSync(join(out, 'index.html'), `<!doctype html><html lang="af"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>${page}</body></html>`);
console.log(`standalone build: ${(page.length / 1024).toFixed(0)} KB -> ${join(out, 'gideon-universe.html')}`);
