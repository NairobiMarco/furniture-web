import * as THREE from 'three';

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, isColor = true, maxAnisotropy = 4) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createWoodTexture(baseHex: string, maxAnisotropy = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [bumpCanvas, bCtx] = createCanvas(size);

  const base = new THREE.Color(baseHex);
  const dark = base.clone().multiplyScalar(0.68);
  const light = base.clone().lerp(new THREE.Color('#D5BA99'), 0.22);

  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Layered cathedral wood grain lines
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * size;
    const waveAmp = 4 + Math.sin(i * 0.27) * 5;
    const freq = 0.01 + (i % 7) * 0.0018;
    const phase = i * 0.31;

    const shade = i % 3 === 0 ? dark : i % 5 === 0 ? light : base.clone().multiplyScalar(0.86);
    ctx.strokeStyle = `rgba(${Math.round(shade.r * 255)}, ${Math.round(shade.g * 255)}, ${Math.round(shade.b * 255)}, ${0.22 + (i % 4) * 0.08})`;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();

    bCtx.strokeStyle = i % 2 === 0 ? 'rgba(95,95,95,0.35)' : 'rgba(155,155,155,0.28)';
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();

    for (let x = 0; x <= size; x += 8) {
      const offset = Math.sin(x * freq + phase) * waveAmp + Math.cos(x * 0.025 - i * 0.1) * 1.8;
      if (x === 0) {
        ctx.moveTo(x, y + offset);
        bCtx.moveTo(x, y + offset);
      } else {
        ctx.lineTo(x, y + offset);
        bCtx.lineTo(x, y + offset);
      }
    }
    ctx.stroke();
    bCtx.stroke();
  }

  return {
    map: configureTexture(canvas, 1, 1, true, maxAnisotropy),
    bumpMap: configureTexture(bumpCanvas, 1, 1, false, maxAnisotropy),
  };
}

export function createBoucleTexture(baseHex: string, maxAnisotropy = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  const [bumpCanvas, bCtx] = createCanvas(size);
  const base = new THREE.Color(baseHex);

  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#757575';
  bCtx.fillRect(0, 0, size, size);

  // Tactile looped bouclé weave
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.1 + rand() * 2.1;
    const factor = 0.84 + rand() * 0.24;
    const c = base.clone().multiplyScalar(factor);
    ctx.fillStyle = `rgb(${Math.min(255, Math.round(c.r * 255))},${Math.min(255, Math.round(c.g * 255))},${Math.min(255, Math.round(c.b * 255))})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const g = Math.round(70 + rand() * 145);
    bCtx.fillStyle = `rgb(${g},${g},${g})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  return {
    map: configureTexture(canvas, 3, 2, true, maxAnisotropy),
    bumpMap: configureTexture(bumpCanvas, 3, 2, false, maxAnisotropy),
  };
}

export function createTravertineTexture(baseHex: string, maxAnisotropy = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [bumpCanvas, bCtx] = createCanvas(size);
  const base = new THREE.Color(baseHex);

  ctx.fillStyle = `#${base.getHexString()}`;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  let seed = 99;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y += 3) {
    const bandAlpha = 0.05 + rand() * 0.12;
    const darker = base.clone().multiplyScalar(0.84 + rand() * 0.2);
    ctx.fillStyle = `rgba(${Math.round(darker.r * 255)},${Math.round(darker.g * 255)},${Math.round(darker.b * 255)},${bandAlpha})`;
    ctx.fillRect(0, y, size, 2 + rand() * 5);
  }

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 6 + rand() * 28;
    const h = 1 + rand() * 2.5;
    ctx.fillStyle = 'rgba(110,96,80,0.16)';
    ctx.fillRect(x, y, w, h);
    bCtx.fillStyle = 'rgba(55,55,55,0.45)';
    bCtx.fillRect(x, y, w, h);
  }

  return {
    map: configureTexture(canvas, 1, 1, true, maxAnisotropy),
    bumpMap: configureTexture(bumpCanvas, 1, 1, false, maxAnisotropy),
  };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const [canvas, ctx] = createCanvas(size);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, size * 0.06, size / 2, size / 2, size * 0.48);
  gradient.addColorStop(0, 'rgba(32, 24, 18, 0.42)');
  gradient.addColorStop(0.55, 'rgba(32, 24, 18, 0.16)');
  gradient.addColorStop(1, 'rgba(32, 24, 18, 0.0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
