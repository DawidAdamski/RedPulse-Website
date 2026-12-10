import { rozwinEncje } from './encje';

export interface NaglowekSpisu {
  id: string;
  tekst: string;
}

export interface PoziomSpisu {
  html: string;
  naglowki: NaglowekSpisu[];
}

const H3 = /<h3 id="([^"]+)"([^>]*)>([\s\S]*?)<\/h3>/g;
const DOWOLNE_ID = /\sid="([^"]+)"/g;

const tekstNaglowka = (wnetrze: string): string =>
  rozwinEncje(wnetrze.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

// Spis treści z nagłówków h3 (z atrybutem id) w kolejnych poziomach artykułu.
// Poziomy renderują się osobno, więc ten sam tytuł w dwóch poziomach daje dwa
// identyczne id. Powtórka dostaje przyrostek -2, -3…, z pominięciem id już
// zajętych na stronie (także przez slugger Astro i sekcje level-N).
export function zbudujSpis(poziomy: string[]): PoziomSpisu[] {
  const zajete = new Set<string>(poziomy.map((_, i) => `level-${i + 1}`));
  for (const html of poziomy) {
    for (const [, id] of html.matchAll(DOWOLNE_ID)) zajete.add(id);
  }
  const uzyte = new Set<string>();
  // Id dowolnych elementów z poziomów już przetworzonych (np. h2 o tym samym tytule).
  const wczesniejsze = new Set<string>();

  return poziomy.map((html) => {
    const naglowki: NaglowekSpisu[] = [];
    const nowyHtml = html.replace(H3, (_calosc, id: string, reszta: string, wnetrze: string) => {
      let wynik = id;
      if (uzyte.has(id) || wczesniejsze.has(id) || /^level-\d+$/.test(id)) {
        let n = 2;
        while (zajete.has(`${id}-${n}`) || uzyte.has(`${id}-${n}`)) n += 1;
        wynik = `${id}-${n}`;
      }
      uzyte.add(wynik);
      zajete.add(wynik);
      naglowki.push({ id: wynik, tekst: tekstNaglowka(wnetrze) });
      return `<h3 id="${wynik}"${reszta}>${wnetrze}</h3>`;
    });
    for (const [, id] of nowyHtml.matchAll(DOWOLNE_ID)) wczesniejsze.add(id);
    return { html: nowyHtml, naglowki };
  });
}
