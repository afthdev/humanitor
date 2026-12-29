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
}

interface FlowSystemBundle {
  mesh: THREE.InstancedMesh;
  curves: THREE.CatmullRomCurve3[];
  particles: FlowParticleSpec[];
  baseRadius: number;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 0.90, 3.22);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.84, 0);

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
    rightLung?: THREE.Object3D;
    leftLung?: THREE.Object3D;
    stomach?: THREE.Object3D;
    diaphragm?: THREE.Object3D;
    ribcage?: THREE.Object3D;
    skin?: SkinAnimTargets;
  } = {};

  // Live animated hemodynamic & neural pulse particles
  private flowGroup: THREE.Group | null = null;
  private arterialFlow: FlowSystemBundle | null = null;
  private venousFlow: FlowSystemBundle | null = null;
  private nerveFlow: FlowSystemBundle | null = null;
  private tempDummy = new THREE.Object3D();
  private tempVec = new THREE.Vector3();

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

  // Smooth blinking state
  private nextBlinkAt = 2.8;
  private blinkDuration = 0.24;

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

    // 1. Renderer with soft shadows & filmic tone mapping
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // 2. Scene & neutral PBR studio environment
    this.scene = new THREE.Scene();
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.56;

    // 3. Camera & OrbitControls (clean head-to-toe studio framing)
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(35, width / height, 0.08, 25);
    this.camera.position.copy(DEFAULT_CAMERA_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.minDistance = 0.36;
    this.controls.maxDistance = 4.6;
    this.controls.maxPolarAngle = Math.PI * 0.92;
    this.controls.minPolarAngle = Math.PI * 0.06;
    this.controls.panSpeed = 0.7;
    this.controls.rotateSpeed = 0.82;
    this.controls.addEventListener('start', this.handleUserOrbitStart);
    this.controls.update();

    // 4. Portrait Medical Studio 4-Point Lighting Rig
    const hemi = new THREE.HemisphereLight('#FFFDF9', '#BFC9D6', 0.88);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFF9F0', 1.75);
    keyLight.position.set(2.0, 3.1, 2.7);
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

    const fillLight = new THREE.DirectionalLight('#D6E6FA', 0.72);
    fillLight.position.set(-2.5, 1.7, 1.5);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#FFE5CC', 0.92);
    rimLight.position.set(0.25, 2.25, -2.7);
    this.scene.add(rimLight);

    const bounceLight = new THREE.DirectionalLight('#F2D5C4', 0.32);
    bounceLight.position.set(0, -1.5, 1.2);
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

    // Subtle soft shadow receiver right above pedestal surface
    const shadowGeo = new THREE.CircleGeometry(0.62, 48);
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

    // Precision architectural radial ticks around pedestal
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

    // 6. Procedural offline textures & initial model build
    this.textures = createProceduralTextures();
    this.rebuildHumanModel(initialState.gender);
    this.applyState(initialState);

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

  private buildFlowBundle(
    curves: THREE.CatmullRomCurve3[],
    particlesPerCurve: number,
    colorHex: string,
    emissiveHex: string,
    radius: number,
  ): FlowSystemBundle | null {
    if (curves.length === 0) return null;
    const total = curves.length * particlesPerCurve;
    const geo = new THREE.SphereGeometry(radius, 8, 6);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      emissive: new THREE.Color(emissiveHex),
      emissiveIntensity: 0.95,
      roughness: 0.2,
      metalness: 0.05,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, total);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.raycast = () => {}; // Decorative telemetry — never block organ picking!

    const particles: FlowParticleSpec[] = [];
    for (let c = 0; c < curves.length; c += 1) {
      for (let p = 0; p < particlesPerCurve; p += 1) {
        particles.push({
          curveIndex: c,
          phaseOffset: (p / particlesPerCurve + c * 0.17) % 1,
          speedScale: 0.88 + ((c * 7 + p * 3) % 5) * 0.06,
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
    const skinAnim = skin.userData.animTargets as SkinAnimTargets | undefined;

    this.animatedTargets = {
      heart: organs.animatedTargets.heart,
      rightLung: organs.animatedTargets.rightLung,
      leftLung: organs.animatedTargets.leftLung,
      stomach: organs.animatedTargets.stomach,
      diaphragm: diaphragmObj,
      ribcage: ribcageObj,
      skin: skinAnim,
    };

    // Build animated blood flow & bio-electric nerve impulse bundles
    const flows = new THREE.Group();
    flows.name = 'physiological_flows';
    this.arterialFlow = this.buildFlowBundle(
      organs.flowCurves.arteries,
      7,
      '#FF6B7E',
      '#E11D48',
      0.0046,
    );
    this.venousFlow = this.buildFlowBundle(
      organs.flowCurves.veins,
      6,
      '#60B2F7',
      '#1D6FB8',
      0.0042,
    );
    this.nerveFlow = this.buildFlowBundle(
      organs.flowCurves.nerves,
      6,
      '#FFF0A6',
      '#F59E0B',
      0.0042,
    );

    if (this.arterialFlow) flows.add(this.arterialFlow.mesh);
    if (this.venousFlow) flows.add(this.venousFlow.mesh);
    if (this.nerveFlow) flows.add(this.nerveFlow.mesh);
    this.flowGroup = flows;
    this.scene.add(flows);

    // Index all meshes by partId & clone materials per part so individual highlighting never bleeds
    const partMaterialCache = new Map<string, Map<THREE.Material, THREE.Material>>();
    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const partId = obj.userData.partId as string | undefined;
      if (!partId) return;

      let matMap = partMaterialCache.get(partId);
      if (!matMap) {
        matMap = new Map();
        partMaterialCache.set(partId, matMap);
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

    // Dispose unused template materials replaced by clones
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

  public applyState(nextState: SceneVisualState) {
    const genderChanged = this.currentBuiltGender !== nextState.gender;
    this.state = {
      ...nextState,
      visibility: { ...nextState.visibility },
      highlightedPartIds: [...nextState.highlightedPartIds],
    };

    if (genderChanged) {
      this.rebuildHumanModel(nextState.gender);
    }

    // Update theme pedestal appearance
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
      this.scene.environmentIntensity = 0.5;
    } else {
      discMat.color.set('#DFD9CC');
      discMat.opacity = 0.3;
      outerMat.color.set('#A59C8E');
      outerMat.opacity = 0.44;
      innerMat.color.set('#B8B0A3');
      innerMat.opacity = 0.28;
      tickMat.color.set('#968D80');
      shadowMat.opacity = 0.14;
      this.scene.environmentIntensity = 0.58;
    }

    // Update system visibility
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
    this.updatePartMaterials(0);
  }

  private syncFlowVisibility() {
    const animateAllowed = this.state.livingMotion && !this.prefersReducedMotion;
    const hasOpaqueSkin =
      this.state.visibility.integumentary && this.state.skinOpacity > 0.82;
    const isolated = this.state.isolatedPartId;

    const showCardioFlow =
      animateAllowed &&
      this.state.visibility.cardiovascular &&
      !hasOpaqueSkin &&
      (!isolated ||
        isolated === 'heart' ||
        isolated === 'aorta_arteries' ||
        isolated === 'vena_cava_veins');

    const showNerveFlow =
      animateAllowed &&
      this.state.visibility.nervous &&
      !hasOpaqueSkin &&
      (!isolated ||
        isolated === 'cerebrum' ||
        isolated === 'spinal_cord' ||
        isolated === 'brachial_nerves' ||
        isolated === 'sciatic_nerves');

    if (this.arterialFlow) this.arterialFlow.mesh.visible = showCardioFlow;
    if (this.venousFlow) this.venousFlow.mesh.visible = showCardioFlow;
    if (this.nerveFlow) this.nerveFlow.mesh.visible = showNerveFlow;
  }

  private updatePartMaterials(elapsedSec: number) {
    const {
      selectedPartId,
      highlightedPartIds,
      isolatedPartId,
      skinOpacity,
      muscleOpacity,
    } = this.state;

    const highlightedSet = new Set(highlightedPartIds);
    const hasSymptomFocus = highlightedSet.size > 0;
    const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 4.2);

    for (const [partId, meshes] of this.partMeshes.entries()) {
      const isSelected = partId === selectedPartId;
      const isSymptomHit = highlightedSet.has(partId);
      const isHovered = partId === this.hoveredPartId;
      const isIsolatedTarget = isolatedPartId === partId;
      const isDimmedByIsolation = isolatedPartId !== null && !isIsolatedTarget;

      for (const mesh of meshes) {
        const sysId = mesh.userData.systemId as SystemId;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const base = this.materialBaselines.get(mat);
        if (!base) continue;

        let targetOpacity = base.baseOpacity;
        if (sysId === 'integumentary') {
          targetOpacity = hasSymptomFocus ? Math.min(skinOpacity, 0.14) : skinOpacity;
        } else if (sysId === 'muscular' && partId !== 'diaphragm') {
          targetOpacity =
            hasSymptomFocus && !isSymptomHit && !isSelected
              ? Math.min(muscleOpacity, 0.16)
              : muscleOpacity;
        } else {
          targetOpacity = base.baseOpacity;
        }

        if (isDimmedByIsolation) {
          targetOpacity = Math.min(targetOpacity, 0.09);
        } else if (isSelected || isSymptomHit) {
          targetOpacity = Math.max(targetOpacity, sysId === 'integumentary' ? 0.58 : base.baseOpacity);
        }

        mat.opacity = targetOpacity;
        mat.transparent = targetOpacity < 0.99;
        mat.depthWrite = targetOpacity >= 0.84;

        if (isSelected) {
          mat.emissive.set('#1E6B52');
          mat.emissiveIntensity = 0.28 + pulse * 0.2;
        } else if (isSymptomHit) {
          mat.emissive.set('#E11D48');
          mat.emissiveIntensity = 0.30 + pulse * 0.28;
        } else if (isHovered && !isDimmedByIsolation) {
          mat.emissive.set('#38BDF8');
          mat.emissiveIntensity = 0.2;
        } else {
          mat.emissive.copy(base.emissive);
          mat.emissiveIntensity = base.emissiveIntensity;
        }
      }
    }
  }

  public focusOnPoint(target: Vec3Tuple, offset: Vec3Tuple, duration = 0.52) {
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
    const target: Vec3Tuple = [0, 0.84, 0];
    switch (view) {
      case 'front':
        this.focusOnPoint(target, [0, 0.06, 3.22]);
        break;
      case 'back':
        this.focusOnPoint(target, [0, 0.06, -3.22]);
        break;
      case 'left':
        this.focusOnPoint(target, [3.22, 0.06, 0]);
        break;
      case 'right':
        this.focusOnPoint(target, [-3.22, 0.06, 0]);
        break;
      case 'reset':
      default:
        this.focusOnPoint(target, [0, 0.06, 3.22]);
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

    // Prefer internal structures over translucent skin shell when skin opacity is low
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

  private updateFlowBundle(
    bundle: FlowSystemBundle | null,
    elapsed: number,
    baseSpeed: number,
    pulseBoost: number,
  ) {
    if (!bundle || !bundle.mesh.visible) return;
    const { mesh, curves, particles } = bundle;
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      const curve = curves[p.curveIndex];
      const t = (elapsed * baseSpeed * p.speedScale + p.phaseOffset) % 1;
      curve.getPointAt(t, this.tempVec);
      this.tempDummy.position.copy(this.tempVec);
      // Taper gently at entry/exit ends and surge subtly on systolic beat
      const endFade = Math.sin(t * Math.PI);
      const s = (0.55 + 0.65 * endFade) * (1 + pulseBoost * 0.35);
      this.tempDummy.scale.setScalar(s);
      this.tempDummy.updateMatrix();
      mesh.setMatrixAt(i, this.tempDummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  private resetAnimatedTransforms() {
    const t = this.animatedTargets;
    t.heart?.scale.setScalar(1);
    t.rightLung?.scale.setScalar(1);
    t.leftLung?.scale.setScalar(1);
    t.stomach?.scale.setScalar(1);
    if (t.diaphragm) {
      t.diaphragm.position.y = 0;
      t.diaphragm.scale.setScalar(1);
    }
    if (t.ribcage) {
      t.ribcage.scale.setScalar(1);
      t.ribcage.rotation.x = 0;
    }
    if (t.skin) {
      t.skin.headGroup.rotation.set(0, 0, 0);
      t.skin.torsoGroup.scale.setScalar(1);
      t.skin.leftUpperEyelid.rotation.x = 0;
      t.skin.rightUpperEyelid.rotation.x = 0;
      t.skin.leftArmGroup.rotation.z = 0;
      t.skin.rightArmGroup.rotation.z = 0;
    }
  }

  private animate = () => {
    if (this.disposed) return;
    this.rafId = window.requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // 1. Smooth camera focus interpolation
    if (this.cameraTransition) {
      this.cameraTransition.elapsed += delta;
      const rawT = Math.min(this.cameraTransition.elapsed / this.cameraTransition.duration, 1);
      const ease = 1 - Math.pow(1 - rawT, 3);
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

    // 2. Context-on-point lifelike physiological animations
    const shouldAnimate = this.state.livingMotion && !this.prefersReducedMotion;
    const isActiveMode = this.state.physiologyMode === 'active';

    if (shouldAnimate) {
      // Heartbeat frequency: 72 BPM (1.20 Hz) resting vs 118 BPM (1.97 Hz) active
      const heartHz = isActiveMode ? 1.96 : 1.2;
      const beatCycle = (elapsed * heartHz) % 1;
      const lub = Math.exp(-Math.pow((beatCycle - 0.12) / 0.052, 2));
      const dub = 0.62 * Math.exp(-Math.pow((beatCycle - 0.28) / 0.048, 2));
      const cardiacPulse = lub + dub;

      if (this.animatedTargets.heart) {
        const hs = 1 + cardiacPulse * (isActiveMode ? 0.072 : 0.052);
        this.animatedTargets.heart.scale.set(hs, 1 + cardiacPulse * 0.038, hs);
      }

      // Respiratory cycle: 14/min (0.23 Hz) resting vs 24/min (0.40 Hz) active
      const respRad = elapsed * (isActiveMode ? 2.51 : 1.46);
      // Natural asymmetric inhale/exhale curve
      const breathPhase = 0.5 + 0.5 * Math.sin(respRad);
      const breathDepth = isActiveMode ? 1.48 : 1.0;

      // Bilateral lung expansion
      const lungExpandX = 1 + breathPhase * 0.042 * breathDepth;
      const lungExpandY = 1 + breathPhase * 0.024 * breathDepth;
      const lungExpandZ = 1 + breathPhase * 0.048 * breathDepth;
      this.animatedTargets.rightLung?.scale.set(lungExpandX, lungExpandY, lungExpandZ);
      this.animatedTargets.leftLung?.scale.set(lungExpandX, lungExpandY, lungExpandZ);

      // Thoracic diaphragm descends & flattens on inhale, domes upward on exhale
      if (this.animatedTargets.diaphragm) {
        this.animatedTargets.diaphragm.position.y = -breathPhase * 0.014 * breathDepth;
        this.animatedTargets.diaphragm.scale.set(
          1 + breathPhase * 0.022 * breathDepth,
          1 - breathPhase * 0.12 * breathDepth,
          1 + breathPhase * 0.022 * breathDepth,
        );
      }

      // Ribcage subtle anterior-superior bucket-handle lift on inhale
      if (this.animatedTargets.ribcage) {
        this.animatedTargets.ribcage.scale.set(
          1 + breathPhase * 0.018 * breathDepth,
          1 + breathPhase * 0.01 * breathDepth,
          1 + breathPhase * 0.026 * breathDepth,
        );
        this.animatedTargets.ribcage.rotation.x = -breathPhase * 0.022 * breathDepth;
      }

      // Gentle digestive peristalsis wave
      if (this.animatedTargets.stomach) {
        const peristalsis = Math.sin(elapsed * 0.95) * 0.016;
        this.animatedTargets.stomach.scale.set(1 + peristalsis, 1 - peristalsis * 0.6, 1 + peristalsis);
      }

      // Realistic living outer body micro-motion: chest breathing, relaxed arm sway, head micro-nod & blinking!
      const skinAnim = this.animatedTargets.skin;
      if (skinAnim) {
        skinAnim.torsoGroup.scale.set(
          1 + breathPhase * 0.012 * breathDepth,
          1 + breathPhase * 0.005 * breathDepth,
          1 + breathPhase * 0.020 * breathDepth,
        );

        // Subtle natural resting posture sway of head & relaxed arms synced with breathing
        skinAnim.headGroup.rotation.x =
          Math.sin(respRad - 0.5) * 0.014 * breathDepth + Math.sin(elapsed * 0.42) * 0.008;
        skinAnim.headGroup.rotation.y = Math.sin(elapsed * 0.34) * 0.024;
        skinAnim.headGroup.rotation.z = Math.sin(elapsed * 0.27) * 0.01;

        const armSway = breathPhase * 0.014 * breathDepth;
        skinAnim.leftArmGroup.rotation.z = armSway;
        skinAnim.rightArmGroup.rotation.z = -armSway;

        // Realistic periodic eye blinking (quick close + slightly softer open every ~3.6-5s)
        let blinkAmount = 0;
        if (elapsed >= this.nextBlinkAt) {
          const dtBlink = elapsed - this.nextBlinkAt;
          if (dtBlink <= this.blinkDuration) {
            blinkAmount = Math.sin((dtBlink / this.blinkDuration) * Math.PI);
          } else {
            // Schedule next organic blink interval
            const pseudo = Math.abs(Math.sin(elapsed * 12.9898) * 43758.5453) % 1;
            this.nextBlinkAt = elapsed + 3.1 + pseudo * 2.2;
          }
        }
        const lidAngle = blinkAmount * 0.88;
        skinAnim.leftUpperEyelid.rotation.x = lidAngle;
        skinAnim.rightUpperEyelid.rotation.x = lidAngle;
      }

      // Update live hemodynamic blood flow & neural action-potential particles
      const bloodSpeed = isActiveMode ? 0.52 : 0.30;
      const nerveSpeed = isActiveMode ? 0.82 : 0.48;
      this.updateFlowBundle(this.arterialFlow, elapsed, bloodSpeed, cardiacPulse);
      this.updateFlowBundle(this.venousFlow, elapsed, bloodSpeed * 0.72, cardiacPulse * 0.2);
      this.updateFlowBundle(this.nerveFlow, elapsed, nerveSpeed, 0.25);
    } else {
      this.resetAnimatedTransforms();
    }

    // 3. Emissive highlight pulse on selected / symptom-affected organs
    if (
      this.state.selectedPartId !== null ||
      this.state.highlightedPartIds.length > 0 ||
      this.hoveredPartId !== null
    ) {
      this.updatePartMaterials(elapsed);
    }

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
