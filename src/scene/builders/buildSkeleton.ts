import * as THREE from 'three';
import {
  buildSymmetricPair,
  createEllipticalLoft,
  createTaperedTube,
  tagAnatomyPart,
  type GenderProportions,
} from '../geometryUtils';
import type { ProceduralTextureSet } from '../textures';

export function buildSkeletonSystem(
  props: GenderProportions,
  textures: ProceduralTextureSet,
): THREE.Group {
  const systemGroup = new THREE.Group();
  systemGroup.name = 'system_skeletal';

  const makeBoneMat = (hex = '#EFE8D8') =>
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      roughness: 0.52,
      metalness: 0.04,
      bumpMap: textures.boneBump,
      bumpScale: 0.003,
    });

  const cartilageMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#B5D2E2'),
    roughness: 0.42,
    metalness: 0.05,
  });

  const discMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C3D6E4'),
    roughness: 0.48,
    metalness: 0.02,
  });

  const darkSocketMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#7B7166'),
    roughness: 0.88,
    metalness: 0.0,
  });

  // -------------------------------------------------------------------------
  // 1. CRANIUM (SKULL)
  // -------------------------------------------------------------------------
  const craniumGroup = new THREE.Group();
  const craniumMat = makeBoneMat('#F1EAD9');

  // Cranial vault
  const vaultGeo = new THREE.SphereGeometry(0.072, 26, 20);
  vaultGeo.scale(0.96, 1.08, 1.14);
  const vault = new THREE.Mesh(vaultGeo, craniumMat);
  vault.position.set(0, 1.675, -0.004);
  craniumGroup.add(vault);

  // Facial maxilla block
  const faceGeo = new THREE.SphereGeometry(0.054, 18, 14);
  faceGeo.scale(0.92 * props.jawScale, 0.96, 0.85);
  const face = new THREE.Mesh(faceGeo, craniumMat);
  face.position.set(0, 1.622, 0.036);
  craniumGroup.add(face);

  // Brow ridge (slightly stronger in male)
  const browGeo = new THREE.CapsuleGeometry(
    props.gender === 'male' ? 0.011 : 0.0085,
    0.074,
    6,
    10,
  );
  browGeo.rotateZ(Math.PI / 2);
  const brow = new THREE.Mesh(browGeo, craniumMat);
  brow.position.set(0, 1.662, 0.066);
  craniumGroup.add(brow);

  // Zygomatic cheekbones + Orbital cavities
  const facialFeatures = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const orbitGeo = new THREE.SphereGeometry(0.0155, 14, 12);
    orbitGeo.scale(1.08, 0.92, 0.65);
    const orbit = new THREE.Mesh(orbitGeo, darkSocketMat);
    orbit.position.set(sign * 0.025, 1.644, 0.069);
    g.add(orbit);

    const zygoGeo = new THREE.SphereGeometry(0.014, 12, 10);
    zygoGeo.scale(1.1, 0.72, 1.25);
    const zygo = new THREE.Mesh(zygoGeo, craniumMat);
    zygo.position.set(sign * 0.044, 1.628, 0.052);
    g.add(zygo);
    return g;
  });
  craniumGroup.add(facialFeatures);

  // Nasal aperture
  const nasalGeo = new THREE.ConeGeometry(0.0085, 0.022, 8);
  const nasal = new THREE.Mesh(nasalGeo, darkSocketMat);
  nasal.position.set(0, 1.622, 0.077);
  craniumGroup.add(nasal);

  tagAnatomyPart(craniumGroup, 'cranium', 'skeletal');
  systemGroup.add(craniumGroup);

  // -------------------------------------------------------------------------
  // 2. MANDIBLE (JAWBONE) & HYOID BONE
  // -------------------------------------------------------------------------
  const mandibleGroup = new THREE.Group();
  const mandibleMat = makeBoneMat('#EAE2CF');
  const jw = 0.044 * props.jawScale;
  const jawPts = [
    new THREE.Vector3(-jw, 1.622, 0.022),
    new THREE.Vector3(-jw * 0.95, 1.584, 0.030),
    new THREE.Vector3(-jw * 0.52, 1.564, 0.068),
    new THREE.Vector3(0, 1.560, 0.078),
    new THREE.Vector3(jw * 0.52, 1.564, 0.068),
    new THREE.Vector3(jw * 0.95, 1.584, 0.030),
    new THREE.Vector3(jw, 1.622, 0.022),
  ];
  mandibleGroup.add(
    new THREE.Mesh(createTaperedTube(jawPts, 0.0085, 24, 10, true), mandibleMat),
  );

  tagAnatomyPart(mandibleGroup, 'mandible', 'skeletal');
  systemGroup.add(mandibleGroup);

  // Hyoid bone (U-shaped floating anterior neck bone supporting tongue & larynx)
  const hyoidPts = [
    new THREE.Vector3(-0.017, 1.530, 0.018),
    new THREE.Vector3(-0.013, 1.528, 0.034),
    new THREE.Vector3(0, 1.526, 0.041),
    new THREE.Vector3(0.013, 1.528, 0.034),
    new THREE.Vector3(0.017, 1.530, 0.018),
  ];
  const hyoidMesh = new THREE.Mesh(
    createTaperedTube(hyoidPts, 0.0034, 14, 8, true),
    makeBoneMat('#F2EBD9'),
  );
  tagAnatomyPart(hyoidMesh, 'hyoid_bone', 'skeletal');
  systemGroup.add(hyoidMesh);

  // -------------------------------------------------------------------------
  // 3. SPINE (CERVICAL C1-C7, THORACIC T1-T12, LUMBAR L1-L5, SACRUM)
  // -------------------------------------------------------------------------
  const buildVertebra = (
    y: number,
    z: number,
    radius: number,
    height: number,
    mat: THREE.Material,
  ): THREE.Group => {
    const v = new THREE.Group();
    v.position.set(0, y, z);

    // Vertebral body
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.03, height, 12),
      mat,
    );
    v.add(body);

    // Intervertebral disc below
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, height * 0.34, 12),
      discMat,
    );
    disc.position.y = -height * 0.64;
    v.add(disc);

    // Spinous process posteriorly
    const spinous = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.35, height * 0.68, radius * 1.3),
      mat,
    );
    spinous.position.set(0, -height * 0.14, -radius * 1.15);
    spinous.rotation.x = 0.25;
    v.add(spinous);

    // Transverse processes bilaterally
    const trans = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 2.9, height * 0.42, radius * 0.38),
      mat,
    );
    trans.position.set(0, 0, -radius * 0.6);
    v.add(trans);

    return v;
  };

  // Cervical Spine (C1-C7): y 1.56 -> 1.44
  const cervicalGroup = new THREE.Group();
  const cervicalMat = makeBoneMat('#ECE4D2');
  for (let i = 0; i < 7; i += 1) {
    const t = i / 6;
    const y = 1.555 - t * 0.115;
    const z = -0.022 + Math.sin(t * Math.PI) * 0.008;
    cervicalGroup.add(buildVertebra(y, z, 0.0145 + t * 0.003, 0.011, cervicalMat));
  }
  tagAnatomyPart(cervicalGroup, 'cervical_spine', 'skeletal');
  systemGroup.add(cervicalGroup);

  // Thoracic Spine (T1-T12): y 1.425 -> 1.14
  const thoracicGroup = new THREE.Group();
  const thoracicMat = makeBoneMat('#EAE2CF');
  for (let i = 0; i < 12; i += 1) {
    const t = i / 11;
    const y = 1.425 - t * 0.285;
    const z = -0.026 - Math.sin(t * Math.PI) * 0.034;
    thoracicGroup.add(buildVertebra(y, z, 0.0175 + t * 0.0045, 0.016, thoracicMat));
  }
  tagAnatomyPart(thoracicGroup, 'thoracic_spine', 'skeletal');
  systemGroup.add(thoracicGroup);

  // Lumbar Spine (L1-L5): y 1.115 -> 0.955
  const lumbarGroup = new THREE.Group();
  const lumbarMat = makeBoneMat('#E8DFCA');
  for (let i = 0; i < 5; i += 1) {
    const t = i / 4;
    const y = 1.115 - t * 0.155;
    const z = -0.042 + Math.sin(t * Math.PI) * 0.018;
    lumbarGroup.add(buildVertebra(y, z, 0.0225 + t * 0.003, 0.023, lumbarMat));
  }
  tagAnatomyPart(lumbarGroup, 'lumbar_spine', 'skeletal');
  systemGroup.add(lumbarGroup);

  // Sacrum & Coccyx: y 0.93 -> 0.81
  const sacrumGroup = new THREE.Group();
  const sacrumMat = makeBoneMat('#E5DBC4');
  const sacrumGeo = createEllipticalLoft(
    [
      { y: 0.81, rx: 0.008, rz: 0.006, oz: -0.042 },
      { y: 0.84, rx: 0.016, rz: 0.011, oz: -0.052 },
      { y: 0.89, rx: 0.036, rz: 0.017, oz: -0.056 },
      { y: 0.935, rx: 0.050, rz: 0.020, oz: -0.046 },
    ],
    18,
    2,
  );
  sacrumGroup.add(new THREE.Mesh(sacrumGeo, sacrumMat));
  tagAnatomyPart(sacrumGroup, 'sacrum', 'skeletal');
  systemGroup.add(sacrumGroup);

  // -------------------------------------------------------------------------
  // 4. STERNUM & RIBCAGE (12 PAIRS WITH COSTAL CARTILAGE)
  // -------------------------------------------------------------------------
  const sternumGroup = new THREE.Group();
  const sternumMat = makeBoneMat('#F2EBD9');
  const sternumZ = props.chestD * 0.78;
  const sternumGeo = createEllipticalLoft(
    [
      { y: 1.21, rx: 0.008, rz: 0.005, oz: sternumZ * 0.92 }, // xiphoid
      { y: 1.25, rx: 0.016, rz: 0.007, oz: sternumZ * 0.99 }, // lower body
      { y: 1.34, rx: 0.018, rz: 0.008, oz: sternumZ * 0.96 }, // upper body
      { y: 1.385, rx: 0.028, rz: 0.009, oz: sternumZ * 0.88 }, // manubrium
      { y: 1.42, rx: 0.024, rz: 0.008, oz: sternumZ * 0.78 }, // suprasternal notch
    ],
    16,
    2,
  );
  sternumGroup.add(new THREE.Mesh(sternumGeo, sternumMat));
  tagAnatomyPart(sternumGroup, 'sternum', 'skeletal');
  systemGroup.add(sternumGroup);

  const ribcagePivot = new THREE.Group();
  ribcagePivot.name = 'ribcage_breath_pivot';
  ribcagePivot.position.set(0, 1.30, -0.04);

  const ribcageGroup = new THREE.Group();
  ribcageGroup.position.set(0, -1.30, 0.04);
  ribcagePivot.add(ribcageGroup);
  const ribMat = makeBoneMat('#EFE8D7');
  const ribScaleX = props.chestW / 0.17;
  const ribScaleZ = props.chestD / 0.114;

  for (let i = 0; i < 12; i += 1) {
    const t = i / 11;
    const spineY = 1.415 - t * 0.275;
    const spineZ = -0.032 - Math.sin(t * Math.PI) * 0.028;
    // Rib width envelope: widest around ribs 6-8
    const widthProfile = 0.56 + Math.sin(Math.pow(t, 0.78) * Math.PI * 0.92) * 0.46;
    const halfW = 0.132 * widthProfile * ribScaleX;
    const frontZ = (0.072 + Math.sin(t * Math.PI * 0.85) * 0.022) * ribScaleZ;
    const dipY = 0.026 + t * 0.022;
    const isFloating = i >= 10;
    const isFalse = i >= 7 && i < 10;

    for (const sign of [-1, 1] as const) {
      const bonePts = [
        new THREE.Vector3(sign * 0.018, spineY, spineZ),
        new THREE.Vector3(sign * halfW * 0.72, spineY - dipY * 0.22, spineZ - 0.018),
        new THREE.Vector3(sign * halfW, spineY - dipY * 0.58, (spineZ + frontZ) * 0.32),
        new THREE.Vector3(
          sign * halfW * (isFloating ? 0.74 : 0.78),
          spineY - dipY * (isFloating ? 0.95 : 0.88),
          isFloating ? frontZ * 0.25 : frontZ * 0.82,
        ),
      ];
      ribcageGroup.add(
        new THREE.Mesh(
          createTaperedTube(bonePts, 0.0052 - t * 0.0008, 18, 8, true),
          ribMat,
        ),
      );

      // Costal cartilage joining anterior rib to sternum/costal arch
      if (!isFloating) {
        const endPoint = isFalse
          ? new THREE.Vector3(sign * (0.028 + (i - 7) * 0.018), 1.225 - (i - 7) * 0.012, sternumZ * 0.92)
          : new THREE.Vector3(sign * 0.015, Math.max(1.225, spineY - dipY * 0.65), sternumZ * 0.96);
        const cartPts = [
          bonePts[bonePts.length - 1],
          new THREE.Vector3(
            sign * halfW * 0.42,
            (bonePts[bonePts.length - 1].y + endPoint.y) * 0.5,
            frontZ * 0.94,
          ),
          endPoint,
        ];
        ribcageGroup.add(
          new THREE.Mesh(createTaperedTube(cartPts, 0.0046, 10, 8, true), cartilageMat),
        );
      }
    }
  }
  tagAnatomyPart(ribcagePivot, 'ribcage', 'skeletal');
  systemGroup.add(ribcagePivot);

  // -------------------------------------------------------------------------
  // 5. CLAVICLES & SCAPULAE
  // -------------------------------------------------------------------------
  const clavicleMat = makeBoneMat('#F2EBD9');
  const clavicleGroup = buildSymmetricPair((sign) => {
    const pts = [
      new THREE.Vector3(sign * 0.018, 1.415, sternumZ * 0.78),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.36, 1.428, sternumZ * 0.82),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.72, 1.425, 0.018),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.94, 1.422, -0.014),
    ];
    return new THREE.Mesh(createTaperedTube(pts, 0.0072, 16, 8, true), clavicleMat);
  });
  tagAnatomyPart(clavicleGroup, 'clavicle', 'skeletal');
  systemGroup.add(clavicleGroup);

  const scapulaMat = makeBoneMat('#ECE4D2');
  const scapulaGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(sign * 0.095, 0.025);
    shape.lineTo(sign * 0.068, -0.115);
    shape.lineTo(sign * 0.015, -0.105);
    shape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.009,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    const blade = new THREE.Mesh(bladeGeo, scapulaMat);
    blade.position.set(sign * 0.042, 1.395, -0.088);
    blade.rotation.y = sign * -0.26;
    g.add(blade);

    // Scapular spine & acromion ridge
    const ridgePts = [
      new THREE.Vector3(sign * 0.046, 1.385, -0.092),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.72, 1.402, -0.066),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.96, 1.416, -0.020),
    ];
    g.add(new THREE.Mesh(createTaperedTube(ridgePts, 0.0068, 12, 8, true), scapulaMat));
    return g;
  });
  tagAnatomyPart(scapulaGroup, 'scapula', 'skeletal');
  systemGroup.add(scapulaGroup);

  // -------------------------------------------------------------------------
  // 6. PELVIC GIRDLE (SEXUALLY DIMORPHIC: WIDER ILIAC FLARE IN FEMALE)
  // -------------------------------------------------------------------------
  const pelvisMat = makeBoneMat('#EEE6D4');
  const pelvisGroup = new THREE.Group();
  const pf = props.pelvisFlare;
  const isFemale = props.gender === 'female';

  const pelvicWings = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Iliac crest & wing
    const iliumPts = [
      new THREE.Vector3(sign * 0.042, 0.915, -0.052),
      new THREE.Vector3(sign * pf * 0.85, 0.952, -0.032),
      new THREE.Vector3(sign * pf, 0.942, 0.024),
      new THREE.Vector3(sign * pf * 0.84, 0.880, 0.036),
      new THREE.Vector3(sign * props.thighSpacing, 0.848, 0.006),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(iliumPts, (t) => 0.015 + Math.sin(t * Math.PI) * 0.010, 20, 10, true),
        pelvisMat,
      ),
    );

    // Iliac fossa plate
    const plateGeo = new THREE.SphereGeometry(0.058, 16, 12);
    plateGeo.scale(isFemale ? 1.05 : 0.88, 0.98, 0.24);
    const plate = new THREE.Mesh(plateGeo, pelvisMat);
    plate.position.set(sign * (pf * 0.72), 0.905, -0.014);
    plate.rotation.y = sign * 0.56;
    plate.rotation.z = sign * (isFemale ? -0.34 : -0.20);
    g.add(plate);

    // Pubic & Ischial ring
    const pubisPts = [
      new THREE.Vector3(sign * props.thighSpacing, 0.848, 0.006),
      new THREE.Vector3(sign * 0.068, 0.836, 0.052),
      new THREE.Vector3(sign * 0.006, 0.824, 0.062),
      new THREE.Vector3(sign * 0.048, 0.788, 0.010),
      new THREE.Vector3(sign * 0.072, 0.800, -0.032),
      new THREE.Vector3(sign * props.thighSpacing * 0.92, 0.845, -0.014),
    ];
    g.add(new THREE.Mesh(createTaperedTube(pubisPts, 0.010, 22, 8, true), pelvisMat));
    return g;
  });
  pelvisGroup.add(pelvicWings);

  // Pubic symphysis fibrocartilage
  const symphysis = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.016), cartilageMat);
  symphysis.position.set(0, 0.824, 0.062);
  pelvisGroup.add(symphysis);

  tagAnatomyPart(pelvisGroup, 'pelvis', 'skeletal');
  systemGroup.add(pelvisGroup);

  // -------------------------------------------------------------------------
  // 7. UPPER LIMB BONES (HUMERUS, RADIUS & ULNA, HANDS)
  // -------------------------------------------------------------------------
  const armBoneMat = makeBoneMat('#EFE8D8');
  const sx = props.shoulderHalfW;

  const humerusGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.021, 14, 12), armBoneMat);
    head.position.set(sign * sx, 1.388, -0.008);
    g.add(head);

    const shaftPts = [
      new THREE.Vector3(sign * (sx + 0.008), 1.382, -0.008),
      new THREE.Vector3(sign * (sx + 0.028), 1.245, -0.009),
      new THREE.Vector3(sign * (sx + 0.046), 1.115, -0.004),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(shaftPts, (t) => 0.0125 - Math.sin(t * Math.PI) * 0.003, 16, 10, true),
        armBoneMat,
      ),
    );

    // Elbow condyles
    const condyle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.032, 10), armBoneMat);
    condyle.rotation.z = Math.PI / 2;
    condyle.position.set(sign * (sx + 0.046), 1.110, -0.004);
    g.add(condyle);
    return g;
  });
  tagAnatomyPart(humerusGroup, 'humerus', 'skeletal');
  systemGroup.add(humerusGroup);

  const forearmBoneGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Ulna (medial)
    const ulnaPts = [
      new THREE.Vector3(sign * (sx + 0.038), 1.112, -0.009),
      new THREE.Vector3(sign * (sx + 0.054), 0.985, 0.002),
      new THREE.Vector3(sign * (sx + 0.066), 0.862, 0.015),
    ];
    g.add(new THREE.Mesh(createTaperedTube(ulnaPts, (t) => 0.0085 - t * 0.0025, 14, 8, true), armBoneMat));

    // Radius (lateral)
    const radiusPts = [
      new THREE.Vector3(sign * (sx + 0.054), 1.106, -0.001),
      new THREE.Vector3(sign * (sx + 0.069), 0.985, 0.012),
      new THREE.Vector3(sign * (sx + 0.080), 0.860, 0.025),
    ];
    g.add(new THREE.Mesh(createTaperedTube(radiusPts, (t) => 0.0065 + t * 0.0025, 14, 8, true), armBoneMat));
    return g;
  });
  tagAnatomyPart(forearmBoneGroup, 'radius_ulna', 'skeletal');
  systemGroup.add(forearmBoneGroup);

  const handBoneGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    g.position.set(sign * (sx + 0.075), 0.838, 0.022);
    g.rotation.z = sign * 0.06;

    // Carpals block
    const carpals = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.022, 0.034), armBoneMat);
    g.add(carpals);

    // 4 metacarpals + phalanges
    const zs = [0.016, 0.005, -0.006, -0.016];
    const lens = [0.072, 0.080, 0.074, 0.060];
    zs.forEach((z, idx) => {
      const fPts = [
        new THREE.Vector3(0, -0.012, z),
        new THREE.Vector3(0, -0.012 - lens[idx] * 0.45, z * 1.1),
        new THREE.Vector3(sign * -0.004, -0.012 - lens[idx], z * 1.15),
      ];
      g.add(new THREE.Mesh(createTaperedTube(fPts, (t) => 0.0042 * (1 - t * 0.35), 8, 6, true), armBoneMat));
    });

    // Thumb bones
    const thumbPts = [
      new THREE.Vector3(0, -0.010, 0.020),
      new THREE.Vector3(sign * -0.004, -0.032, 0.034),
      new THREE.Vector3(sign * -0.008, -0.054, 0.044),
    ];
    g.add(new THREE.Mesh(createTaperedTube(thumbPts, 0.0044, 6, 6, true), armBoneMat));
    return g;
  });
  tagAnatomyPart(handBoneGroup, 'hand_bones', 'skeletal');
  systemGroup.add(handBoneGroup);

  // -------------------------------------------------------------------------
  // 8. LOWER LIMB BONES (FEMUR, PATELLA, TIBIA & FIBULA, FOOT)
  // -------------------------------------------------------------------------
  const legBoneMat = makeBoneMat('#EFE8D8');
  const tx = props.thighSpacing;

  const femurGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Femoral head in acetabulum
    const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.023, 14, 12), legBoneMat);
    fHead.position.set(sign * (tx * 0.92), 0.844, 0.002);
    g.add(fHead);

    // Greater trochanter
    const troch = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), legBoneMat);
    troch.position.set(sign * (tx * 1.24), 0.822, -0.004);
    g.add(troch);

    // Femoral neck + long shaft
    const femurPts = [
      new THREE.Vector3(sign * (tx * 0.92), 0.844, 0.002),
      new THREE.Vector3(sign * (tx * 1.18), 0.818, -0.002),
      new THREE.Vector3(sign * (tx * 1.06), 0.650, 0.008),
      new THREE.Vector3(sign * (tx * 0.95), 0.478, 0.005),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          femurPts,
          (t) => (t < 0.2 ? 0.014 : 0.0175 - Math.sin((t - 0.2) * Math.PI) * 0.003),
          20,
          10,
          true,
        ),
        legBoneMat,
      ),
    );

    // Distal femoral condyles
    const condyle = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 12), legBoneMat);
    condyle.scale.set(1.22, 0.78, 0.95);
    condyle.position.set(sign * (tx * 0.95), 0.470, 0.004);
    g.add(condyle);
    return g;
  });
  tagAnatomyPart(femurGroup, 'femur', 'skeletal');
  systemGroup.add(femurGroup);

  const patellaGroup = buildSymmetricPair((sign) => {
    const pGeo = new THREE.SphereGeometry(0.017, 14, 12);
    pGeo.scale(1.0, 1.12, 0.56);
    const patella = new THREE.Mesh(pGeo, makeBoneMat('#F4EDDB'));
    patella.position.set(sign * (tx * 0.95), 0.464, 0.036);
    return patella;
  });
  tagAnatomyPart(patellaGroup, 'patella', 'skeletal');
  systemGroup.add(patellaGroup);

  const tibiaFibulaGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Tibial plateau
    const plateau = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.018, 0.032, 12), legBoneMat);
    plateau.position.set(sign * (tx * 0.95), 0.435, 0.003);
    g.add(plateau);

    // Tibia shaft
    const tibiaPts = [
      new THREE.Vector3(sign * (tx * 0.95), 0.435, 0.003),
      new THREE.Vector3(sign * (tx * 0.93), 0.260, 0.005),
      new THREE.Vector3(sign * (tx * 0.92), 0.085, -0.002),
    ];
    g.add(
      new THREE.Mesh(createTaperedTube(tibiaPts, (t) => 0.0155 - t * 0.003, 16, 10, true), legBoneMat),
    );

    // Fibula (lateral slender bone)
    const fibulaPts = [
      new THREE.Vector3(sign * (tx * 0.95 + 0.022), 0.415, -0.010),
      new THREE.Vector3(sign * (tx * 0.94 + 0.020), 0.250, -0.010),
      new THREE.Vector3(sign * (tx * 0.93 + 0.018), 0.078, -0.008),
    ];
    g.add(new THREE.Mesh(createTaperedTube(fibulaPts, 0.0062, 14, 8, true), legBoneMat));
    return g;
  });
  tagAnatomyPart(tibiaFibulaGroup, 'tibia_fibula', 'skeletal');
  systemGroup.add(tibiaFibulaGroup);

  const footBoneGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const fx = sign * (tx * 0.94);

    // Calcaneus (heel) & talus
    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), legBoneMat);
    heel.scale.set(0.85, 0.95, 1.35);
    heel.position.set(fx, 0.040, -0.022);
    g.add(heel);

    // 5 arched metatarsals + toes
    for (let i = 0; i < 5; i += 1) {
      const offset = (i - 2) * 0.011 * sign;
      const len = i === 0 ? 0.118 : 0.122 - i * 0.007;
      const toePts = [
        new THREE.Vector3(fx + offset * 0.65, 0.048, 0.005),
        new THREE.Vector3(fx + offset * 0.92, 0.030, 0.068),
        new THREE.Vector3(fx + offset, 0.018, len),
      ];
      const rad = i === 0 ? 0.0065 : 0.0046;
      g.add(new THREE.Mesh(createTaperedTube(toePts, (t) => rad * (1 - t * 0.3), 10, 6, true), legBoneMat));
    }
    return g;
  });
  tagAnatomyPart(footBoneGroup, 'foot_bones', 'skeletal');
  systemGroup.add(footBoneGroup);

  // -------------------------------------------------------------------------
  // 9. MAJOR ARTICULAR JOINTS & LIGAMENTS (SHOULDER, HIP, KNEE MENISCI/ACL)
  // -------------------------------------------------------------------------
  const jointCapsuleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#B9D7E8'),
    roughness: 0.36,
    metalness: 0.04,
    transparent: true,
    opacity: 0.84,
  });

  const ligamentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#DCEBF3'),
    roughness: 0.35,
    metalness: 0.02,
  });

  // Shoulder & Rotator Cuff Complex
  const shoulderJointGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const labrum = new THREE.Mesh(
      new THREE.TorusGeometry(0.023, 0.0055, 10, 18),
      jointCapsuleMat,
    );
    labrum.position.set(sign * (sx - 0.004), 1.388, -0.008);
    labrum.rotation.y = Math.PI / 2;
    g.add(labrum);

    const cuffBand = new THREE.Mesh(
      createTaperedTube(
        [
          new THREE.Vector3(sign * (sx - 0.032), 1.404, -0.026),
          new THREE.Vector3(sign * sx, 1.414, -0.008),
          new THREE.Vector3(sign * (sx + 0.018), 1.392, 0.006),
        ],
        0.0062,
        12,
        8,
        true,
      ),
      ligamentMat,
    );
    g.add(cuffBand);
    return g;
  });
  tagAnatomyPart(shoulderJointGroup, 'shoulder_joint', 'skeletal');
  systemGroup.add(shoulderJointGroup);

  // Hip Joint & Acetabular Labrum
  const hipJointGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const labrum = new THREE.Mesh(
      new THREE.TorusGeometry(0.026, 0.0065, 10, 20),
      jointCapsuleMat,
    );
    labrum.position.set(sign * (tx * 0.92), 0.844, 0.002);
    labrum.rotation.y = sign * 0.82;
    labrum.rotation.x = 0.28;
    g.add(labrum);
    return g;
  });
  tagAnatomyPart(hipJointGroup, 'hip_joint', 'skeletal');
  systemGroup.add(hipJointGroup);

  // Knee Menisci & Cruciate Ligaments (ACL / PCL)
  const kneeLigGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const kx = sign * (tx * 0.95);
    // Medial & lateral C-shaped menisci discs
    for (const side of [-1, 1] as const) {
      const meniscus = new THREE.Mesh(
        new THREE.TorusGeometry(0.0115, 0.0038, 8, 16, Math.PI * 1.45),
        jointCapsuleMat,
      );
      meniscus.rotation.x = Math.PI / 2;
      meniscus.rotation.z = side > 0 ? 0.4 : Math.PI + 0.4;
      meniscus.position.set(kx + side * 0.012, 0.453, 0.004);
      g.add(meniscus);
    }
    // ACL & PCL criss-crossing bands
    const acl = new THREE.Mesh(
      createTaperedTube(
        [
          new THREE.Vector3(kx - sign * 0.005, 0.440, 0.012),
          new THREE.Vector3(kx + sign * 0.006, 0.466, -0.004),
        ],
        0.0034,
        8,
        6,
        true,
      ),
      ligamentMat,
    );
    const pcl = new THREE.Mesh(
      createTaperedTube(
        [
          new THREE.Vector3(kx + sign * 0.005, 0.440, -0.008),
          new THREE.Vector3(kx - sign * 0.006, 0.466, 0.008),
        ],
        0.0034,
        8,
        6,
        true,
      ),
      ligamentMat,
    );
    g.add(acl, pcl);
    return g;
  });
  tagAnatomyPart(kneeLigGroup, 'knee_ligaments', 'skeletal');
  systemGroup.add(kneeLigGroup);

  return systemGroup;
}
