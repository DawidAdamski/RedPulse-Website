import { describe, expect, test } from 'bun:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Polecenie } from './nocodb';
import { przekierowania, zapiszPlik } from './przekierowania';

const wpis = (klucz: string, link: string): Polecenie => ({
  klucz,
  nazwa: 'Przykład',
  kategoria: 'hosting',
  opis: 'Opis.',
  dlaczego: 'Bo tak.',
  link,
  afiliacyjny: true,
  cena: null,
  cenySprawdzono: null,
});

describe('przekierowania', () => {
  test('jeden wpis daje dwie linie, z ukośnikiem i bez', () => {
    expect(przekierowania([wpis('mikrus', 'https://example.com/?r=x')])).toBe(
      '/polecam/mikrus https://example.com/?r=x 302\n/polecam/mikrus/ https://example.com/?r=x 302\n',
    );
  });

  test('pusta lista daje pusty tekst', () => {
    expect(przekierowania([])).toBe('');
  });

  test('biały znak w kluczu albo linku rzuca błąd', () => {
    expect(() => przekierowania([wpis('a b', 'https://example.com/')])).toThrow();
    expect(() => przekierowania([wpis('a', 'https://example.com/ x')])).toThrow();
    expect(() => przekierowania([wpis('a\n', 'https://example.com/')])).toThrow();
  });
});

describe('zapiszPlik', () => {
  const katalogi = () => {
    const baza = mkdtempSync(join(tmpdir(), 'redirects-'));
    const dist = join(baza, 'dist');
    const pub = join(baza, 'public');
    mkdirSync(dist);
    mkdirSync(pub);
    return { dist, pub };
  };

  test('zapisuje _redirects w dist', () => {
    const { dist, pub } = katalogi();
    zapiszPlik(dist, pub, [wpis('a', 'https://example.com/')]);
    expect(readFileSync(join(dist, '_redirects'), 'utf8').split('\n').filter(Boolean)).toHaveLength(2);
  });

  test('pusta lista nie tworzy pliku', () => {
    const { dist, pub } = katalogi();
    zapiszPlik(dist, pub, []);
    expect(existsSync(join(dist, '_redirects'))).toBe(false);
  });

  test('przerywa, gdy public/_redirects już istnieje', () => {
    const { dist, pub } = katalogi();
    writeFileSync(join(pub, '_redirects'), '/x /y 301\n');
    expect(() => zapiszPlik(dist, pub, [wpis('a', 'https://example.com/')])).toThrow(/_redirects/);
  });
});
