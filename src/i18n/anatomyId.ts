import type { AnatomyFact } from '../types/anatomy';

export interface AnatomyPartTranslation {
  name: string;
  summary: string;
  functions: string[];
  facts: AnatomyFact[];
}

export const ANATOMY_ID_TRANSLATIONS: Record<string, AnatomyPartTranslation> = {
  // INTEGUMENTARY
  skin_head_neck: {
    name: 'Kulit Kepala & Leher',
    summary:
      'Lapisan pelindung epidermis dan dermis yang membungkus tengkorak, wajah, organ indra, serta leher bagian depan dan belakang.',
    functions: [
      'Menjadi benteng pertama melawan kuman, radiasi UV, dan cedera mekanis.',
      'Kaya reseptor saraf untuk sentuhan halus, nyeri, dan suhu.',
      'Membantu pengaturan suhu tubuh melalui pembuluh darah mikro wajah dan kulit kepala.',
    ],
    facts: [
      { label: 'Lapisan', value: 'Epidermis, Dermis, Hipodermis' },
      { label: 'Ketebalan', value: '0,5 mm (kelopak mata) – 2,5 mm (kulit kepala)' },
    ],
  },
  skin_torso: {
    name: 'Kulit Batang Tubuh (Torso)',
    summary:
      'Permukaan kulit pelindung yang melapisi rongga dada, dinding perut, punggung, dan panggul dengan kontur anatomi pria atau wanita.',
    functions: [
      'Melindungi organ dada dan perut sembari lentur mengikuti gerakan napas.',
      'Menyediakan bantalan lemak subkutan sebagai isolasi panas dan cadangan energi.',
      'Mengatur suhu inti tubuh lewat kelenjar keringat ekrin di dada dan punggung.',
    ],
    facts: [
      { label: 'Porsi Luas', value: '~36% total luas permukaan tubuh' },
      { label: 'Regenerasi', value: 'Pembaruan epidermis ~28 hari' },
    ],
  },
  skin_limbs: {
    name: 'Kulit Lengan & Tungkai',
    summary:
      'Kulit elastis berkekuatan tarik tinggi yang melapisi lengan, tangan, tungkai, dan kaki, dengan kulit tebal beralur di telapak.',
    functions: [
      'Memberikan daya cengkeram dan kepekaan raba tinggi pada ujung jari serta telapak.',
      'Meregang mulus di atas sendi bahu, siku, lutut, dan pergelangan saat bergerak.',
      'Meredam benturan pada telapak kaki saat berjalan dan berlari.',
    ],
    facts: [
      { label: 'Porsi Luas', value: '~54% total luas permukaan tubuh' },
      { label: 'Kulit Tertebal', value: 'Telapak tangan & kaki (~4 mm)' },
    ],
  },

  // SKELETAL
  cranium: {
    name: 'Tengkorak (Kranium)',
    summary:
      'Kubah tulang kokoh terdiri atas 22 tulang kranial dan wajah yang melindungi otak, mata, telinga dalam, serta saluran napas atas.',
    functions: [
      'Membentuk pelindung keras di sekeliling otak besar, otak kecil, dan batang otak.',
      'Menyediakan rongga mata (orbita) dan perlekatan otot-otot pengunyahan.',
      'Memiliki rongga sinus berisi udara untuk meringankan berat kepala dan resonansi suara.',
    ],
    facts: [
      { label: 'Jumlah Tulang', value: '8 tulang kranial + 14 tulang wajah' },
      { label: 'Sambungan', value: 'Sutura fibrosa (menyatu rapat)' },
    ],
  },
  mandible: {
    name: 'Rahang Bawah (Mandibula)',
    summary:
      'Tulang wajah terbesar, terkuat, dan satu-satunya yang dapat bergerak bebas melalui sendi temporomandibular (TMJ).',
    functions: [
      'Menopang barisan gigi bawah untuk mengunyah makanan dan membentuk artikulasi bicara.',
      'Menyalurkan gaya gigitan dari otot masseter dan temporalis.',
      'Membentuk kontur dagu dan rahang bawah.',
    ],
    facts: [
      { label: 'Sendi', value: 'TMJ kanan & kiri (engsel & geser)' },
      { label: 'Gaya Gigit', value: 'Hingga ~700 N di gigi geraham' },
    ],
  },
  hyoid_bone: {
    name: 'Tulang Hioid',
    summary:
      'Tulang berbentuk tapal kuda yang melayang di leher depan atas—satu-satunya tulang tubuh yang tidak bersendi langsung dengan tulang lain.',
    functions: [
      'Menjadi jangkar otot pangkal lidah dan dasar mulut untuk berbicara.',
      'Menggantung serta mengangkat laring agar menelan berlangsung aman.',
      'Menyeimbangkan tarikan otot antara rahang bawah, dasar tengkorak, dan tulang dada.',
    ],
    facts: [
      { label: 'Ciri Unik', value: 'Satu-satunya tulang mengapung' },
      { label: 'Otot Terkait', value: 'Kelompok suprahioid & infrahioid' },
    ],
  },
  cervical_spine: {
    name: 'Tulang Belakang Leher (Servikal C1–C7)',
    summary:
      'Tujuh ruas tulang belakang paling atas yang menopang kepala dan memungkinkan gerakan menoleh, menunduk, serta menengadah.',
    functions: [
      'Menopang berat kepala (~4,5–5,5 kg) dengan lengkung lordosis alami.',
      'Melindungi sumsum tulang belakang atas dan arteri vertebralis menuju otak.',
      'Tulang Atlas (C1) dan Aksis (C2) khusus mengatur gerakan mengangguk dan memutar kepala.',
    ],
    facts: [
      { label: 'Segmen', value: '7 ruas tulang belakang (C1–C7)' },
      { label: 'Kelenturan', value: 'Segmen tulang belakang paling fleksibel' },
    ],
  },
  thoracic_spine: {
    name: 'Tulang Belakang Punggung (Torakal T1–T12)',
    summary:
      'Dua belas ruas tulang punggung tengah yang bersendi langsung dengan 12 pasang tulang rusuk membentuk dinding belakang dada.',
    functions: [
      'Menambatkan sangkar rusuk untuk melindungi jantung, paru-paru, dan pembuluh besar.',
      'Menjaga postur punggung atas dan menyalurkan beban tubuh atas ke bawah.',
      'Melindungi sumsum tulang belakang torakal beserta akar saraf antar-iga.',
    ],
    facts: [
      { label: 'Segmen', value: '12 ruas tulang belakang (T1–T12)' },
      { label: 'Lengkung', value: 'Kifosis torakal alami' },
    ],
  },
  lumbar_spine: {
    name: 'Tulang Belakang Pinggang (Lumbal L1–L5)',
    summary:
      'Lima ruas tulang punggung bawah berukuran tebal dengan bantalan cakram kuat untuk menanggung beban berat tubuh bagian atas.',
    functions: [
      'Menahan gaya tekan seluruh tubuh atas saat berdiri, duduk, dan mengangkat beban.',
      'Memungkinkan gerakan membungkuk, meluruskan, dan memiringkan pinggang.',
      'Melindungi berkas saraf kauda ekuina yang menuju panggul dan tungkai.',
    ],
    facts: [
      { label: 'Segmen', value: '5 ruas besar (L1–L5)' },
      { label: 'Area Rawan', value: 'Bantalan cakram L4–L5 & L5–S1' },
    ],
  },
  sacrum: {
    name: 'Sakrum & Tulang Ekor (Koksigis)',
    summary:
      'Tulang segitiga menyatu di dasar tulang belakang yang diapit kedua tulang pinggul dan meruncing menjadi tulang ekor.',
    functions: [
      'Menyalurkan berat tubuh bagian atas dari pinggang ke panggul melalui sendi sakroiliaka.',
      'Membentuk dinding belakang rongga panggul yang kokoh.',
      'Menjadi tempat perlekatan otot dasar panggul dan ligamen gluteal.',
    ],
    facts: [
      { label: 'Struktur', value: '5 ruas sakral menyatu + 4 ruas ekor' },
      { label: 'Sendi Utama', value: 'Sendi sakroiliaka (SI)' },
    ],
  },
  sternum: {
    name: 'Tulang Dada (Sternum)',
    summary:
      'Tulang pipih memanjang di garis tengah dada depan yang terdiri atas manubrium, badan sternum, dan taju pedang (xifoid).',
    functions: [
      'Menutup bagian depan rongga dada tepat di depan jantung dan kelenjar timus.',
      'Bersendi dengan tulang selangka serta tujuh pasang tulang rawan rusuk pertama.',
      'Tetap menyimpan sumsum tulang merah aktif hingga dewasa untuk produksi sel darah.',
    ],
    facts: [
      { label: 'Bagian', value: 'Manubrium, Korpus, Prosesus Xifoid' },
      { label: 'Panjang', value: '~15–17 cm pada dewasa' },
    ],
  },
  ribcage: {
    name: 'Sangkar Rusuk & Tulang Rawan Iga',
    summary:
      'Dua belas pasang tulang rusuk melengkung yang terhubung ke depan lewat tulang rawan hialin elastis membentuk pelindung dada.',
    functions: [
      'Melindungi jantung, paru-paru, hati, dan limpa dari benturan luar.',
      'Mengembang dan mengempis bersama otot antar-iga di setiap tarikan napas.',
      'Menjadi tempat perlekatan otot dada, bahu, dan dinding perut.',
    ],
    facts: [
      { label: 'Jumlah', value: '7 pasang sejati, 3 palsu, 2 melayang' },
      { label: 'Tulang Rawan', value: 'Kartilago kostalis hialin' },
    ],
  },
  clavicle: {
    name: 'Tulang Selangka (Klavikula)',
    summary:
      'Sepasang tulang penyangga berbentuk huruf S mendatar yang menghubungkan bagian atas tulang dada ke puncak tulang belikat.',
    functions: [
      'Menjaga posisi bahu tetap terbuka ke samping agar lengan bergerak leluasa.',
      'Menyalurkan gaya benturan dari lengan secara aman ke kerangka tengah.',
      'Melindungi pembuluh darah subklavia dan saraf pleksus brakialis di bawahnya.',
    ],
    facts: [
      { label: 'Jumlah', value: '2 tulang (Kiri & Kanan)' },
      { label: 'Osifikasi', value: 'Tulang pertama yang mulai mengeras' },
    ],
  },
  scapula: {
    name: 'Tulang Belikat (Skapula)',
    summary:
      'Sepasang tulang pipih berbentuk segitiga di punggung atas yang meluncur di atas rusuk dan membentuk mangkuk sendi bahu.',
    functions: [
      'Membentuk rongga glenoid bagi sendi bahu yang sangat lincah.',
      'Menjadi jangkar bagi 17 otot termasuk rotator cuff, deltoid, dan trapezius.',
      'Berputar halus saat lengan diangkat melewati tinggi bahu.',
    ],
    facts: [
      { label: 'Jumlah', value: '2 tulang (Kiri & Kanan)' },
      { label: 'Perlekatan', value: '17 otot per sisi' },
    ],
  },
  pelvis: {
    name: 'Gelang Panggul (Pelvis)',
    summary:
      'Cincin tulang berbentuk baskom hasil penyatuan ilium, iskium, dan pubis dengan bentuk berbeda antara pria dan wanita.',
    functions: [
      'Membagi beban tubuh atas secara merata ke kedua sendi panggul saat berdiri dan berjalan.',
      'Melindungi kandung kemih, usus besar bawah, dan organ reproduksi dalam.',
      'Panggul wanita lebih lebar dan dangkal dibanding panggul pria untuk fungsi persalinan.',
    ],
    facts: [
      { label: 'Mangkuk Sendi', value: 'Asetabulum dalam (sendi peluru)' },
      { label: 'Perbedaan', value: 'Sudut subpubis lebih lebar pada wanita' },
    ],
  },
  humerus: {
    name: 'Tulang Lengan Atas (Humerus)',
    summary:
      'Tulang panjang lengan atas yang membentang dari kepala sendi bahu hingga engsel siku.',
    functions: [
      'Membentuk sendi bahu di atas dan sendi engsel siku di bawah.',
      'Menjadi tuas gerak bagi otot deltoid, dada, bisep, dan trisep.',
      'Dilewati saraf radialis di alur belakang batangnya.',
    ],
    facts: [
      { label: 'Jumlah', value: '2 tulang (Kiri & Kanan)' },
      { label: 'Panjang Rata-rata', value: '~30–34 cm' },
    ],
  },
  radius_ulna: {
    name: 'Tulang Pengumpil & Hasta (Radius & Ulna)',
    summary:
      'Dua tulang sejajar di lengan bawah yang memungkinkan pergelangan tangan memutar telapak ke atas (supinasi) dan ke bawah (pronasi).',
    functions: [
      'Ulna membentuk engsel utama siku; radius menjadi penopang utama pergelangan tangan.',
      'Radius berputar menyilang ulna untuk rotasi lengan bawah hingga ~180°.',
      'Dihubungkan membran interosea kuat yang menyebarkan gaya genggaman.',
    ],
    facts: [
      { label: 'Jumlah', value: '4 tulang total (2 per lengan)' },
      { label: 'Gerakan', value: 'Pronasi & supinasi pergelangan' },
    ],
  },
  hand_bones: {
    name: 'Kerangka Tangan (Karpal, Metakarpal & Jari)',
    summary:
      'Susunan rumit 27 tulang di setiap tangan yang terdiri atas 8 tulang pergelangan, 5 tulang telapak, dan 14 ruas jari.',
    functions: [
      'Memungkinkan jepitan presisi, ibu jari berlawanan, serta manipulasi alat halus.',
      'Meredam getaran melalui 8 tulang karpal yang saling mengunci.',
      'Menyumbang lebih dari seperempat total jumlah tulang tubuh manusia.',
    ],
    facts: [
      { label: 'Jumlah', value: '54 tulang (27 per tangan)' },
      { label: 'Sendi Ibu Jari', value: 'Sendi pelana (CMC)' },
    ],
  },
  femur: {
    name: 'Tulang Paha (Femur)',
    summary:
      'Tulang terpanjang, terberat, dan terkuat di tubuh manusia yang menghubungkan panggul hingga sendi lutut.',
    functions: [
      'Menahan gaya berjalan, berlari, dan melompat hingga beberapa kali berat badan.',
      'Leher femur yang miring memberi daya ungkit optimal bagi otot pinggul.',
      'Kondilus bawah bersendi halus dengan tulang kering dan tempurung lutut.',
    ],
    facts: [
      { label: 'Panjang Rata-rata', value: '~26% total tinggi badan' },
      { label: 'Kekuatan', value: 'Tahan tekanan >1.800 kg' },
    ],
  },
  patella: {
    name: 'Tempurung Lutut (Patela)',
    summary:
      'Tulang sesamoid berbentuk segitiga yang tertanam di dalam tendon kuadrisep tepat di bagian depan lutut.',
    functions: [
      'Meningkatkan daya ungkit otot paha depan saat meluruskan lutut hingga 30%.',
      'Melindungi permukaan sendi lutut bagian depan dari benturan langsung.',
      'Meluncur mulus di alur ujung femur saat lutut ditekuk.',
    ],
    facts: [
      { label: 'Jenis', value: 'Tulang sesamoid terbesar' },
      { label: 'Tulang Rawan', value: 'Kartilago tertebal di tubuh (~5 mm)' },
    ],
  },
  tibia_fibula: {
    name: 'Tulang Kering & Betis (Tibia & Fibula)',
    summary:
      'Tulang kering penopang bobot (tibia) berpasangan dengan tulang betis ramping (fibula) yang menstabilkan pergelangan kaki.',
    functions: [
      'Tibia menanggung ~85–90% beban tungkai dari lutut menuju pergelangan kaki.',
      'Fibula menstabilkan sisi luar pergelangan dan menjadi tempat perlekatan otot betis.',
      'Mata kaki (maleolus) menjepit tulang talus agar pergelangan tidak mudah terkilir.',
    ],
    facts: [
      { label: 'Jumlah', value: '4 tulang (2 per tungkai)' },
      { label: 'Peringkat Tibia', value: 'Tulang terpanjang kedua di tubuh' },
    ],
  },
  foot_bones: {
    name: 'Kerangka Kaki (Tarsal, Metatarsal & Jari Kaki)',
    summary:
      'Struktur pegas melengkung berisi 26 tulang per kaki yang memadukan tumit, lengkung telapak, dan jari kaki.',
    functions: [
      'Meredam hentakan tanah melalui lengkung memanjang dan melintang kaki.',
      'Menyesuaikan diri pada permukaan tidak rata lalu mengunci kokoh saat tolakan langkah.',
      'Menopang keseimbangan berdiri tegak pada tiga titik tumpu utama.',
    ],
    facts: [
      { label: 'Jumlah', value: '52 tulang (26 per kaki)' },
      { label: 'Lengkung', value: 'Arkus medial, lateral & transversal' },
    ],
  },
  shoulder_joint: {
    name: 'Sendi Bahu & Rotator Cuff',
    summary:
      'Sendi peluru paling lentur di tubuh, distabilkan cincin tulang rawan labrum dan empat tendon rotator cuff di sekelilingnya.',
    functions: [
      'Memungkinkan putaran lengan hampir 360° untuk melempar, meraih, dan mengangkat.',
      'Labrum glenoid memperdalam mangkuk sendi guna mencegah dislokasi.',
      'Rotator cuff menjaga kepala humerus tetap di pusat sendi saat lengan diangkat.',
    ],
    facts: [
      { label: 'Tipe Sendi', value: 'Sinovial peluru (ball-and-socket)' },
      { label: 'Tendon Cuff', value: '4 otot penstabil utama bahu' },
    ],
  },
  hip_joint: {
    name: 'Sendi Panggul & Labrum Asetabulum',
    summary:
      'Sendi peluru dalam penopang beban yang mengunci kepala tulang paha secara rapat ke dalam mangkuk asetabulum panggul.',
    functions: [
      'Menyalurkan seluruh beban berdiri, berjalan, dan berlari dari badan ke tungkai.',
      'Labrum asetabulum membentuk segel isap penahan cairan sinovial pelumas.',
      'Diperkuat tiga ligamen kapsul terkuat di tubuh manusia.',
    ],
    facts: [
      { label: 'Tipe Sendi', value: 'Sendi peluru dalam' },
      { label: 'Beban Puncak', value: '3–6× berat badan saat berlari' },
    ],
  },
  knee_ligaments: {
    name: 'Meniskus & Ligamen Lutut (ACL/PCL)',
    summary:
      'Sepasang bantalan tulang rawan meniskus berbentuk C serta ligamen silang ACL/PCL yang menstabilkan engsel lutut dari dalam.',
    functions: [
      'Meniskus menyebarkan tekanan benturan dan melindungi permukaan tulang rawan.',
      'ACL mencegah tulang kering bergeser ke depan atau terpuntir berlebihan.',
      'PCL menahan pergeseran tulang kering ke belakang saat menuruni tangga.',
    ],
    facts: [
      { label: 'Ligamen Utama', value: 'ACL, PCL, MCL, LCL' },
      { label: 'Bantalan', value: 'Meniskus medial & lateral' },
    ],
  },

  // MUSCULAR
  neck_muscles: {
    name: 'Otot Leher (Sternokleidomastoideus)',
    summary:
      'Sepasang otot pita miring dari tulang dada dan selangka menuju belakang telinga yang menggerakkan dan menopang kepala.',
    functions: [
      'Memutar kepala ke sisi berlawanan dan memiringkan leher ke samping.',
      'Kontraksi kedua sisi bersamaan menundukkan leher ke depan.',
      'Membantu tarikan napas dalam dengan mengangkat tulang dada atas.',
    ],
    facts: [
      { label: 'Persarafan', value: 'Saraf aksesorius (CN XI)' },
      { label: 'Penanda', value: 'Membagi segitiga leher depan & belakang' },
    ],
  },
  trapezius: {
    name: 'Otot Trapezius',
    summary:
      'Otot lebar berbentuk belah ketupat yang membentang dari dasar tengkorak hingga punggung tengah dan melebar ke kedua bahu.',
    functions: [
      'Mengangkat, menarik ke belakang, dan memutar tulang belikat saat mengangkat bahu.',
      'Menstabilkan postur kepala, leher, dan gelang bahu.',
      'Area paling sering mengalami ketegangan otot akibat stres atau duduk lama.',
    ],
    facts: [
      { label: 'Serabut', value: 'Bagian atas, tengah & bawah' },
      { label: 'Rentang', value: 'Oksiput hingga tulang torakal T12' },
    ],
  },
  deltoids: {
    name: 'Otot Bahu (Deltoid)',
    summary:
      'Otot tebal berkepala tiga (depan, samping, belakang) yang membungkus puncak sendi bahu seperti tudung pelindung.',
    functions: [
      'Penggerak utama untuk mengangkat lengan ke samping menjauhi tubuh.',
      'Serabut depan mengayun lengan ke depan; serabut belakang menarik ke belakang.',
      'Mencegah sendi bahu tertarik turun saat membawa beban berat.',
    ],
    facts: [
      { label: 'Bagian', value: 'Anterior, Lateral, Posterior' },
      { label: 'Persarafan', value: 'Saraf aksilaris (C5–C6)' },
    ],
  },
  pectorals: {
    name: 'Otot Dada (Pektoralis Mayor)',
    summary:
      'Otot dada depan berbentuk kipas yang menyatu dari tulang dada dan selangka menuju tulang lengan atas.',
    functions: [
      'Menarik, memeluk, dan memutar lengan ke arah dalam melewati dada.',
      'Menghasilkan tenaga dorong sekaligus menstabilkan bahu bagian depan.',
      'Melapisi sangkar rusuk sebagai bantalan dinding dada.',
    ],
    facts: [
      { label: 'Bagian', value: 'Klavikular & sternokostal' },
      { label: 'Gerakan', value: 'Aduksi horizontal & fleksi lengan' },
    ],
  },
  latissimus: {
    name: 'Otot Punggung Lebar (Latisimus Dorsi)',
    summary:
      'Otot terlebar di punggung manusia, menyapu dari pinggang bawah dan panggul naik menuju lengan atas.',
    functions: [
      'Menghasilkan daya tarik kuat saat mendayung, memanjat, dan menarik beban.',
      'Menstabilkan fasia punggung bawah dan tulang belakang.',
      'Membantu hembusan napas paksa dan refleks batuk.',
    ],
    facts: [
      { label: 'Arti Latin', value: '"Otot terlebar di punggung"' },
      { label: 'Persarafan', value: 'Saraf torakodorsalis' },
    ],
  },
  rectus_abdominis: {
    name: 'Otot Perut (Rektus Abdominis & Oblik)',
    summary:
      'Otot dinding perut depan bersegmen dan lapisan otot samping (oblik) yang menstabilkan inti tubuh serta melindungi organ perut.',
    functions: [
      'Menekuk dan memutar tulang pinggang sembari menjaga stabilitas inti (core).',
      'Melindungi organ pencernaan dan menjaga tekanan rongga perut.',
      'Membantu pernapasan paksa dan keseimbangan kemiringan panggul.',
    ],
    facts: [
      { label: 'Lapisan Inti', value: 'Rektus, Oblik Luar/Dalam, Transversus' },
      { label: 'Garis Tengah', value: 'Dipisahkan jaringan ikat linea alba' },
    ],
  },
  diaphragm: {
    name: 'Diafragma',
    summary:
      'Lembaran otot rangka tipis berbentuk kubah yang memisahkan rongga dada dengan rongga perut.',
    functions: [
      'Mesin utama pernapasan: mendatar ke bawah saat menarik napas agar udara masuk paru.',
      'Memiliki tiga celah utama bagi aorta, kerongkongan, dan vena kava inferior.',
      'Mengatur perbedaan tekanan antara rongga dada dan rongga perut.',
    ],
    facts: [
      { label: 'Persarafan', value: 'Saraf frenikus (C3–C5)' },
      { label: 'Siklus/Hari', value: '~20.000 napas otomatis per hari' },
    ],
  },
  biceps_triceps: {
    name: 'Otot Bisep & Trisep Lengan',
    summary:
      'Pasangan otot antagonis lengan atas: bisep di depan untuk menekuk siku dan trisep berkepala tiga di belakang untuk meluruskannya.',
    functions: [
      'Bisep menekuk siku dan memutar telapak tangan menghadap ke atas.',
      'Trisep menyumbang ~2/3 volume lengan atas dan meluruskan siku.',
      'Bekerja serempak menjaga ketepatan gerak bahu dan siku.',
    ],
    facts: [
      { label: 'Kepala Otot', value: 'Bisep (2) / Trisep (3)' },
      { label: 'Kerja Sama', value: 'Pasangan fleksor–ekstensor' },
    ],
  },
  forearm_muscles: {
    name: 'Otot Lengan Bawah (Fleksor & Ekstensor)',
    summary:
      'Kumpulan padat 20 otot ramping penggerak pergelangan tangan, kekuatan genggaman, dan kelincahan tiap jari lewat tendon panjang.',
    functions: [
      'Otot fleksor depan menutup jari untuk menggenggam kuat dan menekuk pergelangan.',
      'Otot ekstensor belakang membuka jari dan menstabilkan pergelangan saat memegang.',
      'Tendon panjang melewati terowongan karpal agar tangan tetap ramping dan lincah.',
    ],
    facts: [
      { label: 'Jumlah Otot', value: '20 otot per lengan bawah' },
      { label: 'Jalur Tendon', value: 'Terowongan karpal & retinakulum' },
    ],
  },
  gluteals: {
    name: 'Otot Bokong (Gluteus Maksimus & Medius)',
    summary:
      'Kelompok otot panggul belakang bertenaga besar yang menjaga tubuh berdiri tegak, menaiki tangga, dan menstabilkan pinggul.',
    functions: [
      'Gluteus maksimus adalah otot terbesar di tubuh, penggerak utama ekstensi panggul.',
      'Gluteus medius mencegah panggul miring jatuh ke sisi lawan setiap melangkah.',
      'Melindungi saraf skiatik yang melintas di bagian dalam panggul.',
    ],
    facts: [
      { label: 'Peringkat', value: 'Otot terbesar berdasarkan volume' },
      { label: 'Peran Utama', value: 'Postur tegak & dorongan lari' },
    ],
  },
  quadriceps: {
    name: 'Otot Paha Depan (Kuadrisep Femoris)',
    summary:
      'Kelompok empat otot besar paha depan yang menyatu ke tendon patela untuk meluruskan lutut dan meredam pendaratan.',
    functions: [
      'Penggerak utama meluruskan sendi lutut saat berdiri, berjalan, dan melompat.',
      'Rektus femoris juga melintasi panggul untuk membantu mengangkat paha.',
      'Mengerem bobot tubuh secara terkendali saat menuruni tangga.',
    ],
    facts: [
      { label: 'Empat Kepala', value: 'Rektus & 3 otot Vastus' },
      { label: 'Persarafan', value: 'Saraf femoralis (L2–L4)' },
    ],
  },
  hamstrings: {
    name: 'Otot Paha Belakang (Hamstring)',
    summary:
      'Tiga otot paha belakang yang melintasi sendi panggul dan lutut sekaligus untuk mengayun serta menekuk tungkai.',
    functions: [
      'Menekuk lutut dan meluruskan pinggul ke belakang saat berlari cepat.',
      'Memperlambat ayunan tungkai ke depan sesaat sebelum tumit mendarat.',
      'Menstabilkan sendi lutut dari tarikan berlebih ke depan.',
    ],
    facts: [
      { label: 'Jumlah', value: '3 otot paha posterior' },
      { label: 'Persarafan', value: 'Cabang saraf skiatik' },
    ],
  },
  calves: {
    name: 'Otot Betis (Gastroknemius & Soleus)',
    summary:
      'Otot berlapis di tungkai bawah belakang yang menyatu menjadi tendon Achilles tebal sebagai pendorong setiap langkah.',
    functions: [
      'Menekan telapak kaki ke bawah (plantarfleksi) untuk tolakan berjalan dan berjinjit.',
      'Otot soleus menjaga postur berdiri lama sekaligus memompa balik darah vena.',
      'Menyalurkan gaya dorong puncak lewat tendon Achilles ke tulang tumit.',
    ],
    facts: [
      { label: 'Tendon', value: 'Achilles — tendon terkuat di tubuh' },
      { label: 'Fungsi Pompa', value: 'Membantu aliran balik vena kaki' },
    ],
  },
  facial_muscles: {
    name: 'Otot Wajah & Rahang (Masseter & Temporalis)',
    summary:
      'Otot pengunyahan bertenaga tinggi di pelipis dan rahang bersama otot halus pembentuk ekspresi wajah.',
    functions: [
      'Masseter menghasilkan tekanan gigit terkuat dibanding bobotnya di seluruh tubuh.',
      'Temporalis mengangkat dan menarik rahang bawah saat mengunyah.',
      'Sering menjadi sumber kelelahan rahang dan nyeri pelipis akibat mengatupkan gigi.',
    ],
    facts: [
      { label: 'Persarafan', value: 'Saraf trigeminus (CN V3)' },
      { label: 'Pasangan Utama', value: 'Masseter & Temporalis' },
    ],
  },
  erector_spinae: {
    name: 'Otot Punggung Dalam (Erektor Spinae)',
    summary:
      'Sepasang kolom otot postur memanjang di kiri dan kanan tulang belakang dari sakrum hingga punggung atas.',
    functions: [
      'Menahan tulang belakang tetap tegak melawan gravitasi saat duduk dan berdiri.',
      'Meluruskan badan dan mengendalikan gerakan membungkuk ke depan.',
      'Melindungi bantalan cakram tulang belakang dari tekanan berlebih saat mengangkat.',
    ],
    facts: [
      { label: 'Kolom Otot', value: 'Iliokostalis, Longisimus, Spinalis' },
      { label: 'Tipe Serabut', value: 'Serabut daya tahan tinggi' },
    ],
  },
  hip_flexors: {
    name: 'Otot Fleksor Panggul (Iliopsoas)',
    summary:
      'Otot inti dalam yang menyatukan psoas mayor dari tulang pinggang dan iliakus menuju bagian dalam tulang paha atas.',
    functions: [
      'Penggerak utama mengangkat paha ke depan saat melangkah, berlari, dan naik tangga.',
      'Menstabilkan tulang pinggang dan kemiringan panggul saat berdiri.',
      'Mudah memendek dan terasa kaku bila terlalu lama duduk.',
    ],
    facts: [
      { label: 'Komponen', value: 'Psoas mayor + Iliakus' },
      { label: 'Rentang', value: 'T12–L5 menuju pangkal femur' },
    ],
  },
  tibialis_anterior: {
    name: 'Otot Tulang Kering (Tibialis Anterior)',
    summary:
      'Otot memanjang di sisi depan-luar tulang kering yang mengangkat ujung kaki dan meredam pendaratan tumit.',
    functions: [
      'Mengangkat pergelangan kaki (dorsifleksi) agar jari kaki tidak tersandung saat melangkah.',
      'Menahan telapak kaki agar tidak menampar tanah keras setelah tumit mendarat.',
      'Menopang lengkung dalam telapak kaki.',
    ],
    facts: [
      { label: 'Persarafan', value: 'Saraf fibularis profunda' },
      { label: 'Keluhan Umum', value: 'Sering terkait nyeri tulang kering (shin splints)' },
    ],
  },

  // NERVOUS & SENSES
  cerebrum: {
    name: 'Otak Besar (Serebrum)',
    summary:
      'Belahan otak kiri dan kanan berlipat-lipat (~85% massa otak) yang mengatur kesadaran, logika, bahasa, ingatan, dan gerak sadar.',
    functions: [
      'Lobus frontal, parietal, temporal, dan oksipital mengatur berpikir, rabaan, pendengaran, dan penglihatan.',
      'Lipatan girus dan sulkus memperluas kapasitas pemrosesan korteks secara dramatis.',
      'Korpus kalosum menghubungkan komunikasi cepat antara kedua belahan otak.',
    ],
    facts: [
      { label: 'Jumlah Neuron', value: '~16 miliar neuron korteks' },
      { label: 'Konsumsi Energi', value: '~20% oksigen tubuh saat istirahat' },
    ],
  },
  cerebellum: {
    name: 'Otak Kecil (Serebelum)',
    summary:
      'Struktur otak belakang beralur halus yang menampung lebih dari separuh neuron otak untuk koordinasi gerak halus dan keseimbangan.',
    functions: [
      'Menghaluskan ketepatan waktu, irama, dan koordinasi gerakan otot sadar.',
      'Memadukan sinyal keseimbangan telinga dalam untuk menjaga postur tubuh.',
      'Mendukung pembelajaran motorik seperti bersepeda, mengetik, atau bermain musik.',
    ],
    facts: [
      { label: 'Jumlah Neuron', value: '~69 miliar (~80% total otak)' },
      { label: 'Lokasi', value: 'Fosa kranial posterior' },
    ],
  },
  brainstem: {
    name: 'Batang Otak (Pons & Medula)',
    summary:
      'Tangkai vital penghubung otak dengan sumsum tulang belakang, terdiri atas otak tengah, pons, dan medula oblongata.',
    functions: [
      'Mengatur irama napas, detak jantung, dan tekanan darah secara otomatis.',
      'Menampung inti saraf kranial pengatur menelan, bicara, dan gerak bola mata.',
      'Menjadi jalur utama seluruh sinyal sensorik naik dan motorik turun.',
    ],
    facts: [
      { label: 'Bagian', value: 'Otak tengah, Pons, Medula Oblongata' },
      { label: 'Saraf Kranial', value: 'Asal saraf CN III–XII' },
    ],
  },
  spinal_cord: {
    name: 'Sumsum Tulang Belakang',
    summary:
      'Jalur saraf pusat berbentuk silinder di dalam kanal tulang belakang dari batang otak hingga L1–L2, bercabang menjadi 31 pasang saraf.',
    functions: [
      'Menghantarkan perintah gerak berkecepatan tinggi dan umpan balik sensori ke otak.',
      'Menjalankan refleks pelindung cepat tanpa harus menunggu kesadaran otak.',
      'Bercabang membentuk jaringan saraf servikal, brakialis, lumbal, dan sakral.',
    ],
    facts: [
      { label: 'Panjang', value: '~43–45 cm pada dewasa' },
      { label: 'Cabang Saraf', value: '31 pasang saraf spinal' },
    ],
  },
  brachial_nerves: {
    name: 'Pleksus Brakialis & Saraf Lengan',
    summary:
      'Anyaman saraf dari segmen leher C5–T1 yang bercabang menjadi saraf radial, median, dan ulnar ke bahu, lengan, dan jari tangan.',
    functions: [
      'Mengendalikan seluruh gerak otot bahu, lengan, dan ketangkasan jari tangan.',
      'Menghantarkan sensasi sentuhan, getaran, dan nyeri dari tangan dan lengan.',
      'Saraf median melintasi terowongan karpal menuju ibu jari hingga jari tengah.',
    ],
    facts: [
      { label: 'Akar Saraf', value: 'Saraf spinal C5–C8 & T1' },
      { label: 'Cabang Utama', value: 'Median, Ulnar, Radial' },
    ],
  },
  sciatic_nerves: {
    name: 'Saraf Skiatik & Saraf Tungkai',
    summary:
      'Saraf tepi tertebal dan terpanjang di tubuh, keluar dari tulang pinggang bawah melewati bokong menyusuri belakang tungkai ke kaki.',
    functions: [
      'Mempersarafi otot paha belakang, tungkai bawah, serta gerakan telapak kaki.',
      'Mengirim sinyal sensori dari hampir seluruh bagian tungkai bawah.',
      'Bercabang di atas lutut menjadi saraf tibialis dan fibularis komunis.',
    ],
    facts: [
      { label: 'Diameter', value: 'Hingga ~2 cm di pintu panggul' },
      { label: 'Akar Saraf', value: 'Pleksus lumbosakral L4–S3' },
    ],
  },
  eyes_optic: {
    name: 'Mata & Saraf Optik',
    summary:
      'Sepasang organ penglihatan yang menangkap cahaya ke fotoreseptor retina dan menyalurkan sinyal visual lewat saraf optik ke otak.',
    functions: [
      'Kornea dan lensa memfokuskan bayangan tajam ke ~126 juta sel batang & kerucut retina.',
      'Iris mengatur lebar pupil secara cepat mengikuti perubahan intensitas cahaya.',
      'Kiasma optikum memadukan penglihatan dua mata menjadi persepsi kedalaman 3D.',
    ],
    facts: [
      { label: 'Diameter', value: '~24 mm per bola mata' },
      { label: 'Saraf Kranial', value: 'Saraf optikus (CN II)' },
    ],
  },
  inner_ear: {
    name: 'Telinga Dalam & Sistem Keseimbangan',
    summary:
      'Koklea spiral berisi cairan dan tiga saluran setengah lingkaran di dalam tulang pelipis yang mengatur pendengaran dan keseimbangan 3D.',
    functions: [
      'Sel rambut koklea mengubah getaran bunyi menjadi impuls listrik pendengaran.',
      'Tiga saluran semisirkularis mendeteksi putaran kepala di tiga sumbu ruang.',
      'Organ otolit merasakan gravitasi dan percepatan agar pandangan tetap stabil saat bergerak.',
    ],
    facts: [
      { label: 'Saluran', value: '3 saluran keseimbangan per sisi' },
      { label: 'Saraf Kranial', value: 'Vestibulokoklearis (CN VIII)' },
    ],
  },

  // CARDIOVASCULAR
  heart: {
    name: 'Jantung',
    summary:
      'Pompa otot berongga empat ruang di dada tengah-kiri yang memompa darah terus-menerus ke paru-paru dan seluruh jaringan tubuh.',
    functions: [
      'Sisi kanan memompa darah miskin oksigen ke paru; sisi kiri memompa darah kaya oksigen ke seluruh tubuh.',
      'Nodus pacu jantung SA/AV mengatur ~100.000 detak berirama setiap hari.',
      'Arteri koroner yang melingkari otot jantung memasok nutrisi bagi jantung sendiri.',
    ],
    facts: [
      { label: 'Ruang', value: '2 Serambi (Atrium) & 2 Bilik (Ventrikel)' },
      { label: 'Curah Jantung', value: '~5–6 liter/menit saat istirahat' },
    ],
  },
  aorta_arteries: {
    name: 'Aorta & Jaringan Arteri',
    summary:
      'Jaringan pembuluh nadi elastis bertekanan tinggi yang melengkung dari bilik kiri lalu bercabang ke otak, lengan, organ dalam, dan tungkai.',
    functions: [
      'Mengalirkan darah kaya oksigen dan nutrisi dari jantung ke seluruh organ tubuh.',
      'Dinding aorta elastis meredam lonjakan tekanan sistolik agar aliran darah stabil.',
      'Arteri karotis menjaga pasokan oksigen tanpa henti ke jaringan otak.',
    ],
    facts: [
      { label: 'Pembuluh Utama', value: 'Aorta (diameter ~2,5–3 cm)' },
      { label: 'Jenis Aliran', value: 'Darah sistemik kaya oksigen' },
    ],
  },
  vena_cava_veins: {
    name: 'Vena Kava & Jaringan Vena',
    summary:
      'Saluran balik bertekanan rendah yang mengumpulkan darah dari kepala, anggota gerak, dan organ dalam kembali ke serambi kanan jantung.',
    functions: [
      'Mengembalikan darah melawan gravitasi dibantu katup satu arah dan pompa otot betis.',
      'Berfungsi sebagai penampung cadangan ~65% volume darah sirkulasi.',
      'Vena jugularis mengalirkan darah dari otak; vena femoralis dari tungkai.',
    ],
    facts: [
      { label: 'Batang Utama', value: 'Vena Kava Superior & Inferior' },
      { label: 'Katup Vena', value: 'Mencegah darah menggenang balik' },
    ],
  },
  pulmonary_vessels: {
    name: 'Arteri & Vena Paru (Pulmonalis)',
    summary:
      'Jembatan pembuluh bertekanan rendah khusus yang mengalirkan darah dari bilik kanan ke paru-paru dan mengembalikan darah beroksigen ke serambi kiri.',
    functions: [
      'Arteri pulmonalis adalah satu-satunya arteri dewasa pembawa darah miskin oksigen.',
      'Empat vena pulmonalis mengalirkan darah segar kaya oksigen kembali ke serambi kiri.',
      'Bekerja pada tekanan ~1/6 tekanan sistemik demi melindungi kantung alveoli paru.',
    ],
    facts: [
      { label: 'Sirkuit', value: 'Peredaran darah kecil (pulmonal)' },
      { label: 'Porsi Aliran', value: '100% curah jantung per siklus' },
    ],
  },

  // RESPIRATORY
  larynx_trachea: {
    name: 'Laring, Trakea & Bronkus',
    summary:
      'Saluran napas berlapis cincin tulang rawan mulai dari kotak suara laring hingga bercabang menjadi bronkus kiri dan kanan.',
    functions: [
      'Menjaga jalan napas selalu terbuka berkat cincin tulang rawan berbentuk huruf C.',
      'Menghangatkan, melembapkan, dan menyaring debu lewat selaput lendir bersilia.',
      'Pita suara di laring bergetar oleh aliran udara untuk menghasilkan suara.',
    ],
    facts: [
      { label: 'Panjang Trakea', value: '~10–12 cm (16–20 cincin)' },
      { label: 'Laring', value: 'Jakun lebih menonjol pada pria' },
    ],
  },
  right_lung: {
    name: 'Paru-paru Kanan',
    summary:
      'Organ pernapasan kenyal berlobus tiga (atas, tengah, bawah) yang mengisi rongga dada kanan tepat di atas hati.',
    functions: [
      'Menyerap oksigen ke kapiler darah dan membuang karbon dioksida melalui jutaan alveoli.',
      'Sedikit lebih pendek dan lebar dibanding paru kiri karena memberi ruang bagi hati di bawahnya.',
      'Dilapisi selaput pleura ganda berpelumas agar mengembang tanpa gesekan.',
    ],
    facts: [
      { label: 'Lobus', value: '3 lobus (Atas, Tengah, Bawah)' },
      { label: 'Kapasitas', value: '~55% total kapasitas paru' },
    ],
  },
  left_lung: {
    name: 'Paru-paru Kiri',
    summary:
      'Organ pernapasan kenyal berlobus dua (atas dan bawah) dengan lekukan khusus (takik jantung) yang memeluk jantung.',
    functions: [
      'Melakukan pertukaran gas terus-menerus melalui lebih dari 200 juta alveoli mikroskopis.',
      'Memiliki takik jantung di sisi tengah untuk memberi ruang bagi bilik kiri jantung.',
      'Mengembang halus mengikuti turunnya diafragma dan terangkatnya tulang rusuk.',
    ],
    facts: [
      { label: 'Lobus', value: '2 lobus + takik jantung' },
      { label: 'Luas Total', value: '~70 m² (kedua paru gabungan)' },
    ],
  },
  sinuses_nasal: {
    name: 'Rongga Hidung & Sinus Paranasal',
    summary:
      'Rongga berisi udara di dahi (frontal), pipi (maksila), dan belakang pangkal hidung yang mengelilingi saluran hidung.',
    functions: [
      'Menghangatkan, melembapkan, dan menyaring udara sebelum masuk ke trakea.',
      'Meringankan bobot tengkorak depan dan menambah resonansi suara.',
      'Menghasilkan lendir pelindung dan oksida nitrat untuk menangkap debu serta kuman.',
    ],
    facts: [
      { label: 'Pasangan Sinus', value: 'Frontal, Maksila, Etmoid, Sfenoid' },
      { label: 'Saluran', value: 'Bermuara lewat celah ostia ke hidung' },
    ],
  },

  // DIGESTIVE
  teeth: {
    name: 'Gigi & Lengkung Rahang',
    summary:
      'Tiga puluh dua gigi dewasa bermineral di lengkung atas dan bawah yang dilapisi email—jaringan terkeras di tubuh manusia.',
    functions: [
      'Gigi seri memotong, taring merobek, serta geraham menggiling makanan untuk pencernaan awal.',
      'Dentin dan pulpa saraf memberi kepekaan terhadap suhu serta tekanan kunyah.',
      'Mendukung kejelasan pelafalan huruf dan menjaga proporsi wajah bawah.',
    ],
    facts: [
      { label: 'Jumlah Dewasa', value: '32 gigi permanen' },
      { label: 'Lapisan Terkeras', value: 'Email hidroksiapatit' },
    ],
  },
  oral_tongue_salivary: {
    name: 'Lidah & Kelenjar Ludah',
    summary:
      'Organ pengecap berotot lentur yang bekerja bersama kelenjar parotis, submandibula, dan sublingual penghasil air liur berenzim.',
    functions: [
      'Mencampur makanan dengan enzim amilase ludah untuk memulai pemecahan karbohidrat.',
      'Memiliki ~8.000–10.000 kuncup pengecap rasa manis, asin, asam, pahit, dan umami.',
      'Air liur melumasi mulut, menetralkan asam, dan mengandung antibodi IgA pelindung.',
    ],
    facts: [
      { label: 'Produksi Ludah', value: '~0,75–1,5 liter/hari' },
      { label: 'Kelenjar Utama', value: 'Parotis, Submandibula, Sublingual' },
    ],
  },
  esophagus: {
    name: 'Kerongkongan (Esofagus)',
    summary:
      'Saluran otot sepanjang ~25 cm di belakang trakea dan jantung yang menembus diafragma menuju lambung.',
    functions: [
      'Mendorong makanan dan minuman turun dengan gelombang peristaltik terkoordinasi.',
      'Katup sfingter bawah mencegah asam lambung naik kembali ke dada.',
      'Dilapisi epitel pipih berlapis yang tahan gesekan makanan.',
    ],
    facts: [
      { label: 'Panjang', value: '~25 cm' },
      { label: 'Waktu Lintas', value: '4–8 detik untuk makanan padat' },
    ],
  },
  liver: {
    name: 'Hati (Liver / Hepar)',
    summary:
      'Organ padat dalam terbesar sekaligus pusat metabolisme tubuh, berbentuk baji di perut kanan atas di bawah diafragma.',
    functions: [
      'Menetralisir racun dan memproses obat dari darah saluran cerna lewat vena porta.',
      'Memproduksi empedu untuk memecah lemak serta membentuk protein pembekuan darah.',
      'Menyimpan glikogen, zat besi, dan vitamin untuk menjaga kestabilan gula darah.',
    ],
    facts: [
      { label: 'Berat', value: '~1,4–1,6 kg' },
      { label: 'Regenerasi', value: 'Memiliki daya regenerasi jaringan unik' },
    ],
  },
  gallbladder: {
    name: 'Kantung Empedu',
    summary:
      'Kantung otot berbentuk buah pir yang terselip di bawah lobus kanan hati untuk menyimpan dan memekatkan cairan empedu.',
    functions: [
      'Memekatkan empedu buatan hati hingga 5–10 kali di antara waktu makan.',
      'Berkontraksi saat makanan berlemak masuk untuk menyalurkan empedu ke usus dua belas jari.',
      'Membantu penyerapan asam lemak serta vitamin larut lemak A, D, E, dan K.',
    ],
    facts: [
      { label: 'Kapasitas', value: '~30–50 mL empedu' },
      { label: 'Panjang', value: '~7–10 cm' },
    ],
  },
  stomach: {
    name: 'Lambung',
    summary:
      'Kantong otot elastis berbentuk huruf J di bawah rusuk kiri yang mengaduk makanan bersama asam lambung dan enzim pepsin.',
    functions: [
      'Mengaduk makanan secara mekanis menjadi bubur kimus melalui tiga lapis otot polos.',
      'Menghasilkan asam lambung (pH ~1,5–2,0) guna membunuh kuman dan memecah protein.',
      'Melepaskan kimus bertahap lewat katup pilorus menuju usus halus.',
    ],
    facts: [
      { label: 'Kapasitas', value: '50 mL kosong hingga ~1,5 L penuh' },
      { label: 'Pelindung', value: 'Lapisan lendir kaya bikarbonat' },
    ],
  },
  pancreas: {
    name: 'Pankreas',
    summary:
      'Kelenjar memanjang di belakang lambung dengan fungsi ganda: penghasil enzim pencernaan sekaligus pengatur hormon gula darah.',
    functions: [
      'Menghasilkan amilase, lipase, dan protease untuk mencerna karbohidrat, lemak, dan protein.',
      'Pulau Langerhans melepaskan hormon insulin dan glukagon pengendali kadar gula darah.',
      'Menyekresikan bikarbonat untuk menetralkan asam lambung di usus halus.',
    ],
    facts: [
      { label: 'Panjang', value: '~15 cm (Kepala, Badan, Ekor)' },
      { label: 'Peran Ganda', value: 'Kelenjar pencernaan + endokrin' },
    ],
  },
  small_intestine: {
    name: 'Usus Halus',
    summary:
      'Saluran melingkar rapat sepanjang ~6 meter (duodenum, jejunum, ileum) di perut tengah tempat ~90% penyerapan zat gizi berlangsung.',
    functions: [
      'Jutaan vili mikroskopis memperluas permukaan penyerapan nutrisi.',
      'Menyerap asam amino, glukosa, asam lemak, air, vitamin, dan mineral ke dalam darah.',
      'Mengandung bercak Peyer yang berperan penting dalam imunitas mukosa usus.',
    ],
    facts: [
      { label: 'Panjang', value: '~6 meter melingkar' },
      { label: 'Segmen', value: 'Duodenum, Jejunum, Ileum' },
    ],
  },
  large_intestine: {
    name: 'Usus Besar (Kolon & Usus Buntu)',
    summary:
      'Saluran usus berbingkai huruf U terbalik (sekum dengan usus buntu, kolon naik-melintang-turun, sigmoid, dan rektum).',
    functions: [
      'Menyerap kembali sisa air dan elektrolit untuk membentuk feses padat.',
      'Menjadi rumah triliunan bakteri baik penghasil vitamin K dan asam lemak rantai pendek.',
      'Usus buntu (apendiks) di kanan bawah berperan sebagai cadangan flora dan jaringan imun.',
    ],
    facts: [
      { label: 'Panjang', value: '~1,5 meter' },
      { label: 'Mikrobioma', value: '~38 triliun bakteri usus alami' },
    ],
  },

  // ENDOCRINE & LYMPHATIC
  thyroid: {
    name: 'Kelenjar Tiroid',
    summary:
      'Kelenjar endokrin berbentuk kupu-kupu yang memeluk bagian depan trakea tepat di bawah laring sebagai pengatur kecepatan metabolisme.',
    functions: [
      'Menghasilkan hormon T3 dan T4 yang mengatur laju pembakaran energi dan suhu tubuh.',
      'Memproduksi kalsitonin untuk membantu menjaga keseimbangan kalsium darah.',
      'Memengaruhi irama jantung, ketajaman fokus, dan pertumbuhan jaringan.',
    ],
    facts: [
      { label: 'Berat', value: '~15–25 gram' },
      { label: 'Hormon', value: 'T3, T4, Kalsitonin' },
    ],
  },
  thymus: {
    name: 'Kelenjar Timus',
    summary:
      'Organ limfoid primer berlobus dua di belakang tulang dada atas tempat pematangan sel limfosit T sistem kekebalan.',
    functions: [
      'Melatih sel imun T agar mengenali kuman asing tanpa menyerang jaringan tubuh sendiri.',
      'Menyekresikan hormon timosin pendukung kematangan daya tahan tubuh.',
      'Paling aktif di masa anak-anak lalu mengecil perlahan seiring usia dewasa.',
    ],
    facts: [
      { label: 'Lokasi', value: 'Mediastinum anterior atas' },
      { label: 'Peran Imun', value: 'Pematangan sel T' },
    ],
  },
  spleen: {
    name: 'Limpa',
    summary:
      'Organ limfatik kaya pembuluh darah seukuran kepalan tangan yang terlindung di bawah tulang rusuk kiri belakang lambung.',
    functions: [
      'Menyaring sel darah merah tua dan mendaur ulang zat besi serta hemoglobinnya.',
      'Melancarkan respons sel darah putih cepat terhadap kuman yang masuk aliran darah.',
      'Menyimpan cadangan keping darah (trombosit) dan sel imun monosit.',
    ],
    facts: [
      { label: 'Berat', value: '~150–200 gram' },
      { label: 'Status', value: 'Organ limfatik terbesar' },
    ],
  },
  adrenal_glands: {
    name: 'Kelenjar Adrenal',
    summary:
      'Sepasang tudung kelenjar berbentuk segitiga di puncak kedua ginjal pengatur respons stres, tekanan darah, dan elektrolit.',
    functions: [
      'Medula adrenal melepaskan adrenalin dan noradrenalin untuk kesiagaan tubuh.',
      'Korteks adrenal menghasilkan kortisol (stres/metabolisme) dan aldosteron (keseimbangan garam).',
      'Membantu menjaga stabilitas tekanan darah dan gula saat tubuh tertekan.',
    ],
    facts: [
      { label: 'Jumlah', value: '2 kelenjar (Kiri & Kanan)' },
      { label: 'Hormon Utama', value: 'Kortisol, Aldosteron, Adrenalin' },
    ],
  },
  pituitary_gland: {
    name: 'Kelenjar Pituitari & Pineal',
    summary:
      'Kelenjar induk pituitari seukuran kacang polong di dasar otak bersama kelenjar pineal penghasil melatonin pengatur tidur.',
    functions: [
      'Pituitari mengatur kinerja tiroid, adrenal, hormon pertumbuhan, dan hormon reproduksi.',
      'Pituitari belakang melepaskan oksitosin serta hormon ADH pengatur retensi cairan.',
      'Kelenjar pineal melepaskan melatonin saat gelap untuk menyelaraskan ritme tidur.',
    ],
    facts: [
      { label: 'Ukuran Pituitari', value: '~1 cm (~0,5 gram)' },
      { label: 'Peran Utama', value: 'Pengendali hormon & jam tidur' },
    ],
  },
  lymph_nodes: {
    name: 'Kelenjar Getah Bening & Saluran Limfa',
    summary:
      'Gugusan pos pengawasan imun di leher (servikal), ketiak (aksila), dan selangkangan (inguinal) yang terhubung ke duktus torasikus.',
    functions: [
      'Menyaring cairan getah bening untuk menjebak bakteri, virus, dan sel abnormal.',
      'Memperbanyak sel imun B dan T saat infeksi sehingga kadang teraba sedikit membesar.',
      'Mengembalikan ~2–3 liter cairan jaringan dan lemak terserap kembali ke darah setiap hari.',
    ],
    facts: [
      { label: 'Jumlah Kelenjar', value: '~500–600 simpul di seluruh tubuh' },
      { label: 'Saluran Utama', value: 'Duktus torasikus' },
    ],
  },

  // URINARY
  kidneys: {
    name: 'Ginjal (Kiri & Kanan)',
    summary:
      'Sepasang organ berbentuk kacang di punggung belakang (T12–L3) yang menyaring plasma darah terus-menerus membentuk urine.',
    functions: [
      'Menyaring ~180 liter plasma darah per hari lewat ~1 juta nefron di tiap ginjal.',
      'Mengatur tekanan darah (renin), keseimbangan elektrolit, pH, dan volume cairan.',
      'Menghasilkan eritropoietin pemicu sel darah merah serta mengaktifkan vitamin D.',
    ],
    facts: [
      { label: 'Nefron', value: '~1 juta unit penyaring/ginjal' },
      { label: 'Posisi', value: 'Ginjal kanan sedikit lebih rendah di bawah hati' },
    ],
  },
  ureters_bladder: {
    name: 'Ureter & Kandung Kemih',
    summary:
      'Sepasang saluran otot halus pengalir urine dari kedua ginjal menuju kantung kandung kemih elastis di rongga panggul.',
    functions: [
      'Ureter mendorong urine turun secara peristaltik tanpa bergantung gravitasi.',
      'Otot detrusor kandung kemih meregang nyaman menampung 300–500 mL urine.',
      'Katup sfingter dalam dan luar mengendalikan waktu buang air kecil secara sadar.',
    ],
    facts: [
      { label: 'Kapasitas', value: '300–500 mL volume fungsional' },
      { label: 'Panjang Ureter', value: '~25–30 cm per sisi' },
    ],
  },

  // REPRODUCTIVE
  prostate: {
    name: 'Kelenjar Prostat',
    summary:
      'Kelenjar seukuran kenari di bawah leher kandung kemih pria yang mengelilingi saluran uretra bagian atas.',
    functions: [
      'Menghasilkan cairan prostat sedikit basa yang menutrisi dan melindungi sperma.',
      'Kontraksi otot polosnya membantu mendorong cairan saat ejakulasi.',
      'Melingkari uretra atas sehingga perubahan ukurannya memengaruhi aliran urine.',
    ],
    facts: [
      { label: 'Ukuran', value: '~3 × 4 cm (~20 gram)' },
      { label: 'Lokasi', value: 'Tepat di bawah kandung kemih pria' },
    ],
  },
  testes: {
    name: 'Testis & Korda Spermatika',
    summary:
      'Sepasang organ reproduksi pria berbentuk oval di dalam skrotum yang menjaga suhu optimal untuk produksi sperma dan testosteron.',
    functions: [
      'Tubulus seminiferus terus-menerus memproduksi sel sperma matang.',
      'Sel Leydig menghasilkan hormon testosteron pendukung massa otot dan kepadatan tulang.',
      'Epididimis dan vas deferens menyimpan serta menyalurkan sperma ke atas.',
    ],
    facts: [
      { label: 'Suhu Ideal', value: '~2–3 °C lebih sejuk dari suhu inti' },
      { label: 'Hormon Utama', value: 'Testosteron' },
    ],
  },
  uterus: {
    name: 'Rahim (Uterus)',
    summary:
      'Organ otot berdinding tebal berbentuk buah pir di rongga panggul wanita, terletak di atas-belakang kandung kemih.',
    functions: [
      'Membangun dan meluruhkan lapisan endometrium secara siklis dalam siklus menstruasi.',
      'Mampu mengembang besar saat kehamilan untuk melindungi dan menutrisi janin.',
      'Otot polos miometrium menghasilkan kontraksi kuat saat proses persalinan.',
    ],
    facts: [
      { label: 'Lapisan', value: 'Endometrium, Miometrium, Perimetrium' },
      { label: 'Ukuran Normal', value: '~7,5 × 5 cm (tidak hamil)' },
    ],
  },
  ovaries: {
    name: 'Ovarium & Tuba Falopi',
    summary:
      'Sepasang indung telur berbentuk almond yang didampingi saluran tuba berjumbai pengarah sel telur menuju rahim.',
    functions: [
      'Menyimpan serta mematangkan folikel telur dan melepaskannya saat ovulasi.',
      'Menyekresikan estrogen dan progesteron pengatur siklus haid, tulang, dan jantung.',
      'Fimbriae tuba menyapu lembut sel telur yang dilepaskan menuju saluran pembuahan.',
    ],
    facts: [
      { label: 'Jumlah', value: '2 ovarium + 2 tuba falopi' },
      { label: 'Hormon Utama', value: 'Estrogen & Progesteron' },
    ],
  },
  mammary_glands: {
    name: 'Kelenjar Susu (Mammae)',
    summary:
      'Jaringan kelenjar khusus di depan otot dada pektoralis mayor wanita yang tersusun atas lobulus penghasil ASI dan saluran laktiferus.',
    functions: [
      'Memproduksi dan menyalurkan ASI kaya nutrisi serta antibodi saat menyusui.',
      'Ditopang secara struktural oleh ligamen Cooper dan jaringan lemak pelindung.',
      'Dialiri jaringan pembuluh limfatik menuju kelenjar getah bening ketiak.',
    ],
    facts: [
      { label: 'Struktur', value: '15–20 lobus kelenjar per sisi' },
      { label: 'Hormon', value: 'Estrogen, Progesteron, Prolaktin' },
    ],
  },
};
