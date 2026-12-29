import * as THREE from 'three';
import {
  buildSymmetricPair,
  createEllipticalLoft,
  createTaperedTube,
  sculptGeometry,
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
    heartVentricles: THREE.Object3D;
    heartAtria: THREE.Object3D;
    aorticArch: THREE.Object3D;
    rightLung: THREE.Object3D;
    leftLung: THREE.Object3D;
    liver: THREE.Object3D;
    stomach: THREE.Object3D;
    smallIntestine: THREE.Object3D;
    largeIntestine: THREE.Object3D;
  };
  flowCurves: {
    arteries: THREE.CatmullRomCurve3[];
    veins: THREE.CatmullRomCurve3[];
    pulmonary: THREE.CatmullRomCurve3[];
    nerves: THREE.CatmullRomCurve3[];
  };
}

export function buildAllOrganSystems(
  props: GenderProportions,
  textures: ProceduralTextureSet,
): OrganSystemsResult {
  const makeOrganMat = (
    hex: string,
    roughness = 0.34,
    clearcoat = 0.34,
    map: THREE.Texture | null = null,
    bumpMap: THREE.Texture | null = textures.organBump,
    bumpScale = 0.0036,
  ) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hex),
      map,
      roughness,
      metalness: 0.02,
      clearcoat,
      clearcoatRoughness: 0.28,
      sheen: 0.22,
      sheenColor: new THREE.Color('#FFD6CC'),
      bumpMap,
      bumpScale,
    });

  // =========================================================================
  // 1. CARDIOVASCULAR SYSTEM (SCULPTED HEART + CORONARIES + ARTERIAL & VENOUS TREES)
  // =========================================================================
  const cardioGroup = new THREE.Group();
  cardioGroup.name = 'system_cardiovascular';

  const heartGroup = new THREE.Group();
  heartGroup.position.set(0.020, 1.292, 0.030);

  const heartMat = makeOrganMat('#B8283A', 0.28, 0.44);
  const fatPadMat = makeOrganMat('#E5BE76', 0.40, 0.32);
  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#D92D42'),
    roughness: 0.30,
    metalness: 0.04,
    clearcoat: 0.34,
    clearcoatRoughness: 0.26,
  });
  const veinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2767A6'),
    roughness: 0.32,
    metalness: 0.04,
    clearcoat: 0.28,
    clearcoatRoughness: 0.28,
  });

  // Separate ventricular & atrial animation sub-groups for authentic Wiggers cardiac cycle!
  const heartVentricles = new THREE.Group();
  heartVentricles.name = 'heart_ventricles';

  const ventricleGeo = createEllipticalLoft(
    [
      { y: -0.058, rx: 0.008, rz: 0.008, ox: 0.022, oz: 0.018 }, // left ventricular apex
      { y: -0.036, rx: 0.028, rz: 0.026, ox: 0.013, oz: 0.012 },
      { y: -0.004, rx: 0.041, rz: 0.035, ox: 0.002, oz: 0.004 },
      { y: 0.026, rx: 0.039, rz: 0.032, ox: -0.006, oz: -0.002 },
      { y: 0.046, rx: 0.024, rz: 0.022, ox: -0.010, oz: -0.004 },
    ],
    26,
    3,
  );
  // Subtle anterior interventricular groove sculpting
  sculptGeometry(ventricleGeo, (x, y, z, out) => {
    if (z > 0.01 && y < 0.025) {
      const sulcusDist = Math.abs(x - (0.004 - y * 0.32));
      const indent = Math.exp(-Math.pow(sulcusDist / 0.009, 2)) * 0.0032;
      out.z -= indent;
    }
  });
  heartVentricles.add(new THREE.Mesh(ventricleGeo, heartMat));

  // Epicardial fat cushion along interventricular sulcus (real heart detail!)
  const epicardialPts = [
    new THREE.Vector3(-0.005, 0.032, 0.027),
    new THREE.Vector3(0.004, 0.006, 0.035),
    new THREE.Vector3(0.014, -0.024, 0.030),
    new THREE.Vector3(0.020, -0.048, 0.021),
  ];
  heartVentricles.add(
    new THREE.Mesh(createTaperedTube(epicardialPts, (t) => 0.0048 * (1 - t * 0.45), 14, 8, true), fatPadMat),
  );

  // Branching Left Anterior Descending (LAD) coronary artery & Great Cardiac Vein
  const ladPts = [
    new THREE.Vector3(-0.003, 0.034, 0.028),
    new THREE.Vector3(0.006, 0.008, 0.037),
    new THREE.Vector3(0.016, -0.022, 0.032),
    new THREE.Vector3(0.021, -0.050, 0.022),
  ];
  heartVentricles.add(new THREE.Mesh(createTaperedTube(ladPts, (t) => 0.0024 * (1 - t * 0.4), 14, 6, true), arteryMat));

  const diagBranchPts = [
    new THREE.Vector3(0.006, 0.008, 0.037),
    new THREE.Vector3(0.026, -0.006, 0.028),
    new THREE.Vector3(0.036, -0.022, 0.014),
  ];
  heartVentricles.add(new THREE.Mesh(createTaperedTube(diagBranchPts, 0.0015, 10, 6, true), arteryMat));

  const cardiacVeinPts = [
    new THREE.Vector3(0.018, -0.042, 0.024),
    new THREE.Vector3(0.002, 0.006, 0.036),
    new THREE.Vector3(-0.008, 0.028, 0.026),
  ];
  heartVentricles.add(new THREE.Mesh(createTaperedTube(cardiacVeinPts, 0.0017, 12, 6, true), veinMat));
  heartGroup.add(heartVentricles);

  // Atria sub-group (contracts gently right before ventricles!)
  const heartAtria = new THREE.Group();
  heartAtria.name = 'heart_atria';

  const rightAtrium = new THREE.Mesh(
    new THREE.SphereGeometry(0.023, 16, 12),
    makeOrganMat('#A42438', 0.30, 0.38),
  );
  rightAtrium.scale.set(0.95, 1.08, 0.92);
  rightAtrium.position.set(-0.022, 0.025, 0.002);
  heartAtria.add(rightAtrium);

  const leftAtrium = new THREE.Mesh(
    new THREE.SphereGeometry(0.021, 16, 12),
    makeOrganMat('#C43045', 0.30, 0.38),
  );
  leftAtrium.position.set(0.018, 0.028, -0.012);
  heartAtria.add(leftAtrium);
  heartGroup.add(heartAtria);

  // Pulmonary trunk arching cleanly over heart base
  const pulmPts = [
    new THREE.Vector3(-0.008, 0.024, 0.022),
    new THREE.Vector3(0.002, 0.056, 0.014),
    new THREE.Vector3(0.034, 0.058, -0.002),
  ];
  heartGroup.add(new THREE.Mesh(createTaperedTube(pulmPts, 0.0084, 14, 10, true), veinMat));

  tagAnatomyPart(heartGroup, 'heart', 'cardiovascular');
  cardioGroup.add(heartGroup);

  // Flow spline collectors
  const arterialFlowCurves: THREE.CatmullRomCurve3[] = [];
  const venousFlowCurves: THREE.CatmullRomCurve3[] = [];
  const pulmonaryFlowCurves: THREE.CatmullRomCurve3[] = [];
  const nerveFlowCurves: THREE.CatmullRomCurve3[] = [];

  // PULMONARY ARTERIES & VEINS
  const pulmonaryGroup = new THREE.Group();
  const pulmArtMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#4A68B0'),
    roughness: 0.32,
    metalness: 0.04,
    clearcoat: 0.28,
  });

  const rPulmArtPts = [
    new THREE.Vector3(0.018, 1.346, 0.028),
    new THREE.Vector3(-0.022, 1.344, 0.018),
    new THREE.Vector3(-0.068, 1.330, 0.010),
  ];
  const lPulmArtPts = [
    new THREE.Vector3(0.022, 1.348, 0.026),
    new THREE.Vector3(0.058, 1.344, 0.016),
    new THREE.Vector3(0.078, 1.334, 0.010),
  ];
  pulmonaryFlowCurves.push(
    new THREE.CatmullRomCurve3(rPulmArtPts),
    new THREE.CatmullRomCurve3(lPulmArtPts),
  );
  pulmonaryGroup.add(
    new THREE.Mesh(createTaperedTube(rPulmArtPts, 0.0064, 12, 8, true), pulmArtMat),
    new THREE.Mesh(createTaperedTube(lPulmArtPts, 0.0062, 12, 8, true), pulmArtMat),
  );

  const rPulmVeinPts = [
    new THREE.Vector3(-0.066, 1.308, 0.010),
    new THREE.Vector3(-0.018, 1.314, 0.014),
    new THREE.Vector3(0.032, 1.318, 0.016),
  ];
  const lPulmVeinPts = [
    new THREE.Vector3(0.076, 1.312, 0.010),
    new THREE.Vector3(0.048, 1.318, 0.014),
  ];
  pulmonaryFlowCurves.push(
    new THREE.CatmullRomCurve3(rPulmVeinPts),
    new THREE.CatmullRomCurve3(lPulmVeinPts),
  );
  pulmonaryGroup.add(
    new THREE.Mesh(createTaperedTube(rPulmVeinPts, 0.0052, 12, 8, true), arteryMat),
    new THREE.Mesh(createTaperedTube(lPulmVeinPts, 0.0052, 10, 8, true), arteryMat),
  );
  tagAnatomyPart(pulmonaryGroup, 'pulmonary_vessels', 'cardiovascular');
  cardioGroup.add(pulmonaryGroup);

  // AORTA & SYSTEMIC ARTERIAL TREE (with pulsing aortic arch group!)
  const arteriesGroup = new THREE.Group();
  const aorticArchGroup = new THREE.Group();
  aorticArchGroup.position.set(0.012, 1.356, 0.010);

  const archLocalPts = [
    new THREE.Vector3(0.004, -0.030, 0.018),
    new THREE.Vector3(-0.004, 0.016, 0.010),
    new THREE.Vector3(0.002, 0.024, -0.016),
    new THREE.Vector3(0.000, -0.036, -0.032),
  ];
  aorticArchGroup.add(
    new THREE.Mesh(createTaperedTube(archLocalPts, 0.0108, 22, 12, true), arteryMat),
  );
  arteriesGroup.add(aorticArchGroup);

  // Full aorta flow curve & descending aorta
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
    new THREE.Mesh(
      createTaperedTube(aortaPts.slice(3), (t) => 0.0098 - t * 0.0018, 24, 10, true),
      arteryMat,
    ),
  );

  const sx = props.shoulderHalfW;
  const tx = props.thighSpacing;

  const pairedArteries = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    // Carotid ascending into cranium
    const carotidPts = [
      new THREE.Vector3(sign * 0.010, 1.378, 0.010),
      new THREE.Vector3(sign * 0.024, 1.475, 0.012),
      new THREE.Vector3(sign * 0.028, 1.595, 0.008),
    ];
    arterialFlowCurves.push(new THREE.CatmullRomCurve3(carotidPts));
    g.add(
      new THREE.Mesh(createTaperedTube(carotidPts, (t) => 0.0044 - t * 0.0012, 14, 8, true), arteryMat),
    );

    // Subclavian -> Brachial -> Radial/Ulnar forearm artery (aligned to natural arm pose!)
    const armArtPts = [
      new THREE.Vector3(sign * 0.014, 1.376, 0.004),
      new THREE.Vector3(sign * (sx * 0.62), 1.404, 0.006),
      new THREE.Vector3(sign * (sx + 0.010), 1.362, 0.004),
      new THREE.Vector3(sign * (sx + 0.044), 1.190, 0.004),
      new THREE.Vector3(sign * (sx + 0.080), 0.995, 0.010),
      new THREE.Vector3(sign * (sx + 0.104), 0.856, 0.020),
    ];
    arterialFlowCurves.push(new THREE.CatmullRomCurve3(armArtPts));
    g.add(
      new THREE.Mesh(createTaperedTube(armArtPts, (t) => 0.0046 - t * 0.0024, 24, 8, true), arteryMat),
    );

    // Common iliac -> Femoral -> Tibial artery
    const legArtPts = [
      new THREE.Vector3(0.004, 0.985, -0.012),
      new THREE.Vector3(sign * 0.055, 0.900, 0.006),
      new THREE.Vector3(sign * (tx * 0.88), 0.810, 0.020),
      new THREE.Vector3(sign * (tx * 0.92), 0.620, 0.014),
      new THREE.Vector3(sign * (tx * 0.94), 0.440, -0.002),
      new THREE.Vector3(sign * (tx * 0.93), 0.240, -0.002),
      new THREE.Vector3(sign * (tx * 0.94), 0.080, 0.008),
    ];
    arterialFlowCurves.push(new THREE.CatmullRomCurve3(legArtPts));
    g.add(
      new THREE.Mesh(createTaperedTube(legArtPts, (t) => 0.0062 - t * 0.0036, 28, 8, true), arteryMat),
    );

    // Renal artery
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
    const jugPts = [
      new THREE.Vector3(-0.024, 1.396, 0.014),
      new THREE.Vector3(sign * 0.033, 1.472, 0.014),
      new THREE.Vector3(sign * 0.035, 1.592, 0.004),
    ];
    venousFlowCurves.push(new THREE.CatmullRomCurve3([...jugPts].reverse()));
    g.add(
      new THREE.Mesh(createTaperedTube(jugPts, (t) => 0.0048 - t * 0.0012, 14, 8, true), veinMat),
    );

    const armVeinPts = [
      new THREE.Vector3(-0.024, 1.392, 0.014),
      new THREE.Vector3(sign * (sx * 0.60), 1.396, 0.014),
      new THREE.Vector3(sign * (sx + 0.018), 1.350, 0.010),
      new THREE.Vector3(sign * (sx + 0.052), 1.185, 0.010),
      new THREE.Vector3(sign * (sx + 0.088), 0.992, 0.016),
      new THREE.Vector3(sign * (sx + 0.110), 0.858, 0.024),
    ];
    venousFlowCurves.push(new THREE.CatmullRomCurve3([...armVeinPts].reverse()));
    g.add(
      new THREE.Mesh(createTaperedTube(armVeinPts, (t) => 0.0044 - t * 0.0022, 24, 8, true), veinMat),
    );

    const legVeinPts = [
      new THREE.Vector3(-0.018, 0.975, -0.012),
      new THREE.Vector3(sign * 0.045, 0.892, 0.010),
      new THREE.Vector3(sign * (tx * 0.80), 0.802, 0.024),
      new THREE.Vector3(sign * (tx * 0.84), 0.615, 0.018),
      new THREE.Vector3(sign * (tx * 0.87), 0.435, 0.004),
      new THREE.Vector3(sign * (tx * 0.87), 0.235, 0.004),
      new THREE.Vector3(sign * (tx * 0.89), 0.082, 0.010),
    ];
    venousFlowCurves.push(new THREE.CatmullRomCurve3([...legVeinPts].reverse()));
    g.add(
      new THREE.Mesh(createTaperedTube(legVeinPts, (t) => 0.0058 - t * 0.0034, 28, 8, true), veinMat),
    );
    return g;
  });
  veinsGroup.add(pairedVeins);
  tagAnatomyPart(veinsGroup, 'vena_cava_veins', 'cardiovascular');
  cardioGroup.add(veinsGroup);

  // =========================================================================
  // 2. RESPIRATORY SYSTEM (LARYNX/TRACHEA + LOBULATED SCULPTED LUNGS + BRONCHI)
  // =========================================================================
  const respGroup = new THREE.Group();
  respGroup.name = 'system_respiratory';

  const airwayGroup = new THREE.Group();
  const tracheaMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#C4D9E6'),
    roughness: 0.38,
    metalness: 0.03,
    clearcoat: 0.22,
  });

  const larynxGeo = new THREE.CylinderGeometry(0.014, 0.012, 0.030, 14);
  larynxGeo.scale(1.0, 1.0, props.gender === 'male' ? 1.24 : 0.96);
  const larynx = new THREE.Mesh(larynxGeo, tracheaMat);
  larynx.position.set(0, 1.500, 0.025);
  airwayGroup.add(larynx);

  const tracheaShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.115, 16), tracheaMat);
  tracheaShaft.position.set(0, 1.430, 0.020);
  airwayGroup.add(tracheaShaft);

  for (let i = 0; i < 10; i += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.0112, 0.0018, 6, 18),
      makeOrganMat('#DCEAF2', 0.36, 0.16),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 1.482 - i * 0.011, 0.020);
    airwayGroup.add(ring);
  }

  const rBronchus = createTaperedTube(
    [
      new THREE.Vector3(0, 1.374, 0.020),
      new THREE.Vector3(-0.034, 1.350, 0.014),
      new THREE.Vector3(-0.060, 1.334, 0.010),
    ],
    0.0072,
    12,
    8,
    true,
  );
  const lBronchus = createTaperedTube(
    [
      new THREE.Vector3(0, 1.374, 0.020),
      new THREE.Vector3(0.038, 1.352, 0.014),
      new THREE.Vector3(0.064, 1.336, 0.010),
    ],
    0.0068,
    12,
    8,
    true,
  );
  airwayGroup.add(new THREE.Mesh(rBronchus, tracheaMat), new THREE.Mesh(lBronchus, tracheaMat));
  tagAnatomyPart(airwayGroup, 'larynx_trachea', 'respiratory');
  respGroup.add(airwayGroup);

  const lungScaleX = props.chestW / 0.172;
  const lungScaleZ = props.chestD / 0.114;
  const lungMat = makeOrganMat('#F4D4D8', 0.38, 0.28, textures.lungAlbedo, textures.organBump, 0.0038);

  // Right Lung (-X, 3 lobes with sculpted horizontal & oblique interlobar fissures!)
  const rightLungGroup = new THREE.Group();
  rightLungGroup.position.set(-0.072 * lungScaleX, 1.306, 0.008);
  const rightLungGeo = createEllipticalLoft(
    [
      { y: -0.095, rx: 0.053 * lungScaleX, rz: 0.058 * lungScaleZ, ox: -0.004 },
      { y: -0.050, rx: 0.060 * lungScaleX, rz: 0.063 * lungScaleZ, ox: -0.002 },
      { y: 0.010, rx: 0.055 * lungScaleX, rz: 0.059 * lungScaleZ, ox: 0.002 },
      { y: 0.066, rx: 0.043 * lungScaleX, rz: 0.045 * lungScaleZ, ox: 0.010 },
      { y: 0.106, rx: 0.019 * lungScaleX, rz: 0.020 * lungScaleZ, ox: 0.016 },
      { y: 0.116, rx: 0.003, rz: 0.003, ox: 0.018 },
    ],
    28,
    4,
  );
  sculptGeometry(rightLungGeo, (x, y, z, out) => {
    // Oblique fissure sweeping downward-anteriorly
    const obDist = Math.abs(y - (-0.015 - z * 0.72));
    const obIndent = Math.exp(-Math.pow(obDist / 0.010, 2)) * 0.0038;
    // Horizontal fissure on anterior right lung
    const horDist = z > 0 ? Math.abs(y - 0.018) : 1;
    const horIndent = Math.exp(-Math.pow(horDist / 0.009, 2)) * 0.0032;
    const scale = 1 - (obIndent + horIndent) * 14;
    out.x = x * scale;
    out.z = z * scale;
  });
  rightLungGroup.add(new THREE.Mesh(rightLungGeo, lungMat));
  tagAnatomyPart(rightLungGroup, 'right_lung', 'respiratory');
  respGroup.add(rightLungGroup);

  // Left Lung (+X, 2 lobes with oblique fissure & sculpted cardiac notch)
  const leftLungGroup = new THREE.Group();
  leftLungGroup.position.set(0.074 * lungScaleX, 1.309, 0.008);
  const leftLungGeo = createEllipticalLoft(
    [
      { y: -0.102, rx: 0.047 * lungScaleX, rz: 0.056 * lungScaleZ, ox: 0.008 },
      {
        y: -0.045,
        rx: 0.053 * lungScaleX,
        rz: 0.060 * lungScaleZ,
        ox: 0.008,
        shape: (a) => ({
          sx: Math.cos(a) < -0.2 ? 0.66 : 1.0,
          sz: 1.0,
        }),
      },
      { y: 0.012, rx: 0.051 * lungScaleX, rz: 0.057 * lungScaleZ, ox: 0.002 },
      { y: 0.068, rx: 0.041 * lungScaleX, rz: 0.044 * lungScaleZ, ox: -0.008 },
      { y: 0.106, rx: 0.018 * lungScaleX, rz: 0.019 * lungScaleZ, ox: -0.014 },
      { y: 0.115, rx: 0.003, rz: 0.003, ox: -0.016 },
    ],
    28,
    4,
  );
  sculptGeometry(leftLungGeo, (x, y, z, out) => {
    const obDist = Math.abs(y - (-0.010 - z * 0.78));
    const obIndent = Math.exp(-Math.pow(obDist / 0.010, 2)) * 0.0040;
    const scale = 1 - obIndent * 14;
    out.x = x * scale;
    out.z = z * scale;
  });
  leftLungGroup.add(new THREE.Mesh(leftLungGeo, lungMat));
  tagAnatomyPart(leftLungGroup, 'left_lung', 'respiratory');
  respGroup.add(leftLungGroup);

  // Nasal Cavity & Paranasal Sinuses
  const sinusGroup = new THREE.Group();
  const sinusMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#8AC4E8'),
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.25,
    transparent: true,
    opacity: 0.88,
  });
  const nasalCavity = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 12), sinusMat);
  nasalCavity.scale.set(0.75, 1.35, 1.45);
  nasalCavity.position.set(0, 1.628, 0.056);
  sinusGroup.add(nasalCavity);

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
  // 3. DIGESTIVE SYSTEM (REALISTIC WEDGE LIVER, J-STOMACH, RICH COILED INTESTINES!)
  // =========================================================================
  const digestiveGroup = new THREE.Group();
  digestiveGroup.name = 'system_digestive';

  // Sculpted Upper & Lower Dental Arches with Individual Tooth Crowns (Ref Image 1!)
  const teethGroup = new THREE.Group();
  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FAF6EC'),
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.55,
  });
  for (const rowY of [1.594, 1.584]) {
    const count = 10;
    for (let i = 0; i < count; i += 1) {
      const a = -0.92 + (i / (count - 1)) * 1.84;
      const rX = 0.0235;
      const rZ = 0.021;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.0044, 0.0074, 0.0042), enamelMat);
      tooth.position.set(Math.sin(a) * rX, rowY, 0.053 + Math.cos(a) * rZ);
      tooth.rotation.y = a;
      teethGroup.add(tooth);
    }
  }
  tagAnatomyPart(teethGroup, 'teeth', 'digestive');
  digestiveGroup.add(teethGroup);

  // Oral Cavity, Tongue & Salivary Glands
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

  // Liver (-X upper right quadrant — sculpted wedge with falciform ligament!)
  const liverGroup = new THREE.Group();
  liverGroup.position.set(-0.040, 1.148, 0.036);
  const liverMat = makeOrganMat('#7E2D2F', 0.24, 0.50);

  const rightLobe = new THREE.Mesh(new THREE.SphereGeometry(0.066, 26, 18), liverMat);
  rightLobe.scale.set(1.16, 0.78, 0.88);
  rightLobe.position.set(-0.016, 0.000, -0.004);
  rightLobe.rotation.z = 0.24;
  liverGroup.add(rightLobe);

  const leftLobe = new THREE.Mesh(new THREE.SphereGeometry(0.048, 22, 16), liverMat);
  leftLobe.scale.set(1.42, 0.52, 0.70);
  leftLobe.position.set(0.048, 0.012, 0.010);
  leftLobe.rotation.z = -0.28;
  liverGroup.add(leftLobe);

  // Pale translucent falciform ligament dividing lobes (classic Ref Image 1 detail!)
  const falciform = new THREE.Mesh(
    new THREE.BoxGeometry(0.004, 0.048, 0.026),
    new THREE.MeshStandardMaterial({ color: '#E8DBD0', roughness: 0.4 }),
  );
  falciform.position.set(0.024, 0.008, 0.036);
  falciform.rotation.z = -0.18;
  liverGroup.add(falciform);

  tagAnatomyPart(liverGroup, 'liver', 'digestive');
  digestiveGroup.add(liverGroup);

  // Gallbladder
  const gbGeo = new THREE.SphereGeometry(0.015, 14, 12);
  gbGeo.scale(0.76, 1.35, 0.80);
  const gallbladder = new THREE.Mesh(gbGeo, makeOrganMat('#478A54', 0.26, 0.46));
  gallbladder.position.set(-0.046, 1.094, 0.056);
  gallbladder.rotation.z = -0.42;
  tagAnatomyPart(gallbladder, 'gallbladder', 'digestive');
  digestiveGroup.add(gallbladder);

  // Stomach (+X left upper quadrant, pivoted at centroid for smooth peristaltic wave)
  const stomachGroup = new THREE.Group();
  stomachGroup.position.set(0.048, 1.124, 0.036);
  const stomachPts = [
    new THREE.Vector3(-0.022, 0.034, -0.012), // cardia
    new THREE.Vector3(0.018, 0.040, -0.006),  // fundus dome
    new THREE.Vector3(0.026, -0.008, 0.010),  // greater curvature body
    new THREE.Vector3(-0.004, -0.046, 0.014), // antrum
    new THREE.Vector3(-0.044, -0.038, 0.002), // pylorus -> duodenum
  ];
  const stomachGeo = createTaperedTube(
    stomachPts,
    (t) => 0.013 + Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.026,
    28,
    16,
    true,
  );
  stomachGroup.add(new THREE.Mesh(stomachGeo, makeOrganMat('#DB8274', 0.34, 0.34)));
  tagAnatomyPart(stomachGroup, 'stomach', 'digestive');
  digestiveGroup.add(stomachGroup);

  // Pancreas
  const pancPts = [
    new THREE.Vector3(-0.018, 1.066, 0.016),
    new THREE.Vector3(0.018, 1.074, 0.006),
    new THREE.Vector3(0.066, 1.092, -0.006),
  ];
  const pancreas = new THREE.Mesh(
    createTaperedTube(pancPts, (t) => 0.016 * (1 - t * 0.48), 18, 10, true),
    makeOrganMat('#E2B55A', 0.44, 0.18),
  );
  tagAnatomyPart(pancreas, 'pancreas', 'digestive');
  digestiveGroup.add(pancreas);

  // Small Intestine — Dense, anatomically realistic sinuous jejunum & ileum coils (Ref Image 1 & 2!)
  const smallIntestineGroup = new THREE.Group();
  smallIntestineGroup.position.set(0, 0.972, 0.046);
  const siPts: THREE.Vector3[] = [];
  const rows = 7;
  const colsPerRow = 6;
  for (let row = 0; row < rows; row += 1) {
    const rt = row / (rows - 1);
    const dir = row % 2 === 0 ? 1 : -1;
    const rowWidth = (0.056 - Math.abs(rt - 0.35) * 0.016) * (props.waistW / 0.136);
    const baseY = 0.066 - rt * 0.132;
    for (let c = 0; c < colsPerRow; c += 1) {
      const ct = c / (colsPerRow - 1);
      const x = dir * (-rowWidth + ct * rowWidth * 2);
      const yWave = Math.sin(ct * Math.PI * 2 + row * 1.3) * 0.010;
      const zWave = Math.cos(ct * Math.PI * 2.5 + row * 0.9) * 0.012 + (1 - Math.abs(x) / 0.07) * 0.008;
      siPts.push(new THREE.Vector3(x, baseY + yWave, zWave));
    }
  }
  const smallIntestineMesh = new THREE.Mesh(
    createTaperedTube(
      siPts,
      (t) => 0.0112 + Math.sin(t * Math.PI * 44) * 0.0010,
      200,
      10,
      true,
    ),
    makeOrganMat('#E49B8B', 0.34, 0.34),
  );
  smallIntestineGroup.add(smallIntestineMesh);
  tagAnatomyPart(smallIntestineGroup, 'small_intestine', 'digestive');
  digestiveGroup.add(smallIntestineGroup);

  // Large Intestine — Sculpted haustral colon framing the small intestine (Ref Image 1 & 2!)
  const colonGroup = new THREE.Group();
  colonGroup.position.set(0, 0.975, 0.036);
  const colonMat = makeOrganMat('#C67668', 0.38, 0.28);
  const cw = props.waistW / 0.136;
  const colonPts = [
    new THREE.Vector3(-0.072 * cw, -0.066, 0.002), // cecum
    new THREE.Vector3(-0.084 * cw, 0.008, -0.002), // ascending colon
    new THREE.Vector3(-0.078 * cw, 0.080, 0.006),  // hepatic flexure
    new THREE.Vector3(-0.026 * cw, 0.084, 0.024),  // transverse colon
    new THREE.Vector3(0.032 * cw, 0.088, 0.024),
    new THREE.Vector3(0.084 * cw, 0.096, 0.000),   // splenic flexure
    new THREE.Vector3(0.084 * cw, 0.008, -0.006),  // descending colon
    new THREE.Vector3(0.068 * cw, -0.072, -0.004), // sigmoid
    new THREE.Vector3(0.022 * cw, -0.098, -0.024),
    new THREE.Vector3(0.000, -0.122, -0.048),      // rectum
    new THREE.Vector3(0.000, -0.168, -0.056),
  ];
  colonGroup.add(
    new THREE.Mesh(
      createTaperedTube(
        colonPts,
        (t) => 0.0172 + Math.sin(t * Math.PI * 34) * 0.0034, // bold realistic haustra!
        112,
        12,
        true,
      ),
      colonMat,
    ),
  );

  // Vermiform appendix
  const appendixPts = [
    new THREE.Vector3(-0.072 * cw, -0.078, 0.002),
    new THREE.Vector3(-0.064 * cw, -0.100, 0.006),
    new THREE.Vector3(-0.052 * cw, -0.106, 0.000),
  ];
  colonGroup.add(
    new THREE.Mesh(createTaperedTube(appendixPts, 0.0042, 10, 6, true), makeOrganMat('#BA6858')),
  );
  tagAnatomyPart(colonGroup, 'large_intestine', 'digestive');
  digestiveGroup.add(colonGroup);

  // =========================================================================
  // 4. NERVOUS SYSTEM (3D-SCULPTED CORTICAL BRAIN + SPINAL CORD + PERIPHERAL NERVES)
  // =========================================================================
  const nervousGroup = new THREE.Group();
  nervousGroup.name = 'system_nervous';

  const brainMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F2C2BA'),
    map: textures.brainAlbedo,
    bumpMap: textures.brainBump,
    bumpScale: 0.011,
    roughness: 0.38,
    metalness: 0.02,
    clearcoat: 0.24,
    clearcoatRoughness: 0.36,
  });

  // Cerebrum (distinct left & right hemispheres with 3D gyral/sulcal vertex relief!)
  const cerebrumGroup = buildSymmetricPair((sign) => {
    const hemiGeo = new THREE.SphereGeometry(0.054, 34, 24);
    hemiGeo.scale(0.64, 0.94, 1.24);
    // Real 3D surface gyri & Sylvian fissure relief (Ref Image 1 & 2!)
    sculptGeometry(hemiGeo, (x, y, z, out) => {
      const n1 = Math.sin(x * 165 + y * 140 + z * 110);
      const n2 = Math.cos(y * 190 - z * 155 + x * 90);
      const gyri = (n1 * 0.55 + n2 * 0.45) * 0.0022;
      const len = Math.hypot(x, y, z) || 1;
      // Flatten medial longitudinal fissure plane cleanly
      const isMedial = x * sign < -0.015;
      const factor = isMedial ? 0.2 : 1.0;
      out.x += (x / len) * gyri * factor;
      out.y += (y / len) * gyri * factor;
      out.z += (z / len) * gyri * factor;
    });
    const hemi = new THREE.Mesh(hemiGeo, brainMat);
    hemi.position.set(sign * 0.0265, 1.682, -0.002);
    return hemi;
  });
  tagAnatomyPart(cerebrumGroup, 'cerebrum', 'nervous');
  nervousGroup.add(cerebrumGroup);

  const cerebellumMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DF9B94'),
    map: textures.brainAlbedo,
    roughness: 0.44,
    bumpMap: textures.brainBump,
    bumpScale: 0.007,
    clearcoat: 0.16,
  });
  const cerebellumGroup = buildSymmetricPair((sign) => {
    const cGeo = new THREE.SphereGeometry(0.023, 18, 14);
    cGeo.scale(1.02, 0.78, 0.92);
    const lobe = new THREE.Mesh(cGeo, cerebellumMat);
    lobe.position.set(sign * 0.020, 1.616, -0.044);
    return lobe;
  });
  tagAnatomyPart(cerebellumGroup, 'cerebellum', 'nervous');
  nervousGroup.add(cerebellumGroup);

  const brainstemGroup = new THREE.Group();
  const bsMat = makeOrganMat('#E7B89E', 0.44, 0.16);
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

  const nerveMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#F2C852'),
    emissive: new THREE.Color('#664A0A'),
    emissiveIntensity: 0.18,
    roughness: 0.36,
    metalness: 0.06,
  });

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

  // Brachial Plexus & Arm Nerves (aligned to natural arm pose!)
  const brachialGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const medianPts = [
      new THREE.Vector3(0, 1.465, -0.024),
      new THREE.Vector3(sign * 0.075, 1.435, -0.014),
      new THREE.Vector3(sign * sx, 1.382, -0.010),
      new THREE.Vector3(sign * (sx + 0.042), 1.220, -0.004),
      new THREE.Vector3(sign * (sx + 0.082), 0.995, 0.008),
      new THREE.Vector3(sign * (sx + 0.106), 0.840, 0.022),
    ];
    nerveFlowCurves.push(new THREE.CatmullRomCurve3(medianPts));
    g.add(
      new THREE.Mesh(createTaperedTube(medianPts, (t) => 0.0038 - t * 0.0018, 24, 6, true), nerveMat),
    );

    const ulnarPts = [
      new THREE.Vector3(sign * 0.075, 1.435, -0.014),
      new THREE.Vector3(sign * (sx - 0.004), 1.365, -0.018),
      new THREE.Vector3(sign * (sx + 0.056), 1.112, -0.014),
      new THREE.Vector3(sign * (sx + 0.098), 0.855, 0.012),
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
      new THREE.Vector3(sign * (tx * 0.96), 0.770, -0.028),
      new THREE.Vector3(sign * (tx * 1.00), 0.560, -0.020),
      new THREE.Vector3(sign * (tx * 0.98), 0.440, -0.016),
      new THREE.Vector3(sign * (tx * 0.95), 0.240, -0.014),
      new THREE.Vector3(sign * (tx * 0.94), 0.070, -0.008),
    ];
    nerveFlowCurves.push(new THREE.CatmullRomCurve3(sciPts));
    g.add(
      new THREE.Mesh(createTaperedTube(sciPts, (t) => 0.0052 - t * 0.0028, 28, 8, true), nerveMat),
    );

    const femPts = [
      new THREE.Vector3(0, 1.010, -0.032),
      new THREE.Vector3(sign * 0.064, 0.880, 0.014),
      new THREE.Vector3(sign * (tx * 0.98), 0.675, 0.022),
      new THREE.Vector3(sign * (tx * 0.97), 0.505, 0.018),
    ];
    g.add(new THREE.Mesh(createTaperedTube(femPts, 0.0026, 18, 6, true), nerveMat));
    return g;
  });
  tagAnatomyPart(sciaticGroup, 'sciatic_nerves', 'nervous');
  nervousGroup.add(sciaticGroup);

  // Eyes & Optic Nerves (aligned cleanly with sculpted recessed orbits & eyelids!)
  const eyesGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const eyeX = sign * 0.0265;
    const eyeY = 1.646;
    const eyeZ = 0.0765;

    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.0114, 18, 16),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#F5F2EE'),
        roughness: 0.14,
        clearcoat: 0.85,
        clearcoatRoughness: 0.08,
      }),
    );
    sclera.position.set(eyeX, eyeY, eyeZ);
    g.add(sclera);

    const irisDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.0054, 22),
      new THREE.MeshPhysicalMaterial({
        map: textures.irisMap,
        roughness: 0.12,
        clearcoat: 0.95,
        clearcoatRoughness: 0.05,
      }),
    );
    irisDisc.position.set(eyeX, eyeY, eyeZ + 0.0113);
    g.add(irisDisc);

    const cornea = new THREE.Mesh(
      new THREE.SphereGeometry(0.0056, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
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
    cornea.position.set(eyeX, eyeY, eyeZ + 0.0098);
    g.add(cornea);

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

  // Inner Ears
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E8B468'),
    roughness: 0.36,
    metalness: 0.05,
  });
  const innerEarGroup = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    g.position.set(sign * 0.056, 1.635, -0.014);

    const cochlea = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 12, 10), innerEarMat);
    cochlea.position.set(sign * -0.005, -0.002, 0.005);
    g.add(cochlea);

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
  // 5. ENDOCRINE & LYMPHATIC
  // =========================================================================
  const endocrineGroup = new THREE.Group();
  endocrineGroup.name = 'system_endocrine';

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

  const thymusGroup = buildSymmetricPair((sign) => {
    const tGeo = new THREE.SphereGeometry(0.014, 12, 10);
    tGeo.scale(0.72, 1.45, 0.58);
    const tMesh = new THREE.Mesh(tGeo, makeOrganMat('#D4A06E', 0.44, 0.16));
    tMesh.position.set(sign * 0.010, 1.362, 0.044);
    return tMesh;
  });
  tagAnatomyPart(thymusGroup, 'thymus', 'endocrine');
  endocrineGroup.add(thymusGroup);

  const spleenGeo = new THREE.SphereGeometry(0.028, 16, 12);
  spleenGeo.scale(0.68, 1.24, 0.92);
  const spleen = new THREE.Mesh(spleenGeo, makeOrganMat('#733860', 0.30, 0.36));
  spleen.position.set(0.098, 1.132, -0.006);
  spleen.rotation.z = -0.35;
  tagAnatomyPart(spleen, 'spleen', 'endocrine');
  endocrineGroup.add(spleen);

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

  const lymphGroup = new THREE.Group();
  const lymphMat = makeOrganMat('#67A87A', 0.36, 0.25);
  const lymphTrunkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#77BA8A'),
    roughness: 0.42,
  });
  const ductPts = [
    new THREE.Vector3(0.012, 1.02, -0.014),
    new THREE.Vector3(0.010, 1.24, -0.016),
    new THREE.Vector3(0.022, 1.40, 0.006),
  ];
  lymphGroup.add(new THREE.Mesh(createTaperedTube(ductPts, 0.0024, 16, 6, true), lymphTrunkMat));

  const nodeClusters = buildSymmetricPair((sign) => {
    const g = new THREE.Group();
    const coords: [number, number, number][] = [
      [sign * 0.036, 1.522, 0.012],
      [sign * 0.040, 1.494, 0.008],
      [sign * 0.038, 1.466, 0.006],
      [sign * (props.chestW * 0.88), 1.362, 0.002],
      [sign * (props.chestW * 0.96), 1.342, -0.004],
      [sign * (props.chestW * 0.82), 1.326, 0.008],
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
  // 6. URINARY SYSTEM
  // =========================================================================
  const urinaryGroup = new THREE.Group();
  urinaryGroup.name = 'system_urinary';

  const kidneyMat = makeOrganMat('#8F3841', 0.28, 0.40);
  const kidneysGroup = buildSymmetricPair((sign) => {
    const yOffset = sign < 0 ? -0.010 : 0.004;
    const kPts = [
      new THREE.Vector3(sign * 0.048, 1.084 + yOffset, -0.036),
      new THREE.Vector3(sign * 0.064, 1.056 + yOffset, -0.038),
      new THREE.Vector3(sign * 0.050, 1.026 + yOffset, -0.035),
    ];
    return new THREE.Mesh(
      createTaperedTube(kPts, (t) => 0.0145 + Math.sin(t * Math.PI) * 0.0075, 16, 12, true),
      kidneyMat,
    );
  });
  tagAnatomyPart(kidneysGroup, 'kidneys', 'urinary');
  urinaryGroup.add(kidneysGroup);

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
    const prostateGeo = new THREE.SphereGeometry(0.016, 16, 12);
    prostateGeo.scale(1.08, 0.88, 0.96);
    const prostate = new THREE.Mesh(prostateGeo, makeOrganMat('#C67988', 0.38, 0.26));
    prostate.position.set(0, 0.825, 0.038);
    tagAnatomyPart(prostate, 'prostate', 'reproductive');
    reproGroup.add(prostate);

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
    const uterusGeo = createEllipticalLoft(
      [
        { y: 0.842, rx: 0.009, rz: 0.009, oz: 0.010 },
        { y: 0.865, rx: 0.015, rz: 0.014, oz: 0.016 },
        { y: 0.892, rx: 0.024, rz: 0.020, oz: 0.022 },
        { y: 0.906, rx: 0.018, rz: 0.014, oz: 0.024 },
        { y: 0.910, rx: 0.003, rz: 0.003, oz: 0.024 },
      ],
      18,
      2,
    );
    const uterus = new THREE.Mesh(uterusGeo, makeOrganMat('#CC6A80', 0.36, 0.28));
    tagAnatomyPart(uterus, 'uterus', 'reproductive');
    reproGroup.add(uterus);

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

    const mammaryGroup = buildSymmetricPair((sign) => {
      const g = new THREE.Group();
      const mamMat = makeOrganMat('#DF9FA8', 0.44, 0.20);
      const mainCluster = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), mamMat);
      mainCluster.scale.set(1.0, 0.92, 0.62);
      mainCluster.position.set(sign * 0.068, 1.288, 0.095);
      g.add(mainCluster);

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
      heartVentricles,
      heartAtria,
      aorticArch: aorticArchGroup,
      rightLung: rightLungGroup,
      leftLung: leftLungGroup,
      liver: liverGroup,
      stomach: stomachGroup,
      smallIntestine: smallIntestineGroup,
      largeIntestine: colonGroup,
    },
    flowCurves: {
      arteries: arterialFlowCurves,
      veins: venousFlowCurves,
      pulmonary: pulmonaryFlowCurves,
      nerves: nerveFlowCurves,
    },
  };
}
