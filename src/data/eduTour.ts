import type { MediaSlotId } from './media';

export const EDU_TOUR_CONTENT = {
  headline: 'Belajar dari kebun singkong sampai dapur gethuk',
  lead:
    'Program kunjungan edukatif untuk TK/PAUD, SD/MI, SMP/SMA, hingga komunitas di udara sejuk Tawangmangu. Anak-anak belajar menghargai pangan lokal lewat pengalaman langsung yang seru dan aman.',
  // Durations are planning estimates: confirm them with Gethuk Take.
  gallery: [
    {
      mediaId: 'edu-harvest' as MediaSlotId,
      label: '01. Panen di Kebun',
      duration: '±45 menit',
      guidance: 'Pemandu kebun Gethuk Take bersama guru pendamping.',
      description: 'Mengenal tanaman singkong unggulan lereng Gunung Lawu dan ikut panen bersama pemandu.',
    },
    {
      mediaId: 'edu-making' as MediaSlotId,
      label: '02. Praktik Membentuk Gethuk',
      duration: '±60 menit',
      guidance: 'Tim dapur memandu langkah demi langkah, guru mendampingi kelompok.',
      description: 'Mengolah singkong kukus hangat secara tradisional dan memadukan rasa favorit.',
    },
    {
      mediaId: 'edu-group' as MediaSlotId,
      label: '03. Jelajah Lereng Lawu',
      duration: '±30 menit',
      guidance: 'Pemandu berjalan bersama rombongan dan guru pendamping.',
      description: 'Menyusuri jalan kebun, mencicipi gethuk hangat, lalu membawa pulang buah tangan.',
    },
  ],
  groupTypeOptions: [
    { value: 'tk-paud', short: 'PAUD/TK', label: 'TK / PAUD / Playgroup' },
    { value: 'sd-mi', short: 'SD', label: 'SD / MI (Sekolah Dasar)' },
    { value: 'smp-sma', short: 'SMP/SMA', label: 'SMP / SMA / SMK' },
    { value: 'komunitas-umum', short: 'Umum/Instansi', label: 'Komunitas / Instansi / Keluarga Besar' },
  ] as const,
} as const;

export const PARTICIPANT_CHIPS = [
  { value: 25, label: '25' },
  { value: 40, label: '40' },
  { value: 60, label: '60' },
  { value: 100, label: '100+' },
] as const;

/** Planning estimates only, always shown as such: confirm the ratios with Gethuk Take. */
const SESSION_TIERS = [
  { upTo: 30, estimate: '±2 jam · 1–2 pemandu lapangan' },
  { upTo: 60, estimate: '±2–3 jam · 2–3 pemandu lapangan' },
  { upTo: 100, estimate: '±3 jam · 3–4 pemandu lapangan' },
  { upTo: 300, estimate: 'dibagi beberapa kelompok, dijadwalkan bersama tim' },
] as const;

/** Null outside the bookable range of 10–300 participants. */
export function getSessionEstimate(count: number): string | null {
  if (!Number.isInteger(count) || count < 10) return null;
  return SESSION_TIERS.find((tier) => count <= tier.upTo)?.estimate ?? null;
}
