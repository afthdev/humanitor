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

function createSkinMaterial(
  opacity: number,
  textures?: ProceduralTextureSet,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E8BD9E'),
    map: textures?.skinAlbedo ?? null,
    bumpMap: textures?.skinBump ?? null,
    bumpScale: 0.0017,
    roughnessMap: textures?.skinRoughness ?? null,
    roughness: 0.62,
    metalness: 0.0,
    sheen: 0.45,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#F4B7A0'),
    clearcoat: 0.06,
    clearcoatRoughness: 0.56,
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
    side: THREE.FrontSide,
  });
}

function createLipMaterial(opacity: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#C57B72'),
    roughness: 0.36,
    metalness: 0.0,
    sheen: 0.32,
    sheenColor: new THREE.Color('#F2B1A8'),
    clearcoat: 0.24,
    clearcoatRoughness: 0.4,
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
  });
}

function createHairMaterial(opacity: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2D2520'),
    roughness: 0.72,
    metalness: 0.04,
    sheen: 0.48,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#6E5B4E'),
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
  });
}

function createDarkAccentMaterial(opacity: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3E2B24'),
    roughness: 0.85,
    metalness: 0.0,
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
  });
}

function createNavelMaterial(opacity: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#BA886B'),
    roughness: 0.72,
    metalness: 0.0,
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
  });
}

/**
 * Builds an anatomically realistic, sculpted human integumentary surface
 * featuring defined facial landmarks, blinking eyelids, lips, multi-part ears,
 * subtle anatomical hair, clavicles, torso landmarks, relaxed curved fingers,
 * and sculpted feet with toes.
 */
export function buildSkinSystem(
  props: GenderProportions,
  initialOpacity: number,
  textures?: ProceduralTextureSet,
): THREE.Group {
  const systemGroup = new THREE.Group();
  systemGroup.name = 'system_integumentary';

  const skinMat = createSkinMaterial(initialOpacity, textures);
  const lipMat = createLipMaterial(initialOpacity);
  const hairMat = createHairMaterial(initialOpacity);
  const darkAccentMat = createDarkAccentMaterial(initialOpacity);
  const navelMat = createNavelMaterial(initialOpacity);
  const nailMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E8C8BC'),
    roughness: 0.28,
    clearcoat: 0.35,
    transparent: initialOpacity < 0.99,
    opacity: initialOpacity,
    depthWrite: initialOpacity >= 0.85,
  });
  const isFemale = props.gender === 'female';

  // -------------------------------------------------------------------------
  // 1. SCULPTED HEAD, FACE & NECK (pivoted at C7/neck base for living motion)
  // -------------------------------------------------------------------------
  const headPivot = new THREE.Group();
  headPivot.name = 'skin_head_pivot';
  headPivot.position.set(0, 1.46, -0.006);

  const headNeckGroup = new THREE.Group();
  headNeckGroup.position.set(0, -1.46, 0.006);
  headPivot.add(headNeckGroup);

  const jaw = props.jawScale;
  const nr = props.neckRadius;

  // High-resolution anatomical head + neck loft with orbital hollows, cheeks, jaw & occiput
  const headSlices: LoftSlice[] = [
    // Lower neck / trapezius slope join
    { y: 1.432, rx: nr * 1.48, rz: nr * 1.24, oz: -0.010 },
    // Mid-lower neck with suprasternal notch dip & SCM contour
    {
      y: 1.475,
      rx: nr * 1.06,
      rz: nr * 1.02,
      oz: -0.008,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const scm = s > 0.2 ? Math.exp(-Math.pow((Math.abs(c) - 0.45) / 0.26, 2)) * 0.055 : 0;
        const notch = s > 0.85 ? -0.06 : 0;
        return { sx: 1, sz: 1 + scm + notch };
      },
    },
    // Upper neck / subtle Adam's apple on male
    {
      y: 1.525,
      rx: nr * 1.01,
      rz: nr * 1.01,
      oz: -0.002,
      shape: (a) => {
        const s = Math.sin(a);
        const larynx = !isFemale && s > 0.86 ? 0.07 : 0;
        return { sx: 1, sz: 1 + larynx };
      },
    },
    // Submental under-chin transition
    {
      y: 1.552,
      rx: 0.044 * jaw,
      rz: 0.064,
      oz: 0.014,
      shape: (a) => ({
        sx: Math.sin(a) > 0 ? 0.84 : 1.0,
        sz: Math.sin(a) > 0.5 ? 1.12 : 0.92,
      }),
    },
    // Chin prominence & mandibular angle
    {
      y: 1.572,
      rx: 0.058 * jaw,
      rz: 0.080,
      oz: 0.014,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const chinTip = s > 0.82 ? 0.095 : 0;
        const jawAngle = s > -0.35 && s < 0.2 ? (isFemale ? 0.02 : 0.065) * Math.abs(c) : 0;
        return { sx: 1 + jawAngle, sz: 1 + chinTip };
      },
    },
    // Mouth / philtrum / soft cheek taper
    {
      y: 1.602,
      rx: 0.069 * jaw,
      rz: 0.087,
      oz: 0.011,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const muzzle = s > 0.55 ? 0.07 * Math.pow(s, 2) : 0;
        const cheekHollow =
          s > 0.1 && s < 0.65 ? -0.045 * Math.exp(-Math.pow((Math.abs(c) - 0.72) / 0.22, 2)) : 0;
        return { sx: 1 + cheekHollow, sz: 1 + muzzle };
      },
    },
    // Zygomatic cheekbones & nasal base
    {
      y: 1.628,
      rx: 0.075,
      rz: 0.092,
      oz: 0.006,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const zygo = s > 0.15 && s < 0.78 ? 0.045 * Math.exp(-Math.pow((Math.abs(c) - 0.78) / 0.24, 2)) : 0;
        const noseBase = s > 0.88 ? 0.06 : 0;
        return { sx: 1 + zygo, sz: 1 + noseBase };
      },
    },
    // Eye socket / orbital hollows (carved cleanly so realistic eyes & eyelids sit flush in front!)
    {
      y: 1.648,
      rx: 0.076,
      rz: 0.092,
      oz: 0.002,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const eyeSocket =
          s > 0.42 ? -0.17 * Math.exp(-Math.pow((Math.abs(c) - 0.36) / 0.17, 2)) : 0;
        const noseBridge = s > 0.93 ? 0.065 : 0;
        return { sx: 1, sz: 1 + eyeSocket + noseBridge };
      },
    },
    // Supraorbital brow ridge & temples
    {
      y: 1.668,
      rx: 0.076,
      rz: 0.095,
      oz: 0.003,
      shape: (a) => {
        const s = Math.sin(a);
        const brow = s > 0.62 ? (isFemale ? 0.028 : 0.058) * Math.pow(s, 2) : 0;
        return { sx: 1, sz: 1 + brow };
      },
    },
    // Smooth forehead & full cranial occiput
    {
      y: 1.702,
      rx: 0.077,
      rz: 0.097,
      oz: -0.003,
      shape: (a) => ({
        sx: 1,
        sz: Math.sin(a) < -0.2 ? 1.04 : 0.98,
      }),
    },
    // Upper cranium
    { y: 1.740, rx: 0.066, rz: 0.084, oz: -0.008 },
    // Crown dome
    { y: 1.768, rx: 0.032, rz: 0.042, oz: -0.010 },
    { y: 1.778, rx: 0.002, rz: 0.002, oz: -0.010 },
  ];

  const headMesh = new THREE.Mesh(createEllipticalLoft(headSlices, 44, 4), skinMat);
  headMesh.castShadow = true;
  headNeckGroup.add(headMesh);

  // Sculpted Realistic Nose (dorsal bridge + rounded tip + alar wings + subtle nostrils)
  const noseGroup = new THREE.Group();
  const noseBridgePts = [
    new THREE.Vector3(0, 1.658, 0.093),
    new THREE.Vector3(0, 1.644, 0.102),
    new THREE.Vector3(0, 1.629, 0.111),
    new THREE.Vector3(0, 1.622, 0.103),
  ];
  const noseBridgeGeo = createTaperedTube(
    noseBridgePts,
    (t) => (isFemale ? 0.0064 : 0.0074) + Math.sin(t * Math.PI) * 0.0024,
    14,
    10,
    true,
  );
  noseGroup.add(new THREE.Mesh(noseBridgeGeo, skinMat));

  const noseTipGeo = new THREE.SphereGeometry(isFemale ? 0.0080 : 0.0090, 14, 12);
  noseTipGeo.scale(1.06, 0.88, 0.96);
  const noseTip = new THREE.Mesh(noseTipGeo, skinMat);
  noseTip.position.set(0, 1.6275, 0.110);
  noseGroup.add(noseTip);

  // Bilateral nasal alae (nostril wings) & subtle recessed nostrils
  const nasalWings = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const alaGeo = new THREE.SphereGeometry(isFemale ? 0.0064 : 0.0074, 12, 10);
    alaGeo.scale(0.88, 0.82, 1.15);
    const ala = new THREE.Mesh(alaGeo, skinMat);
    ala.position.set(sign * (isFemale ? 0.0088 : 0.010), 1.6245, 0.103);
    g.add(ala);

    const nostrilGeo = new THREE.SphereGeometry(0.0026, 8, 8);
    nostrilGeo.scale(0.95, 0.42, 1.3);
    const nostril = new THREE.Mesh(nostrilGeo, navelMat);
    nostril.position.set(sign * 0.0054, 1.621, 0.1045);
    g.add(nostril);
    return g;
  });
  noseGroup.add(nasalWings);
  headNeckGroup.add(noseGroup);

  // Sculpted Realistic Lips (proud of the oral contour so clearly visible!)
  const lipsGroup = new THREE.Group();
  const lipW = isFemale ? 0.021 : 0.023;
  const upperLipPts = [
    new THREE.Vector3(-lipW, 1.6015, 0.097),
    new THREE.Vector3(-lipW * 0.46, 1.6048, 0.1045),
    new THREE.Vector3(0, 1.6034, 0.1068),
    new THREE.Vector3(lipW * 0.46, 1.6048, 0.1045),
    new THREE.Vector3(lipW, 1.6015, 0.097),
  ];
  const upperLip = new THREE.Mesh(
    createTaperedTube(
      upperLipPts,
      (t) => (isFemale ? 0.0040 : 0.0036) * Math.sin(t * Math.PI) + 0.0014,
      18,
      10,
      true,
    ),
    lipMat,
  );
  lipsGroup.add(upperLip);

  const lowerLipPts = [
    new THREE.Vector3(-lipW * 0.90, 1.6002, 0.097),
    new THREE.Vector3(-lipW * 0.42, 1.5960, 0.1048),
    new THREE.Vector3(0, 1.5950, 0.1068),
    new THREE.Vector3(lipW * 0.42, 1.5960, 0.1048),
    new THREE.Vector3(lipW * 0.90, 1.6002, 0.097),
  ];
  const lowerLip = new THREE.Mesh(
    createTaperedTube(
      lowerLipPts,
      (t) => (isFemale ? 0.0046 : 0.0042) * Math.sin(t * Math.PI) + 0.0014,
      18,
      10,
      true,
    ),
    lipMat,
  );
  lipsGroup.add(lowerLip);

  const mouthSeamPts = [
    new THREE.Vector3(-lipW * 0.94, 1.6010, 0.098),
    new THREE.Vector3(0, 1.6002, 0.1072),
    new THREE.Vector3(lipW * 0.94, 1.6010, 0.098),
  ];
  lipsGroup.add(
    new THREE.Mesh(createTaperedTube(mouthSeamPts, 0.00075, 12, 6, true), darkAccentMat),
  );
  headNeckGroup.add(lipsGroup);

  // Sculpted Eyelids (with animated blinking pivots) & Natural Eyebrows
  const buildEyeSurface = (sign: -1 | 1) => {
    const eyeCenter = new THREE.Vector3(sign * 0.0265, 1.646, 0.0785);
    const eyeSurfaceGroup = new THREE.Group();

    // Animated upper eyelid shell pivoting around the eyeball center
    const upperLidPivot = new THREE.Group();
    upperLidPivot.position.copy(eyeCenter);

    // Curved hemispherical cap covering upper ~40% of sclera (rotates down on blink!)
    const upperLidGeo = new THREE.SphereGeometry(
      0.0136,
      16,
      12,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.42,
    );
    upperLidGeo.scale(1.12, 0.94, 1.04);
    const upperLidMesh = new THREE.Mesh(upperLidGeo, skinMat);
    upperLidMesh.rotation.x = -0.38;
    upperLidPivot.add(upperLidMesh);

    // Subtle upper lash line
    const lashPts = [
      new THREE.Vector3(-0.0115, 0.0015, 0.0095),
      new THREE.Vector3(0, 0.0052, 0.0136),
      new THREE.Vector3(0.0115, 0.0018, 0.0095),
    ];
    const lashLine = new THREE.Mesh(
      createTaperedTube(lashPts, 0.0009, 12, 6, true),
      darkAccentMat,
    );
    upperLidPivot.add(lashLine);
    eyeSurfaceGroup.add(upperLidPivot);

    // Lower eyelid rim (stationary gentle curve framing lower sclera)
    const lowerLidPts = [
      new THREE.Vector3(eyeCenter.x - 0.0125, eyeCenter.y - 0.0022, eyeCenter.z + 0.0082),
      new THREE.Vector3(eyeCenter.x, eyeCenter.y - 0.0066, eyeCenter.z + 0.0130),
      new THREE.Vector3(eyeCenter.x + 0.0125, eyeCenter.y - 0.0020, eyeCenter.z + 0.0082),
    ];
    eyeSurfaceGroup.add(
      new THREE.Mesh(
        createTaperedTube(lowerLidPts, (t) => 0.0024 + Math.sin(t * Math.PI) * 0.0012, 12, 8, true),
        skinMat,
      ),
    );

    // Sculpted natural arched eyebrow
    const browY = isFemale ? 1.6655 : 1.6635;
    const browPts = [
      new THREE.Vector3(sign * 0.011, browY - 0.0012, 0.0955),
      new THREE.Vector3(sign * 0.025, browY + (isFemale ? 0.0032 : 0.0018), 0.0942),
      new THREE.Vector3(sign * 0.042, browY + (isFemale ? 0.0022 : 0.0006), 0.0855),
      new THREE.Vector3(sign * 0.052, browY - 0.0032, 0.0745),
    ];
    const browMesh = new THREE.Mesh(
      createTaperedTube(
        browPts,
        (t) => (isFemale ? 0.0023 : 0.0033) * (1 - t * 0.42) + Math.sin(t * Math.PI) * 0.0008,
        14,
        8,
        true,
      ),
      hairMat,
    );
    eyeSurfaceGroup.add(browMesh);

    return { group: eyeSurfaceGroup, upperLidPivot };
  };

  const leftEyeSurf = buildEyeSurface(1);
  const rightEyeSurf = buildEyeSurface(-1);
  headNeckGroup.add(leftEyeSurf.group, rightEyeSurf.group);

  // Sculpted Multi-Part Ears (outer helix rim + inner concha bowl + earlobe + tragus)
  const ears = buildSymmetricPair((sign) => {
    const earG = new THREE.Group();
    earG.position.set(sign * 0.076, 1.638, -0.006);
    earG.rotation.y = sign * 0.24;
    earG.rotation.z = sign * -0.10;

    // Outer C-shaped helix rim
    const helixPts = [
      new THREE.Vector3(0, 0.008, 0.009),
      new THREE.Vector3(sign * 0.003, 0.022, 0.004),
      new THREE.Vector3(sign * 0.006, 0.020, -0.009),
      new THREE.Vector3(sign * 0.005, 0.002, -0.013),
      new THREE.Vector3(sign * 0.002, -0.015, -0.008),
      new THREE.Vector3(0, -0.021, 0.002),
    ];
    earG.add(
      new THREE.Mesh(
        createTaperedTube(helixPts, (t) => 0.0036 + Math.sin(t * Math.PI) * 0.0014, 16, 8, true),
        skinMat,
      ),
    );

    // Concha backing plate
    const conchaGeo = new THREE.SphereGeometry(0.013, 12, 10);
    conchaGeo.scale(0.32, 1.38, 0.78);
    const concha = new THREE.Mesh(conchaGeo, skinMat);
    concha.position.set(sign * 0.001, 0.001, -0.003);
    earG.add(concha);

    // Soft earlobe
    const lobeGeo = new THREE.SphereGeometry(0.0064, 10, 8);
    lobeGeo.scale(0.62, 1.12, 0.85);
    const lobe = new THREE.Mesh(lobeGeo, skinMat);
    lobe.position.set(sign * 0.001, -0.019, 0.002);
    earG.add(lobe);

    return earG;
  });
  headNeckGroup.add(ears);

  // Subtle Sculpted Anatomical Hair Cap (clean medical-sculpture aesthetic)
  const hairGroup = new THREE.Group();
  const hairSlices: LoftSlice[] = [
    // Nape / posterior hairline
    {
      y: 1.615,
      rx: 0.068,
      rz: 0.088,
      oz: -0.024,
      shape: (a) => {
        const s = Math.sin(a);
        return { sx: s < -0.1 ? 1.02 : 0.78, sz: s < -0.15 ? 1.08 : 0.35 };
      },
    },
    // Mid-cranium / temple contour (clear of forehead and face)
    {
      y: 1.696,
      rx: 0.079,
      rz: 0.098,
      oz: -0.012,
      shape: (a) => {
        const s = Math.sin(a);
        return { sx: 1.03, sz: s > 0.35 ? 0.88 : 1.06 };
      },
    },
    // Upper crown hair fullness
    { y: 1.745, rx: 0.072, rz: 0.090, oz: -0.010 },
    { y: 1.774, rx: 0.036, rz: 0.048, oz: -0.011 },
    { y: 1.785, rx: 0.003, rz: 0.003, oz: -0.011 },
  ];
  const hairCap = new THREE.Mesh(createEllipticalLoft(hairSlices, 36, 3), hairMat);
  hairGroup.add(hairCap);

  // Female sculpted low anatomical bun at the nape so the silhouette is graceful & clear of the neck
  if (isFemale) {
    const bunGeo = new THREE.SphereGeometry(0.034, 18, 14);
    bunGeo.scale(1.06, 0.92, 0.88);
    const bun = new THREE.Mesh(bunGeo, hairMat);
    bun.position.set(0, 1.648, -0.106);
    hairGroup.add(bun);
  }
  headNeckGroup.add(hairGroup);

  tagAnatomyPart(headPivot, 'skin_head_neck', 'integumentary');
  systemGroup.add(headPivot);

  // -------------------------------------------------------------------------
  // 2. ANATOMICALLY SCULPTED TORSO & TRUNK (SEX-DIMORPHIC + LANDMARKS)
  // -------------------------------------------------------------------------
  const torsoPivot = new THREE.Group();
  torsoPivot.name = 'skin_torso_pivot';
  torsoPivot.position.set(0, 1.15, 0);

  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, -1.15, 0);
  torsoPivot.add(torsoGroup);

  const torsoSlices: LoftSlice[] = [
    // Pelvic floor / perineal join (overlaps smoothly with upper thighs)
    { y: 0.775, rx: props.hipW * 0.56, rz: props.hipD * 0.66, oz: -0.004 },
    // Lower hip / anatomical gluteal cleft & fullness
    {
      y: 0.84,
      rx: props.hipW * 0.98,
      rz: props.hipD * 0.99,
      oz: -0.011,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        if (s < -0.2) {
          const glutePeak = Math.exp(-Math.pow((Math.abs(c) - 0.44) / 0.36, 2));
          const cleft = -0.065 * Math.exp(-Math.pow(c / 0.14, 2));
          const boost = (isFemale ? 0.22 : 0.13) * glutePeak + cleft;
          return { sx: 1, sz: 1 + boost };
        }
        return { sx: 1, sz: 0.95 };
      },
    },
    // Iliac crest / hip curve
    {
      y: 0.92,
      rx: props.hipW * 0.99,
      rz: props.hipD * 0.93,
      oz: -0.006,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const spineFurrow = s < -0.6 ? -0.055 * Math.exp(-Math.pow(c / 0.16, 2)) : 0;
        const lowerAb = s > 0.5 ? 0.04 : 0;
        return { sx: 1, sz: 1 + spineFurrow + lowerAb };
      },
    },
    // Natural waist & subtle navel indentation
    {
      y: 1.025,
      rx: props.waistW,
      rz: props.waistD,
      oz: 0.002,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const spineFurrow = s < -0.6 ? -0.065 * Math.exp(-Math.pow(c / 0.16, 2)) : 0;
        const linea = s > 0.65 ? -0.025 * Math.exp(-Math.pow(c / 0.12, 2)) : 0;
        return { sx: 1, sz: 1 + spineFurrow + linea };
      },
    },
    // Lower ribcage / epigastrium
    {
      y: 1.155,
      rx: props.chestW * 0.89,
      rz: props.chestD * 0.94,
      oz: 0.003,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        const backGroove = s < -0.6 ? -0.05 * Math.exp(-Math.pow(c / 0.18, 2)) : 0;
        return { sx: 1, sz: 1 + backGroove };
      },
    },
    // Mid-chest / pectoral or natural bust contour & sternal valley
    {
      y: 1.285,
      rx: props.chestW * 1.01,
      rz: props.chestD * 1.03,
      oz: 0.002,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        if (s > 0.12) {
          const lateralPeak = Math.exp(-Math.pow((Math.abs(c) - 0.50) / 0.32, 2));
          const sternumDip = -0.045 * Math.exp(-Math.pow(c / 0.14, 2));
          const boost = (isFemale ? 0.36 : 0.15) * lateralPeak * s + sternumDip;
          return { sx: 1, sz: 1 + boost };
        }
        const scapulae =
          s < -0.25 ? 0.07 * Math.exp(-Math.pow((Math.abs(c) - 0.48) / 0.28, 2)) : 0;
        const spineDip = s < -0.65 ? -0.06 * Math.exp(-Math.pow(c / 0.15, 2)) : 0;
        return { sx: 1, sz: 1 + scapulae + spineDip };
      },
    },
    // Upper chest / axilla broadening smoothly into shoulders
    { y: 1.385, rx: props.shoulderHalfW * 0.96, rz: props.chestD * 0.84, oz: -0.005 },
    // Trapezius shoulder slope & clavicle ledge
    { y: 1.438, rx: props.shoulderHalfW * 0.68, rz: props.chestD * 0.60, oz: -0.008 },
    // Neck base join
    { y: 1.472, rx: nr * 1.15, rz: nr * 1.04, oz: -0.008 },
  ];

  const torsoMesh = new THREE.Mesh(createEllipticalLoft(torsoSlices, 48, 4), skinMat);
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  // Subtle sculpted clavicles (tucked smoothly inside chest/shoulder contour)
  const clavicles = buildSymmetricPair((sign) => {
    const pts = [
      new THREE.Vector3(sign * 0.018, 1.422, props.chestD * 0.60),
      new THREE.Vector3(sign * (props.shoulderHalfW * 0.42), 1.424, props.chestD * 0.48),
      new THREE.Vector3(sign * (props.shoulderHalfW * 0.68), 1.418, 0.016),
    ];
    return new THREE.Mesh(createTaperedTube(pts, (t) => 0.0046 * (1 - t * 0.25), 12, 8, true), skinMat);
  });
  torsoGroup.add(clavicles);

  // Smooth anatomical trapezius-deltoid shoulder bridges so arms join torso seamlessly
  const shoulderBridges = buildSymmetricPair((sign) => {
    const capGeo = new THREE.SphereGeometry(props.armRadius * 1.32, 20, 16);
    capGeo.scale(1.18, 1.08, 1.06);
    const cap = new THREE.Mesh(capGeo, skinMat);
    cap.position.set(sign * (props.shoulderHalfW * 0.94), 1.384, -0.006);
    cap.castShadow = true;
    return cap;
  });
  torsoGroup.add(shoulderBridges);

  // Subtle anatomically blended bust fullness for female
  if (isFemale) {
    const bustPair = buildSymmetricPair((sign) => {
      const bustGeo = new THREE.SphereGeometry(0.052, 22, 16);
      bustGeo.scale(1.04, 0.94, 0.84);
      const bust = new THREE.Mesh(bustGeo, skinMat);
      bust.position.set(sign * 0.064, 1.280, 0.078);
      return bust;
    });
    torsoGroup.add(bustPair);
  }

  // Subtle skin-shaded navel contour dimple
  const navelGeo = new THREE.SphereGeometry(0.0042, 10, 8);
  navelGeo.scale(1.0, 1.28, 0.26);
  const navel = new THREE.Mesh(navelGeo, navelMat);
  navel.position.set(0, 1.018, props.waistD + 0.0012);
  torsoGroup.add(navel);

  tagAnatomyPart(torsoPivot, 'skin_torso', 'integumentary');
  systemGroup.add(torsoPivot);

  // -------------------------------------------------------------------------
  // 3. UPPER & LOWER LIMBS SHELL (SEAMLESS TRANSITIONS + CURVED HANDS & TOES)
  // -------------------------------------------------------------------------
  const limbsGroup = new THREE.Group();

  const buildArm = (sign: -1 | 1): THREE.Group => {
    const sx = sign * props.shoulderHalfW;
    const ar = props.armRadius;

    // Pivot at shoulder joint so subtle breathing sway moves arm naturally
    const armPivot = new THREE.Group();
    armPivot.position.set(sx, 1.39, -0.005);

    const armGroup = new THREE.Group();
    armGroup.position.set(-sx, -1.39, 0.005);
    armPivot.add(armGroup);

    // Continuous sculpted deltoid -> biceps -> elbow -> forearm -> wrist seamlessly entering palm
    const armCurve = [
      new THREE.Vector3(sx - sign * 0.028, 1.390, -0.006),
      new THREE.Vector3(sx + sign * 0.004, 1.366, -0.006),
      new THREE.Vector3(sx + sign * 0.026, 1.250, -0.007),
      new THREE.Vector3(sx + sign * 0.044, 1.125, -0.007),
      new THREE.Vector3(sx + sign * 0.060, 1.010, 0.006),
      new THREE.Vector3(sx + sign * 0.074, 0.832, 0.023), // overlaps cleanly into palm base
    ];
    const armGeo = createTaperedTube(
      armCurve,
      (t) => {
        if (t < 0.16) return ar * (1.14 + Math.sin((t / 0.16) * Math.PI * 0.5) * 0.10);
        if (t < 0.50) return ar * (1.20 - (t - 0.16) * 0.76);
        if (t < 0.72) return ar * (0.94 - (t - 0.50) * 0.44);
        return ar * (0.84 - (t - 0.72) * 0.82);
      },
      34,
      20,
      true,
    );
    const armMesh = new THREE.Mesh(armGeo, skinMat);
    armMesh.castShadow = true;
    armGroup.add(armMesh);

    // Sculpted relaxed anatomical hand (palm + softly curved segmented fingers + thumb + subtle nails)
    const handRoot = new THREE.Group();
    handRoot.position.set(sx + sign * 0.075, 0.840, 0.024);
    handRoot.rotation.z = sign * 0.06;

    const palmGeo = new THREE.SphereGeometry(0.027, 16, 14);
    palmGeo.scale(0.50, 1.38, 1.12);
    const palm = new THREE.Mesh(palmGeo, skinMat);
    palm.position.set(0, -0.018, 0);
    handRoot.add(palm);

    // 4 softly curled fingers (natural relaxed human posture instead of stiff mannequin rods)
    const fingerSpecs = [
      { z: 0.021, len: 0.056, r: 0.0058, curl: 0.18 },
      { z: 0.008, len: 0.064, r: 0.0061, curl: 0.22 },
      { z: -0.005, len: 0.059, r: 0.0057, curl: 0.26 },
      { z: -0.017, len: 0.046, r: 0.0049, curl: 0.30 },
    ];
    for (const f of fingerSpecs) {
      const fPts = [
        new THREE.Vector3(0, -0.044, f.z),
        new THREE.Vector3(sign * -0.004, -0.044 - f.len * 0.52, f.z + 0.002),
        new THREE.Vector3(
          sign * (-0.004 - f.curl * 0.036),
          -0.044 - f.len,
          f.z + 0.003,
        ),
      ];
      const fGeo = createTaperedTube(fPts, (t) => f.r * (1 - t * 0.24), 10, 8, true);
      handRoot.add(new THREE.Mesh(fGeo, skinMat));

      // Subtle fingernail
      const nail = new THREE.Mesh(new THREE.SphereGeometry(f.r * 0.55, 8, 6), nailMat);
      nail.scale.set(0.35, 1.1, 0.85);
      nail.position.set(
        sign * (-0.002 - f.curl * 0.032),
        -0.044 - f.len * 0.92,
        f.z + 0.003,
      );
      handRoot.add(nail);
    }

    // Opposable relaxed thumb
    const thumbPts = [
      new THREE.Vector3(sign * -0.003, -0.018, 0.022),
      new THREE.Vector3(sign * -0.008, -0.038, 0.036),
      new THREE.Vector3(sign * -0.014, -0.055, 0.042),
    ];
    handRoot.add(
      new THREE.Mesh(createTaperedTube(thumbPts, (t) => 0.0072 * (1 - t * 0.22), 10, 8, true), skinMat),
    );

    armGroup.add(handRoot);
    return armPivot;
  };

  const rightArmPivot = buildArm(-1);
  const leftArmPivot = buildArm(1);
  limbsGroup.add(rightArmPivot, leftArmPivot);

  // Sculpted Legs (seamless hip join -> quad/hamstring -> patella -> calf -> ankle -> arched foot + 5 toes)
  const legs = buildSymmetricPair((sign) => {
    const legGroup = new THREE.Group();
    const tx = sign * props.thighSpacing;
    const tr = props.thighRadius;

    const legSlices: LoftSlice[] = [
      // Ankle / malleoli flare
      { y: 0.068, rx: tr * 0.45, rz: tr * 0.50, ox: tx * 0.94, oz: -0.006 },
      // Achilles lower calf taper
      { y: 0.155, rx: tr * 0.53, rz: tr * 0.59, ox: tx * 0.95, oz: -0.010 },
      // Gastrocnemius calf fullness
      {
        y: 0.305,
        rx: tr * 0.72,
        rz: tr * 0.80,
        ox: tx * 0.96,
        oz: -0.015,
        shape: (a) => ({
          sx: 1,
          sz: Math.sin(a) < -0.2 ? 1.08 : 0.96,
        }),
      },
      // Knee joint with patella bump anteriorly
      {
        y: 0.462,
        rx: tr * 0.67,
        rz: tr * 0.72,
        ox: tx * 0.96,
        oz: 0.004,
        shape: (a) => ({
          sx: 1,
          sz: Math.sin(a) > 0.6 ? 1.08 : 0.97,
        }),
      },
      // Mid-thigh quad/hamstring volume
      { y: 0.645, rx: tr * 0.97, rz: tr * 1.04, ox: tx * 0.98, oz: 0.003 },
      // Upper thigh smoothly joining hip/glute without gap
      { y: 0.815, rx: tr * 1.16, rz: tr * 1.14, ox: tx * 0.97, oz: -0.005 },
      { y: 0.885, rx: tr * 1.02, rz: tr * 1.00, ox: tx * 0.86, oz: -0.007 },
    ];

    const legMesh = new THREE.Mesh(createEllipticalLoft(legSlices, 30, 4), skinMat);
    legMesh.castShadow = true;
    legGroup.add(legMesh);

    // Sculpted arched foot
    const footPoints = [
      new THREE.Vector3(tx * 0.94, 0.044, -0.036), // heel
      new THREE.Vector3(tx * 0.94, 0.040, 0.016), // midfoot arch
      new THREE.Vector3(tx * 0.94, 0.029, 0.082), // ball of foot
      new THREE.Vector3(tx * 0.95, 0.021, 0.118), // metatarsal edge
    ];
    const footGeo = createTaperedTube(
      footPoints,
      (t) => {
        if (t < 0.25) return 0.027;
        if (t < 0.78) return 0.030 + (t - 0.25) * 0.010;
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
    legGroup.add(foot);

    // 5 sculpted toes (hallux to pinky)
    const toeSpecs = [
      { dx: -0.017, len: 0.028, r: 0.0082, z: 0.116 },
      { dx: -0.005, len: 0.026, r: 0.0062, z: 0.119 },
      { dx: 0.006, len: 0.023, r: 0.0056, z: 0.116 },
      { dx: 0.016, len: 0.019, r: 0.0050, z: 0.111 },
      { dx: 0.025, len: 0.015, r: 0.0045, z: 0.105 },
    ];
    for (const toe of toeSpecs) {
      const toeGeo = new THREE.CapsuleGeometry(toe.r, toe.len * 0.55, 6, 8);
      toeGeo.rotateX(Math.PI / 2);
      const toeMesh = new THREE.Mesh(toeGeo, skinMat);
      toeMesh.position.set(tx * 0.945 + sign * toe.dx, 0.015, toe.z + toe.len * 0.35);
      legGroup.add(toeMesh);
    }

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
