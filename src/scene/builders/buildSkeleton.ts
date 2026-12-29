import * as THREE from 'three';
import {
  buildSymmetricPair,
  createEllipticalLoft,
  createEllipticalTube,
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

  const makeBoneMat = (hex = '#EFE6D2') =>
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      map: textures.boneAlbedo,
      roughness: 0.50,
      metalness: 0.04,
      bumpMap: textures.boneBump,
      bumpScale: 0.0032,
    });

  const cartilageMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#C5DAE6'),
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
  });

  const discMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#BFCFD9'),
    roughness: 0.46,
    metalness: 0.02,
  });

  const darkSocketMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#473E37'),
    roughness: 0.90,
    metalness: 0.0,
  });

  // -------------------------------------------------------------------------
  // 1. SCULPTED ANATOMICAL CRANIUM (SKULL)
  // -------------------------------------------------------------------------
  const craniumGroup = new THREE.Group();
  const craniumMat = makeBoneMat('#F1E8D5');

  // Sculpted neurocranial vault (frontal + parietal + occipital)
  const vaultGeo = new THREE.SphereGeometry(0.070, 30, 22);
  vaultGeo.scale(0.95, 1.08, 1.15);
  const vault = new THREE.Mesh(vaultGeo, craniumMat);
  vault.position.set(0, 1.678, -0.005);
  craniumGroup.add(vault);

  // Maxilla & upper facial skeleton
  const faceGeo = new THREE.SphereGeometry(0.050, 20, 16);
  faceGeo.scale(0.90 * props.jawScale, 0.92, 0.82);
  const face = new THREE.Mesh(faceGeo, craniumMat);
  face.position.set(0, 1.622, 0.036);
  craniumGroup.add(face);

  // Sculpted nasal bone bridge
  const nasalBridgePts = [
    new THREE.Vector3(0, 1.654, 0.071),
    new THREE.Vector3(0, 1.640, 0.079),
    new THREE.Vector3(0, 1.630, 0.082),
  ];
  craniumGroup.add(
    new THREE.Mesh(
      createEllipticalTube(nasalBridgePts, 0.005, 0.007, 10, 8, true),
      craniumMat,
    ),
  );

  // Supraorbital brow arch
  const browPts = [
    new THREE.Vector3(-0.044, 1.658, 0.056),
    new THREE.Vector3(-0.024, 1.664, 0.068),
    new THREE.Vector3(0, 1.662, 0.071),
    new THREE.Vector3(0.024, 1.664, 0.068),
    new THREE.Vector3(0.044, 1.658, 0.056),
  ];
  craniumGroup.add(
    new THREE.Mesh(
      createTaperedTube(browPts, props.gender === 'male' ? 0.0072 : 0.0056, 18, 8, true),
      craniumMat,
    ),
  );

  // Crisp bony orbital rims, deep recessed sockets, and zygomatic arches (Ref Image 1!)
  const facialFeatures = buildSymmetricPair((sign) => {
    const g = new THREE.Group();

    // Recessed orbital cavity
    const orbitGeo = new THREE.SphereGeometry(0.015, 16, 12);
    orbitGeo.scale(1.06, 0.90, 0.56);
    const orbit = new THREE.Mesh(orbitGeo, darkSocketMat);
    orbit.position.set(sign * 0.0255, 1.645, 0.064);
    g.add(orbit);

    // Raised bony orbital margin ring
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.016, 0.0036, 8, 20),
      craniumMat,
    );
    rim.scale.set(1.06, 0.90, 0.85);
    rim.position.set(sign * 0.0255, 1.645, 0.067);
    rim.rotation.y = sign * 0.16;
    g.add(rim);

    // Zygomatic cheek bone & temporal arch
    const zygoPts = [
      new THREE.Vector3(sign * 0.032, 1.630, 0.066),
      new THREE.Vector3(sign * 0.052, 1.628, 0.052),
      new THREE.Vector3(sign * 0.064, 1.632, 0.022),
      new THREE.Vector3(sign * 0.062, 1.636, -0.012),
    ];
    g.add(
      new THREE.Mesh(
        createEllipticalTube(zygoPts, 0.0068, 0.0044, 14, 8, true),
        craniumMat,
      ),
    );

    // Mastoid process behind ear
    const mastoid = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), craniumMat);
    mastoid.scale.set(0.75, 1.25, 0.95);
    mastoid.position.set(sign * 0.054, 1.616, -0.028);
    g.add(mastoid);

    return g;
  });
  craniumGroup.add(facialFeatures);

  // Piriform nasal aperture
  const nasalGeo = new THREE.ConeGeometry(0.0082, 0.022, 10);
  const nasal = new THREE.Mesh(nasalGeo, darkSocketMat);
  nasal.position.set(0, 1.620, 0.075);
  craniumGroup.add(nasal);

  tagAnatomyPart(craniumGroup, 'cranium', 'skeletal');
  systemGroup.add(craniumGroup);

  // -------------------------------------------------------------------------
  // 2. MANDIBLE (JAWBONE) & HYOID BONE
  // -------------------------------------------------------------------------
  const mandibleGroup = new THREE.Group();
  const mandibleMat = makeBoneMat('#EBE1CC');
  const jw = 0.044 * props.jawScale;
  const jawPts = [
    new THREE.Vector3(-jw * 1.04, 1.628, 0.012), // left condyle (TMJ)
    new THREE.Vector3(-jw * 0.98, 1.584, 0.028), // mandibular angle
    new THREE.Vector3(-jw * 0.56, 1.564, 0.068),
    new THREE.Vector3(0, 1.560, 0.078),          // mental protuberance (chin)
    new THREE.Vector3(jw * 0.56, 1.564, 0.068),
    new THREE.Vector3(jw * 0.98, 1.584, 0.028),
    new THREE.Vector3(jw * 1.04, 1.628, 0.012),  // right condyle
  ];
  mandibleGroup.add(
    new THREE.Mesh(
      createEllipticalTube(
        jawPts,
        (t) => 0.0105 - Math.abs(t - 0.5) * 0.004,
        (t) => 0.0068 - Math.abs(t - 0.5) * 0.002,
        28,
        10,
        true,
      ),
      mandibleMat,
    ),
  );
  tagAnatomyPart(mandibleGroup, 'mandible', 'skeletal');
  systemGroup.add(mandibleGroup);

  // Hyoid bone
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
  // 3. VERTEBRAL COLUMN (C1-C7, T1-T12, L1-L5, SACRUM)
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

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.04, height, 14),
      mat,
    );
    v.add(body);

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, height * 0.34, 14),
      discMat,
    );
    disc.position.y = -height * 0.64;
    v.add(disc);

    const spinous = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.34, height * 0.68, radius * 1.32),
      mat,
    );
    spinous.position.set(0, -height * 0.14, -radius * 1.15);
    spinous.rotation.x = 0.25;
    v.add(spinous);

    const trans = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 2.95, height * 0.42, radius * 0.38),
      mat,
    );
    trans.position.set(0, 0, -radius * 0.6);
    v.add(trans);

    return v;
  };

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

  const sacrumGroup = new THREE.Group();
  const sacrumGeo = createEllipticalLoft(
    [
      { y: 0.81, rx: 0.008, rz: 0.006, oz: -0.042 },
      { y: 0.84, rx: 0.016, rz: 0.011, oz: -0.052 },
      { y: 0.89, rx: 0.036, rz: 0.017, oz: -0.056 },
      { y: 0.935, rx: 0.050, rz: 0.020, oz: -0.046 },
    ],
    20,
    2,
  );
  sacrumGroup.add(new THREE.Mesh(sacrumGeo, makeBoneMat('#E5DBC4')));
  tagAnatomyPart(sacrumGroup, 'sacrum', 'skeletal');
  systemGroup.add(sacrumGroup);

  // -------------------------------------------------------------------------
  // 4. SCULPTED STERNUM & ANATOMICALLY FLATTENED RIBBON RIBCAGE (12 PAIRS)
  // -------------------------------------------------------------------------
  const sternumGroup = new THREE.Group();
  sternumGroup.name = 'sternum_breath_target';
  const sternumMat = makeBoneMat('#F2EBD9');
  const sternumZ = props.chestD * 0.78;
  const sternumGeo = createEllipticalLoft(
    [
      { y: 1.205, rx: 0.007, rz: 0.004, oz: sternumZ * 0.90 }, // xiphoid tip
      { y: 1.245, rx: 0.017, rz: 0.0065, oz: sternumZ * 0.98 }, // lower body
      { y: 1.340, rx: 0.019, rz: 0.0075, oz: sternumZ * 0.96 }, // upper body
      { y: 1.384, rx: 0.030, rz: 0.0088, oz: sternumZ * 0.87 }, // broad manubrium
      { y: 1.422, rx: 0.024, rz: 0.0078, oz: sternumZ * 0.78 }, // jugular notch
    ],
    20,
    3,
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
  const ribScaleX = props.chestW / 0.172;
  const ribScaleZ = props.chestD / 0.114;
  const worldUp = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < 12; i += 1) {
    const t = i / 11;
    const spineY = 1.416 - t * 0.274;
    const spineZ = -0.032 - Math.sin(t * Math.PI) * 0.028;
    const widthProfile = 0.56 + Math.sin(Math.pow(t, 0.76) * Math.PI * 0.92) * 0.47;
    const halfW = 0.135 * widthProfile * ribScaleX;
    const frontZ = (0.072 + Math.sin(t * Math.PI * 0.85) * 0.022) * ribScaleZ;
    const dipY = 0.025 + t * 0.022;
    const isFloating = i >= 10;
    const isFalse = i >= 7 && i < 10;

    // Anatomically flat ribbon cross-section: taller vertically (rN) and sleek/thin radially (rB)!
    const ribHeight = 0.0066 - t * 0.0012;
    const ribThick = 0.0034 - t * 0.0005;

    for (const sign of [-1, 1] as const) {
      const bonePts = [
        new THREE.Vector3(sign * 0.018, spineY, spineZ),
        new THREE.Vector3(sign * halfW * 0.72, spineY - dipY * 0.22, spineZ - 0.018),
        new THREE.Vector3(sign * halfW, spineY - dipY * 0.58, (spineZ + frontZ) * 0.34),
        new THREE.Vector3(
          sign * halfW * (isFloating ? 0.74 : 0.78),
          spineY - dipY * (isFloating ? 0.95 : 0.88),
          isFloating ? frontZ * 0.26 : frontZ * 0.82,
        ),
      ];
      ribcageGroup.add(
        new THREE.Mesh(
          createEllipticalTube(bonePts, ribHeight, ribThick, 22, 8, true, worldUp),
          ribMat,
        ),
      );

      if (!isFloating) {
        const endPoint = isFalse
          ? new THREE.Vector3(
              sign * (0.028 + (i - 7) * 0.019),
              1.224 - (i - 7) * 0.012,
              sternumZ * 0.92,
            )
          : new THREE.Vector3(
              sign * 0.016,
              Math.max(1.224, spineY - dipY * 0.65),
              sternumZ * 0.96,
            );
        const cartPts = [
          bonePts[bonePts.length - 1],
          new THREE.Vector3(
            sign * halfW * 0.44,
            (bonePts[bonePts.length - 1].y + endPoint.y) * 0.5,
            frontZ * 0.94,
          ),
          endPoint,
        ];
        ribcageGroup.add(
          new THREE.Mesh(
            createEllipticalTube(cartPts, ribHeight * 0.88, ribThick * 0.92, 12, 8, true, worldUp),
            cartilageMat,
          ),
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
      new THREE.Vector3(sign * 0.018, 1.416, sternumZ * 0.78),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.38, 1.429, sternumZ * 0.82),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.74, 1.425, 0.016),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.96, 1.420, -0.014),
    ];
    return new THREE.Mesh(
      createEllipticalTube(pts, 0.0064, 0.0082, 18, 8, true, worldUp),
      clavicleMat,
    );
  });
  tagAnatomyPart(clavicleGroup, 'clavicle', 'skeletal');
  systemGroup.add(clavicleGroup);

  const scapulaMat = makeBoneMat('#ECE4D2');
  const scapulaGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(sign * 0.098, 0.025);
    shape.lineTo(sign * 0.070, -0.118);
    shape.lineTo(sign * 0.015, -0.106);
    shape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.009,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    const blade = new THREE.Mesh(bladeGeo, scapulaMat);
    blade.position.set(sign * 0.042, 1.396, -0.088);
    blade.rotation.y = sign * -0.26;
    g.add(blade);

    const ridgePts = [
      new THREE.Vector3(sign * 0.046, 1.385, -0.092),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.74, 1.402, -0.066),
      new THREE.Vector3(sign * props.shoulderHalfW * 0.98, 1.415, -0.020),
    ];
    g.add(new THREE.Mesh(createTaperedTube(ridgePts, 0.0068, 12, 8, true), scapulaMat));
    return g;
  });
  tagAnatomyPart(scapulaGroup, 'scapula', 'skeletal');
  systemGroup.add(scapulaGroup);

  // -------------------------------------------------------------------------
  // 6. PELVIC GIRDLE (SEXUALLY DIMORPHIC)
  // -------------------------------------------------------------------------
  const pelvisMat = makeBoneMat('#EEE6D4');
  const pelvisGroup = new THREE.Group();
  const pf = props.pelvisFlare;
  const isFemale = props.gender === 'female';

  const pelvicWings = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const iliumPts = [
      new THREE.Vector3(sign * 0.042, 0.916, -0.052),
      new THREE.Vector3(sign * pf * 0.86, 0.954, -0.032),
      new THREE.Vector3(sign * pf, 0.944, 0.024),
      new THREE.Vector3(sign * pf * 0.84, 0.880, 0.036),
      new THREE.Vector3(sign * props.thighSpacing, 0.848, 0.006),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(iliumPts, (t) => 0.015 + Math.sin(t * Math.PI) * 0.010, 22, 10, true),
        pelvisMat,
      ),
    );

    const plateGeo = new THREE.SphereGeometry(0.058, 18, 14);
    plateGeo.scale(isFemale ? 1.06 : 0.88, 0.98, 0.24);
    const plate = new THREE.Mesh(plateGeo, pelvisMat);
    plate.position.set(sign * (pf * 0.72), 0.905, -0.014);
    plate.rotation.y = sign * 0.56;
    plate.rotation.z = sign * (isFemale ? -0.34 : -0.20);
    g.add(plate);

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

  const symphysis = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.016), cartilageMat);
  symphysis.position.set(0, 0.824, 0.062);
  pelvisGroup.add(symphysis);

  tagAnatomyPart(pelvisGroup, 'pelvis', 'skeletal');
  systemGroup.add(pelvisGroup);

  // -------------------------------------------------------------------------
  // 7. UPPER LIMB BONES (ALIGNED TO SEMI-SUPINATED ANATOMICAL ARM POSE)
  // -------------------------------------------------------------------------
  const armBoneMat = makeBoneMat('#EFE8D8');
  const sx = props.shoulderHalfW;

  const humerusGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), armBoneMat);
    head.position.set(sign * sx, 1.388, -0.008);
    g.add(head);

    const shaftPts = [
      new THREE.Vector3(sign * (sx + 0.008), 1.380, -0.008),
      new THREE.Vector3(sign * (sx + 0.036), 1.245, -0.008),
      new THREE.Vector3(sign * (sx + 0.064), 1.112, -0.006),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(shaftPts, (t) => 0.0130 - Math.sin(t * Math.PI) * 0.0032, 18, 12, true),
        armBoneMat,
      ),
    );

    const condyle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.034, 12), armBoneMat);
    condyle.rotation.z = Math.PI / 2;
    condyle.position.set(sign * (sx + 0.064), 1.108, -0.006);
    g.add(condyle);
    return g;
  });
  tagAnatomyPart(humerusGroup, 'humerus', 'skeletal');
  systemGroup.add(humerusGroup);

  const forearmBoneGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Ulna (medial)
    const ulnaPts = [
      new THREE.Vector3(sign * (sx + 0.056), 1.110, -0.010),
      new THREE.Vector3(sign * (sx + 0.080), 0.985, 0.002),
      new THREE.Vector3(sign * (sx + 0.098), 0.855, 0.016),
    ];
    g.add(
      new THREE.Mesh(createTaperedTube(ulnaPts, (t) => 0.0088 - t * 0.0026, 16, 10, true), armBoneMat),
    );

    // Radius (lateral)
    const radiusPts = [
      new THREE.Vector3(sign * (sx + 0.072), 1.106, -0.002),
      new THREE.Vector3(sign * (sx + 0.096), 0.985, 0.010),
      new THREE.Vector3(sign * (sx + 0.114), 0.854, 0.024),
    ];
    g.add(
      new THREE.Mesh(createTaperedTube(radiusPts, (t) => 0.0068 + t * 0.0028, 16, 10, true), armBoneMat),
    );
    return g;
  });
  tagAnatomyPart(forearmBoneGroup, 'radius_ulna', 'skeletal');
  systemGroup.add(forearmBoneGroup);

  const handBoneGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    g.position.set(sign * (sx + 0.112), 0.838, 0.024);
    g.rotation.y = sign * -0.56;
    g.rotation.z = sign * 0.14;

    const carpals = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.020, 0.013), armBoneMat);
    g.add(carpals);

    const xs = [0.018, 0.006, -0.006, -0.018];
    const lens = [0.082, 0.090, 0.084, 0.068];
    const splays = [0.16, 0.04, -0.06, -0.17];
    xs.forEach((x, idx) => {
      const fx = sign * x;
      const sxOut = sign * splays[idx] * lens[idx];
      const fPts = [
        new THREE.Vector3(fx * 0.8, -0.010, 0),
        new THREE.Vector3(fx + sxOut * 0.5, -0.010 - lens[idx] * 0.52, 0.004),
        new THREE.Vector3(fx + sxOut, -0.010 - lens[idx], 0.010),
      ];
      g.add(
        new THREE.Mesh(
          createTaperedTube(fPts, (t) => 0.0042 * (1 - t * 0.35), 10, 6, true),
          armBoneMat,
        ),
      );
    });

    const thumbPts = [
      new THREE.Vector3(sign * 0.016, -0.012, 0.004),
      new THREE.Vector3(sign * 0.034, -0.034, 0.012),
      new THREE.Vector3(sign * 0.046, -0.054, 0.018),
    ];
    g.add(new THREE.Mesh(createTaperedTube(thumbPts, 0.0044, 8, 6, true), armBoneMat));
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
    const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.023, 16, 12), legBoneMat);
    fHead.position.set(sign * (tx * 0.92), 0.844, 0.002);
    g.add(fHead);

    const troch = new THREE.Mesh(new THREE.SphereGeometry(0.020, 14, 10), legBoneMat);
    troch.position.set(sign * (tx * 1.26), 0.822, -0.004);
    g.add(troch);

    const femurPts = [
      new THREE.Vector3(sign * (tx * 0.92), 0.844, 0.002),
      new THREE.Vector3(sign * (tx * 1.20), 0.818, -0.002),
      new THREE.Vector3(sign * (tx * 1.07), 0.650, 0.008),
      new THREE.Vector3(sign * (tx * 0.98), 0.478, 0.005),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(
          femurPts,
          (t) => (t < 0.2 ? 0.014 : 0.0180 - Math.sin((t - 0.2) * Math.PI) * 0.0032),
          22,
          12,
          true,
        ),
        legBoneMat,
      ),
    );

    const condyle = new THREE.Mesh(new THREE.SphereGeometry(0.027, 16, 12), legBoneMat);
    condyle.scale.set(1.24, 0.78, 0.96);
    condyle.position.set(sign * (tx * 0.98), 0.470, 0.004);
    g.add(condyle);
    return g;
  });
  tagAnatomyPart(femurGroup, 'femur', 'skeletal');
  systemGroup.add(femurGroup);

  const patellaGroup = buildSymmetricPair((sign) => {
    const pGeo = new THREE.SphereGeometry(0.0175, 16, 12);
    pGeo.scale(1.0, 1.12, 0.56);
    const patella = new THREE.Mesh(pGeo, makeBoneMat('#F4EDDB'));
    patella.position.set(sign * (tx * 0.98), 0.464, 0.036);
    return patella;
  });
  tagAnatomyPart(patellaGroup, 'patella', 'skeletal');
  systemGroup.add(patellaGroup);

  const tibiaFibulaGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const plateau = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.018, 0.032, 14), legBoneMat);
    plateau.position.set(sign * (tx * 0.98), 0.435, 0.003);
    g.add(plateau);

    const tibiaPts = [
      new THREE.Vector3(sign * (tx * 0.98), 0.435, 0.003),
      new THREE.Vector3(sign * (tx * 0.96), 0.260, 0.005),
      new THREE.Vector3(sign * (tx * 0.94), 0.085, -0.002),
    ];
    g.add(
      new THREE.Mesh(
        createTaperedTube(tibiaPts, (t) => 0.0160 - t * 0.0032, 18, 12, true),
        legBoneMat,
      ),
    );

    const fibulaPts = [
      new THREE.Vector3(sign * (tx * 0.98 + 0.022), 0.415, -0.010),
      new THREE.Vector3(sign * (tx * 0.96 + 0.020), 0.250, -0.010),
      new THREE.Vector3(sign * (tx * 0.95 + 0.018), 0.078, -0.008),
    ];
    g.add(new THREE.Mesh(createTaperedTube(fibulaPts, 0.0064, 14, 8, true), legBoneMat));
    return g;
  });
  tagAnatomyPart(tibiaFibulaGroup, 'tibia_fibula', 'skeletal');
  systemGroup.add(tibiaFibulaGroup);

  const footBoneGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    g.position.set(sign * (tx * 0.95), 0, 0);
    g.rotation.y = sign * 0.10;

    const heel = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 10), legBoneMat);
    heel.scale.set(0.85, 0.95, 1.35);
    heel.position.set(0, 0.040, -0.022);
    g.add(heel);

    for (let i = 0; i < 5; i += 1) {
      const offset = (i - 2) * 0.011 * sign;
      const len = i === 0 ? 0.118 : 0.122 - i * 0.007;
      const toePts = [
        new THREE.Vector3(offset * 0.65, 0.048, 0.005),
        new THREE.Vector3(offset * 0.92, 0.030, 0.068),
        new THREE.Vector3(offset, 0.018, len),
      ];
      const rad = i === 0 ? 0.0065 : 0.0046;
      g.add(
        new THREE.Mesh(createTaperedTube(toePts, (t) => rad * (1 - t * 0.3), 10, 6, true), legBoneMat),
      );
    }
    return g;
  });
  tagAnatomyPart(footBoneGroup, 'foot_bones', 'skeletal');
  systemGroup.add(footBoneGroup);

  // -------------------------------------------------------------------------
  // 9. MAJOR ARTICULAR JOINTS & LIGAMENTS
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

  const shoulderJointGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const labrum = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.0055, 10, 18), jointCapsuleMat);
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

  const hipJointGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const labrum = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0065, 10, 20), jointCapsuleMat);
    labrum.position.set(sign * (tx * 0.92), 0.844, 0.002);
    labrum.rotation.y = sign * 0.82;
    labrum.rotation.x = 0.28;
    g.add(labrum);
    return g;
  });
  tagAnatomyPart(hipJointGroup, 'hip_joint', 'skeletal');
  systemGroup.add(hipJointGroup);

  const kneeLigGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const kx = sign * (tx * 0.98);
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
