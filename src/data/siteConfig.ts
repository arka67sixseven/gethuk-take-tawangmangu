export const SITE_CONFIG = {
  brandName: 'Gethuk Take Tawangmangu',
  shortName: 'Gethuk Take',
  tagline: 'Oleh-oleh Khas Tawangmangu',
  provenance: 'Gethuk Take Tawangmangu\u00a0· Lereng Lawu Sejak 2016',
  foundedYear: 2016,
  founders: 'Edy Susanto (Edy Blangkon) & Tri Suharsi',
  location: {
    addressLine: 'Ngunut RT 04/06, Tawangmangu',
    regionLine: 'Kabupaten Karanganyar, Jawa Tengah',
    fullAddress: 'Ngunut RT 04/06, Tawangmangu, Kabupaten Karanganyar, Jawa Tengah',
    operatingDays: 'Setiap Hari',
    operatingHours: '07.00 – 19.00 WIB',
    openHour: 7,
    closeHour: 19,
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
   * Paste exact registration digits below once copied from the retail box;
   * until then, clean production labels ("Terdaftar BPOM RI MD" / "Terdaftar P-IRT") are shown.
   */
  legality: {
    badgeLabel: 'Terdaftar BPOM RI MD & P-IRT',
    bpomMd: 'Terdaftar BPOM RI MD',
    pirt: 'Terdaftar P-IRT',
    bpomMdNumber: '',
    pirtNumber: '',
    verificationNote:
      'Nomor registrasi lengkap tertera pada kemasan dus resmi Gethuk Take Tawangmangu.',
  },
  seo: {
    title: 'Gethuk Take Tawangmangu — Oleh-oleh Khas Lereng Lawu & Wisata Edukasi',
    description:
      'Gethuk Take Tawangmangu sejak 2016: oleh-oleh khas Lereng Gunung Lawu dari Singkong Jalak Towo, dikukus kayu bakar dan ditumbuk manual. Tersedia varian Klasik, Crispy, Frozen, serta Wisata Edukasi Outing Class sekolah.',
    locale: 'id_ID',
    siteUrl: 'https://gethuk-take-tawangmangu.vercel.app',
    ogImagePath: '/images/hero-main.webp',
    ogImageAlt: 'Sajian utama aneka varian Gethuk Take Tawangmangu hangat di atas nampan tradisional',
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
  { href: '#proses', label: 'Proses' },
  { href: '#wisata-edukasi', label: 'Wisata Edukasi' },
  { href: '#lokasi', label: 'Lokasi' },
] as const;
