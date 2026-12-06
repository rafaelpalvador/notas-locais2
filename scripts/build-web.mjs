#!/usr/bin/env node
/**
 * Compila os módulos em web/ (HTML + CSS + JS) para src/index.html,
 * preservando os marcadores usados pelo Tauri e pelo workflow compilar.yml.
 *
 * Uso:
 *   node scripts/build-web.mjs          # gera src/index.html
 *   node scripts/build-web.mjs --check  # verifica se src/index.html está atualizado
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'web/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

const read = rel => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');

const template = read(manifest.template);
const css = manifest.styles
  .map(f => `/* >>> ${f} */\n${read(f).trimEnd()}`)
  .join('\n\n');
const js = manifest.scripts
  .map(f => `/* >>> ${f} */\n${read(f).trimEnd()}`)
  .join('\n\n');

// Validação de sintaxe JS antes de gravar
try {
  new Function(js);
} catch (err) {
  console.error('❌ Erro de sintaxe no JS compilado:', err.message);
  process.exit(1);
}

// Preserva marcadores obrigatórios usados pelo GitHub Actions (compilar.yml)
for (const marker of ["/*BUILD*/{v:'dev',d:'',c:''}", "/*GOOGLE*/{id:'',secret:''}"]) {
  if (!js.includes(marker)) {
    console.error(`❌ Marcador obrigatório ausente no bundle: ${marker}`);
    process.exit(1);
  }
}

const outHtml = template
  .replace('<!--INJECT:CSS-->', () => css)
  .replace('<!--INJECT:JS-->', () => js);

const outPath = path.join(root, manifest.out);
const checkOnly = process.argv.includes('--check');

if (checkOnly) {
  const cur = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8').replace(/\r\n/g, '\n') : '';
  if (cur !== outHtml) {
    console.error('❌ src/index.html está desatualizado em relação a web/. Rode: npm run build:web');
    process.exit(1);
  }
  console.log(`✓ ${manifest.out} está sincronizado (${manifest.styles.length} CSS, ${manifest.scripts.length} JS, ${(outHtml.length / 1024).toFixed(1)} KB)`);
} else {
  fs.writeFileSync(outPath, outHtml, 'utf8');
  console.log(`✓ Gerado ${manifest.out} (${manifest.styles.length} CSS, ${manifest.scripts.length} JS, ${(outHtml.length / 1024).toFixed(1)} KB)`);
}
