import * as THREE from 'three';
import {
  buildSymmetricPair,
  createEllipticalLoft,
  createTaperedTube,
  tagAnatomyPart,
  type GenderProportions,
  type LoftSlice,
} from '../geometryUtils';

function createSkinMaterial(opacity: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#E3B799'),
    roughness: 0.56,
    metalness: 0.02,
    clearcoat: 0.08,
    clearcoatRoughness: 0.65,
    transparent: opacity < 0.99,
    opacity,
    depthWrite: opacity >= 0.85,
    side: THREE.FrontSide,
  });
}

export function buildSkinSystem(
  props: GenderProportions,
  initialOpacity: number,
): THREE.Group {
  const systemGroup = new THREE.Group();
  systemGroup.name = 'system_integumentary';

  const skinMat = createSkinMaterial(initialOpacity);

  // -------------------------------------------------------------------------
  // 1. HEAD & NECK SHELL
  // -------------------------------------------------------------------------
  const headNeckGroup = new THREE.Group();
  const jaw = props.jawScale;
  const nr = props.neckRadius;

  const headSlices: LoftSlice[] = [
    { y: 1.44, rx: nr * 1.35, rz: nr * 1.15, oz: -0.008 },
    { y: 1.49, rx: nr * 1.02, rz: nr * 0.98, oz: -0.006 },
    { y: 1.54, rx: nr * 1.04, rz: nr * 1.02, oz: 0.004 },
    // Chin & jaw
    {
      y: 1.565,
      rx: 0.056 * jaw,
      rz: 0.074,
      oz: 0.016,
      shape: (a) => ({
        sx: Math.sin(a) > 0 ? 0.88 : 1.02,
        sz: Math.sin(a) > 0 ? 1.12 : 0.9,
      }),
    },
    // Mouth / lower cheek
    {
      y: 1.60,
      rx: 0.072 * jaw,
      rz: 0.088,
      oz: 0.014,
      shape: (a) => ({
        sx: 1,
        sz: Math.sin(a) > 0.6 ? 1.08 : 1.0,
      }),
    },
    // Cheekbones & nose bridge
    {
      y: 1.64,
      rx: 0.079,
      rz: 0.095,
      oz: 0.008,
      shape: (a) => ({
        sx: 1,
        sz: Math.sin(a) > 0.88 ? 1.12 : 1.0,
      }),
    },
    // Forehead / temples
    { y: 1.69, rx: 0.080, rz: 0.096, oz: 0.002 },
    // Upper cranium
    { y: 1.735, rx: 0.068, rz: 0.082, oz: -0.004 },
    // Crown
    { y: 1.768, rx: 0.022, rz: 0.026, oz: -0.006 },
    { y: 1.773, rx: 0.002, rz: 0.002, oz: -0.006 },
  ];

  const headMesh = new THREE.Mesh(createEllipticalLoft(headSlices, 32, 3), skinMat);
  headNeckGroup.add(headMesh);

  // Sculpted ears
  const ears = buildSymmetricPair((sign) => {
    const earGeo = new THREE.SphereGeometry(0.018, 12, 10);
    earGeo.scale(0.42, 1.35, 0.78);
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(sign * 0.080, 1.635, -0.005);
    ear.rotation.z = sign * -0.15;
    ear.rotation.y = sign * 0.2;
    return ear;
  });
  headNeckGroup.add(ears);

  // Subtle nose profile
  const noseGeo = new THREE.ConeGeometry(0.013, 0.036, 10);
  noseGeo.scale(0.85, 1.0, 0.95);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.position.set(0, 1.630, 0.104);
  nose.rotation.x = Math.PI * 0.36;
  headNeckGroup.add(nose);

  tagAnatomyPart(headNeckGroup, 'skin_head_neck', 'integumentary');
  systemGroup.add(headNeckGroup);

  // -------------------------------------------------------------------------
  // 2. TORSO & TRUNK CONTOUR (SEX-DIMORPHIC)
  // -------------------------------------------------------------------------
  const torsoGroup = new THREE.Group();
  const isFemale = props.gender === 'female';

  const torsoSlices: LoftSlice[] = [
    // Pelvic floor / perineum base
    { y: 0.785, rx: props.hipW * 0.42, rz: props.hipD * 0.56, oz: -0.004 },
    // Lower hip / gluteal fullness
    {
      y: 0.84,
      rx: props.hipW * 0.96,
      rz: props.hipD * 0.98,
      oz: -0.012,
      shape: (a) => ({
        sx: 1,
        // Subtle gluteal curve posteriorly
        sz: Math.sin(a) < -0.2 ? (isFemale ? 1.18 : 1.10) : 0.94,
      }),
    },
    // Hip crest / iliac curve
    {
      y: 0.91,
      rx: props.hipW * 0.98,
      rz: props.hipD * 0.92,
      oz: -0.006,
      shape: (a) => ({
        sx: 1,
        sz: Math.sin(a) < -0.25 ? 1.08 : 0.96,
      }),
    },
    // Natural waist
    { y: 1.03, rx: props.waistW, rz: props.waistD, oz: 0.002 },
    // Lower ribcage
    { y: 1.15, rx: props.chestW * 0.88, rz: props.chestD * 0.92, oz: 0.004 },
    // Mid-chest / bust level
    {
      y: 1.28,
      rx: props.chestW * 0.99,
      rz: props.chestD * 1.02,
      oz: 0.002,
      shape: (a) => {
        const s = Math.sin(a);
        const c = Math.cos(a);
        // Anterior chest pectoral / bust fullness & slight sternal valley
        if (s > 0.15) {
          const lateralPeak = Math.exp(-Math.pow((Math.abs(c) - 0.52) / 0.34, 2));
          const boost = isFemale ? 0.34 * lateralPeak * s : 0.12 * lateralPeak * s;
          return { sx: 1, sz: 1 + boost };
        }
        return { sx: 1, sz: 1 };
      },
    },
    // Upper chest / axilla
    { y: 1.38, rx: props.shoulderHalfW * 0.92, rz: props.chestD * 0.84, oz: -0.004 },
    // Shoulder slope / clavicle
    { y: 1.44, rx: props.shoulderHalfW * 0.64, rz: props.chestD * 0.62, oz: -0.008 },
    // Neck base join
    { y: 1.47, rx: nr * 1.18, rz: nr * 1.05, oz: -0.008 },
  ];

  const torsoMesh = new THREE.Mesh(createEllipticalLoft(torsoSlices, 36, 3), skinMat);
  torsoGroup.add(torsoMesh);

  // Female soft bust contour enhancement
  if (isFemale) {
    const bustPair = buildSymmetricPair((sign) => {
      const bustGeo = new THREE.SphereGeometry(0.056, 20, 16);
      bustGeo.scale(1.02, 0.96, 0.92);
      const bust = new THREE.Mesh(bustGeo, skinMat);
      bust.position.set(sign * 0.068, 1.285, 0.088);
      return bust;
    });
    torsoGroup.add(bustPair);
  }

  tagAnatomyPart(torsoGroup, 'skin_torso', 'integumentary');
  systemGroup.add(torsoGroup);

  // -------------------------------------------------------------------------
  // 3. UPPER & LOWER LIMBS SHELL
  // -------------------------------------------------------------------------
  const limbsGroup = new THREE.Group();

  // Arms (shoulder -> elbow -> wrist -> hand)
  const arms = buildSymmetricPair((sign) => {
    const armGroup = new THREE.Group();
    const sx = sign * props.shoulderHalfW;
    const ar = props.armRadius;

    // Shoulder deltoid cap
    const shoulderGeo = new THREE.SphereGeometry(ar * 1.24, 18, 14);
    shoulderGeo.scale(1.0, 1.12, 1.02);
    const shoulder = new THREE.Mesh(shoulderGeo, skinMat);
    shoulder.position.set(sx, 1.39, -0.005);
    armGroup.add(shoulder);

    // Tapered arm shaft from shoulder to wrist
    const armCurve = [
      new THREE.Vector3(sx, 1.39, -0.005),
      new THREE.Vector3(sx + sign * 0.028, 1.24, -0.008),
      new THREE.Vector3(sx + sign * 0.048, 1.10, -0.004),
      new THREE.Vector3(sx + sign * 0.064, 0.96, 0.010),
      new THREE.Vector3(sx + sign * 0.074, 0.85, 0.020),
    ];
    const armGeo = createTaperedTube(
      armCurve,
      (t) => {
        if (t < 0.45) return ar * (1.06 - t * 0.28);
        if (t < 0.7) return ar * (0.94 - (t - 0.45) * 0.45);
        return ar * (0.82 - (t - 0.7) * 0.72);
      },
      26,
      16,
      true,
    );
    armGroup.add(new THREE.Mesh(armGeo, skinMat));

    // Sculpted hand (palm + 5 tapered fingers)
    const handRoot = new THREE.Group();
    handRoot.position.set(sx + sign * 0.076, 0.825, 0.024);
    handRoot.rotation.z = sign * 0.06;

    const palmGeo = new THREE.SphereGeometry(0.028, 14, 12);
    palmGeo.scale(0.55, 1.35, 1.08);
    const palm = new THREE.Mesh(palmGeo, skinMat);
    handRoot.add(palm);

    // 4 fingers
    const fingerSpecs = [
      { z: 0.020, len: 0.056, r: 0.0062 },
      { z: 0.007, len: 0.064, r: 0.0064 },
      { z: -0.006, len: 0.059, r: 0.0060 },
      { z: -0.018, len: 0.046, r: 0.0052 },
    ];
    for (const f of fingerSpecs) {
      const fGeo = new THREE.CapsuleGeometry(f.r, f.len, 6, 8);
      const finger = new THREE.Mesh(fGeo, skinMat);
      finger.position.set(sign * -0.002, -0.042 - f.len * 0.35, f.z);
      handRoot.add(finger);
    }
    // Thumb
    const thumbGeo = new THREE.CapsuleGeometry(0.0068, 0.036, 6, 8);
    const thumb = new THREE.Mesh(thumbGeo, skinMat);
    thumb.position.set(sign * -0.006, -0.026, 0.032);
    thumb.rotation.x = 0.48;
    handRoot.add(thumb);

    armGroup.add(handRoot);
    return armGroup;
  });
  limbsGroup.add(arms);

  // Legs (hip -> thigh -> knee -> calf -> ankle -> sculpted foot)
  const legs = buildSymmetricPair((sign) => {
    const legGroup = new THREE.Group();
    const tx = sign * props.thighSpacing;
    const tr = props.thighRadius;

    const legSlices: LoftSlice[] = [
      // Ankle
      { y: 0.07, rx: tr * 0.46, rz: tr * 0.50, ox: tx * 0.94, oz: -0.006 },
      // Lower calf taper
      { y: 0.16, rx: tr * 0.55, rz: tr * 0.60, ox: tx * 0.95, oz: -0.010 },
      // Calf gastrocnemius fullness
      { y: 0.30, rx: tr * 0.72, rz: tr * 0.78, ox: tx * 0.96, oz: -0.014 },
      // Knee joint
      { y: 0.46, rx: tr * 0.68, rz: tr * 0.72, ox: tx * 0.96, oz: 0.004 },
      // Mid thigh
      { y: 0.64, rx: tr * 0.96, rz: tr * 1.02, ox: tx * 0.98, oz: 0.004 },
      // Upper thigh / hip join
      { y: 0.80, rx: tr * 1.12, rz: tr * 1.10, ox: tx * 1.00, oz: -0.004 },
      { y: 0.86, rx: tr * 0.96, rz: tr * 0.96, ox: tx * 0.95, oz: -0.006 },
    ];

    legGroup.add(new THREE.Mesh(createEllipticalLoft(legSlices, 24, 3), skinMat));

    // Sculpted foot
    const footPoints = [
      new THREE.Vector3(tx * 0.94, 0.044, -0.034),
      new THREE.Vector3(tx * 0.94, 0.038, 0.015),
      new THREE.Vector3(tx * 0.94, 0.028, 0.085),
      new THREE.Vector3(tx * 0.95, 0.022, 0.132),
    ];
    const footGeo = createTaperedTube(
      footPoints,
      (t) => {
        if (t < 0.25) return 0.029;
        if (t < 0.75) return 0.032 + (t - 0.25) * 0.008;
        return 0.034 * (1 - (t - 0.75) * 1.5);
      },
      16,
      12,
      true,
    );
    footGeo.scale(1.06, 0.72, 1.0);
    const foot = new THREE.Mesh(footGeo, skinMat);
    foot.position.y = 0.008;
    legGroup.add(foot);

    return legGroup;
  });
  limbsGroup.add(legs);

  tagAnatomyPart(limbsGroup, 'skin_limbs', 'integumentary');
  systemGroup.add(limbsGroup);

  return systemGroup;
}
