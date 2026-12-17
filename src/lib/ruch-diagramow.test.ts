import { describe, expect, test } from 'bun:test';
import { zaplanuj, type Ruch } from './ruch-diagramow';

const kroki = (...lista: [number, Ruch][]) => lista.map(([krok, ruch]) => ({ krok, ruch }));
const koniec = (plan: ReturnType<typeof zaplanuj>) => Math.max(...plan.map((k) => k.start + k.czas));

describe('zaplanuj', () => {
  test('kolejne kroki co 150 ms, wsun trwa 450 ms', () => {
    const plan = zaplanuj(kroki([1, 'wsun'], [2, 'wsun'], [3, 'wsun']));
    expect(plan.map((k) => k.start)).toEqual([0, 150, 300]);
    expect(plan.every((k) => k.czas === 450)).toBe(true);
  });

  test('grupy z tym samym numerem to jeden krok', () => {
    const plan = zaplanuj(kroki([1, 'wsun'], [2, 'wsun'], [2, 'wsun']));
    expect(plan.map((k) => k.krok)).toEqual([1, 2]);
  });

  test('rysuj trwa 600 ms i wygrywa w mieszanym kroku', () => {
    expect(zaplanuj(kroki([1, 'rysuj']))[0]).toMatchObject({ ruch: 'rysuj', czas: 600 });
    expect(zaplanuj(kroki([1, 'wsun'], [1, 'rysuj']))[0]).toMatchObject({ ruch: 'rysuj', czas: 600 });
  });

  test('zapal trwa 450 ms', () => {
    expect(zaplanuj(kroki([1, 'zapal']))[0]).toMatchObject({ ruch: 'zapal', czas: 450 });
  });

  test('20 kroków z rysuj jako przedostatnim mieści się w 1800 ms', () => {
    const lista = Array.from({ length: 20 }, (_, i) => [i + 1, i === 18 ? 'rysuj' : 'wsun'] as [number, Ruch]);
    expect(koniec(zaplanuj(kroki(...lista)))).toBeLessThanOrEqual(1800);
  });

  test('jeden krok startuje od zera', () => {
    expect(zaplanuj(kroki([4, 'wsun']))).toEqual([{ krok: 4, ruch: 'wsun', start: 0, czas: 450 }]);
  });

  test('numery z lukami w złej kolejności dostają kolejne pozycje', () => {
    const plan = zaplanuj(kroki([5, 'wsun'], [1, 'wsun'], [2, 'wsun']));
    expect(plan.map((k) => [k.krok, k.start])).toEqual([[1, 0], [2, 150], [5, 300]]);
  });

  test('pusta lista daje pusty plan', () => {
    expect(zaplanuj([])).toEqual([]);
  });
});
