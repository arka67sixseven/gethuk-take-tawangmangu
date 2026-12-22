import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '@/data/faq';

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <div className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-paper shadow-artisan-card">
      {FAQ_ITEMS.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-button-${item.id}`;

        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left font-sans text-sm font-semibold text-espresso transition-colors hover:bg-sand/55 focus-visible:outline-offset-[-2px] md:min-h-14 md:gap-4 md:px-5 md:py-4 md:text-base"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-4.5 w-4.5 shrink-0 text-amber-cta transition-transform duration-200 md:h-5 md:w-5 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              data-open={isOpen}
              className="accordion-panel"
            >
              <div className="accordion-panel-inner">
                <p className="px-4 pb-4 text-xs leading-relaxed text-bark md:px-5 md:pb-5 md:text-sm">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
