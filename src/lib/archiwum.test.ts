import { expect, test } from 'bun:test';
import { podmienArchiwum } from './archiwum';

const mapa = {
  'https://a.pl/x?p=1&q=2': {
    archiwum: 'https://web.archive.org/web/2026/https://a.pl/x?p=1&q=2',
    sprawdzono: '2026-12-14',
  },
};

test('link z mapy prowadzi do kopii', () => {
  expect(podmienArchiwum('<a href="https://a.pl/x?p=1&#x26;q=2">A</a>', mapa)).toBe(
    '<a href="https://web.archive.org/web/2026/https://a.pl/x?p=1&#x26;q=2" title="kopia z archive.org">A</a>'
  );
});

test('link spoza mapy i pusta mapa bez zmian', () => {
  const html = '<a href="https://b.pl/">B</a>';
  expect(podmienArchiwum(html, mapa)).toBe(html);
  expect(podmienArchiwum(html, {})).toBe(html);
});

test('istniejący title zastąpiony, class i rel zostają', () => {
  expect(
    podmienArchiwum('<a class="ref" href="https://a.pl/x?p=1&#x26;q=2" title="stary" rel="noopener">A</a>', mapa)
  ).toBe(
    '<a class="ref" href="https://web.archive.org/web/2026/https://a.pl/x?p=1&#x26;q=2" title="kopia z archive.org" rel="noopener">A</a>'
  );
});

test('wpis spoza web.archive.org nie trafia do linku', () => {
  const html = '<a href="https://a.pl/">A</a>';
  for (const archiwum of ['javascript:alert(1)', 'https://zly.example/web/2026/https://a.pl/', 'http://web.archive.org/web/2026/https://a.pl/']) {
    expect(podmienArchiwum(html, { 'https://a.pl/': { archiwum, sprawdzono: '2026-12-14' } })).toBe(html);
  }
});
