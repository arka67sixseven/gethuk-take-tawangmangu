import { useState } from 'react';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '@/data/faq';

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <div className="border-b border-espresso/10">
      {FAQ_ITEMS.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-button-${item.id}`;

        return (
          <div key={item.id} className="border-t border-espresso/10">
            <h3 className="font-sans">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-h-12 w-full items-center justify-between gap-6 py-3.5 text-left text-base leading-snug font-semibold hover:text-amber-hover md:py-4 md:text-lg"
              >
                <span>{item.question}</span>
                <Plus
                  className={`h-5 w-5 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
                  strokeWidth={1.5}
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
                <p className="max-w-[72ch] pb-4 text-[15px] leading-[1.65] text-bark">{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
