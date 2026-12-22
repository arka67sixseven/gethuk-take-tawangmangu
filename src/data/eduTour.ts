import type { MediaSlotId } from './media';

export const EDU_TOUR_CONTENT = {
  eyebrow: 'Pilar Kedua · Wisata Edukasi & Outing Class',
  headline: 'Belajar Langsung dari Kebun Singkong hingga Dapur Gethuk Tradisional',
  lead:
    'Program kunjungan edukatif untuk TK/PAUD, SD/MI, SMP/SMA, hingga komunitas di udara sejuk Tawangmangu. Anak-anak belajar menghargai pangan lokal lewat pengalaman langsung yang seru dan aman.',
  activities: [
    {
      title: 'Pengenalan Singkong Jalak Towo',
      description:
        'Peserta diajak mengenal tanaman singkong unggulan lereng Gunung Lawu dan proses panen langsung bersama pemandu ramah.',
    },
    {
      title: 'Praktik Menumbuk & Membentuk Gethuk',
      description:
        'Pengalaman seru mencoba mengolah singkong kukus hangat secara tradisional dan memadukan varian rasa favorit.',
    },
    {
      title: 'Cicip Gethuk Hangat & Bawa Pulang Oleh-Oleh',
      description:
        'Setiap rombongan menikmati sajian gethuk hangat langsung dari dapur dan membawa pulang buah tangan khas Tawangmangu.',
    },
  ],
  audienceChips: [
    'Outing Class TK / PAUD',
    'Kunjungan Belajar SD / MI',
    'Studi UMKM SMP / SMA',
    'Komunitas & Wisata Keluarga',
  ],
  gallery: [
    { mediaId: 'edu-harvest' as MediaSlotId, label: 'Edukasi Kebun Singkong' },
    { mediaId: 'edu-making' as MediaSlotId, label: 'Praktik Olah Gethuk' },
    { mediaId: 'edu-group' as MediaSlotId, label: 'Kebersamaan Rombongan' },
  ],
  groupTypeOptions: [
    { value: 'tk-paud', label: 'TK / PAUD / Playgroup' },
    { value: 'sd-mi', label: 'SD / MI (Sekolah Dasar)' },
    { value: 'smp-sma', label: 'SMP / SMA / SMK' },
    { value: 'komunitas-umum', label: 'Komunitas / Instansi / Keluarga Besar' },
  ] as const,
} as const;
