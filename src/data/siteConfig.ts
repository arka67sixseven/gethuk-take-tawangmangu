export const SITE_CONFIG = {
  brandName: 'Gethuk Take Tawangmangu',
  shortName: 'Gethuk Take',
  tagline: 'Oleh-oleh Khas Tawangmangu',
  heroStamp: '1.200 mdpl · Lereng Lawu · Sejak 2016',
  foundedYear: 2016,
  founders: 'Edy Susanto (Edy Blangkon) & Tri Suharsi',
  location: {
    addressLine: 'Ngunut RT 04/06, Tawangmangu',
    regionLine: 'Kabupaten Karanganyar, Jawa Tengah',
    fullAddress: 'Ngunut RT 04/06, Tawangmangu, Kabupaten Karanganyar, Jawa Tengah',
    operatingDays: 'Setiap Hari',
    operatingHours: '07.00 – 19.00 WIB',
    hoursDisplay: 'Setiap Hari, 07.00 – 19.00 WIB',
  },
  contact: {
    whatsappNumber: '6285700457224',
    whatsappDisplay: '0857-0045-7224',
    instagramHandle: '@gethuk_take_tawangmangu',
    youtubeHandle: '@gethuktakeofficial',
  },
  /**
   * Editable legality registration numbers.
   * Retail packaging carries verified BPOM RI MD and P-IRT certifications.
   * Replace the placeholder labels below once exact digits from the retail box are confirmed.
   */
  legality: {
    badgeLabel: 'Terdaftar BPOM RI MD & P-IRT',
    bpomMd: 'BPOM RI MD (Verifikasi Dus)',
    pirt: 'P-IRT (Verifikasi Dus)',
    verificationNote:
      'Nomor registrasi lengkap tertera pada kemasan dus resmi Gethuk Take Tawangmangu.',
  },
  seo: {
    title: 'Gethuk Take Tawangmangu — Oleh-oleh Khas Lereng Lawu & Wisata Edukasi',
    description:
      'Gethuk Take Tawangmangu sejak 2016: oleh-oleh khas Lereng Gunung Lawu dari Singkong Jalak Towo, dikukus kayu bakar dan ditumbuk manual. Tersedia varian Klasik, Crispy, Frozen, serta Wisata Edukasi Outing Class sekolah.',
    locale: 'id_ID',
    siteUrl: 'https://gethuk-take-tawangmangu.pages.dev',
  },
} as const;

/**
 * Strict allowlist of external HTTPS destinations.
 * Every outbound link in the app must source from this object or buildWhatsAppUrl().
 */
export const EXTERNAL_LINKS = {
  whatsappBase: `https://wa.me/${SITE_CONFIG.contact.whatsappNumber}`,
  instagram: 'https://www.instagram.com/gethuk_take_tawangmangu',
  youtube: 'https://www.youtube.com/@gethuktakeofficial',
  googleMaps:
    'https://www.google.com/maps/search/?api=1&query=Gethuk+Take+Tawangmangu+Ngunut+RT+04%2F06+Karanganyar+Jawa+Tengah',
} as const;

export const NAV_LINKS = [
  { href: '#produk', label: 'Produk' },
  { href: '#kisah', label: 'Kisah Kami' },
  { href: '#wisata-edukasi', label: 'Wisata Edukasi' },
  { href: '#lokasi', label: 'Lokasi & FAQ' },
] as const;
