import { useState } from 'react';
import { EDU_TOUR_CONTENT } from '@/data/eduTour';
import { ArtisanMediaReact } from '@/components/ui/ArtisanMediaReact';

const FRAME_CLASS = ['md:col-span-6', 'md:col-span-3 md:mt-24', 'md:col-span-3 md:mt-10'];

export function EduGallery() {
  const [active, setActive] = useState(0);

  return (
    <div>
      <ul
        aria-label="Tahap kegiatan"
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-12 md:items-start md:gap-6 md:overflow-visible md:px-0"
      >
        {EDU_TOUR_CONTENT.gallery.map((item, index) => (
          <li
            key={item.mediaId}
            className={`w-[80vw] max-w-sm shrink-0 snap-start md:w-auto md:max-w-none ${FRAME_CLASS[index]}`}
          >
            <button
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className="btn-press group block w-full text-left focus-visible:-outline-offset-2 md:focus-visible:outline-offset-4"
            >
              <ArtisanMediaReact slotId={item.mediaId} enableHoverZoom className="rounded-md" />
              <span
                className={`mt-3 flex min-h-11 items-center border-t-2 pt-1 text-[15px] font-semibold tabular-nums transition-colors ${
                  index === active ? 'border-amber-cta' : 'border-espresso/10 group-hover:border-control'
                }`}
              >
                {item.label}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div aria-live="polite" data-testid="edu-stage" className="swap-stack mt-6 border-y border-espresso/10 md:mt-8">
        {EDU_TOUR_CONTENT.gallery.map((item, index) => (
          <dl
            key={item.mediaId}
            data-active={index === active}
            className="swap-panel grid grid-cols-1 gap-x-10 gap-y-4 py-5 text-[15px] leading-relaxed md:grid-cols-[1fr_2fr_1.4fr]"
          >
            <div>
              <dt className="text-sm text-bark">Durasi sesi</dt>
              <dd className="font-semibold tabular-nums">{item.duration}</dd>
            </div>
            <div>
              <dt className="text-sm text-bark">Aktivitas utama</dt>
              <dd>{item.description}</dd>
            </div>
            <div>
              <dt className="text-sm text-bark">Pendampingan</dt>
              <dd>{item.guidance}</dd>
            </div>
          </dl>
        ))}
      </div>
      <p className="mt-3 text-[13px] text-bark">Durasi adalah perkiraan, dikonfirmasi tim saat penjadwalan.</p>
    </div>
  );
}
