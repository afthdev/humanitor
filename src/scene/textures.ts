import * as THREE from 'three';

export interface ProceduralTextureSet {
  boneAlbedo: THREE.CanvasTexture;
  boneBump: THREE.CanvasTexture;
  boneNormal: THREE.CanvasTexture;
  boneRoughness: THREE.CanvasTexture;
  muscleAlbedo: THREE.CanvasTexture;
  muscleTendonAlbedo: THREE.CanvasTexture;
  muscleBump: THREE.CanvasTexture;
  muscleNormal: THREE.CanvasTexture;
  muscleRoughness: THREE.CanvasTexture;
  brainAlbedo: THREE.CanvasTexture;
  brainBump: THREE.CanvasTexture;
  brainNormal: THREE.CanvasTexture;
  lungAlbedo: THREE.CanvasTexture;
  organBump: THREE.CanvasTexture;
  organNormal: THREE.CanvasTexture;
  organRoughness: THREE.CanvasTexture;
  skinAlbedo: THREE.CanvasTexture;
  skinBump: THREE.CanvasTexture;
  skinNormal: THREE.CanvasTexture;
  skinRoughness: THREE.CanvasTexture;
  irisMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext('2d')];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = false,
  clampS = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clampS ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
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
 * Converts a grayscale heightfield canvas into a true tangent-space RGB Normal Map
 * using a seamless wrapping Sobel operator for crisp micro-surface PBR lighting.
 */
function heightCanvasToNormalCanvas(
  heightCanvas: HTMLCanvasElement,
  strength = 2.4,
): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d');
  const [outCanvas, outCtx] = makeCanvas(w);
  outCanvas.height = h;
  if (!srcCtx || !outCtx) return outCanvas;

  const src = srcCtx.getImageData(0, 0, w, h).data;
  const dstImg = outCtx.createImageData(w, h);
  const dst = dstImg.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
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
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(dstImg, 0, 0);
  return outCanvas;
}

/**
 * Synthesizes a 32-bit floating-point Medical Studio Softbox HDRI environment map
 * (warm key softbox, cool cyan fill panel, surgical overhead diffuser, subtle floor bounce)
 * and prefilters it through PMREMGenerator so wet organs, muscles, and skin reflect natural studio light.
 */
export function createStudioHdriEnvironment(
  renderer: THREE.WebGLRenderer,
  theme: 'light' | 'dark',
): THREE.WebGLRenderTarget {
  const width = 256;
  const height = 128;
  const data = new Float32Array(width * height * 4);

  const isDark = theme === 'dark';
  const ambientSky: [number, number, number] = isDark ? [0.16, 0.19, 0.25] : [0.36, 0.37, 0.40];
  const ambientFloor: [number, number, number] = isDark ? [0.06, 0.07, 0.09] : [0.22, 0.20, 0.18];

  // Studio softbox panels in spherical coordinates (phi = azimuth [0, 2pi], theta = polar [0, pi])
  const softboxes: Array<{
    dir: THREE.Vector3;
    radius: number;
    softness: number;
    color: [number, number, number];
    intensity: number;
  }> = [
    // Primary warm front-right medical key softbox
    {
      dir: new THREE.Vector3(0.62, 0.54, 0.57).normalize(),
      radius: 0.48,
      softness: 0.35,
      color: [1.0, 0.96, 0.91],
      intensity: isDark ? 4.4 : 4.8,
    },
    // Cool left fill softbox (sculpts anatomical depth)
    {
      dir: new THREE.Vector3(-0.74, 0.34, 0.58).normalize(),
      radius: 0.55,
      softness: 0.42,
      color: [0.80, 0.89, 1.0],
      intensity: isDark ? 2.2 : 2.5,
    },
    // Overhead surgical strip light (creates crisp wet clearcoat specularity along organs & muscles)
    {
      dir: new THREE.Vector3(0.0, 0.98, 0.18).normalize(),
      radius: 0.40,
      softness: 0.30,
      color: [0.98, 0.99, 1.0],
      intensity: isDark ? 3.2 : 3.4,
    },
    // Warm golden rim accent behind model (separates silhouette)
    {
      dir: new THREE.Vector3(-0.18, 0.46, -0.87).normalize(),
      radius: 0.44,
      softness: 0.32,
      color: [1.0, 0.88, 0.76],
      intensity: isDark ? 3.0 : 2.8,
    },
    // Subtle front specular eye/viscera catchlight
    {
      dir: new THREE.Vector3(0.18, 0.24, 0.95).normalize(),
      radius: 0.22,
      softness: 0.18,
      color: [1.0, 0.98, 0.96],
      intensity: isDark ? 2.4 : 2.2,
    },
  ];

  const dir = new THREE.Vector3();

  for (let y = 0; y < height; y += 1) {
    const v = (y + 0.5) / height;
    const theta = v * Math.PI;
    const sinTheta = Math.sin(theta);
    const cosTheta = Math.cos(theta);
    const skyMix = Math.max(0, Math.min(1, cosTheta * 0.5 + 0.5));

    for (let x = 0; x < width; x += 1) {
      const u = (x + 0.5) / width;
      const phi = u * Math.PI * 2;
      dir.set(-sinTheta * Math.cos(phi), cosTheta, sinTheta * Math.sin(phi));

      let r = ambientFloor[0] * (1 - skyMix) + ambientSky[0] * skyMix;
      let g = ambientFloor[1] * (1 - skyMix) + ambientSky[1] * skyMix;
      let b = ambientFloor[2] * (1 - skyMix) + ambientSky[2] * skyMix;

      for (const box of softboxes) {
        const angle = Math.acos(Math.max(-1, Math.min(1, dir.dot(box.dir))));
        if (angle < box.radius + box.softness) {
          const t = Math.max(0, Math.min(1, (angle - box.radius) / box.softness));
          const falloff = 1 - t * t * (3 - 2 * t);
          r += box.color[0] * box.intensity * falloff;
          g += box.color[1] * box.intensity * falloff;
          b += box.color[2] * box.intensity * falloff;
        }
      }

      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 1.0;
    }
  }

  const hdrTex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
  hdrTex.mapping = THREE.EquirectangularReflectionMapping;
  hdrTex.magFilter = THREE.LinearFilter;
  hdrTex.minFilter = THREE.LinearFilter;
  hdrTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(hdrTex);
  hdrTex.dispose();
  pmrem.dispose();
  return envRT;
}

/**
 * Generates offline high-definition procedural PBR textures (Albedo, Tangent-Space Normal,
 * Bump, and Roughness maps) for realistic medical anatomy rendering:
 * striated myofibril muscles, porous warm ivory bone, convoluted vascularized cerebral cortex,
 * lobulated pulmonary parenchyma, wet visceral serosa, micro-pore human dermis, and irises.
 */
export function createProceduralTextures(): ProceduralTextureSet {
  // -------------------------------------------------------------------------
  // 1. OSTEOLOGY — Warm ivory bone albedo, high-contrast porous normal & roughness
  // -------------------------------------------------------------------------
  const [boneAlbCanvas, baCtx] = makeCanvas(512);
  if (baCtx) {
    baCtx.fillStyle = '#E8DEC8';
    baCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 460; i += 1) {
      const x = seededNoise(i, 101) * 512;
      const y = seededNoise(i, 102) * 512;
      const r = 10 + seededNoise(i, 103) * 28;
      const warm = seededNoise(i, 104) > 0.45;
      baCtx.fillStyle = warm ? 'rgba(208, 189, 156, 0.16)' : 'rgba(250, 245, 232, 0.16)';
      baCtx.beginPath();
      baCtx.arc(x, y, r, 0, Math.PI * 2);
      baCtx.fill();
    }
    for (let x = 0; x < 512; x += 4) {
      baCtx.strokeStyle =
        x % 8 === 0 ? 'rgba(176, 158, 130, 0.14)' : 'rgba(255, 250, 240, 0.13)';
      baCtx.lineWidth = 1.2;
      baCtx.beginPath();
      baCtx.moveTo(x, 0);
      baCtx.lineTo(x + Math.sin(x * 0.1) * 4, 512);
      baCtx.stroke();
    }
  }
  const boneAlbedo = configureTexture(boneAlbCanvas, 1, 1, true);

  const [boneCanvas, bCtx] = makeCanvas(256);
  if (bCtx) {
    bCtx.fillStyle = '#c8c8c8';
    bCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i += 1) {
      const x = seededNoise(i, 1) * 256;
      const y = seededNoise(i, 2) * 256;
      const r = 0.6 + seededNoise(i, 3) * 2.1;
      const shade = Math.floor(145 + seededNoise(i, 4) * 95);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
    bCtx.strokeStyle = 'rgba(255,255,255,0.20)';
    bCtx.lineWidth = 1;
    for (let x = 0; x < 256; x += 5) {
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x + Math.sin(x * 0.2) * 3, 256);
      bCtx.stroke();
    }
  }
  const boneBump = configureTexture(boneCanvas, 1, 1);
  const boneNormal = configureTexture(heightCanvasToNormalCanvas(boneCanvas, 2.8), 1, 1);

  const [boneRoughCanvas, brCtx] = makeCanvas(256);
  if (brCtx) {
    brCtx.fillStyle = '#bcbcbc'; // ~0.74 roughness base
    brCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i += 1) {
      const x = seededNoise(i, 151) * 256;
      const y = seededNoise(i, 152) * 256;
      const r = 3 + seededNoise(i, 153) * 11;
      const shade = Math.floor(168 + seededNoise(i, 154) * 52);
      brCtx.fillStyle = `rgba(${shade},${shade},${shade},0.34)`;
      brCtx.beginPath();
      brCtx.arc(x, y, r, 0, Math.PI * 2);
      brCtx.fill();
    }
  }
  const boneRoughness = configureTexture(boneRoughCanvas, 1, 1);

  // -------------------------------------------------------------------------
  // 2. ECORCHÉ STRIATED MUSCLE (Directional Fibers + Tendon Tips + Normal + Roughness)
  // -------------------------------------------------------------------------
  const drawStriatedFibers = (
    ctx: CanvasRenderingContext2D,
    size: number,
    withTendonTips: boolean,
  ) => {
    ctx.fillStyle = '#A63733';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 3) {
      const n = seededNoise(y, 701);
      const waveAmp = 1.6 + seededNoise(y, 702) * 2.2;
      const wavePhase = seededNoise(y, 703) * Math.PI * 2;
      const isFasciaLine = y % 18 === 0 || n > 0.86;
      const isDeepGroove = y % 9 === 3 && n < 0.44;

      if (isFasciaLine) {
        ctx.strokeStyle = `rgba(238, 202, 190, ${0.36 + n * 0.28})`;
        ctx.lineWidth = 1.3 + n * 0.8;
      } else if (isDeepGroove) {
        ctx.strokeStyle = `rgba(92, 20, 20, ${0.46 + n * 0.24})`;
        ctx.lineWidth = 1.7;
      } else {
        const r = Math.floor(152 + n * 48);
        const g = Math.floor(42 + n * 24);
        const b = Math.floor(40 + n * 20);
        ctx.strokeStyle = `rgb(${r},${g},${b})`;
        ctx.lineWidth = 2.2;
      }

      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= size; x += 24) {
        const dy = Math.sin((x / size) * Math.PI * 4 + wavePhase) * waveAmp;
        ctx.lineTo(x, y + dy);
      }
      ctx.stroke();
    }

    const bellySheen = ctx.createLinearGradient(0, 0, 0, size);
    bellySheen.addColorStop(0, 'rgba(255,235,226,0.06)');
    bellySheen.addColorStop(0.5, 'rgba(90,18,18,0.08)');
    bellySheen.addColorStop(1, 'rgba(255,235,226,0.06)');
    ctx.fillStyle = bellySheen;
    ctx.fillRect(0, 0, size, size);

    if (withTendonTips) {
      const drawTendonEnd = (isRight: boolean) => {
        for (let y = 0; y < size; y += 2) {
          const feather =
            0.09 +
            0.095 *
              Math.pow(Math.sin((y / size) * Math.PI * 7 + (isRight ? 1.4 : 0)) * 0.5 + 0.5, 1.3) +
            seededNoise(y, isRight ? 812 : 801) * 0.055;
          const pxLen = feather * size;
          const x0 = isRight ? size : 0;
          const x1 = isRight ? size - pxLen : pxLen;

          const grad = ctx.createLinearGradient(x0, y, x1, y);
          grad.addColorStop(0, 'rgba(236, 226, 210, 0.98)');
          grad.addColorStop(0.52, 'rgba(229, 214, 198, 0.88)');
          grad.addColorStop(0.80, 'rgba(216, 178, 166, 0.42)');
          grad.addColorStop(1, 'rgba(180, 74, 70, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(x0, y);
          ctx.lineTo(x1, y);
          ctx.stroke();
        }
      };
      drawTendonEnd(false);
      drawTendonEnd(true);
    }
  };

  const [muscleAlbCanvas, maCtx] = makeCanvas(512);
  if (maCtx) drawStriatedFibers(maCtx, 512, false);
  const muscleAlbedo = configureTexture(muscleAlbCanvas, 1, 1, true);

  const [muscleTendCanvas, mtCtx] = makeCanvas(512);
  if (mtCtx) drawStriatedFibers(mtCtx, 512, true);
  const muscleTendonAlbedo = configureTexture(muscleTendCanvas, 1, 1, true, true);

  const [muscleBumpCanvas, mbCtx] = makeCanvas(512);
  if (mbCtx) {
    mbCtx.fillStyle = '#808080';
    mbCtx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 3) {
      const n = seededNoise(y, 709);
      const bright = Math.floor(72 + Math.sin(y * 0.9) * 52 + n * 62);
      mbCtx.strokeStyle = `rgb(${bright},${bright},${bright})`;
      mbCtx.lineWidth = 2.0;
      mbCtx.beginPath();
      mbCtx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 28) {
        const wave = Math.sin((x / 512) * Math.PI * 4 + y * 0.05) * 2.2;
        mbCtx.lineTo(x, y + wave);
      }
      mbCtx.stroke();
    }
  }
  const muscleBump = configureTexture(muscleBumpCanvas, 1, 1);
  const muscleNormal = configureTexture(heightCanvasToNormalCanvas(muscleBumpCanvas, 2.6), 1, 1);

  const [muscleRoughCanvas, mrCtx] = makeCanvas(256);
  if (mrCtx) {
    mrCtx.fillStyle = '#7c7c7c'; // ~0.48 roughness with fibrous wet fascia contrast
    mrCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      const shade = Math.floor(96 + seededNoise(y, 722) * 54);
      mrCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      mrCtx.lineWidth = 2;
      mrCtx.beginPath();
      mrCtx.moveTo(0, y);
      mrCtx.lineTo(256, y);
      mrCtx.stroke();
    }
  }
  const muscleRoughness = configureTexture(muscleRoughCanvas, 1, 1);

  // -------------------------------------------------------------------------
  // 3. CEREBRAL CORTEX — Rich gyri/sulci convolutions + pial capillaries + normal
  // -------------------------------------------------------------------------
  const [brainAlbCanvas, braCtx] = makeCanvas(512);
  const [brainBumpCanvas, brbCtx] = makeCanvas(512);
  if (braCtx && brbCtx) {
    braCtx.fillStyle = '#E6AFA7';
    braCtx.fillRect(0, 0, 512, 512);

    brbCtx.fillStyle = '#DCDCDC';
    brbCtx.fillRect(0, 0, 512, 512);

    braCtx.lineCap = 'round';
    braCtx.lineJoin = 'round';
    brbCtx.lineCap = 'round';
    brbCtx.lineJoin = 'round';

    for (let i = 0; i < 68; i += 1) {
      const startX = seededNoise(i, 11) * 512;
      const startY = seededNoise(i, 12) * 512;
      const pathPts: [number, number, number, number][] = [];
      let cx = startX;
      let cy = startY;
      for (let s = 0; s < 6; s += 1) {
        const angle = seededNoise(i * 13 + s, 14) * Math.PI * 2;
        const len = 26 + seededNoise(i * 13 + s, 15) * 34;
        const qx = cx + Math.cos(angle + 0.55) * (len * 0.62);
        const qy = cy + Math.sin(angle + 0.55) * (len * 0.62);
        const nx = cx + Math.cos(angle) * len;
        const ny = cy + Math.sin(angle) * len;
        pathPts.push([qx, qy, nx, ny]);
        cx = nx;
        cy = ny;
      }

      const trace = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        for (const [qx, qy, nx, ny] of pathPts) {
          ctx.quadraticCurveTo(qx, qy, nx, ny);
        }
        ctx.stroke();
      };

      const w = 9 + seededNoise(i, 13) * 6;
      braCtx.strokeStyle = 'rgba(246, 206, 198, 0.48)';
      braCtx.lineWidth = w * 1.65;
      trace(braCtx);

      brbCtx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
      brbCtx.lineWidth = w * 1.5;
      trace(brbCtx);

      braCtx.strokeStyle = 'rgba(130, 62, 60, 0.62)';
      braCtx.lineWidth = w * 0.52;
      trace(braCtx);

      brbCtx.strokeStyle = 'rgba(22, 22, 22, 0.82)';
      brbCtx.lineWidth = w * 0.62;
      trace(brbCtx);

      if (i % 2 === 0) {
        braCtx.strokeStyle = 'rgba(165, 58, 72, 0.38)';
        braCtx.lineWidth = 1.4;
        trace(braCtx);
      }
    }
  }
  const brainAlbedo = configureTexture(brainAlbCanvas, 1, 1, true);
  const brainBump = configureTexture(brainBumpCanvas, 1, 1);
  const brainNormal = configureTexture(heightCanvasToNormalCanvas(brainBumpCanvas, 2.8), 1, 1);

  // -------------------------------------------------------------------------
  // 4. PULMONARY PARENCHYMA — Pinkish-coral lobulated lung + branching vascularity
  // -------------------------------------------------------------------------
  const [lungCanvas, lCtx] = makeCanvas(512);
  if (lCtx) {
    lCtx.fillStyle = '#E49CA2';
    lCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 380; i += 1) {
      const x = seededNoise(i, 301) * 512;
      const y = seededNoise(i, 302) * 512;
      const r = 8 + seededNoise(i, 303) * 24;
      const light = seededNoise(i, 304) > 0.45;
      lCtx.fillStyle = light ? 'rgba(248, 194, 198, 0.24)' : 'rgba(196, 114, 128, 0.22)';
      lCtx.beginPath();
      lCtx.arc(x, y, r, 0, Math.PI * 2);
      lCtx.fill();
    }

    lCtx.strokeStyle = 'rgba(164, 98, 116, 0.22)';
    lCtx.lineWidth = 1.1;
    for (let gx = 0; gx < 512; gx += 32) {
      for (let gy = 0; gy < 512; gy += 32) {
        const jx = gx + (seededNoise(gx, gy) - 0.5) * 10;
        const jy = gy + (seededNoise(gy, gx) - 0.5) * 10;
        lCtx.beginPath();
        lCtx.arc(jx, jy, 14 + seededNoise(gx + gy, 5) * 5, 0, Math.PI * 2);
        lCtx.stroke();
      }
    }

    lCtx.lineCap = 'round';
    for (let b = 0; b < 22; b += 1) {
      let x = seededNoise(b, 331) * 512;
      let y = seededNoise(b, 332) * 512;
      let ang = seededNoise(b, 333) * Math.PI * 2;
      lCtx.strokeStyle =
        b % 2 === 0 ? 'rgba(98, 134, 186, 0.28)' : 'rgba(182, 74, 92, 0.24)';
      lCtx.lineWidth = 2.1;
      lCtx.beginPath();
      lCtx.moveTo(x, y);
      for (let seg = 0; seg < 6; seg += 1) {
        ang += (seededNoise(b * 10 + seg, 334) - 0.5) * 0.9;
        x += Math.cos(ang) * 22;
        y += Math.sin(ang) * 22;
        lCtx.lineTo(x, y);
      }
      lCtx.stroke();
    }
  }
  const lungAlbedo = configureTexture(lungCanvas, 1, 1, true);

  // -------------------------------------------------------------------------
  // 5. VISCERAL SOFT-TISSUE / WET SEROUS MEMBRANE NORMAL & ROUGHNESS
  // -------------------------------------------------------------------------
  const [organCanvas, oCtx] = makeCanvas(256);
  if (oCtx) {
    oCtx.fillStyle = '#9a9a9a';
    oCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 620; i += 1) {
      const x = seededNoise(i, 21) * 256;
      const y = seededNoise(i, 22) * 256;
      const r = 2.2 + seededNoise(i, 23) * 8.5;
      const shade = Math.floor(118 + seededNoise(i, 24) * 92);
      oCtx.fillStyle = `rgba(${shade},${shade},${shade},0.36)`;
      oCtx.beginPath();
      oCtx.arc(x, y, r, 0, Math.PI * 2);
      oCtx.fill();
    }
  }
  const organBump = configureTexture(organCanvas, 1, 1);
  const organNormal = configureTexture(heightCanvasToNormalCanvas(organCanvas, 2.2), 1, 1);

  const [organRoughCanvas, orCtx] = makeCanvas(256);
  if (orCtx) {
    orCtx.fillStyle = '#404040'; // Slick wet serous membrane (~0.25 roughness)
    orCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 380; i += 1) {
      const x = seededNoise(i, 221) * 256;
      const y = seededNoise(i, 222) * 256;
      const r = 4 + seededNoise(i, 223) * 14;
      const shade = Math.floor(42 + seededNoise(i, 224) * 44);
      orCtx.fillStyle = `rgba(${shade},${shade},${shade},0.35)`;
      orCtx.beginPath();
      orCtx.arc(x, y, r, 0, Math.PI * 2);
      orCtx.fill();
    }
  }
  const organRoughness = configureTexture(organRoughCanvas, 1, 1);

  // -------------------------------------------------------------------------
  // 6. LIFELIKE HUMAN DERMIS — Skin Albedo, Micro-Pore Normal & Natural Oil Roughness
  // -------------------------------------------------------------------------
  const [skinAlbCanvas, saCtx] = makeCanvas(512);
  if (saCtx) {
    saCtx.fillStyle = '#E0B296';
    saCtx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 360; i += 1) {
      const x = seededNoise(i, 31) * 512;
      const y = seededNoise(i, 32) * 512;
      const r = 12 + seededNoise(i, 33) * 32;
      const warm = seededNoise(i, 34) > 0.46;
      saCtx.fillStyle = warm ? 'rgba(212, 144, 118, 0.085)' : 'rgba(246, 216, 194, 0.075)';
      saCtx.beginPath();
      saCtx.arc(x, y, r, 0, Math.PI * 2);
      saCtx.fill();
    }

    for (let i = 0; i < 2400; i += 1) {
      const x = seededNoise(i, 41) * 512;
      const y = seededNoise(i, 42) * 512;
      const r = 0.7 + seededNoise(i, 43) * 1.5;
      const dark = seededNoise(i, 44) > 0.5;
      saCtx.fillStyle = dark ? 'rgba(170, 118, 92, 0.065)' : 'rgba(255, 234, 218, 0.055)';
      saCtx.beginPath();
      saCtx.arc(x, y, r, 0, Math.PI * 2);
      saCtx.fill();
    }
  }
  const skinAlbedo = configureTexture(skinAlbCanvas, 1, 1, true);

  const [skinBumpCanvas, sbCtx] = makeCanvas(256);
  if (sbCtx) {
    sbCtx.fillStyle = '#868686';
    sbCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3200; i += 1) {
      const x = seededNoise(i, 51) * 256;
      const y = seededNoise(i, 52) * 256;
      const r = 0.45 + seededNoise(i, 53) * 1.15;
      const shade = Math.floor(104 + seededNoise(i, 54) * 56);
      sbCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      sbCtx.beginPath();
      sbCtx.arc(x, y, r, 0, Math.PI * 2);
      sbCtx.fill();
    }
    sbCtx.strokeStyle = 'rgba(110,110,110,0.16)';
    sbCtx.lineWidth = 0.6;
    for (let y = 0; y < 256; y += 8) {
      sbCtx.beginPath();
      sbCtx.moveTo(0, y);
      sbCtx.lineTo(256, y + Math.sin(y * 0.15) * 3.5);
      sbCtx.stroke();
    }
  }
  const skinBump = configureTexture(skinBumpCanvas, 1, 1);
  const skinNormal = configureTexture(heightCanvasToNormalCanvas(skinBumpCanvas, 1.8), 1, 1);

  const [skinRoughCanvas, srCtx] = makeCanvas(256);
  if (srCtx) {
    srCtx.fillStyle = '#8c8c8c'; // ~0.55 roughness for realistic dermis
    srCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i += 1) {
      const x = seededNoise(i, 61) * 256;
      const y = seededNoise(i, 62) * 256;
      const r = 5 + seededNoise(i, 63) * 16;
      const shade = Math.floor(118 + seededNoise(i, 64) * 54);
      srCtx.fillStyle = `rgba(${shade},${shade},${shade},0.26)`;
      srCtx.beginPath();
      srCtx.arc(x, y, r, 0, Math.PI * 2);
      srCtx.fill();
    }
  }
  const skinRoughness = configureTexture(skinRoughCanvas, 1, 1);

  // -------------------------------------------------------------------------
  // 7. HUMAN IRIS — Radial stromal fibers, warm collarette & crisp limbal ring
  // -------------------------------------------------------------------------
  const [irisCanvas, iCtx] = makeCanvas(128);
  if (iCtx) {
    const cx = 64;
    const cy = 64;
    const grad = iCtx.createRadialGradient(cx, cy, 8, cx, cy, 62);
    grad.addColorStop(0, '#0D1014');
    grad.addColorStop(0.30, '#0D1014');
    grad.addColorStop(0.35, '#765536');
    grad.addColorStop(0.58, '#4E5E52');
    grad.addColorStop(0.86, '#2A3836');
    grad.addColorStop(1, '#162024');
    iCtx.fillStyle = grad;
    iCtx.fillRect(0, 0, 128, 128);

    for (let k = 0; k < 108; k += 1) {
      const a = (k / 108) * Math.PI * 2;
      const rInner = 21 + seededNoise(k, 71) * 4;
      const rOuter = 55 + seededNoise(k, 72) * 5;
      iCtx.strokeStyle =
        k % 3 === 0 ? 'rgba(214, 182, 132, 0.30)' : 'rgba(136, 176, 166, 0.22)';
      iCtx.lineWidth = 1.05;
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
    boneAlbedo,
    boneBump,
    boneNormal,
    boneRoughness,
    muscleAlbedo,
    muscleTendonAlbedo,
    muscleBump,
    muscleNormal,
    muscleRoughness,
    brainAlbedo,
    brainBump,
    brainNormal,
    lungAlbedo,
    organBump,
    organNormal,
    organRoughness,
    skinAlbedo,
    skinBump,
    skinNormal,
    skinRoughness,
    irisMap,
    dispose: () => {
      boneAlbedo.dispose();
      boneBump.dispose();
      boneNormal.dispose();
      boneRoughness.dispose();
      muscleAlbedo.dispose();
      muscleTendonAlbedo.dispose();
      muscleBump.dispose();
      muscleNormal.dispose();
      muscleRoughness.dispose();
      brainAlbedo.dispose();
      brainBump.dispose();
      brainNormal.dispose();
      lungAlbedo.dispose();
      organBump.dispose();
      organNormal.dispose();
      organRoughness.dispose();
      skinAlbedo.dispose();
      skinBump.dispose();
      skinNormal.dispose();
      skinRoughness.dispose();
      irisMap.dispose();
    },
  };
}
