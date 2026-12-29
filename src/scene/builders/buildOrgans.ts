import * as THREE from 'three';
import {
  buildSymmetricPair,
  createEllipticalLoft,
  createTaperedTube,
  tagAnatomyPart,
  type GenderProportions,
} from '../geometryUtils';
import type { ProceduralTextureSet } from '../textures';

export interface OrganSystemsResult {
  cardiovascular: THREE.Group;
  respiratory: THREE.Group;
  digestive: THREE.Group;
  nervous: THREE.Group;
  endocrine: THREE.Group;
  urinary: THREE.Group;
  reproductive: THREE.Group;
  animatedTargets: {
    heart: THREE.Object3D;
    rightLung: THREE.Object3D;
    leftLung: THREE.Object3D;
    stomach: THREE.Object3D;
  };
  flowCurves: {
    arteries: THREE.CatmullRomCurve3[];
    veins: THREE.CatmullRomCurve3[];
    nerves: THREE.CatmullRomCurve3[];
  };
}

export function buildAllOrganSystems(
  props: GenderProportions,
  textures: ProceduralTextureSet,
): OrganSystemsResult {
  const makeOrganMat = (hex: string, roughness = 0.36, clearcoat = 0.28) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hex),
      roughness,
      metalness: 0.03,
      clearcoat,
      clearcoatRoughness: 0.32,
      bumpMap: textures.organBump,
      bumpScale: 0.0035,
    });

  // =========================================================================
  // 1. CARDIOVASCULAR SYSTEM (HEART + ARTERIAL TREE + VENOUS NETWORK)
  // =========================================================================
  const cardioGroup = new THREE.Group();
  cardioGroup.name = 'system_cardiovascular';

  const heartGroup = new THREE.Group();
  heartGroup.position.set(0.022, 1.292, 0.028);
  const heartMat = makeOrganMat('#BE283E', 0.32, 0.38);
  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DE344A'),
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.26,
  });
  const veinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2E6EA8'),
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.22,
  });

  // Sculpted ventricular heart cone tilted anatomically toward left-anterior apex
  const ventricleGeo = createEllipticalLoft(
    [
      { y: -0.056, rx: 0.008, rz: 0.008, ox: 0.020, oz: 0.018 }, // cardiac apex
      { y: -0.035, rx: 0.028, rz: 0.026, ox: 0.012, oz: 0.012 },
      { y: -0.004, rx: 0.040, rz: 0.035, ox: 0.002, oz: 0.004 },
      { y: 0.026, rx: 0.038, rz: 0.032, ox: -0.006, oz: -0.002 },
      { y: 0.046, rx: 0.024, rz: 0.022, ox: -0.010, oz: -0.004 },
    ],
    22,
    3,
  );
  heartGroup.add(new THREE.Mesh(ventricleGeo, heartMat));

  // Right & left atria auricles
  const rightAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 12), makeOrganMat('#A62339'));
  rightAtrium.position.set(-0.022, 0.024, 0.002);
  heartGroup.add(rightAtrium);

  const leftAtrium = new THREE.Mesh(new THREE.SphereGeometry(0.020, 14, 12), makeOrganMat('#C63147'));
  leftAtrium.position.set(0.018, 0.026, -0.012);
  heartGroup.add(leftAtrium);

  // Coronary artery accent wrapping anterior interventricular sulcus
  const coronaryPts = [
    new THREE.Vector3(-0.004, 0.034, 0.026),
    new THREE.Vector3(0.004, 0.010, 0.036),
    new THREE.Vector3(0.014, -0.022, 0.032),
    new THREE.Vector3(0.020, -0.048, 0.022),
  ];
  heartGroup.add(new THREE.Mesh(createTaperedTube(coronaryPts, 0.0026, 12, 6, true), arteryMat));

  // Pulmonary trunk arching over heart base
  const pulmPts = [
    new THREE.Vector3(-0.008, 0.024, 0.022),
    new THREE.Vector3(0.002, 0.056, 0.014),
    new THREE.Vector3(0.034, 0.058, -0.002),
  ];
  heartGroup.add(new THREE.Mesh(createTaperedTube(pulmPts, 0.0082, 12, 8, true), veinMat));

  tagAnatomyPart(heartGroup, 'heart', 'cardiovascular');
  cardioGroup.add(heartGroup);

  // PULMONARY ARTERIES & VEINS (HEART <-> LUNGS CIRCULATION)
  const pulmonaryGroup = new THREE.Group();
  const pulmArtMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#5A5FA8'),
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.24,
  });
  // Right & left pulmonary arteries
  pulmonaryGroup.add(
    new THREE.Mesh(
      createTaperedTube(
        [
          new THREE.Vector3(0.018, 1.346, 0.028),
          new THREE.Vector3(-0.020, 1.344, 0.018),
          new THREE.Vector3(-0.062, 1.334, 0.012),
        ],
        0.0064,
        12,
        8,
        true,
      ),
      pulmArtMat,
    ),
    new THREE.Mesh(
      createTaperedTube(
        [
          new THREE.Vector3(0.022, 1.348, 0.026),
          new THREE.Vector3(0.056, 1.344, 0.016),
          new THREE.Vector3(0.072, 1.336, 0.012),
        ],
        0.0062,
        12,
        8,
        true,
      ),
      pulmArtMat,
    ),
  );
  // Right & left pulmonary veins returning oxygenated blood to left atrium
  pulmonaryGroup.add(
    new THREE.Mesh(
      createTaperedTube(
        [
          new THREE.Vector3(-0.064, 1.312, 0.010),
          new THREE.Vector3(-0.018, 1.316, 0.014),
          new THREE.Vector3(0.032, 1.318, 0.016),
        ],
        0.0052,
        12,
        8,
        true,
      ),
      arteryMat,
    ),
    new THREE.Mesh(
      createTaperedTube(
        [
          new THREE.Vector3(0.074, 1.314, 0.010),
          new THREE.Vector3(0.048, 1.318, 0.014),
        ],
        0.0052,
        10,
        8,
        true,
      ),
      arteryMat,
    ),
  );
  tagAnatomyPart(pulmonaryGroup, 'pulmonary_vessels', 'cardiovascular');
  cardioGroup.add(pulmonaryGroup);

  // Flow spline collectors for animated hemodynamic blood cells & neural action potentials
  const arterialFlowCurves: THREE.CatmullRomCurve3[] = [];
  const venousFlowCurves: THREE.CatmullRomCurve3[] = [];
  const nerveFlowCurves: THREE.CatmullRomCurve3[] = [];

  // AORTA & SYSTEMIC ARTERIAL TREE
  const arteriesGroup = new THREE.Group();
  // Ascending aorta -> aortic arch -> descending thoracic & abdominal aorta
  const aortaPts = [
    new THREE.Vector3(0.016, 1.326, 0.028),
    new THREE.Vector3(0.008, 1.372, 0.020),
    new THREE.Vector3(0.014, 1.380, -0.006),
    new THREE.Vector3(0.012, 1.320, -0.022),
    new THREE.Vector3(0.006, 1.160, -0.020),
    new THREE.Vector3(0.004, 0.985, -0.012),
  ];
  arterialFlowCurves.push(new THREE.CatmullRomCurve3(aortaPts));
  arteriesGroup.add(
    new THREE.Mesh(createTaperedTube(aortaPts, (t) => 0.0108 - t * 0.0026, 30, 10, true), arteryMat),
  );

  // Carotid & Subclavian -> Brachial -> Radial arteries + Iliac -> Femoral -> Tibial arteries
  const sx = props.shoulderHalfW;
  const tx = props.thighSpacing;

  const pairedArteries = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Carotid ascending into skull
    const carotidPts = [
      new THREE.Vector3(sign * 0.010, 1.375, 0.010),
      new THREE.Vector3(sign * 0.024, 1.475, 0.012),
      new THREE.Vector3(sign * 0.028, 1.595, 0.008),
    ];
    arterialFlowCurves.push(new THREE.CatmullRomCurve3(carotidPts));
    g.add(new THREE.Mesh(createTaperedTube(carotidPts, (t) => 0.0044 - t * 0.0012, 14, 8, true), arteryMat));

    // Subclavian -> Brachial -> Forearm artery
    const armArtPts = [
      new THREE.Vector3(sign * 0.014, 1.374, 0.004),
      new THREE.Vector3(sign * (sx * 0.62), 1.405, 0.006),
      new THREE.Vector3(sign * (sx + 0.008), 1.365, 0.004),
      new THREE.Vector3(sign * (sx + 0.034), 1.190, 0.004),
      new THREE.Vector3(sign * (sx + 0.056), 1.005, 0.012),
      new THREE.Vector3(sign * (sx + 0.072), 0.855, 0.022),
    ];
    arterialFlowCurves.push(new THREE.CatmullRomCurve3(armArtPts));
    g.add(new THREE.Mesh(createTaperedTube(armArtPts, (t) => 0.0046 - t * 0.0024, 24, 8, true), arteryMat));

    // Common iliac -> Femoral -> Tibial artery
    const legArtPts = [
      new THREE.Vector3(0.004, 0.985, -0.012),
      new THREE.Vector3(sign * 0.055, 0.900, 0.006),
      new THREE.Vector3(sign * (tx * 0.86), 0.810, 0.020),
      new THREE.Vector3(sign * (tx * 0.88), 0.620, 0.014),
      new THREE.Vector3(sign * (tx * 0.90), 0.440, -0.002),
      new THREE.Vector3(sign * (tx * 0.90), 0.240, -0.002),
      new THREE.Vector3(sign * (tx * 0.92), 0.080, 0.008),
    ];
    arterialFlowCurves.push(new THREE.CatmullRomCurve3(legArtPts));
    g.add(new THREE.Mesh(createTaperedTube(legArtPts, (t) => 0.0062 - t * 0.0036, 28, 8, true), arteryMat));

    // Renal artery to kidney
    const renalPts = [
      new THREE.Vector3(0.004, 1.062, -0.018),
      new THREE.Vector3(sign * 0.050, 1.055 - (sign < 0 ? 0.012 : 0), -0.036),
    ];
    g.add(new THREE.Mesh(createTaperedTube(renalPts, 0.0034, 8, 6, true), arteryMat));
    return g;
  });
  arteriesGroup.add(pairedArteries);
  tagAnatomyPart(arteriesGroup, 'aorta_arteries', 'cardiovascular');
  cardioGroup.add(arteriesGroup);

  // VENA CAVA & SYSTEMIC VENOUS NETWORK
  const veinsGroup = new THREE.Group();
  const svcPts = [
    new THREE.Vector3(-0.026, 1.402, 0.014),
    new THREE.Vector3(-0.022, 1.356, 0.018),
    new THREE.Vector3(-0.012, 1.318, 0.022),
  ];
  veinsGroup.add(new THREE.Mesh(createTaperedTube(svcPts, 0.0092, 12, 8, true), veinMat));

  const ivcPts = [
    new THREE.Vector3(-0.016, 1.275, 0.010),
    new THREE.Vector3(-0.020, 1.150, -0.014),
    new THREE.Vector3(-0.018, 0.975, -0.012),
  ];
  venousFlowCurves.push(new THREE.CatmullRomCurve3([...ivcPts].reverse()));
  veinsGroup.add(new THREE.Mesh(createTaperedTube(ivcPts, 0.0098, 18, 8, true), veinMat));

  const pairedVeins = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Internal jugular vein (flows downward toward heart)
    const jugPts = [
      new THREE.Vector3(-0.024, 1.396, 0.014),
      new THREE.Vector3(sign * 0.033, 1.472, 0.014),
      new THREE.Vector3(sign * 0.035, 1.592, 0.004),
    ];
    venousFlowCurves.push(new THREE.CatmullRomCurve3([...jugPts].reverse()));
    g.add(new THREE.Mesh(createTaperedTube(jugPts, (t) => 0.0048 - t * 0.0012, 14, 8, true), veinMat));

    // Subclavian -> Cephalic / Brachial vein (returns from wrist to heart)
    const armVeinPts = [
      new THREE.Vector3(-0.024, 1.392, 0.014),
      new THREE.Vector3(sign * (sx * 0.60), 1.396, 0.014),
      new THREE.Vector3(sign * (sx + 0.016), 1.352, 0.010),
      new THREE.Vector3(sign * (sx + 0.042), 1.185, 0.010),
      new THREE.Vector3(sign * (sx + 0.064), 1.000, 0.016),
      new THREE.Vector3(sign * (sx + 0.078), 0.858, 0.024),
    ];
    venousFlowCurves.push(new THREE.CatmullRomCurve3([...armVeinPts].reverse()));
    g.add(new THREE.Mesh(createTaperedTube(armVeinPts, (t) => 0.0044 - t * 0.0022, 24, 8, true), veinMat));

    // Iliac -> Femoral -> Great saphenous vein (returns from ankle to IVC)
    const legVeinPts = [
      new THREE.Vector3(-0.018, 0.975, -0.012),
      new THREE.Vector3(sign * 0.045, 0.892, 0.010),
      new THREE.Vector3(sign * (tx * 0.78), 0.802, 0.024),
      new THREE.Vector3(sign * (tx * 0.80), 0.615, 0.018),
      new THREE.Vector3(sign * (tx * 0.83), 0.435, 0.004),
      new THREE.Vector3(sign * (tx * 0.84), 0.235, 0.004),
      new THREE.Vector3(sign * (tx * 0.86), 0.082, 0.010),
    ];
    venousFlowCurves.push(new THREE.CatmullRomCurve3([...legVeinPts].reverse()));
    g.add(new THREE.Mesh(createTaperedTube(legVeinPts, (t) => 0.0058 - t * 0.0034, 28, 8, true), veinMat));
    return g;
  });
  veinsGroup.add(pairedVeins);
  tagAnatomyPart(veinsGroup, 'vena_cava_veins', 'cardiovascular');
  cardioGroup.add(veinsGroup);

  // =========================================================================
  // 2. RESPIRATORY SYSTEM (LARYNX/TRACHEA + RIGHT & LEFT LUNGS)
  // =========================================================================
  const respGroup = new THREE.Group();
  respGroup.name = 'system_respiratory';

  const airwayGroup = new THREE.Group();
  const tracheaMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#BED6E4'),
    roughness: 0.42,
    metalness: 0.03,
  });

  // Larynx box (slightly more prominent anteriorly in male)
  const larynxGeo = new THREE.CylinderGeometry(0.014, 0.012, 0.030, 12);
  larynxGeo.scale(1.0, 1.0, props.gender === 'male' ? 1.24 : 0.96);
  const larynx = new THREE.Mesh(larynxGeo, tracheaMat);
  larynx.position.set(0, 1.500, 0.025);
  airwayGroup.add(larynx);

  // Trachea shaft + cartilage rings
  const tracheaShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.115, 14), tracheaMat);
  tracheaShaft.position.set(0, 1.430, 0.020);
  airwayGroup.add(tracheaShaft);

  for (let i = 0; i < 10; i += 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0112, 0.0018, 6, 16), makeOrganMat('#D6E5EE', 0.4, 0.1));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 1.482 - i * 0.011, 0.020);
    airwayGroup.add(ring);
  }

  // Right & Left Main Bronchi
  const rBronchus = createTaperedTube(
    [
      new THREE.Vector3(0, 1.374, 0.020),
      new THREE.Vector3(-0.034, 1.350, 0.014),
      new THREE.Vector3(-0.058, 1.335, 0.010),
    ],
    0.0072,
    10,
    8,
    true,
  );
  const lBronchus = createTaperedTube(
    [
      new THREE.Vector3(0, 1.374, 0.020),
      new THREE.Vector3(0.038, 1.352, 0.014),
      new THREE.Vector3(0.062, 1.338, 0.010),
    ],
    0.0068,
    10,
    8,
    true,
  );
  airwayGroup.add(new THREE.Mesh(rBronchus, tracheaMat));
  airwayGroup.add(new THREE.Mesh(lBronchus, tracheaMat));
  tagAnatomyPart(airwayGroup, 'larynx_trachea', 'respiratory');
  respGroup.add(airwayGroup);

  const lungScaleX = props.chestW / 0.17;
  const lungScaleZ = props.chestD / 0.114;

  // Right Lung (-X, 3 lobes, slightly broader/shorter above liver)
  const rightLungGroup = new THREE.Group();
  rightLungGroup.position.set(-0.072 * lungScaleX, 1.305, 0.008);
  const rightLungGeo = createEllipticalLoft(
    [
      { y: -0.095, rx: 0.052 * lungScaleX, rz: 0.058 * lungScaleZ, ox: -0.004 },
      { y: -0.050, rx: 0.058 * lungScaleX, rz: 0.062 * lungScaleZ, ox: -0.002 },
      { y: 0.010, rx: 0.054 * lungScaleX, rz: 0.058 * lungScaleZ, ox: 0.002 },
      { y: 0.065, rx: 0.042 * lungScaleX, rz: 0.044 * lungScaleZ, ox: 0.010 },
      { y: 0.105, rx: 0.018 * lungScaleX, rz: 0.020 * lungScaleZ, ox: 0.016 },
      { y: 0.115, rx: 0.003, rz: 0.003, ox: 0.018 },
    ],
    24,
    3,
  );
  rightLungGroup.add(new THREE.Mesh(rightLungGeo, makeOrganMat('#E5949C', 0.44, 0.22)));
  tagAnatomyPart(rightLungGroup, 'right_lung', 'respiratory');
  respGroup.add(rightLungGroup);

  // Left Lung (+X, 2 lobes, indented medially for cardiac notch)
  const leftLungGroup = new THREE.Group();
  leftLungGroup.position.set(0.074 * lungScaleX, 1.308, 0.008);
  const leftLungGeo = createEllipticalLoft(
    [
      { y: -0.102, rx: 0.046 * lungScaleX, rz: 0.056 * lungScaleZ, ox: 0.008 },
      {
        y: -0.045,
        rx: 0.052 * lungScaleX,
        rz: 0.060 * lungScaleZ,
        ox: 0.008,
        shape: (a) => ({
          // Cardiac notch indentation on medial (-X) side
          sx: Math.cos(a) < -0.2 ? 0.68 : 1.0,
          sz: 1.0,
        }),
      },
      { y: 0.012, rx: 0.050 * lungScaleX, rz: 0.056 * lungScaleZ, ox: 0.002 },
      { y: 0.068, rx: 0.040 * lungScaleX, rz: 0.043 * lungScaleZ, ox: -0.008 },
      { y: 0.105, rx: 0.017 * lungScaleX, rz: 0.019 * lungScaleZ, ox: -0.014 },
      { y: 0.114, rx: 0.003, rz: 0.003, ox: -0.016 },
    ],
    24,
    3,
  );
  leftLungGroup.add(new THREE.Mesh(leftLungGeo, makeOrganMat('#E5949C', 0.44, 0.22)));
  tagAnatomyPart(leftLungGroup, 'left_lung', 'respiratory');
  respGroup.add(leftLungGroup);

  // Nasal Cavity & Paranasal Sinuses (Frontal & Maxillary chambers)
  const sinusGroup = new THREE.Group();
  const sinusMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#8AC4E8'),
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.25,
    transparent: true,
    opacity: 0.88,
  });
  // Central nasal passage
  const nasalCavity = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 12), sinusMat);
  nasalCavity.scale.set(0.75, 1.35, 1.45);
  nasalCavity.position.set(0, 1.628, 0.056);
  sinusGroup.add(nasalCavity);
  // Paired frontal + maxillary sinuses
  const sinusPairs = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const frontal = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 12, 10), sinusMat);
    frontal.scale.set(1.15, 0.85, 0.65);
    frontal.position.set(sign * 0.016, 1.666, 0.064);
    g.add(frontal);

    const maxillary = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 12, 10), sinusMat);
    maxillary.scale.set(0.95, 1.05, 0.85);
    maxillary.position.set(sign * 0.026, 1.616, 0.054);
    g.add(maxillary);
    return g;
  });
  sinusGroup.add(sinusPairs);
  tagAnatomyPart(sinusGroup, 'sinuses_nasal', 'respiratory');
  respGroup.add(sinusGroup);

  // =========================================================================
  // 3. DIGESTIVE SYSTEM
  // =========================================================================
  const digestiveGroup = new THREE.Group();
  digestiveGroup.name = 'system_digestive';

  // Teeth & Dental Arches (upper & lower ivory enamel rows)
  const teethGroup = new THREE.Group();
  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FAF7EE'),
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.45,
  });
  const upperArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.024, 0.0052, 8, 18, Math.PI * 0.92),
    enamelMat,
  );
  upperArc.rotation.x = Math.PI / 2;
  upperArc.rotation.z = Math.PI * 0.04;
  upperArc.position.set(0, 1.595, 0.052);
  teethGroup.add(upperArc);

  const lowerArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.0225, 0.0048, 8, 18, Math.PI * 0.88),
    enamelMat,
  );
  lowerArc.rotation.x = Math.PI / 2;
  lowerArc.rotation.z = Math.PI * 0.06;
  lowerArc.position.set(0, 1.582, 0.052);
  teethGroup.add(lowerArc);
  tagAnatomyPart(teethGroup, 'teeth', 'digestive');
  digestiveGroup.add(teethGroup);

  // Oral Cavity, Tongue & Salivary Glands (Parotid + Submandibular)
  const oralGroup = new THREE.Group();
  const tongueGeo = new THREE.SphereGeometry(0.019, 14, 12);
  tongueGeo.scale(0.88, 0.56, 1.45);
  const tongue = new THREE.Mesh(tongueGeo, makeOrganMat('#DB7A84', 0.36, 0.32));
  tongue.position.set(0, 1.588, 0.042);
  oralGroup.add(tongue);

  const salivaryMat = makeOrganMat('#E5AC8E', 0.44, 0.2);
  const salivaryPairs = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const parotid = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), salivaryMat);
    parotid.scale.set(0.55, 1.25, 0.92);
    parotid.position.set(sign * 0.056, 1.610, 0.012);
    g.add(parotid);

    const submand = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 8), salivaryMat);
    submand.scale.set(0.9, 0.72, 1.1);
    submand.position.set(sign * 0.028, 1.560, 0.036);
    g.add(submand);
    return g;
  });
  oralGroup.add(salivaryPairs);
  tagAnatomyPart(oralGroup, 'oral_tongue_salivary', 'digestive');
  digestiveGroup.add(oralGroup);

  // Esophagus
  const esoPts = [
    new THREE.Vector3(0, 1.505, 0.004),
    new THREE.Vector3(0, 1.380, -0.002),
    new THREE.Vector3(0.006, 1.240, -0.002),
    new THREE.Vector3(0.028, 1.158, 0.022),
  ];
  const esophagusMesh = new THREE.Mesh(
    createTaperedTube(esoPts, 0.0082, 20, 10, true),
    makeOrganMat('#D68A7D', 0.42, 0.2),
  );
  tagAnatomyPart(esophagusMesh, 'esophagus', 'digestive');
  digestiveGroup.add(esophagusMesh);

  // Liver (-X upper right quadrant, bilobed mahogany wedge)
  const liverGroup = new THREE.Group();
  const liverMat = makeOrganMat('#8B3737', 0.28, 0.42);
  const rightLobe = new THREE.Mesh(new THREE.SphereGeometry(0.064, 22, 16), liverMat);
  rightLobe.scale.set(1.12, 0.78, 0.88);
  rightLobe.position.set(-0.056, 1.148, 0.032);
  rightLobe.rotation.z = 0.22;
  liverGroup.add(rightLobe);

  const leftLobe = new THREE.Mesh(new THREE.SphereGeometry(0.046, 18, 14), liverMat);
  leftLobe.scale.set(1.32, 0.56, 0.72);
  leftLobe.position.set(0.002, 1.158, 0.044);
  leftLobe.rotation.z = -0.26;
  liverGroup.add(leftLobe);
  tagAnatomyPart(liverGroup, 'liver', 'digestive');
  digestiveGroup.add(liverGroup);

  // Gallbladder (emerald pear tucked under right lobe of liver)
  const gbGeo = new THREE.SphereGeometry(0.015, 14, 12);
  gbGeo.scale(0.76, 1.35, 0.80);
  const gallbladder = new THREE.Mesh(gbGeo, makeOrganMat('#4B8C57', 0.28, 0.42));
  gallbladder.position.set(-0.046, 1.095, 0.054);
  gallbladder.rotation.z = -0.42;
  tagAnatomyPart(gallbladder, 'gallbladder', 'digestive');
  digestiveGroup.add(gallbladder);

  // Stomach (+X left upper quadrant, J-shaped sculpted tube)
  const stomachPts = [
    new THREE.Vector3(0.026, 1.158, 0.024), // cardia
    new THREE.Vector3(0.064, 1.162, 0.028), // fundus
    new THREE.Vector3(0.072, 1.116, 0.044), // body
    new THREE.Vector3(0.045, 1.078, 0.048), // antrum
    new THREE.Vector3(0.006, 1.084, 0.036), // pylorus
  ];
  const stomachGeo = createTaperedTube(
    stomachPts,
    (t) => 0.013 + Math.sin(Math.pow(t, 0.75) * Math.PI) * 0.024,
    24,
    14,
    true,
  );
  const stomach = new THREE.Mesh(stomachGeo, makeOrganMat('#D97F70', 0.36, 0.3));
  tagAnatomyPart(stomach, 'stomach', 'digestive');
  digestiveGroup.add(stomach);

  // Pancreas (warm golden lobulated gland tucked behind stomach)
  const pancPts = [
    new THREE.Vector3(-0.018, 1.066, 0.016), // head in duodenal C-loop
    new THREE.Vector3(0.018, 1.074, 0.006),  // body
    new THREE.Vector3(0.066, 1.092, -0.006), // tail toward spleen
  ];
  const pancreas = new THREE.Mesh(
    createTaperedTube(pancPts, (t) => 0.016 * (1 - t * 0.48), 18, 10, true),
    makeOrganMat('#E2B55A', 0.46, 0.16),
  );
  tagAnatomyPart(pancreas, 'pancreas', 'digestive');
  digestiveGroup.add(pancreas);

  // Small Intestine (realistic tightly coiled 3D jejunum & ileum loops)
  const siPts: THREE.Vector3[] = [];
  const coilTurns = 22;
  for (let i = 0; i <= coilTurns; i += 1) {
    const t = i / coilTurns;
    const row = Math.floor(i / 4);
    const dir = row % 2 === 0 ? 1 : -1;
    const within = (i % 4) / 3;
    const x = dir * (-0.052 + within * 0.104) * (1 - t * 0.15);
    const y = 1.042 - t * 0.135 + Math.sin(i * 1.9) * 0.009;
    const z = 0.044 + Math.cos(i * 1.5) * 0.014;
    siPts.push(new THREE.Vector3(x, y, z));
  }
  const smallIntestine = new THREE.Mesh(
    createTaperedTube(siPts, 0.0105, 110, 8, true),
    makeOrganMat('#E2A288', 0.38, 0.28),
  );
  tagAnatomyPart(smallIntestine, 'small_intestine', 'digestive');
  digestiveGroup.add(smallIntestine);

  // Large Intestine (Colon frame: Cecum + Appendix -> Ascending -> Transverse -> Descending -> Sigmoid -> Rectum)
  const colonGroup = new THREE.Group();
  const colonMat = makeOrganMat('#C27462', 0.42, 0.24);
  const colonPts = [
    new THREE.Vector3(-0.072, 0.915, 0.036), // cecum (lower right)
    new THREE.Vector3(-0.082, 0.985, 0.032), // ascending colon
    new THREE.Vector3(-0.078, 1.058, 0.038), // hepatic flexure
    new THREE.Vector3(-0.025, 1.064, 0.056), // transverse colon
    new THREE.Vector3(0.032, 1.068, 0.056),
    new THREE.Vector3(0.082, 1.074, 0.034),  // splenic flexure
    new THREE.Vector3(0.082, 0.988, 0.028),  // descending colon
    new THREE.Vector3(0.068, 0.908, 0.030),  // sigmoid curve
    new THREE.Vector3(0.022, 0.880, 0.010),
    new THREE.Vector3(0.000, 0.855, -0.016), // rectum
    new THREE.Vector3(0.000, 0.808, -0.022),
  ];
  colonGroup.add(
    new THREE.Mesh(
      createTaperedTube(
        colonPts,
        (t) => 0.0165 + Math.sin(t * Math.PI * 26) * 0.0022, // subtle haustra ripples!
        76,
        10,
        true,
      ),
      colonMat,
    ),
  );

  // Vermiform appendix hanging off cecum
  const appendixPts = [
    new THREE.Vector3(-0.072, 0.902, 0.036),
    new THREE.Vector3(-0.064, 0.880, 0.040),
    new THREE.Vector3(-0.054, 0.874, 0.034),
  ];
  colonGroup.add(new THREE.Mesh(createTaperedTube(appendixPts, 0.0042, 10, 6, true), makeOrganMat('#B86958')));
  tagAnatomyPart(colonGroup, 'large_intestine', 'digestive');
  digestiveGroup.add(colonGroup);

  // =========================================================================
  // 4. NERVOUS SYSTEM (BRAIN + SPINAL CORD + PERIPHERAL NERVES)
  // =========================================================================
  const nervousGroup = new THREE.Group();
  nervousGroup.name = 'system_nervous';

  const brainMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E6A8A3'),
    roughness: 0.44,
    metalness: 0.02,
    bumpMap: textures.brainBump,
    bumpScale: 0.008,
  });

  // Cerebrum (distinct left & right folded hemispheres)
  const cerebrumGroup = buildSymmetricPair((sign) => {
    const hemiGeo = new THREE.SphereGeometry(0.054, 24, 18);
    hemiGeo.scale(0.64, 0.94, 1.24);
    const hemi = new THREE.Mesh(hemiGeo, brainMat);
    hemi.position.set(sign * 0.026, 1.682, -0.002);
    return hemi;
  });
  tagAnatomyPart(cerebrumGroup, 'cerebrum', 'nervous');
  nervousGroup.add(cerebrumGroup);

  // Cerebellum (bilobed posterior inferior structure)
  const cerebellumMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D9918C'),
    roughness: 0.48,
    bumpMap: textures.brainBump,
    bumpScale: 0.006,
  });
  const cerebellumGroup = buildSymmetricPair((sign) => {
    const cGeo = new THREE.SphereGeometry(0.023, 16, 12);
    cGeo.scale(1.02, 0.78, 0.92);
    const lobe = new THREE.Mesh(cGeo, cerebellumMat);
    lobe.position.set(sign * 0.020, 1.616, -0.044);
    return lobe;
  });
  tagAnatomyPart(cerebellumGroup, 'cerebellum', 'nervous');
  nervousGroup.add(cerebellumGroup);

  // Brainstem (pons bulge + medulla)
  const brainstemGroup = new THREE.Group();
  const bsMat = makeOrganMat('#E7B89E', 0.45, 0.14);
  const pons = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), bsMat);
  pons.scale.set(1.05, 0.95, 0.95);
  pons.position.set(0, 1.622, -0.012);
  brainstemGroup.add(pons);
  const medulla = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.007, 0.048, 12), bsMat);
  medulla.position.set(0, 1.592, -0.018);
  medulla.rotation.x = 0.16;
  brainstemGroup.add(medulla);
  tagAnatomyPart(brainstemGroup, 'brainstem', 'nervous');
  nervousGroup.add(brainstemGroup);

  // Golden luminous nerve material
  const nerveMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F0C34A'),
    emissive: new THREE.Color('#5A4208'),
    emissiveIntensity: 0.18,
    roughness: 0.38,
    metalness: 0.06,
  });

  // Spinal cord through vertebral canal
  const cordPts = [
    new THREE.Vector3(0, 1.572, -0.020),
    new THREE.Vector3(0, 1.430, -0.026),
    new THREE.Vector3(0, 1.280, -0.056),
    new THREE.Vector3(0, 1.120, -0.042),
    new THREE.Vector3(0, 1.020, -0.032),
    new THREE.Vector3(0, 0.910, -0.048),
  ];
  nerveFlowCurves.push(new THREE.CatmullRomCurve3(cordPts));
  const spinalCord = new THREE.Mesh(
    createTaperedTube(cordPts, (t) => 0.0068 - t * 0.0024, 30, 8, true),
    nerveMat,
  );
  tagAnatomyPart(spinalCord, 'spinal_cord', 'nervous');
  nervousGroup.add(spinalCord);

  // Brachial Plexus & Arm Nerves
  const brachialGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Median / main arm trunk
    const medianPts = [
      new THREE.Vector3(0, 1.465, -0.024),
      new THREE.Vector3(sign * 0.075, 1.435, -0.014),
      new THREE.Vector3(sign * sx, 1.382, -0.010),
      new THREE.Vector3(sign * (sx + 0.032), 1.220, -0.002),
      new THREE.Vector3(sign * (sx + 0.058), 1.005, 0.010),
      new THREE.Vector3(sign * (sx + 0.074), 0.830, 0.024),
    ];
    nerveFlowCurves.push(new THREE.CatmullRomCurve3(medianPts));
    g.add(new THREE.Mesh(createTaperedTube(medianPts, (t) => 0.0038 - t * 0.0018, 24, 6, true), nerveMat));

    // Ulnar secondary branch
    const ulnarPts = [
      new THREE.Vector3(sign * 0.075, 1.435, -0.014),
      new THREE.Vector3(sign * (sx - 0.006), 1.365, -0.018),
      new THREE.Vector3(sign * (sx + 0.038), 1.115, -0.014),
      new THREE.Vector3(sign * (sx + 0.068), 0.855, 0.010),
    ];
    g.add(new THREE.Mesh(createTaperedTube(ulnarPts, 0.0024, 18, 6, true), nerveMat));
    return g;
  });
  tagAnatomyPart(brachialGroup, 'brachial_nerves', 'nervous');
  nervousGroup.add(brachialGroup);

  // Sciatic & Lower-Limb Nerves
  const sciaticGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const sciPts = [
      new THREE.Vector3(0, 0.960, -0.038),
      new THREE.Vector3(sign * 0.056, 0.878, -0.044),
      new THREE.Vector3(sign * (tx * 0.94), 0.770, -0.028),
      new THREE.Vector3(sign * (tx * 0.96), 0.560, -0.020),
      new THREE.Vector3(sign * (tx * 0.94), 0.440, -0.016),
      new THREE.Vector3(sign * (tx * 0.92), 0.240, -0.014),
      new THREE.Vector3(sign * (tx * 0.92), 0.070, -0.008),
    ];
    nerveFlowCurves.push(new THREE.CatmullRomCurve3(sciPts));
    g.add(new THREE.Mesh(createTaperedTube(sciPts, (t) => 0.0052 - t * 0.0028, 28, 8, true), nerveMat));

    // Femoral anterior nerve branch
    const femPts = [
      new THREE.Vector3(0, 1.010, -0.032),
      new THREE.Vector3(sign * 0.064, 0.880, 0.014),
      new THREE.Vector3(sign * (tx * 0.96), 0.675, 0.022),
      new THREE.Vector3(sign * (tx * 0.94), 0.505, 0.018),
    ];
    g.add(new THREE.Mesh(createTaperedTube(femPts, 0.0026, 18, 6, true), nerveMat));
    return g;
  });
  tagAnatomyPart(sciaticGroup, 'sciatic_nerves', 'nervous');
  nervousGroup.add(sciaticGroup);

  // Eyes & Optic Nerves (realistic cornea, striated iris texture, aligned flush with sculpted eyelids)
  const eyesGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const eyeX = sign * 0.0265;
    const eyeY = 1.646;
    const eyeZ = 0.0785;

    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.0118, 18, 16),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#F7F5F2'),
        roughness: 0.14,
        clearcoat: 0.85,
        clearcoatRoughness: 0.08,
      }),
    );
    sclera.position.set(eyeX, eyeY, eyeZ);
    g.add(sclera);

    const irisDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.0056, 20),
      new THREE.MeshPhysicalMaterial({
        map: textures.irisMap,
        roughness: 0.12,
        clearcoat: 0.95,
        clearcoatRoughness: 0.05,
      }),
    );
    irisDisc.position.set(eyeX, eyeY, eyeZ + 0.0117);
    g.add(irisDisc);

    // Subtle corneal glint dome
    const cornea = new THREE.Mesh(
      new THREE.SphereGeometry(0.0058, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#FFFFFF'),
        roughness: 0.04,
        metalness: 0.0,
        transparent: true,
        opacity: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      }),
    );
    cornea.rotation.x = Math.PI / 2;
    cornea.position.set(eyeX, eyeY, eyeZ + 0.0102);
    g.add(cornea);

    // Optic nerve running back to optic chiasm
    const opticPts = [
      new THREE.Vector3(eyeX, eyeY, eyeZ - 0.012),
      new THREE.Vector3(sign * 0.014, 1.643, 0.036),
      new THREE.Vector3(0, 1.642, 0.014),
    ];
    g.add(new THREE.Mesh(createTaperedTube(opticPts, 0.0026, 10, 6, true), nerveMat));
    return g;
  });
  tagAnatomyPart(eyesGroup, 'eyes_optic', 'nervous');
  nervousGroup.add(eyesGroup);

  // Inner Ears & Vestibular System (Cochlea + Semicircular Balance Canals)
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E8B468'),
    roughness: 0.36,
    metalness: 0.05,
  });
  const innerEarGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    g.position.set(sign * 0.056, 1.635, -0.014);

    // Spiral cochlea nub
    const cochlea = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 12, 10), innerEarMat);
    cochlea.position.set(sign * -0.005, -0.002, 0.005);
    g.add(cochlea);

    // 3 orthogonal semicircular balance canals
    const c1 = new THREE.Mesh(new THREE.TorusGeometry(0.0065, 0.0014, 6, 14), innerEarMat);
    const c2 = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.0014, 6, 14), innerEarMat);
    c2.rotation.y = Math.PI / 2;
    const c3 = new THREE.Mesh(new THREE.TorusGeometry(0.0058, 0.0014, 6, 14), innerEarMat);
    c3.rotation.x = Math.PI / 2;
    g.add(c1, c2, c3);
    return g;
  });
  tagAnatomyPart(innerEarGroup, 'inner_ear', 'nervous');
  nervousGroup.add(innerEarGroup);

  // =========================================================================
  // 5. ENDOCRINE & LYMPHATIC (THYROID, THYMUS, SPLEEN, ADRENALS)
  // =========================================================================
  const endocrineGroup = new THREE.Group();
  endocrineGroup.name = 'system_endocrine';

  // Thyroid (butterfly lobes embracing anterior trachea)
  const thyroidGroup = new THREE.Group();
  const thyroidMat = makeOrganMat('#CF6C7E', 0.36, 0.28);
  const thyroidLobes = buildSymmetricPair((sign) => {
    const lobeGeo = new THREE.SphereGeometry(0.013, 14, 12);
    lobeGeo.scale(0.75, 1.48, 0.72);
    const lobe = new THREE.Mesh(lobeGeo, thyroidMat);
    lobe.position.set(sign * 0.014, 1.466, 0.030);
    lobe.rotation.z = sign * -0.18;
    return lobe;
  });
  thyroidGroup.add(thyroidLobes);
  const isthmus = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.010, 0.008), thyroidMat);
  isthmus.position.set(0, 1.462, 0.034);
  thyroidGroup.add(isthmus);
  tagAnatomyPart(thyroidGroup, 'thyroid', 'endocrine');
  endocrineGroup.add(thyroidGroup);

  // Thymus (bilobed anterior superior mediastinum)
  const thymusGroup = buildSymmetricPair((sign) => {
    const tGeo = new THREE.SphereGeometry(0.014, 12, 10);
    tGeo.scale(0.72, 1.45, 0.58);
    const tMesh = new THREE.Mesh(tGeo, makeOrganMat('#D4A06E', 0.44, 0.16));
    tMesh.position.set(sign * 0.010, 1.362, 0.044);
    return tMesh;
  });
  tagAnatomyPart(thymusGroup, 'thymus', 'endocrine');
  endocrineGroup.add(thymusGroup);

  // Spleen (+X left upper lateral quadrant, deep plum)
  const spleenGeo = new THREE.SphereGeometry(0.028, 16, 12);
  spleenGeo.scale(0.68, 1.24, 0.92);
  const spleen = new THREE.Mesh(spleenGeo, makeOrganMat('#733860', 0.30, 0.36));
  spleen.position.set(0.098, 1.132, -0.006);
  spleen.rotation.z = -0.35;
  tagAnatomyPart(spleen, 'spleen', 'endocrine');
  endocrineGroup.add(spleen);

  // Adrenal Glands (golden triangular caps perched atop both kidneys)
  const adrenalGroup = buildSymmetricPair((sign) => {
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.014, 0.016, 10),
      makeOrganMat('#E5BC4C', 0.42, 0.2),
    );
    const yOffset = sign < 0 ? -0.010 : 0.004;
    cap.position.set(sign * 0.056, 1.095 + yOffset, -0.036);
    cap.rotation.z = sign * -0.22;
    return cap;
  });
  tagAnatomyPart(adrenalGroup, 'adrenal_glands', 'endocrine');
  endocrineGroup.add(adrenalGroup);

  // Pituitary & Pineal Glands (master cranial endocrine glands at brain base)
  const pitGroup = new THREE.Group();
  const pitMat = makeOrganMat('#BC6FA8', 0.32, 0.34);
  const pituitary = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 12, 10), pitMat);
  pituitary.position.set(0, 1.638, 0.008);
  pitGroup.add(pituitary);

  const pineal = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 8), makeOrganMat('#D68AC0'));
  pineal.position.set(0, 1.652, -0.018);
  pitGroup.add(pineal);
  tagAnatomyPart(pitGroup, 'pituitary_gland', 'endocrine');
  endocrineGroup.add(pitGroup);

  // Lymph Nodes & Lymphatic Trunks (Cervical, Axillary, Inguinal clusters + Thoracic Duct)
  const lymphGroup = new THREE.Group();
  const lymphMat = makeOrganMat('#67A87A', 0.36, 0.25);
  const lymphTrunkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#77BA8A'),
    roughness: 0.42,
  });
  // Central thoracic duct
  const ductPts = [
    new THREE.Vector3(0.012, 1.02, -0.014),
    new THREE.Vector3(0.010, 1.24, -0.016),
    new THREE.Vector3(0.022, 1.40, 0.006),
  ];
  lymphGroup.add(new THREE.Mesh(createTaperedTube(ductPts, 0.0024, 16, 6, true), lymphTrunkMat));

  // Paired cervical, axillary, and inguinal lymph node clusters
  const nodeClusters = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const coords: [number, number, number][] = [
      // Cervical (neck)
      [sign * 0.036, 1.522, 0.012],
      [sign * 0.040, 1.494, 0.008],
      [sign * 0.038, 1.466, 0.006],
      // Axillary (armpit)
      [sign * (props.chestW * 0.88), 1.362, 0.002],
      [sign * (props.chestW * 0.96), 1.342, -0.004],
      [sign * (props.chestW * 0.82), 1.326, 0.008],
      // Inguinal (groin)
      [sign * 0.068, 0.858, 0.056],
      [sign * 0.082, 0.842, 0.050],
      [sign * 0.062, 0.832, 0.052],
    ];
    for (const [x, y, z] of coords) {
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 8), lymphMat);
      node.scale.set(0.82, 1.25, 0.82);
      node.position.set(x, y, z);
      g.add(node);
    }
    return g;
  });
  lymphGroup.add(nodeClusters);
  tagAnatomyPart(lymphGroup, 'lymph_nodes', 'endocrine');
  endocrineGroup.add(lymphGroup);

  // =========================================================================
  // 6. URINARY SYSTEM (KIDNEYS + URETERS + BLADDER)
  // =========================================================================
  const urinaryGroup = new THREE.Group();
  urinaryGroup.name = 'system_urinary';

  // Kidneys (paired bean-shaped retroperitoneal organs; right kidney slightly lower under liver)
  const kidneyMat = makeOrganMat('#913B43', 0.30, 0.36);
  const kidneysGroup = buildSymmetricPair((sign) => {
    const yOffset = sign < 0 ? -0.010 : 0.004;
    const kPts = [
      new THREE.Vector3(sign * 0.048, 1.084 + yOffset, -0.036),
      new THREE.Vector3(sign * 0.062, 1.056 + yOffset, -0.038),
      new THREE.Vector3(sign * 0.052, 1.026 + yOffset, -0.035),
    ];
    return new THREE.Mesh(
      createTaperedTube(kPts, (t) => 0.014 + Math.sin(t * Math.PI) * 0.007, 14, 12, true),
      kidneyMat,
    );
  });
  tagAnatomyPart(kidneysGroup, 'kidneys', 'urinary');
  urinaryGroup.add(kidneysGroup);

  // Ureters & Urinary Bladder
  const bladderGroup = new THREE.Group();
  const ureterMat = makeOrganMat('#DCB092', 0.44, 0.16);
  const ureters = buildSymmetricPair((sign) => {
    const yOffset = sign < 0 ? -0.010 : 0.004;
    const uPts = [
      new THREE.Vector3(sign * 0.044, 1.052 + yOffset, -0.032),
      new THREE.Vector3(sign * 0.038, 0.960, -0.018),
      new THREE.Vector3(sign * 0.026, 0.892, 0.012),
      new THREE.Vector3(sign * 0.014, 0.864, 0.034),
    ];
    return new THREE.Mesh(createTaperedTube(uPts, 0.0026, 18, 6, true), ureterMat);
  });
  bladderGroup.add(ureters);

  const bladderGeo = new THREE.SphereGeometry(0.026, 18, 14);
  bladderGeo.scale(1.06, 0.88, 0.96);
  const bladder = new THREE.Mesh(bladderGeo, makeOrganMat('#D69878', 0.36, 0.28));
  bladder.position.set(0, 0.860, 0.042);
  bladderGroup.add(bladder);
  tagAnatomyPart(bladderGroup, 'ureters_bladder', 'urinary');
  urinaryGroup.add(bladderGroup);

  // =========================================================================
  // 7. REPRODUCTIVE SYSTEM (GENDER-SPECIFIC)
  // =========================================================================
  const reproGroup = new THREE.Group();
  reproGroup.name = 'system_reproductive';

  if (props.gender === 'male') {
    // Prostate gland inferior to bladder neck
    const prostateGeo = new THREE.SphereGeometry(0.016, 16, 12);
    prostateGeo.scale(1.08, 0.88, 0.96);
    const prostate = new THREE.Mesh(prostateGeo, makeOrganMat('#C67988', 0.38, 0.26));
    prostate.position.set(0, 0.825, 0.038);
    tagAnatomyPart(prostate, 'prostate', 'reproductive');
    reproGroup.add(prostate);

    // Testes & spermatic cords
    const testesGroup = buildSymmetricPair((sign) => {
      const g = new THREE.Group();
      const tGeo = new THREE.SphereGeometry(0.014, 14, 12);
      tGeo.scale(0.84, 1.18, 0.90);
      const testis = new THREE.Mesh(tGeo, makeOrganMat('#D99CA7', 0.40, 0.22));
      testis.position.set(sign * 0.016, 0.766, 0.046);
      g.add(testis);

      const cordPts = [
        new THREE.Vector3(sign * 0.016, 0.778, 0.044),
        new THREE.Vector3(sign * 0.034, 0.822, 0.048),
        new THREE.Vector3(sign * 0.022, 0.848, 0.036),
        new THREE.Vector3(sign * 0.008, 0.828, 0.034),
      ];
      g.add(new THREE.Mesh(createTaperedTube(cordPts, 0.0024, 12, 6, true), makeOrganMat('#DFB1B9')));
      return g;
    });
    tagAnatomyPart(testesGroup, 'testes', 'reproductive');
    reproGroup.add(testesGroup);
  } else {
    // Female Uterus (pear-shaped behind & above bladder)
    const uterusGeo = createEllipticalLoft(
      [
        { y: 0.842, rx: 0.009, rz: 0.009, oz: 0.010 }, // cervix
        { y: 0.865, rx: 0.015, rz: 0.014, oz: 0.016 }, // lower body
        { y: 0.892, rx: 0.024, rz: 0.020, oz: 0.022 }, // fundus
        { y: 0.906, rx: 0.018, rz: 0.014, oz: 0.024 },
        { y: 0.910, rx: 0.003, rz: 0.003, oz: 0.024 },
      ],
      18,
      2,
    );
    const uterus = new THREE.Mesh(uterusGeo, makeOrganMat('#CC6A80', 0.36, 0.28));
    tagAnatomyPart(uterus, 'uterus', 'reproductive');
    reproGroup.add(uterus);

    // Ovaries & Fallopian Tubes
    const ovariesGroup = buildSymmetricPair((sign) => {
      const g = new THREE.Group();
      const tubePts = [
        new THREE.Vector3(sign * 0.018, 0.896, 0.022),
        new THREE.Vector3(sign * 0.044, 0.906, 0.018),
        new THREE.Vector3(sign * 0.062, 0.898, 0.014),
        new THREE.Vector3(sign * 0.064, 0.888, 0.016),
      ];
      g.add(new THREE.Mesh(createTaperedTube(tubePts, 0.0032, 14, 6, true), makeOrganMat('#DC8B9D')));

      const ovGeo = new THREE.SphereGeometry(0.011, 14, 12);
      ovGeo.scale(1.18, 0.82, 0.84);
      const ovary = new THREE.Mesh(ovGeo, makeOrganMat('#E5A6B5', 0.36, 0.30));
      ovary.position.set(sign * 0.056, 0.885, 0.016);
      g.add(ovary);
      return g;
    });
    tagAnatomyPart(ovariesGroup, 'ovaries', 'reproductive');
    reproGroup.add(ovariesGroup);

    // Mammary Glands (lobulated glandular clusters anterior to female pectorals)
    const mammaryGroup = buildSymmetricPair((sign) => {
      const g = new THREE.Group();
      const mamMat = makeOrganMat('#DF9FA8', 0.44, 0.20);
      const mainCluster = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), mamMat);
      mainCluster.scale.set(1.0, 0.92, 0.62);
      mainCluster.position.set(sign * 0.068, 1.288, 0.095);
      g.add(mainCluster);

      // Lobule accents
      for (let i = 0; i < 6; i += 1) {
        const ang = (i / 6) * Math.PI * 2;
        const lob = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), mamMat);
        lob.position.set(
          sign * 0.068 + Math.cos(ang) * 0.022,
          1.288 + Math.sin(ang) * 0.020,
          0.104,
        );
        g.add(lob);
      }
      return g;
    });
    tagAnatomyPart(mammaryGroup, 'mammary_glands', 'reproductive');
    reproGroup.add(mammaryGroup);
  }

  return {
    cardiovascular: cardioGroup,
    respiratory: respGroup,
    digestive: digestiveGroup,
    nervous: nervousGroup,
    endocrine: endocrineGroup,
    urinary: urinaryGroup,
    reproductive: reproGroup,
    animatedTargets: {
      heart: heartGroup,
      rightLung: rightLungGroup,
      leftLung: leftLungGroup,
      stomach,
    },
    flowCurves: {
      arteries: arterialFlowCurves,
      veins: venousFlowCurves,
      nerves: nerveFlowCurves,
    },
  };
}
