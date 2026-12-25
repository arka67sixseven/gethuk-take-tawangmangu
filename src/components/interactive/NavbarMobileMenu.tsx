import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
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
        className="-mr-2.5 inline-flex h-11 w-11 items-center justify-center hover:text-amber-hover"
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
          className="animate-rise absolute inset-x-0 top-full border-y border-espresso/10 bg-cream px-4 pb-6 sm:px-6"
        >
          <nav aria-label="Navigasi seluler" className="flex flex-col divide-y divide-espresso/10">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-14 items-center font-display text-2xl font-semibold tracking-[-0.015em] hover:text-amber-hover"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-5">
              <ExternalLink
                href={EXTERNAL_LINKS.whatsappBase}
                className="btn-quiet btn-press w-full"
              >
                <span>WhatsApp ({SITE_CONFIG.contact.whatsappDisplay})</span>
              </ExternalLink>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
