/**
 * Krótkie linki /polecam/<klucz> -> link partnera, jako plik _redirects
 * (Cloudflare Workers static assets czyta go z katalogu wyjściowego).
 */
import type { AstroIntegration } from 'astro';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DANE, type Polecenie } from './nocodb';

/** Dwie linie na wpis (z ukośnikiem na końcu i bez), status 302. */
export function przekierowania(polecam: Polecenie[]): string {
  return polecam
    .map(({ klucz, link }) => {
      if (/\s/.test(klucz) || /\s/.test(link)) {
        throw new Error(`Biały znak w kluczu albo linku polecenia "${klucz.trim()}"`);
      }
      return `/polecam/${klucz} ${link} 302\n/polecam/${klucz}/ ${link} 302\n`;
    })
    .join('');
}

/** Zapisuje dist/_redirects. Pusta lista: pliku nie tworzy. Cudzych reguł w public/ nie nadpisuje. */
export function zapiszPlik(dist: string, publicDir: string, polecam: Polecenie[]): void {
  if (existsSync(join(publicDir, '_redirects'))) {
    throw new Error('public/_redirects już istnieje: scal reguły ręcznie, build ich nie nadpisze');
  }
  const tekst = przekierowania(polecam);
  if (tekst) writeFileSync(join(dist, '_redirects'), tekst);
}

export function zapiszPrzekierowania(): AstroIntegration {
  let publicDir = '';
  return {
    name: 'zapisz-przekierowania',
    hooks: {
      'astro:config:done': ({ config }) => {
        publicDir = fileURLToPath(config.publicDir);
      },
      'astro:build:done': ({ dir }) => {
        zapiszPlik(fileURLToPath(dir), publicDir, DANE.polecam);
      },
    },
  };
}
