import { useRef, useState } from 'react';
import { PACKAGING_SPECS } from '@/data/story';
import { JourneySimulator } from './JourneySimulator';

const TABS = [
  { id: 'kemasan', label: 'Kemasan & Legalitas' },
  { id: 'panduan', label: 'Panduan Perjalanan & Saji' },
] as const;

const rowClass =
  'grid grid-cols-1 gap-1 border-b border-espresso/10 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6 md:py-5';

export function SpecTabs() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    // Two tabs: either arrow moves to the other one.
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next = 1 - active;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Informasi kemasan dan panduan"
        className="grid grid-cols-2 border-b border-espresso/10 sm:flex sm:gap-8"
      >
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            id={`spec-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-controls={`spec-panel-${tab.id}`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={handleKeyDown}
            className={`btn-press min-h-12 border-b-2 py-2 pr-3 text-left text-[15px] leading-snug sm:pr-0 ${
              index === active
                ? 'border-amber-cta font-semibold'
                : 'border-transparent font-medium text-bark hover:text-espresso'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Both panels share one grid cell, so switching never shifts the page. */}
      <div className="swap-stack">
        <dl
          id="spec-panel-kemasan"
          role="tabpanel"
          aria-labelledby="spec-tab-kemasan"
          tabIndex={active === 0 ? 0 : -1}
          data-active={active === 0}
          className="swap-panel"
        >
          {PACKAGING_SPECS.map((spec) => (
            <div key={spec.label} className={rowClass}>
              <dt className="text-sm text-bark">{spec.label}</dt>
              <dd className="text-[15px] leading-relaxed font-semibold">
                {spec.value}
                {'note' in spec && (
                  <span className="mt-1 block text-[13px] font-normal text-bark">{spec.note}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>

        <div
          id="spec-panel-panduan"
          role="tabpanel"
          aria-labelledby="spec-tab-panduan"
          data-active={active === 1}
          className="swap-panel"
        >
          <JourneySimulator />
        </div>
      </div>
    </div>
  );
}
