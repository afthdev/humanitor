import * as THREE from 'three';

export interface ProceduralTextureSet {
  boneBump: THREE.CanvasTexture;
  muscleBump: THREE.CanvasTexture;
  brainBump: THREE.CanvasTexture;
  organBump: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext('2d')];
}

function configureTexture(canvas: HTMLCanvasElement, repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function seededNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Creates offline procedural bump maps for realistic tactile detail across
 * bone, striated muscle, folded cerebral cortex, and organic visceral tissue.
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
    // Subtle vertical osseous grain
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
    // Fine fascia sheen lines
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

      // Raised gyrus rim beside sulcus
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

  return {
    boneBump,
    muscleBump,
    brainBump,
    organBump,
    dispose: () => {
      boneBump.dispose();
      muscleBump.dispose();
      brainBump.dispose();
      organBump.dispose();
    },
  };
}
