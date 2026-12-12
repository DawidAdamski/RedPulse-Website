import { rozwinEncje } from './encje';

// Martwe linki zewnętrzne z kopią w Wayback Machine. Mapę prowadzi
// cotygodniowy automat (scripts/sprawdz-zewnetrzne.ts); treść artykułów
// się nie zmienia, podmiana dzieje się przy budowaniu strony.
export type MapaArchiwum = Record<string, { archiwum: string; sprawdzono: string }>;

const TYTUL = 'kopia z archive.org';

// Do linku trafia wyłącznie adres kopii w Wayback Machine. Mapę pisze automat
// z odpowiedzi API archive.org, więc każdy inny schemat albo host (np.
// javascript:) odrzucamy, zanim stanie się atrybutem href.
export const czyKopiaArchiwum = (url: string): boolean => /^https:\/\/web\.archive\.org\/web\//.test(url);

const doAtrybutu = (url: string) => url.replace(/&/g, '&#x26;').replace(/"/g, '&quot;');

export function podmienArchiwum(html: string, mapa: MapaArchiwum): string {
  if (Object.keys(mapa).length === 0) return html;
  return html.replace(/<a\b[^>]*>/gi, (tag) => {
    const href = tag.match(/\shref="([^"]*)"/i);
    if (!href) return tag;
    const wpis = mapa[rozwinEncje(href[1])];
    if (!wpis || !czyKopiaArchiwum(wpis.archiwum)) return tag;
    let nowy = tag.replace(href[0], () => ` href="${doAtrybutu(wpis.archiwum)}"`);
    if (/\stitle="[^"]*"/i.test(nowy)) {
      nowy = nowy.replace(/\stitle="[^"]*"/i, ` title="${TYTUL}"`);
    } else {
      nowy = nowy.replace(/(\shref="[^"]*")/i, `$1 title="${TYTUL}"`);
    }
    return nowy;
  });
}
