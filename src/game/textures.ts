import * as THREE from 'three';
import { getWeaponSkinSpec, WeaponSkinId, ZoneId } from './types';

export interface ProceduralTextureSet {
  floorMap: THREE.CanvasTexture;
  floorRoughness: THREE.CanvasTexture;
  floorNormal: THREE.CanvasTexture;
  floorEmissive?: THREE.CanvasTexture;
  coverMap: THREE.CanvasTexture;
  coverRoughness: THREE.CanvasTexture;
  coverNormal: THREE.CanvasTexture;
  dispose: () => void;
}

let cachedContactTexture: THREE.CanvasTexture | null = null;

export function getContactShadowTexture(): THREE.CanvasTexture {
  if (cachedContactTexture) return cachedContactTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedContactTexture = tex;
  return tex;
}

const weaponSkinTexCache = new Map<WeaponSkinId, THREE.CanvasTexture>();

export function getWeaponSkinTexture(skinId: WeaponSkinId): THREE.CanvasTexture {
  const cached = weaponSkinTexCache.get(skinId);
  if (cached) return cached;

  const skin = getWeaponSkinSpec(skinId);
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = skin.primaryHex;
  ctx.fillRect(0, 0, size, size);

  if (skin.pattern === 'solid') {
    for (let y = 0; y < size; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y, size, 1.5);
    }
  } else if (skin.pattern === 'circuit') {
    ctx.strokeStyle = skin.secondaryHex;
    ctx.lineWidth = 2.2;
    for (let i = 16; i < size; i += 28) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(i + 12, i);
      ctx.lineTo(i + 24, i + 12);
      ctx.lineTo(size, i + 12);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.fillRect(0, 52, size, 12);
  } else if (skin.pattern === 'camo') {
    const blobs = [
      { x: 18, y: 20, w: 46, h: 24, c: skin.secondaryHex },
      { x: 74, y: 12, w: 42, h: 28, c: '#d6b685' },
      { x: 34, y: 64, w: 54, h: 26, c: '#3f3524' },
      { x: 88, y: 78, w: 38, h: 32, c: skin.secondaryHex },
      { x: 8, y: 92, w: 44, h: 24, c: '#d6b685' },
    ];
    for (const b of blobs) {
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, b.w * 0.5, b.h * 0.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (skin.pattern === 'frost') {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(0.5, skin.primaryHex);
    grad.addColorStop(1, skin.secondaryHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 10; k++) {
      const sx = (k * 29) % size;
      const sy = (k * 43) % size;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 24, sy + 14);
      ctx.lineTo(sx + 8, sy + 28);
      ctx.closePath();
      ctx.stroke();
    }
  } else if (skin.pattern === 'carbon') {
    const cell = 8;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const odd = ((x / cell) + (y / cell)) % 2 === 0;
        ctx.fillStyle = odd ? '#27272a' : '#111114';
        ctx.fillRect(x, y, cell, cell);
        ctx.fillStyle = odd ? 'rgba(255,255,255,0.08)' : 'rgba(244,63,94,0.06)';
        ctx.fillRect(x, y, cell * 0.5, cell * 0.5);
      }
    }
  } else if (skin.pattern === 'magma') {
    ctx.fillStyle = '#1c1412';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 3.2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 24);
      ctx.lineTo(44, i * 24 + 14);
      ctx.lineTo(88, i * 24 - 8);
      ctx.lineTo(size, i * 24 + 10);
      ctx.stroke();
    }
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  } else if (skin.pattern === 'gold') {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.45, '#eab308');
    grad.addColorStop(0.85, '#a16207');
    grad.addColorStop(1, '#fde047');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, size - 20, size - 20);
  } else if (skin.pattern === 'chrome') {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.3, '#818cf8');
    grad.addColorStop(0.6, '#e2e8f0');
    grad.addColorStop(1, '#c084fc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(0, 36, size, 14);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  weaponSkinTexCache.set(skinId, tex);
  return tex;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  anisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a Tangent-Space Normal Map via 3x3 Sobel filter over a height canvas.
 */
function createNormalFromHeight(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number): number => {
    const wx = (x + w) % w;
    const wy = (y + h) % h;
    return srcData[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;

      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  return configureTexture(outCanvas, repeatX, repeatY, false, anisotropy);
}

export function createZoneTextures(zone: ZoneId, anisotropy: number): ProceduralTextureSet {
  const size = 512;
  const [fCan, fCtx] = makeCanvas(size);
  const [fhCan, fhCtx] = makeCanvas(size);
  const [frCan, frCtx] = makeCanvas(size);

  const [cCan, cCtx] = makeCanvas(size);
  const [chCan, chCtx] = makeCanvas(size);
  const [crCan, crCtx] = makeCanvas(size);

  let feCan: HTMLCanvasElement | null = null;
  let feCtx: CanvasRenderingContext2D | null = null;

  if (zone === 'cyber') {
    // High-detail tactical steel deck plating with brushed wear & oil sheen
    fCtx.fillStyle = '#0e1624';
    fCtx.fillRect(0, 0, size, size);
    fhCtx.fillStyle = '#808080';
    fhCtx.fillRect(0, 0, size, size);
    frCtx.fillStyle = '#747474';
    frCtx.fillRect(0, 0, size, size);

    // Subtle sub-panel grid
    fCtx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
    fCtx.lineWidth = 3;
    fhCtx.strokeStyle = '#383838';
    fhCtx.lineWidth = 4;
    for (let g = 0; g <= size; g += 256) {
      fCtx.beginPath();
      fCtx.moveTo(g, 0);
      fCtx.lineTo(g, size);
      fCtx.moveTo(0, g);
      fCtx.lineTo(size, g);
      fCtx.stroke();

      fhCtx.beginPath();
      fhCtx.moveTo(g, 0);
      fhCtx.lineTo(g, size);
      fhCtx.moveTo(0, g);
      fhCtx.lineTo(size, g);
      fhCtx.stroke();
    }

    // Fine brushed aluminum grain & tactical micro-scratches
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 10 + Math.random() * 34;
      fCtx.fillStyle = i % 5 === 0 ? 'rgba(56, 189, 248, 0.055)' : 'rgba(148, 163, 184, 0.055)';
      fCtx.fillRect(x, y, len, 1.4);
      fhCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)';
      fhCtx.fillRect(x, y, len, 1.6);
      if (i % 18 === 0) {
        frCtx.fillStyle = 'rgba(42, 42, 42, 0.35)';
        frCtx.fillRect(x, y, len * 1.3, 6);
      }
    }

    // Beveled plate grooves + recessed inner tech seams
    fCtx.strokeStyle = '#060a12';
    fCtx.lineWidth = 8;
    fCtx.strokeRect(4, 4, size - 8, size - 8);
    fhCtx.strokeStyle = '#141414';
    fhCtx.lineWidth = 10;
    fhCtx.strokeRect(4, 4, size - 8, size - 8);

    fCtx.strokeStyle = 'rgba(6, 182, 212, 0.34)';
    fCtx.lineWidth = 2.5;
    fCtx.strokeRect(40, 40, size - 80, size - 80);
    fhCtx.strokeStyle = '#3c3c3c';
    fhCtx.lineWidth = 5;
    fhCtx.strokeRect(40, 40, size - 80, size - 80);

    // Corner hex bolts
    for (const bx of [26, size - 26, size * 0.5 - 22, size * 0.5 + 22]) {
      for (const by of [26, size - 26]) {
        fCtx.fillStyle = '#06b6d4';
        fCtx.fillRect(bx - 5, by - 5, 10, 10);
        fhCtx.fillStyle = '#e5e5e5';
        fhCtx.beginPath();
        fhCtx.arc(bx, by, 7, 0, Math.PI * 2);
        fhCtx.fill();
      }
    }

    frCtx.strokeStyle = '#282828';
    frCtx.lineWidth = 10;
    frCtx.strokeRect(4, 4, size - 8, size - 8);

    // Armored Cover Block with milled ribs, rivets & hazard chevron stripe
    cCtx.fillStyle = '#1a253a';
    cCtx.fillRect(0, 0, size, size);
    chCtx.fillStyle = '#909090';
    chCtx.fillRect(0, 0, size, size);
    crCtx.fillStyle = '#525252';
    crCtx.fillRect(0, 0, size, size);

    for (let y = 44; y < size; y += 72) {
      cCtx.fillStyle = '#23334d';
      cCtx.fillRect(28, y, size - 56, 44);
      chCtx.fillStyle = '#cecece';
      chCtx.fillRect(28, y, size - 56, 44);
    }
    for (let i = 0; i < 800; i++) {
      cCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
      cCtx.fillRect(Math.random() * size, Math.random() * size, 18, 2);
    }
    cCtx.fillStyle = '#0ea5e9';
    cCtx.fillRect(0, 236, size, 30);
    chCtx.fillStyle = '#2c2c2c';
    chCtx.fillRect(0, 232, size, 38);
    crCtx.fillStyle = '#9c9c9c';
    crCtx.fillRect(0, 236, size, 30);
  } else if (zone === 'desert') {
    // Wind-rippled sandstone, silica grit & sun-baked fractures
    fCtx.fillStyle = '#ba8452';
    fCtx.fillRect(0, 0, size, size);
    fhCtx.fillStyle = '#787878';
    fhCtx.fillRect(0, 0, size, size);
    frCtx.fillStyle = '#dedede';
    frCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 14) {
      const bright = (y / 14) % 2 === 0;
      fCtx.fillStyle = bright ? 'rgba(235, 190, 134, 0.34)' : 'rgba(112, 68, 32, 0.24)';
      fhCtx.fillStyle = bright ? 'rgba(236, 236, 236, 0.36)' : 'rgba(34, 34, 34, 0.36)';
      fCtx.beginPath();
      fhCtx.beginPath();
      fCtx.moveTo(0, y);
      fhCtx.moveTo(0, y);
      for (let x = 0; x <= size; x += 24) {
        const wave = Math.sin((x / size) * Math.PI * 4 + y * 0.045) * 6.5;
        fCtx.lineTo(x, y + wave);
        fhCtx.lineTo(x, y + wave);
      }
      fCtx.lineTo(size, y + 11);
      fCtx.lineTo(0, y + 11);
      fhCtx.lineTo(size, y + 11);
      fhCtx.lineTo(0, y + 11);
      fCtx.closePath();
      fhCtx.closePath();
      fCtx.fill();
      fhCtx.fill();
    }

    // Natural pebbles, mineral speckles & silica grains
    for (let i = 0; i < 3200; i++) {
      const px = Math.random() * size;
      const py = Math.random() * size;
      const r = i % 18 === 0 ? 4.4 : 2.0;
      fCtx.fillStyle = i % 2 === 0 ? 'rgba(255, 232, 196, 0.17)' : 'rgba(78, 48, 22, 0.19)';
      fCtx.fillRect(px, py, r, r);
      fhCtx.fillStyle = i % 18 === 0 ? '#dfdfdf' : '#646464';
      fhCtx.fillRect(px, py, r, r);
      if (i % 28 === 0) {
        frCtx.fillStyle = '#9e9e9e';
        frCtx.fillRect(px, py, r * 1.3, r * 1.3);
      }
    }

    // Corrugated steel shipping container & weathered sandstone bunker
    cCtx.fillStyle = '#6f6456';
    cCtx.fillRect(0, 0, size, size);
    chCtx.fillStyle = '#808080';
    chCtx.fillRect(0, 0, size, size);
    crCtx.fillStyle = '#a8a8a8';
    crCtx.fillRect(0, 0, size, size);

    for (let x = 0; x < size; x += 48) {
      cCtx.fillStyle = x % 96 === 0 ? '#594f43' : '#827666';
      cCtx.fillRect(x, 0, 32, size);
      chCtx.fillStyle = x % 96 === 0 ? '#4e4e4e' : '#c6c6c6';
      chCtx.fillRect(x, 0, 28, size);
    }
    // Sun-bleached hazard stripe, rust streaks & sand dust splash
    cCtx.fillStyle = '#d97706';
    cCtx.fillRect(0, 52, size, 30);
    for (let i = 0; i < 40; i++) {
      cCtx.fillStyle = 'rgba(120, 53, 15, 0.25)';
      cCtx.fillRect(Math.random() * size, 52, 4 + Math.random() * 8, 40 + Math.random() * 90);
    }
    cCtx.fillStyle = 'rgba(42, 28, 16, 0.36)';
    cCtx.fillRect(0, 400, size, 112);

    crCtx.fillStyle = '#646464';
    crCtx.fillRect(0, 52, size, 30);
  } else if (zone === 'jungle') {
    // Damp jungle stone slabs, lush moss clusters & wet specular puddles
    fCtx.fillStyle = '#34492b';
    fCtx.fillRect(0, 0, size, size);
    fhCtx.fillStyle = '#7c7c7c';
    fhCtx.fillRect(0, 0, size, size);
    frCtx.fillStyle = '#acacac';
    frCtx.fillRect(0, 0, size, size);

    fCtx.strokeStyle = '#212e1a';
    fCtx.lineWidth = 7;
    fhCtx.strokeStyle = '#202020';
    fhCtx.lineWidth = 9;
    for (let g = 0; g <= size; g += 128) {
      fCtx.beginPath();
      fCtx.moveTo(g, 0);
      fCtx.lineTo(g, size);
      fCtx.moveTo(0, g);
      fCtx.lineTo(size, g);
      fCtx.stroke();

      fhCtx.beginPath();
      fhCtx.moveTo(g, 0);
      fhCtx.lineTo(g, size);
      fhCtx.moveTo(0, g);
      fhCtx.lineTo(size, g);
      fhCtx.stroke();
    }

    for (let i = 0; i < 2400; i++) {
      const px = Math.random() * size;
      const py = Math.random() * size;
      const r = 2.5 + Math.random() * 7.5;
      const isMoss = i % 3 !== 0;
      fCtx.fillStyle = isMoss
        ? i % 2 === 0
          ? 'rgba(74, 128, 54, 0.32)'
          : 'rgba(36, 76, 30, 0.30)'
        : 'rgba(94, 88, 74, 0.24)';
      fCtx.beginPath();
      fCtx.arc(px, py, r, 0, Math.PI * 2);
      fCtx.fill();

      fhCtx.fillStyle = isMoss ? 'rgba(214, 214, 214, 0.24)' : 'rgba(92, 92, 92, 0.24)';
      fhCtx.fillRect(px, py, r, r);

      if (i % 16 === 0) {
        frCtx.fillStyle = 'rgba(42, 42, 42, 0.48)';
        frCtx.beginPath();
        frCtx.arc(px, py, r * 2.5, 0, Math.PI * 2);
        frCtx.fill();
      }
    }

    // Weathered mossy concrete bunker walls
    cCtx.fillStyle = '#4a5543';
    cCtx.fillRect(0, 0, size, size);
    chCtx.fillStyle = '#8a8a8a';
    chCtx.fillRect(0, 0, size, size);
    crCtx.fillStyle = '#b0b0b0';
    crCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 64) {
      cCtx.fillStyle = y % 128 === 0 ? '#3d4737' : '#56624e';
      cCtx.fillRect(0, y, size, 56);
      chCtx.fillStyle = y % 128 === 0 ? '#6e6e6e' : '#b8b8b8';
      chCtx.fillRect(0, y, size, 52);
    }
    for (let i = 0; i < 110; i++) {
      const mx = Math.random() * size;
      const mh = 30 + Math.random() * 140;
      cCtx.fillStyle = 'rgba(52, 114, 40, 0.55)';
      cCtx.fillRect(mx, 0, 8 + Math.random() * 14, mh);
    }
    cCtx.fillStyle = '#22c55e';
    cCtx.fillRect(0, 228, size, 24);
    crCtx.fillStyle = '#606060';
    crCtx.fillRect(0, 228, size, 24);
  } else if (zone === 'volcano') {
    // Charred Basalt Stone + Obsidian Shards + Glowing Magma Fissures
    const [eCan, eCtx] = makeCanvas(size);
    feCan = eCan;
    feCtx = eCtx;

    fCtx.fillStyle = '#1b1716';
    fCtx.fillRect(0, 0, size, size);
    fhCtx.fillStyle = '#909090';
    fhCtx.fillRect(0, 0, size, size);
    frCtx.fillStyle = '#b6b6b6';
    frCtx.fillRect(0, 0, size, size);
    feCtx.fillStyle = '#000000';
    feCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 2800; i++) {
      const px = Math.random() * size;
      const py = Math.random() * size;
      const s = 2.5 + Math.random() * 5.0;
      fCtx.fillStyle = i % 4 === 0 ? 'rgba(72, 62, 58, 0.45)' : 'rgba(10, 8, 8, 0.45)';
      fCtx.fillRect(px, py, s, s);
      fhCtx.fillStyle = i % 3 === 0 ? '#c8c8c8' : '#545454';
      fhCtx.fillRect(px, py, s, s);
      if (i % 7 === 0) {
        frCtx.fillStyle = '#343434';
        frCtx.fillRect(px, py, s * 1.5, s * 1.5);
      }
    }

    for (let v = 0; v < 9; v++) {
      let cx = (v / 9) * size + Math.random() * 44;
      let cy = Math.random() * size;
      fCtx.strokeStyle = '#ea580c';
      fCtx.lineWidth = 4.6;
      fhCtx.strokeStyle = '#101010';
      fhCtx.lineWidth = 9;
      feCtx.strokeStyle = '#ff6b1a';
      feCtx.lineWidth = 6.0;

      fCtx.beginPath();
      fhCtx.beginPath();
      feCtx.beginPath();
      fCtx.moveTo(cx, cy);
      fhCtx.moveTo(cx, cy);
      feCtx.moveTo(cx, cy);

      for (let seg = 0; seg < 8; seg++) {
        cx += 38 + Math.random() * 34;
        cy += (Math.random() - 0.5) * 72;
        fCtx.lineTo(cx, cy);
        fhCtx.lineTo(cx, cy);
        feCtx.lineTo(cx, cy);
      }
      fCtx.stroke();
      fhCtx.stroke();
      feCtx.stroke();

      feCtx.strokeStyle = '#fde047';
      feCtx.lineWidth = 2.0;
      feCtx.stroke();
    }

    // Scorched Obsidian Bunker Armor
    cCtx.fillStyle = '#241e1d';
    cCtx.fillRect(0, 0, size, size);
    chCtx.fillStyle = '#888888';
    chCtx.fillRect(0, 0, size, size);
    crCtx.fillStyle = '#5e5e5e';
    crCtx.fillRect(0, 0, size, size);

    for (let y = 32; y < size; y += 88) {
      cCtx.fillStyle = '#312826';
      cCtx.fillRect(20, y, size - 40, 60);
      chCtx.fillStyle = '#cecece';
      chCtx.fillRect(20, y, size - 40, 60);
    }
    cCtx.fillStyle = '#f97316';
    cCtx.fillRect(0, 240, size, 22);
    crCtx.fillStyle = '#2c2c2c';
    crCtx.fillRect(0, 240, size, 22);
  } else {
    // Glacial Snow Drifts & Fractured Mirror Arctic Ice
    fCtx.fillStyle = '#cde3f7';
    fCtx.fillRect(0, 0, size, size);
    fhCtx.fillStyle = '#909090';
    fhCtx.fillRect(0, 0, size, size);
    frCtx.fillStyle = '#444444';
    frCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1600; i++) {
      const px = Math.random() * size;
      const py = Math.random() * size;
      fCtx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.52)' : 'rgba(125, 211, 252, 0.25)';
      fCtx.fillRect(px, py, 18, 5);
      fhCtx.fillStyle = i % 2 === 0 ? '#c0c0c0' : '#646464';
      fhCtx.fillRect(px, py, 18, 5);
    }

    fCtx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
    fCtx.lineWidth = 3.2;
    fhCtx.strokeStyle = '#1e1e1e';
    fhCtx.lineWidth = 4.5;
    for (let k = 0; k < 8; k++) {
      const sx = Math.random() * size;
      const sy = Math.random() * size;
      fCtx.beginPath();
      fhCtx.beginPath();
      fCtx.moveTo(sx, sy);
      fhCtx.moveTo(sx, sy);
      fCtx.lineTo(sx + 72, sy + 52);
      fhCtx.lineTo(sx + 72, sy + 52);
      fCtx.lineTo(sx + 140, sy + 20);
      fhCtx.lineTo(sx + 140, sy + 20);
      fCtx.stroke();
      fhCtx.stroke();
    }

    for (let i = 0; i < 550; i++) {
      frCtx.fillStyle = '#9e9e9e';
      frCtx.fillRect(Math.random() * size, Math.random() * size, 22, 14);
    }

    // Brushed Arctic Titanium Outpost Panels
    cCtx.fillStyle = '#cbd5e1';
    cCtx.fillRect(0, 0, size, size);
    chCtx.fillStyle = '#a0a0a0';
    chCtx.fillRect(0, 0, size, size);
    crCtx.fillStyle = '#4a4a4a';
    crCtx.fillRect(0, 0, size, size);

    cCtx.fillStyle = '#94a3b8';
    cCtx.fillRect(24, 24, size - 48, size - 48);
    chCtx.fillStyle = '#d4d4d4';
    chCtx.fillRect(24, 24, size - 48, size - 48);

    cCtx.fillStyle = '#0284c7';
    cCtx.fillRect(0, 36, size, 28);
    cCtx.strokeStyle = '#334155';
    cCtx.lineWidth = 6;
    cCtx.strokeRect(24, 24, size - 48, size - 48);
    chCtx.strokeStyle = '#222222';
    chCtx.lineWidth = 8;
    chCtx.strokeRect(24, 24, size - 48, size - 48);
  }

  const floorRepeat = 16;
  const floorMap = configureTexture(fCan, floorRepeat, floorRepeat, true, anisotropy);
  const floorRoughness = configureTexture(frCan, floorRepeat, floorRepeat, false, anisotropy);
  const floorNormal = createNormalFromHeight(fhCan, 2.85, floorRepeat, floorRepeat, anisotropy);
  const floorEmissive = feCan
    ? configureTexture(feCan, floorRepeat, floorRepeat, true, anisotropy)
    : undefined;

  const coverMap = configureTexture(cCan, 1, 1, true, anisotropy);
  const coverRoughness = configureTexture(crCan, 1, 1, false, anisotropy);
  const coverNormal = createNormalFromHeight(chCan, 3.05, 1, 1, anisotropy);

  return {
    floorMap,
    floorRoughness,
    floorNormal,
    floorEmissive,
    coverMap,
    coverRoughness,
    coverNormal,
    dispose: () => {
      floorMap.dispose();
      floorRoughness.dispose();
      floorNormal.dispose();
      floorEmissive?.dispose();
      coverMap.dispose();
      coverRoughness.dispose();
      coverNormal.dispose();
    },
  };
}
