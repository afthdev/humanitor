export type Language = 'en' | 'id';

export type Gender = 'male' | 'female';

export type PhysiologyMode = 'resting' | 'active';

export type SystemId =
  | 'integumentary'
  | 'skeletal'
  | 'muscular'
  | 'cardiovascular'
  | 'respiratory'
  | 'digestive'
  | 'nervous'
  | 'urinary'
  | 'reproductive'
  | 'endocrine';

export type BodyRegion =
  | 'head'
  | 'neck'
  | 'chest'
  | 'abdomen'
  | 'pelvis'
  | 'back'
  | 'upper-limb'
  | 'lower-limb';

export type FilterPresetId =
  | 'full'
  | 'surface'
  | 'skeleton'
  | 'organs'
  | 'muscular'
  | 'nervous'
  | 'circulatory'
  | 'custom';

export type CameraViewId = 'front' | 'back' | 'left' | 'right' | 'reset';

export type SymptomCategory =
  | 'head-neuro'
  | 'chest-cardio'
  | 'respiratory'
  | 'abdominal-digestive'
  | 'musculoskeletal'
  | 'urinary-reproductive'
  | 'systemic';

export type SymptomSeverity = 'mild' | 'moderate' | 'urgent';

export type Vec3Tuple = [number, number, number];

export interface SystemMeta {
  id: SystemId;
  name: string;
  shortLabel: string;
  color: string;
  description: string;
  order: number;
}

export interface AnatomyFact {
  label: string;
  value: string;
}

export interface AnatomyPart {
  id: string;
  name: string;
  latinName: string;
  system: SystemId;
  region: BodyRegion;
  gender?: Gender;
  color: string;
  summary: string;
  functions: string[];
  facts: AnatomyFact[];
  cameraTarget: Vec3Tuple;
  cameraOffset: Vec3Tuple;
  calloutAnchor: Vec3Tuple;
}

export interface Symptom {
  id: string;
  name: string;
  category: SymptomCategory;
  severity: SymptomSeverity;
  gender?: Gender;
  summary: string;
  affectedPartIds: string[];
  possibleCauses: string[];
  whenToSeekCare: string;
  cameraTarget: Vec3Tuple;
  cameraOffset: Vec3Tuple;
}

export type SystemVisibilityMap = Record<SystemId, boolean>;

export interface FilterPreset {
  id: Exclude<FilterPresetId, 'custom'>;
  label: string;
  description: string;
  visibility: SystemVisibilityMap;
  skinOpacity: number;
  muscleOpacity: number;
}

export interface ProjectedCallout {
  partId: string;
  name: string;
  latinName: string;
  color: string;
  x: number;
  y: number;
  visible: boolean;
}
