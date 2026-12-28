import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseFragment, serialize } from 'parse5';
import { bezSvg, wstawDiagramy } from './diagramy';
import { jestSamodzielny } from './diagramy-samodzielne';

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><title>Stary tytuł</title><rect width="10" height="10"/></svg>';

// Kształt jak w src/content/blog/pl/zanim-dasz-agentowi-ai-dostep.md: wcięcie, loading po alt.
const figura = (img: string) => `<figure>\n      ${img}\n      <figcaption>Rys. 1.</figcaption>\n      </figure>`;
const IMG = '<img src="/media/blog/wpis/rys-1.svg" alt="Cztery elementy" loading="lazy">';

const plik = (tresc: string | null) => {
  const wywolania: string[] = [];
  const czytaj = (sciezka: string) => {
    wywolania.push(sciezka);
    return tresc;
  };
  return { czytaj, wywolania };
};

describe('wstawDiagramy', () => {
  test('podmienia <img> na SVG z rolą img i aria-label z alt', () => {
    const { czytaj, wywolania } = plik(SVG);
    const wynik = wstawDiagramy(figura(IMG), czytaj);
    expect(wywolania).toEqual(['/media/blog/wpis/rys-1.svg']);
    expect(wynik).not.toContain('<img');
    expect(wynik).toContain('<div class="diagram-plotno" data-diagram="rys-1">');
    expect(wynik).toContain('role="img"');
    expect(wynik).toContain('aria-label="Cztery elementy"');
    expect(wynik).toContain('<figcaption>Rys. 1.</figcaption>');
  });

  test('usuwa <title> z SVG, bo opisem jest alt', () => {
    const wynik = wstawDiagramy(figura(IMG), plik(SVG).czytaj);
    expect(wynik).not.toContain('Stary tytuł');
  });

  test('działa przy alt przed src', () => {
    const img = '<img alt="Cztery elementy" src="/media/blog/wpis/rys-1.svg">';
    const wynik = wstawDiagramy(figura(img), plik(SVG).czytaj);
    expect(wynik).not.toContain('<img');
    expect(wynik).toContain('aria-label="Cztery elementy"');
  });

  test('nie escapuje drugi raz encji z alt', () => {
    const img = '<img src="/media/blog/wpis/rys-1.svg" alt="A &amp; B">';
    const wynik = wstawDiagramy(figura(img), plik(SVG).czytaj);
    expect(wynik).toContain('aria-label="A &amp; B"');
    expect(wynik).not.toContain('&amp;amp;');
  });

  test('dodaje prefiks z nazwy pliku do id i odwołań', () => {
    const svg =
      '<svg viewBox="0 0 10 10"><defs><marker id="a"/></defs>' +
      '<line marker-end="url(#a)"/><use href="#a"/><use xlink:href="#a"/></svg>';
    const img = '<img src="/media/blog/wpis/agent-4-elementy.svg" alt="x">';
    const wynik = wstawDiagramy(img, plik(svg).czytaj);
    expect(wynik).toContain('id="agent-4-elementy-a"');
    expect(wynik).toContain('url(#agent-4-elementy-a)');
    expect(wynik).toContain('href="#agent-4-elementy-a"');
    expect(wynik).toContain('xlink:href="#agent-4-elementy-a"');
    expect(wynik).not.toContain('id="a"');
  });

  test.each([
    '/media/blog/wpis/rys.jpg',
    '/media/blog/../sekret.svg',
    'https://example.com/media/blog/wpis/rys.svg',
    '/media/rys.svg',
    '/media/blog/wpis/Rys_1.svg',
  ])('pomija ścieżkę spoza wzorca: %s', (src) => {
    const { czytaj, wywolania } = plik(SVG);
    const html = `<img src="${src}" alt="x">`;
    expect(wstawDiagramy(html, czytaj)).toBe(html);
    expect(wywolania).toEqual([]);
  });

  test('zostawia <img>, gdy pliku nie ma', () => {
    expect(wstawDiagramy(IMG, plik(null).czytaj)).toBe(IMG);
  });

  test.each([
    '<svg/onload=alert(1)><rect/></svg>',
    '<svg><a href="javascript:alert(1)"><text>x</text></a></svg>',
    '<svg><g title=">" onclick="alert(1)"><rect/></g></svg>',
    '<svg><set attributeName="onmouseover" to="alert(1)"/></svg>',
    '<svg><animate attributeName="href" to="javascript:alert(1)"/></svg>',
    '<svg><use href="https://zly.example/x.svg#a"/></svg>',
    '<svg><rect style="fill:red"/></svg>',
    '<svg><image href="x.png"/></svg>',
    '<svg><script>alert(1)</script></svg>',
    '<svg><style>body{display:none}</style></svg>',
    '<svg><foreignObject></foreignObject></svg>',
    '<svg><rect onload="alert(1)"/></svg>',
  ])('nie wstawia niebezpiecznego SVG: %s', (svg) => {
    expect(wstawDiagramy(IMG, plik(svg).czytaj)).toBe(IMG);
  });

  test('oznacza diagram z ruchem atrybutem data-ruch-jest', () => {
    const svg = '<svg><g data-krok="1" data-ruch="wsun"><rect/></g></svg>';
    expect(wstawDiagramy(IMG, plik(svg).czytaj)).toContain('data-ruch-jest=""');
    expect(wstawDiagramy(IMG, plik(SVG).czytaj)).not.toContain('data-ruch-jest');
  });

  test('role i aria-* z pliku zastępuje opisem z alt', () => {
    const svg = '<svg role="img" aria-labelledby="t d"><title id="t">T</title><desc id="d">D</desc><rect/></svg>';
    const wynik = wstawDiagramy(IMG, plik(svg).czytaj);
    expect(wynik).toContain('<svg role="img" aria-label="Cztery elementy">');
    expect(wynik).not.toContain('aria-labelledby');
  });

  test('zostawia HTML bez obrazków bez zmian', () => {
    expect(wstawDiagramy('<p>Tekst</p>', plik(SVG).czytaj)).toBe('<p>Tekst</p>');
  });
});

// Vue przy hydratacji porównuje HTML z serwera z tym, co zwraca innerHTML.
// Wynik musi przejść parsowanie i serializację HTML bez zmian, inaczej Vue
// podmienia całą treść poziomu i diagramy zaczynają od nowa.
describe('wstawDiagramy: zgodność z parserem HTML', () => {
  const KATALOG = join(import.meta.dir, '../../public/media/blog');
  const pliki = readdirSync(KATALOG, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => readdirSync(join(KATALOG, d.name)).filter((f) => f.endsWith('.svg')).map((f) => `${d.name}/${f}`));
  const czytaj = (sciezka: string) => readFileSync(join(KATALOG, sciezka.replace('/media/blog/', '')), 'utf8');

  test.each(pliki.filter((p) => jestSamodzielny(czytaj(p))))('%s zostaje obrazkiem', (plik) => {
    const img = `<img src="/media/blog/${plik}" alt="Opis">`;
    expect(wstawDiagramy(img, czytaj)).toBe(img);
  });

  test.each(pliki.filter((p) => !jestSamodzielny(czytaj(p))))('%s przechodzi parsowanie i serializację bez zmian', (plik) => {
    const wynik = wstawDiagramy(`<figure><img src="/media/blog/${plik}" alt="Opis &amp; więcej"></figure>`, czytaj);
    expect(wynik).not.toContain('<img');
    expect(serialize(parseFragment(wynik))).toBe(wynik);
  });
});

describe('bezSvg', () => {
  test('wycina SVG razem z tekstem w środku', () => {
    expect(bezSvg('<p>A</p><svg><text>B</text></svg><p>C</p>')).toBe('<p>A</p><p>C</p>');
  });

  test('wycina kilka SVG', () => {
    expect(bezSvg('<svg viewBox="0 0 1 1">x</svg>A<svg>y</svg>')).toBe('A');
  });
});
