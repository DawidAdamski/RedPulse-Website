/**
 * Diagramy SVG wstawiane wprost w HTML artykułu.
 *
 * We wpisie diagram to zwykły <img src="/media/blog/<slug>/<nazwa>.svg">, więc
 * CMS i podgląd działają jak dla każdego obrazka. Przy buildzie podmieniamy go
 * na treść pliku: dopiero SVG w DOM-ie da się animować (src/scripts/diagramy-klient.ts),
 * a bez JS wygląda tak samo jak obrazek. Szablon ruchu: docs/CONTENT.md.
 */

const WZORZEC_SCIEZKI = /^\/media\/blog\/[a-z0-9-]+\/([a-z0-9-]+)\.svg$/;
const IMG = /<img\b[^>]*>/gi;
// Pliki są nasze, ale po wstawieniu w stronę działałyby na całą stronę: skrypt,
// styl i zdarzenia odrzucamy, wtedy zostaje bezpieczny <img>.
const ZAKAZANE = /<script|<style|<foreignObject|<[^>]*\son[a-z]+\s*=/i;

const atrybut = (znacznik: string, nazwa: string): string | null =>
  znacznik.match(new RegExp(`\\s${nazwa}="([^"]*)"`, 'i'))?.[1] ?? null;

function przygotujSvg(svg: string, nazwa: string, alt: string): string {
  const z = svg
    .replace(/<\?xml[^>]*\?>\s*/i, '')
    .replace(/<title>[\s\S]*?<\/title>\s*/gi, '')
    .replace(/\sid="([^"]+)"/g, ` id="${nazwa}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${nazwa}-$1)`)
    .replace(/(\s(?:xlink:)?href)="#([^"]+)"/g, `$1="#${nazwa}-$2"`);
  // alt przychodzi z gotowego HTML-u, encje już są: przepisujemy bez escapowania.
  return z.replace(/<svg\b/i, `<svg role="img" aria-label="${alt}"`);
}

export function wstawDiagramy(html: string, czytaj: (sciezka: string) => string | null): string {
  return html.replace(IMG, (img) => {
    const src = atrybut(img, 'src');
    const nazwa = src?.match(WZORZEC_SCIEZKI)?.[1];
    if (!src || !nazwa) return img;

    const svg = czytaj(src);
    if (!svg || !/<svg\b/i.test(svg) || ZAKAZANE.test(svg)) return img;

    const ruch = /\sdata-krok="/.test(svg) ? ' data-ruch-jest' : '';
    const tresc = przygotujSvg(svg.trim(), nazwa, atrybut(img, 'alt') ?? '');
    return `<div class="diagram-plotno" data-diagram="${nazwa}"${ruch}>${tresc}</div>`;
  });
}

/** HTML bez osadzonych SVG: dla czytania na głos i liczenia słów. */
export function bezSvg(html: string): string {
  return html.replace(/<svg\b[\s\S]*?<\/svg>/gi, '');
}
