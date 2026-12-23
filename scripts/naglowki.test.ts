import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

// Strażnik konfiguracji: panel /admin i nagłówki bezpieczeństwa są w trzech
// miejscach (meta w index.astro, public/_headers dla Cloudflare, nginx.conf dla
// Dockera) i łatwo je rozjechać przy zmianie jednego z nich.
const czytaj = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const admin = czytaj('src/pages/admin/index.astro');
const headers = czytaj('public/_headers');
const nginx = czytaj('nginx.conf');

const cspMeta = admin.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/)![1];
const cspHeaders = [...headers.matchAll(/^\/admin\/?\*?\n\s+! Content-Security-Policy\n\s+Content-Security-Policy: (.+)$/gm)].map((m) => m[1]);
const lokacja = (wzorzec: string) => {
  const start = nginx.indexOf(wzorzec);
  expect(start).toBeGreaterThan(-1);
  return nginx.slice(start, nginx.indexOf('\n        }', start));
};
const cspNginx = (blok: string) => blok.match(/add_header Content-Security-Policy "([^"]+)"/)![1];

const dyrektywa = (csp: string, nazwa: string) => csp.match(new RegExp(`(?:^|; )${nazwa} ([^;]+)`))?.[1];

test('panel ładuje skrypty wyłącznie z naszej domeny', () => {
  expect(dyrektywa(cspMeta, 'script-src')).toBe("'self'");
  expect(cspMeta).not.toMatch(/unpkg|jsdelivr|googleapis|gstatic/);
  expect(admin).not.toMatch(/<script\b[^>]*\bsrc=/);
});

test('strona nie dopuszcza skryptów z obcych domen', () => {
  const strona = headers.match(/^\/\*\n(?: {2}.+\n)*? {2}Content-Security-Policy: (.+)$/m)![1];
  // Jedyny obcy skrypt to beacon Cloudflare Web Analytics, ładowany po zgodzie (CookieConsent.astro).
  expect(dyrektywa(strona, 'script-src')).toBe("'self' 'unsafe-inline' https://static.cloudflareinsights.com");
  expect(strona).not.toContain('calendly');
  expect(cspNginx(nginx.slice(0, nginx.indexOf('# Cache static assets')))).toBe(strona);
});

test('CSP panelu jest taka sama w meta, _headers i nginx', () => {
  expect(cspHeaders).toHaveLength(2);
  for (const csp of cspHeaders) expect(csp).toBe(cspMeta);
  expect(cspNginx(lokacja('location /admin/ {'))).toBe(cspMeta);
});

test('panel w nginx ma te same dodatkowe nagłówki co w _headers', () => {
  const blok = lokacja('location /admin/ {');
  for (const naglowek of ['Permissions-Policy', 'X-Robots-Tag "noindex"', 'Cache-Control "no-store"']) {
    expect(blok).toContain(`add_header ${naglowek}`);
  }
});

test('pliki statyczne w nginx nie gubią nagłówków bezpieczeństwa', () => {
  const witryna = nginx.slice(0, nginx.indexOf('# Cache static assets'));
  const statyczne = lokacja('location ~* \\.(js|css');
  for (const naglowek of ['Strict-Transport-Security', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy', 'Content-Security-Policy']) {
    const wzor = new RegExp(`add_header ${naglowek} "[^"]+"`);
    expect(statyczne.match(wzor)?.[0]).toBe(witryna.match(wzor)?.[0]);
  }
});

test('nginx nie serwuje pliku _headers', () => {
  expect(nginx).toMatch(/location = \/_headers \{\s*return 404;/);
});
