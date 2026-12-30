import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ANATOMY_PART_MAP } from '../data/anatomyParts';
import { ALL_SYSTEM_IDS } from '../data/systems';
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
import {
  createAnatomicalMaterial,
  generateWorldBoxUVs,
  GLB_NODE_MAP,
  resolveGlbNodeKey,
  resolveSkinRegionFromHit,
} from './glbAnatomyMapper';
import {
  createProceduralTextures,
  createStudioHdriEnvironment,
  type ProceduralTextureSet,
} from './textures';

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
  onLoadingProgress?: (progress: number | null) => void;
}

interface StoredMaterialBaseline {
  emissive: THREE.Color;
  emissiveIntensity: number;
  baseOpacity: number;
  baseTransparent: boolean;
  baseDepthWrite: boolean;
}

interface AnimTargetRecord {
  obj: THREE.Object3D;
  basePos: THREE.Vector3;
  baseScale: THREE.Vector3;
  baseRot: THREE.Euler;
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

/**
 * GTAOPass subclass that skips translucent meshes (e.g. ghosted skin shell, floor discs)
 * during the G-buffer normal/depth pass so internal muscles, ribs, and organs receive
 * crisp real-time Ambient Occlusion without outer-shell occlusion artifacts.
 */
class TranslucentAwareGTAOPass extends GTAOPass {
  _overrideVisibility(): void {
    const scene = this.scene;
    const cache = (this as unknown as { _visibilityCache: Map<THREE.Object3D, boolean> })
      ._visibilityCache;

    scene.traverse((object) => {
      cache.set(object, object.visible);
      if (object instanceof THREE.Points || object instanceof THREE.Line) {
        object.visible = false;
        return;
      }
      if (object.userData.skipAoPass) {
        object.visible = false;
        return;
      }
      if (object instanceof THREE.Mesh) {
        const mat = Array.isArray(object.material) ? object.material[0] : object.material;
        if (mat && mat.transparent && mat.opacity < 0.72) {
          object.visible = false;
        }
      }
    });
  }
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 0.90, 3.08);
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

function recordTarget(obj: THREE.Object3D | undefined | null): AnimTargetRecord | undefined {
  if (!obj) return undefined;
  return {
    obj,
    basePos: obj.position.clone(),
    baseScale: obj.scale.clone(),
    baseRot: obj.rotation.clone(),
  };
}

function createStudioBackdropTexture(theme: 'light' | 'dark'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 215, 24, 256, 256, 360);
    if (theme === 'dark') {
      grad.addColorStop(0, '#1e2430');
      grad.addColorStop(0.58, '#13171f');
      grad.addColorStop(1, '#0b0d12');
    } else {
      grad.addColorStop(0, '#fcfbf8');
      grad.addColorStop(0.62, '#f3efe6');
      grad.addColorStop(1, '#e7e1d5');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Shared module-level GLB cache so switching Male <-> Female is instant after initial load
const glbTemplateCache = new Map<Gender, THREE.Group>();

export class HumanSceneController {
  private container: HTMLElement;
  private callbacks: SceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private composer: EffectComposer | null = null;
  private gtaoPass: TranslucentAwareGTAOPass | null = null;

  private envRenderTarget: THREE.WebGLRenderTarget;
  private backdropTexture: THREE.CanvasTexture;
  private textures: ProceduralTextureSet;
  private currentTheme: 'light' | 'dark';

  private humanRoot: THREE.Group | null = null;
  private systemGroups = new Map<SystemId, THREE.Group>();
  private partMeshes = new Map<string, THREE.Mesh[]>();
  private partCenters = new Map<string, THREE.Vector3>();
  private materialBaselines = new WeakMap<THREE.Material, StoredMaterialBaseline>();
  private isGlbActive = false;
  private activeModelHeight = 1.72;
  private loadVersion = 0;

  private animatedTargets: {
    heart?: AnimTargetRecord;
    heartVentricles?: AnimTargetRecord;
    heartAtria?: AnimTargetRecord;
    aorticArch?: AnimTargetRecord;
    rightLung?: AnimTargetRecord;
    leftLung?: AnimTargetRecord;
    liver?: AnimTargetRecord;
    stomach?: AnimTargetRecord;
    smallIntestine?: AnimTargetRecord;
    largeIntestine?: AnimTargetRecord;
    diaphragm?: AnimTargetRecord;
    ribcage?: AnimTargetRecord;
    sternum?: AnimTargetRecord;
    glbSkin?: AnimTargetRecord;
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

  // Phase-continuous physiological simulation state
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

  private nextBlinkAt = 2.6;
  private blinkDuration = 0.26;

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
    this.currentTheme = initialState.theme;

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

    // 1. Renderer with soft shadows & ACES Filmic Tone Mapping + sRGB output
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // 2. Scene, Studio Softbox HDRI Environment & Seamless Radial Backdrop
    this.scene = new THREE.Scene();
    this.backdropTexture = createStudioBackdropTexture(initialState.theme);
    this.scene.background = this.backdropTexture;
    this.envRenderTarget = createStudioHdriEnvironment(this.renderer, initialState.theme);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = initialState.theme === 'dark' ? 0.78 : 0.84;

    // 3. Camera & damped OrbitControls
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(35, width / height, 0.06, 25);
    this.camera.position.copy(DEFAULT_CAMERA_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 0.34;
    this.controls.maxDistance = 4.6;
    this.controls.maxPolarAngle = Math.PI * 0.92;
    this.controls.minPolarAngle = Math.PI * 0.06;
    this.controls.panSpeed = 0.7;
    this.controls.rotateSpeed = 0.8;
    this.controls.addEventListener('start', this.handleUserOrbitStart);
    this.controls.update();

    // 4. Sculpted Medical-Atlas 4-Point Studio Lighting Rig
    const hemi = new THREE.HemisphereLight('#FFFDF9', '#B9C7D8', 0.56);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF6EA', 1.65);
    keyLight.position.set(2.2, 3.0, 2.7);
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

    const fillLight = new THREE.DirectionalLight('#CFE3FC', 0.72);
    fillLight.position.set(-2.5, 1.8, 1.6);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#FFE4C9', 0.95);
    rimLight.position.set(0.3, 2.2, -2.8);
    this.scene.add(rimLight);

    const bounceLight = new THREE.DirectionalLight('#F2D5C4', 0.30);
    bounceLight.position.set(0, -1.5, 1.3);
    this.scene.add(bounceLight);

    // 5. Post-Processing Pipeline: EffectComposer + Translucent-Aware GTAO + OutputPass
    this.initPostProcessing(width, height);

    // 6. Architectural Studio Measurement Pedestal + Soft Contact Shadow Plane
    this.pedestalGroup = new THREE.Group();
    this.pedestalGroup.userData.skipAoPass = true;

    const discGeo = new THREE.CircleGeometry(0.46, 64);
    discGeo.rotateX(-Math.PI / 2);
    const discMat = new THREE.MeshBasicMaterial({
      color: '#D6D0C4',
      transparent: true,
      opacity: 0.28,
    });
    this.floorDisc = new THREE.Mesh(discGeo, discMat);
    this.floorDisc.position.y = 0.001;
    this.floorDisc.userData.skipAoPass = true;
    this.pedestalGroup.add(this.floorDisc);

    const shadowGeo = new THREE.CircleGeometry(0.64, 48);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.16 });
    this.shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowPlane.position.y = 0.002;
    this.shadowPlane.receiveShadow = true;
    this.shadowPlane.userData.skipAoPass = true;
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
    this.floorRingOuter.userData.skipAoPass = true;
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
    this.floorRingInner.userData.skipAoPass = true;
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
    this.floorTicks.userData.skipAoPass = true;
    this.pedestalGroup.add(this.floorTicks);

    this.scene.add(this.pedestalGroup);

    // 7. Procedural PBR maps (Albedo + Normal + Roughness) & Model Load
    this.textures = createProceduralTextures();
    this.loadHumanModel(initialState.gender);
    this.applyState(initialState, true);

    // 8. Events & ResizeObserver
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

  private initPostProcessing(width: number, height: number) {
    try {
      if (!this.renderer.capabilities.isWebGL2) return;
      const rt = new THREE.WebGLRenderTarget(width, height, {
        type: THREE.HalfFloatType,
        samples: 4,
      });
      const composer = new EffectComposer(this.renderer, rt);
      composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      composer.setSize(width, height);

      const renderPass = new RenderPass(this.scene, this.camera);
      composer.addPass(renderPass);

      const gtaoPass = new TranslucentAwareGTAOPass(this.scene, this.camera, width, height);
      gtaoPass.output = GTAOPass.OUTPUT.Default;
      gtaoPass.blendIntensity = 0.56;
      gtaoPass.updateGtaoMaterial({
        radius: 0.085,
        distanceExponent: 1.8,
        thickness: 0.45,
        scale: 1.15,
        samples: 12,
        distanceFallOff: 0.85,
      });
      gtaoPass.updatePdMaterial({
        lumaPhi: 10,
        depthPhi: 2,
        normalPhi: 3,
        radius: 3.5,
        radiusExponent: 1.5,
        rings: 2,
        samples: 12,
      });
      composer.addPass(gtaoPass);

      const outputPass = new OutputPass();
      composer.addPass(outputPass);

      this.composer = composer;
      this.gtaoPass = gtaoPass;
    } catch {
      // Fallback safely to direct WebGL rendering when post-processing targets aren't supported
      this.composer = null;
      this.gtaoPass = null;
    }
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
    this.composer?.setSize(width, height);
  }

  private disposeGroupResources(group: THREE.Object3D, keepGeometries = false) {
    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
        if (!keepGeometries && obj.geometry && !disposedGeos.has(obj.geometry)) {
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
      opacity: 0.86,
      depthWrite: false,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, total);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.userData.skipAoPass = true;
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

  private clearActiveHumanModel() {
    if (this.humanRoot) {
      this.scene.remove(this.humanRoot);
      this.disposeGroupResources(this.humanRoot, this.isGlbActive);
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
    this.partCenters.clear();
    this.animatedTargets = {};
  }

  private buildPhysiologicalFlows(gender: Gender, scaleY = 1, offsetZ = 0) {
    const props = getGenderProportions(gender);
    const sx = props.shoulderHalfW * (gender === 'female' ? 0.95 : 0.92);
    const tx = props.thighSpacing;

    const pt = (x: number, y: number, z: number) =>
      new THREE.Vector3(x, y * scaleY, z + offsetZ);

    const arteries: THREE.CatmullRomCurve3[] = [
      // Aorta
      new THREE.CatmullRomCurve3([
        pt(0.016, 1.32, 0.020),
        pt(0.008, 1.37, 0.012),
        pt(0.012, 1.36, -0.012),
        pt(0.008, 1.24, -0.022),
        pt(0.004, 0.99, -0.016),
      ]),
    ];
    const veins: THREE.CatmullRomCurve3[] = [
      // IVC -> Right Atrium
      new THREE.CatmullRomCurve3([
        pt(-0.016, 0.98, -0.014),
        pt(-0.018, 1.15, -0.014),
        pt(-0.016, 1.29, 0.008),
      ]),
    ];
    const pulmonary: THREE.CatmullRomCurve3[] = [
      new THREE.CatmullRomCurve3([
        pt(0.018, 1.34, 0.018),
        pt(-0.022, 1.34, 0.008),
        pt(-0.064, 1.32, 0.002),
      ]),
      new THREE.CatmullRomCurve3([
        pt(0.022, 1.34, 0.018),
        pt(0.064, 1.33, 0.002),
      ]),
    ];
    const nerves: THREE.CatmullRomCurve3[] = [
      new THREE.CatmullRomCurve3([
        pt(0, 1.58, -0.030),
        pt(0, 1.36, -0.056),
        pt(0, 1.14, -0.052),
        pt(0, 0.96, -0.044),
      ]),
    ];

    for (const sign of [-1, 1] as const) {
      // Carotid & Jugular
      arteries.push(
        new THREE.CatmullRomCurve3([
          pt(sign * 0.012, 1.38, 0.004),
          pt(sign * 0.024, 1.48, 0.002),
          pt(sign * 0.026, 1.58, -0.002),
        ]),
      );
      veins.push(
        new THREE.CatmullRomCurve3([
          pt(sign * 0.032, 1.58, -0.004),
          pt(sign * 0.030, 1.47, 0.004),
          pt(-0.020, 1.39, 0.008),
        ]),
      );
      // Arm vessels
      arteries.push(
        new THREE.CatmullRomCurve3([
          pt(sign * 0.018, 1.37, -0.004),
          pt(sign * (sx * 0.65), 1.39, -0.008),
          pt(sign * (sx + 0.014), 1.33, -0.014),
          pt(sign * (sx + 0.042), 1.14, -0.018),
          pt(sign * (sx + 0.068), 0.92, 0.002),
        ]),
      );
      veins.push(
        new THREE.CatmullRomCurve3([
          pt(sign * (sx + 0.072), 0.92, 0.006),
          pt(sign * (sx + 0.048), 1.14, -0.014),
          pt(sign * (sx + 0.020), 1.33, -0.010),
          pt(sign * (sx * 0.62), 1.38, -0.002),
          pt(-0.020, 1.38, 0.006),
        ]),
      );
      // Leg vessels
      arteries.push(
        new THREE.CatmullRomCurve3([
          pt(0.004, 0.99, -0.016),
          pt(sign * 0.056, 0.90, -0.006),
          pt(sign * (tx * 0.92), 0.78, -0.004),
          pt(sign * (tx * 0.92), 0.46, -0.018),
          pt(sign * (tx * 0.94), 0.12, -0.016),
        ]),
      );
      veins.push(
        new THREE.CatmullRomCurve3([
          pt(sign * (tx * 0.88), 0.12, -0.012),
          pt(sign * (tx * 0.86), 0.46, -0.014),
          pt(sign * (tx * 0.84), 0.78, 0.000),
          pt(sign * 0.048, 0.89, -0.002),
          pt(-0.016, 0.98, -0.014),
        ]),
      );
    }

    const flows = new THREE.Group();
    flows.name = 'physiological_flows';
    flows.userData.skipAoPass = true;

    this.arterialFlow = this.buildFlowBundle(arteries, 8, '#FF7589', '#E11D48', 0.003, 0.010);
    this.venousFlow = this.buildFlowBundle(veins, 7, '#6EC1FF', '#1D6FB8', 0.0028, 0.009);
    this.pulmonaryFlow = this.buildFlowBundle(pulmonary, 5, '#B48CFF', '#7C3AED', 0.0026, 0.008);
    this.nerveFlow = this.buildFlowBundle(nerves, 10, '#FFF3AE', '#F59E0B', 0.0026, 0.013);

    if (this.arterialFlow) flows.add(this.arterialFlow.mesh);
    if (this.venousFlow) flows.add(this.venousFlow.mesh);
    if (this.pulmonaryFlow) flows.add(this.pulmonaryFlow.mesh);
    if (this.nerveFlow) flows.add(this.nerveFlow.mesh);

    this.flowGroup = flows;
    this.scene.add(flows);
  }

  private registerMaterialBaseline(mat: THREE.Material) {
    if (this.materialBaselines.has(mat)) return;
    const std = mat as THREE.MeshStandardMaterial;
    this.materialBaselines.set(mat, {
      emissive: std.emissive ? std.emissive.clone() : new THREE.Color('#000000'),
      emissiveIntensity: std.emissiveIntensity ?? 0,
      baseOpacity: mat.opacity,
      baseTransparent: mat.transparent,
      baseDepthWrite: mat.depthWrite,
    });
  }

  /**
   * Loads the real medically-derived 1M-triangle BodyParts3D + HuBMAP GLB model for `gender`
   * asynchronously, upgrading every structure with world-space box UVs and layer-specific PBR
   * MeshPhysicalMaterials. Falls back gracefully to the procedural model if unavailable.
   */
  private loadHumanModel(gender: Gender) {
    this.currentBuiltGender = gender;
    const myVersion = ++this.loadVersion;

    const cachedTemplate = glbTemplateCache.get(gender);
    if (cachedTemplate) {
      this.mountGlbAnatomy(gender, cachedTemplate);
      this.callbacks.onLoadingProgress?.(null);
      return;
    }

    // Show immediate fallback while streaming the 7.5 MB medical GLB on first load
    this.buildProceduralFallback(gender);
    this.callbacks.onLoadingProgress?.(6);

    const modelUrl = `/models/anatomy-${gender}.glb`;

    void (async () => {
      try {
        await MeshoptDecoder.ready;
        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);

        const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
          loader.load(
            modelUrl,
            (loaded) => resolve(loaded),
            (evt) => {
              if (this.disposed || myVersion !== this.loadVersion) return;
              if (evt.lengthComputable && evt.total > 0) {
                const pct = Math.max(8, Math.min(92, Math.round((evt.loaded / evt.total) * 90)));
                this.callbacks.onLoadingProgress?.(pct);
              }
            },
            (err) => reject(err),
          );
        });

        if (this.disposed || myVersion !== this.loadVersion) return;
        this.callbacks.onLoadingProgress?.(95);

        // Generate seamless world-space box UVs once on the cached template geometries
        gltf.scene.updateMatrixWorld(true);
        gltf.scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.geometry instanceof THREE.BufferGeometry) {
            const glbKey = resolveGlbNodeKey(obj.name, obj.parent?.name);
            const mapping = glbKey ? GLB_NODE_MAP[glbKey] : undefined;
            if (!obj.geometry.getAttribute('uv')) {
              generateWorldBoxUVs(obj.geometry, obj.matrixWorld, mapping?.uvTilesPerMeter ?? 6);
            }
          }
        });

        glbTemplateCache.set(gender, gltf.scene);

        if (this.disposed || myVersion !== this.loadVersion) return;
        this.mountGlbAnatomy(gender, gltf.scene);
        this.applyState(this.state, true);
        this.callbacks.onLoadingProgress?.(null);
      } catch {
        // Keep the procedural fallback active if offline without cached GLB
        if (!this.disposed && myVersion === this.loadVersion) {
          this.callbacks.onLoadingProgress?.(null);
        }
      }
    })();
  }

  private mountGlbAnatomy(gender: Gender, template: THREE.Group) {
    this.clearActiveHumanModel();
    this.isGlbActive = true;

    const root = new THREE.Group();
    root.name = `human_glb_${gender}`;

    for (const sysId of ALL_SYSTEM_IDS) {
      const group = new THREE.Group();
      group.name = `system_${sysId}`;
      this.systemGroups.set(sysId, group);
      root.add(group);
    }

    // Clone scene graph while reusing the cached quantized BufferGeometries (zero RAM duplication)
    const cloned = template.clone(true);
    cloned.updateMatrixWorld(true);

    const meshList: THREE.Mesh[] = [];
    cloned.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        meshList.push(obj);
      }
    });

    const rawNodesByName = new Map<string, THREE.Mesh>();
    const partBoxes = new Map<string, THREE.Box3>();
    const tempBox = new THREE.Box3();

    for (const mesh of meshList) {
      const nodeName = resolveGlbNodeKey(mesh.name, mesh.parent?.name);
      if (!nodeName) continue;
      const mapping = GLB_NODE_MAP[nodeName];
      if (!mapping) continue;

      rawNodesByName.set(nodeName, mesh);

      const mat = createAnatomicalMaterial(
        mapping.preset,
        this.textures,
        this.state.skinOpacity,
        this.state.muscleOpacity,
      );
      this.registerMaterialBaseline(mat);
      mesh.material = mat;
      mesh.castShadow = mapping.systemId !== 'integumentary';
      mesh.receiveShadow = true;
      if (mapping.systemId === 'integumentary') {
        mesh.renderOrder = 4;
      }

      mesh.userData.partId = mapping.partId;
      mesh.userData.systemId = mapping.systemId;
      mesh.userData.glbKey = nodeName;
      mesh.userData.isAnteriorTorsoWall = Boolean(mapping.isAnteriorTorsoWall);
      mesh.userData.isCranialVault = Boolean(mapping.isCranialVault);

      const sysGroup = this.systemGroups.get(mapping.systemId)!;
      sysGroup.attach(mesh);

      const list = this.partMeshes.get(mapping.partId) ?? [];
      list.push(mesh);
      this.partMeshes.set(mapping.partId, list);

      tempBox.setFromObject(mesh);
      const existingBox = partBoxes.get(mapping.partId);
      if (existingBox) {
        existingBox.union(tempBox);
      } else {
        partBoxes.set(mapping.partId, tempBox.clone());
      }
    }

    // Store true 3D centers for every real medical part
    for (const [partId, box] of partBoxes.entries()) {
      const center = new THREE.Vector3();
      box.getCenter(center);
      this.partCenters.set(partId, center);
    }

    const skinMesh = rawNodesByName.get('skin');
    if (skinMesh) {
      const skinBox = new THREE.Box3().setFromObject(skinMesh);
      this.activeModelHeight = Math.max(1.4, skinBox.max.y - skinBox.min.y);
      this.partCenters.set('skin_head_neck', new THREE.Vector3(0, this.activeModelHeight * 0.90, 0.04));
      this.partCenters.set('skin_torso', new THREE.Vector3(0, this.activeModelHeight * 0.68, 0.06));
      this.partCenters.set('skin_limbs', new THREE.Vector3(0.22, this.activeModelHeight * 0.50, 0.02));
    } else {
      this.activeModelHeight = gender === 'female' ? 1.62 : 1.72;
    }

    // Assemble anatomically pivoted animation targets directly on the REAL medical meshes!
    const heartMesh = rawNodesByName.get('heart');
    const coronaryMesh = rawNodesByName.get('coronary_arteries');
    if (heartMesh) {
      const heartPivot = new THREE.Group();
      heartPivot.name = 'glb_heart_pivot';
      heartPivot.position.copy(heartMesh.position);
      const cardioGroup = this.systemGroups.get('cardiovascular')!;
      cardioGroup.add(heartPivot);
      heartPivot.attach(heartMesh);
      if (coronaryMesh) heartPivot.attach(coronaryMesh);
      this.animatedTargets.heart = recordTarget(heartPivot);
    }

    const ribsL = rawNodesByName.get('ribs_l');
    const ribsR = rawNodesByName.get('ribs_r');
    const sternum = rawNodesByName.get('sternum');
    if (ribsL || ribsR) {
      const ribPivot = new THREE.Group();
      ribPivot.name = 'glb_ribcage_pivot';
      const pivotY = sternum ? sternum.position.y : this.activeModelHeight * 0.74;
      ribPivot.position.set(0, pivotY, -0.04);
      const skelGroup = this.systemGroups.get('skeletal')!;
      skelGroup.add(ribPivot);
      if (ribsL) ribPivot.attach(ribsL);
      if (ribsR) ribPivot.attach(ribsR);
      this.animatedTargets.ribcage = recordTarget(ribPivot);
    }

    this.animatedTargets.sternum = recordTarget(sternum);
    this.animatedTargets.aorticArch = recordTarget(rawNodesByName.get('aorta'));
    this.animatedTargets.rightLung = recordTarget(rawNodesByName.get('lung_r'));
    this.animatedTargets.leftLung = recordTarget(rawNodesByName.get('lung_l'));
    this.animatedTargets.diaphragm = recordTarget(rawNodesByName.get('diaphragm'));
    this.animatedTargets.liver = recordTarget(rawNodesByName.get('liver'));
    this.animatedTargets.stomach = recordTarget(rawNodesByName.get('stomach'));
    this.animatedTargets.smallIntestine = recordTarget(rawNodesByName.get('small_intestine'));
    this.animatedTargets.largeIntestine = recordTarget(rawNodesByName.get('colon'));
    this.animatedTargets.glbSkin = recordTarget(skinMesh);

    this.humanRoot = root;
    this.scene.add(root);

    const heightScale = this.activeModelHeight / 1.72;
    this.buildPhysiologicalFlows(gender, heightScale, -0.008);
  }

  private buildProceduralFallback(gender: Gender) {
    this.clearActiveHumanModel();
    this.isGlbActive = false;
    this.activeModelHeight = 1.76;

    const root = new THREE.Group();
    root.name = `human_fallback_${gender}`;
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
      heart: recordTarget(organs.animatedTargets.heart),
      heartVentricles: recordTarget(organs.animatedTargets.heartVentricles),
      heartAtria: recordTarget(organs.animatedTargets.heartAtria),
      aorticArch: recordTarget(organs.animatedTargets.aorticArch),
      rightLung: recordTarget(organs.animatedTargets.rightLung),
      leftLung: recordTarget(organs.animatedTargets.leftLung),
      liver: recordTarget(organs.animatedTargets.liver),
      stomach: recordTarget(organs.animatedTargets.stomach),
      smallIntestine: recordTarget(organs.animatedTargets.smallIntestine),
      largeIntestine: recordTarget(organs.animatedTargets.largeIntestine),
      diaphragm: recordTarget(diaphragmObj),
      ribcage: recordTarget(ribcageObj),
      sternum: recordTarget(sternumObj),
      skin: skinAnim,
    };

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
        this.registerMaterialBaseline(cloned);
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
    this.scene.add(root);
    this.buildPhysiologicalFlows(gender, 1, 0);
  }

  public applyState(nextState: SceneVisualState, immediate = false) {
    const genderChanged = this.currentBuiltGender !== nextState.gender;
    const themeChanged = this.currentTheme !== nextState.theme;

    this.state = {
      ...nextState,
      visibility: { ...nextState.visibility },
      highlightedPartIds: [...nextState.highlightedPartIds],
    };

    if (genderChanged) {
      this.loadHumanModel(nextState.gender);
    }

    if (themeChanged) {
      this.currentTheme = nextState.theme;
      const nextBackdrop = createStudioBackdropTexture(nextState.theme);
      this.backdropTexture.dispose();
      this.backdropTexture = nextBackdrop;
      this.scene.background = nextBackdrop;

      const nextEnv = createStudioHdriEnvironment(this.renderer, nextState.theme);
      this.envRenderTarget.dispose();
      this.envRenderTarget = nextEnv;
      this.scene.environment = nextEnv.texture;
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
      shadowMat.opacity = 0.36;
      this.scene.environmentIntensity = 0.78;
    } else {
      discMat.color.set('#DFD9CC');
      discMat.opacity = 0.3;
      outerMat.color.set('#A59C8E');
      outerMat.opacity = 0.44;
      innerMat.color.set('#B8B0A3');
      innerMat.opacity = 0.28;
      tickMat.color.set('#968D80');
      shadowMat.opacity = 0.14;
      this.scene.environmentIntensity = 0.84;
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

    const visitedMats = new Set<THREE.Material>();

    for (const [partId, meshes] of this.partMeshes.entries()) {
      const isSkinPartSelected =
        partId === 'skin_torso' &&
        (selectedPartId === 'skin_head_neck' ||
          selectedPartId === 'skin_torso' ||
          selectedPartId === 'skin_limbs');
      const isSelected = partId === selectedPartId || (this.isGlbActive && isSkinPartSelected);
      const isSymptomHit = highlightedSet.has(partId);
      const isHovered = partId === this.hoveredPartId;
      const isIsolatedTarget =
        isolatedPartId === partId ||
        (this.isGlbActive &&
          partId === 'skin_torso' &&
          (isolatedPartId === 'skin_head_neck' || isolatedPartId === 'skin_limbs'));
      const isDimmedByIsolation = isolatedPartId !== null && !isIsolatedTarget;

      for (const mesh of meshes) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (visitedMats.has(mat)) continue;
        visitedMats.add(mat);

        const sysId = mesh.userData.systemId as SystemId;
        const isSkinDetail = Boolean(mesh.userData.isSkinDetail);
        const isAnteriorTorsoWall =
          Boolean(mesh.userData.isAnteriorTorsoWall) ||
          partId === 'pectorals' ||
          partId === 'rectus_abdominis';
        const isCranialVault = Boolean(mesh.userData.isCranialVault) || partId === 'cranium';
        const base = this.materialBaselines.get(mat);
        if (!base) continue;

        let targetOpacity = base.baseOpacity;
        if (sysId === 'integumentary') {
          const shellTarget = hasSymptomFocus ? Math.min(skinOpacity, 0.14) : skinOpacity;
          targetOpacity = isSkinDetail
            ? Math.pow(Math.max(0, shellTarget), 2.8)
            : shellTarget;
        } else if (sysId === 'muscular' && partId === 'diaphragm') {
          targetOpacity =
            hasVisibleViscera && !isSelected && !isSymptomHit && muscleOpacity < 0.85
              ? 0.42
              : base.baseOpacity;
        } else if (sysId === 'muscular' && partId !== 'diaphragm') {
          if (hasSymptomFocus && !isSymptomHit && !isSelected) {
            targetOpacity = Math.min(muscleOpacity, 0.15);
          } else if (isAnteriorTorsoWall && hasVisibleViscera && !isSelected && muscleOpacity < 0.85) {
            targetOpacity = Math.min(muscleOpacity * 0.22, 0.15);
          } else {
            targetOpacity = muscleOpacity;
          }
        } else if (isCranialVault && hasVisibleBrain && !isSelected && !isSymptomHit) {
          targetOpacity = 0.36;
        } else if (partId === 'eyes_optic' && skinOpacity < 0.65 && !isSelected && !isSymptomHit) {
          targetOpacity = 0.58;
        }

        if (isDimmedByIsolation) {
          targetOpacity = Math.min(targetOpacity, 0.06);
        } else if (isSelected || isSymptomHit) {
          if (sysId === 'integumentary') {
            const boost = Math.max(skinOpacity, 0.56);
            targetOpacity = isSkinDetail ? Math.pow(boost, 2.2) : boost;
          } else {
            targetOpacity = Math.max(targetOpacity, 0.96);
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
          targetEmissiveIntensity = 0.28 + pulse * 0.18;
        } else if (isSymptomHit) {
          this.tempColor.set('#E11D48');
          targetEmissiveIntensity = 0.30 + pulse * 0.24;
        } else if (isHovered && !isDimmedByIsolation) {
          this.tempColor.set('#38BDF8');
          targetEmissiveIntensity = 0.20;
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
    const heightScale = this.isGlbActive ? this.activeModelHeight / 1.76 : 1;
    const endTarget = new THREE.Vector3(target[0], target[1] * heightScale, target[2]);
    const endPos = new THREE.Vector3(
      endTarget.x + offset[0],
      endTarget.y + offset[1],
      endTarget.z + offset[2],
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

  public focusOnPart(partId: string, fallbackTarget: Vec3Tuple, offset: Vec3Tuple) {
    const realCenter = this.partCenters.get(partId);
    if (realCenter) {
      const endTarget = realCenter.clone();
      const endPos = new THREE.Vector3(
        endTarget.x + offset[0],
        endTarget.y + offset[1],
        endTarget.z + offset[2],
      );
      this.cameraTransition = {
        startPos: this.camera.position.clone(),
        endPos,
        startTarget: this.controls.target.clone(),
        endTarget,
        elapsed: 0,
        duration: 0.62,
      };
      return;
    }
    this.focusOnPoint(fallbackTarget, offset);
  }

  public setCameraView(view: CameraViewId) {
    const midY = this.activeModelHeight * 0.49;
    const target: Vec3Tuple = [0, midY, 0];
    const dist = this.activeModelHeight * 1.78;
    const endTarget = new THREE.Vector3(...target);
    const offset: Vec3Tuple =
      view === 'back'
        ? [0, 0.04, -dist]
        : view === 'left'
          ? [dist, 0.04, 0]
          : view === 'right'
            ? [-dist, 0.04, 0]
            : [0, 0.04, dist];

    this.cameraTransition = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(
        endTarget.x + offset[0],
        endTarget.y + offset[1],
        endTarget.z + offset[2],
      ),
      startTarget: this.controls.target.clone(),
      endTarget,
      elapsed: 0,
      duration: 0.62,
    };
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
      let partId = hit.object.userData.partId as string | undefined;
      const sysId = hit.object.userData.systemId as SystemId | undefined;
      if (!partId || !sysId) continue;

      if (this.isGlbActive && sysId === 'integumentary') {
        partId = resolveSkinRegionFromHit(hit.point, this.activeModelHeight);
      }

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

    const realCenter = this.partCenters.get(focusPartId);
    const heightScale = this.isGlbActive ? this.activeModelHeight / 1.76 : 1;
    const world = realCenter
      ? realCenter.clone()
      : new THREE.Vector3(
          part.calloutAnchor[0],
          part.calloutAnchor[1] * heightScale,
          part.calloutAnchor[2],
        );

    const projected = world.project(this.camera);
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

  private updateFlowBundle(
    bundle: FlowSystemBundle | null,
    accumulatedPhase: number,
    pulseBoost: number,
    blend: number,
  ) {
    if (!bundle || !bundle.mesh.visible) return;
    const { mesh, curves, particles } = bundle;
    const mat = mesh.material as THREE.MeshStandardMaterial;
    mat.opacity = 0.86 * blend;

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      const curve = curves[p.curveIndex];
      const t = (((accumulatedPhase * p.speedScale + p.phaseOffset) % 1) + 1) % 1;

      curve.getPointAt(t, this.tempVec);
      curve.getTangentAt(t, this.tempTangent).normalize();
      this.tempQuat.setFromUnitVectors(UP_AXIS, this.tempTangent);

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

  private applyRelativeScale(rec: AnimTargetRecord | undefined, sx: number, sy: number, sz: number) {
    if (!rec) return;
    rec.obj.scale.set(rec.baseScale.x * sx, rec.baseScale.y * sy, rec.baseScale.z * sz);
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
    this.smoothHeartHz = THREE.MathUtils.damp(
      this.smoothHeartHz,
      isActiveMode ? 1.97 : 1.2,
      2.4,
      delta,
    );
    this.smoothRespHz = THREE.MathUtils.damp(
      this.smoothRespHz,
      isActiveMode ? 0.40 : 0.233,
      2.0,
      delta,
    );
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

      const hs = 1 + cardiacPulse * 0.042 * activeAmp;
      this.applyRelativeScale(
        this.animatedTargets.heart,
        hs,
        1 + cardiacPulse * 0.028 * activeAmp,
        hs,
      );
      if (this.animatedTargets.heart) {
        this.animatedTargets.heart.obj.rotation.z =
          this.animatedTargets.heart.baseRot.z + systole * 0.018 * b;
      }

      if (this.animatedTargets.heartVentricles) {
        const sq = systole * 0.048 * activeAmp * b;
        this.applyRelativeScale(this.animatedTargets.heartVentricles, 1 - sq, 1 - sq * 0.45, 1 - sq * 0.85);
        this.animatedTargets.heartVentricles.obj.rotation.z =
          this.animatedTargets.heartVentricles.baseRot.z + systole * 0.026 * b;
        this.animatedTargets.heartVentricles.obj.rotation.y =
          this.animatedTargets.heartVentricles.baseRot.y - systole * 0.032 * b;
      }
      if (this.animatedTargets.heartAtria) {
        const aq = atrialKick * 0.052 * activeAmp * b;
        this.applyRelativeScale(this.animatedTargets.heartAtria, 1 - aq, 1 - aq * 0.6, 1 - aq);
      }
      if (this.animatedTargets.aorticArch) {
        const aw = aorticWave * 0.024 * activeAmp * b;
        this.applyRelativeScale(this.animatedTargets.aorticArch, 1 + aw, 1 + aw * 0.35, 1 + aw);
      }

      // --- B. Asymmetric Cascading Respiratory Cycle ---
      const depth = this.smoothBreathDepth * b;
      const diaphragmWave = evalBreathWave(this.respPhase + 0.045);
      const breathWave = evalBreathWave(this.respPhase);
      const ribWave = evalBreathWave(this.respPhase - 0.02);

      const lungX = 1 + breathWave * 0.042 * depth;
      const lungY = 1 + breathWave * 0.024 * depth;
      const lungZ = 1 + breathWave * 0.048 * depth;
      this.applyRelativeScale(this.animatedTargets.rightLung, lungX, lungY, lungZ);
      this.applyRelativeScale(this.animatedTargets.leftLung, lungX, lungY, lungZ);

      if (this.animatedTargets.diaphragm) {
        this.animatedTargets.diaphragm.obj.position.y =
          this.animatedTargets.diaphragm.basePos.y - diaphragmWave * 0.013 * depth;
        this.applyRelativeScale(
          this.animatedTargets.diaphragm,
          1 + diaphragmWave * 0.022 * depth,
          1 - diaphragmWave * 0.11 * depth,
          1 + diaphragmWave * 0.022 * depth,
        );
      }

      if (this.animatedTargets.ribcage) {
        this.applyRelativeScale(
          this.animatedTargets.ribcage,
          1 + ribWave * 0.016 * depth,
          1 + ribWave * 0.009 * depth,
          1 + ribWave * 0.022 * depth,
        );
        this.animatedTargets.ribcage.obj.rotation.x =
          this.animatedTargets.ribcage.baseRot.x - ribWave * 0.018 * depth;
      }

      if (this.animatedTargets.sternum) {
        this.animatedTargets.sternum.obj.position.y =
          this.animatedTargets.sternum.basePos.y + ribWave * 0.0035 * depth;
        this.animatedTargets.sternum.obj.position.z =
          this.animatedTargets.sternum.basePos.z + ribWave * 0.0045 * depth;
      }

      // --- C. Living Visceral Coupling & Digestive Peristalsis ---
      if (this.animatedTargets.liver) {
        this.animatedTargets.liver.obj.position.y =
          this.animatedTargets.liver.basePos.y - diaphragmWave * 0.0065 * depth;
        this.animatedTargets.liver.obj.rotation.z =
          this.animatedTargets.liver.baseRot.z - diaphragmWave * 0.010 * depth;
      }

      if (this.animatedTargets.stomach) {
        const p1 = Math.sin(this.digestPhase) * 0.016 * b;
        const p2 = Math.cos(this.digestPhase * 0.72) * 0.013 * b;
        this.animatedTargets.stomach.obj.position.y =
          this.animatedTargets.stomach.basePos.y - diaphragmWave * 0.0045 * depth;
        this.applyRelativeScale(
          this.animatedTargets.stomach,
          1 + p1,
          1 - p1 * 0.45 + p2 * 0.35,
          1 + p2,
        );
      }

      if (this.animatedTargets.smallIntestine) {
        const mot = Math.sin(this.digestPhase * 0.85 + 1.1) * 0.010 * b;
        const mot2 = Math.cos(this.digestPhase * 0.62) * 0.008 * b;
        this.animatedTargets.smallIntestine.obj.position.y =
          this.animatedTargets.smallIntestine.basePos.y - diaphragmWave * 0.003 * depth;
        this.applyRelativeScale(this.animatedTargets.smallIntestine, 1 + mot, 1 - mot * 0.4, 1 + mot2);
      }

      if (this.animatedTargets.largeIntestine) {
        const col = Math.sin(this.digestPhase * 0.58 + 2.4) * 0.007 * b;
        this.animatedTargets.largeIntestine.obj.position.y =
          this.animatedTargets.largeIntestine.basePos.y - diaphragmWave * 0.0028 * depth;
        this.applyRelativeScale(
          this.animatedTargets.largeIntestine,
          1 + col,
          1 - col * 0.3,
          1 + col * 0.7,
        );
      }

      // Subtle living torso breathing expansion on GLB skin shell
      if (this.animatedTargets.glbSkin) {
        this.applyRelativeScale(
          this.animatedTargets.glbSkin,
          1 + ribWave * 0.005 * depth,
          1 + ribWave * 0.002 * depth,
          1 + ribWave * 0.009 * depth,
        );
      }

      // Procedural fallback skin micro-sway & blinking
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

      // --- D. Pulsatile Hemodynamic & Bioelectric Streamline Flows ---
      const arterialVelocity = this.smoothBloodSpeed * (0.68 + 0.92 * aorticWave);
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

    if (this.composer && this.gtaoPass) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    this.projectActiveCallout();
  };

  public dispose() {
    this.disposed = true;
    this.loadVersion += 1;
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

    this.clearActiveHumanModel();
    this.disposeGroupResources(this.pedestalGroup);
    this.textures.dispose();
    this.backdropTexture.dispose();
    this.envRenderTarget.dispose();
    this.gtaoPass?.dispose();
    this.composer?.dispose();
    this.renderer.dispose();

    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
