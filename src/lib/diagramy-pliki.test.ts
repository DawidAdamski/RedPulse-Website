// Strażnik szablonu diagramów (docs/CONTENT.md, „Diagramy z ruchem”) dla
// wszystkich plików SVG wpisów, także przyszłych.
import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { jestSamodzielny } from './diagramy-samodzielne';

const KATALOG = join(import.meta.dir, '../../public/media/blog');
const RUCHY = ['wsun', 'rysuj', 'zapal'];

const pliki = readdirSync(KATALOG, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) =>
    readdirSync(join(KATALOG, d.name))
      .filter((f) => f.endsWith('.svg'))
      .map((f) => `${d.name}/${f}`)
  );

const grupy = (svg: string) => [...svg.matchAll(/<g\b[^>]*>/g)].map((m) => m[0]);
const atrybut = (znacznik: string, nazwa: string) => znacznik.match(new RegExp(`\\s${nazwa}="([^"]*)"`))?.[1];

describe.each(pliki)('%s', (sciezka) => {
  const svg = readFileSync(join(KATALOG, sciezka), 'utf8');

  test('nazwa katalogu i pliku: małe litery, cyfry, myślniki', () => {
    expect(sciezka).toMatch(/^[a-z0-9-]+\/[a-z0-9-]+\.svg$/);
  });

  test('bez skryptów, foreignObject i zdarzeń', () => {
    expect(svg).not.toMatch(/<script|<foreignObject|<[^>]*\son[a-z]+\s*=/i);
  });

  if (jestSamodzielny(svg)) {
    test('samodzielny: ma style i nie sięga na zewnątrz', () => {
      expect(svg).toMatch(/<style/i);
      // Eksport z Archify stoi; ruch dopisuje `bun run ozyw` (scripts/ozyw-archify.ts).
      expect(svg).toContain('id="ruch-archify"');
      expect(svg).not.toMatch(/@import|url\((?!\s*['"]?(?:#|data:))|href\s*=(?!\s*["'](?:#|data:))/i);
    });
  } else {
    test('bez stylów', () => {
      expect(svg).not.toMatch(/<style/i);
    });
  }

  test('data-krok i data-ruch zawsze razem i z poprawnymi wartościami', () => {
    for (const g of grupy(svg)) {
      const krok = atrybut(g, 'data-krok');
      const ruch = atrybut(g, 'data-ruch');
      expect(krok === undefined).toBe(ruch === undefined);
      if (krok === undefined) continue;
      expect(krok).toMatch(/^[1-9]\d*$/);
      expect(RUCHY).toContain(ruch);
    }
  });

  test('grupa „rysuj” ma element z obrysem', () => {
    for (const m of svg.matchAll(/<g\b[^>]*data-ruch="rysuj"[^>]*>([\s\S]*?)<\/g>/g)) {
      expect(m[1]).toMatch(/\sstroke="(?!none)[^"]+"/);
    }
  });
});
