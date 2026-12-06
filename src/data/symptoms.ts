import type { Gender, Symptom } from '../types/anatomy';

export const SYMPTOMS: Symptom[] = [
  // =========================================================================
  // HEAD & NEUROLOGICAL
  // =========================================================================
  {
    id: 'tension_headache',
    name: 'Headache & Migraine',
    category: 'head-neuro',
    severity: 'mild',
    summary:
      'Throbbing, pressing, or band-like head pain involving intracranial vascular-neural signaling, cranial meninges, or tight upper neck musculature.',
    affectedPartIds: ['cerebrum', 'cranium', 'neck_muscles', 'cervical_spine'],
    possibleCauses: [
      'Tension-type muscle strain or poor ergonomics',
      'Migraine neurovascular sensitivity',
      'Dehydration, eye strain, or sleep deficit',
      'Sinus congestion or elevated blood pressure',
    ],
    whenToSeekCare:
      'Seek urgent care for a sudden "thunderclap" headache, fever with stiff neck, vision loss, confusion, or weakness on one side.',
    cameraTarget: [0, 1.63, 0.01],
    cameraOffset: [0.28, 0.08, 0.68],
  },
  {
    id: 'vertigo_dizziness',
    name: 'Dizziness & Balance Loss',
    category: 'head-neuro',
    severity: 'moderate',
    summary:
      'Sensation of spinning (vertigo), lightheadedness, or unsteadiness linked to cerebellar coordination, brainstem pathways, or transient drops in cerebral blood flow.',
    affectedPartIds: ['cerebellum', 'brainstem', 'aorta_arteries'],
    possibleCauses: [
      'Benign inner-ear vestibular imbalance (BPPV)',
      'Orthostatic hypotension or dehydration',
      'Vestibular migraine or cerebellar irritation',
      'Inner-ear inflammation (labyrinthitis)',
    ],
    whenToSeekCare:
      'Seek prompt evaluation if accompanied by slurred speech, double vision, fainting, chest pain, or sudden hearing loss.',
    cameraTarget: [0, 1.62, -0.02],
    cameraOffset: [0.30, 0.06, -0.64],
  },
  {
    id: 'jaw_tmj_pain',
    name: 'Jaw Ache & TMJ Clicking',
    category: 'head-neuro',
    severity: 'mild',
    summary:
      'Tenderness, stiffness, or clicking near the ear and lower jaw during chewing or speaking.',
    affectedPartIds: ['mandible', 'cranium'],
    possibleCauses: [
      'Temporomandibular joint (TMJ) strain or teeth grinding (bruxism)',
      'Dental misalignment or molar inflammation',
      'Stress-induced jaw clenching',
    ],
    whenToSeekCare:
      'Consult a clinician if the jaw locks open or shut, swelling develops, or pain persists beyond two weeks.',
    cameraTarget: [0, 1.58, 0.03],
    cameraOffset: [0.28, 0.02, 0.56],
  },
  {
    id: 'hand_tingling',
    name: 'Arm & Hand Tingling / Numbness',
    category: 'head-neuro',
    severity: 'moderate',
    summary:
      'Pins-and-needles paresthesia or grip weakness radiating from the lower neck through the brachial plexus down into the forearm and fingers.',
    affectedPartIds: ['brachial_nerves', 'cervical_spine', 'hand_bones', 'forearm_muscles'],
    possibleCauses: [
      'Median nerve compression at the wrist (carpal tunnel)',
      'Cervical nerve root irritation (C5–T1)',
      'Ulnar nerve pressure at the elbow',
      'Repetitive keyboard or wrist strain',
    ],
    whenToSeekCare:
      'Seek immediate care if numbness appears suddenly alongside facial droop or speech difficulty, or if muscle wasting develops.',
    cameraTarget: [0.19, 1.18, 0.01],
    cameraOffset: [0.64, 0.08, 0.88],
  },

  // =========================================================================
  // CHEST & CARDIAC
  // =========================================================================
  {
    id: 'chest_tightness',
    name: 'Chest Pressure & Tightness',
    category: 'chest-cardio',
    severity: 'urgent',
    summary:
      'Squeezing, heavy, or burning discomfort across the central or left chest that may relate to myocardial blood flow, great vessels, esophagus, or chest wall.',
    affectedPartIds: ['heart', 'aorta_arteries', 'sternum', 'esophagus'],
    possibleCauses: [
      'Myocardial ischemia or angina (coronary narrowing)',
      'Pericarditis or aortic strain',
      'Gastroesophageal reflux (acid irritation)',
      'Costochondritis (rib-cartilage inflammation)',
    ],
    whenToSeekCare:
      'Call emergency services immediately for crushing chest pressure, pain radiating to the jaw/arm/back, cold sweats, or shortness of breath.',
    cameraTarget: [0.01, 1.29, 0.03],
    cameraOffset: [0.26, 0.06, 0.68],
  },
  {
    id: 'heart_palpitations',
    name: 'Heart Palpitations (Racing Pulse)',
    category: 'chest-cardio',
    severity: 'moderate',
    summary:
      'Awareness of a rapid, fluttering, pounding, or skipped heartbeat driven by cardiac electrical conduction, stress hormones, or thyroid elevation.',
    affectedPartIds: ['heart', 'thyroid', 'adrenal_glands'],
    possibleCauses: [
      'Caffeine, dehydration, stress, or poor sleep',
      'Atrial or ventricular arrhythmia (e.g., AFib, PACs)',
      'Overactive thyroid (hyperthyroidism) or anemia',
      'Electrolyte imbalance',
    ],
    whenToSeekCare:
      'Seek urgent care if palpitations occur with fainting, chest pain, severe breathlessness, or dizziness.',
    cameraTarget: [0.01, 1.32, 0.03],
    cameraOffset: [0.28, 0.06, 0.72],
  },
  {
    id: 'leg_swelling_circulation',
    name: 'Lower-Leg Heaviness & Swelling',
    category: 'chest-cardio',
    severity: 'moderate',
    summary:
      'Fluid retention (edema) or aching tightness in the calves and ankles linked to venous return, cardiac pumping efficiency, or renal fluid handling.',
    affectedPartIds: ['vena_cava_veins', 'calves', 'heart', 'kidneys'],
    possibleCauses: [
      'Prolonged sitting or standing with venous pooling',
      'Chronic venous insufficiency',
      'Deep vein thrombosis (especially if one-sided and warm)',
      'Heart or kidney fluid retention',
    ],
    whenToSeekCare:
      'Seek prompt evaluation for sudden one-sided calf swelling, redness, warmth, or accompanying shortness of breath.',
    cameraTarget: [0.05, 0.42, 0.02],
    cameraOffset: [0.46, 0.12, 1.05],
  },

  // =========================================================================
  // RESPIRATORY
  // =========================================================================
  {
    id: 'shortness_of_breath',
    name: 'Shortness of Breath (Dyspnea)',
    category: 'respiratory',
    severity: 'urgent',
    summary:
      'Labored breathing or air hunger reflecting reduced gas exchange, airway constriction, diaphragmatic fatigue, or cardiac congestion.',
    affectedPartIds: ['right_lung', 'left_lung', 'larynx_trachea', 'diaphragm', 'heart'],
    possibleCauses: [
      'Asthma or reactive airway constriction',
      'Respiratory infection (bronchitis, pneumonia)',
      'Anemia, deconditioning, or anxiety',
      'Heart failure or pulmonary embolism',
    ],
    whenToSeekCare:
      'Seek immediate emergency care for sudden breathlessness at rest, bluish lips, chest pain, or inability to speak full sentences.',
    cameraTarget: [0, 1.30, 0.02],
    cameraOffset: [0.30, 0.06, 0.76],
  },
  {
    id: 'persistent_cough',
    name: 'Persistent Cough & Hoarseness',
    category: 'respiratory',
    severity: 'mild',
    summary:
      'Protective airway reflex clearing mucus or irritants from the larynx, trachea, bronchi, and lung parenchyma.',
    affectedPartIds: ['larynx_trachea', 'right_lung', 'left_lung'],
    possibleCauses: [
      'Viral upper respiratory infection or post-nasal drip',
      'Acute bronchitis or airway allergies',
      'Acid reflux irritating the larynx',
      'Environmental smoke or dust exposure',
    ],
    whenToSeekCare:
      'See a clinician for a cough lasting over 3 weeks, coughing up blood, high fever, or wheezing.',
    cameraTarget: [0, 1.37, 0.03],
    cameraOffset: [0.28, 0.06, 0.72],
  },

  // =========================================================================
  // ABDOMINAL & DIGESTIVE
  // =========================================================================
  {
    id: 'acid_reflux',
    name: 'Heartburn & Acid Reflux',
    category: 'abdominal-digestive',
    severity: 'mild',
    summary:
      'Warm burning discomfort rising behind the breastbone when acidic gastric contents splash past the lower esophageal sphincter.',
    affectedPartIds: ['esophagus', 'stomach', 'diaphragm'],
    possibleCauses: [
      'Gastroesophageal reflux disease (GERD)',
      'Large, fatty, or spicy meals close to bedtime',
      'Hiatal hernia at the diaphragmatic opening',
      'Elevated abdominal pressure',
    ],
    whenToSeekCare:
      'Seek evaluation for trouble swallowing, unintentional weight loss, dark stools, or chest pain mimicking cardiac symptoms.',
    cameraTarget: [0.02, 1.21, 0.03],
    cameraOffset: [0.28, 0.04, 0.72],
  },
  {
    id: 'ruq_abdominal_pain',
    name: 'Upper-Right Abdominal Pain',
    category: 'abdominal-digestive',
    severity: 'moderate',
    summary:
      'Sharp or colicky discomfort beneath the right rib cage, classically localized over the gallbladder and liver—often intensifying after rich meals.',
    affectedPartIds: ['gallbladder', 'liver', 'ribcage'],
    possibleCauses: [
      'Gallstones or biliary colic',
      'Gallbladder inflammation (cholecystitis)',
      'Hepatic congestion or fatty liver strain',
      'Referred right lower-rib or duodenal irritation',
    ],
    whenToSeekCare:
      'Seek prompt care for severe constant pain, fever/chills, yellowing of skin or eyes (jaundice), or persistent vomiting.',
    cameraTarget: [-0.05, 1.13, 0.04],
    cameraOffset: [-0.28, 0.04, 0.64],
  },
  {
    id: 'epigastric_nausea',
    name: 'Upper-Middle Stomach Pain & Nausea',
    category: 'abdominal-digestive',
    severity: 'moderate',
    summary:
      'Gnawing ache, fullness, or queasiness in the upper central abdomen involving the stomach lining, duodenum, or underlying pancreas.',
    affectedPartIds: ['stomach', 'pancreas', 'small_intestine'],
    possibleCauses: [
      'Gastritis or peptic ulcer irritation',
      'Viral gastroenteritis or food intolerance',
      'Pancreatic inflammation (radiating to the back)',
      'Functional dyspepsia',
    ],
    whenToSeekCare:
      'Seek urgent care for intense pain radiating straight to the back, vomiting blood, black stools, or inability to keep fluids down.',
    cameraTarget: [0.03, 1.10, 0.04],
    cameraOffset: [0.26, 0.04, 0.64],
  },
  {
    id: 'rlq_pain_appendix',
    name: 'Lower-Right Abdominal Pain',
    category: 'abdominal-digestive',
    severity: 'urgent',
    summary:
      'Focused tenderness in the lower-right abdominal quadrant over the cecum and appendix—often starting diffusely near the navel before shifting right.',
    affectedPartIds: ['large_intestine', 'small_intestine'],
    possibleCauses: [
      'Acute appendicitis',
      'Cecal inflammation or trapped gas',
      'Right-sided kidney stone or pelvic source',
      'Ileocecal lymphadenitis',
    ],
    whenToSeekCare:
      'Seek urgent medical assessment if lower-right pain worsens over hours, hurts with coughing/walking, or brings fever and nausea.',
    cameraTarget: [-0.05, 0.96, 0.05],
    cameraOffset: [-0.26, 0.04, 0.66],
  },
  {
    id: 'bloating_cramps',
    name: 'Abdominal Bloating & Cramping',
    category: 'abdominal-digestive',
    severity: 'mild',
    summary:
      'Diffuse fullness, gas distension, or intermittent spasms across the coiled small intestine and colon.',
    affectedPartIds: ['small_intestine', 'large_intestine', 'rectus_abdominis'],
    possibleCauses: [
      'Irritable bowel syndrome (IBS) or dietary fiber/FODMAP fermentation',
      'Constipation or sluggish bowel motility',
      'Lactose or gluten sensitivity',
      'Swallowed air or stress-gut axis signaling',
    ],
    whenToSeekCare:
      'Consult a doctor for persistent unexplained bloating, bloody stools, fever, or unintended weight loss.',
    cameraTarget: [0, 0.99, 0.05],
    cameraOffset: [0.26, 0.04, 0.72],
  },

  // =========================================================================
  // MUSCULOSKELETAL (BONES, JOINTS & MUSCLES)
  // =========================================================================
  {
    id: 'neck_shoulder_stiffness',
    name: 'Neck & Upper-Shoulder Tension',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Aching knots and restricted head rotation across the upper trapezius, sternocleidomastoid, and cervical spine.',
    affectedPartIds: ['trapezius', 'neck_muscles', 'cervical_spine', 'scapula'],
    possibleCauses: [
      'Forward-head desk posture ("tech neck")',
      'Myofascial trigger points from stress or sleep position',
      'Cervical facet joint stiffness',
      'Heavy bag or overhead lifting strain',
    ],
    whenToSeekCare:
      'Seek care if accompanied by fever, severe headache, arm weakness, or following a fall/collision.',
    cameraTarget: [0, 1.44, -0.04],
    cameraOffset: [0.34, 0.10, -0.76],
  },
  {
    id: 'lower_back_pain',
    name: 'Lower Back Pain (Lumbago)',
    category: 'musculoskeletal',
    severity: 'moderate',
    summary:
      'Localized ache or stiffness across the lumbar vertebrae, sacroiliac junction, and deep paraspinal musculature.',
    affectedPartIds: ['lumbar_spine', 'sacrum', 'pelvis', 'latissimus'],
    possibleCauses: [
      'Lumbar muscle or ligament strain',
      'Intervertebral disc bulge or facet wear',
      'Prolonged sitting with weak core support',
      'Sacroiliac joint irritation',
    ],
    whenToSeekCare:
      'Seek urgent care for numbness in the groin/saddle area, loss of bowel/bladder control, or progressive leg weakness.',
    cameraTarget: [0, 1.00, -0.06],
    cameraOffset: [-0.34, 0.06, -0.82],
  },
  {
    id: 'sciatica',
    name: 'Sciatica (Radiating Leg Pain)',
    category: 'musculoskeletal',
    severity: 'moderate',
    summary:
      'Sharp, shooting, or electric-like pain traveling from the lower lumbar spine through the gluteal region down the back of the leg.',
    affectedPartIds: ['sciatic_nerves', 'lumbar_spine', 'sacrum', 'gluteals', 'hamstrings'],
    possibleCauses: [
      'Lumbar disc herniation compressing L4–S1 nerve roots',
      'Deep gluteal / piriformis nerve irritation',
      'Lumbar spinal stenosis',
    ],
    whenToSeekCare:
      'Seek prompt evaluation for foot drop (trouble lifting toes), severe progressive weakness, or bladder/bowel changes.',
    cameraTarget: [0.08, 0.78, -0.04],
    cameraOffset: [0.42, 0.06, -0.96],
  },
  {
    id: 'shoulder_pain',
    name: 'Shoulder & Overhead Lift Pain',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Impingement ache or soreness around the shoulder cap, clavicle, and upper arm bone when reaching overhead or behind the back.',
    affectedPartIds: ['deltoids', 'clavicle', 'scapula', 'humerus'],
    possibleCauses: [
      'Rotator cuff tendinopathy or subacromial impingement',
      'Deltoid overuse or frozen shoulder stiffness',
      'Acromioclavicular (AC) joint sprain',
    ],
    whenToSeekCare:
      'See a clinician if the shoulder looks deformed, cannot lift the arm after injury, or feels hot and swollen.',
    cameraTarget: [0.18, 1.38, 0],
    cameraOffset: [0.54, 0.10, 0.70],
  },
  {
    id: 'knee_joint_pain',
    name: 'Knee Pain & Stiffness',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Anterior kneecap ache or deep joint soreness when squatting, climbing stairs, or standing after rest.',
    affectedPartIds: ['patella', 'femur', 'tibia_fibula', 'quadriceps'],
    possibleCauses: [
      'Patellofemoral tracking strain ("runner’s knee")',
      'Meniscal or ligament irritation',
      'Osteoarthritis cartilage wear',
      'Quadriceps tendon overuse',
    ],
    whenToSeekCare:
      'Seek care if the knee gives out, locks completely, swells rapidly after a twist, or cannot bear weight.',
    cameraTarget: [0.09, 0.46, 0.03],
    cameraOffset: [0.38, 0.06, 0.72],
  },
  {
    id: 'calf_cramp',
    name: 'Calf Cramping & Achilles Tightness',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Sudden involuntary contraction or post-exercise tightness along the gastrocnemius, soleus, and heel tendon.',
    affectedPartIds: ['calves', 'tibia_fibula', 'foot_bones'],
    possibleCauses: [
      'Muscle fatigue, dehydration, or low magnesium/potassium',
      'Achilles tendinitis from sudden training increases',
      'Limited ankle mobility or unsupportive footwear',
    ],
    whenToSeekCare:
      'Seek care for a sudden audible "pop" at the heel, persistent calf warmth/swelling, or pain that recurs with short walks.',
    cameraTarget: [0.09, 0.26, -0.04],
    cameraOffset: [0.38, 0.06, -0.78],
  },
  {
    id: 'rib_wall_pain',
    name: 'Rib & Chest-Wall Tenderness',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Sharp, reproducible pain along the rib margins or sternocostal joints that worsens with deep breaths, twisting, or pressing on the spot.',
    affectedPartIds: ['ribcage', 'sternum', 'pectorals', 'thoracic_spine'],
    possibleCauses: [
      'Costochondritis (cartilage inflammation)',
      'Intercostal muscle strain from coughing or exercise',
      'Rib bruise or stress injury',
    ],
    whenToSeekCare:
      'Always rule out cardiac or pulmonary causes urgently if pain is accompanied by breathlessness, dizziness, or sweating.',
    cameraTarget: [0, 1.27, 0.04],
    cameraOffset: [0.32, 0.06, 0.80],
  },

  // =========================================================================
  // URINARY & REPRODUCTIVE
  // =========================================================================
  {
    id: 'flank_kidney_pain',
    name: 'Flank Pain (Kidney Area)',
    category: 'urinary-reproductive',
    severity: 'moderate',
    summary:
      'Deep unilateral ache or sharp wave-like colic below the back ribs over the kidney, often radiating downward toward the groin.',
    affectedPartIds: ['kidneys', 'ureters_bladder', 'adrenal_glands'],
    possibleCauses: [
      'Kidney stone passing into the ureter',
      'Kidney infection (pyelonephritis)',
      'Urinary tract obstruction',
    ],
    whenToSeekCare:
      'Seek urgent care for flank pain combined with fever/chills, vomiting, visible blood in urine, or inability to urinate.',
    cameraTarget: [-0.04, 1.04, -0.04],
    cameraOffset: [-0.30, 0.04, -0.68],
  },
  {
    id: 'urinary_urgency',
    name: 'Urinary Frequency & Burning',
    category: 'urinary-reproductive',
    severity: 'mild',
    summary:
      'Frequent urgent need to urinate, pelvic pressure above the pubic bone, or stinging discomfort during urination.',
    affectedPartIds: ['ureters_bladder', 'kidneys'],
    possibleCauses: [
      'Urinary tract infection (bladder cystitis)',
      'Bladder irritation from caffeine or concentrated urine',
      'Overactive detrusor muscle or pelvic floor tension',
    ],
    whenToSeekCare:
      'Seek prompt treatment if symptoms are paired with fever, back/flank pain, nausea, or pink/red urine.',
    cameraTarget: [0, 0.87, 0.05],
    cameraOffset: [0.24, 0.04, 0.64],
  },
  {
    id: 'male_prostate_discomfort',
    name: 'Pelvic Pressure & Weak Urinary Stream',
    category: 'urinary-reproductive',
    severity: 'moderate',
    gender: 'male',
    summary:
      'Hesitancy, nighttime urination (nocturia), or deep pelvic fullness linked to prostate enlargement or inflammation surrounding the urethra.',
    affectedPartIds: ['prostate', 'ureters_bladder', 'testes'],
    possibleCauses: [
      'Benign prostatic hyperplasia (BPH)',
      'Prostatitis (prostate inflammation)',
      'Pelvic floor tension',
    ],
    whenToSeekCare:
      'Seek prompt care for sudden inability to urinate, fever with chills, or blood in urine.',
    cameraTarget: [0, 0.83, 0.04],
    cameraOffset: [0.24, 0.03, 0.56],
  },
  {
    id: 'female_pelvic_cramping',
    name: 'Lower Pelvic Cramping & Cycle Pain',
    category: 'urinary-reproductive',
    severity: 'mild',
    gender: 'female',
    summary:
      'Rhythmic cramping or deep aching in the lower pelvis originating from uterine myometrial contractions or ovarian follicular changes.',
    affectedPartIds: ['uterus', 'ovaries', 'pelvis'],
    possibleCauses: [
      'Primary dysmenorrhea (prostaglandin uterine cramping)',
      'Mid-cycle ovulation sensitivity (mittelschmerz)',
      'Endometriosis, fibroids, or ovarian cyst irritation',
    ],
    whenToSeekCare:
      'Seek urgent care for sudden severe one-sided pelvic pain, fainting, fever, or unusually heavy bleeding.',
    cameraTarget: [0, 0.88, 0.03],
    cameraOffset: [0.24, 0.04, 0.58],
  },
  {
    id: 'female_breast_tenderness',
    name: 'Chest & Mammary Tenderness',
    category: 'urinary-reproductive',
    severity: 'mild',
    gender: 'female',
    summary:
      'Cyclical fullness, soreness, or localized sensitivity within the mammary lobules and overlying pectoral region.',
    affectedPartIds: ['mammary_glands', 'pectorals'],
    possibleCauses: [
      'Normal hormonal fluctuations across the menstrual cycle',
      'Benign fibrocystic tissue changes',
      'Underlying chest-wall muscle soreness or ill-fitting support',
    ],
    whenToSeekCare:
      'Schedule a clinical check for any new persistent lump, skin dimpling, redness, or unexplained nipple discharge.',
    cameraTarget: [0, 1.30, 0.09],
    cameraOffset: [0.28, 0.05, 0.68],
  },

  // =========================================================================
  // ENDOCRINE & SYSTEMIC
  // =========================================================================
  {
    id: 'thyroid_fatigue',
    name: 'Metabolic Fatigue & Neck Fullness',
    category: 'systemic',
    severity: 'mild',
    summary:
      'Persistent sluggishness, temperature sensitivity, or subtle anterior lower-neck swelling linked to thyroid hormone output and adrenal balance.',
    affectedPartIds: ['thyroid', 'adrenal_glands', 'heart'],
    possibleCauses: [
      'Hypothyroidism or subclinical thyroid imbalance',
      'Iron or vitamin D deficiency',
      'Chronic stress affecting cortisol rhythm',
      'Sleep disruption',
    ],
    whenToSeekCare:
      'Consult a clinician for a visible neck lump, difficulty swallowing, unexplained rapid weight change, or persistent exhaustion.',
    cameraTarget: [0, 1.44, 0.04],
    cameraOffset: [0.26, 0.04, 0.62],
  },
  {
    id: 'left_upper_fullness',
    name: 'Left Upper-Rib Fullness & Immune Fatigue',
    category: 'systemic',
    severity: 'moderate',
    summary:
      'Dull fullness beneath the left rib margin or early satiety when the spleen works actively during systemic immune responses.',
    affectedPartIds: ['spleen', 'thymus', 'stomach'],
    possibleCauses: [
      'Viral immune activation (e.g., mononucleosis)',
      'Transient splenic congestion or enlargement',
      'Gastric gas trapped at the splenic flexure of the colon',
    ],
    whenToSeekCare:
      'Seek prompt evaluation for persistent left-upper quadrant pain (especially radiating to the left shoulder) or after abdominal trauma.',
    cameraTarget: [0.07, 1.15, 0.02],
    cameraOffset: [0.34, 0.04, 0.66],
  },
];

export function getSymptomsForGender(gender: Gender): Symptom[] {
  return SYMPTOMS.filter((s) => !s.gender || s.gender === gender);
}

export function getSymptomsForPart(partId: string, gender: Gender): Symptom[] {
  return getSymptomsForGender(gender).filter((s) => s.affectedPartIds.includes(partId));
}
