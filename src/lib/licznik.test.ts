import { describe, expect, test } from 'bun:test';
import { czyLiczyc, rozbierz, tekstWChwili } from './licznik';

describe('rozbierz', () => {
  test('liczba z przyrostkiem', () => {
    expect(rozbierz('2000+')).toEqual({ przed: '', liczba: 2000, po: '+', miejsca: 0 });
  });

  test('znak przed, ułamek z przecinkiem i słowo po', () => {
    expect(rozbierz('~1,5 mln')).toEqual({ przed: '~', liczba: 1.5, po: ' mln', miejsca: 1 });
  });

  test.each(['24/7', 'ponad 10', '', 'abc', '2,000+', '2 000+', '2 000+'])('nie rozpoznaje: %p', (tekst) => {
    expect(rozbierz(tekst)).toBeNull();
  });
});

describe('czyLiczyc', () => {
  test('liczy zwykłą liczbę', () => {
    expect(czyLiczyc('2000+')).toBe(true);
  });

  // Brand book §12: 24 h to czas reakcji; rosnący od zera czas zaciera ten sens.
  test.each(['24h', '15 min', '3 dni', '48 hours', '2 Days', '1 godz.', 'abc', '48 godzin', '2 godziny', '30 minutes', '2 weeks', '5 sekund', '12 hrs', '1 tydzień', '3 miesiące', '6 months'])('nie liczy: %p', (tekst) => {
    expect(czyLiczyc(tekst)).toBe(false);
  });
});

describe('tekstWChwili', () => {
  const r2000 = rozbierz('2000+')!;

  test('start, połowa (outQuad) i koniec', () => {
    expect(tekstWChwili(r2000, 0)).toBe('0+');
    expect(tekstWChwili(r2000, 0.5)).toBe('1500+');
    expect(tekstWChwili(r2000, 1)).toBe('2000+');
  });

  test('postęp poza zakresem jest przycinany', () => {
    expect(tekstWChwili(r2000, 2)).toBe('2000+');
    expect(tekstWChwili(r2000, -1)).toBe('0+');
  });

  test('zachowuje przecinek dziesiętny i otoczenie', () => {
    expect(tekstWChwili(rozbierz('~1,5 mln')!, 1)).toBe('~1,5 mln');
    expect(tekstWChwili(rozbierz('~1,5 mln')!, 0)).toBe('~0,0 mln');
  });
});
