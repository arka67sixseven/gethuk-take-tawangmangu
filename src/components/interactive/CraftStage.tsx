import { useState } from 'react';
import { CRAFT_STEPS } from '@/data/story';
import { ArtisanMediaReact } from '@/components/ui/ArtisanMediaReact';

export function CraftStage() {
  const [active, setActive] = useState(0);
  const step = CRAFT_STEPS[active]!;

  return (
    <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
      {/* Mobile: compact chapter selector */}
      <div role="group" aria-label="Pilih tahap proses" className="mb-5 grid grid-cols-3 lg:hidden">
        {CRAFT_STEPS.map((item, index) => (
          <button
            key={item.stepNumber}
            type="button"
            aria-pressed={index === active}
            aria-label={`Tahap ${item.stepNumber}: ${item.title}`}
            onClick={() => setActive(index)}
            className={`min-h-12 border-b-2 text-left font-display text-2xl font-semibold tabular-nums ${
              index === active ? 'border-turmeric text-turmeric' : 'border-cream/12 text-linen'
            }`}
          >
            {item.stepNumber}
          </button>
        ))}
      </div>

      {/* Desktop: chapters expand in place */}
      <ol className="hidden border-b border-cream/12 lg:col-span-5 lg:block">
        {CRAFT_STEPS.map((item, index) => {
          const isActive = index === active;
          const panelId = `craft-panel-${item.stepNumber}`;
          return (
            <li key={item.stepNumber} data-active={isActive} className="border-t border-cream/12">
              <h3>
                <button
                  type="button"
                  aria-expanded={isActive}
                  aria-controls={panelId}
                  onClick={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  className="flex w-full items-baseline gap-6 py-6 text-left"
                >
                  <span
                    className={`text-lg tabular-nums transition-colors ${isActive ? 'text-turmeric' : 'text-linen'}`}
                  >
                    {item.stepNumber}
                  </span>
                  <span
                    className={`text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] transition-colors ${
                      isActive ? 'text-cream' : 'text-linen hover:text-cream'
                    }`}
                  >
                    {item.title}
                  </span>
                </button>
              </h3>
              <div id={panelId} data-open={isActive} className="accordion-panel">
                <div className="accordion-panel-inner">
                  <p className="max-w-[46ch] pb-7 pl-12 text-[15px] leading-[1.65] text-linen">
                    {item.description}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <figure className="lg:col-span-7">
        <div className="media-ratio-4-3 relative overflow-hidden rounded-lg">
          {CRAFT_STEPS.map((item, index) => (
            <div
              key={item.stepNumber}
              data-active={index === active}
              aria-hidden={index !== active}
              className="stage-frame"
            >
              <ArtisanMediaReact slotId={item.mediaId} />
            </div>
          ))}
        </div>
        <figcaption className="type-label mt-4 flex justify-between gap-4 text-linen">
          <span>{step.caption}</span>
          <span className="shrink-0 text-turmeric">{step.stepNumber} / 03</span>
        </figcaption>
      </figure>

      <div aria-live="polite" className="mt-6 min-h-44 sm:min-h-32 lg:hidden">
        <h3 className="text-2xl font-semibold tracking-[-0.02em]">{step.title}</h3>
        <p className="type-body mt-2 text-linen">{step.description}</p>
      </div>
    </div>
  );
}
