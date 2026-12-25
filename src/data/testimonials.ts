export interface CommunityHighlight {
  readonly id: string;
  readonly audienceTag: string;
  readonly pillarTitle: string;
  readonly highlightFact: string;
  readonly detailTitle: string;
  readonly detailNote: string;
}

/**
 * Verified brand & community highlights tailored for live deployment:
 * authentic UMKM strengths without fabricated personal customer quotes.
 */
export const COMMUNITY_HIGHLIGHTS: readonly CommunityHighlight[] = [
  {
    id: 'highlight-oleh-oleh',
    audienceTag: 'Wisatawan Tawangmangu',
    pillarTitle: 'Oleh-Oleh Pulen Tanpa Pengawet',
    highlightFact:
      'Diolah setiap hari dari Singkong Jalak Towo pilihan yang dikukus di atas tungku kayu bakar dan ditumbuk manual agar tekstur tetap lembut alami.',
    detailTitle: 'Ciri Khas Rasa Lereng Lawu',
    detailNote:
      'Tersedia 9 varian Gethuk (Original hingga Cokelat Lumer) plus 4 camilan tradisional yang siap dibawa pulang hangat dari gerai Ngunut.',
  },
  {
    id: 'highlight-frozen',
    audienceTag: 'Pengiriman Luar Kota',
    pillarTitle: 'Aman Dikirim Nusantara hingga Hong Kong',
    highlightFact:
      'Kemasan vakum frozen untuk varian Klasik, Keju Melt, dan Cokelat Lumer menjaga cita rasa pulen maupun kerenyahan saat digoreng kembali di rumah.',
    detailTitle: 'Praktis Disajikan Kapan Saja',
    detailNote:
      'Tahan hingga 30 hari di dalam freezer; cukup diamkan 10–15 menit lalu kukus atau goreng singkat sesuai panduan di setiap detail produk.',
  },
  {
    id: 'highlight-edukasi',
    audienceTag: 'Sekolah & Komunitas',
    pillarTitle: 'Outing Class Tawangmangu yang Berkesan',
    highlightFact:
      'Menghadirkan pengalaman belajar lapangan bagi rombongan TK, SD, SMP/SMA, hingga komunitas — mulai dari kebun singkong hingga praktik menumbuk gethuk.',
    detailTitle: 'Belajar Pangan Lokal Secara Langsung',
    detailNote:
      'Peserta mencicipi gethuk hangat langsung dari dapur tradisional dan membawa pulang buah tangan khas Tawangmangu.',
  },
] as const;

export const OFFICIAL_CHANNELS = [
  {
    id: 'instagram',
    platform: 'Instagram Resmi',
    handle: '@gethuk_take_tawangmangu',
    description:
      'Lihat kabar dapur harian, varian ready stock, ulasan pelanggan, liputan pengiriman oleh-oleh, serta dokumentasi keseruan outing class sekolah.',
    ctaLabel: 'Kunjungi Instagram Resmi',
  },
  {
    id: 'youtube',
    platform: 'YouTube Resmi',
    handle: '@gethuktakeofficial',
    description:
      'Saksikan video cerita perjalanan Gethuk Take, proses masak tradisional di lereng Lawu, dan dokumentasi kegiatan wisata edukasi.',
    ctaLabel: 'Tonton di YouTube Resmi',
  },
] as const;
