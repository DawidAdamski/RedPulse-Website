/**
 * Dane stron /polecam/ i /certyfikaty/ z pliku src/data/nocodb.json.
 *
 * Plik zapisuje zadanie Windmill (PR z NocoDB). Kontrakt: jedna struktura,
 * bez dodatkowych pól, linki tylko https. Każda nieoczekiwana zmiana kształtu
 * przerywa build, zamiast trafić na publiczną stronę.
 * Wersja danych to pierwsze 12 znaków SHA-256 z surowego tekstu pliku.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'astro/zod';

const https = z.string().regex(/^https:\/\/[^\s/]+\S*$/, 'tylko adresy https://');
const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'data RRRR-MM-DD');

const polecenie = z.strictObject({
  klucz: z.string().min(1),
  nazwa: z.string().min(1),
  kategoria: z.string().min(1),
  opis: z.string().min(1),
  dlaczego: z.string().min(1),
  link: https,
  afiliacyjny: z.boolean(),
  cena: z.string().min(1).nullable(),
  cenySprawdzono: data.nullable(),
});

const certyfikat = z.strictObject({
  klucz: z.string().min(1),
  nazwa: z.string().min(1),
  wystawca: z.string().min(1),
  kategoria: z.string().min(1).nullable(),
  typ: z.string().min(1),
  wydano: data,
  wygasa: data.nullable(),
  weryfikacja: https.nullable(),
});

const dokument = z.strictObject({
  polecam: z.array(polecenie),
  certyfikaty: z.array(certyfikat),
});

export type Polecenie = z.infer<typeof polecenie>;
export type Certyfikat = z.infer<typeof certyfikat>;

export function wczytaj(tekst: string): {
  polecam: Polecenie[];
  certyfikaty: Certyfikat[];
  wersja: string;
} {
  const { polecam, certyfikaty } = dokument.parse(JSON.parse(tekst));
  const wersja = createHash('sha256').update(tekst).digest('hex').slice(0, 12);
  return { polecam, certyfikaty, wersja };
}

export const DANE = wczytaj(readFileSync(join(process.cwd(), 'src/data/nocodb.json'), 'utf8'));

export function relLinku(p: Polecenie): string {
  return p.afiliacyjny ? 'sponsored nofollow noopener' : 'noopener';
}

const MIESIACE = [
  'stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca',
  'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia',
];

/** "2017-11-01" -> "1 listopada 2017". Liczone z tekstu, bez stref czasowych. */
export function dataPl(iso: string): string {
  const [r, m, d] = iso.split('-').map(Number);
  return `${d} ${MIESIACE[m - 1]} ${r}`;
}
