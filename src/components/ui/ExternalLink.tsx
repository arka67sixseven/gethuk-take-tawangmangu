import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { assertSafeHttpsUrl } from '@/lib/sanitize';

export interface ExternalLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel'> {
  readonly href: string;
  readonly children: ReactNode;
}

export function ExternalLink({ href, children, ...rest }: ExternalLinkProps) {
  const safeHref = assertSafeHttpsUrl(href);
  return (
    <a href={safeHref} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}
