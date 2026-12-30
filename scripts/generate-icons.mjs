// Gera os ícones binários base a partir do SVG fonte (logo § Margem).
//
// Porquê: o push é só de texto. Os binários de ícone não vão no commit;
// são gerados no CI antes de o workflow os usar:
//   1. `npm install` corre o lifecycle `prepare` (package.json), que chama
//      este script e escreve icon.png / android-full.png / android-fg.png
//      / mono/*.png a partir de src-tauri/icons/marginalia.svg;
//   2. `npx tauri icon src-tauri/icons/icon.png` (Windows, Linux, Android)
//      gera a partir daí todos os tamanhos, .ico, .icns, mipmaps Android
//      e AppIcons iOS;
//   3. `scripts/android_icons.py` (Android) volta a chamar este script e
//      depois compõe launcher adaptativo, round e ícones de notificação.
//
// Sem dependências: só Node (zlib para o PNG). O SVG da marca é simples
// (retângulo arredondado + traços), por isso o rasterizador é analítico:
// distância ponto-segmento para a cobertura de cada traço e SDF do
// retângulo arredondado para o fundo, com anti-aliasing de 1px.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const iconsDir = join(root, 'src-tauri', 'icons');
const svg = readFileSync(join(iconsDir, 'marginalia.svg'), 'utf8');

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`${name}="([^"]*)"`));
  return m ? m[1] : null;
};
const hex = (s) => {
  const n = parseInt(s.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const vb = (attr(svg.match(/<svg[^>]*>/)[0], 'viewBox') || '0 0 100 100')
  .split(/[\s,]+/).map(Number);
const rectTag = svg.match(/<rect[^>]*>/)[0];
const bg = {
  w: Number(attr(rectTag, 'width')) || vb[2],
  h: Number(attr(rectTag, 'height')) || vb[3],
  rx: Number(attr(rectTag, 'rx')) || 0,
  fill: hex(attr(rectTag, 'fill') || '#000000'),
};

// Achata cada <path> em segmentos (M/L/H/V/C/Z, absolutos e relativos).
function flatten(d) {
  const tokens = d.match(/[MLHVCZmlhvcz]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  const segs = [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0;
  const num = () => Number(tokens[i++]);
  const line = (nx, ny) => { segs.push([x, y, nx, ny]); x = nx; y = ny; };
  while (i < tokens.length) {
    if (/[MLHVCZmlhvcz]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    switch (cmd.toUpperCase()) {
      case 'M': {
        x = num() + (rel ? x : 0); y = num() + (rel ? y : 0);
        sx = x; sy = y; cmd = rel ? 'l' : 'L'; break;
      }
      case 'L': line(num() + (rel ? x : 0), num() + (rel ? y : 0)); break;
      case 'H': line(num() + (rel ? x : 0), y); break;
      case 'V': line(x, num() + (rel ? y : 0)); break;
      case 'C': {
        const x0 = x, y0 = y;
        const x1 = num() + (rel ? x : 0), y1 = num() + (rel ? y : 0);
        const x2 = num() + (rel ? x : 0), y2 = num() + (rel ? y : 0);
        const x3 = num() + (rel ? x : 0), y3 = num() + (rel ? y : 0);
        const steps = 48;
        for (let s = 1; s <= steps; s++) {
          const t = s / steps, u = 1 - t;
          line(
            u*u*u*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x3,
            u*u*u*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y3,
          );
        }
        break;
      }
      case 'Z': line(sx, sy); break;
      default: i++;
    }
  }
  return segs;
}

const paths = [...svg.matchAll(/<path[^>]*>/g)].map((m) => ({
  segs: flatten(attr(m[0], 'd')),
  stroke: hex(attr(m[0], 'stroke') || '#ffffff'),
  width: Number(attr(m[0], 'stroke-width')) || 1,
}));

// Cobertura (0..1) dos traços, em pixels de saída, com o glifo escalado
// em torno do centro. Devolve também a cor por pixel (traços podem ter
// cores distintas; ganha o de maior cobertura).
function glyphCoverage(size, scale) {
  const cov = new Float32Array(size * size);
  const col = new Uint8Array(size * size * 3);
  const k = (size / vb[2]) * scale;
  const ox = size / 2 - (vb[0] + vb[2] / 2) * k;
  const oy = size / 2 - (vb[1] + vb[3] / 2) * k;
  for (const p of paths) {
    const r = (p.width / 2) * k;
    for (const [ax, ay, bx, by] of p.segs) {
      const x1 = ax * k + ox, y1 = ay * k + oy;
      const x2 = bx * k + ox, y2 = by * k + oy;
      const minX = Math.max(0, Math.floor(Math.min(x1, x2) - r - 1));
      const maxX = Math.min(size - 1, Math.ceil(Math.max(x1, x2) + r + 1));
      const minY = Math.max(0, Math.floor(Math.min(y1, y2) - r - 1));
      const maxY = Math.min(size - 1, Math.ceil(Math.max(y1, y2) + r + 1));
      const dx = x2 - x1, dy = y2 - y1;
      const len2 = dx * dx + dy * dy || 1;
      for (let py = minY; py <= maxY; py++) {
        for (let px = minX; px <= maxX; px++) {
          const cx = px + 0.5, cy = py + 0.5;
          let t = ((cx - x1) * dx + (cy - y1) * dy) / len2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ddx = cx - (x1 + t * dx), ddy = cy - (y1 + t * dy);
          const dist = Math.sqrt(ddx * ddx + ddy * ddy);
          const c = Math.min(1, Math.max(0, r + 0.5 - dist));
          const idx = py * size + px;
          if (c > cov[idx]) {
            cov[idx] = c;
            col[idx * 3] = p.stroke[0];
            col[idx * 3 + 1] = p.stroke[1];
            col[idx * 3 + 2] = p.stroke[2];
          }
        }
      }
    }
  }
  return { cov, col };
}

// Fundo: 'rounded' (cantos do SVG, transparente fora), 'square' (cheio)
// ou 'none' (transparente, só o glifo).
function render(size, { background = 'rounded', scale = 1, glyphColor = null } = {}) {
  const { cov, col } = glyphCoverage(size, scale);
  const rgba = new Uint8Array(size * size * 4);
  const rx = (bg.rx / vb[2]) * size;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const idx = py * size + px;
      let ba = 0;
      if (background === 'square') ba = 1;
      else if (background === 'rounded') {
        const qx = Math.abs(px + 0.5 - size / 2) - (size / 2 - rx);
        const qy = Math.abs(py + 0.5 - size / 2) - (size / 2 - rx);
        const sdf = Math.hypot(Math.max(qx, 0), Math.max(qy, 0))
          + Math.min(Math.max(qx, qy), 0) - rx;
        ba = Math.min(1, Math.max(0, 0.5 - sdf));
      }
      const ga = cov[idx];
      const gc = glyphColor || [col[idx * 3], col[idx * 3 + 1], col[idx * 3 + 2]];
      const a = ga + ba * (1 - ga);
      const o = idx * 4;
      if (a > 0) {
        for (let ch = 0; ch < 3; ch++) {
          rgba[o + ch] = Math.round((gc[ch] * ga + bg.fill[ch] * ba * (1 - ga)) / a);
        }
      }
      rgba[o + 3] = Math.round(a * 255);
    }
  }
  return rgba;
}

// PNG mínimo (RGBA, filtro Sub por linha, zlib do Node).
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function png(size, rgba) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    const ro = y * (size * 4 + 1);
    raw[ro] = 1; // Sub
    for (let x = 0; x < size * 4; x++) {
      const v = rgba[y * size * 4 + x];
      const left = x >= 4 ? rgba[y * size * 4 + x - 4] : 0;
      raw[ro + 1 + x] = (v - left) & 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8 bits, RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const out = [
  // Fonte do `tauri icon`: gera tamanhos, .ico, .icns, Android e iOS.
  ['icon.png', png(1024, render(1024, { scale: 0.76 }))],
  // Android: cheio para launcher/round/notificação grande;
  // foreground transparente com o glifo na zona segura adaptativa.
  ['android-full.png', png(1024, render(1024, { background: 'square', scale: 0.76 }))],
  ['android-fg.png', png(1024, render(1024, { background: 'none', scale: 0.62 }))],
  // Monocromáticos da marca.
  ['mono/logo-mono-dark.png', png(512, render(512, { background: 'none', scale: 0.76, glyphColor: [5, 5, 5] }))],
  ['mono/logo-mono-light.png', png(512, render(512, { background: 'none', scale: 0.76, glyphColor: [255, 255, 255] }))],
];
for (const [name, data] of out) {
  const dest = join(iconsDir, name);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, data);
  console.log(`ícone gerado do SVG: src-tauri/icons/${name} (${data.length} bytes)`);
}
