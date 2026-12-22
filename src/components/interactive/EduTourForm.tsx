import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Check, Copy, ExternalLink as ExternalIcon, MessageCircle, Users } from 'lucide-react';
import { EDU_TOUR_CONTENT } from '@/data/eduTour';
import { getVisitDateBounds } from '@/lib/format';
import type { EduGroupType } from '@/lib/validation';
import { buildEduWhatsAppResult } from '@/lib/whatsapp';
import { ExternalLink } from '@/components/ui/ExternalLink';

export function EduTourForm() {
  const { minDate, maxDate } = useMemo(() => getVisitDateBounds(), []);

  // Strictly ephemeral form state (zero PII written to browser storage)
  const [picName, setPicName] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [groupType, setGroupType] = useState<EduGroupType>('sd-mi');
  const [participantCount, setParticipantCount] = useState('35');
  const [visitDate, setVisitDate] = useState(minDate);
  const [notes, setNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [preparedInquiry, setPreparedInquiry] = useState<{
    readonly url: string;
    readonly message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPreparedInquiry(null);
  }, [picName, institutionName, groupType, participantCount, visitDate, notes]);

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = buildEduWhatsAppResult({
      picName,
      institutionName,
      groupType,
      participantCount: Number(participantCount),
      visitDate,
      notes,
    });

    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      setFormError(result.formError);
      setPreparedInquiry(null);
      window.setTimeout(() => {
        errorSummaryRef.current?.focus();
      }, 10);
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setPreparedInquiry({ url: result.url, message: result.message });

    const popup = window.open(result.url, '_blank', 'noopener,noreferrer');
    if (!popup) {
      // Prepared card below always provides a direct clickable link & copy button as fallback
    }
  };

  const handleCopyMessage = async () => {
    if (!preparedInquiry) return;
    try {
      await navigator.clipboard.writeText(preparedInquiry.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-2xl border border-hairline bg-paper p-4 shadow-artisan-card sm:p-5 md:p-7">
      <div className="border-b border-hairline pb-3 md:pb-4">
        <p className="text-[11px] font-bold tracking-wider text-lawu uppercase md:text-xs">
          Formulir Reservasi Rombongan
        </p>
        <h3 className="mt-1 font-display text-xl font-semibold text-espresso md:text-2xl">
          Ajukan Jadwal Wisata Edukasi
        </h3>
        <p className="mt-1 text-xs text-bark md:text-sm">
          Isi rincian singkat kunjungan Anda untuk menyiapkan pesan reservasi resmi ke WhatsApp tim Gethuk Take.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3 md:mt-5 md:space-y-4">
        {formError && (
          <div
            ref={errorSummaryRef}
            tabIndex={-1}
            role="alert"
            className="rounded-xl border border-crimson/40 bg-crimson/5 px-4 py-3 text-sm font-medium text-crimson"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4">
          <div>
            <label htmlFor="edu-pic-name" className="block text-xs font-semibold text-espresso">
              Nama Penanggung Jawab (PIC) <span className="text-crimson">*</span>
            </label>
            <input
              id="edu-pic-name"
              name="picName"
              type="text"
              required
              maxLength={60}
              value={picName}
              onChange={(e) => setPicName(e.target.value)}
              placeholder="Contoh: Ibu Siti Aminah"
              aria-invalid={Boolean(fieldErrors.picName)}
              aria-describedby={fieldErrors.picName ? 'edu-pic-error' : undefined}
              className={`mt-1.5 min-h-11 w-full rounded-[10px] border bg-cream/40 px-3.5 py-2 text-sm text-espresso placeholder:text-bark/85 ${
                fieldErrors.picName ? 'border-crimson' : 'border-control'
              }`}
            />
            {fieldErrors.picName && (
              <p id="edu-pic-error" className="mt-1 text-xs font-medium text-crimson">
                {fieldErrors.picName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="edu-institution" className="block text-xs font-semibold text-espresso">
              Nama Sekolah / Komunitas <span className="text-crimson">*</span>
            </label>
            <input
              id="edu-institution"
              name="institutionName"
              type="text"
              required
              maxLength={80}
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder="Contoh: SD Negeri 01 Karanganyar"
              aria-invalid={Boolean(fieldErrors.institutionName)}
              aria-describedby={fieldErrors.institutionName ? 'edu-inst-error' : undefined}
              className={`mt-1.5 min-h-11 w-full rounded-[10px] border bg-cream/40 px-3.5 py-2 text-sm text-espresso placeholder:text-bark/85 ${
                fieldErrors.institutionName ? 'border-crimson' : 'border-control'
              }`}
            />
            {fieldErrors.institutionName && (
              <p id="edu-inst-error" className="mt-1 text-xs font-medium text-crimson">
                {fieldErrors.institutionName}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          <div className="col-span-2 md:col-span-1">
            <label htmlFor="edu-group-type" className="block text-xs font-semibold text-espresso">
              Kategori Rombongan <span className="text-crimson">*</span>
            </label>
            <select
              id="edu-group-type"
              name="groupType"
              value={groupType}
              onChange={(e) => setGroupType(e.target.value as EduGroupType)}
              className="mt-1.5 min-h-11 w-full rounded-[10px] border border-control bg-cream/40 px-3 py-2 text-sm text-espresso"
            >
              {EDU_TOUR_CONTENT.groupTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="edu-participants" className="flex items-center gap-1 text-xs font-semibold text-espresso">
              <Users className="h-3.5 w-3.5 shrink-0 text-lawu" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate">Peserta (10–300) <span className="text-crimson">*</span></span>
            </label>
            <input
              id="edu-participants"
              name="participantCount"
              type="number"
              inputMode="numeric"
              required
              min={10}
              max={300}
              value={participantCount}
              onChange={(e) => setParticipantCount(e.target.value)}
              aria-invalid={Boolean(fieldErrors.participantCount)}
              aria-describedby={fieldErrors.participantCount ? 'edu-count-error' : undefined}
              className={`mt-1.5 min-h-11 w-full rounded-[10px] border bg-cream/40 px-3.5 py-2 font-mono text-sm text-espresso tabular-nums ${
                fieldErrors.participantCount ? 'border-crimson' : 'border-control'
              }`}
            />
            {fieldErrors.participantCount && (
              <p id="edu-count-error" className="mt-1 text-xs font-medium text-crimson">
                {fieldErrors.participantCount}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="edu-visit-date" className="flex items-center gap-1 text-xs font-semibold text-espresso">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-lawu" strokeWidth={1.75} aria-hidden="true" />
              <span className="truncate">Tanggal <span className="hidden md:inline">Kunjungan</span> <span className="text-crimson">*</span></span>
            </label>
            <input
              id="edu-visit-date"
              name="visitDate"
              type="date"
              required
              min={minDate}
              max={maxDate}
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              aria-invalid={Boolean(fieldErrors.visitDate)}
              aria-describedby={fieldErrors.visitDate ? 'edu-date-error' : undefined}
              className={`mt-1.5 min-h-11 w-full rounded-[10px] border bg-cream/40 px-3 py-2 font-mono text-sm text-espresso ${
                fieldErrors.visitDate ? 'border-crimson' : 'border-control'
              }`}
            />
            {fieldErrors.visitDate && (
              <p id="edu-date-error" className="mt-1 text-xs font-medium text-crimson">
                {fieldErrors.visitDate}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="edu-notes" className="block text-xs font-semibold text-espresso">
            Catatan Khusus <span className="font-normal text-bark">(Opsional — jam tiba, kebutuhan paket snack/makan)</span>
          </label>
          <textarea
            id="edu-notes"
            name="notes"
            rows={2}
            maxLength={200}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: Rombongan tiba pukul 09.00 WIB dengan 1 bus medium, mohon info paket oleh-oleh untuk siswa."
            aria-invalid={Boolean(fieldErrors.notes)}
            aria-describedby={fieldErrors.notes ? 'edu-notes-error' : 'edu-notes-hint'}
            className={`mt-1.5 w-full rounded-[10px] border bg-cream/40 px-3.5 py-2 text-sm text-espresso placeholder:text-bark/85 ${
              fieldErrors.notes ? 'border-crimson' : 'border-control'
            }`}
          />
          {fieldErrors.notes ? (
            <p id="edu-notes-error" className="mt-1 text-xs font-medium text-crimson">
              {fieldErrors.notes}
            </p>
          ) : (
            <p id="edu-notes-hint" className="mt-1 text-xs text-bark">
              Data formulir hanya digunakan untuk menyusun pesan WhatsApp Anda dan tidak disimpan di browser.
            </p>
          )}
        </div>

        <button
          type="submit"
          className="btn-press flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-lawu px-5 py-3 text-sm font-semibold text-white hover:bg-lawu-hover"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Kirim Permintaan Jadwal via WhatsApp</span>
        </button>
      </form>

      {/* Prepared Inquiry Preview + Direct Fallback */}
      {preparedInquiry && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 rounded-xl border border-lawu/35 bg-lawu/5 p-4"
        >
          <p className="text-xs font-bold tracking-wider text-lawu uppercase">
            Pesan Reservasi Siap Dikirim
          </p>
          <pre className="mt-2 whitespace-pre-wrap rounded-lg border border-hairline bg-paper p-3 font-sans text-xs leading-relaxed text-espresso">
            {preparedInquiry.message}
          </pre>
          <div className="mt-3 flex flex-wrap gap-2">
            <ExternalLink
              href={preparedInquiry.url}
              className="btn-press inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-lawu px-4 py-2 text-xs font-semibold text-white hover:bg-lawu-hover"
            >
              <ExternalIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Buka WhatsApp Sekarang</span>
            </ExternalLink>
            <button
              type="button"
              onClick={handleCopyMessage}
              className="btn-press inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-control/60 bg-paper px-4 py-2 text-xs font-semibold text-espresso hover:bg-sand"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-lawu" strokeWidth={2} aria-hidden="true" />
                  <span>Pesan Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Salin Teks Pesan</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
