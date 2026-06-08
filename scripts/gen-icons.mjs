/**
 * Generate PWA icons with no image dependencies.
 * Draws the Benang Merah mark: a 2x2 grid of the four difficulty colors on a
 * dark background. Run with: node scripts/gen-icons.mjs
 */
import zlib from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const BG = [15, 18, 22]; // #0f1216
const TILES = [
  [242, 200, 75], // mudah  yellow #f2c84b
  [143, 192, 78], // sedang green  #8fc04e
  [106, 163, 224], // sulit blue   #6aa3e0
  [176, 122, 209], // rumit purple #b07ad1
];

// ---- minimal PNG encoder (RGBA, 8-bit) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  // 10,11,12 = compression, filter, interlace = 0
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- drawing ----
function inRoundedRect(x, y, rx, ry, w, h, r) {
  if (x < rx || x >= rx + w || y < ry || y >= ry + h) return false;
  // Distance into the nearest horizontal/vertical edges.
  const nx = Math.min(x - rx, rx + w - 1 - x);
  const ny = Math.min(y - ry, ry + h - 1 - y);
  if (nx >= r || ny >= r) return true; // not within a corner zone
  // Within a corner zone: test against the corner circle of radius r.
  const dx = r - nx;
  const dy = r - ny;
  return dx * dx + dy * dy <= r * r;
}

function drawIcon(size, marginRatio) {
  const rgba = Buffer.alloc(size * size * 4);
  const margin = Math.round(size * marginRatio);
  const gap = Math.round(size * 0.045);
  const tile = Math.floor((size - 2 * margin - gap) / 2);
  const radius = Math.round(tile * 0.18);
  const positions = [
    [margin, margin],
    [margin + tile + gap, margin],
    [margin, margin + tile + gap],
    [margin + tile + gap, margin + tile + gap],
  ];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let color = BG;
      for (let t = 0; t < 4; t++) {
        const [px, py] = positions[t];
        if (inRoundedRect(x, y, px, py, tile, tile, radius)) {
          color = TILES[t];
          break;
        }
      }
      const i = (y * size + x) * 4;
      rgba[i] = color[0];
      rgba[i + 1] = color[1];
      rgba[i + 2] = color[2];
      rgba[i + 3] = 255;
    }
  }
  return encodePNG(size, size, rgba);
}

const outDir = resolve("public/icons");
mkdirSync(outDir, { recursive: true });

const files = [
  ["icon-192.png", 192, 0.135],
  ["icon-512.png", 512, 0.135],
  ["icon-maskable-512.png", 512, 0.26], // extra padding for the maskable safe zone
  ["apple-touch-icon.png", 180, 0.135],
];
for (const [name, size, margin] of files) {
  writeFileSync(resolve(outDir, name), drawIcon(size, margin));
  console.log(`✓ ${name} (${size}x${size})`);
}

// Favicon for the app router (src/app/icon.png)
writeFileSync(resolve("src/app/icon.png"), drawIcon(256, 0.11));
console.log("✓ src/app/icon.png (256x256)");
