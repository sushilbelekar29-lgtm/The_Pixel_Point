import * as THREE from 'three';

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d')! };
}

function asRepeatTex(canvas: HTMLCanvasElement, rx: number, ry: number, anisotropy: number, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (srgb) tex.anisotropy = anisotropy;
  return tex;
}

export interface ProceduralTextureSet {
  maroonAlbedo: THREE.CanvasTexture;
  maroonBump: THREE.CanvasTexture;
  paperLining: THREE.CanvasTexture;
  deskAlbedo: THREE.CanvasTexture;
  deskBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  snowParticle: THREE.CanvasTexture;
  airmailStamp: THREE.CanvasTexture;
  addressPlate: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextureSet(maxAnisotropy: number): ProceduralTextureSet {
  const rand = createSeededRandom(20261201);

  // 1. Maroon Textured Paper
  const maroon = makeCanvas(512, 512);
  maroon.ctx.fillStyle = '#6A192E';
  maroon.ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 2) {
    maroon.ctx.fillStyle = i % 4 === 0 ? 'rgba(255,210,220,0.04)' : 'rgba(20,4,10,0.08)';
    maroon.ctx.fillRect(0, i, 512, 1);
    maroon.ctx.fillRect(i, 0, 1, 512);
  }
  for (let i = 0; i < 1800; i++) {
    maroon.ctx.fillStyle = rand() > 0.5 ? 'rgba(148,42,68,0.14)' : 'rgba(42,8,18,0.16)';
    maroon.ctx.fillRect(rand() * 512, rand() * 512, 2, 1);
  }
  const maroonAlbedo = asRepeatTex(maroon.canvas, 2, 2, maxAnisotropy);

  const bump = makeCanvas(256, 256);
  bump.ctx.fillStyle = '#808080';
  bump.ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) {
    bump.ctx.fillStyle = i % 4 === 0 ? '#969696' : '#6c6c6c';
    bump.ctx.fillRect(0, i, 256, 1);
    bump.ctx.fillStyle = i % 4 === 0 ? 'rgba(180,180,180,0.35)' : 'rgba(80,80,80,0.35)';
    bump.ctx.fillRect(i, 0, 1, 256);
  }
  const maroonBump = asRepeatTex(bump.canvas, 4, 4, maxAnisotropy, false);

  // 2. Cream Pixel Snowflake Paper Lining
  const lining = makeCanvas(256, 256);
  lining.ctx.fillStyle = '#F5EFE6';
  lining.ctx.fillRect(0, 0, 256, 256);
  lining.ctx.fillStyle = '#D9C3B8';
  for (let y = 16; y < 256; y += 32) {
    for (let x = 16; x < 256; x += 32) {
      lining.ctx.fillRect(x - 1, y - 5, 2, 10);
      lining.ctx.fillRect(x - 5, y - 1, 10, 2);
    }
  }
  const paperLining = asRepeatTex(lining.canvas, 3, 3, maxAnisotropy);

  // 3. Frosted Winter Cedar Desk
  const desk = makeCanvas(512, 512);
  desk.ctx.fillStyle = '#252A36';
  desk.ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const shade = 34 + Math.floor((Math.sin(y * 0.09 + Math.sin(y * 0.045) * 1.6) + 1) * 9);
    desk.ctx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 14})`;
    desk.ctx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 1000; i++) {
    desk.ctx.fillStyle = rand() > 0.72 ? 'rgba(210,228,248,0.09)' : 'rgba(15,18,26,0.14)';
    desk.ctx.fillRect(rand() * 512, rand() * 512, 3, 1);
  }
  const deskAlbedo = asRepeatTex(desk.canvas, 5, 4, maxAnisotropy);

  const deskBumpCanvas = makeCanvas(256, 256);
  for (let y = 0; y < 256; y += 2) {
    const val = 115 + Math.floor((Math.sin(y * 0.16) + 1) * 18);
    deskBumpCanvas.ctx.fillStyle = `rgb(${val},${val},${val})`;
    deskBumpCanvas.ctx.fillRect(0, y, 256, 2);
  }
  const deskBump = asRepeatTex(deskBumpCanvas.canvas, 5, 4, maxAnisotropy, false);

  // 4. Radial Contact Shadow
  const shadow = makeCanvas(256, 256);
  const grad = shadow.ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
  grad.addColorStop(0, 'rgba(6, 9, 15, 0.85)');
  grad.addColorStop(0.55, 'rgba(6, 9, 15, 0.35)');
  grad.addColorStop(1, 'rgba(6, 9, 15, 0)');
  shadow.ctx.fillStyle = grad;
  shadow.ctx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(shadow.canvas);

  // 5. Pixel Snowflake Particle
  const snow = makeCanvas(32, 32);
  snow.ctx.fillStyle = '#FFFFFF';
  snow.ctx.fillRect(14, 4, 4, 24);
  snow.ctx.fillRect(4, 14, 24, 4);
  for (const [x, y] of [[9, 9], [19, 9], [9, 19], [19, 19]]) snow.ctx.fillRect(x, y, 4, 4);
  const snowParticle = new THREE.CanvasTexture(snow.canvas);
  snowParticle.colorSpace = THREE.SRGBColorSpace;
  snowParticle.magFilter = THREE.NearestFilter;
  snowParticle.minFilter = THREE.NearestFilter;

  // 6. Winter Stamp
  const stamp = makeCanvas(128, 160);
  stamp.ctx.fillStyle = '#EFE9DD';
  stamp.ctx.fillRect(0, 0, 128, 160);
  stamp.ctx.strokeStyle = '#581224';
  stamp.ctx.lineWidth = 6;
  stamp.ctx.strokeRect(10, 10, 108, 140);
  stamp.ctx.fillStyle = '#1D3557';
  stamp.ctx.fillRect(20, 20, 88, 92);
  stamp.ctx.fillStyle = '#F7F3EA';
  [34, 42, 50, 58].forEach((y, i) => stamp.ctx.fillRect(60 - i * 8, y, 8 + i * 16, 8));
  stamp.ctx.fillStyle = '#B8893A';
  stamp.ctx.fillRect(60, 66, 8, 22);
  stamp.ctx.fillStyle = '#581224';
  stamp.ctx.font = 'bold 16px monospace';
  stamp.ctx.textAlign = 'center';
  stamp.ctx.fillText('WINTER', 64, 136);
  const airmailStamp = new THREE.CanvasTexture(stamp.canvas);
  airmailStamp.colorSpace = THREE.SRGBColorSpace;
  airmailStamp.anisotropy = maxAnisotropy;

  // 7. Address Plate
  const plate = makeCanvas(512, 160);
  plate.ctx.fillStyle = '#EFE8DA';
  plate.ctx.fillRect(0, 0, 512, 160);
  plate.ctx.strokeStyle = '#581224';
  plate.ctx.lineWidth = 5;
  plate.ctx.strokeRect(10, 10, 492, 140);
  plate.ctx.fillStyle = '#4B0F1F';
  plate.ctx.font = 'bold 28px Georgia, serif';
  plate.ctx.textAlign = 'center';
  plate.ctx.fillText('THE PIXEL POINT', 256, 68);
  plate.ctx.fillStyle = '#1E293B';
  plate.ctx.font = 'bold 18px monospace';
  plate.ctx.fillText('WINTER SPECIAL EDITION', 256, 108);
  const addressPlate = new THREE.CanvasTexture(plate.canvas);
  addressPlate.colorSpace = THREE.SRGBColorSpace;
  addressPlate.anisotropy = maxAnisotropy;

  const all = [
    maroonAlbedo,
    maroonBump,
    paperLining,
    deskAlbedo,
    deskBump,
    contactShadow,
    snowParticle,
    airmailStamp,
    addressPlate,
  ];
  return {
    maroonAlbedo,
    maroonBump,
    paperLining,
    deskAlbedo,
    deskBump,
    contactShadow,
    snowParticle,
    airmailStamp,
    addressPlate,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}
