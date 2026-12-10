import { describe, expect, test } from 'bun:test';
import { zbudujSpis } from './spis-tresci';
import { rozwinEncje } from './encje';

describe('zbudujSpis', () => {
  test('zbiera h3 z id z każdego poziomu, pomija h3 bez id', () => {
    const [a] = zbudujSpis(['<h2 id="x">X</h2><h3 id="krok-1">Krok 1</h3><h3>Bez id</h3>']);
    expect(a.naglowki).toEqual([{ id: 'krok-1', tekst: 'Krok 1' }]);
  });

  test('powtórzone id w innym poziomie dostaje przyrostek', () => {
    const w = zbudujSpis(['<h3 id="pulapki">Pułapki</h3>', '<h3 id="pulapki">Pułapki</h3>']);
    expect(w[1].naglowki[0].id).toBe('pulapki-2');
    expect(w[1].html).toBe('<h3 id="pulapki-2">Pułapki</h3>');
  });

  test('przyrostek omija id już zajęte przez slugger Astro', () => {
    const w = zbudujSpis(['<h3 id="x">X</h3><h3 id="x-2">X</h3>', '<h3 id="x">X</h3>']);
    expect(w[1].naglowki[0].id).toBe('x-3');
  });

  test('przyrostek omija id sekcji level-N', () => {
    const w = zbudujSpis(['<h3 id="level-2">A</h3>', '<h3 id="b">B</h3>']);
    expect(w[0].naglowki[0].id).toBe('level-2-2');
  });

  test('h3 nie dostaje id zajętego przez inny element we wcześniejszym poziomie', () => {
    const w = zbudujSpis(['<h2 id="pułapki">P</h2>', '<h3 id="pułapki">P</h3>']);
    expect(w[1].naglowki[0].id).toBe('pułapki-2');
  });

  test('tekst bez tagów i z rozwiniętymi encjami Astro', () => {
    const [a] = zbudujSpis(['<h3 id="g"><code>gate.py</code> &#x26; sędzia</h3>']);
    expect(a.naglowki[0].tekst).toBe('gate.py & sędzia');
  });

  test('h3 z dodatkowymi atrybutami zostaje nienaruszony poza id', () => {
    const [a] = zbudujSpis(['<h3 id="a" class="k">A</h3>']);
    expect(a.html).toBe('<h3 id="a" class="k">A</h3>');
  });
});

describe('rozwinEncje', () => {
  test('rozwija encje nazwane i liczbowe', () => {
    expect(rozwinEncje('a &amp; b &#x26; c &#38; &lt;x&gt; &quot;q&quot; &#322;')).toBe('a & b & c & <x> "q" ł');
  });
});
