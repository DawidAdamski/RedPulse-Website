// Kontrola linków wewnętrznych na zbudowanej stronie (dist/): każde href/src
// zaczynające się od „/” albo „#” musi wskazywać istniejący plik lub stronę,
// a kotwica istniejący id. Uruchomienie: bun scripts/sprawdz-linki.ts dist
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { rozwinEncje } from '../src/lib/encje';

export interface MartwyLink {
  plik: string;
  link: string;
  powod: string;
}

// Linki techniczne obecne na każdej stronie (logo, stopka, „do góry”).
const POMIJANE = new Set(['', '#', '#top']);

export function wyciagnijLinki(html: string): string[] {
  const bezKodu = html.replace(/<pre[\s\S]*?<\/pre>/gi, '').replace(/<code[\s\S]*?<\/code>/gi, '');
  const linki: string[] = [];
  for (const [tag] of bezKodu.matchAll(/<[a-z][^>]*>/gi)) {
    for (const [, wartosc] of tag.matchAll(/\s(?:href|src)="([^"]*)"/gi)) {
      linki.push(rozwinEncje(wartosc));
    }
  }
  return linki;
}

async function plikiHtml(katalog: string): Promise<string[]> {
  const wpisy = await readdir(katalog, { recursive: true, withFileTypes: true });
  return wpisy
    .filter((w) => w.isFile() && w.name.endsWith('.html'))
    .map((w) => join(w.parentPath, w.name));
}

async function czyPlik(sciezka: string): Promise<boolean> {
  try {
    return (await stat(sciezka)).isFile();
  } catch {
    return false;
  }
}

export async function sprawdzLinki(katalog: string): Promise<MartwyLink[]> {
  const pliki = await plikiHtml(katalog);
  const tresci = new Map<string, string>();
  const idCache = new Map<string, Set<string>>();

  const tresc = async (plik: string) => {
    if (!tresci.has(plik)) tresci.set(plik, await readFile(plik, 'utf8'));
    return tresci.get(plik)!;
  };
  const idNaStronie = async (plik: string) => {
    if (!idCache.has(plik)) {
      const html = await tresc(plik);
      idCache.set(plik, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => rozwinEncje(id))));
    }
    return idCache.get(plik)!;
  };
  const znajdzCel = async (sciezka: string): Promise<string | null> => {
    const baza = join(katalog, sciezka);
    const kandydaci = sciezka.endsWith('/')
      ? [join(baza, 'index.html')]
      : [baza, `${baza}.html`, join(baza, 'index.html')];
    for (const k of kandydaci) if (await czyPlik(k)) return k;
    return null;
  };

  const bledy: MartwyLink[] = [];
  for (const plik of pliki) {
    const wzgledny = relative(katalog, plik);
    for (const link of wyciagnijLinki(await tresc(plik))) {
      if (POMIJANE.has(link) || link.startsWith('//')) continue;
      if (!link.startsWith('/') && !link.startsWith('#')) continue;
      const blad = (powod: string) => bledy.push({ plik: wzgledny, link, powod });

      const [bezZapytania] = link.split('?');
      const krzyzyk = link.indexOf('#');
      const sciezkaSurowa = krzyzyk >= 0 ? link.slice(0, krzyzyk).split('?')[0] : bezZapytania;
      const kotwicaSurowa = krzyzyk >= 0 ? link.slice(krzyzyk + 1) : '';

      let sciezka: string;
      let kotwica: string;
      try {
        sciezka = decodeURIComponent(sciezkaSurowa);
        kotwica = decodeURIComponent(kotwicaSurowa);
      } catch {
        blad('zły zapis procentowy');
        continue;
      }

      let cel = plik;
      if (sciezka) {
        const znaleziony = await znajdzCel(sciezka);
        if (!znaleziony) {
          blad('brak strony albo pliku');
          continue;
        }
        cel = znaleziony;
      }
      if (kotwica && kotwica !== 'top' && cel.endsWith('.html') && !(await idNaStronie(cel)).has(kotwica)) {
        blad(`brak kotwicy #${kotwica}`);
      }
    }
  }
  return bledy;
}

if (import.meta.main) {
  const katalog = process.argv[2] ?? 'dist';
  const bledy = await sprawdzLinki(katalog);
  if (bledy.length) {
    console.error(`Martwe linki wewnętrzne: ${bledy.length}`);
    for (const b of bledy) console.error(`- ${b.plik}: ${b.link} (${b.powod})`);
    process.exit(1);
  }
  console.log('Linki wewnętrzne: OK');
}
