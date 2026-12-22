import { EXTERNAL_LINKS } from '@/data/siteConfig';
import { getProductById } from '@/data/products';
import { EDU_TOUR_CONTENT } from '@/data/eduTour';
import { formatIdr, formatIndonesianDate } from './format';
import {
  EduBookingSchema,
  OrderBuilderSchema,
  type EduBookingInput,
  type OrderBuilderInput,
} from './validation';

const MAX_WHATSAPP_URL_LENGTH = 2000;

export type OrderWhatsAppResult =
  | {
      readonly ok: true;
      readonly url: string;
      readonly message: string;
      readonly grandTotal: number;
      readonly notesTruncated: boolean;
    }
  | {
      readonly ok: false;
      readonly fieldErrors: Partial<Record<string, string>>;
      readonly formError: string;
    };

export type EduWhatsAppResult =
  | {
      readonly ok: true;
      readonly url: string;
      readonly message: string;
    }
  | {
      readonly ok: false;
      readonly fieldErrors: Partial<Record<string, string>>;
      readonly formError: string;
    };

function buildLockedWaUrl(message: string): string {
  return `${EXTERNAL_LINKS.whatsappBase}?text=${encodeURIComponent(message)}`;
}

export function buildOrderWhatsAppResult(input: OrderBuilderInput): OrderWhatsAppResult {
  const parsed = OrderBuilderSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<string, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      fieldErrors,
      formError: parsed.error.issues[0]?.message ?? 'Periksa kembali rincian pesanan Anda.',
    };
  }

  const { items, fulfillmentMode, customerName, deliveryArea, notes } = parsed.data;
  const lineEntries: string[] = [];
  let grandTotal = 0;

  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product) {
      return {
        ok: false,
        fieldErrors: { items: 'Terdapat produk yang tidak valid di keranjang.' },
        formError: 'Terdapat produk yang tidak valid di keranjang.',
      };
    }
    const lineTotal = product.price * item.quantity;
    grandTotal += lineTotal;
    lineEntries.push(`- ${product.name} x${item.quantity} (${formatIdr(lineTotal)})`);
  }

  const fulfillmentLabel =
    fulfillmentMode === 'pickup'
      ? 'Ambil Langsung di Gerai Tawangmangu'
      : `Kirim Frozen Luar Kota (${deliveryArea})`;

  const composeMessage = (noteText: string): string => {
    const lines = [
      'Halo Tim Gethuk Take Tawangmangu, saya ingin memesan oleh-oleh:',
      '',
      `Nama Pemesan: ${customerName}`,
      `Metode: ${fulfillmentLabel}`,
      '',
      'Rincian Pesanan:',
      ...lineEntries,
      '',
      `Estimasi Subtotal: ${formatIdr(grandTotal)}`,
    ];

    if (noteText.length > 0) {
      lines.push(`Catatan: ${noteText}`);
    }

    lines.push(
      '',
      'Mohon informasi ketersediaan stok, konfirmasi harga terkini, dan langkah selanjutnya. Terima kasih.'
    );

    return lines.join('\n');
  };

  let message = composeMessage(notes);
  let url = buildLockedWaUrl(message);
  let notesTruncated = false;

  if (url.length > MAX_WHATSAPP_URL_LENGTH && notes.length > 0) {
    message = composeMessage('');
    url = buildLockedWaUrl(message);
    notesTruncated = true;
  }

  if (url.length > MAX_WHATSAPP_URL_LENGTH) {
    return {
      ok: false,
      fieldErrors: {
        items: 'Daftar pesanan terlalu panjang untuk tautan WhatsApp otomatis. Gunakan tombol Salin Rincian Pesanan.',
      },
      formError:
        'Daftar pesanan terlalu panjang untuk tautan WhatsApp otomatis. Silakan kurangi jumlah varian atau salin rincian.',
    };
  }

  return {
    ok: true,
    url,
    message,
    grandTotal,
    notesTruncated,
  };
}

const GROUP_TYPE_LABEL_MAP: Readonly<Record<string, string>> = Object.fromEntries(
  EDU_TOUR_CONTENT.groupTypeOptions.map((opt) => [opt.value, opt.label])
);

export function buildEduWhatsAppResult(input: EduBookingInput): EduWhatsAppResult {
  const parsed = EduBookingSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<string, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      fieldErrors,
      formError: parsed.error.issues[0]?.message ?? 'Periksa kembali formulir reservasi Anda.',
    };
  }

  const { picName, institutionName, groupType, participantCount, visitDate, notes } = parsed.data;
  const groupLabel = GROUP_TYPE_LABEL_MAP[groupType] ?? groupType;
  const formattedDate = formatIndonesianDate(visitDate);

  const lines = [
    'Halo Tim Gethuk Take Tawangmangu, kami ingin menanyakan jadwal & reservasi Wisata Edukasi / Outing Class:',
    '',
    `Nama PIC: ${picName}`,
    `Sekolah / Instansi: ${institutionName}`,
    `Kategori Rombongan: ${groupLabel}`,
    `Perkiraan Peserta: ${participantCount} orang`,
    `Rencana Tanggal Kunjungan: ${formattedDate}`,
  ];

  if (notes.length > 0) {
    lines.push(`Catatan Tambahan: ${notes}`);
  }

  lines.push(
    '',
    'Mohon informasi ketersediaan jadwal, rincian paket kegiatan, dan biaya per peserta. Terima kasih.'
  );

  const message = lines.join('\n');
  const url = buildLockedWaUrl(message);

  if (url.length > MAX_WHATSAPP_URL_LENGTH) {
    return {
      ok: false,
      fieldErrors: { notes: 'Pesan terlalu panjang. Mohon persingkat catatan Anda.' },
      formError: 'Pesan terlalu panjang untuk tautan WhatsApp otomatis.',
    };
  }

  return {
    ok: true,
    url,
    message,
  };
}
