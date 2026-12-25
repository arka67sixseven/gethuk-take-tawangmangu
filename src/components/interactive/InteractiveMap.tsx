import { useState } from 'react';
import { ACCESS_POINTS, type AccessPointId } from '@/data/accessPoints';
import { getMediaSlot } from '@/data/media';
import { LocationMapSvg } from '@/components/ui/LocationMapSvg';

export function InteractiveMap() {
  const [selected, setSelected] = useState<AccessPointId>('gerai');

  return (
    <div>
      {/* Pins are a pointer shortcut; the numbered buttons below are the accessible controls. */}
      <div
        role="img"
        aria-label={getMediaSlot('location-map').alt}
        className="media-ratio-16-9 overflow-hidden rounded-md bg-cream"
      >
        <LocationMapSvg selected={selected} onSelect={setSelected} />
      </div>
      <p className="mt-2 text-[13px] text-bark">Peta ilustrasi, tidak berskala.</p>

      <div role="group" aria-label="Pilih titik akses" className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-5 md:mt-3">
        {ACCESS_POINTS.map((point, index) => (
          <button
            key={point.id}
            type="button"
            aria-label={point.label}
            aria-pressed={point.id === selected}
            onClick={() => setSelected(point.id)}
            className={`btn-press flex min-h-12 items-baseline gap-1.5 border-t-2 py-2.5 text-left text-[13px] leading-snug font-semibold sm:gap-2.5 sm:text-sm ${
              point.id === selected ? 'border-amber-cta' : 'border-espresso/10 text-bark hover:text-espresso'
            }`}
          >
            <span className="tabular-nums">{index + 1}</span>
            <span className="sm:hidden">{point.short}</span>
            <span className="hidden sm:inline">{point.label}</span>
          </button>
        ))}
      </div>

      <div aria-live="polite" data-testid="map-info" className="swap-stack border-t border-espresso/10 pt-3">
        {ACCESS_POINTS.map((point) => (
          <p
            key={point.id}
            data-active={point.id === selected}
            className="swap-panel max-w-[66ch] text-[15px] leading-relaxed"
          >
            {point.guidance}
          </p>
        ))}
      </div>
    </div>
  );
}
