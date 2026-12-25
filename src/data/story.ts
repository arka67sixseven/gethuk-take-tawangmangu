import type { MediaSlotId } from './media';
import { SITE_CONFIG } from './siteConfig';

export interface CraftStep {
  readonly stepNumber: string;
  readonly title: string;
  readonly description: string;
  readonly caption: string;
  readonly mediaId: MediaSlotId;
}

export const HERITAGE_STORY = {
  headline: 'Resep buyut yang dihidupkan lagi oleh Edy Blangkon dan Tri Suharsi',
  lead:
    'Pada 2016, Edy Susanto (Edy Blangkon) bersama Tri Suharsi menghidupkan kembali resep gethuk turun-temurun dari sang buyut: cara olahnya tetap tradisional, kemasannya dibuat modern dan higienis.',
  quote: 'Dikukus di atas kayu bakar, lalu ditumbuk selagi hangat. Kesabaran itulah yang membuat gethuk pulen.',
  paragraphs: [
    'Bahan bakunya Singkong Jalak Towo, varietas yang tumbuh di tanah vulkanik sejuk lereng Gunung Lawu dan dikenal pulen dengan manis alami yang bersih.',
    'Dari dapur di Ngunut, Tawangmangu, gethuk ini dinikmati wisatawan yang singgah, dikirim ke berbagai kota di Indonesia, dan pernah sampai ke Hong Kong.',
  ],
  foundersMediaId: 'story-founders' as MediaSlotId,
  milestones: [
    { label: '2016', value: 'Dapur Pertama di Ngunut' },
    { label: 'Kini', value: '13 Varian & Wisata Edukasi' },
  ],
} as const;

export const CRAFT_STEPS: readonly CraftStep[] = [
  {
    stepNumber: '01',
    title: 'Singkong Jalak Towo',
    description:
      'Singkong segar dengan tingkat kematangan pas dipilih dari petani lereng Gunung Lawu, dikupas bersih, lalu dicuci dengan air pegunungan sebelum masuk dapur.',
    caption: 'Panen di kebun lereng Lawu',
    mediaId: 'craft-harvest',
  },
  {
    stepNumber: '02',
    title: 'Kukus Kayu Bakar',
    description:
      'Singkong dikukus perlahan dalam dandang di atas tungku kayu bakar sampai matang merata ke inti dan harum alaminya keluar.',
    caption: 'Dandang di atas tungku kayu bakar',
    mediaId: 'craft-steaming',
  },
  {
    stepNumber: '03',
    title: 'Tumbuk Manual Lumpang',
    description:
      'Selagi hangat, singkong ditumbuk manual di lumpang bersama gula dan bahan rasa pilihan. Teksturnya lembut dan padat, berbeda dari gilingan mesin.',
    caption: 'Ditumbuk di lumpang selagi hangat',
    mediaId: 'craft-pounding',
  },
];

export const PACKAGING_SPECS = [
  { label: 'Kemasan', value: 'Dus retail oranye-emas, atau vakum frozen untuk luar kota' },
  { label: 'Legalitas', value: SITE_CONFIG.legality.badgeLabel, note: SITE_CONFIG.legality.verificationNote },
  { label: 'Jangkauan', value: 'Nusantara hingga Hong Kong' },
  { label: 'Pengawet', value: '0%, tanpa pengawet' },
] as const;

export type JourneyModeId = 'langsung' | 'pulang' | 'ekspedisi' | 'jauh';

const advice = (type: string, shelfLife: string, storage: string, reheat: string) => [
  { label: 'Rekomendasi jenis', value: type },
  { label: 'Estimasi daya tahan', value: shelfLife },
  { label: 'Tips penyimpanan', value: storage },
  { label: 'Cara menghangatkan', value: reheat },
];

/** Durations and reheating steps restate the product data and FAQ. */
export const JOURNEY_MODES: ReadonlyArray<{
  readonly id: JourneyModeId;
  readonly label: string;
  readonly hint: string;
  readonly advice: ReturnType<typeof advice>;
}> = [
  {
    id: 'langsung',
    label: 'Langsung Dinikmati',
    hint: 'Di tempat, < 3 jam',
    advice: advice(
      'Hangat siap santap, semua varian',
      'Paling nikmat saat masih hangat, hari itu juga.',
      'Buka kemasan saat hendak disantap, agar taburan dan balutan crispy tetap renyah.',
      'Tidak perlu. Nikmati bersama teh panas atau kopi.'
    ),
  },
  {
    id: 'pulang',
    label: 'Bawa Pulang',
    hint: 'Perjalanan darat, 3–8 jam',
    advice: advice(
      'Hangat siap santap, utamakan Gethuk Klasik',
      '1–2 hari di suhu ruang sejuk. Durian, varian lumer, dan sebagian besar camilan 1 hari.',
      'Taruh di tempat sejuk, jauh dari sinar matahari. Simpan di kulkas setibanya di rumah.',
      'Klasik dikukus 5–7 menit agar pulen kembali. Crispy masuk air fryer sekitar 4 menit.'
    ),
  },
  {
    id: 'ekspedisi',
    label: 'Kirim Luar Kota',
    hint: 'Ekspedisi, 1–3 hari',
    advice: advice(
      'Vacuum Frozen',
      'Hingga 30 hari di freezer. Pisang Crispy hingga 21 hari.',
      'Pindahkan ke freezer begitu paket tiba. Pilihan ekspedisi dikonfirmasi lewat WhatsApp.',
      'Diamkan 10–15 menit di suhu ruang. Kukus varian klasik, atau goreng varian crispy 3–4 menit.'
    ),
  },
  {
    id: 'jauh',
    label: 'Oleh-Oleh Jauh',
    hint: 'Lintas pulau, luar negeri',
    advice: advice(
      'Vacuum Frozen, konsultasikan dulu lewat WhatsApp',
      'Hingga 30 hari di freezer (Pisang Crispy 21 hari). Bahas lama perjalanan dengan tim.',
      'Cek aturan bawaan makanan di negara tujuan, lalu masukkan ke freezer setibanya.',
      'Diamkan 10–15 menit di suhu ruang. Klasik dikukus 5–7 menit, crispy masuk air fryer 180°C 8–10 menit.'
    ),
  },
];
