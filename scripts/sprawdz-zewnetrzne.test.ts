import { describe, expect, test } from 'bun:test';
import { czyAwaria, czyMartwy, linkiZTresciWpisu, zapiszMape, zaktualizujMape, znajdzKopie } from './sprawdz-zewnetrzne';

describe('czyMartwy', () => {
  test('404, 410 i brak domeny to martwy link', () => {
    expect(czyMartwy({ status: 404 })).toBe(true);
    expect(czyMartwy({ status: 410 })).toBe(true);
    expect(czyMartwy({ blad: 'ENOTFOUND' })).toBe(true);
  });

  test('blokady, przeciążenia i timeouty nie są martwym linkiem', () => {
    for (const wynik of [{ status: 403 }, { status: 429 }, { status: 503 }, { blad: 'timeout' }, { blad: 'ECONNRESET' }, { status: 200 }]) {
      expect(czyMartwy(wynik)).toBe(false);
    }
  });
});

describe('znajdzKopie', () => {
  const atrapa = (odpowiedz: unknown, zapytania: string[]) =>
    (async (url: string | URL | Request) => {
      zapytania.push(String(url));
      return new Response(JSON.stringify(odpowiedz));
    }) as typeof fetch;

  test('koduje URL i zwraca kopię przez https', async () => {
    const zapytania: string[] = [];
    const kopia = await znajdzKopie(
      'https://a.pl/x?p=1&q=2',
      atrapa({ archived_snapshots: { closest: { available: true, status: '200', url: 'http://web.archive.org/web/2026/https://a.pl' } } }, zapytania)
    );
    expect(kopia).toBe('https://web.archive.org/web/2026/https://a.pl');
    expect(zapytania[0]).toContain(`url=${encodeURIComponent('https://a.pl/x?p=1&q=2')}`);
  });

  test('kopia, która sama jest błędem, nie liczy się', async () => {
    const kopia = await znajdzKopie(
      'https://a.pl/',
      atrapa({ archived_snapshots: { closest: { available: true, status: '404', url: 'http://web.archive.org/web/2026/https://a.pl/' } } }, [])
    );
    expect(kopia).toBeNull();
  });

  test('adres spoza web.archive.org się nie liczy', async () => {
    for (const url of ['javascript:alert(1)', 'https://zly.example/web/2026/https://a.pl/']) {
      const kopia = await znajdzKopie(
        'https://a.pl/',
        atrapa({ archived_snapshots: { closest: { available: true, status: '200', url } } }, [])
      );
      expect(kopia).toBeNull();
    }
  });

  test('brak kopii', async () => {
    expect(await znajdzKopie('https://a.pl/', atrapa({ archived_snapshots: {} }, []))).toBeNull();
  });
});

describe('zaktualizujMape', () => {
  test('dopisuje kopie, zbiera linki bez kopii, zachowuje stare wpisy', () => {
    const stara = { 'https://stary.pl/': { archiwum: 'https://web.archive.org/web/1/https://stary.pl/', sprawdzono: '2026-12-01' } };
    const { mapa, bezKopii } = zaktualizujMape(
      stara,
      [
        { url: 'https://a.pl/', kopia: 'https://web.archive.org/web/2/https://a.pl/' },
        { url: 'https://b.pl/', kopia: null },
      ],
      '2026-12-14'
    );
    expect(mapa).toEqual({
      ...stara,
      'https://a.pl/': { archiwum: 'https://web.archive.org/web/2/https://a.pl/', sprawdzono: '2026-12-14' },
    });
    expect(bezKopii).toEqual(['https://b.pl/']);
  });
});

describe('zapiszMape', () => {
  test('posortowane klucze, wcięcie 2, nowa linia na końcu', () => {
    const w = { archiwum: 'x', sprawdzono: '2026-12-14' };
    expect(zapiszMape({ 'https://b.pl/': w, 'https://a.pl/': w })).toBe(
      '{\n  "https://a.pl/": {\n    "archiwum": "x",\n    "sprawdzono": "2026-12-14"\n  },\n  "https://b.pl/": {\n    "archiwum": "x",\n    "sprawdzono": "2026-12-14"\n  }\n}\n'
    );
  });
});

describe('czyAwaria', () => {
  test('ponad 30% martwych to awaria sieci, nie martwe linki', () => {
    expect(czyAwaria(4, 10)).toBe(true);
    expect(czyAwaria(3, 10)).toBe(false);
    expect(czyAwaria(0, 0)).toBe(false);
  });
});

describe('linkiZTresciWpisu', () => {
  test('bierze tylko linki z treści wpisu, pomija menu, stopkę, własne domeny i błędne adresy', () => {
    const html =
      '<header><a href="https://calendly.com/x">Umów</a></header>' +
      '<div data-tresc-wpisu><p><a href="https://a.pl/x?p=1&#x26;q=2">a</a>' +
      '<a href="https://redpulse.tech/blog/">r</a><a href="https://www.redpulse.tech/">w</a>' +
      '<a href="https://web.archive.org/web/1/x">k</a><a href="https://notredpulse.tech/">n</a>' +
      '<a href="https://[zly">z</a></p><pre><a href="https://kod.pl/">c</a></pre></div>' +
      '<span data-koniec-tresci hidden></span>' +
      '<footer><a href="https://github.com/x">gh</a></footer>';
    expect(linkiZTresciWpisu(html)).toEqual(['https://a.pl/x?p=1&q=2', 'https://notredpulse.tech/']);
  });

  test('strona bez znacznika treści (lista wpisów) nie daje linków', () => {
    expect(linkiZTresciWpisu('<a href="https://a.pl/">a</a>')).toEqual([]);
  });
});
