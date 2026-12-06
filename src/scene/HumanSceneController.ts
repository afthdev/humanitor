import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ANATOMY_PART_MAP } from '../data/anatomyParts';
import type {
  CameraViewId,
  Gender,
  ProjectedCallout,
  SystemId,
  SystemVisibilityMap,
  Vec3Tuple,
} from '../types/anatomy';
import { buildMuscularSystem } from './builders/buildMuscles';
import { buildAllOrganSystems } from './builders/buildOrgans';
import { buildSkeletonSystem } from './builders/buildSkeleton';
import { buildSkinSystem } from './builders/buildSkin';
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

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 1.08, 2.55);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.94, 0);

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
  } = {};

  private floorRing: THREE.Mesh;
  private floorDisc: THREE.Mesh;

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private pointerDownPos = { x: 0, y: 0 };
  private hoveredPartId: string | null = null;

  private state: SceneVisualState;
  private currentBuiltGender: Gender | null = null;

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

    // 1. Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(this.renderer.domElement);

    // 2. Scene & neutral PBR studio environment
    this.scene = new THREE.Scene();
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.55;

    // 3. Camera & OrbitControls
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.08, 25);
    this.camera.position.copy(DEFAULT_CAMERA_POS);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(DEFAULT_TARGET);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.minDistance = 0.38;
    this.controls.maxDistance = 4.6;
    this.controls.maxPolarAngle = Math.PI * 0.92;
    this.controls.minPolarAngle = Math.PI * 0.06;
    this.controls.panSpeed = 0.7;
    this.controls.rotateSpeed = 0.82;
    this.controls.addEventListener('start', this.handleUserOrbitStart);
    this.controls.update();

    // 4. Studio Lighting Rig
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#CBD5E1', 0.85);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFFDF8', 1.55);
    keyLight.position.set(2.2, 3.2, 2.8);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#D8E8FF', 0.65);
    fillLight.position.set(-2.6, 1.8, 1.4);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#FFEAD5', 0.8);
    rimLight.position.set(0.2, 2.4, -2.8);
    this.scene.add(rimLight);

    // 5. Minimalist Studio Pedestal Base
    const discGeo = new THREE.CircleGeometry(0.42, 48);
    discGeo.rotateX(-Math.PI / 2);
    const discMat = new THREE.MeshBasicMaterial({
      color: '#CBD5E1',
      transparent: true,
      opacity: 0.24,
    });
    this.floorDisc = new THREE.Mesh(discGeo, discMat);
    this.floorDisc.position.y = 0.002;
    this.scene.add(this.floorDisc);

    const ringGeo = new THREE.RingGeometry(0.415, 0.425, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#94A3B8',
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });
    this.floorRing = new THREE.Mesh(ringGeo, ringMat);
    this.floorRing.position.y = 0.004;
    this.scene.add(this.floorRing);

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
      if (obj instanceof THREE.Mesh) {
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

  private rebuildHumanModel(gender: Gender) {
    if (this.humanRoot) {
      this.scene.remove(this.humanRoot);
      this.disposeGroupResources(this.humanRoot);
      this.humanRoot = null;
    }

    this.systemGroups.clear();
    this.partMeshes.clear();
    this.animatedTargets = {};

    const root = new THREE.Group();
    root.name = `human_${gender}`;
    const props = getGenderProportions(gender);

    const skin = buildSkinSystem(props, this.state.skinOpacity);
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

    this.animatedTargets = {
      heart: organs.animatedTargets.heart,
      rightLung: organs.animatedTargets.rightLung,
      leftLung: organs.animatedTargets.leftLung,
    };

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
    const ringMat = this.floorRing.material as THREE.MeshBasicMaterial;
    if (nextState.theme === 'dark') {
      discMat.color.set('#1E293B');
      discMat.opacity = 0.45;
      ringMat.color.set('#475569');
      ringMat.opacity = 0.48;
      this.scene.environmentIntensity = 0.48;
    } else {
      discMat.color.set('#CBD5E1');
      discMat.opacity = 0.28;
      ringMat.color.set('#94A3B8');
      ringMat.opacity = 0.42;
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

    // Refresh material opacity & highlight states
    this.updatePartMaterials(0);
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

        let targetOpacity = 1.0;
        if (sysId === 'integumentary') {
          targetOpacity = hasSymptomFocus ? Math.min(skinOpacity, 0.12) : skinOpacity;
        } else if (sysId === 'muscular' && partId !== 'diaphragm') {
          targetOpacity =
            hasSymptomFocus && !isSymptomHit && !isSelected
              ? Math.min(muscleOpacity, 0.16)
              : muscleOpacity;
        }

        if (isDimmedByIsolation) {
          targetOpacity = Math.min(targetOpacity, 0.09);
        } else if (isSelected || isSymptomHit) {
          targetOpacity = Math.max(targetOpacity, sysId === 'integumentary' ? 0.52 : 1.0);
        }

        mat.opacity = targetOpacity;
        mat.transparent = targetOpacity < 0.99;
        mat.depthWrite = targetOpacity >= 0.84;

        if (isSelected) {
          mat.emissive.set('#2563EB');
          mat.emissiveIntensity = 0.28 + pulse * 0.20;
        } else if (isSymptomHit) {
          mat.emissive.set('#E11D48');
          mat.emissiveIntensity = 0.30 + pulse * 0.28;
        } else if (isHovered && !isDimmedByIsolation) {
          mat.emissive.set('#38BDF8');
          mat.emissiveIntensity = 0.22;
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
    const target: Vec3Tuple = [0, 0.94, 0];
    switch (view) {
      case 'front':
        this.focusOnPoint(target, [0, 0.12, 2.55]);
        break;
      case 'back':
        this.focusOnPoint(target, [0, 0.12, -2.55]);
        break;
      case 'left':
        this.focusOnPoint(target, [2.55, 0.12, 0]);
        break;
      case 'right':
        this.focusOnPoint(target, [-2.55, 0.12, 0]);
        break;
      case 'reset':
      default:
        this.focusOnPoint(target, [0, 0.14, 2.55]);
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
    const skinIsTranslucent = this.state.skinOpacity < 0.55;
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
    // Skip raycasting while actively dragging camera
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

  private animate = () => {
    if (this.disposed) return;
    this.rafId = window.requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // 1. Smooth camera focus interpolation
    if (this.cameraTransition) {
      this.cameraTransition.elapsed += delta;
      const rawT = Math.min(this.cameraTransition.elapsed / this.cameraTransition.duration, 1);
      // Cubic ease-out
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

    // 2. Subtle living vital-sign motion (cardiac double beat + calm breathing)
    if (this.state.livingMotion) {
      if (this.animatedTargets.heart) {
        const beatCycle = (elapsed * 1.15) % 1;
        const lub = Math.exp(-Math.pow((beatCycle - 0.12) / 0.055, 2));
        const dub = 0.65 * Math.exp(-Math.pow((beatCycle - 0.28) / 0.05, 2));
        const s = 1 + (lub + dub) * 0.055;
        this.animatedTargets.heart.scale.setScalar(s);
      }
      const breath = 1 + Math.sin(elapsed * 1.45) * 0.028;
      if (this.animatedTargets.rightLung) {
        this.animatedTargets.rightLung.scale.set(breath, 1 + (breath - 1) * 0.5, breath);
      }
      if (this.animatedTargets.leftLung) {
        this.animatedTargets.leftLung.scale.set(breath, 1 + (breath - 1) * 0.5, breath);
      }
    } else {
      this.animatedTargets.heart?.scale.setScalar(1);
      this.animatedTargets.rightLung?.scale.setScalar(1);
      this.animatedTargets.leftLung?.scale.setScalar(1);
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
    this.disposeGroupResources(this.floorDisc);
    this.disposeGroupResources(this.floorRing);
    this.textures.dispose();
    this.envRenderTarget.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();

    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
