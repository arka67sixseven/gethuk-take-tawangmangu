export interface ReviewPlaceholderSlot {
  readonly id: string;
  readonly pillarTitle: string;
  readonly highlightFact: string;
  readonly placeholderLabel: string;
  readonly placeholderNote: string;
  readonly sourceSlot: string;
  readonly isPlaceholder: true;
}

/**
 * Honest review slots: highlights real verified brand strengths paired with
 * clearly labeled placeholders ready for real Google Maps / Instagram quotes
 * once confirmed by the Gethuk Take team (no fabricated customer personas).
 */
export const REVIEW_SLOTS: readonly ReviewPlaceholderSlot[] = [
  {
    id: 'review-slot-oleh-oleh',
    pillarTitle: 'Oleh-Oleh Pulen Tanpa Pengawet',
    highlightFact:
      'Diolah setiap hari dari Singkong Jalak Towo pilihan yang dikukus kayu bakar dan ditumbuk manual.',
    placeholderLabel: '[Placeholder Kutipan Ulasan — Wisatawan Oleh-Oleh]',
    placeholderNote:
      'Siap diisi kutipan asli ulasan pelanggan Google Maps / Instagram mengenai tekstur pulen dan ragam rasa Gethuk Take.',
    sourceSlot: 'Slot Ulasan Google Maps',
    isPlaceholder: true,
  },
  {
    id: 'review-slot-frozen',
    pillarTitle: 'Aman Dikirim Luar Kota & Perantauan',
    highlightFact:
      'Tersedia kemasan vakum frozen (Keju Melt, Cokelat Lumer, Klasik) yang telah menjangkau berbagai kota di Indonesia hingga Hong Kong.',
    placeholderLabel: '[Placeholder Kutipan Ulasan — Pemesan Frozen Luar Kota]',
    placeholderNote:
      'Siap diisi kutipan asli testimoni pengiriman luar kota atau ulasan dari DM/komentar Instagram @gethuk_take_tawangmangu.',
    sourceSlot: 'Slot Ulasan Instagram',
    isPlaceholder: true,
  },
  {
    id: 'review-slot-edukasi',
    pillarTitle: 'Outing Class Sekolah yang Berkesan',
    highlightFact:
      'Menghadirkan pengalaman belajar langsung mengenal kebun singkong Lawu dan praktik membuat gethuk tradisional.',
    placeholderLabel: '[Placeholder Kutipan Ulasan — Guru / Pendamping Sekolah]',
    placeholderNote:
      'Siap diisi kutipan asli kesan guru TK/SD atau koordinator komunitas setelah mengikuti Wisata Edukasi Gethuk Take.',
    sourceSlot: 'Slot Ulasan Rombongan Sekolah',
    isPlaceholder: true,
  },
] as const;

export const OFFICIAL_CHANNELS = [
  {
    id: 'instagram',
    platform: 'Instagram Resmi',
    handle: '@gethuk_take_tawangmangu',
    description:
      'Lihat kabar dapur harian, varian ready stock, liputan pengiriman oleh-oleh, serta dokumentasi keseruan outing class sekolah.',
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
