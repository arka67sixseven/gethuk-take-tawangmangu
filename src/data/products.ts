import type { MediaSlotId } from './media';

export type ProductCategory = 'klasik' | 'crispy' | 'frozen' | 'camilan';
export type CatalogTab = 'semua' | 'klasik' | 'modern' | 'camilan';

export interface ProductShelfLife {
  readonly roomTemp: string;
  readonly chiller: string;
  readonly freezer: string;
}

export interface Product {
  readonly id: string;
  readonly name: string;
  readonly shortSubtitle: string;
  readonly categories: readonly ProductCategory[];
  readonly primaryCategoryLabel: string;
  /**
   * Indicative retail price in IDR (editable placeholder).
   * Confirm exact 2026 retail pricing with Gethuk Take before final launch.
   */
  readonly price: number;
  readonly unitLabel: string;
  readonly badge?: string;
  readonly mediaId: MediaSlotId;
  readonly description: string;
  readonly ingredients: string;
  readonly shelfLife: ProductShelfLife;
  readonly servingTips: readonly string[];
  readonly shippableFrozen: boolean;
}

export const CATALOG_TABS: ReadonlyArray<{ readonly id: CatalogTab; readonly label: string }> = [
  { id: 'semua', label: 'Semua' },
  { id: 'klasik', label: 'Gethuk Klasik' },
  { id: 'modern', label: 'Gethuk Modern' },
  { id: 'camilan', label: 'Camilan Hangat' },
];

export const PRODUCTS: readonly Product[] = [
  {
    id: 'gethuk-original',
    name: 'Gethuk Take Original',
    shortSubtitle: 'Cita rasa asli Singkong Jalak Towo pulen & wangi',
    categories: ['klasik', 'frozen'],
    primaryCategoryLabel: 'Klasik · Tersedia Frozen',
    price: 20000,
    unitLabel: '1 dus isi 10 potong',
    badge: 'Favorit Keluarga',
    mediaId: 'prod-original',
    description:
      'Resep warisan buyut sejak 2016 yang menonjolkan manis alami Singkong Jalak Towo lereng Lawu. Dikukus di atas tungku kayu bakar dan ditumbuk manual hingga lembut tanpa pengawet.',
    ingredients: 'Singkong Jalak Towo pilihan, gula pasir alami, garam pegunungan, kelapa parut segar.',
    shelfLife: {
      roomTemp: '1–2 hari (suhu ruang sejuk)',
      chiller: '4–5 hari (wadah tertutup)',
      freezer: 'Hingga 30 hari (kemasan frozen)',
    },
    servingTips: [
      'Nikmati langsung dalam kondisi hangat bersama teh panas atau kopi Tawangmangu.',
      'Jika disimpan di kulkas, kukus ulang selama 5–7 menit agar tekstur kembali pulen.',
      'Untuk kemasan frozen, diamkan 15 menit di suhu ruang lalu kukus atau goreng sebentar sesuai selera.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'gethuk-jahe',
    name: 'Gethuk Take Jahe',
    shortSubtitle: 'Hangat rempah jahe segar untuk udara pegunungan',
    categories: ['klasik', 'frozen'],
    primaryCategoryLabel: 'Klasik · Tersedia Frozen',
    price: 22000,
    unitLabel: '1 dus isi 10 potong',
    mediaId: 'prod-jahe',
    description:
      'Perpaduan lembutnya singkong tumbuk manual dengan saripati jahe segar pilihan. Menghadirkan sensasi hangat yang menenangkan di tenggorokan, cocok sebagai teman santai sore hari.',
    ingredients: 'Singkong Jalak Towo, sari jahe emprit segar, gula alami, sedikit garam.',
    shelfLife: {
      roomTemp: '1–2 hari (suhu ruang sejuk)',
      chiller: '4–5 hari',
      freezer: 'Hingga 30 hari (kemasan frozen)',
    },
    servingTips: [
      'Paling nikmat disantap hangat untuk memaksimalkan aroma rempah jahe.',
      'Kukus selama 5 menit sebelum disajikan ulang jika keluar dari lemari es.',
      'Cocok dipadukan dengan wedang uwuh atau teh tawar hangat.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'gethuk-gula-merah',
    name: 'Gethuk Take Gula Merah',
    shortSubtitle: 'Manis legit karamel gula jawa asli yang harum',
    categories: ['klasik', 'frozen'],
    primaryCategoryLabel: 'Klasik · Tersedia Frozen',
    price: 22000,
    unitLabel: '1 dus isi 10 potong',
    badge: 'Khas Tradisional',
    mediaId: 'prod-gula-merah',
    description:
      'Menggunakan gula kelapa tradisional pilihan yang dilelehkan dan ditumbuk menyatu bersama singkong hangat. Rasa manisnya lembut, legit, dan beraroma karamel alami.',
    ingredients: 'Singkong Jalak Towo, gula merah kelapa asli, daun pandan, garam halus.',
    shelfLife: {
      roomTemp: '1–2 hari (suhu ruang sejuk)',
      chiller: '4–5 hari',
      freezer: 'Hingga 30 hari (kemasan frozen)',
    },
    servingTips: [
      'Sajikan langsung bersama taburan kelapa parut kukus.',
      'Untuk varian frozen, cairkan sebentar lalu kukus 7–8 menit hingga aroma pandan keluar.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'gethuk-nangka',
    name: 'Gethuk Take Nangka',
    shortSubtitle: 'Harum potongan buah nangka matang di setiap gigitan',
    categories: ['klasik', 'frozen'],
    primaryCategoryLabel: 'Klasik · Tersedia Frozen',
    price: 24000,
    unitLabel: '1 dus isi 10 potong',
    mediaId: 'prod-nangka',
    description:
      'Aroma tropis potongan nangka matang pilihan berpadu dengan kelembutan adonan singkong tumbuk. Memberikan sensasi manis harum yang selalu dirindukan wisatawan Tawangmangu.',
    ingredients: 'Singkong Jalak Towo, potongan buah nangka matang, gula pasir, garam halus.',
    shelfLife: {
      roomTemp: '1–2 hari (suhu ruang sejuk)',
      chiller: '3–4 hari',
      freezer: 'Hingga 30 hari (kemasan frozen)',
    },
    servingTips: [
      'Santap langsung pada hari pembelian untuk aroma buah nangka paling segar.',
      'Kukus ulang 5 menit dengan api kecil jika hendak disajikan hangat keesokan harinya.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'gethuk-durian',
    name: 'Gethuk Take Durian',
    shortSubtitle: 'Lembut legit dengan daging buah durian aromatik',
    categories: ['klasik', 'frozen'],
    primaryCategoryLabel: 'Klasik · Tersedia Frozen',
    price: 28000,
    unitLabel: '1 dus isi 10 potong',
    badge: 'Spesial Pilihan',
    mediaId: 'prod-durian',
    description:
      'Dibuat dengan campuran daging durian asli yang creamy dan kaya rasa. Setiap potongannya memadukan manis legit durian dengan serat lembut singkong khas Gunung Lawu.',
    ingredients: 'Singkong Jalak Towo, daging durian pilihan, gula pasir, susu, garam halus.',
    shelfLife: {
      roomTemp: '1 hari (suhu ruang sejuk)',
      chiller: '3–4 hari (wadah kedap udara)',
      freezer: 'Hingga 30 hari (kemasan frozen)',
    },
    servingTips: [
      'Simpan di wadah tertutup rapat di lemari es agar aroma durian terjaga.',
      'Nikmat disantap dingin ala dessert maupun dikukus sebentar selama 4 menit.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'gethuk-keju',
    name: 'Gethuk Take Keju',
    shortSubtitle: 'Gurih keju cheddar berpadu manis pulen singkong',
    categories: ['klasik', 'crispy'],
    primaryCategoryLabel: 'Klasik & Crispy',
    price: 25000,
    unitLabel: '1 dus isi 10 potong',
    mediaId: 'prod-keju',
    description:
      'Keseimbangan rasa manis lembut gethuk tradisional dengan gurihnya keju cheddar pilihan. Disukai semua usia, dari anak-anak hingga orang tua.',
    ingredients: 'Singkong Jalak Towo, keju cheddar parut, gula pasir, margarin, garam.',
    shelfLife: {
      roomTemp: '1–2 hari',
      chiller: '4–5 hari',
      freezer: 'Hingga 30 hari (versi frozen)',
    },
    servingTips: [
      'Pilih sajian kukus untuk tekstur empuk atau versi crispy untuk sensasi renyah gurih.',
      'Panaskan di air fryer suhu 170°C selama 4 menit untuk mengembalikan kerenyahan versi crispy.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'gethuk-keju-melt',
    name: 'Gethuk Take Keju Melt',
    shortSubtitle: 'Lapisan luar renyah dengan isian keju meleleh hangat',
    categories: ['crispy', 'frozen'],
    primaryCategoryLabel: 'Crispy · Favorit Frozen',
    price: 27000,
    unitLabel: '1 dus / 1 pak frozen isi 10',
    badge: 'Best Seller Crispy',
    mediaId: 'prod-keju-melt',
    description:
      'Inovasi unggulan Gethuk Take: balutan panir tipis yang renyah keemasan menyembunyikan isian keju lumer gurih di bagian tengah. Tersedia matang hangat di gerai maupun kemasan frozen siap goreng.',
    ingredients: 'Singkong Jalak Towo, isian saus keju leleh, tepung panir tipis, gula, garam.',
    shelfLife: {
      roomTemp: '1 hari (kondisi goreng matang)',
      chiller: '3 hari',
      freezer: 'Hingga 30 hari (kemasan vakum frozen)',
    },
    servingTips: [
      'Untuk kemasan frozen, keluarkan dari freezer 10–15 menit sebelum digoreng.',
      'Goreng dalam minyak panas api sedang 3–4 menit hingga kuning keemasan.',
      'Bisa juga dipanggang dengan air fryer 180°C selama 8–10 menit (oles tipis minyak).',
    ],
    shippableFrozen: true,
  },
  {
    id: 'gethuk-cokelat-kacang',
    name: 'Gethuk Take Cokelat Kacang',
    shortSubtitle: 'Cokelat kaya rasa bertemu renyah kacang tanah sangrai',
    categories: ['klasik', 'crispy'],
    primaryCategoryLabel: 'Klasik & Crispy',
    price: 25000,
    unitLabel: '1 dus isi 10 potong',
    mediaId: 'prod-cokelat-kacang',
    description:
      'Sentuhan klasik cokelat dan kacang sangrai yang menghadirkan kontras tekstur empuk serta renyah. Pilihan aman dan pasti disukai sebagai buah tangan untuk rekan kantor.',
    ingredients: 'Singkong Jalak Towo, cokelat bubuk & glaze pilihan, kacang tanah sangrai cincang.',
    shelfLife: {
      roomTemp: '1–2 hari',
      chiller: '4–5 hari',
      freezer: 'Hingga 30 hari (versi frozen)',
    },
    servingTips: [
      'Nikmati langsung saat baru dibuka agar taburan kacang tetap renyah.',
      'Hangatkan sebentar di microwave 20 detik atau air fryer 3 menit jika disimpan di kulkas.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'gethuk-cokelat-lumer',
    name: 'Gethuk Take Cokelat Lumer',
    shortSubtitle: 'Kulit crispy keemasan dengan lelehan cokelat pekat di dalam',
    categories: ['crispy', 'frozen'],
    primaryCategoryLabel: 'Crispy · Siap Kirim Luar Kota',
    price: 27000,
    unitLabel: '1 dus / 1 pak frozen isi 10',
    badge: 'Siap Kirim Luar Kota',
    mediaId: 'prod-cokelat-lumer',
    description:
      'Varian paling banyak dipesan untuk kiriman luar kota hingga perantauan. Begitu digoreng hangat, cokelat pekat di dalamnya langsung lumer memeluk tekstur gethuk yang empuk.',
    ingredients: 'Singkong Jalak Towo, cokelat compound lumer pilihan, balutan panir renyah, gula.',
    shelfLife: {
      roomTemp: '1 hari (kondisi goreng matang)',
      chiller: '3 hari',
      freezer: 'Hingga 30 hari (kemasan vakum frozen)',
    },
    servingTips: [
      'Diamkan kemasan frozen di suhu ruang 10–15 menit agar matang merata sampai ke tengah.',
      'Goreng dengan minyak terendam api sedang selama 3–4 menit hingga cokelat keemasan.',
      'Tunggu 1–2 menit sebelum dinikmati karena isian cokelat sangat hangat dan lumer.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'camilan-cothot',
    name: 'Cothot Tawangmangu',
    shortSubtitle: 'Singkong goreng isi gula jawa cair khas pegunungan',
    categories: ['camilan', 'frozen'],
    primaryCategoryLabel: 'Camilan Tradisional',
    price: 18000,
    unitLabel: '1 pak isi 10 butir',
    badge: 'Khas Lereng Lawu',
    mediaId: 'prod-cothot',
    description:
      'Camilan legendaris khas Tawangmangu dari parutan singkong pulen berisi gula aren/jawa yang mencair manis saat digoreng hangat — sensasi "muncrat" manis di gigitan pertama.',
    ingredients: 'Singkong Jalak Towo kukus tumbuk, gula jawa sisir, garam pegunungan.',
    shelfLife: {
      roomTemp: '1 hari (matang)',
      chiller: '3 hari',
      freezer: 'Hingga 30 hari (mentah frozen)',
    },
    servingTips: [
      'Goreng cothot frozen dengan api sedang sampai kulit luar berwarna kuning kecokelatan.',
      'Sajikan hangat; gigit perlahan karena isian gula cair di dalam terasa hangat legit.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'camilan-timus-ubi',
    name: 'Timus Ubi Lembut',
    shortSubtitle: 'Jajanan tradisional ubi manis dengan aroma hangat karamel',
    categories: ['camilan', 'frozen'],
    primaryCategoryLabel: 'Camilan Tradisional',
    price: 18000,
    unitLabel: '1 pak isi 10 potong',
    mediaId: 'prod-timus-ubi',
    description:
      'Dibuat dari ubi pilihan lereng pegunungan yang dikukus dan diolah bersama sedikit tepung tapioka hingga menghasilkan luar yang tipis renyah dan bagian dalam yang lembut manis.',
    ingredients: 'Ubi jalar pilihan, tepung tapioka, gula pasir, sejumput garam.',
    shelfLife: {
      roomTemp: '1 hari (matang)',
      chiller: '3 hari',
      freezer: 'Hingga 30 hari (frozen)',
    },
    servingTips: [
      'Goreng di minyak hangat hingga kecokelatan merata, tiriskan sejenak.',
      'Cocok disantap sore hari bersama kopi tubruk atau teh melati hangat.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'camilan-pisang-pasir',
    name: 'Pisang Pasir Renyah',
    shortSubtitle: 'Pisang manis berbalut remah renyah keemasan',
    categories: ['camilan', 'crispy'],
    primaryCategoryLabel: 'Camilan Tradisional',
    price: 20000,
    unitLabel: '1 dus / 1 pak frozen',
    mediaId: 'prod-pisang-pasir',
    description:
      'Potongan pisang manis matang pohon yang dibalut tepung roti halus sehingga renyah tahan lama tanpa terasa berminyak. Favorit keluarga saat berkumpul bersama.',
    ingredients: 'Pisang kepok/raja matang pilihan, adonan celup vanila, tepung panir halus.',
    shelfLife: {
      roomTemp: '1 hari (matang)',
      chiller: '2–3 hari',
      freezer: 'Hingga 30 hari (frozen)',
    },
    servingTips: [
      'Goreng dari kondisi setengah cair selama 3–4 menit hingga kuning keemasan.',
      'Bisa ditambahkan taburan keju parut atau susu kental manis di rumah sesuai selera.',
    ],
    shippableFrozen: true,
  },
  {
    id: 'camilan-pisang-crispy',
    name: 'Pisang Crispy Gurih',
    shortSubtitle: 'Kriuk ringan manis-gurih untuk camilan perjalanan',
    categories: ['camilan', 'crispy'],
    primaryCategoryLabel: 'Camilan Tradisional',
    price: 20000,
    unitLabel: '1 dus saji hangat / frozen',
    mediaId: 'prod-pisang-crispy',
    description:
      'Pisang pilihan dengan balutan adonan renyah tipis yang menghadirkan kerenyahan ringan di setiap gigitan. Praktis dinikmati selama perjalanan pulang dari Tawangmangu.',
    ingredients: 'Pisang matang pilihan, tepung beras & terigu racikan, gula, sejumput garam.',
    shelfLife: {
      roomTemp: '1–2 hari',
      chiller: '3 hari',
      freezer: 'Hingga 21 hari (frozen)',
    },
    servingTips: [
      'Nikmati langsung selagi hangat agar kerenyahan kulit pisang tetap maksimal.',
      'Hangatkan kembali di air fryer 165°C selama 3 menit bila ingin kembali renyah.',
    ],
    shippableFrozen: true,
  },
] as const;

export const PRODUCT_MAP: ReadonlyMap<string, Product> = new Map(
  PRODUCTS.map((product) => [product.id, product])
);

export function getProductById(productId: string): Product | undefined {
  return PRODUCT_MAP.get(productId);
}

/** Product categories overlap; every product belongs to exactly one shopper-facing tab. */
export function getCatalogTab(product: Product): Exclude<CatalogTab, 'semua'> {
  if (product.categories.includes('camilan')) return 'camilan';
  return product.categories.includes('crispy') ? 'modern' : 'klasik';
}

export const BUNDLES = [
  {
    id: 'klasik',
    name: 'Paket Klasik',
    contents: 'Original, Gula Merah, Jahe',
    productIds: ['gethuk-original', 'gethuk-gula-merah', 'gethuk-jahe'],
  },
  {
    id: 'lumer',
    name: 'Paket Lumer Favorit',
    contents: 'Keju Melt, Cokelat Lumer, Durian',
    productIds: ['gethuk-keju-melt', 'gethuk-cokelat-lumer', 'gethuk-durian'],
  },
  {
    id: 'gorengan',
    name: 'Paket Gorengan Hangat',
    contents: 'Cothot, Timus Ubi, Pisang Crispy',
    productIds: ['camilan-cothot', 'camilan-timus-ubi', 'camilan-pisang-crispy'],
  },
] as const;
