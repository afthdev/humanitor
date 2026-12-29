import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ANATOMY_PART_MAP } from '../data/anatomyParts';
import type {
  CameraViewId,
  Gender,
  PhysiologyMode,
  ProjectedCallout,
  SystemId,
  SystemVisibilityMap,
  Vec3Tuple,
} from '../types/anatomy';
import { buildMuscularSystem } from './builders/buildMuscles';
import { buildAllOrganSystems } from './builders/buildOrgans';
import { buildSkeletonSystem } from './builders/buildSkeleton';
import { buildSkinSystem, type SkinAnimTargets } from './builders/buildSkin';
import { getGenderProportions } from './geometryUtils';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';

export interface SceneVisualState {
  gender: Gender;
  visibility: SystemVisibilityMap;
  skinOpacity: number;
  muscleOpacity: number;
  selectedPartId: string | null;
  highlightedPartIds: string[];
  isolatedPartId: string | null;
  livingMotion: boolean;
  physiologyMode: PhysiologyMode;
  theme: 'light' | 'dark';
}

export interface SceneCallbacks {
  onSelectPart: (partId: string | null) => void;
  onHoverPart: (partId: string | null) => void;
  onCalloutUpdate: (callout: ProjectedCallout | null) => void;
}

interface StoredMaterialBaseline {
  emissive: THREE.Color;
  emissiveIntensity: number;
  baseOpacity: number;
  baseTransparent: boolean;
  baseDepthWrite: boolean;
}

interface FlowParticleSpec {
  curveIndex: number;
  phaseOffset: number;
  speedScale: number;
  radiusScale: number;
}

interface FlowSystemBundle {
  mesh: THREE.InstancedMesh;
  curves: THREE.CatmullRomCurve3[];
  particles: FlowParticleSpec[];
  baseRadius: number;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 0.90, 3.16);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.85, 0);
const UP_AXIS = new THREE.Vector3(0, 1, 0);

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Natural asymmetric respiratory waveform:
 * smooth raised-cosine inspiration (0 -> 0.42), gentle apical inflection,
 * and relaxed passive exponential-cosine expiration (0.42 -> 1.0).
 */
function evalBreathWave(phase: number): number {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.42) {
    return 0.5 - 0.5 * Math.cos((p / 0.42) * Math.PI);
  }
  const exT = (p - 0.42) / 0.58;
  return Math.pow(0.5 + 0.5 * Math.cos(exT * Math.PI), 1.28);
}

export class HumanSceneController {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private pmrem: THREE.PMREMGenerator;
  private envRenderTarget: THREE.WebGLRenderTarget;
  private textures: ProceduralTextureSet;

  private humanRoot: THREE.Group | null = null;
  private systemGroups = new Map<SystemId, THREE.Group>();
  private partMeshes = new Map<string, THREE.Mesh[]>();
  private materialBaselines = new WeakMap<THREE.Material, StoredMaterialBaseline>();

  private animatedTargets: {
    heart?: THREE.Object3D;
    heartVentricles?: THREE.Object3D;
    heartAtria?: THREE.Object3D;
    aorticArch?: THREE.Object3D;
    rightLung?: THREE.Object3D;
    leftLung?: THREE.Object3D;
    liver?: THREE.Object3D;
    liverBaseY?: number;
    stomach?: THREE.Object3D;
    stomachBaseY?: number;
    smallIntestine?: THREE.Object3D;
    smallIntestineBaseY?: number;
    largeIntestine?: THREE.Object3D;
    largeIntestineBaseY?: number;
    diaphragm?: THREE.Object3D;
    ribcage?: THREE.Object3D;
    sternum?: THREE.Object3D;
    skin?: SkinAnimTargets;
  } = {};

  // Live tangent-aligned hemodynamic & neural pulse streams
  private flowGroup: THREE.Group | null = null;
  private arterialFlow: FlowSystemBundle | null = null;
  private venousFlow: FlowSystemBundle | null = null;
  private pulmonaryFlow: FlowSystemBundle | null = null;
  private nerveFlow: FlowSystemBundle | null = null;
  private tempDummy = new THREE.Object3D();
  private tempVec = new THREE.Vector3();
  private tempTangent = new THREE.Vector3();
  private tempQuat = new THREE.Quaternion();
  private tempColor = new THREE.Color();

  // Studio pedestal & contact shadow
  private pedestalGroup: THREE.Group;
  private floorDisc: THREE.Mesh;
  private floorRingOuter: THREE.Mesh;
  private floorRingInner: THREE.Mesh;
  private floorTicks: THREE.LineSegments;
  private shadowPlane: THREE.Mesh;

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private hoveredPartId: string | null = null;

  private state: SceneVisualState;
  private currentBuiltGender: Gender | null = null;
  private prefersReducedMotion = false;
  private motionMediaQuery: MediaQueryList | null = null;

  // Phase-continuous physiological simulation state (zero jumps on mode switch!)
  private livingBlend = 1;
  private smoothHeartHz = 1.2;
  private smoothRespHz = 0.233;
  private smoothBreathDepth = 1.0;
  private smoothBloodSpeed = 0.26;
  private smoothNerveSpeed = 0.44;
  private heartPhase = 0;
  private respPhase = 0;
  private digestPhase = 0;
  private arterialFlowPhase = 0;
  private venousFlowPhase = 0;
  private pulmonaryFlowPhase = 0;
  private nerveFlowPhase = 0;
  private ambientTime = 0;

  // Natural asymmetric eye blinking
  private nextBlinkAt = 2.6;
  private blinkDuration = 0.26;

  // Smooth camera transition state
  private cameraTransition: {
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endTarget: THREE.Vector3;
    elapsed: number;
    duration: number;
  } | null = null;

  private rafId = 0;
  private clock = new THREE.Clock();
  private resizeObserver: ResizeObserver;
  private disposed = false;

  constructor(
    container: HTMLElement,
    initialState: SceneVisualState,
    callbacks: SceneCallbacks,
  ) {
    this.container = container;
    this.state = { ...initialState };
    this.callbacks = callbacks;

    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.motionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.prefersReducedMotion = this.motionMediaQuery.matches;
      this.motionMediaQuery.addEventListener('change', this.handleMotionPrefChange);
    }

    const isActiveInit = initialState.physiologyMode === 'active';
    this.livingBlend = initialState.livingMotion && !this.prefersReducedMotion ? 1 : 0;
    this.smoothHeartHz = isActiveInit ? 1.97 : 1.2;
    this.smoothRespHz = isActiveInit ? 0.4 : 0.233;
    this.smoothBreathDepth = isActiveInit ? 1.45 : 1.0;
    this.smoothBloodSpeed = isActiveInit ? 0.48 : 0.26;
    this.smoothNerveSpeed = isActiveInit ? 0.78 : 0.44;

    // 1. Renderer with soft shadows & ACES filmic tone mapping
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // 2. Scene & neutral PBR studio environment
    this.scene = new THREE.Scene();
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.62;

    // 3. Camera & damped OrbitControls
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(35, width / height, 0.08, 25);
    this.camera.position.copy(DEFAULT_CAMERA_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 0.36;
    this.controls.maxDistance = 4.6;
    this.controls.maxPolarAngle = Math.PI * 0.92;
    this.controls.minPolarAngle = Math.PI * 0.06;
    this.controls.panSpeed = 0.7;
    this.controls.rotateSpeed = 0.8;
    this.controls.addEventListener('start', this.handleUserOrbitStart);
    this.controls.update();

    // 4. Sculpted Medical-Atlas 4-Point Studio Lighting Rig
    const hemi = new THREE.HemisphereLight('#FFFDF9', '#B9C7D8', 0.92);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF8EE', 1.92);
    keyLight.position.set(2.1, 3.1, 2.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 9;
    keyLight.shadow.camera.left = -1.1;
    keyLight.shadow.camera.right = 1.1;
    keyLight.shadow.camera.top = 2.1;
    keyLight.shadow.camera.bottom = -0.3;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 4;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#CFE3FC', 0.80);
    fillLight.position.set(-2.6, 1.8, 1.6);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#FFE4C9', 1.05);
    rimLight.position.set(0.3, 2.3, -2.8);
    this.scene.add(rimLight);

    const bounceLight = new THREE.DirectionalLight('#F2D5C4', 0.36);
    bounceLight.position.set(0, -1.5, 1.3);
    this.scene.add(bounceLight);

    // 5. Architectural Studio Measurement Pedestal + Soft Contact Shadow Plane
    this.pedestalGroup = new THREE.Group();

    const discGeo = new THREE.CircleGeometry(0.46, 64);
    discGeo.rotateX(-Math.PI / 2);
    const discMat = new THREE.MeshBasicMaterial({
      color: '#D6D0C4',
      transparent: true,
      opacity: 0.28,
    });
    this.floorDisc = new THREE.Mesh(discGeo, discMat);
    this.floorDisc.position.y = 0.001;
    this.pedestalGroup.add(this.floorDisc);

    const shadowGeo = new THREE.CircleGeometry(0.64, 48);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.16 });
    this.shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowPlane.position.y = 0.002;
    this.shadowPlane.receiveShadow = true;
    this.pedestalGroup.add(this.shadowPlane);

    const outerRingGeo = new THREE.RingGeometry(0.455, 0.466, 72);
    outerRingGeo.rotateX(-Math.PI / 2);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: '#9C9488',
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });
    this.floorRingOuter = new THREE.Mesh(outerRingGeo, outerRingMat);
    this.floorRingOuter.position.y = 0.003;
    this.pedestalGroup.add(this.floorRingOuter);

    const innerRingGeo = new THREE.RingGeometry(0.32, 0.326, 64);
    innerRingGeo.rotateX(-Math.PI / 2);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: '#9C9488',
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    this.floorRingInner = new THREE.Mesh(innerRingGeo, innerRingMat);
    this.floorRingInner.position.y = 0.003;
    this.pedestalGroup.add(this.floorRingInner);

    const tickVerts: number[] = [];
    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * Math.PI * 2;
      const major = i % 9 === 0;
      const r0 = major ? 0.42 : 0.438;
      const r1 = 0.456;
      tickVerts.push(Math.cos(a) * r0, 0.0035, Math.sin(a) * r0);
      tickVerts.push(Math.cos(a) * r1, 0.0035, Math.sin(a) * r1);
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickVerts, 3));
    const tickMat = new THREE.LineBasicMaterial({
      color: '#9C9488',
      transparent: true,
      opacity: 0.45,
    });
    this.floorTicks = new THREE.LineSegments(tickGeo, tickMat);
    this.pedestalGroup.add(this.floorTicks);

    this.scene.add(this.pedestalGroup);

    // 6. Procedural PBR textures & initial human build
    this.textures = createProceduralTextures();
    this.rebuildHumanModel(initialState.gender);
    this.applyState(initialState, true);

    // 7. Events & ResizeObserver
    this.handleResize();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('pointerleave', this.handlePointerLeave);

    this.clock.start();
    this.animate();
  }

  private handleMotionPrefChange = (e: MediaQueryListEvent) => {
    this.prefersReducedMotion = e.matches;
  };

  private handleUserOrbitStart = () => {
    this.cameraTransition = null;
  };

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private disposeGroupResources(group: THREE.Object3D) {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          obj.geometry.dispose();
          disposedGeos.add(obj.geometry);
        }
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && !disposedMats.has(m)) {
            m.dispose();
            disposedMats.add(m);
          }
        }
      }
    });
  }

  /**
   * Builds a tangent-aligned elongated luminous droplet stream (capsule streaks)
   * for velvety hemodynamic blood flow & neural action-potential waves.
   */
  private buildFlowBundle(
    curves: THREE.CatmullRomCurve3[],
    particlesPerCurve: number,
    colorHex: string,
    emissiveHex: string,
    radius: number,
    streakLength: number,
  ): FlowSystemBundle | null {
    if (curves.length === 0) return null;
    const total = curves.length * particlesPerCurve;
    const geo = new THREE.CapsuleGeometry(radius, streakLength, 4, 8);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      emissive: new THREE.Color(emissiveHex),
      emissiveIntensity: 1.05,
      roughness: 0.16,
      metalness: 0.04,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, total);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.raycast = () => {};

    const particles: FlowParticleSpec[] = [];
    for (let c = 0; c < curves.length; c += 1) {
      for (let p = 0; p < particlesPerCurve; p += 1) {
        particles.push({
          curveIndex: c,
          phaseOffset: (p / particlesPerCurve + c * 0.13) % 1,
          speedScale: 0.92 + ((c * 7 + p * 3) % 5) * 0.04,
          radiusScale: 0.86 + ((c * 5 + p * 11) % 4) * 0.09,
        });
      }
    }

    return { mesh, curves, particles, baseRadius: radius };
  }

  private rebuildHumanModel(gender: Gender) {
    if (this.humanRoot) {
      this.scene.remove(this.humanRoot);
      this.disposeGroupResources(this.humanRoot);
      this.humanRoot = null;
    }
    if (this.flowGroup) {
      this.scene.remove(this.flowGroup);
      this.disposeGroupResources(this.flowGroup);
      this.flowGroup = null;
      this.arterialFlow = null;
      this.venousFlow = null;
      this.pulmonaryFlow = null;
      this.nerveFlow = null;
    }

    this.systemGroups.clear();
    this.partMeshes.clear();
    this.animatedTargets = {};

    const root = new THREE.Group();
    root.name = `human_${gender}`;
    const props = getGenderProportions(gender);

    const skin = buildSkinSystem(props, this.state.skinOpacity, this.textures);
    const skeleton = buildSkeletonSystem(props, this.textures);
    const muscles = buildMuscularSystem(props, this.textures, this.state.muscleOpacity);
    const organs = buildAllOrganSystems(props, this.textures);

    const groups: [SystemId, THREE.Group][] = [
      ['integumentary', skin],
      ['skeletal', skeleton],
      ['muscular', muscles],
      ['cardiovascular', organs.cardiovascular],
      ['respiratory', organs.respiratory],
      ['digestive', organs.digestive],
      ['nervous', organs.nervous],
      ['endocrine', organs.endocrine],
      ['urinary', organs.urinary],
      ['reproductive', organs.reproductive],
    ];

    for (const [sysId, group] of groups) {
      this.systemGroups.set(sysId, group);
      root.add(group);
    }

    const diaphragmObj = muscles.getObjectByName('diaphragm_part') ?? undefined;
    const ribcageObj = skeleton.getObjectByName('ribcage_breath_pivot') ?? undefined;
    const sternumObj = skeleton.getObjectByName('sternum_breath_target') ?? undefined;
    const skinAnim = skin.userData.animTargets as SkinAnimTargets | undefined;

    this.animatedTargets = {
      heart: organs.animatedTargets.heart,
      heartVentricles: organs.animatedTargets.heartVentricles,
      heartAtria: organs.animatedTargets.heartAtria,
      aorticArch: organs.animatedTargets.aorticArch,
      rightLung: organs.animatedTargets.rightLung,
      leftLung: organs.animatedTargets.leftLung,
      liver: organs.animatedTargets.liver,
      liverBaseY: organs.animatedTargets.liver.position.y,
      stomach: organs.animatedTargets.stomach,
      stomachBaseY: organs.animatedTargets.stomach.position.y,
      smallIntestine: organs.animatedTargets.smallIntestine,
      smallIntestineBaseY: organs.animatedTargets.smallIntestine.position.y,
      largeIntestine: organs.animatedTargets.largeIntestine,
      largeIntestineBaseY: organs.animatedTargets.largeIntestine.position.y,
      diaphragm: diaphragmObj,
      ribcage: ribcageObj,
      sternum: sternumObj,
      skin: skinAnim,
    };

    // Build silky streamlined blood flow & bio-electric nerve impulse bundles
    const flows = new THREE.Group();
    flows.name = 'physiological_flows';
    this.arterialFlow = this.buildFlowBundle(
      organs.flowCurves.arteries,
      9,
      '#FF7589',
      '#E11D48',
      0.0034,
      0.011,
    );
    this.venousFlow = this.buildFlowBundle(
      organs.flowCurves.veins,
      8,
      '#6EC1FF',
      '#1D6FB8',
      0.0031,
      0.010,
    );
    this.pulmonaryFlow = this.buildFlowBundle(
      organs.flowCurves.pulmonary,
      5,
      '#B48CFF',
      '#7C3AED',
      0.0028,
      0.008,
    );
    this.nerveFlow = this.buildFlowBundle(
      organs.flowCurves.nerves,
      8,
      '#FFF3AE',
      '#F59E0B',
      0.0028,
      0.014,
    );

    if (this.arterialFlow) flows.add(this.arterialFlow.mesh);
    if (this.venousFlow) flows.add(this.venousFlow.mesh);
    if (this.pulmonaryFlow) flows.add(this.pulmonaryFlow.mesh);
    if (this.nerveFlow) flows.add(this.nerveFlow.mesh);
    this.flowGroup = flows;
    this.scene.add(flows);

    // Clone materials keyed by (partId + skinDetail) so translucent detail fades & highlights stay isolated!
    const partMaterialCache = new Map<string, Map<THREE.Material, THREE.Material>>();
    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const partId = obj.userData.partId as string | undefined;
      if (!partId) return;

      const cacheKey = obj.userData.isSkinDetail ? `${partId}__detail` : partId;
      let matMap = partMaterialCache.get(cacheKey);
      if (!matMap) {
        matMap = new Map();
        partMaterialCache.set(cacheKey, matMap);
      }

      const origMat = obj.material as THREE.Material;
      let cloned = matMap.get(origMat);
      if (!cloned) {
        cloned = origMat.clone();
        matMap.set(origMat, cloned);
        const std = cloned as THREE.MeshStandardMaterial;
        this.materialBaselines.set(cloned, {
          emissive: std.emissive ? std.emissive.clone() : new THREE.Color('#000000'),
          emissiveIntensity: std.emissiveIntensity ?? 0,
          baseOpacity: cloned.opacity,
          baseTransparent: cloned.transparent,
          baseDepthWrite: cloned.depthWrite,
        });
      }
      obj.material = cloned;

      const list = this.partMeshes.get(partId) ?? [];
      list.push(obj);
      this.partMeshes.set(partId, list);
    });

    const usedMats = new Set<THREE.Material>();
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.Material) {
        usedMats.add(obj.material);
      }
    });
    for (const matMap of partMaterialCache.values()) {
      for (const orig of matMap.keys()) {
        if (!usedMats.has(orig)) orig.dispose();
      }
    }

    this.humanRoot = root;
    this.currentBuiltGender = gender;
    this.scene.add(root);
  }

  public applyState(nextState: SceneVisualState, immediate = false) {
    const genderChanged = this.currentBuiltGender !== nextState.gender;
    this.state = {
      ...nextState,
      visibility: { ...nextState.visibility },
      highlightedPartIds: [...nextState.highlightedPartIds],
    };

    if (genderChanged) {
      this.rebuildHumanModel(nextState.gender);
    }

    const discMat = this.floorDisc.material as THREE.MeshBasicMaterial;
    const outerMat = this.floorRingOuter.material as THREE.MeshBasicMaterial;
    const innerMat = this.floorRingInner.material as THREE.MeshBasicMaterial;
    const tickMat = this.floorTicks.material as THREE.LineBasicMaterial;
    const shadowMat = this.shadowPlane.material as THREE.ShadowMaterial;

    if (nextState.theme === 'dark') {
      discMat.color.set('#1C212B');
      discMat.opacity = 0.52;
      outerMat.color.set('#475569');
      outerMat.opacity = 0.52;
      innerMat.color.set('#334155');
      innerMat.opacity = 0.35;
      tickMat.color.set('#64748B');
      shadowMat.opacity = 0.35;
      this.scene.environmentIntensity = 0.54;
    } else {
      discMat.color.set('#DFD9CC');
      discMat.opacity = 0.3;
      outerMat.color.set('#A59C8E');
      outerMat.opacity = 0.44;
      innerMat.color.set('#B8B0A3');
      innerMat.opacity = 0.28;
      tickMat.color.set('#968D80');
      shadowMat.opacity = 0.14;
      this.scene.environmentIntensity = 0.62;
    }

    for (const [sysId, group] of this.systemGroups.entries()) {
      const visible = Boolean(this.state.visibility[sysId]);
      if (sysId === 'integumentary') {
        group.visible = visible && this.state.skinOpacity > 0.01;
      } else if (sysId === 'muscular') {
        group.visible = visible && this.state.muscleOpacity > 0.01;
      } else {
        group.visible = visible;
      }
    }

    this.syncFlowVisibility();
    this.updatePartMaterials(this.clock.elapsedTime, immediate || genderChanged ? 0 : 0.016);
  }

  private syncFlowVisibility() {
    const hasMotion = this.livingBlend > 0.02 && !this.prefersReducedMotion;
    const hasOpaqueSkin =
      this.state.visibility.integumentary && this.state.skinOpacity > 0.80;
    const isolated = this.state.isolatedPartId;

    const showCardioFlow =
      hasMotion &&
      this.state.visibility.cardiovascular &&
      !hasOpaqueSkin &&
      (!isolated ||
        isolated === 'heart' ||
        isolated === 'aorta_arteries' ||
        isolated === 'vena_cava_veins' ||
        isolated === 'pulmonary_vessels');

    const showNerveFlow =
      hasMotion &&
      this.state.visibility.nervous &&
      !hasOpaqueSkin &&
      (!isolated ||
        isolated === 'cerebrum' ||
        isolated === 'spinal_cord' ||
        isolated === 'brachial_nerves' ||
        isolated === 'sciatic_nerves');

    if (this.arterialFlow) this.arterialFlow.mesh.visible = showCardioFlow;
    if (this.venousFlow) this.venousFlow.mesh.visible = showCardioFlow;
    if (this.pulmonaryFlow) this.pulmonaryFlow.mesh.visible = showCardioFlow;
    if (this.nerveFlow) this.nerveFlow.mesh.visible = showNerveFlow;
  }

  private updatePartMaterials(elapsedSec: number, delta: number) {
    const {
      selectedPartId,
      highlightedPartIds,
      isolatedPartId,
      skinOpacity,
      muscleOpacity,
    } = this.state;

    const highlightedSet = new Set(highlightedPartIds);
    const hasSymptomFocus = highlightedSet.size > 0;
    const hasVisibleViscera =
      this.state.visibility.cardiovascular ||
      this.state.visibility.respiratory ||
      this.state.visibility.digestive;
    const hasVisibleBrain = this.state.visibility.nervous;
    const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 3.6);
    const dampLambda = 11;
    const snap = delta <= 0;

    // Avoid mutating the same shared cloned material multiple times in one frame
    const visitedMats = new Set<THREE.Material>();

    for (const [partId, meshes] of this.partMeshes.entries()) {
      const isSelected = partId === selectedPartId;
      const isSymptomHit = highlightedSet.has(partId);
      const isHovered = partId === this.hoveredPartId;
      const isIsolatedTarget = isolatedPartId === partId;
      const isDimmedByIsolation = isolatedPartId !== null && !isIsolatedTarget;

      for (const mesh of meshes) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (visitedMats.has(mat)) continue;
        visitedMats.add(mat);

        const sysId = mesh.userData.systemId as SystemId;
        const isSkinDetail = Boolean(mesh.userData.isSkinDetail);
        const base = this.materialBaselines.get(mat);
        if (!base) continue;

        let targetOpacity = base.baseOpacity;
        if (sysId === 'integumentary') {
          const shellTarget = hasSymptomFocus ? Math.min(skinOpacity, 0.14) : skinOpacity;
          // Hair, eyebrows, lips, lashes & navel fade out cleanly in translucent views so skull & organs stay crisp!
          targetOpacity = isSkinDetail
            ? Math.pow(Math.max(0, shellTarget), 2.8)
            : shellTarget;
        } else if (sysId === 'muscular' && partId === 'diaphragm') {
          targetOpacity =
            hasVisibleViscera && !isSelected && !isSymptomHit && muscleOpacity < 0.85
              ? 0.42
              : base.baseOpacity;
        } else if (sysId === 'muscular' && partId !== 'diaphragm') {
          // In Full Body cutaway views where internal organs are active, make anterior torso wall
          // (pectorals, abs) softly translucent so lungs, heart, liver & intestines shine through like Ref Image 1!
          const isAnteriorTorsoWall =
            partId === 'pectorals' || partId === 'rectus_abdominis';
          if (hasSymptomFocus && !isSymptomHit && !isSelected) {
            targetOpacity = Math.min(muscleOpacity, 0.16);
          } else if (isAnteriorTorsoWall && hasVisibleViscera && !isSelected && muscleOpacity < 0.85) {
            targetOpacity = Math.min(muscleOpacity * 0.28, 0.18);
          } else {
            targetOpacity = muscleOpacity;
          }
        } else if (partId === 'cranium' && hasVisibleBrain && !isSelected && !isSymptomHit) {
          // Gently reveal the 3D convoluted cerebral cortex inside the cranial vault when Nervous system is active!
          targetOpacity = 0.42;
        } else if (partId === 'eyes_optic' && skinOpacity < 0.65 && !isSelected && !isSymptomHit) {
          targetOpacity = 0.58;
        }

        if (isDimmedByIsolation) {
          targetOpacity = Math.min(targetOpacity, 0.08);
        } else if (isSelected || isSymptomHit) {
          if (sysId === 'integumentary') {
            const boost = Math.max(skinOpacity, 0.56);
            targetOpacity = isSkinDetail ? Math.pow(boost, 2.2) : boost;
          } else {
            targetOpacity = Math.max(targetOpacity, base.baseOpacity);
          }
        }

        const nextOpacity = snap
          ? targetOpacity
          : THREE.MathUtils.damp(mat.opacity, targetOpacity, dampLambda, delta);

        mat.opacity = nextOpacity;
        mat.transparent = nextOpacity < 0.985;
        mat.depthWrite = nextOpacity >= 0.84;

        let targetEmissiveIntensity = base.emissiveIntensity;
        if (isSelected) {
          this.tempColor.set('#1E6B52');
          targetEmissiveIntensity = 0.26 + pulse * 0.18;
        } else if (isSymptomHit) {
          this.tempColor.set('#E11D48');
          targetEmissiveIntensity = 0.28 + pulse * 0.24;
        } else if (isHovered && !isDimmedByIsolation) {
          this.tempColor.set('#38BDF8');
          targetEmissiveIntensity = 0.18;
        } else {
          this.tempColor.copy(base.emissive);
        }

        if (snap) {
          mat.emissive.copy(this.tempColor);
          mat.emissiveIntensity = targetEmissiveIntensity;
        } else {
          mat.emissive.lerp(this.tempColor, 1 - Math.exp(-delta * dampLambda));
          mat.emissiveIntensity = THREE.MathUtils.damp(
            mat.emissiveIntensity,
            targetEmissiveIntensity,
            dampLambda,
            delta,
          );
        }
      }
    }
  }

  public focusOnPoint(target: Vec3Tuple, offset: Vec3Tuple, duration = 0.62) {
    const endTarget = new THREE.Vector3(target[0], target[1], target[2]);
    const endPos = new THREE.Vector3(
      target[0] + offset[0],
      target[1] + offset[1],
      target[2] + offset[2],
    );
    this.cameraTransition = {
      startPos: this.camera.position.clone(),
      endPos,
      startTarget: this.controls.target.clone(),
      endTarget,
      elapsed: 0,
      duration,
    };
  }

  public setCameraView(view: CameraViewId) {
    const target: Vec3Tuple = [0, 0.85, 0];
    switch (view) {
      case 'front':
        this.focusOnPoint(target, [0, 0.05, 3.16]);
        break;
      case 'back':
        this.focusOnPoint(target, [0, 0.05, -3.16]);
        break;
      case 'left':
        this.focusOnPoint(target, [3.16, 0.05, 0]);
        break;
      case 'right':
        this.focusOnPoint(target, [-3.16, 0.05, 0]);
        break;
      case 'reset':
      default:
        this.focusOnPoint(target, [0, 0.05, 3.16]);
        break;
    }
  }

  private pickPartAtEvent(event: PointerEvent): string | null {
    if (!this.humanRoot) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    this.pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const visibleRoots: THREE.Object3D[] = [];
    for (const group of this.systemGroups.values()) {
      if (group.visible) visibleRoots.push(group);
    }

    const hits = this.raycaster.intersectObjects(visibleRoots, true);
    if (hits.length === 0) return null;

    const skinIsTranslucent = this.state.skinOpacity < 0.65;
    let fallbackSkinPart: string | null = null;

    for (const hit of hits) {
      const partId = hit.object.userData.partId as string | undefined;
      const sysId = hit.object.userData.systemId as SystemId | undefined;
      if (!partId || !sysId) continue;

      if (this.state.isolatedPartId && partId !== this.state.isolatedPartId) {
        continue;
      }

      if (sysId === 'integumentary' && skinIsTranslucent) {
        if (!fallbackSkinPart) fallbackSkinPart = partId;
        continue;
      }
      return partId;
    }

    return fallbackSkinPart;
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (e.buttons !== 0) return;
    const picked = this.pickPartAtEvent(e);
    if (picked !== this.hoveredPartId) {
      this.hoveredPartId = picked;
      this.renderer.domElement.style.cursor = picked ? 'pointer' : 'grab';
      this.callbacks.onHoverPart(picked);
    }
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    const picked = this.pickPartAtEvent(e);
    if (picked) {
      this.callbacks.onSelectPart(picked);
    }
  };

  private handlePointerLeave = () => {
    if (this.hoveredPartId !== null) {
      this.hoveredPartId = null;
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onHoverPart(null);
    }
  };

  private projectActiveCallout() {
    const focusPartId =
      this.state.selectedPartId ??
      (this.state.highlightedPartIds.length > 0 ? this.state.highlightedPartIds[0] : null);

    if (!focusPartId) {
      this.callbacks.onCalloutUpdate(null);
      return;
    }

    const part = ANATOMY_PART_MAP[focusPartId];
    if (!part) {
      this.callbacks.onCalloutUpdate(null);
      return;
    }

    const world = new THREE.Vector3(...part.calloutAnchor);
    const projected = world.clone().project(this.camera);
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const visible =
      projected.z >= -1 &&
      projected.z <= 1 &&
      projected.x >= -1.05 &&
      projected.x <= 1.05 &&
      projected.y >= -1.05 &&
      projected.y <= 1.05;

    this.callbacks.onCalloutUpdate({
      partId: part.id,
      name: part.name,
      latinName: part.latinName,
      color: part.color,
      x: (projected.x * 0.5 + 0.5) * width,
      y: (-projected.y * 0.5 + 0.5) * height,
      visible,
    });
  }

  /**
   * Updates tangent-aligned elongated flow droplets along each vascular/nerve spline
   * using phase-integrated positions and smoothstep endpoint fade (zero snapping or popping!).
   */
  private updateFlowBundle(
    bundle: FlowSystemBundle | null,
    accumulatedPhase: number,
    pulseBoost: number,
    blend: number,
  ) {
    if (!bundle || !bundle.mesh.visible) return;
    const { mesh, curves, particles } = bundle;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    mat.opacity = 0.88 * blend;

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      const curve = curves[p.curveIndex];
      const t = (((accumulatedPhase * p.speedScale + p.phaseOffset) % 1) + 1) % 1;

      curve.getPointAt(t, this.tempVec);
      curve.getTangentAt(t, this.tempTangent).normalize();
      this.tempQuat.setFromUnitVectors(UP_AXIS, this.tempTangent);

      // Silky cubic fade-in & fade-out at vessel ends
      const endFade = smoothstep(0, 0.12, t) * smoothstep(1, 0.88, t);
      const radial = p.radiusScale * (0.45 + 0.58 * endFade) * (1 + pulseBoost * 0.28) * blend;
      const stretch = radial * (1 + pulseBoost * 0.36);

      this.tempDummy.position.copy(this.tempVec);
      this.tempDummy.quaternion.copy(this.tempQuat);
      this.tempDummy.scale.set(radial, stretch, radial);
      this.tempDummy.updateMatrix();
      mesh.setMatrixAt(i, this.tempDummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  private animate = () => {
    if (this.disposed) return;
    this.rafId = window.requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // 1. Quintic smootherstep camera focus interpolation
    if (this.cameraTransition) {
      this.cameraTransition.elapsed += delta;
      const rawT = Math.min(this.cameraTransition.elapsed / this.cameraTransition.duration, 1);
      const ease = rawT * rawT * rawT * (rawT * (rawT * 6 - 15) + 10);
      this.camera.position.lerpVectors(
        this.cameraTransition.startPos,
        this.cameraTransition.endPos,
        ease,
      );
      this.controls.target.lerpVectors(
        this.cameraTransition.startTarget,
        this.cameraTransition.endTarget,
        ease,
      );
      if (rawT >= 1) {
        this.cameraTransition = null;
      }
    }

    // 2. Smoothly damped physiological parameters & continuous phase accumulators
    const shouldAnimate = this.state.livingMotion && !this.prefersReducedMotion;
    const isActiveMode = this.state.physiologyMode === 'active';

    this.livingBlend = THREE.MathUtils.damp(this.livingBlend, shouldAnimate ? 1 : 0, 4.5, delta);
    this.smoothHeartHz = THREE.MathUtils.damp(this.smoothHeartHz, isActiveMode ? 1.97 : 1.2, 2.4, delta);
    this.smoothRespHz = THREE.MathUtils.damp(this.smoothRespHz, isActiveMode ? 0.40 : 0.233, 2.0, delta);
    this.smoothBreathDepth = THREE.MathUtils.damp(
      this.smoothBreathDepth,
      isActiveMode ? 1.45 : 1.0,
      2.4,
      delta,
    );
    this.smoothBloodSpeed = THREE.MathUtils.damp(
      this.smoothBloodSpeed,
      isActiveMode ? 0.48 : 0.26,
      2.6,
      delta,
    );
    this.smoothNerveSpeed = THREE.MathUtils.damp(
      this.smoothNerveSpeed,
      isActiveMode ? 0.78 : 0.44,
      2.6,
      delta,
    );

    const b = this.livingBlend;
    this.syncFlowVisibility();

    if (b > 0.001) {
      // Advance continuous phases (zero discontinuities!)
      this.heartPhase = (this.heartPhase + delta * this.smoothHeartHz * b) % 1000;
      this.respPhase = (this.respPhase + delta * this.smoothRespHz * b) % 1000;
      this.digestPhase += delta * (isActiveMode ? 1.15 : 0.78) * b;
      this.ambientTime += delta * b;

      // --- A. Authentic Wiggers-Inspired Cardiac Cycle ---
      const hc = this.heartPhase % 1;
      const atrialKick = Math.exp(-Math.pow((hc - 0.06) / 0.036, 2));
      const systole = Math.exp(-Math.pow((hc - 0.17) / 0.056, 2));
      const dicrotic = 0.46 * Math.exp(-Math.pow((hc - 0.34) / 0.064, 2));
      const aorticWave = Math.exp(-Math.pow((hc - 0.23) / 0.072, 2));
      const cardiacPulse = (systole + dicrotic) * b;
      const activeAmp = 0.85 + (this.smoothHeartHz - 1.2) * 0.45;

      if (this.animatedTargets.heart) {
        const hs = 1 + cardiacPulse * 0.036 * activeAmp;
        this.animatedTargets.heart.scale.set(hs, 1 + cardiacPulse * 0.024 * activeAmp, hs);
      }
      if (this.animatedTargets.heartVentricles) {
        // Ventricular torsional squeeze & subtle apex lift during systole
        const sq = systole * 0.048 * activeAmp * b;
        this.animatedTargets.heartVentricles.scale.set(1 - sq, 1 - sq * 0.45, 1 - sq * 0.85);
        this.animatedTargets.heartVentricles.rotation.z = systole * 0.026 * b;
        this.animatedTargets.heartVentricles.rotation.y = -systole * 0.032 * b;
      }
      if (this.animatedTargets.heartAtria) {
        const aq = atrialKick * 0.052 * activeAmp * b;
        this.animatedTargets.heartAtria.scale.set(1 - aq, 1 - aq * 0.6, 1 - aq);
      }
      if (this.animatedTargets.aorticArch) {
        const aw = aorticWave * 0.038 * activeAmp * b;
        this.animatedTargets.aorticArch.scale.set(1 + aw, 1 + aw * 0.5, 1 + aw);
      }

      // --- B. Smooth Asymmetric Cascading Respiratory Cycle ---
      const depth = this.smoothBreathDepth * b;
      const diaphragmWave = evalBreathWave(this.respPhase + 0.045); // diaphragm leads!
      const breathWave = evalBreathWave(this.respPhase);
      const ribWave = evalBreathWave(this.respPhase - 0.02); // chest wall follows smoothly!

      // Bilateral organic lung inflation
      const lungX = 1 + breathWave * 0.044 * depth;
      const lungY = 1 + breathWave * 0.028 * depth;
      const lungZ = 1 + breathWave * 0.050 * depth;
      this.animatedTargets.rightLung?.scale.set(lungX, lungY, lungZ);
      this.animatedTargets.leftLung?.scale.set(lungX, lungY, lungZ);

      // Thoracic diaphragm descends & flattens ahead of peak inspiration
      if (this.animatedTargets.diaphragm) {
        this.animatedTargets.diaphragm.position.y = -diaphragmWave * 0.015 * depth;
        this.animatedTargets.diaphragm.scale.set(
          1 + diaphragmWave * 0.024 * depth,
          1 - diaphragmWave * 0.13 * depth,
          1 + diaphragmWave * 0.024 * depth,
        );
      }

      // Ribcage bucket-handle & sternum pump-handle expansion
      if (this.animatedTargets.ribcage) {
        this.animatedTargets.ribcage.scale.set(
          1 + ribWave * 0.018 * depth,
          1 + ribWave * 0.011 * depth,
          1 + ribWave * 0.026 * depth,
        );
        this.animatedTargets.ribcage.rotation.x = -ribWave * 0.022 * depth;
      }
      if (this.animatedTargets.sternum) {
        this.animatedTargets.sternum.position.y = ribWave * 0.004 * depth;
        this.animatedTargets.sternum.position.z = ribWave * 0.005 * depth;
      }

      // --- C. Smooth Living Visceral Coupling & Digestive Peristalsis ---
      // Liver descends gently beneath right hemidiaphragm on each inhale!
      if (this.animatedTargets.liver && this.animatedTargets.liverBaseY !== undefined) {
        this.animatedTargets.liver.position.y =
          this.animatedTargets.liverBaseY - diaphragmWave * 0.0075 * depth;
        this.animatedTargets.liver.rotation.z = -diaphragmWave * 0.012 * depth;
      }

      // Stomach churning peristalsis + subtle diaphragmatic glide
      if (this.animatedTargets.stomach && this.animatedTargets.stomachBaseY !== undefined) {
        const p1 = Math.sin(this.digestPhase) * 0.018 * b;
        const p2 = Math.cos(this.digestPhase * 0.72) * 0.014 * b;
        this.animatedTargets.stomach.position.y =
          this.animatedTargets.stomachBaseY - diaphragmWave * 0.005 * depth;
        this.animatedTargets.stomach.scale.set(1 + p1, 1 - p1 * 0.5 + p2 * 0.4, 1 + p2);
        this.animatedTargets.stomach.rotation.z = p2 * 0.9;
      }

      // Small & large intestine living motility wave
      if (
        this.animatedTargets.smallIntestine &&
        this.animatedTargets.smallIntestineBaseY !== undefined
      ) {
        const mot = Math.sin(this.digestPhase * 0.85 + 1.1) * 0.012 * b;
        const mot2 = Math.cos(this.digestPhase * 0.62) * 0.010 * b;
        this.animatedTargets.smallIntestine.position.y =
          this.animatedTargets.smallIntestineBaseY - diaphragmWave * 0.0032 * depth;
        this.animatedTargets.smallIntestine.scale.set(1 + mot, 1 - mot * 0.5, 1 + mot2);
      }

      if (
        this.animatedTargets.largeIntestine &&
        this.animatedTargets.largeIntestineBaseY !== undefined
      ) {
        const col = Math.sin(this.digestPhase * 0.58 + 2.4) * 0.008 * b;
        this.animatedTargets.largeIntestine.position.y =
          this.animatedTargets.largeIntestineBaseY - diaphragmWave * 0.003 * depth;
        this.animatedTargets.largeIntestine.scale.set(1 + col, 1 - col * 0.35, 1 + col * 0.8);
      }

      // --- D. Outer Body Breathing, Living Posture Micro-Sway & Asymmetric Blinking ---
      const skinAnim = this.animatedTargets.skin;
      if (skinAnim) {
        skinAnim.torsoGroup.scale.set(
          1 + ribWave * 0.012 * depth,
          1 + ribWave * 0.005 * depth,
          1 + ribWave * 0.020 * depth,
        );

        const at = this.ambientTime;
        skinAnim.headGroup.rotation.x =
          (ribWave - 0.5) * 0.016 * depth + Math.sin(at * 0.42) * 0.007 * b;
        skinAnim.headGroup.rotation.y = Math.sin(at * 0.31) * 0.022 * b;
        skinAnim.headGroup.rotation.z = Math.sin(at * 0.25) * 0.009 * b;

        const armSway = ribWave * 0.014 * depth;
        skinAnim.leftArmGroup.rotation.z = armSway;
        skinAnim.rightArmGroup.rotation.z = -armSway;

        // Asymmetric natural blink (snappy close 35%, gentle relaxed open 65%)
        let blinkAmount = 0;
        if (elapsed >= this.nextBlinkAt) {
          const dtBlink = elapsed - this.nextBlinkAt;
          if (dtBlink <= this.blinkDuration) {
            const u = dtBlink / this.blinkDuration;
            blinkAmount =
              u < 0.35
                ? Math.sin((u / 0.35) * Math.PI * 0.5)
                : Math.cos(((u - 0.35) / 0.65) * Math.PI * 0.5);
          } else {
            const pseudo = Math.abs(Math.sin(elapsed * 12.9898) * 43758.5453) % 1;
            this.nextBlinkAt = elapsed + 3.0 + pseudo * 2.4;
          }
        }
        const lidAngle = blinkAmount * 0.88 * b;
        skinAnim.leftUpperEyelid.rotation.x = lidAngle;
        skinAnim.rightUpperEyelid.rotation.x = lidAngle;
      }

      // --- E. Pulsatile Hemodynamic & Bioelectric Streamline Flows ---
      // Arterial surge accelerates smoothly on systolic ejection (Windkessel effect!)
      const arterialVelocity = this.smoothBloodSpeed * (0.68 + 0.92 * aorticWave);
      // Venous return accelerates gently during inspiration as intrathoracic pressure drops!
      const venousVelocity = this.smoothBloodSpeed * 0.68 * (0.88 + 0.24 * breathWave);
      const pulmonaryVelocity = this.smoothBloodSpeed * 0.84 * (0.76 + 0.58 * systole);

      this.arterialFlowPhase = (this.arterialFlowPhase + delta * arterialVelocity * b) % 1000;
      this.venousFlowPhase = (this.venousFlowPhase + delta * venousVelocity * b) % 1000;
      this.pulmonaryFlowPhase = (this.pulmonaryFlowPhase + delta * pulmonaryVelocity * b) % 1000;
      this.nerveFlowPhase = (this.nerveFlowPhase + delta * this.smoothNerveSpeed * b) % 1000;

      this.updateFlowBundle(this.arterialFlow, this.arterialFlowPhase, aorticWave, b);
      this.updateFlowBundle(this.venousFlow, this.venousFlowPhase, breathWave * 0.25, b);
      this.updateFlowBundle(this.pulmonaryFlow, this.pulmonaryFlowPhase, systole * 0.6, b);
      this.updateFlowBundle(this.nerveFlow, this.nerveFlowPhase, 0.22, b);
    }

    // 3. Smoothly damped material opacities & highlight glow
    this.updatePartMaterials(elapsed, delta);

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.projectActiveCallout();
  };

  public dispose() {
    this.disposed = true;
    window.cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.motionMediaQuery?.removeEventListener('change', this.handleMotionPrefChange);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('pointerleave', this.handlePointerLeave);

    this.controls.removeEventListener('start', this.handleUserOrbitStart);
    this.controls.dispose();

    if (this.humanRoot) {
      this.disposeGroupResources(this.humanRoot);
    }
    if (this.flowGroup) {
      this.disposeGroupResources(this.flowGroup);
    }
    this.disposeGroupResources(this.pedestalGroup);
    this.textures.dispose();
    this.envRenderTarget.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();

    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
