import { describe, expect, test } from 'bun:test';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sprawdzKatalog, znajdzZnaczniki } from './znaczniki';

describe('znajdzZnaczniki', () => {
  test('znacznik z opisem, który 28.12.2026 wyszedł na stronę', () => {
    expect(znajdzZnaczniki('<li>artykuł roboczy, 2026 [X: link do opisu silnika SAFE].</li>')).toEqual([
      '[X: link do opisu silnika SAFE]',
    ]);
  });

  test('pusty znacznik i znacznik bez zamknięcia', () => {
    expect(znajdzZnaczniki('<p>Kosztuje [X] zł, czyli [X: ile</p>')).toEqual(['[X]', '[X: ile']);
  });

  test('oferta i wykres, których szablon nie podmienił', () => {
    expect(znajdzZnaczniki('<p>{{oferta:email}} i {{ wykres:tco.przeciecie }}</p>')).toEqual([
      '{{oferta:email}}',
      '{{ wykres:tco.przeciecie }}',
    ]);
  });

  test('powtórzony znacznik raz', () => {
    expect(znajdzZnaczniki('[X] [X]')).toEqual(['[X]']);
  });

  test('zwykła treść, przypisy, pola wyboru i przykłady kodu przechodzą', () => {
    expect(znajdzZnaczniki('<a href="#zrodlo-1">[1]</a> [x] KAL-XXX-001 {{ inne }}')).toEqual([]);
    expect(znajdzZnaczniki('<pre class="a"><span>[X: przykład]</span></pre><code>{{oferta:email}}</code>')).toEqual([]);
  });
});

test('sprawdzKatalog podaje plik i pomija inne rozszerzenia', () => {
  const dist = mkdtempSync(join(tmpdir(), 'znaczniki-'));
  mkdirSync(join(dist, 'blog/wpis'), { recursive: true });
  writeFileSync(join(dist, 'index.html'), '<p>ok</p>');
  writeFileSync(join(dist, 'blog/wpis/index.html'), '<p>[X: liczba]</p>');
  writeFileSync(join(dist, 'skrypt.js'), '"[X]"');
  expect(sprawdzKatalog(dist)).toEqual(['blog/wpis/index.html: [X: liczba]']);
});
