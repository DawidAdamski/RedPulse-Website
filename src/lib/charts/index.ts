/**
 * Rejestr wykresów i podmiana znaczników w gotowym HTML-u artykułu.
 *
 * Wykres nie jest plikiem. We frontmatterze wpisu leżą tylko założenia, a SVG
 * powstaje przy buildzie i ląduje wprost w HTML-u strony: bez dodatkowego
 * requestu, bez przeskoku layoutu, widoczny dla wyszukiwarki i dla czytelnika
 * z wyłączonym JS. Warstwa interaktywna dokłada się osobno, po stronie klienta.
 *
 * Znacznik w treści: {{wykres:tco.przeciecie}} albo z podpisem:
 * {{wykres:tco.przeciecie|Podpis pod wykresem.}}
 */
import { svgPrzeciecie, svgSkladniki, opisPrzeciecia, opisSkladnikow, type ZalozeniaTCO } from './tco';

export interface WpisWykresu {
  typ: string;
  dane: Record<string, unknown>;
}

type Rysownik = (dane: any) => { svg: string; aria: string };

const REJESTR: Record<string, Record<string, Rysownik>> = {
  tco: {
    przeciecie: (d: ZalozeniaTCO) => ({ svg: svgPrzeciecie(d), aria: opisPrzeciecia(d) }),
    skladniki: (d: ZalozeniaTCO) => ({ svg: svgSkladniki(d), aria: opisSkladnikow(d) }),
  },
};

/** Widoki, którym warstwa kliencka dorysowuje suwaki. */
const INTERAKTYWNE = new Set(['tco.przeciecie']);

const escAttr = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Procesor markdown zawija samotny znacznik w akapit, więc <p> wokół niego też
// musi zniknąć; inaczej <figure> wylądowałaby w środku <p> i przeglądarka
// rozerwałaby zagnieżdżenie.
const WZORZEC = /(?:<p>\s*)?\{\{\s*wykres:([a-z0-9_-]+)\.([a-z0-9_-]+)\s*(?:\|([^}]*))?\}\}(?:\s*<\/p>)?/gi;

export function wstawWykresy(html: string, wykresy?: Record<string, WpisWykresu>): string {
  if (!wykresy) return html;
  return html.replace(WZORZEC, (dopasowanie, id: string, widok: string, podpis?: string) => {
    const wpis = wykresy[id];
    if (!wpis) return dopasowanie;
    const rysownik = REJESTR[wpis.typ]?.[widok];
    if (!rysownik) return dopasowanie;

    const { svg, aria } = rysownik(wpis.dane);
    const klucz = `${wpis.typ}.${widok}`;
    const dane = INTERAKTYWNE.has(klucz) ? ` data-zalozenia="${escAttr(JSON.stringify(wpis.dane))}"` : '';
    const figcaption = podpis?.trim() ? `<figcaption>${podpis.trim()}</figcaption>` : '';

    return (
      `<figure class="wykres" data-wykres="${escAttr(wpis.typ)}" data-widok="${escAttr(widok)}"${dane}>` +
      `<div class="wykres-plotno">${svg}</div>` +
      `<p class="wykres-opis">${escAttr(aria)}</p>` +
      figcaption +
      `</figure>`
    );
  });
}
