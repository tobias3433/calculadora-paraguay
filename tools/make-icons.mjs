import * as PImage from 'pureimage';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const resDir = path.resolve(__dirname, '..', 'res');
const previewDir = path.resolve(__dirname, '..', 'build');

const font = PImage.registerFont('/system/fonts/Roboto-Regular.ttf', 'Roboto');
font.loadSync();

function roundedRectPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawBanknote(ctx, S, xFrac, yFrac, wFrac, hFrac) {
  const x = S * xFrac;
  const y = S * yFrac;
  const w = S * wFrac;
  const h = S * hFrac;
  const r = h * 0.17;

  // Soft drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.20)';
  roundedRectPath(ctx, x + S * 0.014, y + S * 0.024, w, h, r);
  ctx.fill();

  // Banknote body
  ctx.fillStyle = '#FFFDF9';
  roundedRectPath(ctx, x, y, w, h, r);
  ctx.fill();

  // Inner frame
  ctx.strokeStyle = '#D8C7A2';
  ctx.lineWidth = Math.max(1, S * 0.011);
  roundedRectPath(ctx, x + w * 0.055, y + h * 0.085, w * 0.89, h * 0.83, r * 0.65);
  ctx.stroke();

  // Red side accents
  ctx.fillStyle = '#D43D33';
  roundedRectPath(ctx, x + w * 0.105, y + h * 0.34, w * 0.07, h * 0.32, h * 0.035);
  ctx.fill();
  roundedRectPath(ctx, x + w * 0.825, y + h * 0.34, w * 0.07, h * 0.32, h * 0.035);
  ctx.fill();

  // Gold coin
  const cx = x + w / 2;
  const cy = y + h / 2;
  const gr = h * 0.31;
  ctx.fillStyle = '#E8BE63';
  ctx.beginPath();
  ctx.arc(cx, cy, gr, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C39232';
  ctx.lineWidth = Math.max(1, S * 0.008);
  ctx.beginPath();
  ctx.arc(cx, cy, gr * 0.84, 0, Math.PI * 2);
  ctx.stroke();

  // Guaraní sign
  ctx.fillStyle = '#0B4E3D';
  ctx.font = `${Math.round(gr * 1.42)}px Roboto`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('₲', cx, cy + gr * 0.03);
}

function drawLegacyIcon(size) {
  const img = PImage.make(size, size);
  const ctx = img.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  // Rounded square background
  ctx.save();
  roundedRectPath(ctx, 0, 0, size, size, size * 0.22);
  ctx.clip();
  ctx.fillStyle = '#0F6B54';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
  ctx.beginPath();
  ctx.arc(size * 0.16, size * 0.10, size * 0.56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.beginPath();
  ctx.arc(size * 0.94, size * 0.96, size * 0.50, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawBanknote(ctx, size, 0.13, 0.27, 0.74, 0.46);
  return img;
}

function drawAdaptiveForeground(size) {
  const img = PImage.make(size, size);
  const ctx = img.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  drawBanknote(ctx, size, 0.24, 0.34, 0.52, 0.32);
  return img;
}

async function savePng(img, outPath) {
  await PImage.encodePNGToStream(img, fs.createWriteStream(outPath));
}

const densities = [
  ['mdpi', 1],
  ['hdpi', 1.5],
  ['xhdpi', 2],
  ['xxhdpi', 3],
  ['xxxhdpi', 4],
];

for (const [density, scale] of densities) {
  const dir = path.join(resDir, `mipmap-${density}`);
  fs.mkdirSync(dir, { recursive: true });

  const legacySize = Math.round(48 * scale);
  await savePng(drawLegacyIcon(legacySize), path.join(dir, 'ic_launcher.png'));

  const foregroundSize = Math.round(108 * scale);
  await savePng(drawAdaptiveForeground(foregroundSize), path.join(dir, 'ic_launcher_foreground.png'));
  console.log(`Generated ${density}: legacy ${legacySize}px, foreground ${foregroundSize}px`);
}

// Large previews for visual inspection
fs.mkdirSync(previewDir, { recursive: true });
await savePng(drawLegacyIcon(512), path.join(previewDir, 'icon-preview.png'));
const fgPreview = PImage.make(512, 512);
const fgCtx = fgPreview.getContext('2d');
fgCtx.clearRect(0, 0, 512, 512);
fgCtx.fillStyle = '#0F6B54';
fgCtx.fillRect(0, 0, 512, 512);
drawBanknote(fgCtx, 512, 0.234, 0.34, 0.532, 0.32);
await savePng(fgPreview, path.join(previewDir, 'icon-adaptive-preview.png'));
console.log('Done.');
