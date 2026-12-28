import { describe, expect, test } from 'bun:test';
import { ozyw } from './ozyw-archify';

const strzalka = (krok: number) =>
  `<path d="M 0 0 L 10 0" class="a-default" data-animate="edge" style="--step: ${krok};" marker-end="url(#a)"/>`;
const svg = (...kroki: number[]) => `<svg data-quality-profile="showcase">${kroki.map(strzalka).join('')}</svg>\n`;

describe('ozyw', () => {
  test('każda strzałka dostaje punkt, a luki w krokach znikają', () => {
    const wynik = ozyw(svg(0, 4, 4, 9));
    expect(wynik.match(/class="ruch-punkt"/g)).toHaveLength(4);
    expect([...wynik.matchAll(/<circle[^>]*--k: (\d+)/g)].map((m) => m[1])).toEqual(['0', '1', '1', '2']);
  });

  test('powtórne uruchomienie nic nie zmienia', () => {
    const raz = ozyw(svg(0, 1));
    expect(ozyw(raz)).toBe(raz);
  });

  test('ruch tylko bez „ogranicz ruch”, a punkt domyślnie niewidoczny', () => {
    const wynik = ozyw(svg(0));
    expect(wynik).toContain('prefers-reduced-motion: no-preference');
    expect(wynik).toContain('.ruch-punkt, .ruch-slad { opacity: 0; }');
  });

  test('plik bez strzałek zostaje bez zmian', () => {
    expect(ozyw(svg())).toBe(svg());
  });
});
