import * as THREE from 'three';

export interface ProceduralTextureSet {
  boneBump: THREE.CanvasTexture;
  muscleBump: THREE.CanvasTexture;
  brainBump: THREE.CanvasTexture;
  organBump: THREE.CanvasTexture;
  skinAlbedo: THREE.CanvasTexture;
  skinBump: THREE.CanvasTexture;
  skinRoughness: THREE.CanvasTexture;
  irisMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext('2d')];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX = 2,
  repeatY = 2,
  isColor = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function seededNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Creates offline procedural textures for lifelike human skin, detailed irises,
 * porous ivory bone, striated muscle, folded cerebral cortex, and visceral tissue.
 */
export function createProceduralTextures(): ProceduralTextureSet {
  // 1. Porous ivory bone bump texture
  const [boneCanvas, bCtx] = makeCanvas(256);
  if (bCtx) {
    bCtx.fillStyle = '#c8c8c8';
    bCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i += 1) {
      const x = seededNoise(i, 1) * 256;
      const y = seededNoise(i, 2) * 256;
      const r = 0.7 + seededNoise(i, 3) * 2.1;
      const shade = Math.floor(170 + seededNoise(i, 4) * 70);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
    bCtx.strokeStyle = 'rgba(255,255,255,0.14)';
    bCtx.lineWidth = 1;
    for (let x = 0; x < 256; x += 6) {
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x + Math.sin(x * 0.2) * 3, 256);
      bCtx.stroke();
    }
  }
  const boneBump = configureTexture(boneCanvas, 2, 2);

  // 2. Striated muscle fiber bump texture
  const [muscleCanvas, mCtx] = makeCanvas(256);
  if (mCtx) {
    mCtx.fillStyle = '#808080';
    mCtx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 3) {
      const bright = 100 + Math.floor(Math.sin(x * 0.7) * 35 + seededNoise(x, 7) * 45);
      mCtx.strokeStyle = `rgb(${bright},${bright},${bright})`;
      mCtx.lineWidth = 1.6;
      mCtx.beginPath();
      mCtx.moveTo(x, 0);
      for (let y = 0; y <= 256; y += 32) {
        const wave = Math.sin((y / 256) * Math.PI * 2 + x * 0.08) * 2.5;
        mCtx.lineTo(x + wave, y);
      }
      mCtx.stroke();
    }
    mCtx.strokeStyle = 'rgba(245,245,245,0.18)';
    mCtx.lineWidth = 0.8;
    for (let y = 0; y < 256; y += 22) {
      mCtx.beginPath();
      mCtx.moveTo(0, y);
      mCtx.lineTo(256, y + 8);
      mCtx.stroke();
    }
  }
  const muscleBump = configureTexture(muscleCanvas, 3, 2);

  // 3. Cerebral cortex gyri/sulci folded bump texture
  const [brainCanvas, brCtx] = makeCanvas(256);
  if (brCtx) {
    brCtx.fillStyle = '#d4d4d4';
    brCtx.fillRect(0, 0, 256, 256);
    brCtx.lineCap = 'round';
    brCtx.lineJoin = 'round';
    for (let i = 0; i < 42; i += 1) {
      const startX = seededNoise(i, 11) * 256;
      const startY = seededNoise(i, 12) * 256;
      brCtx.strokeStyle = 'rgba(42,42,42,0.58)';
      brCtx.lineWidth = 5 + seededNoise(i, 13) * 4;
      brCtx.beginPath();
      brCtx.moveTo(startX, startY);
      let cx = startX;
      let cy = startY;
      for (let s = 0; s < 5; s += 1) {
        const angle = seededNoise(i * 10 + s, 14) * Math.PI * 2;
        const len = 18 + seededNoise(i * 10 + s, 15) * 22;
        const nx = cx + Math.cos(angle) * len;
        const ny = cy + Math.sin(angle) * len;
        brCtx.quadraticCurveTo(
          cx + Math.cos(angle + 0.6) * (len * 0.6),
          cy + Math.sin(angle + 0.6) * (len * 0.6),
          nx,
          ny,
        );
        cx = nx;
        cy = ny;
      }
      brCtx.stroke();

      brCtx.strokeStyle = 'rgba(250,250,250,0.42)';
      brCtx.lineWidth = 2.5;
      brCtx.stroke();
    }
  }
  const brainBump = configureTexture(brainCanvas, 2, 2);

  // 4. Organic soft-tissue / vascular cellular texture
  const [organCanvas, oCtx] = makeCanvas(256);
  if (oCtx) {
    oCtx.fillStyle = '#9a9a9a';
    oCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i += 1) {
      const x = seededNoise(i, 21) * 256;
      const y = seededNoise(i, 22) * 256;
      const r = 3 + seededNoise(i, 23) * 9;
      const shade = Math.floor(135 + seededNoise(i, 24) * 70);
      oCtx.fillStyle = `rgba(${shade},${shade},${shade},0.32)`;
      oCtx.beginPath();
      oCtx.arc(x, y, r, 0, Math.PI * 2);
      oCtx.fill();
    }
  }
  const organBump = configureTexture(organCanvas, 2, 2);

  // 5. Realistic Human Skin Albedo (warm natural tone + subtle subsurface mottling)
  const [skinAlbCanvas, saCtx] = makeCanvas(256);
  if (saCtx) {
    saCtx.fillStyle = '#E2B394';
    saCtx.fillRect(0, 0, 256, 256);

    // Subtle dermal blood-flow warm rosy mottling
    for (let i = 0; i < 240; i += 1) {
      const x = seededNoise(i, 31) * 256;
      const y = seededNoise(i, 32) * 256;
      const r = 8 + seededNoise(i, 33) * 22;
      const warm = seededNoise(i, 34) > 0.45;
      saCtx.fillStyle = warm
        ? 'rgba(214, 146, 120, 0.09)'
        : 'rgba(244, 212, 186, 0.08)';
      saCtx.beginPath();
      saCtx.arc(x, y, r, 0, Math.PI * 2);
      saCtx.fill();
    }

    // Fine natural melanin freckle/pore micro-variation
    for (let i = 0; i < 1200; i += 1) {
      const x = seededNoise(i, 41) * 256;
      const y = seededNoise(i, 42) * 256;
      const r = 0.6 + seededNoise(i, 43) * 1.4;
      const dark = seededNoise(i, 44) > 0.5;
      saCtx.fillStyle = dark
        ? 'rgba(176, 122, 94, 0.08)'
        : 'rgba(255, 232, 214, 0.07)';
      saCtx.beginPath();
      saCtx.arc(x, y, r, 0, Math.PI * 2);
      saCtx.fill();
    }
  }
  const skinAlbedo = configureTexture(skinAlbCanvas, 3, 4, true);

  // 6. Realistic Skin Micro-Pore Bump Map
  const [skinBumpCanvas, sbCtx] = makeCanvas(256);
  if (sbCtx) {
    sbCtx.fillStyle = '#868686';
    sbCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i += 1) {
      const x = seededNoise(i, 51) * 256;
      const y = seededNoise(i, 52) * 256;
      const r = 0.5 + seededNoise(i, 53) * 1.25;
      const shade = Math.floor(110 + seededNoise(i, 54) * 52);
      sbCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      sbCtx.beginPath();
      sbCtx.arc(x, y, r, 0, Math.PI * 2);
      sbCtx.fill();
    }
    // Delicate skin Langer tension micro-lines
    sbCtx.strokeStyle = 'rgba(110,110,110,0.16)';
    sbCtx.lineWidth = 0.6;
    for (let y = 0; y < 256; y += 8) {
      sbCtx.beginPath();
      sbCtx.moveTo(0, y);
      sbCtx.lineTo(256, y + Math.sin(y * 0.15) * 4);
      sbCtx.stroke();
    }
  }
  const skinBump = configureTexture(skinBumpCanvas, 4, 5);

  // 7. Skin Specular Roughness Variation Map
  const [skinRoughCanvas, srCtx] = makeCanvas(256);
  if (srCtx) {
    srCtx.fillStyle = '#a4a4a4';
    srCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i += 1) {
      const x = seededNoise(i, 61) * 256;
      const y = seededNoise(i, 62) * 256;
      const r = 5 + seededNoise(i, 63) * 16;
      const shade = Math.floor(142 + seededNoise(i, 64) * 44);
      srCtx.fillStyle = `rgba(${shade},${shade},${shade},0.22)`;
      srCtx.beginPath();
      srCtx.arc(x, y, r, 0, Math.PI * 2);
      srCtx.fill();
    }
  }
  const skinRoughness = configureTexture(skinRoughCanvas, 3, 4);

  // 8. Detailed Human Iris Texture (radial stromal fibers + dark limbal ring)
  const [irisCanvas, iCtx] = makeCanvas(128);
  if (iCtx) {
    const cx = 64;
    const cy = 64;
    const grad = iCtx.createRadialGradient(cx, cy, 10, cx, cy, 62);
    grad.addColorStop(0, '#10141A');
    grad.addColorStop(0.32, '#10141A');
    grad.addColorStop(0.36, '#6E5338');
    grad.addColorStop(0.62, '#4A6058');
    grad.addColorStop(0.88, '#2C3D3C');
    grad.addColorStop(1, '#1A2428');
    iCtx.fillStyle = grad;
    iCtx.fillRect(0, 0, 128, 128);

    // Radial iris collagen fibers
    for (let k = 0; k < 96; k += 1) {
      const a = (k / 96) * Math.PI * 2;
      const rInner = 23 + seededNoise(k, 71) * 4;
      const rOuter = 54 + seededNoise(k, 72) * 6;
      iCtx.strokeStyle =
        k % 3 === 0 ? 'rgba(205, 178, 132, 0.28)' : 'rgba(130, 172, 164, 0.22)';
      iCtx.lineWidth = 1.1;
      iCtx.beginPath();
      iCtx.moveTo(cx + Math.cos(a) * rInner, cy + Math.sin(a) * rInner);
      iCtx.lineTo(cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter);
      iCtx.stroke();
    }
  }
  const irisMap = new THREE.CanvasTexture(irisCanvas);
  irisMap.colorSpace = THREE.SRGBColorSpace;
  irisMap.needsUpdate = true;

  return {
    boneBump,
    muscleBump,
    brainBump,
    organBump,
    skinAlbedo,
    skinBump,
    skinRoughness,
    irisMap,
    dispose: () => {
      boneBump.dispose();
      muscleBump.dispose();
      brainBump.dispose();
      organBump.dispose();
      skinAlbedo.dispose();
      skinBump.dispose();
      skinRoughness.dispose();
      irisMap.dispose();
    },
  };
}
