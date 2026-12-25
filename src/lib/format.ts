import { SITE_CONFIG } from '@/data/siteConfig';

const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatIdr(amount: number): string {
  return idrFormatter.format(Math.max(0, Math.round(amount)));
}

export function formatIsoDateUtc(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getVisitDateBounds(referenceDate: Date = new Date()): {
  readonly minDate: string;
  readonly maxDate: string;
} {
  const todayUtc = new Date(
    Date.UTC(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
  );
  const min = new Date(todayUtc);
  min.setUTCDate(min.getUTCDate() + 1);

  const max = new Date(todayUtc);
  max.setUTCDate(max.getUTCDate() + 365);

  return {
    minDate: formatIsoDateUtc(min),
    maxDate: formatIsoDateUtc(max),
  };
}

export function formatIndonesianDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day) return isoDate;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(date.getTime())) return isoDate;
  return dateFormatter.format(date);
}

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Asia/Jakarta is UTC+7 all year, so a fixed offset is exact. */
export function getStoreStatus(now: Date): { readonly isOpen: boolean; readonly label: string } {
  const { openHour, closeHour } = SITE_CONFIG.location;
  const hour = new Date(now.getTime() + WIB_OFFSET_MS).getUTCHours();
  const clock = (h: number) => `${String(h).padStart(2, '0')}.00 WIB`;

  if (hour >= openHour && hour < closeHour) {
    return { isOpen: true, label: `Buka Sekarang · Tutup ${clock(closeHour)}` };
  }
  const day = hour < openHour ? 'Hari Ini' : 'Besok';
  return { isOpen: false, label: `Tutup · Buka ${day} ${clock(openHour)}` };
}
