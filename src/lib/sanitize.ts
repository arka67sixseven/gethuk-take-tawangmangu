/**
 * Canonical input sanitization utilities following docs/SECURITY_SPEC.md.
 * Prevents control-character smuggling, BiDi spoofing, HTML/script payloads,
 * and phishing link injection in WhatsApp templates.
 */

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F-\u009F]/g;
const BIDI_AND_INVISIBLE_RE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
const ANGLE_BRACKETS_RE = /[<>]/g;
const COLLAPSE_SPACE_RE = /\s+/g;

const URL_LIKE_PATTERN_RE =
  /(?:https?:\/\/|\/\/[a-z0-9.-]+|www\.|wa\.me\/|t\.me\/|bit\.ly\/|tinyurl\.com|s\.id\/|linktr\.ee\/|youtu\.be\/|javascript:|vbscript:|data:|file:|ftp:|mailto:|[a-z0-9-]+\.(?:com|net|org|id|xyz|io|co|me|ly|gg|app)\/)/i;

const SUSPICIOUS_MARKUP_RE =
  /(?:<\s*\/?\s*[a-z!]|>|\bon(?:error|load|click|mouseover|focus)\s*=|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html)/i;

export function sanitizeUserText(raw: string, maxLen: number): string {
  const normalized = raw.normalize('NFKC');
  const stripped = normalized
    .replace(CONTROL_CHARS_RE, ' ')
    .replace(BIDI_AND_INVISIBLE_RE, '')
    .replace(ANGLE_BRACKETS_RE, '')
    .replace(COLLAPSE_SPACE_RE, ' ')
    .trim();

  if (maxLen <= 0) return '';
  return stripped.slice(0, maxLen);
}

export function containsUrlLikePattern(text: string): boolean {
  return URL_LIKE_PATTERN_RE.test(text);
}

export function containsSuspiciousMarkup(raw: string): boolean {
  return SUSPICIOUS_MARKUP_RE.test(raw.normalize('NFKC'));
}

export function assertSafeHttpsUrl(href: string): string {
  const parsed = new URL(href);
  if (parsed.protocol !== 'https:') {
    throw new Error(`Blocked non-HTTPS external URL: ${parsed.protocol}`);
  }
  return parsed.toString();
}
