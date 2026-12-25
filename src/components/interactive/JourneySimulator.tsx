import { useState } from 'react';
import { JOURNEY_MODES, type JourneyModeId } from '@/data/story';

export function JourneySimulator() {
  const [activeId, setActiveId] = useState<JourneyModeId>('langsung');

  return (
    <div className="pt-5">
      <div role="group" aria-label="Pilih rencana perjalanan" className="grid grid-cols-2 gap-2">
        {JOURNEY_MODES.map((mode) => {
          const isActive = mode.id === activeId;
          return (
            <button
              key={mode.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveId(mode.id)}
              className={`btn-press min-h-14 rounded-sm border px-3 py-2 text-left text-sm leading-snug ${
                isActive ? 'border-lawu bg-lawu text-cream' : 'border-control hover:border-espresso hover:bg-sand'
              }`}
            >
              <span className="block font-semibold">{mode.label}</span>
              <span className={`block text-[13px] ${isActive ? 'text-linen' : 'text-bark'}`}>{mode.hint}</span>
            </button>
          );
        })}
      </div>

      <div data-mode={activeId} aria-live="polite" className="swap-stack mt-3">
        {JOURNEY_MODES.map((mode) => (
          <dl key={mode.id} data-active={mode.id === activeId} className="swap-panel">
            {mode.advice.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-1 gap-0.5 border-b border-espresso/10 py-3.5 sm:grid-cols-[9rem_1fr] sm:gap-6"
              >
                <dt className="text-sm text-bark">{row.label}</dt>
                <dd className="text-[15px] leading-relaxed first-of-type:font-semibold">{row.value}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
    </div>
  );
}
