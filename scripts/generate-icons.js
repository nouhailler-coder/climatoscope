// Pure Node.js script to generate crisp Light Scientific PNG/ICO icons for PWA
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function createCRC32Table() {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
}

const crcTable = createCRC32Table();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function blendPixel(buf, offset, r, g, b, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  const inv = 1 - a;
  buf[offset] = Math.round(buf[offset] * inv + r * a);
  buf[offset + 1] = Math.round(buf[offset + 1] * inv + g * a);
  buf[offset + 2] = Math.round(buf[offset + 2] * inv + b * a);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

function generatePNG(width, height, mode = 'any') {
  // mode: 'any' (rounded card), 'maskable' (full-bleed safe-zone padded), 'apple' (full opaque)
  const rowBytes = 1 + width * 4;
  const rawData = Buffer.alloc(rowBytes * height);

  const cx = width / 2;
  const cy = height / 2;
  // Safe zone scaling: maskable uses 0.74 scale inside full bleed, standard uses 0.94
  const scale = mode === 'maskable' ? (width / 36) * 0.74 : (width / 36) * 0.92;
  const ox = cx - 18 * scale;
  const oy = cy - 18 * scale;

  // Sample the climate signal wave polyline in 36x36 coordinate space
  const waveSegments = [];
  const p0 = { x: 6.5, y: 23 };
  const p1 = { x: 11, y: 24.5 };
  const p2 = { x: 14, y: 14 };
  const p3 = { x: 18.5, y: 16.5 };
  const p4 = { x: 23, y: 19 };
  const p5 = { x: 26.5, y: 10.5 };
  const p6 = { x: 30.5, y: 12 };

  const steps = 40;
  let prev = cubicPoint(p0, p1, p2, p3, 0);
  for (let i = 1; i <= steps; i++) {
    const pt = cubicPoint(p0, p1, p2, p3, i / steps);
    waveSegments.push([prev, pt]);
    prev = pt;
  }
  prev = cubicPoint(p3, p4, p5, p6, 0);
  for (let i = 1; i <= steps; i++) {
    const pt = cubicPoint(p3, p4, p5, p6, i / steps);
    waveSegments.push([prev, pt]);
    prev = pt;
  }

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowBytes;
    rawData[rowOffset] = 0;

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      // Base Light Scientific background (#F7F8F5)
      rawData[pxOffset] = 247;
      rawData[pxOffset + 1] = 248;
      rawData[pxOffset + 2] = 245;
      rawData[pxOffset + 3] = 255;

      // Rounded rect alpha for standard 'any' icon
      if (mode === 'any') {
        const cornerR = width * 0.24;
        const inset = width * 0.02;
        const rx = Math.max(0, Math.abs(x - cx) - (width / 2 - inset - cornerR));
        const ry = Math.max(0, Math.abs(y - cy) - (height / 2 - inset - cornerR));
        const cornerDist = Math.hypot(rx, ry) - cornerR;
        if (cornerDist > 0.7) {
          rawData[pxOffset + 3] = 0;
          continue;
        } else if (cornerDist > -0.7) {
          rawData[pxOffset + 3] = Math.round(255 * (1 - (cornerDist + 0.7) / 1.4));
        }
        // Subtle sage border (#DCE2DB)
        if (cornerDist > -width * 0.032 && cornerDist <= 0.5) {
          blendPixel(rawData, pxOffset, 220, 226, 219, 0.9);
        }
      }

      // Map pixel to 36x36 emblem coordinates
      const gx = (x - ox) / scale;
      const gy = (y - oy) / scale;
      const distCenter = Math.hypot(gx - 18, gy - 18);

      // Outer dashed calibration ring (#789681, r=14.2)
      const ringDiff = Math.abs(distCenter - 14.2);
      if (ringDiff < 0.65) {
        const angle = Math.atan2(gy - 18, gx - 18);
        if (Math.sin(angle * 16) > -0.15) {
          blendPixel(rawData, pxOffset, 120, 150, 129, 0.72 * (1 - ringDiff / 0.65));
        }
      }

      // Earth ocean core (#EAF2F5 fill, #719DB5 stroke, r=10.2)
      if (distCenter <= 10.6) {
        if (distCenter <= 10.0) {
          blendPixel(rawData, pxOffset, 234, 242, 245, 1);

          // Equator line
          const eqDist = Math.abs(gy - 18);
          if (eqDist < 0.55) {
            blendPixel(rawData, pxOffset, 113, 157, 181, 0.78 * (1 - eqDist / 0.55));
          }

          // Latitude ellipse (rx=10.2, ry=4)
          const latVal = Math.sqrt(((gx - 18) / 10.2) ** 2 + ((gy - 18) / 4) ** 2);
          const latDist = Math.abs(latVal - 1) * 5.2;
          if (latDist < 0.55) {
            blendPixel(rawData, pxOffset, 113, 157, 181, 0.65 * (1 - latDist / 0.55));
          }

          // Longitude meridian (rx=4.4, ry=10.2)
          const lonVal = Math.sqrt(((gx - 18) / 4.4) ** 2 + ((gy - 18) / 10.2) ** 2);
          const lonDist = Math.abs(lonVal - 1) * 4.4;
          if (lonDist < 0.55) {
            blendPixel(rawData, pxOffset, 54, 92, 74, 0.5 * (1 - lonDist / 0.55));
          }
        }

        // Globe border (#719DB5)
        const borderDist = Math.abs(distCenter - 10.2);
        if (borderDist < 0.75) {
          blendPixel(rawData, pxOffset, 113, 157, 181, 0.95 * (1 - borderDist / 0.75));
        }
      }

      // Climate signal wave (#365C4A)
      let minWaveDist = 999;
      for (let i = 0; i < waveSegments.length; i++) {
        const [a, b] = waveSegments[i];
        const d = distToSegment(gx, gy, a.x, a.y, b.x, b.y);
        if (d < minWaveDist) minWaveDist = d;
      }
      if (minWaveDist < 1.15) {
        const alpha = minWaveDist < 0.7 ? 1 : 1 - (minWaveDist - 0.7) / 0.45;
        blendPixel(rawData, pxOffset, 54, 92, 74, alpha);
      }

      // Terracotta observation point (#C26B4F at 26.5, 12)
      const ptDist = Math.hypot(gx - 26.5, gy - 12);
      if (ptDist < 2.35) {
        const alpha = ptDist < 1.85 ? 1 : 1 - (ptDist - 1.85) / 0.5;
        blendPixel(rawData, pxOffset, 194, 107, 79, alpha);
      } else if (Math.abs(ptDist - 3.5) < 0.55) {
        blendPixel(rawData, pxOffset, 194, 107, 79, 0.5 * (1 - Math.abs(ptDist - 3.5) / 0.55));
      }
    }
  }

  const compressedData = zlib.deflateSync(rawData);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;

  return Buffer.concat([
    signature,
    createChunk('IHDR', ihdrData),
    createChunk('IDAT', compressedData),
    createChunk('IEND', Buffer.alloc(0)),
  ]);
}

function createChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const crcVal = crc32(chunk.subarray(4, 8 + len));
  chunk.writeUInt32BE(crcVal, 8 + len);
  return chunk;
}

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), generatePNG(192, 192, 'any'));
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), generatePNG(512, 512, 'any'));
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), generatePNG(512, 512, 'maskable'));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), generatePNG(180, 180, 'apple'));
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), generatePNG(32, 32, 'any'));

console.log('Generated Light Scientific PWA PNG and ICO icons successfully.');
