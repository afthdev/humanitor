import * as THREE from 'three';
import {
  buildSymmetricPair,
  createEllipticalLoft,
  createTaperedTube,
  tagAnatomyPart,
  type GenderProportions,
  type LoftSlice,
} from '../geometryUtils';
import type { ProceduralTextureSet } from '../textures';

export interface SkinAnimTargets {
  headGroup: THREE.Group;
  torsoGroup: THREE.Group;
  leftUpperEyelid: THREE.Object3D;
  rightUpperEyelid: THREE.Object3D;
  leftArmGroup: THREE.Object3D;
  rightArmGroup: THREE.Object3D;
}

function markSkinDetail(obj: THREE.Object3D) {
  obj.userData.isSkinDetail = true;
  obj.traverse((child) => {
    child.userData.isSkinDetail = true;
  });
}

function createSkinMaterial(
  opacity: number,
  textures?: ProceduralTextureSet,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E8C2AA'),
    map: textures?.skinAlbedo ?? null,
    bumpMap: textures?.skinBump ?? null,
    bumpScale: 0.0012,
    roughnessMap: textures?.skinRoughness ?? null,
    roughness: 0.56,
    metalness: 0.0,
    sheen: 0.56,
    sheenRoughness: 0.60,
    sheenColor: new THREE.Color('#F6C3AC'),
    clearcoat: 0.07,
    clearcoatRoughness: 0.54,
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
    side: THREE.FrontSide,
  });
}

function createLipMaterial(opacity: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#C4796F'),
    roughness: 0.34,
    metalness: 0.0,
    sheen: 0.36,
    sheenColor: new THREE.Color('#F2B2A6'),
    clearcoat: 0.28,
    clearcoatRoughness: 0.36,
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
  });
}

function createHairMaterial(opacity: number, isFemale: boolean): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isFemale ? '#473124' : '#31241D'),
    roughness: 0.58,
    metalness: 0.04,
    sheen: 0.58,
    sheenRoughness: 0.46,
    sheenColor: new THREE.Color('#8E6C56'),
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
  });
}

function createSubtleShadeMaterial(opacity: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#A6755D'),
    roughness: 0.74,
    metalness: 0.0,
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
  });
}

/**
 * Builds a seamless, lifelike sculpted human integumentary surface:
 * - Natural sloping trapezius-to-neck transition (no skinny doll neck or flat shoulder shelf)
 * - Continuous torso loft with organic sculpted chest/bust & iliac-thigh blend (zero ball-joint seams!)
 * - Natural anatomical semi-supinated arms, hands, sculpted legs & arched feet
 * - Surface facial details cleanly fade in translucent anatomical cutaway views
 */
export function buildSkinSystem(
  props: GenderProportions,
  initialOpacity: number,
  textures?: ProceduralTextureSet,
): THREE.Group {
  const systemGroup = new THREE.Group();
  systemGroup.name = 'system_integumentary';

  const isFemale = props.gender === 'female';
  const skinMat = createSkinMaterial(initialOpacity, textures);
  const lipMat = createLipMaterial(initialOpacity);
  const hairMat = createHairMaterial(initialOpacity, isFemale);
  const shadeMat = createSubtleShadeMaterial(initialOpacity);
  const lashMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2E221D'),
    roughness: 0.72,
    transparent: initialOpacity < 0.99,
    opacity: initialOpacity,
    depthWrite: initialOpacity >= 0.85,
  });
  const nailMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EBD0C4'),
    roughness: 0.24,
    clearcoat: 0.4,
    transparent: initialOpacity < 0.99,
    opacity: initialOpacity,
    depthWrite: initialOpacity >= 0.85,
  });

  // -------------------------------------------------------------------------
  // 1. SCULPTED HEAD, FACE & NATURAL ANATOMICAL NECK
  // -------------------------------------------------------------------------
  const headPivot = new THREE.Group();
  headPivot.name = 'skin_head_pivot';
  headPivot.position.set(0, 1.46, -0.006);

  const headNeckGroup = new THREE.Group();
  headNeckGroup.position.set(0, -1.46, 0.006);
  headPivot.add(headNeckGroup);

  const jaw = props.jawScale;
  const nr = isFemale ? 0.052 : 0.061; // Realistic anatomical neck thickness!

  const headSlices: LoftSlice[] = [
    // Deep trapezius/clavicle collar base overlapping cleanly inside upper torso
    { y: 1.418, rx: props.shoulderHalfW * 0.56, rz: props.chestD * 0.68, oz: -0.008 },
    // Lower neck sloping gently out into trapezius
    {
      y: 1.462,
      rx: nr * 1.18,
      rz: nr * 1.06,
      oz: -0.008,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const scm = s > 0.12 ? Math.exp(-Math.pow((Math.abs(c) - 0.44) / 0.26, 2)) * 0.06 : 0;
        const notch = s > 0.85 ? -0.055 : 0;
        return { sx: 1, sz: 1 + scm + notch };
      },
    },
    // Mid-upper neck
    {
      y: 1.522,
      rx: nr * 0.98,
      rz: nr * 0.99,
      oz: -0.004,
      shape: (a) => {
        const s = Math.sin(a);
        const larynx = !isFemale && s > 0.86 ? 0.06 : 0;
        return { sx: 1, sz: 1 + larynx };
      },
    },
    // Submental jawline undercut
    {
      y: 1.552,
      rx: 0.048 * jaw,
      rz: 0.066,
      oz: 0.012,
      shape: (a) => ({
        sx: Math.sin(a) > 0 ? 0.88 : 1.0,
        sz: Math.sin(a) > 0.46 ? 1.10 : 0.93,
      }),
    },
    // Chin & defined natural jaw
    {
      y: 1.573,
      rx: 0.060 * jaw,
      rz: 0.081,
      oz: 0.012,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const chin = s > 0.84 ? 0.08 : 0;
        const jawCorner = s > -0.35 && s < 0.20 ? (isFemale ? 0.02 : 0.065) * Math.abs(c) : 0;
        return { sx: 1 + jawCorner, sz: 1 + chin };
      },
    },
    // Mouth & soft cheeks
    {
      y: 1.601,
      rx: 0.069 * jaw,
      rz: 0.086,
      oz: 0.009,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const muzzle = s > 0.52 ? 0.06 * Math.pow(s, 2) : 0;
        const cheekHollow =
          s > 0.08 && s < 0.62
            ? -0.042 * Math.exp(-Math.pow((Math.abs(c) - 0.70) / 0.24, 2))
            : 0;
        return { sx: 1 + cheekHollow, sz: 1 + muzzle };
      },
    },
    // Zygomatic cheekbones
    {
      y: 1.629,
      rx: 0.076,
      rz: 0.091,
      oz: 0.005,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const zygo =
          s > 0.14 && s < 0.78
            ? 0.052 * Math.exp(-Math.pow((Math.abs(c) - 0.76) / 0.24, 2))
            : 0;
        const noseBase = s > 0.88 ? 0.052 : 0;
        return { sx: 1 + zygo, sz: 1 + noseBase };
      },
    },
    // Sculpted recessed eye sockets
    {
      y: 1.648,
      rx: 0.077,
      rz: 0.092,
      oz: 0.001,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const eyeSocket =
          s > 0.42 ? -0.175 * Math.exp(-Math.pow((Math.abs(c) - 0.36) / 0.16, 2)) : 0;
        const noseBridge = s > 0.93 ? 0.06 : 0;
        return { sx: 1, sz: 1 + eyeSocket + noseBridge };
      },
    },
    // Supraorbital brow & temples
    {
      y: 1.669,
      rx: 0.077,
      rz: 0.095,
      oz: 0.002,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const brow = s > 0.60 ? (isFemale ? 0.022 : 0.052) * Math.pow(s, 2) : 0;
        const temple = s > 0.1 && s < 0.55 ? -0.02 * Math.abs(c) : 0;
        return { sx: 1 + temple, sz: 1 + brow };
      },
    },
    // Forehead & occiput
    {
      y: 1.705,
      rx: 0.078,
      rz: 0.097,
      oz: -0.004,
      shape: (a) => ({
        sx: 1,
        sz: Math.sin(a) < -0.2 ? 1.04 : 0.98,
      }),
    },
    { y: 1.743, rx: 0.066, rz: 0.084, oz: -0.008 },
    { y: 1.771, rx: 0.031, rz: 0.041, oz: -0.010 },
    { y: 1.781, rx: 0.002, rz: 0.002, oz: -0.010 },
  ];

  const headMesh = new THREE.Mesh(createEllipticalLoft(headSlices, 48, 4), skinMat);
  headMesh.castShadow = true;
  headNeckGroup.add(headMesh);

  // Sculpted Realistic Nose
  const noseGroup = new THREE.Group();
  const noseBridgePts = [
    new THREE.Vector3(0, 1.658, 0.091),
    new THREE.Vector3(0, 1.644, 0.100),
    new THREE.Vector3(0, 1.629, 0.109),
    new THREE.Vector3(0, 1.622, 0.101),
  ];
  noseGroup.add(
    new THREE.Mesh(
      createTaperedTube(
        noseBridgePts,
        (t) => (isFemale ? 0.0058 : 0.0068) + Math.sin(t * Math.PI) * 0.0022,
        16,
        12,
        true,
      ),
      skinMat,
    ),
  );

  const noseTipGeo = new THREE.SphereGeometry(isFemale ? 0.0074 : 0.0084, 16, 12);
  noseTipGeo.scale(1.06, 0.86, 0.94);
  const noseTip = new THREE.Mesh(noseTipGeo, skinMat);
  noseTip.position.set(0, 1.6272, 0.108);
  noseGroup.add(noseTip);

  const nasalWings = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const alaGeo = new THREE.SphereGeometry(isFemale ? 0.0058 : 0.0068, 12, 10);
    alaGeo.scale(0.86, 0.80, 1.12);
    const ala = new THREE.Mesh(alaGeo, skinMat);
    ala.position.set(sign * (isFemale ? 0.0082 : 0.0094), 1.6242, 0.101);
    g.add(ala);

    const nostrilGeo = new THREE.SphereGeometry(0.0021, 8, 8);
    nostrilGeo.scale(0.95, 0.36, 1.25);
    const nostril = new THREE.Mesh(nostrilGeo, shadeMat);
    nostril.position.set(sign * 0.0052, 1.621, 0.1025);
    markSkinDetail(nostril);
    g.add(nostril);
    return g;
  });
  noseGroup.add(nasalWings);
  headNeckGroup.add(noseGroup);

  // Sculpted Realistic Lips
  const lipsGroup = new THREE.Group();
  const lipW = isFemale ? 0.022 : 0.024;
  const upperLipPts = [
    new THREE.Vector3(-lipW, 1.5995, 0.095),
    new THREE.Vector3(-lipW * 0.44, 1.6034, 0.103),
    new THREE.Vector3(0, 1.6018, 0.1052),
    new THREE.Vector3(lipW * 0.44, 1.6034, 0.103),
    new THREE.Vector3(lipW, 1.5995, 0.095),
  ];
  lipsGroup.add(
    new THREE.Mesh(
      createTaperedTube(
        upperLipPts,
        (t) => (isFemale ? 0.0040 : 0.0036) * Math.sin(t * Math.PI) + 0.0012,
        18,
        10,
        true,
      ),
      lipMat,
    ),
  );

  const lowerLipPts = [
    new THREE.Vector3(-lipW * 0.88, 1.5982, 0.095),
    new THREE.Vector3(-lipW * 0.42, 1.5940, 0.1032),
    new THREE.Vector3(0, 1.5930, 0.1052),
    new THREE.Vector3(lipW * 0.42, 1.5940, 0.1032),
    new THREE.Vector3(lipW * 0.88, 1.5982, 0.095),
  ];
  lipsGroup.add(
    new THREE.Mesh(
      createTaperedTube(
        lowerLipPts,
        (t) => (isFemale ? 0.0046 : 0.0042) * Math.sin(t * Math.PI) + 0.0012,
        18,
        10,
        true,
      ),
      lipMat,
    ),
  );

  const mouthSeamPts = [
    new THREE.Vector3(-lipW * 0.90, 1.5990, 0.096),
    new THREE.Vector3(0, 1.5982, 0.1056),
    new THREE.Vector3(lipW * 0.90, 1.5990, 0.096),
  ];
  lipsGroup.add(
    new THREE.Mesh(createTaperedTube(mouthSeamPts, 0.00055, 12, 6, true), shadeMat),
  );
  markSkinDetail(lipsGroup);
  headNeckGroup.add(lipsGroup);

  // Sculpted Eyelids & Natural Eyebrows (resting calm expression — upper lid drapes gently!)
  const buildEyeSurface = (sign: -1 | 1) => {
    const eyeCenter = new THREE.Vector3(sign * 0.0265, 1.646, 0.0765);
    const eyeSurfaceGroup = new THREE.Group();

    const upperLidPivot = new THREE.Group();
    upperLidPivot.position.copy(eyeCenter);

    const upperLidGeo = new THREE.SphereGeometry(
      0.0132,
      18,
      12,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.48,
    );
    upperLidGeo.scale(1.14, 0.94, 1.04);
    const upperLidMesh = new THREE.Mesh(upperLidGeo, skinMat);
    upperLidMesh.rotation.x = -0.26; // Calm natural resting upper-eyelid drape!
    upperLidPivot.add(upperLidMesh);

    const lashPts = [
      new THREE.Vector3(-0.0110, 0.0010, 0.0094),
      new THREE.Vector3(0, 0.0040, 0.0132),
      new THREE.Vector3(0.0110, 0.0012, 0.0094),
    ];
    const lashLine = new THREE.Mesh(
      createTaperedTube(lashPts, 0.00065, 12, 6, true),
      lashMat,
    );
    markSkinDetail(lashLine);
    upperLidPivot.add(lashLine);
    markSkinDetail(upperLidMesh);
    eyeSurfaceGroup.add(upperLidPivot);

    const lowerLidPts = [
      new THREE.Vector3(eyeCenter.x - 0.0118, eyeCenter.y - 0.0018, eyeCenter.z + 0.0080),
      new THREE.Vector3(eyeCenter.x, eyeCenter.y - 0.0058, eyeCenter.z + 0.0124),
      new THREE.Vector3(eyeCenter.x + 0.0118, eyeCenter.y - 0.0016, eyeCenter.z + 0.0080),
    ];
    const lowerLid = new THREE.Mesh(
      createTaperedTube(lowerLidPts, (t) => 0.0022 + Math.sin(t * Math.PI) * 0.0010, 12, 8, true),
      skinMat,
    );
    markSkinDetail(lowerLid);
    eyeSurfaceGroup.add(lowerLid);

    const browY = isFemale ? 1.6645 : 1.6620;
    const browPts = [
      new THREE.Vector3(sign * 0.011, browY - 0.0010, 0.0942),
      new THREE.Vector3(sign * 0.026, browY + (isFemale ? 0.0032 : 0.0016), 0.0928),
      new THREE.Vector3(sign * 0.042, browY + (isFemale ? 0.0020 : 0.0005), 0.0842),
      new THREE.Vector3(sign * 0.051, browY - 0.0026, 0.0732),
    ];
    const browMesh = new THREE.Mesh(
      createTaperedTube(
        browPts,
        (t) => (isFemale ? 0.0020 : 0.0029) * (1 - t * 0.44) + Math.sin(t * Math.PI) * 0.0007,
        14,
        8,
        true,
      ),
      hairMat,
    );
    markSkinDetail(browMesh);
    eyeSurfaceGroup.add(browMesh);

    return { group: eyeSurfaceGroup, upperLidPivot };
  };

  const leftEyeSurf = buildEyeSurface(1);
  const rightEyeSurf = buildEyeSurface(-1);
  headNeckGroup.add(leftEyeSurf.group, rightEyeSurf.group);

  // Sculpted Ears
  const ears = buildSymmetricPair((sign) => {
    const earG = new THREE.Group();
    earG.position.set(sign * 0.077, 1.638, -0.006);
    earG.rotation.y = sign * 0.24;
    earG.rotation.z = sign * -0.10;

    const helixPts = [
      new THREE.Vector3(0, 0.008, 0.009),
      new THREE.Vector3(sign * 0.003, 0.021, 0.004),
      new THREE.Vector3(sign * 0.006, 0.019, -0.009),
      new THREE.Vector3(sign * 0.005, 0.002, -0.013),
      new THREE.Vector3(sign * 0.002, -0.014, -0.008),
      new THREE.Vector3(0, -0.020, 0.002),
    ];
    earG.add(
      new THREE.Mesh(
        createTaperedTube(helixPts, (t) => 0.0034 + Math.sin(t * Math.PI) * 0.0013, 16, 8, true),
        skinMat,
      ),
    );

    const conchaGeo = new THREE.SphereGeometry(0.0125, 12, 10);
    conchaGeo.scale(0.32, 1.36, 0.78);
    const concha = new THREE.Mesh(conchaGeo, skinMat);
    concha.position.set(sign * 0.001, 0.001, -0.003);
    earG.add(concha);

    const lobeGeo = new THREE.SphereGeometry(0.0060, 10, 8);
    lobeGeo.scale(0.62, 1.12, 0.85);
    const lobe = new THREE.Mesh(lobeGeo, skinMat);
    lobe.position.set(sign * 0.001, -0.018, 0.002);
    earG.add(lobe);
    return earG;
  });
  headNeckGroup.add(ears);

  // Natural Sculpted Hair (fuller natural volume around temples/crown, fades in cutaway views)
  const hairGroup = new THREE.Group();
  const hairSlices: LoftSlice[] = [
    {
      y: 1.615,
      rx: 0.071,
      rz: 0.090,
      oz: -0.024,
      shape: (a) => {
        const s = Math.sin(a);
        return { sx: s < -0.05 ? 1.04 : 0.78, sz: s < -0.10 ? 1.08 : 0.34 };
      },
    },
    {
      y: 1.696,
      rx: isFemale ? 0.084 : 0.082,
      rz: 0.101,
      oz: -0.011,
      shape: (a) => {
        const s = Math.sin(a);
        return { sx: 1.03, sz: s > 0.42 ? 0.89 : 1.06 };
      },
    },
    { y: 1.748, rx: isFemale ? 0.077 : 0.074, rz: 0.094, oz: -0.010 },
    { y: 1.778, rx: 0.039, rz: 0.050, oz: -0.011 },
    { y: 1.790, rx: 0.004, rz: 0.004, oz: -0.011 },
  ];
  hairGroup.add(new THREE.Mesh(createEllipticalLoft(hairSlices, 40, 3), hairMat));

  if (isFemale) {
    const bunGeo = new THREE.SphereGeometry(0.038, 18, 14);
    bunGeo.scale(1.08, 0.90, 0.86);
    const bun = new THREE.Mesh(bunGeo, hairMat);
    bun.position.set(0, 1.646, -0.108);
    hairGroup.add(bun);
  }
  markSkinDetail(hairGroup);
  headNeckGroup.add(hairGroup);

  tagAnatomyPart(headPivot, 'skin_head_neck', 'integumentary');
  systemGroup.add(headPivot);

  // -------------------------------------------------------------------------
  // 2. SEAMLESS ANATOMICALLY SCULPTED TORSO (ORGANIC CHEST/BUST + NATURAL TRAPEZIUS + PELVIS)
  // -------------------------------------------------------------------------
  const torsoPivot = new THREE.Group();
  torsoPivot.name = 'skin_torso_pivot';
  torsoPivot.position.set(0, 1.15, 0);

  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, -1.15, 0);
  torsoPivot.add(torsoGroup);

  const torsoSlices: LoftSlice[] = [
    // Deep smooth pelvic floor taper between upper inner thighs
    { y: 0.770, rx: props.hipW * 0.50, rz: props.hipD * 0.68, oz: -0.004 },
    // Lower hip / smooth trochanteric & gluteal sweep matching upper thigh width
    {
      y: 0.840,
      rx: props.hipW * (isFemale ? 0.89 : 0.93),
      rz: props.hipD * 0.95,
      oz: -0.010,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        if (s < -0.2) {
          const glutePeak = Math.exp(-Math.pow((Math.abs(c) - 0.44) / 0.36, 2));
          const cleft = -0.065 * Math.exp(-Math.pow(c / 0.14, 2));
          const boost = (isFemale ? 0.20 : 0.14) * glutePeak + cleft;
          return { sx: 1, sz: 1 + boost };
        }
        return { sx: 1, sz: 0.94 };
      },
    },
    // Iliac crest / smooth natural hip curve
    {
      y: 0.920,
      rx: props.hipW * (isFemale ? 0.91 : 0.95),
      rz: props.hipD * 0.90,
      oz: -0.004,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const spineFurrow = s < -0.6 ? -0.06 * Math.exp(-Math.pow(c / 0.16, 2)) : 0;
        const lowerAb = s > 0.5 ? 0.042 : 0;
        return { sx: 1, sz: 1 + spineFurrow + lowerAb };
      },
    },
    // Waist / oblique taper
    {
      y: 1.032,
      rx: props.waistW,
      rz: props.waistD,
      oz: 0.002,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const spineFurrow = s < -0.6 ? -0.068 * Math.exp(-Math.pow(c / 0.15, 2)) : 0;
        const linea = s > 0.65 ? -0.030 * Math.exp(-Math.pow(c / 0.11, 2)) : 0;
        const rectus =
          !isFemale && s > 0.45
            ? 0.032 * Math.exp(-Math.pow((Math.abs(c) - 0.28) / 0.18, 2))
            : 0;
        return { sx: 1, sz: 1 + spineFurrow + linea + rectus };
      },
    },
    // Lower ribcage / inframammary contour
    {
      y: 1.168,
      rx: props.chestW * 0.91,
      rz: props.chestD * 0.93,
      oz: 0.003,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const backGroove = s < -0.6 ? -0.055 * Math.exp(-Math.pow(c / 0.16, 2)) : 0;
        return { sx: 1, sz: 1 + backGroove };
      },
    },
    // Lower chest / inframammary rise
    {
      y: 1.236,
      rx: props.chestW * 0.97,
      rz: props.chestD * 0.98,
      oz: 0.003,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        if (s > 0.16) {
          const lateralPeak = Math.exp(-Math.pow((Math.abs(c) - 0.46) / 0.28, 2));
          const sternumDip = -0.042 * Math.exp(-Math.pow(c / 0.14, 2));
          const boost = (isFemale ? 0.34 : 0.14) * lateralPeak * s + sternumDip;
          return { sx: 1, sz: 1 + boost };
        }
        return { sx: 1, sz: 1 };
      },
    },
    // Mid-chest / sculpted pectorals or seamless anatomical female bust (ZERO pasted spheres!)
    {
      y: 1.292,
      rx: props.chestW * 1.03,
      rz: props.chestD * 1.02,
      oz: 0.002,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        if (s > 0.12) {
          const lateralPeak = Math.exp(-Math.pow((Math.abs(c) - 0.48) / 0.30, 2));
          const sternumDip = -0.052 * Math.exp(-Math.pow(c / 0.13, 2));
          const boost = (isFemale ? 0.48 : 0.18) * lateralPeak * s + sternumDip;
          return { sx: 1, sz: 1 + boost };
        }
        const scapulae =
          s < -0.25 ? 0.075 * Math.exp(-Math.pow((Math.abs(c) - 0.48) / 0.26, 2)) : 0;
        const spineDip = s < -0.65 ? -0.065 * Math.exp(-Math.pow(c / 0.15, 2)) : 0;
        return { sx: 1, sz: 1 + scapulae + spineDip };
      },
    },
    // Upper chest / clavicle shelf & smooth axilla widening into deltoids
    {
      y: 1.376,
      rx: props.shoulderHalfW * 0.98,
      rz: props.chestD * 0.85,
      oz: -0.005,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const upperBust = isFemale && s > 0.2 ? 0.10 * Math.exp(-Math.pow((Math.abs(c) - 0.46) / 0.34, 2)) * s : 0;
        return { sx: 1, sz: 1 + upperBust };
      },
    },
    // Smooth sloping anatomical trapezius sweeping over acromion
    { y: 1.422, rx: props.shoulderHalfW * 0.72, rz: props.chestD * 0.66, oz: -0.007 },
    // Upper trapezius gracefully entering neck
    { y: 1.464, rx: nr * 1.24, rz: nr * 1.08, oz: -0.008 },
    // Seam-free overlap inside mid-neck
    { y: 1.498, rx: nr * 0.99, rz: nr * 0.99, oz: -0.006 },
  ];

  const torsoMesh = new THREE.Mesh(createEllipticalLoft(torsoSlices, 56, 4), skinMat);
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  // Subtle sculpted navel dimple
  const navelGeo = new THREE.SphereGeometry(0.0036, 10, 8);
  navelGeo.scale(1.0, 1.26, 0.22);
  const navel = new THREE.Mesh(navelGeo, shadeMat);
  navel.position.set(0, 1.018, props.waistD + 0.0012);
  markSkinDetail(navel);
  torsoGroup.add(navel);

  tagAnatomyPart(torsoPivot, 'skin_torso', 'integumentary');
  systemGroup.add(torsoPivot);

  // -------------------------------------------------------------------------
  // 3. SEAMLESS UPPER & LOWER LIMBS (NO BALL-JOINT SHOULDER OR HIP CUTS!)
  // -------------------------------------------------------------------------
  const limbsGroup = new THREE.Group();

  const buildArm = (sign: -1 | 1): THREE.Group => {
    const sx = sign * props.shoulderHalfW;
    const ar = props.armRadius;

    const armPivot = new THREE.Group();
    armPivot.position.set(sx, 1.384, -0.006);

    const armGroup = new THREE.Group();
    armGroup.position.set(-sx, -1.384, 0.006);
    armPivot.add(armGroup);

    // Continuous anatomical arm starting deep inside shoulder/trapezius so ZERO joint line appears!
    const armCurve = [
      new THREE.Vector3(sx - sign * 0.056, 1.368, -0.008),
      new THREE.Vector3(sx - sign * 0.008, 1.362, -0.008),
      new THREE.Vector3(sx + sign * 0.020, 1.320, -0.008),
      new THREE.Vector3(sx + sign * 0.040, 1.236, -0.008),
      new THREE.Vector3(sx + sign * 0.064, 1.112, -0.006),
      new THREE.Vector3(sx + sign * 0.088, 0.985, 0.006),
      new THREE.Vector3(sx + sign * 0.106, 0.855, 0.020),
      new THREE.Vector3(sx + sign * 0.112, 0.824, 0.025),
    ];
    const armGeo = createTaperedTube(
      armCurve,
      (t) => {
        if (t < 0.16) return ar * (1.20 + Math.sin((t / 0.16) * Math.PI * 0.5) * 0.12);
        if (t < 0.30) return ar * (1.32 - ((t - 0.16) / 0.14) * 0.22);
        if (t < 0.54) return ar * (1.10 - ((t - 0.30) / 0.24) * 0.18);
        if (t < 0.72) return ar * (0.92 + Math.sin(((t - 0.54) / 0.18) * Math.PI) * 0.05 - (t - 0.54) * 0.30);
        return ar * Math.max(0.54, 0.86 - (t - 0.72) * 1.00);
      },
      44,
      24,
      true,
    );
    const armMesh = new THREE.Mesh(armGeo, skinMat);
    armMesh.castShadow = true;
    armGroup.add(armMesh);

    // Sculpted anatomical semi-supinated hand (open natural posture like Ref Images 1 & 2)
    const handRoot = new THREE.Group();
    handRoot.position.set(sx + sign * 0.112, 0.838, 0.024);
    handRoot.rotation.y = sign * -0.56;
    handRoot.rotation.z = sign * 0.14;

    const palmGeo = new THREE.SphereGeometry(0.027, 18, 14);
    palmGeo.scale(1.16, 1.38, 0.46);
    const palm = new THREE.Mesh(palmGeo, skinMat);
    palm.position.set(0, -0.022, 0);
    handRoot.add(palm);

    const thenarGeo = new THREE.SphereGeometry(0.014, 12, 10);
    thenarGeo.scale(0.85, 1.35, 0.72);
    const thenar = new THREE.Mesh(thenarGeo, skinMat);
    thenar.position.set(sign * 0.015, -0.020, 0.008);
    handRoot.add(thenar);

    const fingerSpecs = [
      { x: 0.021, len: 0.062, r: 0.0057, splay: 0.16, curl: 0.10 },
      { x: 0.007, len: 0.070, r: 0.0060, splay: 0.04, curl: 0.13 },
      { x: -0.007, len: 0.064, r: 0.0056, splay: -0.06, curl: 0.16 },
      { x: -0.020, len: 0.050, r: 0.0049, splay: -0.17, curl: 0.19 },
    ];
    for (const f of fingerSpecs) {
      const fx = sign * f.x;
      const sxOut = sign * f.splay * f.len;
      const fPts = [
        new THREE.Vector3(fx, -0.048, 0.001),
        new THREE.Vector3(fx + sxOut * 0.55, -0.048 - f.len * 0.54, f.curl * 0.026),
        new THREE.Vector3(fx + sxOut, -0.048 - f.len, f.curl * 0.068),
      ];
      handRoot.add(
        new THREE.Mesh(
          createTaperedTube(fPts, (t) => f.r * (1 - t * 0.28), 10, 8, true),
          skinMat,
        ),
      );

      const nail = new THREE.Mesh(new THREE.SphereGeometry(f.r * 0.52, 8, 6), nailMat);
      nail.scale.set(0.85, 1.08, 0.35);
      nail.position.set(fx + sxOut * 0.92, -0.048 - f.len * 0.92, f.curl * 0.058 - 0.002);
      markSkinDetail(nail);
      handRoot.add(nail);
    }

    const thumbPts = [
      new THREE.Vector3(sign * 0.018, -0.018, 0.006),
      new THREE.Vector3(sign * 0.036, -0.036, 0.014),
      new THREE.Vector3(sign * 0.046, -0.054, 0.020),
    ];
    handRoot.add(
      new THREE.Mesh(
        createTaperedTube(thumbPts, (t) => 0.0072 * (1 - t * 0.24), 10, 8, true),
        skinMat,
      ),
    );

    armGroup.add(handRoot);
    return armPivot;
  };

  const rightArmPivot = buildArm(-1);
  const leftArmPivot = buildArm(1);
  limbsGroup.add(rightArmPivot, leftArmPivot);

  // Seamless Sculpted Legs (upper thigh merges smoothly into hip/glute without a cut line!)
  const legs = buildSymmetricPair((sign) => {
    const legGroup = new THREE.Group();
    const tx = sign * props.thighSpacing;
    const tr = props.thighRadius;

    const legSlices: LoftSlice[] = [
      { y: 0.068, rx: tr * 0.44, rz: tr * 0.49, ox: tx * 0.95, oz: -0.005 },
      { y: 0.160, rx: tr * 0.52, rz: tr * 0.58, ox: tx * 0.96, oz: -0.010 },
      {
        y: 0.308,
        rx: tr * 0.74,
        rz: tr * 0.81,
        ox: tx * 0.97,
        oz: -0.015,
        shape: (a) => ({
          sx: Math.cos(a) * sign > 0.2 ? 1.04 : 1.0,
          sz: Math.sin(a) < -0.2 ? 1.10 : 0.95,
        }),
      },
      {
        y: 0.464,
        rx: tr * 0.66,
        rz: tr * 0.72,
        ox: tx * 0.98,
        oz: 0.004,
        shape: (a) => ({
          sx: 1,
          sz: Math.sin(a) > 0.55 ? 1.09 : Math.sin(a) < -0.55 ? 0.93 : 0.98,
        }),
      },
      {
        y: 0.555,
        rx: tr * 0.85,
        rz: tr * 0.91,
        ox: tx * 1.01,
        oz: 0.006,
        shape: (a) => ({
          sx: Math.cos(a) * sign < -0.2 ? 1.06 : 1.02,
          sz: Math.sin(a) > 0.3 ? 1.06 : 0.98,
        }),
      },
      {
        y: 0.670,
        rx: tr * 1.02,
        rz: tr * 1.06,
        ox: tx * 1.02,
        oz: 0.003,
        shape: (a) => ({
          sx: Math.cos(a) * sign > 0.25 ? 1.08 : 1.0,
          sz: 1,
        }),
      },
      // Trochanteric upper thigh blending smoothly UP into pelvic envelope
      { y: 0.790, rx: tr * 1.14, rz: tr * 1.12, ox: tx * 0.95, oz: -0.002 },
      { y: 0.864, rx: tr * 1.10, rz: tr * 1.06, ox: tx * 0.82, oz: -0.006 },
      { y: 0.916, rx: tr * 0.86, rz: tr * 0.84, ox: tx * 0.58, oz: -0.008 },
    ];

    const legMesh = new THREE.Mesh(createEllipticalLoft(legSlices, 36, 4), skinMat);
    legMesh.castShadow = true;
    legGroup.add(legMesh);

    const footPivot = new THREE.Group();
    footPivot.position.set(tx * 0.95, 0, 0);
    footPivot.rotation.y = sign * 0.10;

    const footPoints = [
      new THREE.Vector3(0, 0.044, -0.036),
      new THREE.Vector3(0, 0.040, 0.016),
      new THREE.Vector3(0, 0.029, 0.082),
      new THREE.Vector3(sign * 0.004, 0.021, 0.118),
    ];
    const footGeo = createTaperedTube(
      footPoints,
      (t) => {
        if (t < 0.25) return 0.026;
        if (t < 0.78) return 0.029 + (t - 0.25) * 0.011;
        return 0.035 * (1 - (t - 0.78) * 1.1);
      },
      18,
      14,
      true,
    );
    footGeo.scale(1.06, 0.68, 1.0);
    const foot = new THREE.Mesh(footGeo, skinMat);
    foot.position.y = 0.008;
    foot.castShadow = true;
    footPivot.add(foot);

    const toeSpecs = [
      { dx: -0.017, len: 0.028, r: 0.0080, z: 0.116 },
      { dx: -0.005, len: 0.026, r: 0.0060, z: 0.119 },
      { dx: 0.006, len: 0.023, r: 0.0054, z: 0.116 },
      { dx: 0.016, len: 0.019, r: 0.0048, z: 0.111 },
      { dx: 0.025, len: 0.015, r: 0.0043, z: 0.105 },
    ];
    for (const toe of toeSpecs) {
      const toeGeo = new THREE.CapsuleGeometry(toe.r, toe.len * 0.55, 6, 8);
      toeGeo.rotateX(Math.PI / 2);
      const toeMesh = new THREE.Mesh(toeGeo, skinMat);
      toeMesh.position.set(sign * toe.dx, 0.015, toe.z + toe.len * 0.35);
      footPivot.add(toeMesh);
    }

    legGroup.add(footPivot);
    return legGroup;
  });
  limbsGroup.add(legs);

  tagAnatomyPart(limbsGroup, 'skin_limbs', 'integumentary');
  systemGroup.add(limbsGroup);

  const animTargets: SkinAnimTargets = {
    headGroup: headPivot,
    torsoGroup: torsoPivot,
    leftUpperEyelid: leftEyeSurf.upperLidPivot,
    rightUpperEyelid: rightEyeSurf.upperLidPivot,
    leftArmGroup: leftArmPivot,
    rightArmGroup: rightArmPivot,
  };
  systemGroup.userData.animTargets = animTargets;

  return systemGroup;
}
