export interface SymptomTranslation {
  name: string;
  summary: string;
  possibleCauses: string[];
  whenToSeekCare: string;
}

export const SYMPTOM_ID_TRANSLATIONS: Record<string, SymptomTranslation> = {
  tension_headache: {
    name: 'Sakit Kepala & Migrain',
    summary:
      'Nyeri berdenyut, menekan, atau seperti diikat di sekitar kepala yang berkaitan dengan sinyal saraf-pembuluh otak atau otot leher yang tegang.',
    possibleCauses: [
      'Ketegangan otot leher/bahu atau postur kerja kurang ergonomis',
      'Sensitivitas neurovaskular migrain',
      'Kurang minum (dehidrasi), mata lelah, atau kurang tidur',
      'Hidung tersumbat sinus atau tekanan darah meningkat',
    ],
    whenToSeekCare:
      'Segera ke IGD jika nyeri datang mendadak hebat seperti tersambar petir, disertai demam & leher kaku, gangguan penglihatan, bingung, atau lemah separuh badan.',
  },
  vertigo_dizziness: {
    name: 'Pusing Berputar & Hilang Keseimbangan',
    summary:
      'Sensasi sekeliling berputar (vertigo), kepala melayang, atau sempoyongan terkait koordinasi otak kecil, batang otak, atau aliran darah otak.',
    possibleCauses: [
      'Gangguan keseimbangan telinga dalam (BPPV)',
      'Tekanan darah turun saat berdiri cepat atau dehidrasi',
      'Migrain vestibular atau iritasi pusat keseimbangan',
      'Peradangan telinga dalam (labirinitis)',
    ],
    whenToSeekCare:
      'Segera periksa jika disertai bicara pelo, penglihatan ganda, pingsan, nyeri dada, atau penurunan pendengaran mendadak.',
  },
  jaw_tmj_pain: {
    name: 'Nyeri Rahang & Sendi TMJ Berbunyi',
    summary:
      'Rasa ngilu, kaku, atau bunyi klik di dekat telinga dan rahang bawah saat mengunyah atau berbicara.',
    possibleCauses: [
      'Ketegangan sendi rahang (TMJ) atau kebiasaan menggertakkan gigi',
      'Posisi gigitan tidak rata atau radang gigi geraham',
      'Mengatupkan rahang keras saat stres',
    ],
    whenToSeekCare:
      'Konsultasikan ke dokter bila rahang terkunci tidak bisa dibuka/ditutup, membengkak, atau nyeri bertahan lebih dari dua minggu.',
  },
  hand_tingling: {
    name: 'Kesemutan & Kebas Lengan hingga Jari',
    summary:
      'Sensasi tertusuk jarum atau genggaman melemah yang menjalar dari leher melalui pleksus brakialis menuju lengan bawah dan jari tangan.',
    possibleCauses: [
      'Jepitan saraf median di pergelangan tangan (carpal tunnel)',
      'Iritasi akar saraf leher (C5–T1)',
      'Tekanan saraf ulnar di siku',
      'Beban berulang mengetik atau menekuk pergelangan',
    ],
    whenToSeekCare:
      'Segera cari bantuan darurat jika kebas muncul mendadak bersama wajah mencong atau sulit bicara, atau otot tangan mulai mengecil.',
  },
  eye_strain_blurred: {
    name: 'Mata Lelah & Penglihatan Buram',
    summary:
      'Pegal di belakang bola mata, perih kering, silau, atau fokus buram sementara terkait otot fokus mata, saraf optik, dan korteks visual.',
    possibleCauses: [
      'Paparan layar lama dengan frekuensi berkedip rendah',
      'Gangguan refraksi belum terkoreksi (minus, silinder, plus)',
      'Sindrom mata kering atau aura migrain',
    ],
    whenToSeekCare:
      'Segera periksa mata bila penglihatan hilang mendadak, muncul kilatan cahaya + bintik melayang baru, nyeri mata hebat, atau cedera mata.',
  },
  tinnitus_ear_pressure: {
    name: 'Telinga Berdenging (Tinitus) & Terasa Penuh',
    summary:
      'Bunyi berdenging, mendesis, pendengaran terasa teredam, atau tekanan dalam telinga terkait koklea, saluran telinga, atau ketegangan rahang.',
    possibleCauses: [
      'Paparan suara keras atau kepekaan sel rambut koklea',
      'Penyumbatan saluran Eustachius saat flu atau perubahan ketinggian',
      'Penumpukan kotoran telinga atau iritasi sendi rahang di dekatnya',
    ],
    whenToSeekCare:
      'Periksa segera bila pendengaran berkurang mendadak di satu sisi, denging berdenyut seirama nadi, keluar cairan telinga, atau disertai vertigo.',
  },
  toothache_jaw_sensitivity: {
    name: 'Sakit Gigi & Ngilu Sensitif',
    summary:
      'Rasa ngilu tajam saat makan panas/dingin atau nyeri berdenyut sepanjang lengkung gigi yang dapat menjalar ke rahang dan telinga.',
    possibleCauses: [
      'Pengikisan email, gigi berlubang, atau gigi retak',
      'Radang gusi atau abses akar gigi',
      'Menggertakkan gigi saat tidur atau tekanan sinus pada geraham atas',
    ],
    whenToSeekCare:
      'Segera ke dokter gigi/medis bila pipi atau gusi bengkak, demam, sulit membuka mulut, atau nyeri mengganggu tidur.',
  },
  chest_tightness: {
    name: 'Dada Terasa Tertekan & Sesak',
    summary:
      'Rasa berat, diremas, atau terbakar di dada tengah atau kiri yang bisa berasal dari aliran darah jantung, aorta, esofagus, atau dinding dada.',
    possibleCauses: [
      'Penyempitan pembuluh koroner jantung (angina/iskemia)',
      'Peradangan selaput jantung atau regangan aorta',
      'Naiknya asam lambung (GERD)',
      'Radang tulang rawan iga (kostokondritis)',
    ],
    whenToSeekCare:
      'Segera ke IGD jika nyeri dada terasa seperti ditindih beban berat, menjalar ke rahang/lengan/punggung, disertai keringat dingin atau sesak napas.',
  },
  heart_palpitations: {
    name: 'Jantung Berdebar (Palpitasi)',
    summary:
      'Sensasi detak jantung cepat, bergetar, keras, atau seperti terlewati yang dipicu konduksi listrik jantung, adrenalin, atau hormon tiroid.',
    possibleCauses: [
      'Kafein berlebih, dehidrasi, stres, atau kurang tidur',
      'Gangguan irama jantung (aritmia seperti AFib atau PAC)',
      'Tiroid terlalu aktif (hipertiroid) atau anemia',
      'Ketidakseimbangan elektrolit',
    ],
    whenToSeekCare:
      'Segera cari pertolongan medis bila berdebar disertai pingsan, nyeri dada, sesak napas berat, atau pusing hampir jatuh.',
  },
  leg_swelling_circulation: {
    name: 'Tungkai Bawah Terasa Berat & Bengkak',
    summary:
      'Penumpukan cairan (edema) atau rasa tegang pada betis dan pergelangan kaki terkait aliran balik vena, pompa jantung, atau penyaringan ginjal.',
    possibleCauses: [
      'Duduk atau berdiri terlalu lama sehingga aliran vena melambat',
      'Insufisiensi katup vena kronis',
      'Penggumpalan darah vena dalam (terutama jika bengkak satu sisi & hangat)',
      'Retensi cairan akibat fungsi jantung atau ginjal',
    ],
    whenToSeekCare:
      'Segera evaluasi medis untuk bengkak mendadak di satu sisi betis yang merah/hangat, atau bila disertai sesak napas.',
  },
  shortness_of_breath: {
    name: 'Sesak Napas (Dispnea)',
    summary:
      'Napas terasa pendek, berat, atau tidak lega akibat gangguan pertukaran oksigen paru, penyempitan saluran napas, diafragma, atau jantung.',
    possibleCauses: [
      'Asma atau penyempitan saluran napas reaktif',
      'Infeksi pernapasan (bronkitis, pneumonia)',
      'Anemia, kelelahan fisik, atau kecemasan',
      'Gagal jantung atau emboli paru',
    ],
    whenToSeekCare:
      'Segera ke layanan gawat darurat jika sesak muncul mendadak saat istirahat, bibir kebiruan, nyeri dada, atau sulit mengucapkan kalimat utuh.',
  },
  persistent_cough: {
    name: 'Batuk Berkepanjangan & Suara Serak',
    summary:
      'Refleks saluran napas membersihkan lendir atau iritan dari laring, trakea, bronkus, dan jaringan paru-paru.',
    possibleCauses: [
      'Infeksi virus saluran napas atas atau lendir mengalir ke tenggorokan',
      'Bronkitis akut atau alergi saluran napas',
      'Iritasi pita suara akibat naiknya asam lambung',
      'Paparan asap rokok atau debu udara',
    ],
    whenToSeekCare:
      'Periksa ke dokter bila batuk bertahan lebih dari 3 minggu, batuk berdarah, demam tinggi, atau berbunyi mengi.',
  },
  sinus_congestion: {
    name: 'Hidung Tersumbat & Tekanan Sinus Wajah',
    summary:
      'Rasa penuh menekan di dahi, pipi, dan pangkal hidung yang makin berat saat menunduk, disertai aliran napas hidung mampet.',
    possibleCauses: [
      'Pilek virus atau rinitis alergi',
      'Sinusitis akut atau kronis yang menyumbat muara sinus',
      'Udara ruangan terlalu kering atau iritan lingkungan',
    ],
    whenToSeekCare:
      'Konsultasikan dokter bila tekanan wajah berlangsung >10 hari, memburuk setelah sempat membaik, atau disertai demam tinggi & bengkak sekitar mata.',
  },
  sore_throat_swallowing: {
    name: 'Sakit Tenggorokan & Nyeri Menelan',
    summary:
      'Rasa gatal perih di tenggorokan dengan nyeri saat menelan dan pembengkakan ringan kelenjar getah bening leher.',
    possibleCauses: [
      'Radang tenggorokan (faringitis) atau amandel akibat virus',
      'Infeksi bakteri streptokokus',
      'Mulut kering, pemakaian suara berlebih, atau refluks asam',
    ],
    whenToSeekCare:
      'Segera ke dokter darurat jika air liur terus menetes, suara sangat teredam, sulit bernapas, atau tidak sanggup menelan cairan.',
  },
  pleuritic_chest_pain: {
    name: 'Nyeri Dada Tajam Saat Tarik Napas Dalam',
    summary:
      'Nyeri menusuk di dada yang memuncak saat menghirup napas dalam atau batuk, terkait selaput pleura paru, pembuluh paru, atau dinding iga.',
    possibleCauses: [
      'Pleuritis (radang selaput pembungkus paru) akibat infeksi',
      'Emboli paru (sumbatan pembuluh darah paru)',
      'Ketegangan otot antar-iga atau tulang rawan rusuk',
    ],
    whenToSeekCare:
      'Segera cari pertolongan darurat jika disertai sesak napas mendadak, nadi sangat cepat, betis bengkak, pusing, atau batuk darah.',
  },
  acid_reflux: {
    name: 'Asam Lambung Naik (Maag / Heartburn)',
    summary:
      'Sensasi panas terbakar naik di belakang tulang dada ketika cairan asam lambung melewati katup bawah kerongkongan.',
    possibleCauses: [
      'Penyakit refluks asam lambung (GERD)',
      'Porsi makan besar, berlemak, atau pedas menjelang tidur',
      'Hernia hiatal pada bukaan diafragma',
      'Tekanan rongga perut meningkat',
    ],
    whenToSeekCare:
      'Periksa medis jika sulit menelan, berat badan turun tanpa sebab, BAB kehitaman, atau nyeri dada mirip keluhan jantung.',
  },
  ruq_abdominal_pain: {
    name: 'Nyeri Perut Kanan Atas',
    summary:
      'Nyeri tajam atau mulas melilit di bawah rusuk kanan tepat di area kantung empedu dan hati—sering terasa setelah makan berlemak.',
    possibleCauses: [
      'Batu empedu atau kolik bilier',
      'Radang kantung empedu (kolesistitis)',
      'Perlemakan atau pembengkakan hati',
      'Iritasi duodenum atau rusuk kanan bawah',
    ],
    whenToSeekCare:
      'Segera periksa untuk nyeri hebat menetap, demam/menggigil, kulit atau mata menguning (ikterus), atau muntah terus-menerus.',
  },
  epigastric_nausea: {
    name: 'Nyeri Ulu Hati & Mual',
    summary:
      'Rasa perih, begah, atau mual di perut tengah atas yang melibatkan mukosa lambung, usus dua belas jari, atau pankreas di belakangnya.',
    possibleCauses: [
      'Gastritis atau tukak lambung',
      'Infeksi saluran cerna virus atau intoleransi makanan',
      'Peradangan pankreas (sering tembus ke punggung)',
      'Dispepsia fungsional',
    ],
    whenToSeekCare:
      'Segera ke IGD jika nyeri hebat tembus lurus ke punggung, muntah darah, feses hitam pekat, atau tidak bisa menahan cairan.',
  },
  rlq_pain_appendix: {
    name: 'Nyeri Perut Kanan Bawah',
    summary:
      'Nyeri tekan terpusat di kuadran kanan bawah di atas sekum dan usus buntu—kerap bermula samar di sekitar pusar lalu berpindah ke kanan.',
    possibleCauses: [
      'Radang usus buntu akut (apendisitis)',
      'Peradangan sekum atau gas terjebak',
      'Batu ginjal sisi kanan atau penyebab organ panggul',
      'Pembengkakan kelenjar getah bening usus',
    ],
    whenToSeekCare:
      'Segera periksa medis darurat bila nyeri kanan bawah makin tajam dalam beberapa jam, sakit saat batuk/berjalan, atau disertai demam & mual.',
  },
  bloating_cramps: {
    name: 'Perut Kembung & Kram Melilit',
    summary:
      'Rasa penuh gas, begah, atau kram hilang-timbul sepanjang gulungan usus halus dan usus besar.',
    possibleCauses: [
      'Sindrom iritasi usus (IBS) atau fermentasi makanan tinggi gas',
      'Sembelit (konstipasi) atau gerak usus melambat',
      'Intoleransi laktosa atau sensitivitas gluten',
      'Stres memengaruhi sumbu saraf otak–usus',
    ],
    whenToSeekCare:
      'Periksa dokter untuk kembung menetap tanpa sebab jelas, BAB berdarah, demam, atau penurunan berat badan tak disengaja.',
  },
  dry_mouth_salivary: {
    name: 'Mulut Kering & Bengkak Kelenjar Pipi/Rahang',
    summary:
      'Kekeringan mulut berkepanjangan, perubahan rasa, atau bengkak nyeri di depan telinga maupun bawah rahang yang terasa saat makan.',
    possibleCauses: [
      'Dehidrasi atau bernapas lewat mulut saat tidur',
      'Efek samping obat yang mengurangi produksi ludah',
      'Batu saluran ludah atau gondongan (parotitis virus)',
    ],
    whenToSeekCare:
      'Konsultasikan dokter bila kelenjar tampak merah, panas, sangat nyeri disertai demam, atau bengkak tak kunjung kempis >1 minggu.',
  },
  neck_shoulder_stiffness: {
    name: 'Leher & Bahu Atas Kaku Tegang',
    summary:
      'Pegal mengganjal dan gerak menoleh terbatas di sepanjang trapezius atas, otot leher, tulang belikat, dan ruas servikal.',
    possibleCauses: [
      'Postur kepala menunduk terlalu lama di depan layar ("tech neck")',
      'Simpul ketegangan otot akibat stres atau posisi bantal',
      'Kekakuan sendi faset tulang leher',
      'Beban tas berat di satu bahu',
    ],
    whenToSeekCare:
      'Segera periksa jika disertai demam, sakit kepala hebat, lengan melemah, atau pasca jatuh/kecelakaan.',
  },
  lower_back_pain: {
    name: 'Nyeri Punggung Bawah (Sakit Pinggang)',
    summary:
      'Nyeri pegal atau kaku terpusat di ruas tulang belakang pinggang (lumbal), sendi sakroiliaka, dan otot penyangga pinggang.',
    possibleCauses: [
      'Ketegangan otot atau ligamen pinggang',
      'Penonjolan bantalan cakram tulang belakang',
      'Duduk terlalu lama dengan otot inti kurang aktif',
      'Iritasi sendi sakroiliaka',
    ],
    whenToSeekCare:
      'Segera ke IGD jika timbul kebas di selangkangan, gangguan kontrol BAK/BAB, atau kaki makin lemah.',
  },
  sciatica: {
    name: 'Skiatika (Nyeri Menjalar ke Tungkai)',
    summary:
      'Nyeri tajam menyetrum atau panas yang menjalar dari pinggang bawah melewati bokong hingga belakang paha dan betis.',
    possibleCauses: [
      'Saraf terjepit (HNP) pada akar saraf L4–S1',
      'Ketegangan otot bokong dalam (sindrom piriformis)',
      'Penyempitan saluran saraf tulang belakang (stenosis)',
    ],
    whenToSeekCare:
      'Segera periksa bila telapak kaki sulit diangkat (foot drop), kelemahan otot progresif, atau gangguan BAK/BAB.',
  },
  shoulder_pain: {
    name: 'Nyeri Bahu Saat Mengangkat Lengan',
    summary:
      'Ngilu menjepit atau pegal di sekitar puncak bahu, selangka, dan lengan atas ketika meraih ke atas atau ke belakang.',
    possibleCauses: [
      'Jepitan tendon rotator cuff (impingement)',
      'Kelelahan otot deltoid atau kekakuan bahu',
      'Keseleo sendi akromioklavikular (AC)',
    ],
    whenToSeekCare:
      'Periksa dokter bila bentuk bahu tampak berubah, lengan tidak bisa diangkat setelah cedera, atau sendi panas bengkak.',
  },
  rotator_cuff_frozen_shoulder: {
    name: 'Bahu Kaku (Frozen Shoulder) & Rotator Cuff',
    summary:
      'Nyeri dalam di sendi bahu disertai rasa mengganjal saat meraih ke punggung, mengangkat samping, atau tidur miring menindih bahu.',
    possibleCauses: [
      'Peradangan atau robekan parsial tendon rotator cuff',
      'Kapsulitis adhesiva (bahu beku / frozen shoulder)',
      'Ausnya labrum bahu akibat olahraga angkat/lempar berulang',
    ],
    whenToSeekCare:
      'Evaluasi ke dokter jika nyeri membangunkan tidur malam, kekuatan bahu turun drastis pasca cedera, atau rentang gerak makin sempit.',
  },
  upper_mid_back_fatigue: {
    name: 'Pegal Punggung Tengah & Kelelahan Postur',
    summary:
      'Rasa panas pegal dan kaku sepanjang ruas torakal dan otot punggung dalam setelah duduk atau berdiri berjam-jam.',
    possibleCauses: [
      'Postur membungkuk membebani otot erektor spinae',
      'Kekakuan sendi punggung tengah dan otot dada memendek',
      'Menggendong atau membawa beban berat tidak seimbang',
    ],
    whenToSeekCare:
      'Konsultasikan dokter bila nyeri melingkar ke dada, mengganggu tidur, atau disertai kesemutan dan penurunan berat badan.',
  },
  hip_groin_stiffness: {
    name: 'Panggul Kaku & Nyeri Lipat Paha Depan',
    summary:
      'Sensasi terjepit dalam di panggul depan atau ngilu lipat paha saat bangkit dari kursi, naik tangga, atau mengangkat lutut.',
    possibleCauses: [
      'Otot fleksor panggul (iliopsoas) tegang akibat duduk lama',
      'Jepitan labrum panggul (FAI) atau awal pengapuran sendi',
      'Regangan otot pangkal paha akibat olahraga',
    ],
    whenToSeekCare:
      'Segera periksa jika tidak sanggup menumpu berat badan, muncul benjolan lipat paha mendadak, atau nyeri pasca terjatuh.',
  },
  knee_joint_pain: {
    name: 'Nyeri & Kaku Sendi Lutut',
    summary:
      'Ngilu di depan tempurung lutut atau nyeri dalam sendi saat berjongkok, naik turun tangga, atau berdiri setelah duduk lama.',
    possibleCauses: [
      'Ketegangan jalur tempurung lutut ("runner’s knee")',
      'Iritasi meniskus atau ligamen lutut',
      'Pengapuran tulang rawan (osteoartritis)',
      'Beban berlebih tendon kuadrisep',
    ],
    whenToSeekCare:
      'Periksa dokter jika lutut sering terasa goyah, terkunci penuh, bengkak cepat pasca terpelintir, atau tak kuat menopang.',
  },
  acl_knee_instability: {
    name: 'Lutut Goyah & Bunyi "Pop" Ligamen',
    summary:
      'Sensasi lutut lepas kendali, tersangkut, atau cepat membengkak di dalam sendi setelah berputar mendadak, mendarat, atau berhenti tiba-tiba.',
    possibleCauses: [
      'Cedera atau robekan ligamen silang ACL/PCL',
      'Robekan meniskus yang menyebabkan bunyi klik atau terkunci',
      'Cedera ligamen samping dalam (MCL)',
    ],
    whenToSeekCare:
      'Segera periksa ortopedi bila lutut membengkak cepat dalam hitungan jam, terkunci, atau terasa goyah saat berjalan.',
  },
  shin_splints_ankle: {
    name: 'Nyeri Tulang Kering (Shin Splints)',
    summary:
      'Nyeri berdenyut sepanjang sisi depan atau dalam tulang kering dan otot tibialis anterior saat berlari, jalan cepat, atau menanjak.',
    possibleCauses: [
      'Lonjakan intensitas lari mendadak (medial tibial stress)',
      'Sepatu lari sudah aus atau permukaan lari terlalu keras',
      'Reaksi stres tulang kering atau ketidakseimbangan otot betis',
    ],
    whenToSeekCare:
      'Periksa dokter bila nyeri tajam tepat di satu titik tulang, tetap sakit saat istirahat, atau tampak bengkak nyata.',
  },
  calf_cramp: {
    name: 'Kram Betis & Tendon Achilles Tegang',
    summary:
      'Kontraksi otot mendadak menyakitkan atau kekakuan pasca olahraga di sepanjang betis hingga tendon tumit.',
    possibleCauses: [
      'Kelelahan otot, dehidrasi, atau kurang elektrolit kalium/magnesium',
      'Tendinitis Achilles akibat peningkatan latihan mendadak',
      'Alas kaki kurang menopang atau pergelangan kaki kaku',
    ],
    whenToSeekCare:
      'Segera periksa bila terdengar bunyi "putus/pop" di tumit, betis hangat bengkak menetap, atau nyeri timbul tiap berjalan pendek.',
  },
  rib_wall_pain: {
    name: 'Nyeri Tekan Rusuk & Dinding Dada',
    summary:
      'Nyeri tajam terlokalisasi di tepi rusuk atau sambungan sternum yang memburuk saat tarik napas dalam, memutar badan, atau ditekan.',
    possibleCauses: [
      'Kostokondritis (peradangan tulang rawan rusuk)',
      'Ketegangan otot antar-iga akibat batuk keras atau latihan',
      'Memar atau cedera tekan tulang rusuk',
    ],
    whenToSeekCare:
      'Tetap pastikan bukan penyebab jantung atau paru secara darurat bila disertai sesak napas, pusing, atau keringat dingin.',
  },
  wrist_hand_stiffness: {
    name: 'Pergelangan & Sendi Jari Kaku',
    summary:
      'Pegal, kaku pagi hari, atau berkurangnya daya genggam pada tulang pergelangan, tendon tangan, dan sendi jari.',
    possibleCauses: [
      'Beban berulang mengetik, mouse, atau penggunaan ponsel',
      'Radang tendon ibu jari/pergelangan (De Quervain) atau kista ganglion',
      'Osteoartritis atau radang sendi',
    ],
    whenToSeekCare:
      'Konsultasikan dokter bila sendi tampak bengkak merah/hangat atau kaku pagi hari bertahan lebih dari 30–60 menit setiap hari.',
  },
  plantar_heel_pain: {
    name: 'Nyeri Tumit & Lengkung Telapak Kaki',
    summary:
      'Nyeri tajam menusuk di bawah tumit atau lengkung telapak kaki, paling terasa pada langkah pertama saat bangun tidur pagi.',
    possibleCauses: [
      'Plantar fasciitis akibat betis tegang dan beban lengkung kaki',
      'Bentuk telapak datar (flat foot) atau lengkung terlalu tinggi',
      'Berdiri lama di lantai keras tanpa alas empuk',
    ],
    whenToSeekCare:
      'Periksa dokter bila nyeri tumit muncul pasca jatuh, tak kuat menumpu, atau disertai mati rasa telapak kaki.',
  },
  facial_jaw_clenching: {
    name: 'Pegal Pelipis & Otot Pipi Rahang',
    summary:
      'Rasa pegal tumpul di pipi dan pelipis saat bangun tidur atau setelah mengunyah makanan keras akibat otot pengunyahan terlalu aktif.',
    possibleCauses: [
      'Bruksisme (menggertakkan gigi tanpa sadar saat tidur)',
      'Kebiasaan mengatupkan rahang saat fokus atau stres',
      'Ketegangan titik pemicu otot masseter & temporalis',
    ],
    whenToSeekCare:
      'Konsultasikan dokter gigi bila gigi mulai aus/retak, sakit kepala memberat, atau bukaan mulut menyempit.',
  },
  flank_kidney_pain: {
    name: 'Nyeri Pinggang Samping (Area Ginjal)',
    summary:
      'Nyeri tumpul dalam atau kolik tajam bergelombang di bawah rusuk belakang tepat di lokasi ginjal, kadang menjalar ke lipat paha.',
    possibleCauses: [
      'Batu ginjal yang turun masuk ke saluran ureter',
      'Infeksi ginjal (pielonefritis)',
      'Sumbatan saluran kemih',
    ],
    whenToSeekCare:
      'Segera periksa darurat jika nyeri pinggang disertai demam menggigil, muntah, urine berdarah, atau tidak bisa buang air kecil.',
  },
  urinary_urgency: {
    name: 'Sering Buang Air Kecil & Anyang-anyangan',
    summary:
      'Dorongan buang air kecil mendesak berulang kali, rasa penuh di atas tulang kemaluan, atau perih panas saat berkemih.',
    possibleCauses: [
      'Infeksi saluran kemih / kandung kemih (sistitis)',
      'Iritasi kandung kemih oleh kafein atau kurang minum',
      'Otot kandung kemih terlalu aktif atau tegang dasar panggul',
    ],
    whenToSeekCare:
      'Segera berobat bila disertai demam, nyeri pinggang belakang, mual, atau urine berwarna merah muda/darah.',
  },
  male_prostate_discomfort: {
    name: 'Tekanan Panggul & Pancaran Urine Lemah',
    summary:
      'Aliran berkemih tersendat, sering terbangun malam untuk BAK (nokturia), atau rasa penuh panggul dalam terkait prostat.',
    possibleCauses: [
      'Pembesaran prostat jinak (BPH)',
      'Peradangan prostat (prostatitis)',
      'Ketegangan otot dasar panggul',
    ],
    whenToSeekCare:
      'Segera ke layanan medis jika tiba-tiba tidak bisa mengeluarkan urine, demam menggigil, atau terdapat darah dalam urine.',
  },
  female_pelvic_cramping: {
    name: 'Kram Panggul Bawah & Nyeri Siklus',
    summary:
      'Kram berirama atau pegal dalam di perut bawah panggul akibat kontraksi otot rahim maupun perubahan folikel ovarium.',
    possibleCauses: [
      'Nyeri haid primer (dismenore akibat prostaglandin rahim)',
      'Sensitivitas pertengahan siklus saat ovulasi',
      'Endometriosis, mioma, atau kista ovarium',
    ],
    whenToSeekCare:
      'Segera ke IGD untuk nyeri panggul satu sisi mendadak hebat, pingsan, demam tinggi, atau perdarahan jauh lebih banyak dari biasa.',
  },
  female_breast_tenderness: {
    name: 'Nyeri & Rasa Penuh Area Payudara',
    summary:
      'Rasa penuh siklis, ngilu, atau kepekaan terlokalisasi pada kelenjar susu dan otot dada di bawahnya.',
    possibleCauses: [
      'Fluktuasi hormon normal sepanjang siklus menstruasi',
      'Perubahan jaringan fibrokistik jinak',
      'Pegal otot dada pektoralis atau penopang kurang sesuai',
    ],
    whenToSeekCare:
      'Jadwalkan pemeriksaan dokter bila teraba benjolan baru menetap, perubahan kulit melesak, kemerahan, atau keluar cairan tak biasa.',
  },
  thyroid_fatigue: {
    name: 'Kelelahan Metabolik & Leher Terasa Penuh',
    summary:
      'Lesu berkepanjangan, mudah kedinginan/kepanasan, atau rasa penuh di leher depan bawah terkait hormon tiroid dan adrenal.',
    possibleCauses: [
      'Hipotiroidisme atau gangguan keseimbangan hormon tiroid',
      'Kekurangan zat besi atau vitamin D',
      'Stres kronis mengganggu ritme kortisol',
      'Kualitas tidur kurang baik',
    ],
    whenToSeekCare:
      'Konsultasikan dokter bila tampak benjolan leher nyata, sulit menelan, perubahan berat badan drastis, atau lelah terus-menerus.',
  },
  left_upper_fullness: {
    name: 'Rasa Penuh Rusuk Kiri Atas & Lelah Imun',
    summary:
      'Sensasi begah tumpul di bawah rusuk kiri atau cepat kenyang saat limpa bekerja aktif merespons infeksi sistemik.',
    possibleCauses: [
      'Aktivasi sistem imun akibat infeksi virus (mis. mononukleosis)',
      'Pembesaran sementara limpa',
      'Gas usus terjebak di lekuk kolon kiri atas',
    ],
    whenToSeekCare:
      'Segera evaluasi medis bila nyeri kiri atas menetap (terutama menjalar ke bahu kiri) atau muncul setelah benturan perut.',
  },
  swollen_lymph_nodes: {
    name: 'Kelenjar Getah Bening Bengkak (Leher / Ketiak / Lipat Paha)',
    summary:
      'Benjolan seukuran kacang hingga kelereng yang nyeri tekan atau kenyal di bawah rahang, ketiak, atau selangkangan saat sel imun aktif melawan infeksi.',
    possibleCauses: [
      'Respons imun normal terhadap infeksi saluran napas atau kulit',
      'Infeksi gigi atau telinga yang mengalir ke kelenjar leher',
      'Peradangan sistemik atau reaksi autoimun',
    ],
    whenToSeekCare:
      'Periksa dokter jika benjolan bertahan >2–4 minggu, terasa keras/melekat tak nyeri, atau disertai keringat malam & berat badan turun.',
  },
  hormonal_sleep_imbalance: {
    name: 'Gangguan Ritme Tidur & Keseimbangan Hormon',
    summary:
      'Pola tidur-bangun kacau, kelelahan tak terjelaskan, atau fluktuasi hormon sepanjang poros otak–pituitari–tiroid–adrenal.',
    possibleCauses: [
      'Gangguan ritme sirkadian (kerja shift, paparan layar larut malam)',
      'Stres psikologis kronis meningkatkan kortisol',
      'Ketidakseimbangan hormon pituitari atau tiroid',
    ],
    whenToSeekCare:
      'Konsultasikan dokter jika lelah berat tak membaik, sakit kepala disertai gangguan lapang pandang, atau siklus hormon sangat tidak teratur.',
  },
  skin_rash_sensitivity: {
    name: 'Ruam Kulit, Gatal & Iritasi',
    summary:
      'Kemerahan, kulit kering, biduran, atau gatal lokal pada lapisan pelindung kulit, terkadang disertai reaksi kelenjar getah bening terdekat.',
    possibleCauses: [
      'Dermatitis kontak atau alergi zat lingkungan',
      'Eksim (dermatitis atopik) atau sawar kulit kering',
      'Ruam infeksi virus, biang keringat, atau reaksi obat',
    ],
    whenToSeekCare:
      'Segera ke IGD bila ruam menyebar cepat bersama bibir/lidah bengkak, sesak mengi, pusing, atau demam tinggi dan kulit melepuh.',
  },
  fever_body_aches: {
    name: 'Demam, Menggigil & Pegal Seluruh Badan',
    summary:
      'Kenaikan suhu inti tubuh yang diatur pusat suhu otak bersama aktivasi imun menyeluruh dan nyeri otot dalam.',
    possibleCauses: [
      'Influenza, infeksi virus saluran napas, atau infeksi sistemik',
      'Reaksi peradangan sitokin sistem kekebalan',
      'Respons imun sementara pasca vaksinasi',
    ],
    whenToSeekCare:
      'Segera periksa medis untuk demam >39,4 °C, leher kaku, linglung, sesak napas, atau demam tak turun lebih dari 3 hari.',
  },
};
