import type {
  FilterPreset,
  SymptomCategory,
  SystemId,
  SystemMeta,
  SystemVisibilityMap,
} from '../types/anatomy';

export const ANATOMY_SYSTEMS: SystemMeta[] = [
  {
    id: 'integumentary',
    name: 'Body & Skin',
    shortLabel: 'Skin',
    color: '#D8A484',
    description: 'Outer protective integumentary contour and anatomical surface landmarks.',
    order: 0,
  },
  {
    id: 'skeletal',
    name: 'Skeletal System',
    shortLabel: 'Skeleton',
    color: '#E6DEC8',
    description: 'Bones, joints, and cartilage providing structural support and organ protection.',
    order: 1,
  },
  {
    id: 'muscular',
    name: 'Muscular System',
    shortLabel: 'Muscles',
    color: '#C24D4A',
    description: 'Skeletal muscles and diaphragm generating movement, posture, and heat.',
    order: 2,
  },
  {
    id: 'cardiovascular',
    name: 'Cardiovascular',
    shortLabel: 'Heart & Vessels',
    color: '#D6384B',
    description: 'Heart, arterial tree, and venous network circulating oxygenated blood.',
    order: 3,
  },
  {
    id: 'respiratory',
    name: 'Respiratory System',
    shortLabel: 'Lungs',
    color: '#E58E96',
    description: 'Airways and lungs responsible for oxygen intake and carbon dioxide exchange.',
    order: 4,
  },
  {
    id: 'digestive',
    name: 'Digestive System',
    shortLabel: 'Digestive',
    color: '#D6896B',
    description: 'Gastrointestinal tract and accessory organs breaking down and absorbing nutrients.',
    order: 5,
  },
  {
    id: 'nervous',
    name: 'Nervous System',
    shortLabel: 'Nervous',
    color: '#E6B33D',
    description: 'Brain, spinal cord, and peripheral nerves coordinating sensation and motor control.',
    order: 6,
  },
  {
    id: 'urinary',
    name: 'Urinary System',
    shortLabel: 'Urinary',
    color: '#9C4249',
    description: 'Kidneys, ureters, and bladder filtering blood and regulating fluid balance.',
    order: 7,
  },
  {
    id: 'endocrine',
    name: 'Endocrine & Lymphatic',
    shortLabel: 'Endocrine',
    color: '#8B4A73',
    description: 'Hormone-secreting glands and lymphatic immune organs regulating homeostasis.',
    order: 8,
  },
  {
    id: 'reproductive',
    name: 'Reproductive System',
    shortLabel: 'Reproductive',
    color: '#CC6F85',
    description: 'Sex-specific reproductive organs and endocrine structures.',
    order: 9,
  },
];

export const SYSTEM_META_MAP: Record<SystemId, SystemMeta> = Object.fromEntries(
  ANATOMY_SYSTEMS.map((s) => [s.id, s]),
) as Record<SystemId, SystemMeta>;

export function createVisibilityMap(enabled: SystemId[]): SystemVisibilityMap {
  const set = new Set(enabled);
  return {
    integumentary: set.has('integumentary'),
    skeletal: set.has('skeletal'),
    muscular: set.has('muscular'),
    cardiovascular: set.has('cardiovascular'),
    respiratory: set.has('respiratory'),
    digestive: set.has('digestive'),
    nervous: set.has('nervous'),
    urinary: set.has('urinary'),
    reproductive: set.has('reproductive'),
    endocrine: set.has('endocrine'),
  };
}

export const ALL_SYSTEM_IDS: SystemId[] = ANATOMY_SYSTEMS.map((s) => s.id);

export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: 'full',
    label: 'Full Body',
    description:
      'Translucent anatomical body shell revealing skeleton, muscles, and internal organs.',
    visibility: createVisibilityMap(ALL_SYSTEM_IDS),
    skinOpacity: 0.22,
    muscleOpacity: 0.72,
  },
  {
    id: 'surface',
    label: 'Surface',
    description:
      'Lifelike outer human surface with sculpted landmarks, skin micro-texture, and natural living motion.',
    visibility: createVisibilityMap(['integumentary', 'nervous']),
    skinOpacity: 0.98,
    muscleOpacity: 0,
  },
  {
    id: 'skeleton',
    label: 'Skeleton',
    description: 'Complete axial and appendicular skeletal framework with costal cartilage.',
    visibility: createVisibilityMap(['skeletal']),
    skinOpacity: 0,
    muscleOpacity: 0,
  },
  {
    id: 'organs',
    label: 'Organs',
    description:
      'Internal viscera across cardiovascular, respiratory, digestive, urinary, endocrine, and reproductive systems.',
    visibility: createVisibilityMap([
      'integumentary',
      'cardiovascular',
      'respiratory',
      'digestive',
      'urinary',
      'endocrine',
      'reproductive',
    ]),
    skinOpacity: 0.18,
    muscleOpacity: 0,
  },
  {
    id: 'muscular',
    label: 'Muscular',
    description: 'Superficial skeletal muscles layered over the bone structure.',
    visibility: createVisibilityMap(['skeletal', 'muscular']),
    skinOpacity: 0,
    muscleOpacity: 0.96,
  },
  {
    id: 'nervous',
    label: 'Nervous',
    description: 'Brain, spinal cord, and major peripheral nerve pathways within a ghosted frame.',
    visibility: createVisibilityMap(['integumentary', 'skeletal', 'nervous']),
    skinOpacity: 0.16,
    muscleOpacity: 0,
  },
  {
    id: 'circulatory',
    label: 'Vessels',
    description: 'Heart, arterial tree, and venous network with live hemodynamic blood flow.',
    visibility: createVisibilityMap(['integumentary', 'cardiovascular']),
    skinOpacity: 0.18,
    muscleOpacity: 0,
  },
];

export const SYMPTOM_CATEGORIES: { id: SymptomCategory; label: string; color: string }[] = [
  { id: 'head-neuro', label: 'Head & Neurological', color: '#E6B33D' },
  { id: 'chest-cardio', label: 'Chest & Cardiac', color: '#D6384B' },
  { id: 'respiratory', label: 'Breathing & Airways', color: '#E58E96' },
  { id: 'abdominal-digestive', label: 'Abdomen & Digestive', color: '#D6896B' },
  { id: 'musculoskeletal', label: 'Bones, Joints & Muscles', color: '#C24D4A' },
  { id: 'urinary-reproductive', label: 'Urinary & Reproductive', color: '#9C4249' },
  { id: 'systemic', label: 'Endocrine & Systemic', color: '#8B4A73' },
];
