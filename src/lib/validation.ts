import { z } from 'zod';
import { getProductById } from '@/data/products';
import {
  containsSuspiciousMarkup,
  containsUrlLikePattern,
  sanitizeUserText,
} from './sanitize';
import { getVisitDateBounds } from './format';

const PERSON_NAME_RE = /^[\p{L}\s.'-]+$/u;
const INSTITUTION_NAME_RE = /^[\p{L}\p{N}\s.,'()&/-]+$/u;
const PHONE_RE = /^\+?[\d\s().-]+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidFutureVisitDate(dateStr: string, referenceDate: Date = new Date()): boolean {
  if (!ISO_DATE_RE.test(dateStr)) return false;

  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return false;
  }

  const { minDate, maxDate } = getVisitDateBounds(referenceDate);
  return dateStr >= minDate && dateStr <= maxDate;
}

export const CartItemSchema = z.object({
  productId: z
    .string()
    .min(1)
    .refine((id) => Boolean(getProductById(id)), {
      message: 'Produk tidak ditemukan di katalog resmi.',
    }),
  quantity: z
    .number({ error: 'Jumlah produk harus berupa angka valid.' })
    .int('Jumlah harus berupa bilangan bulat.')
    .min(1, 'Jumlah minimal 1 per produk.')
    .max(99, 'Jumlah maksimal 99 per produk.'),
});

export const StoredCartArraySchema = z.array(CartItemSchema).max(20);

export const FulfillmentModeSchema = z.enum(['pickup', 'frozen-delivery'], {
  error: 'Pilih metode pengambilan atau pengiriman.',
});

export const OrderBuilderSchema = z
  .object({
    items: z
      .array(CartItemSchema)
      .min(1, 'Keranjang masih kosong. Pilih minimal 1 produk terlebih dahulu.')
      .max(20, 'Maksimal 20 jenis produk dalam satu pesanan.')
      .refine((items) => new Set(items.map((i) => i.productId)).size === items.length, {
        message: 'Terdapat duplikasi item di keranjang.',
      }),
    fulfillmentMode: FulfillmentModeSchema,
    customerName: z
      .string()
      .optional()
      .default('')
      .refine((raw) => !containsSuspiciousMarkup(raw), {
        message: 'Nama pemesan mengandung karakter yang tidak diizinkan.',
      })
      .transform((v) => sanitizeUserText(v, 60))
      .refine((v) => v === '' || v.length >= 2, {
        message: 'Masukkan nama pemesan (2–60 huruf).',
      })
      .refine((v) => v === '' || PERSON_NAME_RE.test(v), {
        message:
          'Nama pemesan hanya boleh memuat huruf, spasi, titik, apostrof, atau tanda hubung.',
      }),
    customerPhone: z
      .string()
      .optional()
      .default('')
      .transform((v) => sanitizeUserText(v, 24))
      .refine((v) => v === '' || (PHONE_RE.test(v) && /^\d{9,15}$/.test(v.replace(/\D/g, ''))), {
        message: 'Masukkan nomor WhatsApp yang benar (9–15 angka).',
      }),
    address: z
      .string()
      .optional()
      .default('')
      .refine((raw) => !containsSuspiciousMarkup(raw), {
        message: 'Alamat mengandung karakter yang tidak diizinkan.',
      })
      .transform((v) => sanitizeUserText(v, 160))
      .refine((v) => !containsUrlLikePattern(v), {
        message: 'Alamat tidak boleh memuat tautan.',
      }),
    notes: z
      .string()
      .optional()
      .default('')
      .refine((raw) => !containsSuspiciousMarkup(raw), {
        message: 'Catatan mengandung tag atau karakter yang tidak diizinkan.',
      })
      .transform((v) => sanitizeUserText(v, 160))
      .refine((v) => !containsUrlLikePattern(v), {
        message: 'Catatan tidak boleh memuat tautan atau URL.',
      }),
  })
  .refine((data) => data.fulfillmentMode === 'pickup' || data.address.length >= 3, {
    path: ['address'],
    message: 'Masukkan alamat atau kota tujuan pengiriman (3–160 karakter).',
  });

export const EduGroupTypeSchema = z.enum(['tk-paud', 'sd-mi', 'smp-sma', 'komunitas-umum'], {
  error: 'Pilih kategori rombongan kunjungan.',
});

export const EduBookingSchema = z.object({
  picName: z
    .string({ error: 'Masukkan nama penanggung jawab.' })
    .refine((raw) => !containsSuspiciousMarkup(raw), {
      message: 'Nama penanggung jawab mengandung karakter yang tidak diizinkan.',
    })
    .transform((v) => sanitizeUserText(v, 60))
    .refine((v) => v.length >= 2 && v.length <= 60, {
      message: 'Masukkan nama penanggung jawab (2–60 huruf).',
    })
    .refine((v) => PERSON_NAME_RE.test(v), {
      message: 'Nama penanggung jawab hanya boleh memuat huruf, spasi, titik, atau tanda hubung.',
    }),
  institutionName: z
    .string({ error: 'Masukkan nama sekolah atau komunitas.' })
    .refine((raw) => !containsSuspiciousMarkup(raw), {
      message: 'Nama instansi mengandung karakter yang tidak diizinkan.',
    })
    .transform((v) => sanitizeUserText(v, 80))
    .refine((v) => v.length >= 3 && v.length <= 80, {
      message: 'Masukkan nama sekolah atau komunitas (3–80 karakter).',
    })
    .refine((v) => INSTITUTION_NAME_RE.test(v), {
      message: 'Nama instansi mengandung karakter yang tidak diizinkan.',
    })
    .refine((v) => !containsUrlLikePattern(v), {
      message: 'Nama instansi tidak boleh memuat tautan.',
    }),
  groupType: EduGroupTypeSchema,
  participantCount: z.coerce
    .number({
      error: 'Masukkan perkiraan jumlah peserta dengan angka.',
    })
    .int('Jumlah peserta harus berupa angka bulat.')
    .min(10, 'Jumlah peserta wisata edukasi minimal 10 orang.')
    .max(300, 'Jumlah peserta maksimal 300 orang per sesi.'),
  visitDate: z
    .string({ error: 'Pilih rencana tanggal kunjungan.' })
    .transform((v) => sanitizeUserText(v, 10))
    .refine((v) => isValidFutureVisitDate(v), {
      message: 'Pilih rencana tanggal kunjungan antara besok (H+1) hingga 1 tahun ke depan.',
    }),
  notes: z
    .string()
    .optional()
    .default('')
    .refine((raw) => !containsSuspiciousMarkup(raw), {
      message: 'Catatan tambahan mengandung tag atau karakter yang tidak diizinkan.',
    })
    .transform((v) => sanitizeUserText(v, 200))
    .refine((v) => !containsUrlLikePattern(v), {
      message: 'Catatan tambahan tidak boleh memuat tautan atau URL.',
    }),
});

export type CartItemInput = z.infer<typeof CartItemSchema>;
export type FulfillmentMode = z.infer<typeof FulfillmentModeSchema>;
export type OrderBuilderInput = z.input<typeof OrderBuilderSchema>;
export type ValidatedOrderBuilder = z.infer<typeof OrderBuilderSchema>;
export type EduGroupType = z.infer<typeof EduGroupTypeSchema>;
export type EduBookingInput = z.input<typeof EduBookingSchema>;
export type ValidatedEduBooking = z.infer<typeof EduBookingSchema>;
