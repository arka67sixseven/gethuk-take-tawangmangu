import { SITE_CONFIG } from './siteConfig';

export type AccessPointId = 'gerai' | 'mobil' | 'bus';

/** Parking capacity and bus access are unconfirmed, so the copy routes those questions to WhatsApp. */
export const ACCESS_POINTS: ReadonlyArray<{
  readonly id: AccessPointId;
  readonly label: string;
  /** Phone-width label; must stay a substring of `label`, which is the accessible name. */
  readonly short: string;
  readonly guidance: string;
}> = [
  {
    id: 'gerai',
    label: 'Gerai Utama Ngunut',
    short: 'Gerai Utama',
    guidance: `${SITE_CONFIG.location.addressLine}. Buka ${SITE_CONFIG.location.hoursDisplay}. Pesan dulu lewat WhatsApp agar oleh-oleh siap saat Anda tiba.`,
  },
  {
    id: 'mobil',
    label: 'Akses Mobil & Parkir',
    short: 'Mobil & Parkir',
    guidance:
      'Dari arah Solo atau Karanganyar, ikuti jalan raya ke Tawangmangu lalu masuk ke Ngunut. Tanyakan titik parkir lewat WhatsApp sebelum berangkat.',
  },
  {
    id: 'bus',
    label: 'Akses Bus Pariwisata / Rombongan',
    short: 'Bus Pariwisata',
    guidance:
      'Sepakati titik turun dan parkir bus dengan tim kami lewat WhatsApp sebelum hari kunjungan, supaya rombongan bisa langsung diarahkan.',
  },
];
