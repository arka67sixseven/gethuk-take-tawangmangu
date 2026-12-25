import { useEffect, useRef, useState } from 'react';
import { EDU_TOUR_CONTENT, getSessionEstimate, PARTICIPANT_CHIPS } from '@/data/eduTour';
import { SITE_CONFIG } from '@/data/siteConfig';
import { getVisitDateBounds } from '@/lib/format';
import type { EduGroupType } from '@/lib/validation';
import { sanitizeUserText } from '@/lib/sanitize';
import { buildEduWhatsAppResult, composeEduMessage } from '@/lib/whatsapp';
import { ChevronDown } from 'lucide-react';
import { ExternalLink } from '@/components/ui/ExternalLink';

export function EduTourForm() {
  // The page is prerendered, so "tomorrow" is only known once mounted in the visitor's browser.
  const [dateBounds, setDateBounds] = useState({ minDate: '', maxDate: '' });

  // Strictly ephemeral form state (zero PII written to browser storage)
  const [picName, setPicName] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [groupType, setGroupType] = useState<EduGroupType>('sd-mi');
  const [participantCount, setParticipantCount] = useState('35');
  const [visitDate, setVisitDate] = useState('');
  const [notes, setNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [preparedInquiry, setPreparedInquiry] = useState<{
    readonly url: string;
    readonly message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  // Null until mounted: CSS alone then folds the preview on phones and opens it on wider screens.
  const [isNoteOpen, setIsNoteOpen] = useState<boolean | null>(null);

  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bounds = getVisitDateBounds();
    setDateBounds(bounds);
    setVisitDate((current) => current || bounds.minDate);
    setIsNoteOpen(window.matchMedia('(min-width: 48rem)').matches);
  }, []);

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

    // If a popup blocker stops this, the note still offers a direct link and a copy button.
    window.open(result.url, '_blank', 'noopener,noreferrer');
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

  const previewMessage = composeEduMessage({
    picName: sanitizeUserText(picName, 60),
    institutionName: sanitizeUserText(institutionName, 80),
    groupType,
    participantCount: Number(participantCount) || '',
    visitDate,
    notes: sanitizeUserText(notes, 200),
  });

  const sessionEstimate = getSessionEstimate(Number(participantCount));

  const errorFor = (field: string, id: string) =>
    fieldErrors[field] && (
      <p id={id} className="mt-1.5 text-[13px] font-medium text-crimson">
        {fieldErrors[field]}
      </p>
    );

  return (
    <div className="grid grid-cols-1 gap-6 md:gap-12 lg:grid-cols-12 lg:gap-16">
      <form onSubmit={handleSubmit} noValidate className="lg:col-span-7">
        <h3 className="text-2xl font-semibold tracking-[-0.02em] md:text-3xl">Ajukan jadwal kunjungan</h3>

        {formError && (
          <div
            ref={errorSummaryRef}
            tabIndex={-1}
            role="alert"
            className="mt-5 border-l-2 border-crimson pl-3 text-sm font-medium text-crimson"
          >
            {formError}
          </div>
        )}

        <fieldset className="mt-5 md:mt-7">
          <legend className="text-sm font-semibold">Jenjang rombongan</legend>
          <div className="mt-2.5 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-control bg-control sm:grid-cols-4">
            {EDU_TOUR_CONTENT.groupTypeOptions.map((option) => (
              <label key={option.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="groupType"
                  value={option.value}
                  checked={groupType === option.value}
                  onChange={() => setGroupType(option.value)}
                  className="peer sr-only"
                />
                <span className="flex min-h-12 items-center justify-center bg-sand px-2 text-sm font-semibold transition-colors peer-checked:bg-lawu peer-checked:text-cream peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-4 peer-focus-visible:outline-turmeric hover:bg-cream">
                  {option.short}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-8 md:mt-8 md:gap-y-7">
          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="edu-institution" className="text-sm font-semibold">
              Nama Sekolah / Komunitas <span className="text-crimson">*</span>
            </label>
            <input
              id="edu-institution"
              name="institutionName"
              type="text"
              required
              maxLength={80}
              autoComplete="organization"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              placeholder="SD Negeri 01 Karanganyar"
              aria-invalid={Boolean(fieldErrors.institutionName)}
              aria-describedby={fieldErrors.institutionName ? 'edu-inst-error' : undefined}
              className="field-line"
            />
            {errorFor('institutionName', 'edu-inst-error')}
          </div>

          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="edu-pic-name" className="text-sm font-semibold">
              Nama Penanggung Jawab <span className="text-crimson">*</span>
            </label>
            <input
              id="edu-pic-name"
              name="picName"
              type="text"
              required
              maxLength={60}
              autoComplete="name"
              value={picName}
              onChange={(e) => setPicName(e.target.value)}
              placeholder="Ibu Siti Aminah"
              aria-invalid={Boolean(fieldErrors.picName)}
              aria-describedby={fieldErrors.picName ? 'edu-pic-error' : undefined}
              className="field-line"
            />
            {errorFor('picName', 'edu-pic-error')}
          </div>

          <div className="min-w-0">
            <label htmlFor="edu-participants" className="text-sm font-semibold">
              Peserta (10–300) <span className="text-crimson">*</span>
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
              className="field-line tabular-nums"
            />
            {errorFor('participantCount', 'edu-count-error')}
          </div>

          <div className="min-w-0">
            <label htmlFor="edu-visit-date" className="text-sm font-semibold">
              Tanggal Kunjungan <span className="text-crimson">*</span>
            </label>
            <input
              id="edu-visit-date"
              name="visitDate"
              type="date"
              required
              min={dateBounds.minDate}
              max={dateBounds.maxDate}
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              aria-invalid={Boolean(fieldErrors.visitDate)}
              aria-describedby={fieldErrors.visitDate ? 'edu-date-error' : undefined}
              className="field-line tabular-nums"
            />
            {errorFor('visitDate', 'edu-date-error')}
          </div>

          <div role="group" aria-label="Pilih cepat jumlah peserta" className="col-span-2 flex gap-2 sm:col-span-1">
            {PARTICIPANT_CHIPS.map((chip) => {
              const isActive =
                chip.value === 100 ? Number(participantCount) >= 100 : Number(participantCount) === chip.value;
              return (
                <button
                  key={chip.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setParticipantCount(String(chip.value))}
                  className={`btn-press min-h-11 flex-1 rounded-sm border text-sm font-semibold tabular-nums ${
                    isActive ? 'border-lawu bg-lawu text-cream' : 'border-control hover:border-espresso hover:bg-cream'
                  }`}
                >
                  {chip.label}
                  <span className="sr-only"> peserta</span>
                </button>
              );
            })}
          </div>

          <div className="col-span-2">
            <label htmlFor="edu-notes" className="text-sm font-semibold">
              Catatan Khusus <span className="font-normal text-bark">(opsional)</span>
            </label>
            <textarea
              id="edu-notes"
              name="notes"
              rows={2}
              maxLength={200}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tiba pukul 09.00 WIB dengan 1 bus, mohon info paket oleh-oleh siswa"
              aria-invalid={Boolean(fieldErrors.notes)}
              aria-describedby={fieldErrors.notes ? 'edu-notes-error' : 'edu-notes-hint'}
              className="field-line"
            />
            {errorFor('notes', 'edu-notes-error') || (
              <p id="edu-notes-hint" className="mt-1.5 text-[13px] text-bark">
                Isian hanya dipakai untuk menyusun pesan WhatsApp dan tidak disimpan di browser.
              </p>
            )}
          </div>
        </div>

        <button type="submit" className="btn-primary btn-press mt-6 w-full sm:w-auto md:mt-8">
          Kirim Reservasi via WhatsApp
        </button>
      </form>

      {/* Dispatch note: the exact text WhatsApp will open with */}
      <aside aria-label="Pratinjau pesan reservasi" className="lg:col-span-5">
        <div className="bg-cream lg:sticky lg:top-24">
          <button
            type="button"
            aria-expanded={isNoteOpen ?? false}
            aria-controls="edu-note"
            onClick={() => setIsNoteOpen((open) => !open)}
            className="btn-press flex min-h-12 w-full items-center justify-between gap-4 px-4 text-left text-sm font-semibold hover:text-amber-hover md:px-6 lg:hidden"
          >
            {isNoteOpen ? 'Tutup Pratinjau Pesan WhatsApp' : 'Lihat Pratinjau Pesan WhatsApp'}
            <ChevronDown
              className={`h-5 w-5 shrink-0 transition-transform duration-300 ${isNoteOpen ? 'rotate-180' : ''}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
          <div
            id="edu-note"
            className={isNoteOpen === null ? 'hidden md:block' : isNoteOpen ? 'block' : 'hidden lg:block'}
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-control px-4 py-3 md:px-6 md:py-4 text-[13px]">
              <span className="font-semibold">Pesan yang akan terkirim</span>
              <span className="text-bark tabular-nums">{SITE_CONFIG.contact.whatsappDisplay}</span>
            </div>
            <p
              data-testid="edu-preview"
              className="px-4 py-4 md:px-6 md:py-6 text-[15px] leading-[1.7] break-words whitespace-pre-wrap tabular-nums"
            >
              {previewMessage}
            </p>
          </div>
          <div aria-live="polite" className="border-t border-dashed border-control px-4 py-3 md:px-6 md:py-4 text-sm">
            <p data-testid="edu-estimate" className="font-semibold tabular-nums">
              {sessionEstimate ? `Estimasi sesi: ${sessionEstimate}` : 'Isi 10–300 peserta untuk melihat estimasi sesi.'}
            </p>
            <p className="mt-1 text-[13px] text-bark">Perkiraan, dikonfirmasi tim. Baris ini tidak ikut terkirim.</p>
          </div>
          {preparedInquiry && (
            <div role="status" className="border-t border-dashed border-control px-4 py-3 md:px-6 md:py-4 text-sm">
              <p>Pesan siap dikirim. Jika WhatsApp tidak terbuka otomatis:</p>
              <div className="mt-1 flex flex-wrap gap-x-6">
                <ExternalLink href={preparedInquiry.url} className="link-line text-amber-hover">
                  Buka WhatsApp Sekarang
                </ExternalLink>
                <button type="button" onClick={handleCopyMessage} className="link-line">
                  {copied ? 'Pesan Tersalin ✓' : 'Salin Teks Pesan'}
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
