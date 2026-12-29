import * as THREE from 'three';
import {
  buildSymmetricPair,
  createEllipticalTube,
  createTaperedTube,
  tagAnatomyPart,
  type GenderProportions,
} from '../geometryUtils';
import type { ProceduralTextureSet } from '../textures';

/**
 * Builds an anatomical ecorché muscular system modeled after Reference Images 1 & 2:
 * multi-head striated skeletal muscle bundles with feathered pearl-ivory tendons,
 * aponeuroses, patellar/Achilles/wrist retinacula, and detailed facial musculature.
 */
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

  const makeStriatedMat = (tintHex = '#FFFFFF', withTendonTips = true) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(tintHex),
      map: withTendonTips ? textures.muscleTendonAlbedo : textures.muscleAlbedo,
      bumpMap: textures.muscleBump,
      bumpScale: 0.0068,
      roughnessMap: textures.muscleRoughness,
      roughness: 0.48,
      metalness: 0.03,
      clearcoat: 0.16,
      clearcoatRoughness: 0.42,
      sheen: 0.25,
      sheenColor: new THREE.Color('#F2B5A6'),
      transparent: initialOpacity < 0.99,
      opacity: initialOpacity,
      depthWrite: initialOpacity >= 0.85,
    });

  const tendonMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EAE1D3'),
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.26,
    clearcoatRoughness: 0.32,
    sheen: 0.32,
    sheenColor: new THREE.Color('#FFFBF5'),
    transparent: initialOpacity < 0.99,
    opacity: initialOpacity,
    depthWrite: initialOpacity >= 0.85,
  });

  // -------------------------------------------------------------------------
  // 1. STERNOCLEIDOMASTOID & NECK STRAP MUSCLES
  // -------------------------------------------------------------------------
  const neckMat = makeStriatedMat('#F8DFDA', true);
  const neckGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Sternal head of SCM
    const sternalPts = [
      new THREE.Vector3(sign * 0.012, 1.422, props.chestD * 0.72),
      new THREE.Vector3(sign * 0.034, 1.500, 0.026),
      new THREE.Vector3(sign * 0.054, 1.602, -0.020),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(
          sternalPts,
          (t) => (0.010 + Math.sin(t * Math.PI) * 0.0045) * bulk,
          (t) => (0.007 + Math.sin(t * Math.PI) * 0.003) * bulk,
          18,
          10,
          true,
        ),
        neckMat,
      ),
    );
    // Clavicular head of SCM
    const clavPts = [
      new THREE.Vector3(sign * 0.044, 1.428, props.chestD * 0.62),
      new THREE.Vector3(sign * 0.048, 1.505, 0.014),
      new THREE.Vector3(sign * 0.055, 1.600, -0.024),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(
          clavPts,
          (t) => (0.0085 + Math.sin(t * Math.PI) * 0.004) * bulk,
          0.006 * bulk,
          16,
          10,
          true,
        ),
        neckMat,
      ),
    );
    return g;
  });
  tagAnatomyPart(neckGroup, 'neck_muscles', 'muscular');
  systemGroup.add(neckGroup);

  // -------------------------------------------------------------------------
  // 2. TRAPEZIUS (UPPER/MID/LOWER FIBERS + NUCHAL APONEUROSIS)
  // -------------------------------------------------------------------------
  const trapMat = makeStriatedMat('#F0D4CE', true);
  const trapGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const upperPts = [
      new THREE.Vector3(sign * 0.016, 1.572, -0.048),
      new THREE.Vector3(sign * 0.058, 1.478, -0.048),
      new THREE.Vector3(sign * (sx * 0.84), 1.425, -0.030),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(
          upperPts,
          (t) => (0.017 + Math.sin(t * Math.PI) * 0.012) * bulk,
          (t) => (0.010 + Math.sin(t * Math.PI) * 0.006) * bulk,
          18,
          10,
          true,
        ),
        trapMat,
      ),
    );

    const midPts = [
      new THREE.Vector3(sign * 0.012, 1.385, -0.072),
      new THREE.Vector3(sign * 0.088, 1.396, -0.084),
      new THREE.Vector3(sign * (sx * 0.86), 1.414, -0.036),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(midPts, 0.018 * bulk, 0.008 * bulk, 16, 10, true),
        trapMat,
      ),
    );

    const lowerPts = [
      new THREE.Vector3(sign * 0.010, 1.185, -0.082),
      new THREE.Vector3(sign * 0.056, 1.298, -0.092),
      new THREE.Vector3(sign * 0.118, 1.388, -0.074),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(
          lowerPts,
          (t) => (0.016 + Math.sin(t * Math.PI) * 0.014) * bulk,
          0.008 * bulk,
          16,
          10,
          true,
        ),
        trapMat,
      ),
    );
    return g;
  });
  tagAnatomyPart(trapGroup, 'trapezius', 'muscular');
  systemGroup.add(trapGroup);

  // -------------------------------------------------------------------------
  // 3. DELTOIDS (ANTERIOR, LATERAL & POSTERIOR MULTIPENNATE HEADS)
  // -------------------------------------------------------------------------
  const deltMat = makeStriatedMat('#FFE4DF', true);
  const deltoidGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const heads = [
      // Anterior deltoid
      [
        new THREE.Vector3(sign * (sx * 0.72), 1.422, 0.030),
        new THREE.Vector3(sign * (sx + 0.016), 1.368, 0.024),
        new THREE.Vector3(sign * (sx + 0.030), 1.292, 0.004),
      ],
      // Lateral acromial deltoid
      [
        new THREE.Vector3(sign * (sx * 0.94), 1.422, -0.008),
        new THREE.Vector3(sign * (sx + 0.030), 1.362, -0.008),
        new THREE.Vector3(sign * (sx + 0.032), 1.286, -0.006),
      ],
      // Posterior deltoid
      [
        new THREE.Vector3(sign * (sx * 0.78), 1.410, -0.046),
        new THREE.Vector3(sign * (sx + 0.018), 1.360, -0.042),
        new THREE.Vector3(sign * (sx + 0.030), 1.290, -0.016),
      ],
    ];
    for (const pts of heads) {
      g.add(
        new THREE.Mesh(
          createEllipticalTube(
            pts,
            (t) => (0.015 + Math.sin(t * Math.PI) * 0.014) * bulk,
            (t) => (0.012 + Math.sin(t * Math.PI) * 0.010) * bulk,
            16,
            10,
            true,
          ),
          deltMat,
        ),
      );
    }
    return g;
  });
  tagAnatomyPart(deltoidGroup, 'deltoids', 'muscular');
  systemGroup.add(deltoidGroup);

  // -------------------------------------------------------------------------
  // 4. PECTORALIS MAJOR (COHESIVE RADIATING FAN SHEET + SERRATUS ANTERIOR)
  // -------------------------------------------------------------------------
  const pecMat = makeStriatedMat('#FCE0DB', true);
  const pecGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const cz = props.chestD * 0.80;
    const thickness = (props.gender === 'male' ? 1.0 : 0.72) * bulk;

    // Cohesive overlapping pectoralis major fiber sheets (reads as ONE continuous fan!)
    const bands = [
      // Clavicular head
      [
        new THREE.Vector3(sign * 0.024, 1.412, cz * 0.89),
        new THREE.Vector3(sign * (props.chestW * 0.54), 1.384, cz * 0.97),
        new THREE.Vector3(sign * (sx + 0.012), 1.348, 0.018),
      ],
      // Upper sternocostal
      [
        new THREE.Vector3(sign * 0.016, 1.372, cz * 1.00),
        new THREE.Vector3(sign * (props.chestW * 0.56), 1.356, cz * 1.04),
        new THREE.Vector3(sign * (sx + 0.012), 1.342, 0.014),
      ],
      // Mid-upper sternocostal
      [
        new THREE.Vector3(sign * 0.016, 1.334, cz * 1.03),
        new THREE.Vector3(sign * (props.chestW * 0.58), 1.330, cz * 1.04),
        new THREE.Vector3(sign * (sx + 0.010), 1.336, 0.012),
      ],
      // Mid-lower sternocostal
      [
        new THREE.Vector3(sign * 0.018, 1.298, cz * 1.02),
        new THREE.Vector3(sign * (props.chestW * 0.58), 1.304, cz * 1.01),
        new THREE.Vector3(sign * (sx + 0.010), 1.330, 0.010),
      ],
      // Lower abdominal-costal fold
      [
        new THREE.Vector3(sign * 0.024, 1.264, cz * 0.96),
        new THREE.Vector3(sign * (props.chestW * 0.56), 1.280, cz * 0.95),
        new THREE.Vector3(sign * (sx + 0.008), 1.324, 0.008),
      ],
    ];
    for (const pts of bands) {
      g.add(
        new THREE.Mesh(
          createEllipticalTube(
            pts,
            (t) => (0.022 + Math.sin(t * Math.PI) * 0.010) * thickness,
            (t) => (0.010 + Math.sin(t * Math.PI) * 0.005) * thickness,
            20,
            10,
            true,
          ),
          pecMat,
        ),
      );
    }

    // Serratus anterior finger-like slips along lateral ribs
    for (let s = 0; s < 4; s += 1) {
      const y = 1.235 - s * 0.024;
      const slipPts = [
        new THREE.Vector3(sign * (props.chestW * 0.72), y, 0.048 - s * 0.004),
        new THREE.Vector3(sign * (props.chestW * 0.92), y + 0.012, 0.004),
        new THREE.Vector3(sign * (props.chestW * 0.78), y + 0.024, -0.056),
      ];
      g.add(
        new THREE.Mesh(
          createEllipticalTube(slipPts, 0.008 * bulk, 0.0045 * bulk, 12, 8, true),
          makeStriatedMat('#EBC8C0', true),
        ),
      );
    }
    return g;
  });
  tagAnatomyPart(pecGroup, 'pectorals', 'muscular');
  systemGroup.add(pecGroup);

  // -------------------------------------------------------------------------
  // 5. LATISSIMUS DORSI + THORACOLUMBAR FASCIA
  // -------------------------------------------------------------------------
  const latMat = makeStriatedMat('#E8C6BF', true);
  const latGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const strips = [
      [
        new THREE.Vector3(sign * 0.032, 1.150, -0.078),
        new THREE.Vector3(sign * (props.chestW * 0.72), 1.245, -0.068),
        new THREE.Vector3(sign * (sx - 0.002), 1.335, -0.022),
      ],
      [
        new THREE.Vector3(sign * 0.044, 1.020, -0.072),
        new THREE.Vector3(sign * (props.chestW * 0.76), 1.185, -0.056),
        new THREE.Vector3(sign * (sx - 0.004), 1.326, -0.018),
      ],
    ];
    for (const pts of strips) {
      g.add(
        new THREE.Mesh(
          createEllipticalTube(
            pts,
            (t) => (0.024 + Math.sin(t * Math.PI) * 0.016) * bulk,
            0.009 * bulk,
            18,
            10,
            true,
          ),
          latMat,
        ),
      );
    }
    return g;
  });
  tagAnatomyPart(latGroup, 'latissimus', 'muscular');
  systemGroup.add(latGroup);

  // -------------------------------------------------------------------------
  // 6. RECTUS ABDOMINIS (SCULPTED CONTINUOUS COLUMNS + TENDINOUS INSCRIPTIONS) & OBLIQUES
  // -------------------------------------------------------------------------
  const absMat = makeStriatedMat('#F6D8D2', true);
  const absGroup = new THREE.Group();
  const absZ = props.waistD * 0.87;
  const colW = 0.029 * (props.waistW / 0.136);

  // Two continuous sculpted flat-ribbon rectus abdominis columns with subtle anatomical waist ripples
  const rectusColumns = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const colPts = [
      new THREE.Vector3(sign * (colW * 1.15), 1.212, absZ - 0.004),
      new THREE.Vector3(sign * (colW * 1.12), 1.110, absZ + 0.002),
      new THREE.Vector3(sign * (colW * 1.05), 1.010, absZ + 0.002),
      new THREE.Vector3(sign * (colW * 0.82), 0.875, absZ - 0.016),
    ];
    // Gentle rhythmic muscular ripples for 6-pack segments without separated round balls!
    g.add(
      new THREE.Mesh(
        createEllipticalTube(
          colPts,
          (t) => colW * (1.02 - t * 0.28) * (0.94 + Math.sin(t * Math.PI * 7) * 0.06),
          (t) => 0.0105 * bulk * (0.85 + Math.sin(t * Math.PI * 7) * 0.18),
          28,
          12,
          true,
        ),
        absMat,
      ),
    );
    // Crisp pearl-white tendinous inscriptions flush across column
    for (const iy of [1.148, 1.078, 1.008]) {
      const tendPts = [
        new THREE.Vector3(sign * 0.005, iy, absZ + 0.009),
        new THREE.Vector3(sign * (colW * 1.95), iy + 0.004, absZ + 0.004),
      ];
      g.add(new THREE.Mesh(createEllipticalTube(tendPts, 0.0028, 0.0022, 8, 6, true), tendonMat));
    }
    return g;
  });
  absGroup.add(rectusColumns);

  // Central pearl-white linea alba aponeurosis
  const lineaPts = [
    new THREE.Vector3(0, 1.215, absZ - 0.002),
    new THREE.Vector3(0, 1.045, absZ + 0.008),
    new THREE.Vector3(0, 0.865, absZ - 0.012),
  ];
  absGroup.add(
    new THREE.Mesh(createEllipticalTube(lineaPts, 0.0055, 0.0032, 16, 8, true), tendonMat),
  );

  // Sweeping diagonal external obliques with pale aponeurosis
  const obliques = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    for (let k = 0; k < 4; k += 1) {
      const yOff = k * 0.040;
      const obPts = [
        new THREE.Vector3(sign * (props.waistW * 0.94), 1.185 - yOff, -0.012),
        new THREE.Vector3(sign * (props.waistW * 0.92), 1.105 - yOff, 0.036),
        new THREE.Vector3(sign * (props.waistW * 0.50), 1.005 - yOff, props.waistD * 0.82),
      ];
      g.add(
        new THREE.Mesh(
          createEllipticalTube(
            obPts,
            (t) => (0.020 + Math.sin(t * Math.PI) * 0.009) * bulk,
            0.008 * bulk,
            16,
            10,
            true,
          ),
          makeStriatedMat('#F0D0C8', true),
        ),
      );
    }
    return g;
  });
  absGroup.add(obliques);

  tagAnatomyPart(absGroup, 'rectus_abdominis', 'muscular');
  systemGroup.add(absGroup);

  // -------------------------------------------------------------------------
  // 7. THORACIC DIAPHRAGM (INTERNAL DOME WITH CENTRAL TENDON)
  // -------------------------------------------------------------------------
  const diaphragmGroup = new THREE.Group();
  const diaphragmMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#D46E68'),
    map: textures.muscleAlbedo,
    roughness: 0.46,
    metalness: 0.02,
    bumpMap: textures.muscleBump,
    bumpScale: 0.004,
    side: THREE.DoubleSide,
  });
  const domeGeo = new THREE.SphereGeometry(
    props.chestW * 0.72,
    28,
    14,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.44,
  );
  domeGeo.scale(1.0, 0.36, props.chestD / props.chestW);
  const dome = new THREE.Mesh(domeGeo, diaphragmMat);
  dome.position.set(0, 1.202, 0.004);
  diaphragmGroup.add(dome);
  diaphragmGroup.name = 'diaphragm_part';
  tagAnatomyPart(diaphragmGroup, 'diaphragm', 'muscular');
  systemGroup.add(diaphragmGroup);

  // -------------------------------------------------------------------------
  // 8. BICEPS BRACHII (2 HEADS), TRICEPS (HORSESHOE) & FOREARM + WRIST TENDONS
  // -------------------------------------------------------------------------
  const armMat = makeStriatedMat('#FFE2DC', true);
  const armDeepMat = makeStriatedMat('#ECCBC4', true);

  const upperArmGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const ar = props.armRadius / 0.046;

    // Biceps long head (lateral anterior)
    const biLongPts = [
      new THREE.Vector3(sign * (sx + 0.014), 1.358, 0.012),
      new THREE.Vector3(sign * (sx + 0.040), 1.244, 0.016),
      new THREE.Vector3(sign * (sx + 0.064), 1.124, 0.008),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          biLongPts,
          (t) => (0.010 + Math.sin(t * Math.PI) * 0.013) * ar,
          18,
          12,
          true,
        ),
        armMat,
      ),
    );

    // Biceps short head (medial anterior)
    const biShortPts = [
      new THREE.Vector3(sign * (sx + 0.002), 1.352, 0.014),
      new THREE.Vector3(sign * (sx + 0.026), 1.242, 0.015),
      new THREE.Vector3(sign * (sx + 0.056), 1.122, 0.008),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          biShortPts,
          (t) => (0.009 + Math.sin(t * Math.PI) * 0.012) * ar,
          18,
          12,
          true,
        ),
        armMat,
      ),
    );

    // Triceps lateral & long heads (posterior)
    const triLatPts = [
      new THREE.Vector3(sign * (sx + 0.018), 1.352, -0.022),
      new THREE.Vector3(sign * (sx + 0.044), 1.248, -0.026),
      new THREE.Vector3(sign * (sx + 0.066), 1.116, -0.016),
    ];
    const triLongPts = [
      new THREE.Vector3(sign * (sx + 0.002), 1.354, -0.024),
      new THREE.Vector3(sign * (sx + 0.028), 1.248, -0.028),
      new THREE.Vector3(sign * (sx + 0.060), 1.116, -0.016),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          triLatPts,
          (t) => (0.010 + Math.sin(t * Math.PI) * 0.013) * ar,
          18,
          10,
          true,
        ),
        armDeepMat,
      ),
      new THREE.Mesh(
        createTaperedTube(
          triLongPts,
          (t) => (0.011 + Math.sin(t * Math.PI) * 0.013) * ar,
          18,
          10,
          true,
        ),
        armDeepMat,
      ),
    );
    return g;
  });
  tagAnatomyPart(upperArmGroup, 'biceps_triceps', 'muscular');
  systemGroup.add(upperArmGroup);

  const forearmGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const ar = props.armRadius / 0.046;

    // Brachioradialis bridging smoothly across the lateral elbow joint
    const brPts = [
      new THREE.Vector3(sign * (sx + 0.062), 1.168, -0.002),
      new THREE.Vector3(sign * (sx + 0.088), 1.050, 0.010),
      new THREE.Vector3(sign * (sx + 0.112), 0.864, 0.024),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          brPts,
          (t) => (0.011 + Math.sin(Math.pow(t, 0.62) * Math.PI) * 0.015) * ar,
          20,
          12,
          true,
        ),
        armMat,
      ),
    );

    // Anterior forearm flexors & pronator teres crossing elbow crease smoothly
    const flexPts = [
      new THREE.Vector3(sign * (sx + 0.056), 1.132, 0.006),
      new THREE.Vector3(sign * (sx + 0.080), 1.012, 0.012),
      new THREE.Vector3(sign * (sx + 0.104), 0.858, 0.022),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          flexPts,
          (t) => (0.018 * (1 - t * 0.62) + Math.sin(t * Math.PI) * 0.006) * ar,
          20,
          12,
          true,
        ),
        armDeepMat,
      ),
    );

    // Posterior forearm extensors
    const extPts = [
      new THREE.Vector3(sign * (sx + 0.070), 1.104, -0.010),
      new THREE.Vector3(sign * (sx + 0.092), 1.002, -0.002),
      new THREE.Vector3(sign * (sx + 0.108), 0.856, 0.014),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          extPts,
          (t) => (0.016 * (1 - t * 0.60) + Math.sin(t * Math.PI) * 0.005) * ar,
          18,
          10,
          true,
        ),
        armDeepMat,
      ),
    );

    // Pearl-white carpal flexor/extensor retinaculum wrist cuff (Ref Image 1!)
    const cuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.021 * ar, 0.0032, 8, 18),
      tendonMat,
    );
    cuff.position.set(sign * (sx + 0.107), 0.856, 0.021);
    cuff.rotation.x = Math.PI / 2;
    cuff.rotation.y = sign * -0.14;
    g.add(cuff);
    return g;
  });
  tagAnatomyPart(forearmGroup, 'forearm_muscles', 'muscular');
  systemGroup.add(forearmGroup);

  // -------------------------------------------------------------------------
  // 9. GLUTEALS, SCULPTED QUADRICEPS (+SARTORIUS + IT BAND), HAMSTRINGS & CALVES
  // -------------------------------------------------------------------------
  const gluteMat = makeStriatedMat('#ECCBC4', false);
  const gluteGroup = buildSymmetricPair((sign) => {
    const gGeo = new THREE.SphereGeometry(0.074, 20, 14);
    const gluteScale = props.gender === 'female' ? 1.08 : 0.98;
    gGeo.scale(0.95 * gluteScale, 1.18, 0.72 * gluteScale);
    const glute = new THREE.Mesh(gGeo, gluteMat);
    glute.position.set(sign * (props.hipW * 0.46), 0.855, -0.072);
    return glute;
  });
  tagAnatomyPart(gluteGroup, 'gluteals', 'muscular');
  systemGroup.add(gluteGroup);

  const quadMat = makeStriatedMat('#FFE4DE', true);
  const quadDeepMat = makeStriatedMat('#F0CFC8', true);
  const quadGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const tr = props.thighRadius / 0.072;

    // 1. Rectus femoris (central anterior bipennate column -> patellar tendon)
    const rfPts = [
      new THREE.Vector3(sign * (tx * 1.00), 0.840, 0.036),
      new THREE.Vector3(sign * (tx * 1.03), 0.670, 0.044),
      new THREE.Vector3(sign * (tx * 0.98), 0.488, 0.036),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(
          rfPts,
          (t) => (0.015 + Math.sin(t * Math.PI) * 0.017) * tr,
          (t) => (0.013 + Math.sin(t * Math.PI) * 0.014) * tr,
          20,
          12,
          true,
        ),
        quadMat,
      ),
    );

    // 2. Vastus lateralis (broad sweeping lateral thigh contour)
    const vlPts = [
      new THREE.Vector3(sign * (tx * 1.24), 0.805, 0.008),
      new THREE.Vector3(sign * (tx * 1.32), 0.655, 0.016),
      new THREE.Vector3(sign * (tx * 1.16), 0.502, 0.018),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(
          vlPts,
          (t) => (0.016 + Math.sin(t * Math.PI) * 0.020) * tr,
          (t) => (0.014 + Math.sin(t * Math.PI) * 0.015) * tr,
          20,
          12,
          true,
        ),
        quadDeepMat,
      ),
    );

    // 3. Vastus medialis (iconic inner teardrop bulge above knee!)
    const vmPts = [
      new THREE.Vector3(sign * (tx * 0.82), 0.720, 0.024),
      new THREE.Vector3(sign * (tx * 0.78), 0.578, 0.028),
      new THREE.Vector3(sign * (tx * 0.84), 0.486, 0.026),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          vmPts,
          (t) => (0.011 + Math.sin(Math.pow(t, 0.6) * Math.PI) * 0.018) * tr,
          18,
          12,
          true,
        ),
        quadMat,
      ),
    );

    // 4. Sartorius (graceful diagonal strap sweeping from ASIS across inner thigh to knee — iconic in Ref Image 1 & 2!)
    const sartPts = [
      new THREE.Vector3(sign * (props.pelvisFlare * 0.94), 0.916, 0.042),
      new THREE.Vector3(sign * (tx * 0.98), 0.735, 0.048),
      new THREE.Vector3(sign * (tx * 0.68), 0.575, 0.020),
      new THREE.Vector3(sign * (tx * 0.76), 0.448, -0.004),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(sartPts, 0.010 * tr, 0.0055 * tr, 22, 8, true),
        makeStriatedMat('#F6D4CC', true),
      ),
    );

    // 5. Adductor longus / gracilis medial thigh contour
    const addPts = [
      new THREE.Vector3(sign * 0.032, 0.818, 0.036),
      new THREE.Vector3(sign * (tx * 0.60), 0.685, 0.016),
      new THREE.Vector3(sign * (tx * 0.72), 0.525, 0.002),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          addPts,
          (t) => (0.012 + Math.sin(t * Math.PI) * 0.015) * tr,
          16,
          10,
          true,
        ),
        quadDeepMat,
      ),
    );

    // 6. White glistening Iliotibial (IT) tract along outer thigh & Patellar Quadriceps Tendon
    const itPts = [
      new THREE.Vector3(sign * (props.pelvisFlare * 0.96), 0.875, -0.004),
      new THREE.Vector3(sign * (tx * 1.42), 0.660, 0.004),
      new THREE.Vector3(sign * (tx * 1.18), 0.456, 0.008),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(itPts, 0.012 * tr, 0.0038 * tr, 18, 8, true),
        tendonMat,
      ),
    );

    const patTendonPts = [
      new THREE.Vector3(sign * (tx * 0.98), 0.515, 0.038),
      new THREE.Vector3(sign * (tx * 0.98), 0.464, 0.042),
      new THREE.Vector3(sign * (tx * 0.97), 0.415, 0.028),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(patTendonPts, 0.016 * tr, 0.0055 * tr, 12, 8, true),
        tendonMat,
      ),
    );
    return g;
  });
  tagAnatomyPart(quadGroup, 'quadriceps', 'muscular');
  systemGroup.add(quadGroup);

  const hamMat = makeStriatedMat('#E8C6BF', true);
  const hamGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const tr = props.thighRadius / 0.072;

    // Biceps femoris (lateral hamstring)
    const bfPts = [
      new THREE.Vector3(sign * (tx * 0.96), 0.806, -0.030),
      new THREE.Vector3(sign * (tx * 1.12), 0.642, -0.034),
      new THREE.Vector3(sign * (tx * 1.14), 0.468, -0.016),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(bfPts, (t) => (0.015 + Math.sin(t * Math.PI) * 0.018) * tr, 18, 12, true),
        hamMat,
      ),
    );

    // Semitendinosus / semimembranosus (medial hamstring)
    const smPts = [
      new THREE.Vector3(sign * (tx * 0.84), 0.806, -0.030),
      new THREE.Vector3(sign * (tx * 0.82), 0.642, -0.034),
      new THREE.Vector3(sign * (tx * 0.82), 0.468, -0.016),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(smPts, (t) => (0.014 + Math.sin(t * Math.PI) * 0.017) * tr, 18, 12, true),
        hamMat,
      ),
    );
    return g;
  });
  tagAnatomyPart(hamGroup, 'hamstrings', 'muscular');
  systemGroup.add(hamGroup);

  const calfMat = makeStriatedMat('#F4D4CE', true);
  const calfGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Sculpted medial (slightly lower) & lateral gastrocnemius heads
    const medPts = [
      new THREE.Vector3(sign * (tx * 0.88), 0.452, -0.018),
      new THREE.Vector3(sign * (tx * 0.82), 0.320, -0.034),
      new THREE.Vector3(sign * (tx * 0.94), 0.215, -0.028),
    ];
    const latPts = [
      new THREE.Vector3(sign * (tx * 1.08), 0.452, -0.018),
      new THREE.Vector3(sign * (tx * 1.14), 0.335, -0.032),
      new THREE.Vector3(sign * (tx * 0.98), 0.228, -0.028),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(medPts, (t) => 0.010 + Math.sin(t * Math.PI) * 0.018, 16, 12, true),
        calfMat,
      ),
      new THREE.Mesh(
        createTaperedTube(latPts, (t) => 0.010 + Math.sin(t * Math.PI) * 0.017, 16, 12, true),
        calfMat,
      ),
    );

    // Sculpted white Achilles tendon
    const achillesPts = [
      new THREE.Vector3(sign * (tx * 0.96), 0.250, -0.028),
      new THREE.Vector3(sign * (tx * 0.95), 0.145, -0.025),
      new THREE.Vector3(sign * (tx * 0.95), 0.050, -0.028),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(achillesPts, (t) => 0.011 - t * 0.003, 0.007, 14, 10, true),
        tendonMat,
      ),
    );
    return g;
  });
  tagAnatomyPart(calfGroup, 'calves', 'muscular');
  systemGroup.add(calfGroup);

  // -------------------------------------------------------------------------
  // 10. FACIAL MUSCLES (ORBICULARIS OCULI/ORIS, ZYGOMATICUS, MASSETER, TEMPORALIS),
  //     ERECTOR SPINAE, HIP FLEXORS & TIBIALIS ANTERIOR
  // -------------------------------------------------------------------------
  const facialMat = makeStriatedMat('#F8DAD4', false);
  const facialGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();

    // Temporalis fan on temple
    const tempGeo = new THREE.SphereGeometry(0.028, 14, 10);
    tempGeo.scale(0.28, 1.12, 1.24);
    const temp = new THREE.Mesh(tempGeo, facialMat);
    temp.position.set(sign * 0.066, 1.662, 0.008);
    g.add(temp);

    // Masseter jaw block
    const massPts = [
      new THREE.Vector3(sign * 0.052, 1.628, 0.044),
      new THREE.Vector3(sign * (0.048 * props.jawScale), 1.582, 0.036),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(massPts, 0.012, 0.006, 10, 8, true),
        facialMat,
      ),
    );

    // Zygomaticus major & levator labii cheek muscles (clean skull forehead so brain shines clearly!)
    const zygPts = [
      new THREE.Vector3(sign * 0.044, 1.630, 0.056),
      new THREE.Vector3(sign * 0.028, 1.612, 0.070),
      new THREE.Vector3(sign * 0.018, 1.598, 0.078),
    ];
    g.add(new THREE.Mesh(createEllipticalTube(zygPts, 0.0046, 0.0026, 10, 8, true), facialMat));

    return g;
  });

  // Subtle buccinator / orbicularis oris peri-oral muscle pad
  const mouthPad = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), facialMat);
  mouthPad.scale.set(1.25, 0.56, 0.36);
  mouthPad.position.set(0, 1.598, 0.078);
  facialGroup.add(mouthPad);

  tagAnatomyPart(facialGroup, 'facial_muscles', 'muscular');
  systemGroup.add(facialGroup);

  // Erector Spinae
  const erectorMat = makeStriatedMat('#E6C4BC', true);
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

  // Hip Flexors (Iliopsoas)
  const psoasMat = makeStriatedMat('#F0CEC6', true);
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

  // Tibialis Anterior & Extensor Retinaculum
  const shinMat = makeStriatedMat('#F6D8D2', true);
  const shinGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const pts = [
      new THREE.Vector3(sign * (tx * 0.98 + 0.012), 0.415, 0.014),
      new THREE.Vector3(sign * (tx * 0.97 + 0.014), 0.285, 0.020),
      new THREE.Vector3(sign * (tx * 0.95 + 0.006), 0.092, 0.014),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          pts,
          (t) => 0.010 + Math.sin(Math.pow(t, 0.65) * Math.PI) * 0.011 - t * 0.004,
          18,
          10,
          true,
        ),
        shinMat,
      ),
    );
    // Ankle extensor retinaculum band
    const ankleBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.024, 0.0032, 8, 18),
      tendonMat,
    );
    ankleBand.position.set(sign * (tx * 0.95), 0.080, 0.004);
    ankleBand.rotation.x = Math.PI / 2;
    g.add(ankleBand);
    return g;
  });
  tagAnatomyPart(shinGroup, 'tibialis_anterior', 'muscular');
  systemGroup.add(shinGroup);

  return systemGroup;
}
