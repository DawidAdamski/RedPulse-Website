/**
 * Diagramy SVG wstawiane wprost w HTML artykułu.
 *
 * We wpisie diagram to zwykły <img src="/media/blog/<slug>/<nazwa>.svg">, więc
 * CMS i podgląd działają jak dla każdego obrazka. Przy buildzie podmieniamy go
 * na treść pliku: dopiero SVG w DOM-ie da się animować (src/scripts/diagramy-klient.ts),
 * a bez JS wygląda tak samo jak obrazek. Szablon ruchu: docs/CONTENT.md.
 *
 * Plik przechodzi przez parser HTML (parse5, ten sam algorytm co przeglądarka):
 * - zostają tylko elementy i atrybuty z listy dozwolonych; cokolwiek innego
 *   i plik zostaje zwykłym <img>, w którym nic nie może się wykonać,
 * - wynik jest zapisany tak, jak zapisałaby go przeglądarka, więc hydratacja
 *   Vue (v-html w ArticleDepth) nie widzi różnicy i nie podmienia treści.
 */
import { parseFragment, serialize } from 'parse5';
import type { DefaultTreeAdapterMap } from 'parse5';

type Wezel = DefaultTreeAdapterMap['node'];
type Element = DefaultTreeAdapterMap['element'];

const WZORZEC_SCIEZKI = /^\/media\/blog\/[a-z0-9-]+\/([a-z0-9-]+)\.svg$/;
const IMG = /<img\b[^>]*>/gi;
const SVG_NS = 'http://www.w3.org/2000/svg';

const ELEMENTY = new Set([
  'svg', 'g', 'defs', 'marker', 'path', 'line', 'polyline', 'polygon',
  'rect', 'circle', 'ellipse', 'text', 'tspan', 'use',
]);
/** Usuwane razem z treścią: opisem diagramu jest alt z <img>. */
const POMIJANE = new Set(['title', 'desc']);

const ATRYBUTY = new Set([
  'xmlns', 'viewBox', 'preserveAspectRatio', 'width', 'height', 'id',
  'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'd', 'points', 'transform',
  'fill', 'fill-opacity', 'fill-rule', 'opacity',
  'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-dashoffset',
  'stroke-linecap', 'stroke-linejoin',
  'marker-start', 'marker-mid', 'marker-end', 'markerWidth', 'markerHeight', 'refX', 'refY', 'orient',
  'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline',
  'letter-spacing', 'dx', 'dy',
  'data-krok', 'data-ruch', 'href',
]);

const escAttr = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const atrybut = (znacznik: string, nazwa: string): string | null =>
  znacznik.match(new RegExp(`\\s${nazwa}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find((v) => v !== undefined) ??
  null;

const jestElementem = (w: Wezel): w is Element => 'tagName' in w;

/**
 * Sprawdza i przerabia drzewo w miejscu. Zwraca false, gdy plik ma coś spoza listy.
 * Id dostają prefiks z nazwy pliku, żeby kilka diagramów na stronie się nie gryzło.
 */
function oczysc(el: Element, prefiks: string): boolean {
  if (el.namespaceURI !== SVG_NS || !ELEMENTY.has(el.tagName)) return false;

  for (const a of el.attrs) {
    // xlink:href itp. mają prefiks przestrzeni nazw; dopuszczamy tylko xmlns:xlink.
    if (a.prefix && !(a.prefix === 'xmlns' && a.name === 'xlink') && !(a.prefix === 'xlink' && a.name === 'href')) return false;
    if (!a.prefix && !ATRYBUTY.has(a.name)) return false;
    if (a.name === 'href') {
      if (!/^#[\w-]+$/.test(a.value)) return false;
      a.value = `#${prefiks}-${a.value.slice(1)}`;
    } else if (a.name === 'id') {
      a.value = `${prefiks}-${a.value}`;
    } else {
      // Odwołania wewnątrz pliku (marker-end="url(#a)"); adresy zewnętrzne są zakazane.
      if (/url\(\s*['"]?(?!#)/i.test(a.value)) return false;
      a.value = a.value.replace(/url\(#([\w-]+)\)/g, `url(#${prefiks}-$1)`);
    }
  }

  el.childNodes = el.childNodes.filter((w) => w.nodeName !== '#comment' && !(jestElementem(w) && POMIJANE.has(w.tagName)));
  return el.childNodes.every((w) => w.nodeName === '#text' || (jestElementem(w) && oczysc(w, prefiks)));
}

function przygotujSvg(tresc: string, nazwa: string, alt: string): { html: string; ruch: boolean } | null {
  const fragment = parseFragment(tresc.replace(/<\?xml[^>]*\?>/i, ''));
  const elementy = fragment.childNodes.filter((w) => w.nodeName !== '#comment' && !(w.nodeName === '#text' && !w.value.trim()));
  const svg = elementy[0];
  if (elementy.length !== 1 || !svg || !jestElementem(svg) || svg.tagName !== 'svg') return null;
  // Opis dostępności z pliku zastępujemy altem (niżej), więc nie może blokować osadzenia.
  svg.attrs = svg.attrs.filter((a) => a.name !== 'role' && !a.name.startsWith('aria-'));
  if (!oczysc(svg, nazwa)) return null;

  svg.attrs.unshift({ name: 'role', value: 'img' }, { name: 'aria-label', value: alt });
  fragment.childNodes = [svg];
  const html = serialize(fragment);
  return { html, ruch: html.includes(' data-krok="') };
}

export function wstawDiagramy(html: string, czytaj: (sciezka: string) => string | null): string {
  return html.replace(IMG, (img) => {
    const src = atrybut(img, 'src');
    const nazwa = src?.match(WZORZEC_SCIEZKI)?.[1];
    if (!src || !nazwa) return img;

    const tresc = czytaj(src);
    // alt przychodzi z gotowego HTML-u z encjami; parser zapisze go od nowa.
    const alt = (atrybut(img, 'alt') ?? '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    const svg = tresc ? przygotujSvg(tresc, nazwa, alt) : null;
    if (!svg) return img;

    const ruch = svg.ruch ? ' data-ruch-jest=""' : '';
    return `<div class="diagram-plotno" data-diagram="${escAttr(nazwa)}"${ruch}>${svg.html}</div>`;
  });
}

/** HTML bez osadzonych SVG: dla czytania na głos i liczenia słów. */
export function bezSvg(html: string): string {
  return html.replace(/<svg\b[\s\S]*?<\/svg>/gi, '');
}
