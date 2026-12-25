import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/data/siteConfig';
import { getStoreStatus } from '@/lib/format';

export function StoreStatus() {
  // The page is prerendered, so the clock is only read in the visitor's browser.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const status = now && getStoreStatus(now);
  const dotClass = !status ? 'bg-control' : status.isOpen ? 'bg-[#2F8F57]' : 'bg-turmeric';

  return (
    <p data-testid="store-status" className="flex items-center gap-2.5 text-[15px] font-semibold tabular-nums">
      <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClass}`} />
      {status ? status.label : SITE_CONFIG.location.hoursDisplay}
    </p>
  );
}
