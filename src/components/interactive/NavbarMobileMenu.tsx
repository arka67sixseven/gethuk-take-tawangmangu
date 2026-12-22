import { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { EXTERNAL_LINKS, NAV_LINKS, SITE_CONFIG } from '@/data/siteConfig';
import { ExternalLink } from '@/components/ui/ExternalLink';

export function NavbarMobileMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
        className="btn-press inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-control/60 bg-paper text-espresso hover:bg-sand"
      >
        {open ? (
          <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          id="mobile-nav-panel"
          className="animate-modal absolute inset-x-0 top-full border-b border-hairline bg-cream px-4 py-4 shadow-artisan-card"
        >
          <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-[10px] px-3 text-base font-medium text-espresso hover:bg-sand"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 border-t border-hairline pt-3">
              <ExternalLink
                href={EXTERNAL_LINKS.whatsappBase}
                className="btn-press flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-lawu px-4 py-2.5 text-sm font-semibold text-white hover:bg-lawu-hover"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>WhatsApp ({SITE_CONFIG.contact.whatsappDisplay})</span>
              </ExternalLink>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
