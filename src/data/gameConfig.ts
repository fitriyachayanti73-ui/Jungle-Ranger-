import { GameConfigType } from '../types/game';

/**
 * KONFIGURASI UTAMA MEDIA PEMBELAJARAN (DAPAT DIEDIT GURU)
 * ---------------------------------------------------------
 * Fokus: Descriptive Text Bahasa Inggris SMP Kelas VII (Hewan di Hutan).
 * Alur Sederhana:
 *  - Level 1 (Identification): 2 kalimat umum asal & jenis hewan -> tebak hewan (+10 Poin)
 *  - Level 2 (Description - Ciri Fisik): Lengkapi bagian tubuh hewan yang hilang (+20 Poin)
 *  - Boss Level (Final Mission): Tulis 1 paragraf pendek hewan hutan pilihan -> Lencana "Master Ranger"
 */
export const GAME_CONFIG: GameConfigType = {
  appTitle: 'Jungle Ranger Academy',
  subject: 'Bahasa Inggris',
  gradeLevel: 'SMP Kelas VII · Fase D',
  topic: 'Descriptive Text (Forest Animals)',
  schoolName: 'SMPN 1 Jombang',
  authorCredit: 'Mrs. Fitriya Chayanti, SMPN 1 Jombang feat Google AI Studio',
  estimatedMinutes: 80,
  maxLives: 3,
  level1Points: 10,
  level2Points: 20,
  bossBonusPoints: 30,

  assets: {
    backdrop: '/src/assets/images/jungle_backdrop_3d_1796018263138.jpg',
    raka: '/src/assets/images/raka_orangutan_mascot_1796018263602.jpg',
    elephant: '/src/assets/images/animal_elephant_3d_1796018264085.jpg',
    tiger: '/src/assets/images/animal_tiger_3d_1796018264730.jpg',
    hornbill: '/src/assets/images/animal_hornbill_3d_1796018265173.jpg',
    sunbear: '/src/assets/images/animal_sunbear_3d_1796018265141.jpg',
  },

  badges: [
    {
      id: 'first_step',
      name: 'Pemula Rimba',
      description: 'Menebak hewan hutan pertama pada Level 1 (Identification).',
      icon: '🌱',
    },
    {
      id: 'body_detective',
      name: 'Detektif Ciri Fisik',
      description: 'Menuntaskan seluruh kartu misi bagian tubuh di Level 2.',
      icon: '🔍',
    },
    {
      id: 'streak_5',
      name: 'Streak 5 Kombo',
      description: 'Menjawab 5 misi secara beruntun tanpa salah.',
      icon: '🔥',
    },
    {
      id: 'flawless_ranger',
      name: 'Penjaga Tanpa Celah',
      description: 'Menyelesaikan misi tanpa kehilangan nyawa sama sekali.',
      icon: '🛡️',
    },
    {
      id: 'master_ranger',
      name: 'Master Ranger',
      description: 'Menyelesaikan Boss Level dengan menulis 1 paragraf deskripsi hewan hutan.',
      icon: '🏆',
    },
  ],

  level1Material: {
    title: 'Materi Level 1: Identification (Pengenalan Objek)',
    points: [
      'Identification adalah paragraf pembuka pada Descriptive Text yang memperkenalkan secara umum siapa atau hewan apa yang sedang dijelaskan, meliputi jenis (type/species) dan asalnya (origin/habitat).',
      'Ciri tata bahasa: memakai Simple Present Tense (is / am / are / lives) untuk menyatakan fakta yang berlaku sekarang.',
      'Di Level 1 ini, Raka memberikan tepat 2 kalimat umum. Tugasmu adalah menebak nama hewan hutannya (+10 Poin setiap jawaban benar)!',
    ],
    exampleEn:
      'This animal is a large land mammal. It comes from the tropical forests of Sumatra.',
    exampleNote:
      'Kalimat 1 menyebut jenis hewan (large land mammal), kalimat 2 menyebut asalnya (tropical forests of Sumatra).',
  },

  level2Material: {
    title: 'Materi Level 2: Description (Ciri Fisik & Bagian Tubuh)',
    points: [
      'Description adalah bagian kedua setelah Identification yang merinci ciri fisik (bagian tubuh, warna, ukuran, tekstur) dan kebiasaan hewan.',
      'Gunakan kata kerja kepemilikan "has" untuk subjek tunggal (The tiger has..., It has...) dan urutan Noun Phrase yang benar: Kata Sifat + Kata Benda (contoh: "bright yellow beak", "wrinkled gray skin").',
      'Di Level 2 ini, lengkapi bagian tubuh hewan yang hilang pada kartu misi milik Raka (+20 Poin setiap kartu tepat)!',
    ],
    exampleEn:
      'It has huge floppy ears and a long flexible trunk to pick green leaves.',
    exampleNote:
      'Perhatikan kata "has" (subjek tunggal) serta detail fisik konkret "huge floppy ears" dan "long flexible trunk".',
  },

  bossMaterial: {
    title: 'Materi Boss Level: Menulis 1 Paragraf Descriptive Text Utuh',
    points: [
      'Gabungkan struktur Identification (1–2 kalimat pengenalan nama, jenis, dan asal hewan) dan Description (2–3 kalimat ciri fisik, makanan, dan kebiasaan di habitatnya) menjadi 1 paragraf padu.',
      'Pastikan tetap memakai Simple Present Tense (is, has, eats, lives) dan kosakata deskriptif yang konkret.',
      'Selesaikan paragrafmu untuk meraih lencana tertinggi: "Master Ranger"!',
    ],
    exampleEn:
      'Bara is a young Sumatran tiger from the rainforest of Sumatra. He has bright orange fur with narrow black stripes and sharp claws. He eats meat and hides quietly in tall grass.',
    exampleNote:
      'Kalimat 1 = Identification; Kalimat 2–3 = Description (ciri fisik, makanan, dan habitat).',
  },

  // LEVEL 1: 5 Ronde Tembak Benda Hutan -> Muncul Clue (2 kalimat) -> 2 Pilihan Hewan (+10 Poin)
  level1Items: [
    {
      id: 'l1_elephant',
      forestObjectType: 'crate',
      forestObjectName: 'Peti Kayu Berlumut',
      targetAnimalId: 'elephant',
      animalNameEn: 'Sumatran Elephant',
      animalNameId: 'Gajah Sumatera',
      clueSentences: [
        'This gentle animal is the largest land mammal living in the Indonesian jungle.',
        'It comes from the lowland rainforests and riverbanks of Sumatra.',
      ],
      options: [
        { id: 'elephant', nameEn: 'Sumatran Elephant', nameId: 'Gajah Sumatera' },
        { id: 'tiger', nameEn: 'Sumatran Tiger', nameId: 'Harimau Sumatera' },
      ],
      hints: [
        'Perhatikan kata kunci "largest land mammal" (mamalia darat terbesar).',
        'Hewan darat terbesar di hutan Sumatera adalah gajah.',
      ],
      explanation:
        'Benar (+10 Poin)! Peti kayu terbuka dan Gajah Sumatera muncul! Kedua kalimat itu adalah Identification (jenis & asal hewan).',
    },
    {
      id: 'l1_hornbill',
      forestObjectType: 'bamboo',
      forestObjectName: 'Rumpun Bambu Tinggi',
      targetAnimalId: 'hornbill',
      animalNameEn: 'Rhinoceros Hornbill',
      animalNameId: 'Burung Rangkong Badak',
      clueSentences: [
        'This unique creature is a large tropical rainforest bird.',
        'It originates from tall forest canopies in Sumatra and Kalimantan.',
      ],
      options: [
        { id: 'sunbear', nameEn: 'Malayan Sun Bear', nameId: 'Beruang Madu' },
        { id: 'hornbill', nameEn: 'Rhinoceros Hornbill', nameId: 'Burung Rangkong' },
      ],
      hints: [
        'Kalimat pertama menyebut jenis hewannya: "tropical rainforest bird" (burung).',
        'Pilihan yang termasuk jenis burung adalah Rhinoceros Hornbill.',
      ],
      explanation:
        'Tepat (+10 Poin)! Rumpun bambu terbuka dan Burung Rangkong terbang keluar! Kata "bird" dan "canopies" menunjukkan jenis burung hutan.',
    },
    {
      id: 'l1_tiger',
      forestObjectType: 'bush',
      forestObjectName: 'Semak Pakis Lebat',
      targetAnimalId: 'tiger',
      animalNameEn: 'Sumatran Tiger',
      animalNameId: 'Harimau Sumatera',
      clueSentences: [
        'This wild animal is a fierce carnivorous big cat.',
        'It comes from dense tropical jungles on the island of Sumatra.',
      ],
      options: [
        { id: 'tiger', nameEn: 'Sumatran Tiger', nameId: 'Harimau Sumatera' },
        { id: 'elephant', nameEn: 'Sumatran Elephant', nameId: 'Gajah Sumatera' },
      ],
      hints: [
        'Cari tahu arti "carnivorous big cat" (kucing besar pemakan daging).',
        'Kucing besar dari Pulau Sumatera adalah Harimau Sumatera.',
      ],
      explanation:
        'Hebat (+10 Poin)! Semak pakis terbuka dan Harimau Sumatera muncul! "carnivorous big cat" dan "Sumatra" adalah ciri Identification-nya.',
    },
    {
      id: 'l1_sunbear',
      forestObjectType: 'coconut',
      forestObjectName: 'Buah Kelapa Raksasa',
      targetAnimalId: 'sunbear',
      animalNameEn: 'Malayan Sun Bear',
      animalNameId: 'Beruang Madu',
      clueSentences: [
        'This shy forest mammal is the smallest bear species in the world.',
        'It originally lives in tropical forests across Sumatra and Borneo.',
      ],
      options: [
        { id: 'rhino', nameEn: 'Javan Rhinoceros', nameId: 'Badak Jawa' },
        { id: 'sunbear', nameEn: 'Malayan Sun Bear', nameId: 'Beruang Madu' },
      ],
      hints: [
        'Kalimat pertama menyebut kata "smallest bear species" (spesies beruang terkecil).',
        'Hewan jenis beruang di pilihan ini adalah Malayan Sun Bear.',
      ],
      explanation:
        'Cerdas (+10 Poin)! Kelapa raksasa terbuka dan Beruang Madu muncul! "Smallest bear species" memperkenalkan jenisnya secara tepat.',
    },
    {
      id: 'l1_rhino',
      forestObjectType: 'log',
      forestObjectName: 'Batang Kayu Berlubang',
      targetAnimalId: 'rhino',
      animalNameEn: 'Javan Rhinoceros',
      animalNameId: 'Badak Jawa',
      clueSentences: [
        'This rare herbivorous mammal is one of the most endangered forest animals.',
        'It comes exclusively from Ujung Kulon National Park in West Java.',
      ],
      options: [
        { id: 'rhino', nameEn: 'Javan Rhinoceros', nameId: 'Badak Jawa' },
        { id: 'tiger', nameEn: 'Sumatran Tiger', nameId: 'Harimau Sumatera' },
      ],
      hints: [
        'Perhatikan asalnya: "Ujung Kulon National Park in West Java" (Jawa Barat).',
        'Satwa herbivora langka kebanggaan Ujung Kulon adalah Badak Jawa.',
      ],
      explanation:
        'Sempurna (+10 Poin)! Batang kayu terbuka dan Badak Jawa muncul! Asal "Ujung Kulon, West Java" menunjuk tepat ke Badak Jawa.',
    },
  ],

  // LEVEL 2: 4 Kartu Misi Raka — Melengkapi bagian tubuh hewan yang hilang (+20 Poin)
  level2Cards: [
    {
      id: 'l2_elephant',
      animalId: 'elephant',
      animalNameEn: 'Sumatran Elephant',
      animalNameId: 'Gajah Sumatera',
      cardTitle: 'Kartu Misi #1: Ciri Fisik Gajah Sumatera',
      introSentence:
        'Bima is a friendly Sumatran elephant. Look at his body carefully!',
      blanks: [
        {
          id: 'b1',
          beforeText: 'He has two huge',
          afterText: 'to keep his body cool,',
          correctPhrase: 'floppy ears',
          distractors: ['feathery wings', 'orange stripes', 'golden beak'],
          bodyPartIdLabel: 'Telinga lebar',
        },
        {
          id: 'b2',
          beforeText: 'and a long flexible',
          afterText: 'to grab leaves and spray water.',
          correctPhrase: 'trunk',
          distractors: ['tail', 'horn', 'casque'],
          bodyPartIdLabel: 'Belalai panjang',
        },
      ],
      hints: [
        'Ciri paling menonjol pada gambar gajah adalah telinga lebarnya (ears) dan belalainya (trunk).',
        'Jangan tertukar antara "floppy ears" (telinga lebar) dan "trunk" (belalai).',
      ],
      explanation:
        'Tepat (+20 Poin)! "floppy ears" berarti telinga lebar yang terkulai, sedangkan "trunk" adalah belalai panjang untuk mengambil daun dan menyemprot air.',
    },
    {
      id: 'l2_tiger',
      animalId: 'tiger',
      animalNameEn: 'Sumatran Tiger',
      animalNameId: 'Harimau Sumatera',
      cardTitle: 'Kartu Misi #2: Ciri Fisik Harimau Sumatera',
      introSentence:
        'Bara is a young Sumatran tiger resting among the jungle ferns.',
      blanks: [
        {
          id: 'b1',
          beforeText: 'His body is covered with thick',
          afterText: 'and narrow black stripes.',
          correctPhrase: 'orange fur',
          distractors: ['gray skin', 'black feathers', 'white tusks'],
          bodyPartIdLabel: 'Bulu oranye',
        },
        {
          id: 'b2',
          beforeText: 'On his cheeks, he has long white',
          afterText: 'and soft padded paws.',
          correctPhrase: 'whiskers',
          distractors: ['wings', 'horns', 'beaks'],
          bodyPartIdLabel: 'Kumis peraba',
        },
      ],
      hints: [
        'Harimau memiliki bulu berwarna oranye (orange fur) dan garis loreng hitam.',
        'Di bagian pipi kucing besar terdapat kumis panjang berwarna putih ("whiskers").',
      ],
      explanation:
        'Hebat (+20 Poin)! Noun phrase "thick orange fur" (bulu oranye tebal) dan kata benda "whiskers" (kumis) menggambarkan ciri fisik harimau secara konkret.',
    },
    {
      id: 'l2_hornbill',
      animalId: 'hornbill',
      animalNameEn: 'Rhinoceros Hornbill',
      animalNameId: 'Burung Rangkong Badak',
      cardTitle: 'Kartu Misi #3: Ciri Fisik Burung Rangkong',
      introSentence:
        'Kiki is a Rhinoceros Hornbill perched on a mossy branch.',
      blanks: [
        {
          id: 'b1',
          beforeText: 'He has glossy',
          afterText: 'on his back and wings,',
          correctPhrase: 'black feathers',
          distractors: ['wrinkled skin', 'padded paws', 'long trunk'],
          bodyPartIdLabel: 'Bulu hitam mengilap',
        },
        {
          id: 'b2',
          beforeText: 'and a huge bright yellow',
          afterText: 'on the front of his face.',
          correctPhrase: 'curved beak',
          distractors: ['ivory tusk', 'short tail', 'crescent patch'],
          bodyPartIdLabel: 'Paruh kuning melengkung',
        },
      ],
      hints: [
        'Tubuh burung ditutupi bulu unggas ("feathers"), bukan "fur" atau "skin".',
        'Bagian mulut burung yang besar berwarna kuning cerah adalah "curved beak" (paruh melengkung).',
      ],
      explanation:
        'Cermat (+20 Poin)! Burung memiliki "black feathers" (bulu unggas hitam) dan "curved beak" (paruh melengkung) berwarna kuning keemasan.',
    },
    {
      id: 'l2_sunbear',
      animalId: 'sunbear',
      animalNameEn: 'Malayan Sun Bear',
      animalNameId: 'Beruang Madu',
      cardTitle: 'Kartu Misi #4: Ciri Fisik Beruang Madu',
      introSentence:
        'Madu is a cheerful Malayan sun bear sitting beside a hollow log.',
      blanks: [
        {
          id: 'b1',
          beforeText: 'He has a bright golden',
          afterText: 'shaped like a crescent moon on his chest,',
          correctPhrase: 'chest patch',
          distractors: ['curved beak', 'long trunk', 'single horn'],
          bodyPartIdLabel: 'Corak emas di dada',
        },
        {
          id: 'b2',
          beforeText: 'and strong',
          afterText: 'on his paws to climb tall jungle trees.',
          correctPhrase: 'curved claws',
          distractors: ['floppy ears', 'wide wings', 'white whiskers'],
          bodyPartIdLabel: 'Cakar melengkung kuat',
        },
      ],
      hints: [
        'Amati bagian dada beruang madu pada gambar: ada corak bulan sabit berwarna emas ("chest patch").',
        'Untuk memanjat batang pohon tinggi, beruang memakai cakar melengkung yang kuat ("curved claws").',
      ],
      explanation:
        'Luar biasa (+20 Poin)! "golden chest patch" (corak emas di dada) dan "curved claws" (cakar melengkung) adalah ciri fisik khas Beruang Madu.',
    },
  ],

  // BOSS LEVEL: 5 Pilihan Hewan Hutan untuk dideskripsikan dalam 1 paragraf pendek
  bossAnimals: [
    {
      id: 'elephant',
      nameEn: 'Sumatran Elephant',
      nameId: 'Gajah Sumatera',
      scientificName: 'Elephas maximus sumatranus',
      originNote: 'Tropical rainforests of Sumatra',
      vocabTraits: ['huge body', 'gray wrinkled skin', 'floppy ears', 'long trunk', 'short tusks'],
      vocabFood: ['fresh grass', 'green leaves', 'tree bark', 'bananas'],
      vocabHabitat: ['Sumatran rainforest', 'near clean rivers', 'shady jungle'],
      starterExample:
        'Bima is a gentle Sumatran elephant from the tropical rainforest of Sumatra. He has gray wrinkled skin, huge floppy ears, and a long flexible trunk. Every day, he eats fresh grass, green leaves, and sweet bananas near cool forest rivers.',
    },
    {
      id: 'tiger',
      nameEn: 'Sumatran Tiger',
      nameId: 'Harimau Sumatera',
      scientificName: 'Panthera tigris sumatrae',
      originNote: 'Dense jungles of Sumatra',
      vocabTraits: ['bright orange fur', 'black stripes', 'sharp claws', 'long whiskers', 'padded paws'],
      vocabFood: ['meat', 'wild deer', 'wild boar'],
      vocabHabitat: ['dense rainforest', 'tall grass', 'shady bushes'],
      starterExample:
        'Bara is a strong Sumatran tiger living in the dense rainforest of Sumatra. He has bright orange fur with narrow black stripes, sharp claws, and long white whiskers. He hunts at night to eat meat and rests quietly in tall jungle grass.',
    },
    {
      id: 'hornbill',
      nameEn: 'Rhinoceros Hornbill',
      nameId: 'Burung Rangkong Badak',
      scientificName: 'Buceros rhinoceros',
      originNote: 'Rainforest canopies of Sumatra & Kalimantan',
      vocabTraits: ['glossy black feathers', 'white belly', 'bright yellow curved beak', 'wide wings'],
      vocabFood: ['sweet figs', 'wild fruits', 'forest berries', 'small insects'],
      vocabHabitat: ['tall rainforest trees', 'green canopy', 'hollow tree nests'],
      starterExample:
        'Kiki is a colorful Rhinoceros Hornbill from the tropical forests of Kalimantan. He has glossy black feathers, a white belly, and a large bright yellow curved beak. He flies high in the tall forest canopy and eats sweet figs and small insects.',
    },
    {
      id: 'sunbear',
      nameEn: 'Malayan Sun Bear',
      nameId: 'Beruang Madu',
      scientificName: 'Helarctos malayanus',
      originNote: 'Tropical forests of Sumatra & Borneo',
      vocabTraits: ['sleek black fur', 'pale muzzle', 'golden crescent chest patch', 'long tongue', 'curved claws'],
      vocabFood: ['wild honey', 'ripe fruits', 'termites', 'forest insects'],
      vocabHabitat: ['tropical rainforest', 'tall trees', 'hollow logs'],
      starterExample:
        'Madu is a shy Malayan sun bear from the rainforests of Sumatra. He has dark black fur, a pale muzzle, and a bright golden crescent patch on his chest. He climbs tall trees with his strong claws and uses his long tongue to eat sweet wild honey.',
    },
    {
      id: 'rhino',
      nameEn: 'Javan Rhinoceros',
      nameId: 'Badak Jawa',
      scientificName: 'Rhinoceros sondaicus',
      originNote: 'Ujung Kulon National Park, West Java',
      vocabTraits: ['thick folded gray skin', 'single short horn', 'small dark eyes', 'sturdy legs'],
      vocabFood: ['young plant shoots', 'green leaves', 'fallen fruits', 'twigs'],
      vocabHabitat: ['Ujung Kulon rainforest', 'muddy wallows', 'lowland forest streams'],
      starterExample:
        'Jaya is a rare Javan rhinoceros living in Ujung Kulon National Park. He has thick folded gray skin like armor and one short horn on his snout. He eats green leaves and young shoots, and likes resting in cool muddy pools.',
    },
  ],
};
