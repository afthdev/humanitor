import type {
  FilterPresetId,
  Language,
  SymptomCategory,
  SymptomSeverity,
  SystemId,
} from '../types/anatomy';

export interface UiStrings {
  male: string;
  female: string;
  modelGenderAria: string;
  searchPlaceholder: string;
  searchAria: string;
  clearSearch: string;
  install: string;
  installTitle: string;
  switchToDark: string;
  switchToLight: string;
  darkMode: string;
  lightMode: string;
  showPanel: string;
  hidePanel: string;
  languageAria: string;

  // Camera controls
  cameraAria: string;
  front: string;
  back: string;
  side: string;
  resetCamera: string;
  pauseVitalMotion: string;
  playVitalMotion: string;
  toggleVitalMotionAria: string;

  // Live Vitals HUD
  vitalsAria: string;
  physiologyModeAria: string;
  resting: string;
  active: string;
  bpmLabel: string;
  respLabel: string;
  skipToContent: string;

  // Filter dock & layers
  presetsAria: string;
  layers: string;
  layersDialogAria: string;
  anatomicalLayers: string;
  closeLayers: string;
  skinShell: string;
  muscles: string;
  scrollLeft: string;
  scrollRight: string;

  // Stage banners & fallback
  viewportAria: string;
  webglUnavailableTitle: string;
  webglUnavailableSub: string;
  structuresHighlighted: (count: number) => string;
  clearSymptomHighlight: string;
  isolatedPrefix: string;
  exitIsolate: string;

  // Inspector panel
  inspectorAria: string;
  tabAnatomy: string;
  tabSymptoms: string;
  allAnatomySystems: string;
  allSymptoms: string;
  focus3D: string;
  isolate: string;
  showAll: string;
  keyFunctions: string;
  anatomicalFacts: string;
  relatedSymptoms: string;
  highlightedOnModel: string;
  commonCauses: string;
  whenToSeekCare: string;
  disclaimerDetail: string;
  disclaimerDirectory: string;
  linkedStructures: (count: number) => string;
  noAnatomyMatch: (query: string) => string;
  noSymptomMatch: (query: string) => string;
  severityLabel: Record<SymptomSeverity, string>;

  // Systems, Presets, Categories
  systems: Record<SystemId, { name: string; shortLabel: string; description: string }>;
  presets: Record<Exclude<FilterPresetId, 'custom'>, { label: string; description: string }>;
  symptomCategories: Record<SymptomCategory, string>;
}

export const UI_STRINGS: Record<Language, UiStrings> = {
  en: {
    male: 'Male',
    female: 'Female',
    modelGenderAria: 'Model gender',
    searchPlaceholder: 'Search organs, bones, symptoms...',
    searchAria: 'Search anatomy and symptoms',
    clearSearch: 'Clear search',
    install: 'Install',
    installTitle: 'Install Humanitor PWA',
    switchToDark: 'Switch to dark theme',
    switchToLight: 'Switch to light theme',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
    showPanel: 'Show anatomy panel',
    hidePanel: 'Hide anatomy panel',
    languageAria: 'Language',

    cameraAria: 'Camera orientation',
    front: 'Front',
    back: 'Back',
    side: 'Side',
    resetCamera: 'Reset camera view',
    pauseVitalMotion: 'Pause heartbeat & breathing',
    playVitalMotion: 'Play heartbeat & breathing',
    toggleVitalMotionAria: 'Toggle vital sign animation',

    vitalsAria: 'Live physiological vital signs',
    physiologyModeAria: 'Physiological state',
    resting: 'Rest',
    active: 'Active',
    bpmLabel: 'BPM',
    respLabel: '/min',
    skipToContent: 'Skip to anatomy workspace',

    presetsAria: 'Model filter presets',
    layers: 'Layers',
    layersDialogAria: 'Customize anatomical layers',
    anatomicalLayers: 'Anatomical Layers',
    closeLayers: 'Close layers',
    skinShell: 'Skin Shell',
    muscles: 'Muscles',
    scrollLeft: 'Scroll filters left',
    scrollRight: 'Scroll filters right',

    viewportAria: 'Interactive 3D human anatomy model',
    webglUnavailableTitle: '3D WebGL preview unavailable',
    webglUnavailableSub:
      'Your browser environment does not expose WebGL. You can still browse all anatomy systems and symptoms in the directory.',
    structuresHighlighted: (n) => `${n} structures highlighted`,
    clearSymptomHighlight: 'Clear symptom highlight',
    isolatedPrefix: 'Isolated:',
    exitIsolate: 'Exit isolate mode',

    inspectorAria: 'Anatomy and symptoms directory',
    tabAnatomy: 'Anatomy',
    tabSymptoms: 'Symptoms',
    allAnatomySystems: 'All anatomy systems',
    allSymptoms: 'All symptoms',
    focus3D: 'Focus 3D',
    isolate: 'Isolate',
    showAll: 'Show All',
    keyFunctions: 'Key Functions',
    anatomicalFacts: 'Anatomical Facts',
    relatedSymptoms: 'Related Symptoms',
    highlightedOnModel: 'Highlighted on 3D Model',
    commonCauses: 'Common Possible Causes',
    whenToSeekCare: 'When to seek care',
    disclaimerDetail:
      'Educational anatomy reference only — not a substitute for professional medical diagnosis.',
    disclaimerDirectory:
      'Select any symptom to highlight its linked anatomical structures directly on the 3D model.',
    linkedStructures: (n) => `${n} linked structures`,
    noAnatomyMatch: (q) => `No anatomical structures match “${q}”.`,
    noSymptomMatch: (q) => `No symptoms match “${q}”.`,
    severityLabel: {
      mild: 'Common / Mild',
      moderate: 'Moderate Evaluation',
      urgent: 'Urgent Awareness',
    },

    systems: {
      integumentary: {
        name: 'Body & Skin',
        shortLabel: 'Skin',
        description: 'Outer protective integumentary contour and anatomical surface landmarks.',
      },
      skeletal: {
        name: 'Skeletal System',
        shortLabel: 'Skeleton',
        description: 'Bones, joints, ligaments, and cartilage providing structural support.',
      },
      muscular: {
        name: 'Muscular System',
        shortLabel: 'Muscles',
        description: 'Skeletal muscles and diaphragm generating movement, posture, and heat.',
      },
      cardiovascular: {
        name: 'Cardiovascular',
        shortLabel: 'Heart & Vessels',
        description: 'Heart, arterial tree, pulmonary vessels, and venous network.',
      },
      respiratory: {
        name: 'Respiratory System',
        shortLabel: 'Lungs',
        description: 'Sinuses, airways, and lungs responsible for oxygen and CO2 exchange.',
      },
      digestive: {
        name: 'Digestive System',
        shortLabel: 'Digestive',
        description: 'Oral cavity, GI tract, and accessory organs digesting and absorbing nutrients.',
      },
      nervous: {
        name: 'Nervous & Senses',
        shortLabel: 'Nervous',
        description: 'Brain, eyes, inner ears, spinal cord, and peripheral nerves.',
      },
      urinary: {
        name: 'Urinary System',
        shortLabel: 'Urinary',
        description: 'Kidneys, ureters, and bladder filtering blood and regulating fluid balance.',
      },
      endocrine: {
        name: 'Endocrine & Lymphatic',
        shortLabel: 'Endocrine',
        description: 'Hormone glands and lymphatic immune nodes regulating homeostasis.',
      },
      reproductive: {
        name: 'Reproductive System',
        shortLabel: 'Reproductive',
        description: 'Sex-specific reproductive organs and endocrine structures.',
      },
    },

    presets: {
      full: {
        label: 'Full Body',
        description:
          'Translucent anatomical body shell revealing skeleton, muscles, and internal organs.',
      },
      surface: {
        label: 'Surface',
        description:
          'Lifelike outer human body with sculpted facial features, blinking eyes, and natural breathing.',
      },
      skeleton: {
        label: 'Skeleton',
        description: 'Complete axial and appendicular skeletal framework with joints & cartilage.',
      },
      organs: {
        label: 'Organs',
        description:
          'Internal viscera across cardiovascular, respiratory, digestive, urinary, endocrine, and reproductive systems.',
      },
      muscular: {
        label: 'Muscular',
        description: 'Superficial and deep skeletal muscles layered over the bone structure.',
      },
      nervous: {
        label: 'Nervous',
        description: 'Brain, eyes, inner ears, spinal cord, and peripheral nerves.',
      },
      circulatory: {
        label: 'Vessels',
        description: 'Heart, pulmonary vessels, arterial tree, and venous network.',
      },
    },

    symptomCategories: {
      'head-neuro': 'Head, Senses & Neurological',
      'chest-cardio': 'Chest & Cardiac',
      respiratory: 'Breathing & Airways',
      'abdominal-digestive': 'Abdomen & Digestive',
      musculoskeletal: 'Bones, Joints & Muscles',
      'urinary-reproductive': 'Urinary & Reproductive',
      systemic: 'Endocrine, Lymphatic & Systemic',
    },
  },

  id: {
    male: 'Pria',
    female: 'Wanita',
    modelGenderAria: 'Jenis kelamin model',
    searchPlaceholder: 'Cari organ, tulang, gejala...',
    searchAria: 'Cari anatomi dan gejala',
    clearSearch: 'Hapus pencarian',
    install: 'Pasang',
    installTitle: 'Pasang aplikasi Humanitor',
    switchToDark: 'Ubah ke tema gelap',
    switchToLight: 'Ubah ke tema terang',
    darkMode: 'Mode gelap',
    lightMode: 'Mode terang',
    showPanel: 'Tampilkan panel anatomi',
    hidePanel: 'Sembunyikan panel anatomi',
    languageAria: 'Bahasa',

    cameraAria: 'Sudut kamera',
    front: 'Depan',
    back: 'Belakang',
    side: 'Samping',
    resetCamera: 'Reset posisi kamera',
    pauseVitalMotion: 'Jeda detak jantung & napas',
    playVitalMotion: 'Putar detak jantung & napas',
    toggleVitalMotionAria: 'Aktifkan/nonaktifkan animasi vital',

    vitalsAria: 'Tanda vital fisiologis langsung',
    physiologyModeAria: 'Kondisi fisiologis',
    resting: 'Istirahat',
    active: 'Aktif',
    bpmLabel: 'BPM',
    respLabel: '/mnt',
    skipToContent: 'Lewati ke ruang anatomi',

    presetsAria: 'Filter tampilan model',
    layers: 'Lapisan',
    layersDialogAria: 'Atur lapisan anatomi',
    anatomicalLayers: 'Lapisan Anatomi',
    closeLayers: 'Tutup lapisan',
    skinShell: 'Kulit',
    muscles: 'Otot',
    scrollLeft: 'Geser filter ke kiri',
    scrollRight: 'Geser filter ke kanan',

    viewportAria: 'Model anatomi manusia 3D interaktif',
    webglUnavailableTitle: 'Pratinjau 3D WebGL tidak tersedia',
    webglUnavailableSub:
      'Browser Anda tidak mendukung WebGL. Anda tetap dapat menjelajahi seluruh sistem anatomi dan daftar gejala di panel samping.',
    structuresHighlighted: (n) => `${n} struktur disorot`,
    clearSymptomHighlight: 'Hapus sorotan gejala',
    isolatedPrefix: 'Isolasi:',
    exitIsolate: 'Keluar dari mode isolasi',

    inspectorAria: 'Direktori anatomi dan gejala',
    tabAnatomy: 'Anatomi',
    tabSymptoms: 'Gejala',
    allAnatomySystems: 'Semua sistem anatomi',
    allSymptoms: 'Semua gejala',
    focus3D: 'Fokus 3D',
    isolate: 'Isolasi',
    showAll: 'Tampilkan Semua',
    keyFunctions: 'Fungsi Utama',
    anatomicalFacts: 'Fakta Anatomi',
    relatedSymptoms: 'Gejala Terkait',
    highlightedOnModel: 'Disorot di Model 3D',
    commonCauses: 'Kemungkinan Penyebab Umum',
    whenToSeekCare: 'Kapan harus ke dokter',
    disclaimerDetail:
      'Hanya untuk referensi edukasi anatomi — bukan pengganti diagnosis atau saran medis profesional.',
    disclaimerDirectory:
      'Pilih gejala apa saja untuk menyorot struktur anatomi terkait langsung pada model 3D.',
    linkedStructures: (n) => `${n} struktur terkait`,
    noAnatomyMatch: (q) => `Tidak ada struktur anatomi yang cocok dengan “${q}”.`,
    noSymptomMatch: (q) => `Tidak ada gejala yang cocok dengan “${q}”.`,
    severityLabel: {
      mild: 'Umum / Ringan',
      moderate: 'Perlu Evaluasi',
      urgent: 'Waspada Darurat',
    },

    systems: {
      integumentary: {
        name: 'Tubuh & Kulit',
        shortLabel: 'Kulit',
        description: 'Lapisan pelindung kulit terluar dan kontur permukaan tubuh manusia.',
      },
      skeletal: {
        name: 'Sistem Rangka',
        shortLabel: 'Rangka',
        description: 'Tulang, sendi, ligamen, dan tulang rawan penopang struktur tubuh.',
      },
      muscular: {
        name: 'Sistem Otot',
        shortLabel: 'Otot',
        description: 'Otot rangka dan diafragma yang menghasilkan gerak, postur, dan panas tubuh.',
      },
      cardiovascular: {
        name: 'Kardiovaskular',
        shortLabel: 'Jantung & Pembuluh',
        description: 'Jantung, pembuluh paru, arteri, dan jaringan vena peredaran darah.',
      },
      respiratory: {
        name: 'Sistem Pernapasan',
        shortLabel: 'Paru-paru',
        description: 'Sinus, saluran napas, dan paru-paru untuk pertukaran oksigen dan CO2.',
      },
      digestive: {
        name: 'Sistem Pencernaan',
        shortLabel: 'Pencernaan',
        description: 'Rongga mulut, saluran cerna, dan organ pendukung penyerapan nutrisi.',
      },
      nervous: {
        name: 'Sistem Saraf & Indra',
        shortLabel: 'Saraf',
        description: 'Otak, mata, telinga dalam, sumsum tulang belakang, dan saraf tepi.',
      },
      urinary: {
        name: 'Sistem Kemih',
        shortLabel: 'Kemih',
        description: 'Ginjal, ureter, dan kandung kemih penyaring darah dan pengatur cairan.',
      },
      endocrine: {
        name: 'Endokrin & Limfatik',
        shortLabel: 'Endokrin',
        description: 'Kelenjar hormon dan kelenjar getah bening pengatur keseimbangan serta imun.',
      },
      reproductive: {
        name: 'Sistem Reproduksi',
        shortLabel: 'Reproduksi',
        description: 'Organ reproduksi dan struktur hormon spesifik pria maupun wanita.',
      },
    },

    presets: {
      full: {
        label: 'Tubuh Penuh',
        description: 'Lapisan tubuh transparan menampilkan rangka, otot, dan seluruh organ dalam.',
      },
      surface: {
        label: 'Permukaan',
        description:
          'Tampilan tubuh manusia realistis lengkap dengan kontur wajah, kedipan mata, dan napas alami.',
      },
      skeleton: {
        label: 'Kerangka',
        description: 'Rangka tulang lengkap beserta sendi utama dan tulang rawan iga.',
      },
      organs: {
        label: 'Organ Dalam',
        description:
          'Organ vital kardiovaskular, pernapasan, pencernaan, kemih, endokrin, dan reproduksi.',
      },
      muscular: {
        label: 'Otot',
        description: 'Lapisan otot rangka superfisial dan dalam di atas kerangka tulang.',
      },
      nervous: {
        label: 'Saraf',
        description: 'Otak, mata, telinga dalam, sumsum tulang belakang, dan jaringan saraf tepi.',
      },
      circulatory: {
        label: 'Pembuluh Darah',
        description: 'Jantung, pembuluh paru, arteri, dan jaringan vena seluruh tubuh.',
      },
    },

    symptomCategories: {
      'head-neuro': 'Kepala, Indra & Neurologis',
      'chest-cardio': 'Dada & Jantung',
      respiratory: 'Pernapasan & Saluran Napas',
      'abdominal-digestive': 'Perut & Pencernaan',
      musculoskeletal: 'Tulang, Sendi & Otot',
      'urinary-reproductive': 'Kemih & Reproduksi',
      systemic: 'Endokrin, Limfatik & Sistemik',
    },
  },
};
