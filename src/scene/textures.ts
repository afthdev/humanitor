import * as THREE from 'three';

export interface ProceduralTextureSet {
  boneAlbedo: THREE.CanvasTexture;
  boneBump: THREE.CanvasTexture;
  muscleAlbedo: THREE.CanvasTexture;
  muscleTendonAlbedo: THREE.CanvasTexture;
  muscleBump: THREE.CanvasTexture;
  muscleRoughness: THREE.CanvasTexture;
  brainAlbedo: THREE.CanvasTexture;
  brainBump: THREE.CanvasTexture;
  lungAlbedo: THREE.CanvasTexture;
  organBump: THREE.CanvasTexture;
  skinAlbedo: THREE.CanvasTexture;
  skinBump: THREE.CanvasTexture;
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
 * Generates offline high-definition procedural PBR textures modeled after
 * 3D anatomical ecorché medical atlases: striated tendon-tipped skeletal muscles,
 * convoluted vascularized cerebral cortex, lobulated pulmonary parenchyma,
 * warm ivory osteology, visceral serosa, lifelike human skin, and radial irises.
 */
export function createProceduralTextures(): ProceduralTextureSet {
  // -------------------------------------------------------------------------
  // 1. OSTEOLOGY — Warm ivory bone albedo & periosteal porous bump
  // -------------------------------------------------------------------------
  const [boneAlbCanvas, baCtx] = makeCanvas(512);
  if (baCtx) {
    baCtx.fillStyle = '#EAE0CC';
    baCtx.fillRect(0, 0, 512, 512);

    // Subtle organic ivory mottling
    for (let i = 0; i < 420; i += 1) {
      const x = seededNoise(i, 101) * 512;
      const y = seededNoise(i, 102) * 512;
      const r = 10 + seededNoise(i, 103) * 28;
      const warm = seededNoise(i, 104) > 0.45;
      baCtx.fillStyle = warm
        ? 'rgba(216, 198, 168, 0.14)'
        : 'rgba(250, 245, 232, 0.16)';
      baCtx.beginPath();
      baCtx.arc(x, y, r, 0, Math.PI * 2);
      baCtx.fill();
    }
    // Fine longitudinal osteon grain
    for (let x = 0; x < 512; x += 4) {
      baCtx.strokeStyle =
        x % 8 === 0 ? 'rgba(182, 164, 138, 0.12)' : 'rgba(255, 250, 240, 0.12)';
      baCtx.lineWidth = 1.2;
      baCtx.beginPath();
      baCtx.moveTo(x, 0);
      baCtx.lineTo(x + Math.sin(x * 0.1) * 4, 512);
      baCtx.stroke();
    }
  }
  const boneAlbedo = configureTexture(boneAlbCanvas, 2, 2, true);

  const [boneCanvas, bCtx] = makeCanvas(256);
  if (bCtx) {
    bCtx.fillStyle = '#c8c8c8';
    bCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i += 1) {
      const x = seededNoise(i, 1) * 256;
      const y = seededNoise(i, 2) * 256;
      const r = 0.6 + seededNoise(i, 3) * 1.9;
      const shade = Math.floor(165 + seededNoise(i, 4) * 75);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
    bCtx.strokeStyle = 'rgba(255,255,255,0.16)';
    bCtx.lineWidth = 1;
    for (let x = 0; x < 256; x += 5) {
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x + Math.sin(x * 0.2) * 3, 256);
      bCtx.stroke();
    }
  }
  const boneBump = configureTexture(boneCanvas, 2, 2);

  // -------------------------------------------------------------------------
  // 2. ECORCHÉ STRIATED MUSCLE (Fiber Albedo + Tendon-Tipped Albedo + Bump + Roughness)
  // Note: createTaperedTube/createEllipticalTube maps U (horizontal X) along muscle length 0->1
  // and V (vertical Y) around circumference, so fibers run HORIZONTALLY!
  // -------------------------------------------------------------------------
  const drawStriatedFibers = (
    ctx: CanvasRenderingContext2D,
    size: number,
    withTendonTips: boolean,
  ) => {
    // Rich anatomical terracotta-crimson muscle base
    ctx.fillStyle = '#A83935';
    ctx.fillRect(0, 0, size, size);

    // Individual myofibril fascicle bands running along U (x: 0 -> size)
    for (let y = 0; y < size; y += 3) {
      const n = seededNoise(y, 701);
      const waveAmp = 1.6 + seededNoise(y, 702) * 2.2;
      const wavePhase = seededNoise(y, 703) * Math.PI * 2;
      const isFasciaLine = y % 18 === 0 || n > 0.87;
      const isDeepGroove = y % 9 === 3 && n < 0.42;

      if (isFasciaLine) {
        // Silvery-pink perimysium connective striation
        ctx.strokeStyle = `rgba(236, 198, 186, ${0.34 + n * 0.28})`;
        ctx.lineWidth = 1.3 + n * 0.8;
      } else if (isDeepGroove) {
        // Deep muscular fascicle shadow
        ctx.strokeStyle = `rgba(98, 24, 24, ${0.42 + n * 0.24})`;
        ctx.lineWidth = 1.6;
      } else {
        // Natural red skeletal fiber tone variation
        const r = Math.floor(156 + n * 44);
        const g = Math.floor(46 + n * 24);
        const b = Math.floor(44 + n * 20);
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

    // Subtle anatomical glistening white aponeurotic sheen across belly
    const bellySheen = ctx.createLinearGradient(0, 0, 0, size);
    bellySheen.addColorStop(0, 'rgba(255,235,226,0.06)');
    bellySheen.addColorStop(0.5, 'rgba(90,18,18,0.08)');
    bellySheen.addColorStop(1, 'rgba(255,235,226,0.06)');
    ctx.fillStyle = bellySheen;
    ctx.fillRect(0, 0, size, size);

    if (withTendonTips) {
      // Feathered myotendinous junctions at U=0 (origin) and U=1 (insertion)
      // Renders realistic pearl-ivory shiny tendons blending into muscle fibers!
      const drawTendonEnd = (isRight: boolean) => {
        for (let y = 0; y < size; y += 2) {
          const feather =
            0.09 +
            0.095 * Math.pow(Math.sin((y / size) * Math.PI * 7 + (isRight ? 1.4 : 0)) * 0.5 + 0.5, 1.3) +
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
  const muscleAlbedo = configureTexture(muscleAlbCanvas, 1, 2, true);

  const [muscleTendCanvas, mtCtx] = makeCanvas(512);
  if (mtCtx) drawStriatedFibers(mtCtx, 512, true);
  const muscleTendonAlbedo = configureTexture(muscleTendCanvas, 1, 1, true, true);

  // Horizontal striated bump map matching myofibril fiber direction
  const [muscleBumpCanvas, mbCtx] = makeCanvas(512);
  if (mbCtx) {
    mbCtx.fillStyle = '#808080';
    mbCtx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 3) {
      const n = seededNoise(y, 709);
      const bright = Math.floor(82 + Math.sin(y * 0.9) * 48 + n * 58);
      mbCtx.strokeStyle = `rgb(${bright},${bright},${bright})`;
      mbCtx.lineWidth = 1.9;
      mbCtx.beginPath();
      mbCtx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 28) {
        const wave = Math.sin((x / 512) * Math.PI * 4 + y * 0.05) * 2.2;
        mbCtx.lineTo(x, y + wave);
      }
      mbCtx.stroke();
    }
  }
  const muscleBump = configureTexture(muscleBumpCanvas, 1, 2);

  // Roughness map: tendons at ends are glossier (darker roughness), myofibril grooves slightly rougher
  const [muscleRoughCanvas, mrCtx] = makeCanvas(256);
  if (mrCtx) {
    mrCtx.fillStyle = '#929292';
    mrCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      const shade = Math.floor(118 + seededNoise(y, 722) * 46);
      mrCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      mrCtx.lineWidth = 2;
      mrCtx.beginPath();
      mrCtx.moveTo(0, y);
      mrCtx.lineTo(256, y);
      mrCtx.stroke();
    }
    const leftTend = mrCtx.createLinearGradient(0, 0, 44, 0);
    leftTend.addColorStop(0, 'rgba(65,65,65,0.85)');
    leftTend.addColorStop(1, 'rgba(65,65,65,0)');
    mrCtx.fillStyle = leftTend;
    mrCtx.fillRect(0, 0, 48, 256);

    const rightTend = mrCtx.createLinearGradient(256, 0, 212, 0);
    rightTend.addColorStop(0, 'rgba(65,65,65,0.85)');
    rightTend.addColorStop(1, 'rgba(65,65,65,0)');
    mrCtx.fillStyle = rightTend;
    mrCtx.fillRect(208, 0, 48, 256);
  }
  const muscleRoughness = configureTexture(muscleRoughCanvas, 1, 1, false, true);

  // -------------------------------------------------------------------------
  // 3. CEREBRAL CORTEX — Rich gyri/sulci convolutions + subtle pial vessels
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

    // Dense sinuous sulci folds painted synchronously into both albedo and bump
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
      // Wide raised gyrus highlight
      braCtx.strokeStyle = 'rgba(246, 206, 198, 0.45)';
      braCtx.lineWidth = w * 1.65;
      trace(braCtx);

      brbCtx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      brbCtx.lineWidth = w * 1.5;
      trace(brbCtx);

      // Deep shaded sulcus cleft
      braCtx.strokeStyle = 'rgba(136, 68, 66, 0.58)';
      braCtx.lineWidth = w * 0.52;
      trace(braCtx);

      brbCtx.strokeStyle = 'rgba(28, 28, 28, 0.78)';
      brbCtx.lineWidth = w * 0.62;
      trace(brbCtx);

      // Fine red-violet pial capillary tucked inside sulcus
      if (i % 2 === 0) {
        braCtx.strokeStyle = 'rgba(165, 58, 72, 0.36)';
        braCtx.lineWidth = 1.4;
        trace(braCtx);
      }
    }
  }
  const brainAlbedo = configureTexture(brainAlbCanvas, 2, 2, true);
  const brainBump = configureTexture(brainBumpCanvas, 2, 2);

  // -------------------------------------------------------------------------
  // 4. PULMONARY PARENCHYMA — Pinkish-coral lobulated lung + branching vascularity
  // -------------------------------------------------------------------------
  const [lungCanvas, lCtx] = makeCanvas(512);
  if (lCtx) {
    lCtx.fillStyle = '#E49CA2';
    lCtx.fillRect(0, 0, 512, 512);

    // Soft alveolar pink/rose mottling
    for (let i = 0; i < 380; i += 1) {
      const x = seededNoise(i, 301) * 512;
      const y = seededNoise(i, 302) * 512;
      const r = 8 + seededNoise(i, 303) * 24;
      const light = seededNoise(i, 304) > 0.45;
      lCtx.fillStyle = light
        ? 'rgba(248, 194, 198, 0.24)'
        : 'rgba(196, 114, 128, 0.22)';
      lCtx.beginPath();
      lCtx.arc(x, y, r, 0, Math.PI * 2);
      lCtx.fill();
    }

    // Polygonal secondary pulmonary lobule outlines (subtle pale septal web)
    lCtx.strokeStyle = 'rgba(164, 98, 116, 0.20)';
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

    // Delicate subpleural vascular & bronchial arborization hints (inspired by Reference Image 1)
    lCtx.lineCap = 'round';
    for (let b = 0; b < 22; b += 1) {
      let x = seededNoise(b, 331) * 512;
      let y = seededNoise(b, 332) * 512;
      let ang = seededNoise(b, 333) * Math.PI * 2;
      lCtx.strokeStyle =
        b % 2 === 0 ? 'rgba(98, 134, 186, 0.26)' : 'rgba(182, 74, 92, 0.22)';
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
  const lungAlbedo = configureTexture(lungCanvas, 2, 2, true);

  // -------------------------------------------------------------------------
  // 5. VISCERAL SOFT-TISSUE / VASCULAR CELLULAR BUMP
  // -------------------------------------------------------------------------
  const [organCanvas, oCtx] = makeCanvas(256);
  if (oCtx) {
    oCtx.fillStyle = '#9a9a9a';
    oCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 480; i += 1) {
      const x = seededNoise(i, 21) * 256;
      const y = seededNoise(i, 22) * 256;
      const r = 2.5 + seededNoise(i, 23) * 8.5;
      const shade = Math.floor(128 + seededNoise(i, 24) * 78);
      oCtx.fillStyle = `rgba(${shade},${shade},${shade},0.34)`;
      oCtx.beginPath();
      oCtx.arc(x, y, r, 0, Math.PI * 2);
      oCtx.fill();
    }
  }
  const organBump = configureTexture(organCanvas, 2, 2);

  // -------------------------------------------------------------------------
  // 6. LIFELIKE HUMAN DERMIS — 512x512 Skin Albedo, Micro-Pore Bump & Roughness
  // -------------------------------------------------------------------------
  const [skinAlbCanvas, saCtx] = makeCanvas(512);
  if (saCtx) {
    saCtx.fillStyle = '#E0B296';
    saCtx.fillRect(0, 0, 512, 512);

    // Subtle warm dermal capillary undertone & subsurface variation
    for (let i = 0; i < 360; i += 1) {
      const x = seededNoise(i, 31) * 512;
      const y = seededNoise(i, 32) * 512;
      const r = 12 + seededNoise(i, 33) * 32;
      const warm = seededNoise(i, 34) > 0.46;
      saCtx.fillStyle = warm
        ? 'rgba(212, 144, 118, 0.085)'
        : 'rgba(246, 216, 194, 0.075)';
      saCtx.beginPath();
      saCtx.arc(x, y, r, 0, Math.PI * 2);
      saCtx.fill();
    }

    // Ultra-fine natural skin pore & melanin micro-grain
    for (let i = 0; i < 2400; i += 1) {
      const x = seededNoise(i, 41) * 512;
      const y = seededNoise(i, 42) * 512;
      const r = 0.7 + seededNoise(i, 43) * 1.5;
      const dark = seededNoise(i, 44) > 0.5;
      saCtx.fillStyle = dark
        ? 'rgba(170, 118, 92, 0.065)'
        : 'rgba(255, 234, 218, 0.055)';
      saCtx.beginPath();
      saCtx.arc(x, y, r, 0, Math.PI * 2);
      saCtx.fill();
    }
  }
  const skinAlbedo = configureTexture(skinAlbCanvas, 3, 4, true);

  const [skinBumpCanvas, sbCtx] = makeCanvas(256);
  if (sbCtx) {
    sbCtx.fillStyle = '#868686';
    sbCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i += 1) {
      const x = seededNoise(i, 51) * 256;
      const y = seededNoise(i, 52) * 256;
      const r = 0.45 + seededNoise(i, 53) * 1.15;
      const shade = Math.floor(112 + seededNoise(i, 54) * 48);
      sbCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      sbCtx.beginPath();
      sbCtx.arc(x, y, r, 0, Math.PI * 2);
      sbCtx.fill();
    }
    sbCtx.strokeStyle = 'rgba(110,110,110,0.14)';
    sbCtx.lineWidth = 0.6;
    for (let y = 0; y < 256; y += 8) {
      sbCtx.beginPath();
      sbCtx.moveTo(0, y);
      sbCtx.lineTo(256, y + Math.sin(y * 0.15) * 3.5);
      sbCtx.stroke();
    }
  }
  const skinBump = configureTexture(skinBumpCanvas, 4, 5);

  const [skinRoughCanvas, srCtx] = makeCanvas(256);
  if (srCtx) {
    srCtx.fillStyle = '#a8a8a8';
    srCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i += 1) {
      const x = seededNoise(i, 61) * 256;
      const y = seededNoise(i, 62) * 256;
      const r = 5 + seededNoise(i, 63) * 16;
      const shade = Math.floor(146 + seededNoise(i, 64) * 42);
      srCtx.fillStyle = `rgba(${shade},${shade},${shade},0.22)`;
      srCtx.beginPath();
      srCtx.arc(x, y, r, 0, Math.PI * 2);
      srCtx.fill();
    }
  }
  const skinRoughness = configureTexture(skinRoughCanvas, 3, 4);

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
    muscleAlbedo,
    muscleTendonAlbedo,
    muscleBump,
    muscleRoughness,
    brainAlbedo,
    brainBump,
    lungAlbedo,
    organBump,
    skinAlbedo,
    skinBump,
    skinRoughness,
    irisMap,
    dispose: () => {
      boneAlbedo.dispose();
      boneBump.dispose();
      muscleAlbedo.dispose();
      muscleTendonAlbedo.dispose();
      muscleBump.dispose();
      muscleRoughness.dispose();
      brainAlbedo.dispose();
      brainBump.dispose();
      lungAlbedo.dispose();
      organBump.dispose();
      skinAlbedo.dispose();
      skinBump.dispose();
      skinRoughness.dispose();
      irisMap.dispose();
    },
  };
}
