import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const DIST_HTML_PATH = path.join(ROOT_DIR, 'dist', 'index.html');
const PUBLIC_HEADERS_PATH = path.join(ROOT_DIR, 'public', '_headers');
const DIST_HEADERS_PATH = path.join(ROOT_DIR, 'dist', '_headers');
const VERCEL_JSON_PATH = path.join(ROOT_DIR, 'vercel.json');

const ALLOWED_ASTRO_STYLE_RE = /^astro-island,astro-slot,astro-static-slot\{display:contents\}$/;
const ALLOWED_ASTRO_SCRIPT_RE = /(?:self\.Astro|customElements\.define\(["']astro-island["'])/;

function sha256Directive(content) {
  const digest = crypto.createHash('sha256').update(content, 'utf8').digest('base64');
  return `'sha256-${digest}'`;
}

function main() {
  if (!fs.existsSync(DIST_HTML_PATH)) {
    console.error(`[sync-csp-hashes] Missing built HTML at ${DIST_HTML_PATH}. Run astro build first.`);
    process.exit(1);
  }

  const html = fs.readFileSync(DIST_HTML_PATH, 'utf8');

  // 1. Fail immediately if any forbidden inline style="" attribute exists
  const inlineStyleAttrMatches = html.match(/\sstyle\s*=/gi) ?? [];
  if (inlineStyleAttrMatches.length > 0) {
    console.error(
      `[sync-csp-hashes] FAIL: Found ${inlineStyleAttrMatches.length} forbidden inline style= attribute(s) in dist/index.html.`
    );
    process.exit(1);
  }

  // 2. Collect & validate inline <style> blocks (only Astro's island display:contents block allowed)
  const styleHashes = new Set();
  for (const match of html.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)) {
    const body = match[2] ?? '';
    if (!ALLOWED_ASTRO_STYLE_RE.test(body.trim())) {
      console.error(
        `[sync-csp-hashes] FAIL: Unexpected inline <style> block detected in dist/index.html: ${JSON.stringify(body.slice(0, 120))}`
      );
      process.exit(1);
    }
    styleHashes.add(sha256Directive(body));
  }

  // 3. Collect & validate inline <script> blocks (only JSON-LD + Astro island bootstraps allowed)
  const scriptHashes = new Set();
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1] ?? '';
    const body = match[2] ?? '';

    if (/\bsrc\s*=/i.test(attrs)) continue;
    if (/type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue;

    if (!ALLOWED_ASTRO_SCRIPT_RE.test(body)) {
      console.error(
        `[sync-csp-hashes] FAIL: Unexpected executable inline <script> detected in dist/index.html: ${JSON.stringify(body.slice(0, 120))}`
      );
      process.exit(1);
    }
    scriptHashes.add(sha256Directive(body));
  }

  const sortedScriptHashes = [...scriptHashes].sort();
  const sortedStyleHashes = [...styleHashes].sort();

  const scriptSrc = ["'self'", ...sortedScriptHashes].join(' ');
  const styleSrc = ["'self'", ...sortedStyleHashes].join(' ');

  const cspValue = [
    "default-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    'upgrade-insecure-requests',
  ].join('; ');

  if (cspValue.includes('unsafe-inline') || cspValue.includes('unsafe-eval')) {
    console.error('[sync-csp-hashes] FAIL: Refusing to emit unsafe-inline or unsafe-eval in CSP.');
    process.exit(1);
  }

  // 4. Synchronize public/_headers and dist/_headers idempotently
  const headersContent = [
    '/*',
    `  Content-Security-Policy: ${cspValue}`,
    '  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    '  Cross-Origin-Opener-Policy: same-origin',
    '  Cross-Origin-Resource-Policy: same-origin',
    '',
    '/_astro/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n');

  for (const targetPath of [PUBLIC_HEADERS_PATH, DIST_HEADERS_PATH]) {
    const existing = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : '';
    if (existing !== headersContent) {
      fs.writeFileSync(targetPath, headersContent, 'utf8');
    }
  }

  // 5. Synchronize vercel.json idempotently
  const vercelConfig = JSON.parse(fs.readFileSync(VERCEL_JSON_PATH, 'utf8'));
  let updatedVercel = false;
  for (const rule of vercelConfig.headers ?? []) {
    for (const header of rule.headers ?? []) {
      if (header.key === 'Content-Security-Policy') {
        header.value = cspValue;
        updatedVercel = true;
      }
    }
  }
  if (!updatedVercel) {
    console.error('[sync-csp-hashes] FAIL: Content-Security-Policy key not found in vercel.json.');
    process.exit(1);
  }
  const nextVercelJson = `${JSON.stringify(vercelConfig, null, 2)}\n`;
  const prevVercelJson = fs.readFileSync(VERCEL_JSON_PATH, 'utf8');
  if (prevVercelJson !== nextVercelJson) {
    fs.writeFileSync(VERCEL_JSON_PATH, nextVercelJson, 'utf8');
  }

  console.log(
    `[sync-csp-hashes] PASS: Synced ${sortedScriptHashes.length} script hash(es) and ${sortedStyleHashes.length} style hash(es) across public/_headers, dist/_headers, and vercel.json (0 inline style= attrs, zero unsafe-inline).`
  );
}

main();
