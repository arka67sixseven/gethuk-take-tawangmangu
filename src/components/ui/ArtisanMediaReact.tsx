import { getMediaSlot, type MediaAspectRatio, type MediaPalette, type MediaSlotId } from '@/data/media';
import { ArtisanMediaMotifSvg } from './ArtisanMediaSvg';

const RATIO_CLASS: Record<MediaAspectRatio, string> = {
  '16/10': 'media-ratio-16-10',
  '16/9': 'media-ratio-16-9',
  '4/3': 'media-ratio-4-3',
};

const PALETTE_CLASS: Record<MediaPalette, string> = {
  amber: 'media-palette-amber',
  lawu: 'media-palette-lawu',
  turmeric: 'media-palette-turmeric',
  espresso: 'media-palette-espresso',
  sand: 'media-palette-sand',
};

export interface ArtisanMediaReactProps {
  readonly slotId: MediaSlotId;
  readonly className?: string;
  readonly priority?: boolean;
  readonly compactBadge?: boolean;
  readonly enableHoverZoom?: boolean;
}

export function ArtisanMediaReact({
  slotId,
  className = '',
  priority = false,
  compactBadge = false,
  enableHoverZoom = false,
}: ArtisanMediaReactProps) {
  const slot = getMediaSlot(slotId);
  const ratioClass = RATIO_CLASS[slot.aspectRatio];
  const paletteClass = PALETTE_CLASS[slot.palette];
  const isDark = slot.palette === 'espresso';

  if (slot.src) {
    return (
      <div className={`relative w-full overflow-hidden bg-sand ${ratioClass} ${className}`}>
        <img
          src={slot.src}
          alt={slot.alt}
          width={slot.width}
          height={slot.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          className={`h-full w-full object-cover ${enableHoverZoom ? 'artisan-media-zoom' : ''}`}
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={slot.alt}
      className={`relative w-full overflow-hidden border border-hairline/70 ${ratioClass} ${paletteClass} ${className}`}
    >
      <div className={`h-full w-full ${enableHoverZoom ? 'artisan-media-zoom' : ''}`}>
        <ArtisanMediaMotifSvg motif={slot.motif} palette={slot.palette} />
      </div>

      {/* Subtle top-left locked slot indicator for easy real-photo replacement */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-2 left-2 inline-flex max-w-[calc(100%-1rem)] items-center truncate rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-tight md:top-3 md:left-3 md:px-2 md:text-[11px] ${
          isDark
            ? 'border-linen/25 bg-espresso/85 text-cream'
            : 'border-espresso/15 bg-paper/90 text-espresso'
        }`}
      >
        {slot.slotBadge}
      </span>

      {/* Art-directed quiet caption strip (omitted on map which has native labels) */}
      {slot.motif !== 'map' && !compactBadge && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 px-3 py-2 md:px-3.5 md:py-2.5 ${
            isDark
              ? 'bg-gradient-to-t from-espresso/95 via-espresso/70 to-transparent text-cream'
              : 'bg-gradient-to-t from-espresso/80 via-espresso/45 to-transparent text-cream'
          }`}
        >
          <p className="font-display text-xs font-semibold leading-snug text-cream md:text-sm">
            {slot.visualTitle}
          </p>
        </div>
      )}
    </div>
  );
}
