import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve(import.meta.dirname, '../public/icons');
fs.mkdirSync(outDir, { recursive: true });

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function renderHumanitorIcon(size, maskable) {
  const rgba = Buffer.alloc(size * size * 4);
  const s = (maskable ? 0.72 : 0.88) * (size / 64);
  const ox = size / 2;
  const oy = size / 2;
  const cornerR = maskable ? 0 : size * 0.23;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;

      let alpha = 255;
      if (cornerR > 0) {
        const rx = Math.max(cornerR - x, 0, x - (size - 1 - cornerR));
        const ry = Math.max(cornerR - y, 0, y - (size - 1 - cornerR));
        const d = Math.hypot(rx, ry);
        if (d > cornerR) alpha = 0;
        else if (d > cornerR - 1.2) alpha = Math.round(((cornerR - d) / 1.2) * 255);
      }
      if (alpha === 0) continue;

      // Deep slate-navy studio gradient (#1E293B -> #0F172A)
      const t = (x + y) / (size * 2);
      let r = Math.round(30 * (1 - t) + 15 * t);
      let g = Math.round(41 * (1 - t) + 23 * t);
      let b = Math.round(59 * (1 - t) + 42 * t);

      const nx = 32 + (x - ox) / s;
      const ny = 32 + (y - oy) / s;

      // Subtle Vitruvian orbital ring
      const ringDist = Math.abs(Math.hypot(nx - 32, ny - 32) - 22);
      if (ringDist <= 0.95) {
        r = Math.round(r * 0.6 + 59 * 0.4);
        g = Math.round(g * 0.6 + 130 * 0.4);
        b = Math.round(b * 0.6 + 246 * 0.4);
      }

      // Minimalist human figure (ivory white #F1F5F9)
      const head = Math.hypot(nx - 32, ny - 17.5) <= 4.9;
      const spine = distToSegment(nx, ny, 32, 24.5, 32, 39.2) <= 2.1;
      const leftArm = distToSegment(nx, ny, 32, 26.2, 21.5, 29.0) <= 1.9;
      const rightArm = distToSegment(nx, ny, 32, 26.2, 42.5, 29.0) <= 1.9;
      const leftLeg = distToSegment(nx, ny, 32, 39.2, 25.0, 50.5) <= 2.0;
      const rightLeg = distToSegment(nx, ny, 32, 39.2, 39.0, 50.5) <= 2.0;

      if (head || spine || leftArm || rightArm || leftLeg || rightLeg) {
        r = 241;
        g = 245;
        b = 249;
      }

      // Crimson heart anatomical accent
      if (Math.hypot(nx - 34.0, ny - 30.2) <= 2.5) {
        r = 225;
        g = 29;
        b = 72;
      }

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = alpha;
    }
  }

  return encodePng(size, size, rgba);
}

const targets = [
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-maskable-192.png', size: 192, maskable: true },
  { file: 'icon-maskable-512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: false },
];

for (const t of targets) {
  const png = renderHumanitorIcon(t.size, t.maskable);
  fs.writeFileSync(path.join(outDir, t.file), png);
}

console.log(`Generated ${targets.length} Humanitor PWA icons in ${outDir}`);
