import type { MediaSlotId } from './media';

export interface CraftStep {
  readonly stepNumber: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly mediaId: MediaSlotId;
}

export const HERITAGE_STORY = {
  eyebrow: 'Kisah & Warisan Rasa · Sejak 2016',
  headline: 'Dari Resep Buyut di Lereng Lawu, Menjadi Buah Tangan Kebanggaan Tawangmangu',
  lead:
    'Berawal pada tahun 2016, Edy Susanto (Edy Blangkon) bersama Tri Suharsi menghidupkan kembali resep gethuk turun-temurun dari sang buyut — menjaga cara olah tradisional di tengah kemasan modern yang higienis.',
  paragraphs: [
    'Kunci kelezatan Gethuk Take terletak pada bahan baku lokal yang tak tergantikan: Singkong Jalak Towo yang tumbuh di tanah vulkanik sejuk lereng Gunung Lawu. Varietas ini dikenal menghasilkan tekstur pulen lembut dan rasa manis alami yang bersih.',
    'Di dapur Ngunut, Tawangmangu, setiap kukusan tetap dimasak di atas tungku kayu bakar lalu ditumbuk secara manual. Proses sabar inilah yang melahirkan aroma hangat dan kekenyalan otentik yang kini tak hanya dinikmati wisatawan lokal, melainkan telah dikirim ke berbagai kota di Indonesia hingga mencapai Hong Kong.',
  ],
  foundersMediaId: 'story-founders' as MediaSlotId,
  highlights: [
    { label: 'Tahun Berdiri', value: '2016' },
    { label: 'Bahan Utama', value: 'Singkong Jalak Towo' },
    { label: 'Jangkauan Kirim', value: 'Nusantara – Hong Kong' },
  ],
} as const;

export const CRAFT_STEPS: readonly CraftStep[] = [
  {
    stepNumber: '01',
    title: 'Panen Singkong Jalak Towo',
    subtitle: 'Dipilih langsung dari petani lereng Gunung Lawu',
    description:
      'Hanya singkong segar dengan tingkat kematangan pas yang dipilih, dikupas bersih, dan dicuci dengan air pegunungan jernih sebelum masuk proses masak.',
    mediaId: 'craft-harvest',
  },
  {
    stepNumber: '02',
    title: 'Kukus di Atas Kayu Bakar',
    subtitle: 'Aroma asap hangat tradisional yang tak tergantikan',
    description:
      'Singkong dikukus perlahan di dalam dandang tradisional di atas tungku kayu bakar agar matang merata sampai ke inti dan memunculkan harum alami singkong Lawu.',
    mediaId: 'craft-steaming',
  },
  {
    stepNumber: '03',
    title: 'Tumbuk Manual Warisan Buyut',
    subtitle: 'Menjaga tekstur pulen, lembut, dan padat alami',
    description:
      'Selagi hangat, singkong ditumbuk secara manual bersama gula dan bahan rasa pilihan untuk mendapatkan kekenyalan lembut yang berbeda dari gilingan mesin semata.',
    mediaId: 'craft-pounding',
  },
  {
    stepNumber: '04',
    title: 'Kemas Higienis Siap Bawa & Kirim',
    subtitle: 'Dus modern rapi serta opsi vakum frozen luar kota',
    description:
      'Gethuk dibentuk rapi, dikemas dalam dus higienis berlabel BPOM RI MD & P-IRT, atau divakum beku bagi pelanggan yang ingin mengirim oleh-oleh ke luar kota.',
    mediaId: 'packaging-box',
  },
] as const;

export const STORAGE_GUIDES = [
  {
    mode: 'Sajian Hangat / Suhu Ruang',
    duration: '1 – 2 Hari',
    bestFor: 'Dibawa pulang langsung wisatawan Tawangmangu atau disantap di perjalanan.',
    tip: 'Simpan di tempat sejuk dan tidak terkena sinar matahari langsung.',
  },
  {
    mode: 'Simpan di Kulkas (Chiller)',
    duration: '3 – 5 Hari',
    bestFor: 'Stok camilan keluarga di rumah selama beberapa hari.',
    tip: 'Tutup rapat dalam wadah; kukus 5 menit (Klasik) atau air fryer 4 menit (Crispy) sebelum disantap.',
  },
  {
    mode: 'Kemasan Vakum Frozen',
    duration: 'Hingga 30 Hari',
    bestFor: 'Pengiriman ekspedisi luar kota hingga buah tangan lintas pulau dan luar negeri.',
    tip: 'Simpan di freezer -18°C. Diamkan 10–15 menit di suhu ruang sebelum digoreng atau dikukus.',
  },
] as const;
