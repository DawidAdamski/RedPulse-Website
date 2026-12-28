/**
 * Strażnik niewypełnionych znaczników. Build kończy się błędem, gdy w gotowej
 * stronie zostało `[X]`, `[X: ...]` albo niepodmienione `{{oferta:...}}` lub
 * `{{wykres:...}}`. Sprawdzamy dist, a nie markdown, bo znacznik może też
 * zostać przez szablon, który go nie podmienia.
 */
import type { AstroIntegration } from 'astro';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ZNACZNIK = /\[X\]|\[X:[^\]<]*\]?|\{\{\s*(?:oferta|wykres):[^}<]*\}\}/g;
// Przykład kodu może legalnie pokazywać taki znacznik.
const KOD = /<(pre|code)\b[^>]*>[\s\S]*?<\/\1>/g;

export function znajdzZnaczniki(html: string): string[] {
  return [...new Set(html.replace(KOD, '').match(ZNACZNIK) ?? [])];
}

/** Lista „plik: znacznik” dla wszystkich stron HTML w katalogu. */
export function sprawdzKatalog(dist: string): string[] {
  return readdirSync(dist, { recursive: true, encoding: 'utf8' })
    .filter((plik) => plik.endsWith('.html'))
    .sort()
    .flatMap((plik) => znajdzZnaczniki(readFileSync(join(dist, plik), 'utf8')).map((z) => `${plik}: ${z}`));
}

export function pilnujZnacznikow(): AstroIntegration {
  return {
    name: 'pilnuj-znacznikow',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const znalezione = sprawdzKatalog(fileURLToPath(dir));
        if (znalezione.length) {
          throw new Error(`Niewypełnione znaczniki na stronie:\n  ${znalezione.join('\n  ')}`);
        }
      },
    },
  };
}
