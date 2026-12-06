import * as THREE from 'three';
import {
  buildSymmetricPair,
  createTaperedTube,
  tagAnatomyPart,
  type GenderProportions,
} from '../geometryUtils';
import type { ProceduralTextureSet } from '../textures';

export function buildMuscularSystem(
  props: GenderProportions,
  textures: ProceduralTextureSet,
  initialOpacity: number,
): THREE.Group {
  const systemGroup = new THREE.Group();
  systemGroup.name = 'system_muscular';

  const bulk = props.muscleBulk;
  const sx = props.shoulderHalfW;
  const tx = props.thighSpacing;

  const makeMuscleMat = (hex = '#BF4C48') =>
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: 0.56,
      metalness: 0.04,
      bumpMap: textures.muscleBump,
      bumpScale: 0.0055,
      transparent: initialOpacity < 0.99,
      opacity: initialOpacity,
      depthWrite: initialOpacity >= 0.85,
    });

  const tendonMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E6DAC9'),
    roughness: 0.45,
    metalness: 0.02,
    transparent: initialOpacity < 0.99,
    opacity: initialOpacity,
    depthWrite: initialOpacity >= 0.85,
  });

  // -------------------------------------------------------------------------
  // 1. STERNOCLEIDOMASTOID & NECK
  // -------------------------------------------------------------------------
  const neckMat = makeMuscleMat('#C4524E');
  const neckGroup = buildSymmetricPair((sign) => {
    const pts = [
      new THREE.Vector3(sign * 0.014, 1.425, props.chestD * 0.72),
      new THREE.Vector3(sign * 0.038, 1.500, 0.025),
      new THREE.Vector3(sign * 0.056, 1.595, -0.018),
    ];
    return new THREE.Mesh(
      createTaperedTube(pts, (t) => (0.011 + Math.sin(t * Math.PI) * 0.005) * bulk, 16, 10, true),
      neckMat,
    );
  });
  tagAnatomyPart(neckGroup, 'neck_muscles', 'muscular');
  systemGroup.add(neckGroup);

  // -------------------------------------------------------------------------
  // 2. TRAPEZIUS
  // -------------------------------------------------------------------------
  const trapMat = makeMuscleMat('#B94A46');
  const trapGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Upper trapezius slope from neck to acromion
    const upperPts = [
      new THREE.Vector3(sign * 0.018, 1.565, -0.048),
      new THREE.Vector3(sign * 0.058, 1.478, -0.048),
      new THREE.Vector3(sign * (sx * 0.82), 1.426, -0.032),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(upperPts, (t) => (0.016 + Math.sin(t * Math.PI) * 0.011) * bulk, 16, 10, true),
        trapMat,
      ),
    );
    // Mid-lower trapezius sheet
    const lowerGeo = new THREE.SphereGeometry(0.068, 16, 12);
    lowerGeo.scale(0.88 * bulk, 1.65, 0.28);
    const lower = new THREE.Mesh(lowerGeo, trapMat);
    lower.position.set(sign * 0.055, 1.34, -0.088);
    lower.rotation.z = sign * 0.24;
    g.add(lower);
    return g;
  });
  tagAnatomyPart(trapGroup, 'trapezius', 'muscular');
  systemGroup.add(trapGroup);

  // -------------------------------------------------------------------------
  // 3. DELTOIDS
  // -------------------------------------------------------------------------
  const deltMat = makeMuscleMat('#C7544F');
  const deltoidGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const capGeo = new THREE.SphereGeometry(0.046 * bulk, 18, 14);
    capGeo.scale(0.88, 1.36, 1.04);
    const cap = new THREE.Mesh(capGeo, deltMat);
    cap.position.set(sign * (sx + 0.008), 1.375, -0.006);
    cap.rotation.z = sign * -0.14;
    g.add(cap);
    return g;
  });
  tagAnatomyPart(deltoidGroup, 'deltoids', 'muscular');
  systemGroup.add(deltoidGroup);

  // -------------------------------------------------------------------------
  // 4. PECTORALIS MAJOR
  // -------------------------------------------------------------------------
  const pecMat = makeMuscleMat('#C34E4A');
  const pecGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const pecGeo = new THREE.SphereGeometry(0.066, 18, 14);
    const thickness = props.gender === 'male' ? 0.44 : 0.30;
    pecGeo.scale((props.chestW / 0.17) * 1.15, 0.92, thickness * bulk);
    const pec = new THREE.Mesh(pecGeo, pecMat);
    pec.position.set(sign * (props.chestW * 0.46), 1.325, props.chestD * 0.72);
    pec.rotation.y = sign * -0.34;
    pec.rotation.z = sign * 0.14;
    g.add(pec);
    return g;
  });
  tagAnatomyPart(pecGroup, 'pectorals', 'muscular');
  systemGroup.add(pecGroup);

  // -------------------------------------------------------------------------
  // 5. LATISSIMUS DORSI
  // -------------------------------------------------------------------------
  const latMat = makeMuscleMat('#B44643');
  const latGroup = buildSymmetricPair((sign) => {
    const latGeo = new THREE.SphereGeometry(0.078, 16, 12);
    latGeo.scale((props.chestW / 0.17) * 0.95, 1.72, 0.30 * bulk);
    const lat = new THREE.Mesh(latGeo, latMat);
    lat.position.set(sign * (props.chestW * 0.52), 1.19, -0.082);
    lat.rotation.y = sign * 0.48;
    lat.rotation.z = sign * -0.18;
    return lat;
  });
  tagAnatomyPart(latGroup, 'latissimus', 'muscular');
  systemGroup.add(latGroup);

  // -------------------------------------------------------------------------
  // 6. RECTUS ABDOMINIS (SEGMENTED) & OBLIQUES
  // -------------------------------------------------------------------------
  const absMat = makeMuscleMat('#BE4D4A');
  const absGroup = new THREE.Group();
  const absZ = props.waistD * 0.86;
  // 4 paired segmented bellies along linea alba
  const abRows = [1.16, 1.10, 1.03, 0.95];
  abRows.forEach((y, idx) => {
    const bellyH = idx === 3 ? 0.044 : 0.030;
    const bellyW = (idx === 3 ? 0.025 : 0.030) * (props.waistW / 0.14);
    for (const sign of [-1, 1] as const) {
      const bellyGeo = new THREE.SphereGeometry(bellyW, 12, 10);
      bellyGeo.scale(1.0, bellyH / bellyW, 0.42 * bulk);
      const belly = new THREE.Mesh(bellyGeo, absMat);
      belly.position.set(sign * (bellyW * 1.12), y, absZ - idx * 0.002);
      absGroup.add(belly);
    }
  });
  // Linea alba central tendon strip
  const linea = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.25, 0.006), tendonMat);
  linea.position.set(0, 1.05, absZ + 0.002);
  absGroup.add(linea);

  // External obliques flanking the waist
  const obliques = buildSymmetricPair((sign) => {
    const obGeo = new THREE.SphereGeometry(0.056, 14, 12);
    obGeo.scale(0.42, 2.05, 0.95);
    const ob = new THREE.Mesh(obGeo, makeMuscleMat('#B64946'));
    ob.position.set(sign * (props.waistW * 0.86), 1.05, 0.015);
    ob.rotation.z = sign * -0.06;
    return ob;
  });
  absGroup.add(obliques);

  tagAnatomyPart(absGroup, 'rectus_abdominis', 'muscular');
  systemGroup.add(absGroup);

  // -------------------------------------------------------------------------
  // 7. THORACIC DIAPHRAGM (INTERNAL DOME PARTITION)
  // -------------------------------------------------------------------------
  const diaphragmGroup = new THREE.Group();
  const diaphragmMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#CC6560'),
    roughness: 0.5,
    metalness: 0.02,
    bumpMap: textures.muscleBump,
    bumpScale: 0.004,
    side: THREE.DoubleSide,
  });
  const domeGeo = new THREE.SphereGeometry(
    props.chestW * 0.72,
    24,
    12,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.44,
  );
  domeGeo.scale(1.0, 0.36, props.chestD / props.chestW);
  const dome = new THREE.Mesh(domeGeo, diaphragmMat);
  dome.position.set(0, 1.175, 0.005);
  diaphragmGroup.add(dome);
  diaphragmGroup.name = 'diaphragm_part';
  tagAnatomyPart(diaphragmGroup, 'diaphragm', 'muscular');
  systemGroup.add(diaphragmGroup);

  // -------------------------------------------------------------------------
  // 8. BICEPS & TRICEPS BRACHII + FOREARM MUSCLES
  // -------------------------------------------------------------------------
  const armMat = makeMuscleMat('#C44F4B');
  const upperArmGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const ar = props.armRadius;
    // Biceps (anterior)
    const biPts = [
      new THREE.Vector3(sign * (sx + 0.010), 1.355, 0.012),
      new THREE.Vector3(sign * (sx + 0.026), 1.245, 0.016),
      new THREE.Vector3(sign * (sx + 0.044), 1.135, 0.008),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(biPts, (t) => (0.014 + Math.sin(t * Math.PI) * 0.016) * (ar / 0.046), 16, 10, true),
        armMat,
      ),
    );
    // Triceps (posterior)
    const triPts = [
      new THREE.Vector3(sign * (sx + 0.008), 1.355, -0.024),
      new THREE.Vector3(sign * (sx + 0.028), 1.250, -0.028),
      new THREE.Vector3(sign * (sx + 0.046), 1.125, -0.016),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(triPts, (t) => (0.015 + Math.sin(t * Math.PI) * 0.017) * (ar / 0.046), 16, 10, true),
        makeMuscleMat('#B84A46'),
      ),
    );
    return g;
  });
  tagAnatomyPart(upperArmGroup, 'biceps_triceps', 'muscular');
  systemGroup.add(upperArmGroup);

  const forearmGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const ar = props.armRadius;
    const fPts = [
      new THREE.Vector3(sign * (sx + 0.048), 1.105, 0.002),
      new THREE.Vector3(sign * (sx + 0.060), 1.015, 0.008),
      new THREE.Vector3(sign * (sx + 0.072), 0.875, 0.020),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(fPts, (t) => (0.030 * (1 - t * 0.56)) * (ar / 0.046), 16, 12, true),
        makeMuscleMat('#BC4B47'),
      ),
    );
    return g;
  });
  tagAnatomyPart(forearmGroup, 'forearm_muscles', 'muscular');
  systemGroup.add(forearmGroup);

  // -------------------------------------------------------------------------
  // 9. GLUTEALS, QUADRICEPS, HAMSTRINGS & CALVES
  // -------------------------------------------------------------------------
  const gluteMat = makeMuscleMat('#B94946');
  const gluteGroup = buildSymmetricPair((sign) => {
    const gGeo = new THREE.SphereGeometry(0.076, 18, 14);
    const gluteScale = props.gender === 'female' ? 1.08 : 0.98;
    gGeo.scale(0.95 * gluteScale, 1.18, 0.72 * gluteScale);
    const glute = new THREE.Mesh(gGeo, gluteMat);
    glute.position.set(sign * (props.hipW * 0.46), 0.855, -0.072);
    return glute;
  });
  tagAnatomyPart(gluteGroup, 'gluteals', 'muscular');
  systemGroup.add(gluteGroup);

  const quadMat = makeMuscleMat('#C6514D');
  const quadGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const tr = props.thighRadius / 0.072;
    // Rectus femoris & vasti anterior bundle
    const qPts = [
      new THREE.Vector3(sign * (tx * 0.98), 0.825, 0.028),
      new THREE.Vector3(sign * (tx * 1.00), 0.665, 0.036),
      new THREE.Vector3(sign * (tx * 0.95), 0.495, 0.026),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(qPts, (t) => (0.024 + Math.sin(t * Math.PI) * 0.024) * tr, 18, 12, true),
        quadMat,
      ),
    );
    // Vastus lateralis sweep
    const vlPts = [
      new THREE.Vector3(sign * (tx * 1.18), 0.790, 0.008),
      new THREE.Vector3(sign * (tx * 1.24), 0.650, 0.012),
      new THREE.Vector3(sign * (tx * 1.08), 0.500, 0.012),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(vlPts, (t) => (0.018 + Math.sin(t * Math.PI) * 0.020) * tr, 16, 10, true),
        makeMuscleMat('#BE4D49'),
      ),
    );
    // Patellar tendon strap
    const patTendon = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.068, 8), tendonMat);
    patTendon.position.set(sign * (tx * 0.95), 0.465, 0.036);
    g.add(patTendon);
    return g;
  });
  tagAnatomyPart(quadGroup, 'quadriceps', 'muscular');
  systemGroup.add(quadGroup);

  const hamMat = makeMuscleMat('#B44643');
  const hamGroup = buildSymmetricPair((sign) => {
    const tr = props.thighRadius / 0.072;
    const hPts = [
      new THREE.Vector3(sign * (tx * 0.94), 0.805, -0.028),
      new THREE.Vector3(sign * (tx * 0.98), 0.645, -0.034),
      new THREE.Vector3(sign * (tx * 0.95), 0.485, -0.020),
    ];
    return new THREE.Mesh(
      createTaperedTube(hPts, (t) => (0.022 + Math.sin(t * Math.PI) * 0.023) * tr, 18, 12, true),
      hamMat,
    );
  });
  tagAnatomyPart(hamGroup, 'hamstrings', 'muscular');
  systemGroup.add(hamGroup);

  const calfMat = makeMuscleMat('#BE4D49');
  const calfGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Medial & lateral gastrocnemius heads
    for (const headSign of [-1, 1] as const) {
      const cGeo = new THREE.SphereGeometry(0.026, 14, 12);
      cGeo.scale(0.86, 2.55, 0.92);
      const head = new THREE.Mesh(cGeo, calfMat);
      head.position.set(sign * (tx * 0.95) + headSign * 0.014, 0.315, -0.026);
      g.add(head);
    }
    // Achilles tendon descending to calcaneus
    const achillesPts = [
      new THREE.Vector3(sign * (tx * 0.94), 0.245, -0.026),
      new THREE.Vector3(sign * (tx * 0.94), 0.140, -0.024),
      new THREE.Vector3(sign * (tx * 0.94), 0.052, -0.028),
    ];
    g.add(
      new THREE.Mesh(createTaperedTube(achillesPts, (t) => 0.012 - t * 0.004, 12, 8, true), tendonMat),
    );
    return g;
  });
  tagAnatomyPart(calfGroup, 'calves', 'muscular');
  systemGroup.add(calfGroup);

  // -------------------------------------------------------------------------
  // 10. FACIAL / JAW MUSCLES, ERECTOR SPINAE, HIP FLEXORS & TIBIALIS ANTERIOR
  // -------------------------------------------------------------------------
  // Facial & Jaw Muscles (Temporalis + Masseter)
  const facialMat = makeMuscleMat('#C65753');
  const facialGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const tempGeo = new THREE.SphereGeometry(0.026, 12, 10);
    tempGeo.scale(0.32, 1.15, 1.25);
    const temp = new THREE.Mesh(tempGeo, facialMat);
    temp.position.set(sign * 0.068, 1.662, 0.010);
    g.add(temp);

    const massGeo = new THREE.SphereGeometry(0.017, 12, 10);
    massGeo.scale(0.45, 1.38, 0.92);
    const mass = new THREE.Mesh(massGeo, facialMat);
    mass.position.set(sign * (0.052 * props.jawScale), 1.598, 0.036);
    mass.rotation.z = sign * 0.14;
    g.add(mass);
    return g;
  });
  tagAnatomyPart(facialGroup, 'facial_muscles', 'muscular');
  systemGroup.add(facialGroup);

  // Erector Spinae (twin deep paraspinal columns)
  const erectorMat = makeMuscleMat('#AE4441');
  const erectorGroup = buildSymmetricPair((sign) => {
    const pts = [
      new THREE.Vector3(sign * 0.026, 0.905, -0.062),
      new THREE.Vector3(sign * 0.028, 1.055, -0.054),
      new THREE.Vector3(sign * 0.030, 1.250, -0.068),
      new THREE.Vector3(sign * 0.024, 1.420, -0.044),
    ];
    return new THREE.Mesh(
      createTaperedTube(pts, (t) => (0.018 - t * 0.005) * bulk, 20, 10, true),
      erectorMat,
    );
  });
  tagAnatomyPart(erectorGroup, 'erector_spinae', 'muscular');
  systemGroup.add(erectorGroup);

  // Hip Flexors (Iliopsoas linking lumbar spine to upper inner femur)
  const psoasMat = makeMuscleMat('#BD4E4B');
  const hipFlexorGroup = buildSymmetricPair((sign) => {
    const pts = [
      new THREE.Vector3(sign * 0.028, 1.085, -0.022),
      new THREE.Vector3(sign * 0.062, 0.945, 0.008),
      new THREE.Vector3(sign * (tx * 0.88), 0.815, 0.018),
    ];
    return new THREE.Mesh(
      createTaperedTube(pts, (t) => (0.014 + Math.sin(t * Math.PI) * 0.007) * bulk, 16, 10, true),
      psoasMat,
    );
  });
  tagAnatomyPart(hipFlexorGroup, 'hip_flexors', 'muscular');
  systemGroup.add(hipFlexorGroup);

  // Shin & Ankle Muscles (Tibialis Anterior)
  const shinMat = makeMuscleMat('#C2504C');
  const shinGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector3(sign * (tx * 0.96 + 0.012), 0.415, 0.014),
      new THREE.Vector3(sign * (tx * 0.95 + 0.014), 0.285, 0.018),
      new THREE.Vector3(sign * (tx * 0.94 + 0.008), 0.125, 0.012),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(pts, (t) => 0.012 + Math.sin(t * Math.PI) * 0.009 - t * 0.005, 16, 10, true),
        shinMat,
      ),
    );
    return g;
  });
  tagAnatomyPart(shinGroup, 'tibialis_anterior', 'muscular');
  systemGroup.add(shinGroup);

  return systemGroup;
}
