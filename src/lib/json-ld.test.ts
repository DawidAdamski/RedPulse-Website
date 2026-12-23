import { expect, test } from 'bun:test';
import { jsonLd } from './json-ld';

test('tekst z </script> nie zamyka znacznika', () => {
  const wynik = jsonLd({ headline: 'Jak działa </script><b>x</b> w HTML' });
  expect(wynik).not.toContain('<');
  expect(wynik).not.toContain('>');
});

test('po odczytaniu jako JSON dane są identyczne', () => {
  const dane = { headline: 'A & B </script> <!-- c -->', linia: 'a\u2028b\u2029c', n: 3 };
  expect(JSON.parse(jsonLd(dane))).toEqual(dane);
});

test('separatory linii U+2028 i U+2029 są zakodowane', () => {
  const wynik = jsonLd({ t: 'a\u2028b\u2029c' });
  expect(wynik).not.toMatch(/[\u2028\u2029]/);
});
