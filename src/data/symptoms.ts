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
  {
    id: 'eye_strain_blurred',
    name: 'Eye Strain & Blurred Vision',
    category: 'head-neuro',
    severity: 'mild',
    summary:
      'Aching behind the eyes, dry irritation, light sensitivity, or temporary focus blur involving the eye lens muscles, optic pathways, and visual cortex.',
    affectedPartIds: ['eyes_optic', 'cerebrum', 'facial_muscles'],
    possibleCauses: [
      'Prolonged screen exposure and reduced blink rate (digital eye strain)',
      'Uncorrected refractive error (myopia, astigmatism, presbyopia)',
      'Dry eye syndrome or migraine visual aura',
    ],
    whenToSeekCare:
      'Seek immediate eye care for sudden vision loss, flashes of light with new floaters, severe eye pain, or chemical/physical eye injury.',
    cameraTarget: [0, 1.644, 0.06],
    cameraOffset: [0.20, 0.03, 0.48],
  },
  {
    id: 'tinnitus_ear_pressure',
    name: 'Ear Ringing (Tinnitus) & Fullness',
    category: 'head-neuro',
    severity: 'mild',
    summary:
      'Ringing, buzzing, muffled hearing, or pressure deep behind the ear canal linked to cochlear hair cells, middle-ear pressure, or adjacent jaw tension.',
    affectedPartIds: ['inner_ear', 'brainstem', 'mandible'],
    possibleCauses: [
      'Loud noise exposure or age-related cochlear sensitivity',
      'Eustachian tube congestion from colds or altitude changes',
      'Earwax buildup or TMJ jaw-joint proximity irritation',
    ],
    whenToSeekCare:
      'See a clinician promptly for sudden one-sided hearing loss, pulsatile heartbeat-like ringing, ear discharge, or spinning vertigo.',
    cameraTarget: [0.05, 1.635, -0.01],
    cameraOffset: [0.36, 0.04, 0.42],
  },
  {
    id: 'toothache_jaw_sensitivity',
    name: 'Toothache & Dental Sensitivity',
    category: 'head-neuro',
    severity: 'mild',
    summary:
      'Sharp twinges to hot/cold foods or throbbing ache along the upper or lower dental arches, sometimes radiating into the jawbone or ear.',
    affectedPartIds: ['teeth', 'mandible', 'facial_muscles'],
    possibleCauses: [
      'Enamel erosion, dental cavity, or cracked tooth',
      'Gum inflammation (gingivitis) or root abscess',
      'Nighttime jaw clenching (bruxism) or sinus pressure over upper molars',
    ],
    whenToSeekCare:
      'Seek prompt dental or medical care for facial/cheek swelling, fever, trouble opening the mouth, or throbbing pain disrupting sleep.',
    cameraTarget: [0, 1.59, 0.05],
    cameraOffset: [0.22, 0.01, 0.48],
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
  {
    id: 'sinus_congestion',
    name: 'Sinus Congestion & Facial Pressure',
    category: 'respiratory',
    severity: 'mild',
    summary:
      'Heavy fullness across the forehead, cheeks, and nasal bridge that worsens when leaning forward, paired with stuffy nasal airflow.',
    affectedPartIds: ['sinuses_nasal', 'cranium', 'larynx_trachea'],
    possibleCauses: [
      'Viral rhinitis (common cold) or seasonal allergies',
      'Acute or chronic sinusitis blocking sinus drainage',
      'Dry indoor air or environmental irritants',
    ],
    whenToSeekCare:
      'Consult a clinician if facial pressure lasts >10 days, worsens after initially improving, or brings high fever or swelling around the eyes.',
    cameraTarget: [0, 1.635, 0.05],
    cameraOffset: [0.22, 0.04, 0.48],
  },
  {
    id: 'sore_throat_swallowing',
    name: 'Sore Throat & Swallowing Discomfort',
    category: 'respiratory',
    severity: 'mild',
    summary:
      'Scratchy burning sensation in the throat with tenderness on swallowing and reactive swelling of upper neck lymph nodes.',
    affectedPartIds: ['larynx_trachea', 'oral_tongue_salivary', 'hyoid_bone', 'lymph_nodes'],
    possibleCauses: [
      'Viral pharyngitis or tonsillitis',
      'Bacterial strep throat',
      'Dry mouth, voice overuse, or silent acid reflux',
    ],
    whenToSeekCare:
      'Seek urgent care for drooling, muffled "hot-potato" voice, difficulty breathing, or inability to swallow liquids.',
    cameraTarget: [0, 1.52, 0.03],
    cameraOffset: [0.26, 0.02, 0.54],
  },
  {
    id: 'pleuritic_chest_pain',
    name: 'Sharp Chest Pain on Deep Breath',
    category: 'respiratory',
    severity: 'urgent',
    summary:
      'Stabbing chest pain that spikes during deep inhalation or coughing, related to lung lining inflammation, pulmonary vessels, or rib-wall strain.',
    affectedPartIds: ['pulmonary_vessels', 'right_lung', 'left_lung', 'ribcage'],
    possibleCauses: [
      'Pleurisy (pleural lining inflammation) from infection',
      'Pulmonary embolism (clot in pulmonary vessels)',
      'Intercostal muscle or rib-cartilage strain',
    ],
    whenToSeekCare:
      'Seek emergency care immediately if paired with sudden shortness of breath, fast heart rate, calf swelling, dizziness, or coughing blood.',
    cameraTarget: [0, 1.31, 0.02],
    cameraOffset: [0.28, 0.05, 0.72],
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
  {
    id: 'dry_mouth_salivary',
    name: 'Dry Mouth & Jaw-Side Gland Swelling',
    category: 'abdominal-digestive',
    severity: 'mild',
    summary:
      'Persistent oral dryness, altered taste, or tender swelling in front of the ear or beneath the jawline triggered while eating.',
    affectedPartIds: ['oral_tongue_salivary', 'teeth', 'esophagus'],
    possibleCauses: [
      'Dehydration or mouth breathing during sleep',
      'Medication side effects reducing salivary flow',
      'Salivary duct stone or viral parotitis',
    ],
    whenToSeekCare:
      'See a clinician if gland swelling becomes hot, red, painful with fever, or persists longer than a week.',
    cameraTarget: [0.02, 1.59, 0.03],
    cameraOffset: [0.28, 0.02, 0.50],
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
  {
    id: 'rotator_cuff_frozen_shoulder',
    name: 'Rotator Cuff & Deep Shoulder Stiffness',
    category: 'musculoskeletal',
    severity: 'moderate',
    summary:
      'Deep aching inside the shoulder joint with catching pain when reaching behind the back, lifting sideways, or lying on that shoulder at night.',
    affectedPartIds: ['shoulder_joint', 'deltoids', 'scapula', 'humerus'],
    possibleCauses: [
      'Rotator cuff tendon irritation or partial tear',
      'Adhesive capsulitis (frozen shoulder)',
      'Labral wear from overhead sports or repetitive lifting',
    ],
    whenToSeekCare:
      'Seek evaluation if pain wakes you nightly, shoulder strength drops suddenly after an injury, or range of motion progressively shrinks.',
    cameraTarget: [0.20, 1.39, 0],
    cameraOffset: [0.50, 0.08, 0.66],
  },
  {
    id: 'upper_mid_back_fatigue',
    name: 'Mid-Back & Postural Spine Ache',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Burning or tight muscular fatigue along the thoracic spine and paraspinal columns after long hours sitting or standing.',
    affectedPartIds: ['erector_spinae', 'thoracic_spine', 'trapezius', 'scapula'],
    possibleCauses: [
      'Slouched desk posture overloading deep back extensors',
      'Thoracic facet joint stiffness and tight chest muscles',
      'Unaccustomed carrying or lifting load',
    ],
    whenToSeekCare:
      'Consult a clinician if mid-back pain radiates around the chest, wakes you at night, or comes with numbness or unexplained weight loss.',
    cameraTarget: [0, 1.24, -0.06],
    cameraOffset: [-0.30, 0.08, -0.84],
  },
  {
    id: 'hip_groin_stiffness',
    name: 'Hip & Front-Groin Stiffness',
    category: 'musculoskeletal',
    severity: 'moderate',
    summary:
      'Deep front-hip pinching or tight groin ache when rising from a chair, climbing stairs, or pulling the knee toward the chest.',
    affectedPartIds: ['hip_joint', 'hip_flexors', 'pelvis', 'femur'],
    possibleCauses: [
      'Tight iliopsoas hip flexors from prolonged sitting',
      'Hip labral impingement (FAI) or early osteoarthritis',
      'Hip flexor or adductor sports strain',
    ],
    whenToSeekCare:
      'Seek prompt evaluation for inability to bear weight, sudden groin swelling, or hip pain after a fall.',
    cameraTarget: [0.08, 0.88, 0.02],
    cameraOffset: [0.42, 0.06, 0.78],
  },
  {
    id: 'acl_knee_instability',
    name: 'Knee Giving Way & Ligament Pop',
    category: 'musculoskeletal',
    severity: 'moderate',
    summary:
      'Sensation of the knee buckling, catching, or swelling inside the joint after pivoting, jumping, or sudden deceleration.',
    affectedPartIds: ['knee_ligaments', 'patella', 'femur', 'tibia_fibula'],
    possibleCauses: [
      'ACL or PCL cruciate ligament sprain/tear',
      'Meniscal tear causing mechanical clicking or locking',
      'Medial collateral ligament (MCL) sprain',
    ],
    whenToSeekCare:
      'Seek prompt orthopedic assessment if the knee swelled rapidly within hours, locked in place, or feels unstable walking.',
    cameraTarget: [0.09, 0.455, 0.02],
    cameraOffset: [0.38, 0.04, 0.64],
  },
  {
    id: 'shin_splints_ankle',
    name: 'Shin Splints & Front-Leg Ache',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Throbbing tenderness along the front or inner shinbone and tibialis anterior during running, brisk walking, or uphill climbs.',
    affectedPartIds: ['tibialis_anterior', 'tibia_fibula', 'foot_bones'],
    possibleCauses: [
      'Medial tibial stress syndrome from sudden training volume spikes',
      'Worn-out footwear or hard-surface impact',
      'Tibial stress reaction or tight calf imbalance',
    ],
    whenToSeekCare:
      'See a clinician if pain localizes to one pinpoint bone spot, hurts even at rest/walking, or brings visible swelling.',
    cameraTarget: [0.10, 0.27, 0.02],
    cameraOffset: [0.42, 0.05, 0.78],
  },
  {
    id: 'wrist_hand_stiffness',
    name: 'Wrist & Finger Joint Stiffness',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Aching, morning stiffness, or reduced grip strength across the wrist carpals, hand tendons, and finger joints.',
    affectedPartIds: ['hand_bones', 'radius_ulna', 'forearm_muscles', 'brachial_nerves'],
    possibleCauses: [
      'Repetitive typing, mouse, or mobile device tendon strain',
      'Thumb/wrist tendinitis (De Quervain’s) or ganglion cyst',
      'Osteoarthritis or inflammatory joint stiffness',
    ],
    whenToSeekCare:
      'Consult a clinician if joints look visibly swollen, warm, or morning stiffness lasts longer than 30–60 minutes daily.',
    cameraTarget: [0.27, 0.86, 0.02],
    cameraOffset: [0.54, 0.05, 0.68],
  },
  {
    id: 'plantar_heel_pain',
    name: 'Heel & Foot Arch Pain',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Sharp stabbing pain under the heel or midfoot arch, especially on the first few steps out of bed in the morning.',
    affectedPartIds: ['foot_bones', 'calves', 'tibialis_anterior'],
    possibleCauses: [
      'Plantar fasciitis from tight calves and arch overload',
      'Flat-foot or high-arch biomechanical strain',
      'Long standing hours on unforgiving floors',
    ],
    whenToSeekCare:
      'Seek evaluation if heel pain follows a fall, prevents weight-bearing, or is accompanied by foot numbness.',
    cameraTarget: [0.09, 0.06, 0.04],
    cameraOffset: [0.40, 0.14, 0.64],
  },
  {
    id: 'facial_jaw_clenching',
    name: 'Temple & Cheek Muscle Fatigue',
    category: 'musculoskeletal',
    severity: 'mild',
    summary:
      'Dull soreness across the cheeks and temples upon waking or after chewing tough foods, driven by overactive jaw-closing muscles.',
    affectedPartIds: ['facial_muscles', 'mandible', 'teeth'],
    possibleCauses: [
      'Sleep bruxism (unconscious teeth grinding)',
      'Daytime stress jaw clenching',
      'TMJ muscle myofascial trigger points',
    ],
    whenToSeekCare:
      'Consult a dentist or clinician if teeth show wear/cracks, headaches worsen, or jaw opening becomes restricted.',
    cameraTarget: [0.04, 1.62, 0.03],
    cameraOffset: [0.34, 0.03, 0.50],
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
  {
    id: 'swollen_lymph_nodes',
    name: 'Swollen Lymph Nodes (Neck / Armpit / Groin)',
    category: 'systemic',
    severity: 'moderate',
    summary:
      'Palpable pea- to marble-sized tender or firm bumps beneath the jawline, underarms, or groin as immune cells actively multiply against infection.',
    affectedPartIds: ['lymph_nodes', 'spleen', 'thymus'],
    possibleCauses: [
      'Normal immune response to viral or bacterial respiratory/skin infection',
      'Dental or ear infection draining to cervical nodes',
      'Systemic inflammatory or autoimmune activation',
    ],
    whenToSeekCare:
      'See a doctor if nodes stay enlarged >2–4 weeks, feel hard/fixed/painless, or appear with night sweats or unexplained weight loss.',
    cameraTarget: [0, 1.38, 0.02],
    cameraOffset: [0.36, 0.06, 0.88],
  },
  {
    id: 'hormonal_sleep_imbalance',
    name: 'Sleep Rhythm & Hormonal Imbalance',
    category: 'systemic',
    severity: 'mild',
    summary:
      'Disrupted sleep-wake cycles, unexplained fatigue, fluid shifts, or endocrine fluctuations coordinated along the brain-pituitary-thyroid-adrenal axis.',
    affectedPartIds: ['pituitary_gland', 'thyroid', 'adrenal_glands', 'cerebrum'],
    possibleCauses: [
      'Circadian rhythm disruption (shift work, late blue-light exposure)',
      'Chronic psychological stress elevating cortisol',
      'Pituitary or thyroid hormonal axis imbalance',
    ],
    whenToSeekCare:
      'Consult an endocrinologist or clinician for persistent severe fatigue, vision-field changes with headaches, or irregular cycles/growth.',
    cameraTarget: [0, 1.54, 0.01],
    cameraOffset: [0.30, 0.05, 0.66],
  },
  {
    id: 'skin_rash_sensitivity',
    name: 'Skin Rash, Itching & Irritation',
    category: 'systemic',
    severity: 'mild',
    summary:
      'Redness, dryness, hives, or localized itchiness across the outer epidermal barrier, sometimes accompanied by nearby immune reactivity.',
    affectedPartIds: ['skin_torso', 'skin_limbs', 'skin_head_neck', 'lymph_nodes'],
    possibleCauses: [
      'Contact dermatitis or environmental allergen sensitivity',
      'Eczema (atopic dermatitis) or dry skin barrier',
      'Viral exanthem, heat rash, or medication reaction',
    ],
    whenToSeekCare:
      'Seek emergency care immediately if a rash spreads rapidly with lip/tongue swelling, wheezing, dizziness, or high fever/blistering.',
    cameraTarget: [0, 1.15, 0.04],
    cameraOffset: [0.40, 0.10, 1.38],
  },
  {
    id: 'fever_body_aches',
    name: 'Fever, Chills & Whole-Body Aches',
    category: 'systemic',
    severity: 'moderate',
    summary:
      'Elevated core body temperature orchestrated by the brain’s thermostat alongside systemic immune activation and deep muscular soreness.',
    affectedPartIds: ['cerebrum', 'lymph_nodes', 'spleen', 'erector_spinae', 'quadriceps'],
    possibleCauses: [
      'Influenza, viral respiratory illness, or systemic infection',
      'Cytokine-driven immune inflammation',
      'Post-vaccination transient immune response',
    ],
    whenToSeekCare:
      'Seek prompt care for fever >39.4 °C (103 °F), stiff neck, confusion, breathing difficulty, or fever lasting beyond 3 days.',
    cameraTarget: [0, 1.15, 0.02],
    cameraOffset: [0.36, 0.12, 1.65],
  },
];

export function getSymptomsForGender(gender: Gender): Symptom[] {
  return SYMPTOMS.filter((s) => !s.gender || s.gender === gender);
}

export function getSymptomsForPart(partId: string, gender: Gender): Symptom[] {
  return getSymptomsForGender(gender).filter((s) => s.affectedPartIds.includes(partId));
}
