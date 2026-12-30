import * as THREE from 'three';
import type { SystemId } from '../types/anatomy';
import type { ProceduralTextureSet } from './textures';

/**
 * Required CC BY 4.0 attribution for the medical 3D anatomical models
 * derived from BodyParts3D (DBCLS), HuBMAP Human Reference Atlas, and MakeHuman via open-anatomy-3d.
 */
export const OPEN_ANATOMY_ATTRIBUTION_EN =
  '3D Anatomy: BodyParts3D © DBCLS (CC BY 4.0), Human Reference Atlas © HuBMAP (CC BY 4.0), MakeHuman (CC0), via open-anatomy-3d (CC BY 4.0).';

export const OPEN_ANATOMY_ATTRIBUTION_ID =
  'Anatomi 3D: BodyParts3D © DBCLS (CC BY 4.0), Human Reference Atlas © HuBMAP (CC BY 4.0), MakeHuman (CC0), melalui open-anatomy-3d (CC BY 4.0).';

export type AnatomicalMaterialPreset =
  | 'skin'
  | 'bone'
  | 'teeth'
  | 'muscle'
  | 'diaphragm'
  | 'heart'
  | 'artery'
  | 'vein'
  | 'pulmonary'
  | 'lung'
  | 'airway'
  | 'liver'
  | 'gallbladder'
  | 'stomach'
  | 'intestine'
  | 'colon'
  | 'pancreas'
  | 'spleen'
  | 'brain'
  | 'nerve'
  | 'eye'
  | 'kidney'
  | 'bladder'
  | 'endocrine'
  | 'reproductive'
  | 'breast';

export interface GlbNodeMapping {
  partId: string;
  systemId: SystemId;
  preset: AnatomicalMaterialPreset;
  /** World-space tiles per meter for seamless box-projected PBR textures */
  uvTilesPerMeter: number;
  /** Marks anterior chest/abdomen muscle shells that fade gently when viewing deep organs */
  isAnteriorTorsoWall?: boolean;
  /** Marks cranial vault so translucent viewing reveals the 3D cerebral cortex inside */
  isCranialVault?: boolean;
}

/**
 * Maps every named medical mesh node in `anatomy-male.glb` (128 meshes) and
 * `anatomy-female.glb` (133 meshes) to Humanitor's 10 anatomical systems,
 * 80 interactive anatomy catalog IDs, and physically-based material presets.
 */
export const GLB_NODE_MAP: Record<string, GlbNodeMapping> = {
  // INTEGUMENTARY
  skin: { partId: 'skin_torso', systemId: 'integumentary', preset: 'skin', uvTilesPerMeter: 5.5 },

  // SKELETAL
  skull: {
    partId: 'cranium',
    systemId: 'skeletal',
    preset: 'bone',
    uvTilesPerMeter: 6,
    isCranialVault: true,
  },
  mandible: { partId: 'mandible', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 7 },
  spine_cervical: { partId: 'cervical_spine', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 8 },
  spine_thoracic: { partId: 'thoracic_spine', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 7 },
  spine_lumbar: { partId: 'lumbar_spine', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 7 },
  sternum: { partId: 'sternum', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 7 },
  ribs_l: { partId: 'ribcage', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 6 },
  ribs_r: { partId: 'ribcage', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 6 },
  clavicle_l: { partId: 'clavicle', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 8 },
  clavicle_r: { partId: 'clavicle', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 8 },
  scapula_l: { partId: 'scapula', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 7 },
  scapula_r: { partId: 'scapula', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 7 },
  pelvis: { partId: 'pelvis', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 6 },
  humerus_l: { partId: 'humerus', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 6 },
  humerus_r: { partId: 'humerus', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 6 },
  forearm_l: { partId: 'radius_ulna', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 7 },
  forearm_r: { partId: 'radius_ulna', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 7 },
  hand_l: { partId: 'hand_bones', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 10 },
  hand_r: { partId: 'hand_bones', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 10 },
  femur_l: { partId: 'femur', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 5.5 },
  femur_r: { partId: 'femur', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 5.5 },
  patella_l: { partId: 'patella', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 10 },
  patella_r: { partId: 'patella', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 10 },
  lower_leg_l: { partId: 'tibia_fibula', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 6 },
  lower_leg_r: { partId: 'tibia_fibula', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 6 },
  foot_l: { partId: 'foot_bones', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 9 },
  foot_r: { partId: 'foot_bones', systemId: 'skeletal', preset: 'bone', uvTilesPerMeter: 9 },
  teeth: { partId: 'teeth', systemId: 'digestive', preset: 'teeth', uvTilesPerMeter: 14 },

  // MUSCULAR
  neck_muscles_l: { partId: 'neck_muscles', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 8 },
  neck_muscles_r: { partId: 'neck_muscles', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 8 },
  trapezius_l: { partId: 'trapezius', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6.5 },
  trapezius_r: { partId: 'trapezius', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6.5 },
  deltoid_l: { partId: 'deltoids', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  deltoid_r: { partId: 'deltoids', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  rotator_cuff_l: { partId: 'deltoids', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  rotator_cuff_r: { partId: 'deltoids', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  shoulder_muscles_l: { partId: 'deltoids', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  shoulder_muscles_r: { partId: 'deltoids', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  chest_muscles_l: {
    partId: 'pectorals',
    systemId: 'muscular',
    preset: 'muscle',
    uvTilesPerMeter: 6.5,
    isAnteriorTorsoWall: true,
  },
  chest_muscles_r: {
    partId: 'pectorals',
    systemId: 'muscular',
    preset: 'muscle',
    uvTilesPerMeter: 6.5,
    isAnteriorTorsoWall: true,
  },
  intercostals_l: {
    partId: 'pectorals',
    systemId: 'muscular',
    preset: 'muscle',
    uvTilesPerMeter: 7.5,
    isAnteriorTorsoWall: true,
  },
  intercostals_r: {
    partId: 'pectorals',
    systemId: 'muscular',
    preset: 'muscle',
    uvTilesPerMeter: 7.5,
    isAnteriorTorsoWall: true,
  },
  back_muscles_l: { partId: 'latissimus', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6.0 },
  back_muscles_r: { partId: 'latissimus', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6.0 },
  abdominal_muscles: {
    partId: 'rectus_abdominis',
    systemId: 'muscular',
    preset: 'muscle',
    uvTilesPerMeter: 6.5,
    isAnteriorTorsoWall: true,
  },
  pelvic_floor: { partId: 'rectus_abdominis', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 8 },
  diaphragm: { partId: 'diaphragm', systemId: 'muscular', preset: 'diaphragm', uvTilesPerMeter: 7 },
  upper_arm_muscles_l: { partId: 'biceps_triceps', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  upper_arm_muscles_r: { partId: 'biceps_triceps', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  forearm_muscles_l: { partId: 'forearm_muscles', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 8.5 },
  forearm_muscles_r: { partId: 'forearm_muscles', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 8.5 },
  hand_muscles_l: { partId: 'forearm_muscles', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 11 },
  hand_muscles_r: { partId: 'forearm_muscles', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 11 },
  gluteal_l: { partId: 'gluteals', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6 },
  gluteal_r: { partId: 'gluteals', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6 },
  quadriceps_l: { partId: 'quadriceps', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6 },
  quadriceps_r: { partId: 'quadriceps', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6 },
  adductors_l: { partId: 'quadriceps', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6.5 },
  adductors_r: { partId: 'quadriceps', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6.5 },
  iliopsoas_l: { partId: 'hip_flexors', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7 },
  iliopsoas_r: { partId: 'hip_flexors', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7 },
  hamstrings_l: { partId: 'hamstrings', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6 },
  hamstrings_r: { partId: 'hamstrings', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 6 },
  calf_l: { partId: 'calves', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7 },
  calf_r: { partId: 'calves', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7 },
  shin_muscles_l: { partId: 'tibialis_anterior', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  shin_muscles_r: { partId: 'tibialis_anterior', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 7.5 },
  foot_muscles_l: { partId: 'tibialis_anterior', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 10 },
  foot_muscles_r: { partId: 'tibialis_anterior', systemId: 'muscular', preset: 'muscle', uvTilesPerMeter: 10 },

  // CARDIOVASCULAR
  heart: { partId: 'heart', systemId: 'cardiovascular', preset: 'heart', uvTilesPerMeter: 9 },
  coronary_arteries: { partId: 'heart', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 14 },
  aorta: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 10 },
  arteries_thorax: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 10 },
  arteries_abdomen: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 10 },
  arteries_head: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 12 },
  arteries_pelvis: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 10 },
  arteries_arm_l: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 10 },
  arteries_arm_r: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 10 },
  arteries_leg_l: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 10 },
  arteries_leg_r: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 10 },
  carotid_l: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 12 },
  carotid_r: { partId: 'aorta_arteries', systemId: 'cardiovascular', preset: 'artery', uvTilesPerMeter: 12 },
  vena_cava_superior: { partId: 'vena_cava_veins', systemId: 'cardiovascular', preset: 'vein', uvTilesPerMeter: 10 },
  vena_cava_inferior: { partId: 'vena_cava_veins', systemId: 'cardiovascular', preset: 'vein', uvTilesPerMeter: 10 },
  veins_thorax: { partId: 'vena_cava_veins', systemId: 'cardiovascular', preset: 'vein', uvTilesPerMeter: 10 },
  veins_abdomen: { partId: 'vena_cava_veins', systemId: 'cardiovascular', preset: 'vein', uvTilesPerMeter: 10 },
  veins_pelvis: { partId: 'vena_cava_veins', systemId: 'cardiovascular', preset: 'vein', uvTilesPerMeter: 10 },
  veins_arm_l: { partId: 'vena_cava_veins', systemId: 'cardiovascular', preset: 'vein', uvTilesPerMeter: 10 },
  veins_arm_r: { partId: 'vena_cava_veins', systemId: 'cardiovascular', preset: 'vein', uvTilesPerMeter: 10 },
  veins_leg_l: { partId: 'vena_cava_veins', systemId: 'cardiovascular', preset: 'vein', uvTilesPerMeter: 10 },
  veins_leg_r: { partId: 'vena_cava_veins', systemId: 'cardiovascular', preset: 'vein', uvTilesPerMeter: 10 },
  pulmonary_vessels: { partId: 'pulmonary_vessels', systemId: 'cardiovascular', preset: 'pulmonary', uvTilesPerMeter: 11 },

  // RESPIRATORY
  lung_r: { partId: 'right_lung', systemId: 'respiratory', preset: 'lung', uvTilesPerMeter: 6.5 },
  lung_l: { partId: 'left_lung', systemId: 'respiratory', preset: 'lung', uvTilesPerMeter: 6.5 },
  trachea: { partId: 'larynx_trachea', systemId: 'respiratory', preset: 'airway', uvTilesPerMeter: 10 },
  bronchi: { partId: 'larynx_trachea', systemId: 'respiratory', preset: 'airway', uvTilesPerMeter: 10 },
  larynx: { partId: 'larynx_trachea', systemId: 'respiratory', preset: 'airway', uvTilesPerMeter: 12 },
  pharynx: { partId: 'larynx_trachea', systemId: 'respiratory', preset: 'airway', uvTilesPerMeter: 11 },

  // DIGESTIVE
  tongue: { partId: 'oral_tongue_salivary', systemId: 'digestive', preset: 'stomach', uvTilesPerMeter: 12 },
  salivary_glands: { partId: 'oral_tongue_salivary', systemId: 'digestive', preset: 'pancreas', uvTilesPerMeter: 12 },
  esophagus: { partId: 'esophagus', systemId: 'digestive', preset: 'stomach', uvTilesPerMeter: 10 },
  liver: { partId: 'liver', systemId: 'digestive', preset: 'liver', uvTilesPerMeter: 6.5 },
  gallbladder: { partId: 'gallbladder', systemId: 'digestive', preset: 'gallbladder', uvTilesPerMeter: 12 },
  stomach: { partId: 'stomach', systemId: 'digestive', preset: 'stomach', uvTilesPerMeter: 7.5 },
  pancreas: { partId: 'pancreas', systemId: 'digestive', preset: 'pancreas', uvTilesPerMeter: 9 },
  small_intestine: { partId: 'small_intestine', systemId: 'digestive', preset: 'intestine', uvTilesPerMeter: 9 },
  colon: { partId: 'large_intestine', systemId: 'digestive', preset: 'colon', uvTilesPerMeter: 8 },
  appendix: { partId: 'large_intestine', systemId: 'digestive', preset: 'colon', uvTilesPerMeter: 12 },

  // NERVOUS & SENSES
  brain: { partId: 'cerebrum', systemId: 'nervous', preset: 'brain', uvTilesPerMeter: 7.5 },
  cerebellum: { partId: 'cerebellum', systemId: 'nervous', preset: 'brain', uvTilesPerMeter: 10 },
  brainstem: { partId: 'brainstem', systemId: 'nervous', preset: 'brain', uvTilesPerMeter: 10 },
  spinal_cord: { partId: 'spinal_cord', systemId: 'nervous', preset: 'nerve', uvTilesPerMeter: 10 },
  cranial_nerves: { partId: 'eyes_optic', systemId: 'nervous', preset: 'nerve', uvTilesPerMeter: 14 },
  eye_l: { partId: 'eyes_optic', systemId: 'nervous', preset: 'eye', uvTilesPerMeter: 14 },
  eye_r: { partId: 'eyes_optic', systemId: 'nervous', preset: 'eye', uvTilesPerMeter: 14 },

  // ENDOCRINE & LYMPHATIC
  pituitary: { partId: 'pituitary_gland', systemId: 'endocrine', preset: 'endocrine', uvTilesPerMeter: 14 },
  thymus: { partId: 'thymus', systemId: 'endocrine', preset: 'endocrine', uvTilesPerMeter: 10 },
  spleen: { partId: 'spleen', systemId: 'endocrine', preset: 'spleen', uvTilesPerMeter: 9 },
  adrenal_l: { partId: 'adrenal_glands', systemId: 'endocrine', preset: 'endocrine', uvTilesPerMeter: 12 },
  adrenal_r: { partId: 'adrenal_glands', systemId: 'endocrine', preset: 'endocrine', uvTilesPerMeter: 12 },

  // URINARY
  kidney_l: { partId: 'kidneys', systemId: 'urinary', preset: 'kidney', uvTilesPerMeter: 9 },
  kidney_r: { partId: 'kidneys', systemId: 'urinary', preset: 'kidney', uvTilesPerMeter: 9 },
  ureter_l: { partId: 'ureters_bladder', systemId: 'urinary', preset: 'bladder', uvTilesPerMeter: 11 },
  ureter_r: { partId: 'ureters_bladder', systemId: 'urinary', preset: 'bladder', uvTilesPerMeter: 11 },
  bladder: { partId: 'ureters_bladder', systemId: 'urinary', preset: 'bladder', uvTilesPerMeter: 9 },

  // REPRODUCTIVE
  prostate: { partId: 'prostate', systemId: 'reproductive', preset: 'reproductive', uvTilesPerMeter: 12 },
  reproductive: { partId: 'testes', systemId: 'reproductive', preset: 'reproductive', uvTilesPerMeter: 10 },
  uterus: { partId: 'uterus', systemId: 'reproductive', preset: 'reproductive', uvTilesPerMeter: 10 },
  vagina: { partId: 'uterus', systemId: 'reproductive', preset: 'reproductive', uvTilesPerMeter: 10 },
  ovary_l: { partId: 'ovaries', systemId: 'reproductive', preset: 'endocrine', uvTilesPerMeter: 12 },
  ovary_r: { partId: 'ovaries', systemId: 'reproductive', preset: 'endocrine', uvTilesPerMeter: 12 },
  fallopian_tubes: { partId: 'ovaries', systemId: 'reproductive', preset: 'reproductive', uvTilesPerMeter: 12 },
  breast_l: { partId: 'mammary_glands', systemId: 'reproductive', preset: 'breast', uvTilesPerMeter: 8 },
  breast_r: { partId: 'mammary_glands', systemId: 'reproductive', preset: 'breast', uvTilesPerMeter: 8 },
};

/**
 * Generates seamless world-space box-projected UVs (`uv` attribute) for glTF meshes
 * that ship without `TEXCOORD_0` (such as quantized BodyParts3D meshes).
 * Projects each vertex onto XY, XZ, or YZ according to its dominant surface normal,
 * scaled in real-world meters so PBR normal/roughness/albedo maps tile at consistent anatomical scale.
 */
export function generateWorldBoxUVs(
  geometry: THREE.BufferGeometry,
  worldMatrix: THREE.Matrix4,
  tilesPerMeter = 6,
): void {
  const posAttr = geometry.getAttribute('position');
  if (!posAttr) return;

  let normAttr = geometry.getAttribute('normal');
  if (!normAttr) {
    geometry.computeVertexNormals();
    normAttr = geometry.getAttribute('normal');
  }

  const count = posAttr.count;
  const uvs = new Float32Array(count * 2);
  const vPos = new THREE.Vector3();
  const vNorm = new THREE.Vector3();
  const normalMat = new THREE.Matrix3().getNormalMatrix(worldMatrix);

  for (let i = 0; i < count; i += 1) {
    vPos.fromBufferAttribute(posAttr, i).applyMatrix4(worldMatrix);
    if (normAttr) {
      vNorm.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
    } else {
      vNorm.set(0, 0, 1);
    }

    const ax = Math.abs(vNorm.x);
    const ay = Math.abs(vNorm.y);
    const az = Math.abs(vNorm.z);

    let u: number;
    let v: number;
    if (ax >= ay && ax >= az) {
      // X-facing surface -> project onto (Z, Y)
      u = vPos.z * tilesPerMeter;
      v = vPos.y * tilesPerMeter;
    } else if (ay >= ax && ay >= az) {
      // Y-facing surface -> project onto (X, Z)
      u = vPos.x * tilesPerMeter;
      v = vPos.z * tilesPerMeter;
    } else {
      // Z-facing surface -> project onto (X, Y)
      u = vPos.x * tilesPerMeter;
      v = vPos.y * tilesPerMeter;
    }

    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }

  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Creates a layer-calibrated MeshPhysicalMaterial with biological realism:
 * - Bone: porous normal map, warm ivory albedo, matte roughness (0.72), zero plastic gloss
 * - Muscle: striated myofibril normal + albedo, wet fascia clearcoat (0.36), deep crimson subsurface sheen
 * - Internal Organs: slick wet serous membrane high clearcoat (0.86), low roughness (0.22), rosy sheen
 * - Skin: micro-pore normal, natural oils clearcoat (0.15), warm dermal subsurface sheen
 */
export function createAnatomicalMaterial(
  preset: AnatomicalMaterialPreset,
  textures: ProceduralTextureSet,
  skinOpacity: number,
  muscleOpacity: number,
): THREE.MeshPhysicalMaterial {
  switch (preset) {
    case 'skin':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#DFB69D'),
        map: textures.skinAlbedo,
        normalMap: textures.skinNormal,
        normalScale: new THREE.Vector2(0.24, 0.24),
        roughnessMap: textures.skinRoughness,
        roughness: 0.64,
        metalness: 0.0,
        clearcoat: 0.05,
        clearcoatRoughness: 0.62,
        sheen: 0.36,
        sheenRoughness: 0.68,
        sheenColor: new THREE.Color('#EBA88E'),
        transparent: skinOpacity < 0.99,
        opacity: skinOpacity,
        depthWrite: skinOpacity >= 0.85,
        side: THREE.FrontSide,
      });

    case 'bone':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#EFE6D2'),
        map: textures.boneAlbedo,
        normalMap: textures.boneNormal,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: textures.boneRoughness,
        roughness: 0.74,
        metalness: 0.02,
        clearcoat: 0.04,
        clearcoatRoughness: 0.7,
        sheen: 0.12,
        sheenColor: new THREE.Color('#FFF8EA'),
      });

    case 'teeth':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#FAF6EC'),
        roughness: 0.18,
        metalness: 0.02,
        clearcoat: 0.78,
        clearcoatRoughness: 0.12,
      });

    case 'muscle':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E8B6AE'),
        map: textures.muscleAlbedo,
        normalMap: textures.muscleNormal,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughnessMap: textures.muscleRoughness,
        roughness: 0.46,
        metalness: 0.02,
        clearcoat: 0.36,
        clearcoatRoughness: 0.24,
        sheen: 0.42,
        sheenRoughness: 0.48,
        sheenColor: new THREE.Color('#C44A42'),
        transparent: muscleOpacity < 0.99,
        opacity: muscleOpacity,
        depthWrite: muscleOpacity >= 0.85,
      });

    case 'diaphragm':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#D4726A'),
        map: textures.muscleAlbedo,
        normalMap: textures.muscleNormal,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughness: 0.42,
        metalness: 0.02,
        clearcoat: 0.45,
        clearcoatRoughness: 0.22,
        sheen: 0.36,
        sheenColor: new THREE.Color('#F2B5A8'),
        side: THREE.DoubleSide,
      });

    case 'heart':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#AE2634'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughnessMap: textures.organRoughness,
        roughness: 0.22,
        metalness: 0.02,
        clearcoat: 0.90,
        clearcoatRoughness: 0.10,
        sheen: 0.35,
        sheenColor: new THREE.Color('#FF9E9E'),
      });

    case 'artery':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#CC2639'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.25, 0.25),
        roughness: 0.22,
        metalness: 0.03,
        clearcoat: 0.82,
        clearcoatRoughness: 0.12,
        sheen: 0.28,
        sheenColor: new THREE.Color('#FFA8B0'),
      });

    case 'vein':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#2360A8'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.25, 0.25),
        roughness: 0.24,
        metalness: 0.03,
        clearcoat: 0.78,
        clearcoatRoughness: 0.14,
        sheen: 0.25,
        sheenColor: new THREE.Color('#9AC8FF'),
      });

    case 'pulmonary':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#7C47A6'),
        roughness: 0.24,
        metalness: 0.03,
        clearcoat: 0.76,
        clearcoatRoughness: 0.14,
      });

    case 'lung':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#F2CED2'),
        map: textures.lungAlbedo,
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.30,
        metalness: 0.01,
        clearcoat: 0.72,
        clearcoatRoughness: 0.16,
        sheen: 0.38,
        sheenColor: new THREE.Color('#FFC4CC'),
      });

    case 'airway':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#CBE0EC'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.32, 0.32),
        roughness: 0.34,
        metalness: 0.02,
        clearcoat: 0.48,
        clearcoatRoughness: 0.22,
      });

    case 'liver':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#722726'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.36, 0.36),
        roughnessMap: textures.organRoughness,
        roughness: 0.18,
        metalness: 0.02,
        clearcoat: 0.94,
        clearcoatRoughness: 0.09,
        sheen: 0.28,
        sheenColor: new THREE.Color('#D68078'),
      });

    case 'gallbladder':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#427E4E'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.30, 0.30),
        roughness: 0.22,
        metalness: 0.02,
        clearcoat: 0.88,
        clearcoatRoughness: 0.11,
      });

    case 'stomach':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#D87B6E'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.42, 0.42),
        roughnessMap: textures.organRoughness,
        roughness: 0.25,
        metalness: 0.02,
        clearcoat: 0.84,
        clearcoatRoughness: 0.12,
        sheen: 0.34,
        sheenColor: new THREE.Color('#FFB8AE'),
      });

    case 'intestine':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E09585'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.46, 0.46),
        roughnessMap: textures.organRoughness,
        roughness: 0.24,
        metalness: 0.01,
        clearcoat: 0.86,
        clearcoatRoughness: 0.12,
        sheen: 0.38,
        sheenColor: new THREE.Color('#FFC6B8'),
      });

    case 'colon':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#C47264'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.48, 0.48),
        roughnessMap: textures.organRoughness,
        roughness: 0.28,
        metalness: 0.01,
        clearcoat: 0.80,
        clearcoatRoughness: 0.14,
        sheen: 0.32,
        sheenColor: new THREE.Color('#F2B2A4'),
      });

    case 'pancreas':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E0B660'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughness: 0.32,
        metalness: 0.01,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18,
      });

    case 'spleen':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#6F2E44'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.38, 0.38),
        roughness: 0.20,
        metalness: 0.02,
        clearcoat: 0.90,
        clearcoatRoughness: 0.10,
      });

    case 'brain':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#F2C2BA'),
        map: textures.brainAlbedo,
        normalMap: textures.brainNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.32,
        metalness: 0.01,
        clearcoat: 0.70,
        clearcoatRoughness: 0.16,
        sheen: 0.32,
        sheenColor: new THREE.Color('#FFDCD6'),
      });

    case 'nerve':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#EAB844'),
        roughness: 0.32,
        metalness: 0.02,
        clearcoat: 0.45,
        clearcoatRoughness: 0.24,
        sheen: 0.45,
        sheenColor: new THREE.Color('#FFF2BA'),
      });

    case 'eye':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#F4EFE8'),
        roughness: 0.10,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      });

    case 'kidney':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#803230'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.36, 0.36),
        roughness: 0.22,
        metalness: 0.02,
        clearcoat: 0.88,
        clearcoatRoughness: 0.11,
      });

    case 'bladder':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#D49472'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.38, 0.38),
        roughness: 0.28,
        metalness: 0.01,
        clearcoat: 0.78,
        clearcoatRoughness: 0.15,
      });

    case 'endocrine':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#DCA668'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.42, 0.42),
        roughness: 0.30,
        metalness: 0.01,
        clearcoat: 0.70,
        clearcoatRoughness: 0.18,
      });

    case 'breast':
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E8A69C'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.45, 0.45),
        roughness: 0.34,
        metalness: 0.01,
        clearcoat: 0.62,
        clearcoatRoughness: 0.22,
        sheen: 0.42,
        sheenColor: new THREE.Color('#FFD2CA'),
      });

    case 'reproductive':
    default:
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#CC6D78'),
        normalMap: textures.organNormal,
        normalScale: new THREE.Vector2(0.38, 0.38),
        roughness: 0.26,
        metalness: 0.01,
        clearcoat: 0.82,
        clearcoatRoughness: 0.13,
        sheen: 0.35,
        sheenColor: new THREE.Color('#FFB8C2'),
      });
  }
}

/**
 * Resolves a Three.js GLTFLoader mesh name (which may have a `_1` suffix when a parent
 * group shares the same node name, such as `skin` -> `skin_1`) to its canonical GLB catalog key.
 */
export function resolveGlbNodeKey(meshName: string, parentName?: string): string | null {
  if (GLB_NODE_MAP[meshName]) return meshName;
  const stripped = meshName.replace(/_\d+$/, '');
  if (GLB_NODE_MAP[stripped]) return stripped;
  if (parentName && GLB_NODE_MAP[parentName]) return parentName;
  return null;
}

/**
 * Resolves a raycast hit point on the unified `skin` mesh to the corresponding
 * Humanitor integumentary part (`skin_head_neck`, `skin_torso`, or `skin_limbs`).
 */
export function resolveSkinRegionFromHit(
  hitPoint: THREE.Vector3,
  modelHeight: number,
): 'skin_head_neck' | 'skin_torso' | 'skin_limbs' {
  const normY = hitPoint.y / Math.max(1.2, modelHeight);
  if (normY >= 0.82) return 'skin_head_neck';
  if (normY < 0.47) return 'skin_limbs';
  if (Math.abs(hitPoint.x) > 0.19) return 'skin_limbs';
  return 'skin_torso';
}
