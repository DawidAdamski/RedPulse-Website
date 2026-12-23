import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sprawdzLinki, wyciagnijLinki } from './sprawdz-linki';

let katalog: string;

const strona = (tresc: string) => `<!DOCTYPE html><html><body>${tresc}</body></html>`;

async function zapisz(sciezka: string, tresc: string) {
  const pelna = join(katalog, sciezka);
  await mkdir(join(pelna, '..'), { recursive: true });
  await writeFile(pelna, tresc);
}

// Każdy test ma własną stronę źródłową, więc wynik filtrujemy po pliku.
const bledyDla = async (plik: string) => (await sprawdzLinki(katalog)).filter((b) => b.plik === plik);

beforeAll(async () => {
  katalog = await mkdtemp(join(tmpdir(), 'linki-'));
  await zapisz('index.html', strona('<section id="about">O mnie</section>'));
  await zapisz('blog/index.html', strona('<h1>Blog</h1>'));
  await zapisz('blog/rss.xml', '<rss/>');
  await zapisz('media/a.svg', '<svg/>');
  await zapisz('a.html', strona('A'));
  await zapisz('blog/x/index.html', strona('<section id="level-2">Poziom 2</section>'));

  await zapisz('t/istniejace/index.html', strona(
    '<a href="/">/</a><a href="/blog/">blog/</a><a href="/blog">blog</a>' +
      '<a href="/blog/rss.xml">rss</a><img src="/media/a.svg">'
  ));
  await zapisz('t/brak-strony/index.html', strona('<a href="/nie-ma/">x</a>'));
  await zapisz('t/kotwice-pl/index.html', strona(
    '<h3 id="pułapki">Pułapki</h3><a href="#pu%C5%82apki">a</a><a href="#pułapki">b</a>'
  ));
  await zapisz('t/kotwice-obce/index.html', strona(
    '<a href="/#about">o</a><a href="/blog/x/#level-2">l2</a>'
  ));
  await zapisz('t/brak-kotwicy/index.html', strona('<a href="/blog/x/#brak">x</a>'));
  await zapisz('t/pomijane/index.html', strona(
    '<a href="#">logo</a><a href="">pusty</a><a href="#top">góra</a>' +
      '<script src="//cdn.example.com/a.js"></script><a href="https://example.com/">z</a>' +
      '<a href="mailto:a@b.pl">m</a><a href="tel:+48123">t</a>'
  ));
  await zapisz('t/zly-zapis/index.html', strona('<a href="#%E0%A4%A">x</a>'));
  await zapisz('t/zapytanie/index.html', strona('<a href="/a?x=1&#x26;y=2">a</a>'));
});

afterAll(async () => {
  await rm(katalog, { recursive: true, force: true });
});

describe('sprawdzLinki', () => {
  test('istniejące strony i pliki nie są błędem', async () => {
    expect(await bledyDla('t/istniejace/index.html')).toEqual([]);
  });

  test('brak strony docelowej to błąd', async () => {
    const bledy = await bledyDla('t/brak-strony/index.html');
    expect(bledy).toHaveLength(1);
    expect(bledy[0].link).toBe('/nie-ma/');
    expect(bledy[0].powod).toContain('brak strony');
  });

  test('kotwica z polskimi znakami, surowa i zakodowana', async () => {
    expect(await bledyDla('t/kotwice-pl/index.html')).toEqual([]);
  });

  test('kotwice na innych stronach', async () => {
    expect(await bledyDla('t/kotwice-obce/index.html')).toEqual([]);
  });

  test('brak kotwicy na stronie docelowej to błąd', async () => {
    const bledy = await bledyDla('t/brak-kotwicy/index.html');
    expect(bledy).toHaveLength(1);
    expect(bledy[0].powod).toContain('brak kotwicy');
  });

  test('linki techniczne i zewnętrzne są pomijane', async () => {
    expect(await bledyDla('t/pomijane/index.html')).toEqual([]);
  });

  test('zły zapis procentowy to błąd, nie wyjątek', async () => {
    const bledy = await bledyDla('t/zly-zapis/index.html');
    expect(bledy).toHaveLength(1);
    expect(bledy[0].powod).toContain('zły zapis');
  });

  test('zapytanie z encją &#x26; jest obcinane', async () => {
    expect(await bledyDla('t/zapytanie/index.html')).toEqual([]);
  });
});

describe('wyciagnijLinki', () => {
  test('pomija kod i zwykły tekst', () => {
    expect(wyciagnijLinki('<pre><code>href="/nie-ma/"</code></pre><p>tekst href="/x/" w akapicie</p>')).toEqual([]);
  });

  test('zbiera href i src z tagów', () => {
    expect(wyciagnijLinki('<a class="k" href="/a/">a</a><img alt="x" src="/b.svg">')).toEqual(['/a/', '/b.svg']);
  });
});
