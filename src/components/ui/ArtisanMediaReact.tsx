import { getMediaSlot, type MediaAspectRatio, type MediaSlotId } from '@/data/media';

const RATIO_CLASS: Record<MediaAspectRatio, string> = {
  '16/10': 'media-ratio-16-10',
  '16/9': 'media-ratio-16-9',
  '4/3': 'media-ratio-4-3',
};

export interface ArtisanMediaReactProps {
  readonly slotId: MediaSlotId;
  readonly className?: string;
  readonly priority?: boolean;
  readonly enableHoverZoom?: boolean;
  /** For repeats of a photo whose name is already written next to it. */
  readonly decorative?: boolean;
}

export function ArtisanMediaReact({
  slotId,
  className = '',
  priority = false,
  enableHoverZoom = false,
  decorative = false,
}: ArtisanMediaReactProps) {
  const slot = getMediaSlot(slotId);
  const frameClass = `relative w-full overflow-hidden bg-sand ${RATIO_CLASS[slot.aspectRatio]} ${className}`;

  return (
    <div className={frameClass}>
      <img
        src={slot.src}
        alt={decorative ? '' : slot.alt}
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
