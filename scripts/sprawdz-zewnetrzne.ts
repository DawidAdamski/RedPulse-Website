// Cotygodniowe sprawdzanie linków zewnętrznych we wpisach bloga (dist/blog,
// dist/en/blog). Martwy link z kopią w Wayback Machine trafia do mapy
// src/data/archiwum-linkow.json (podmiana przy budowaniu, src/lib/archiwum.ts),
// bez kopii do raportu. Uruchomienie: bun scripts/sprawdz-zewnetrzne.ts dist
// Raport w Markdownie idzie na stdout i jest treścią PR otwieranego przez workflow.
import { lookup } from 'node:dns/promises';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { rozwinEncje } from '../src/lib/encje';
import { czyKopiaArchiwum, type MapaArchiwum } from '../src/lib/archiwum';

const PLIK_MAPY = 'src/data/archiwum-linkow.json';
const LIMIT_MS = 10_000;
const ROWNOLEGLE = 8;
const PROG_AWARII = 0.3;
const NAGLOWKI = { 'User-Agent': 'RedPulse-link-check' };

export function czyMartwy(wynik: { status?: number; blad?: string }): boolean {
  if (wynik.blad) return wynik.blad === 'ENOTFOUND';
  return wynik.status === 404 || wynik.status === 410;
}

export async function znajdzKopie(url: string, pobierz: typeof fetch): Promise<string | null> {
  const odpowiedz = await pobierz(`https://archive.org/wayback/available?url=${encodeURIComponent(url)}`, {
    headers: NAGLOWKI,
    signal: AbortSignal.timeout(LIMIT_MS),
  });
  const dane = (await odpowiedz.json()) as {
    archived_snapshots?: { closest?: { available?: boolean; status?: string; url?: string } };
  };
  const kopia = dane.archived_snapshots?.closest;
  if (!kopia?.available || kopia.status !== '200' || !kopia.url) return null;
  const adres = kopia.url.replace(/^http:\/\//, 'https://');
  return czyKopiaArchiwum(adres) ? adres : null;
}

export function zaktualizujMape(
  mapa: MapaArchiwum,
  wyniki: { url: string; kopia: string | null }[],
  dzis: string
): { mapa: MapaArchiwum; bezKopii: string[] } {
  const nowa: MapaArchiwum = { ...mapa };
  const bezKopii: string[] = [];
  for (const { url, kopia } of wyniki) {
    if (kopia) nowa[url] = { archiwum: kopia, sprawdzono: dzis };
    else bezKopii.push(url);
  }
  return { mapa: nowa, bezKopii };
}

export function zapiszMape(mapa: MapaArchiwum): string {
  const posortowana = Object.fromEntries(
    Object.keys(mapa)
      .sort()
      .map((url) => [url, { archiwum: mapa[url].archiwum, sprawdzono: mapa[url].sprawdzono }])
  );
  return `${JSON.stringify(posortowana, null, 2)}\n`;
}

export function czyAwaria(martwe: number, wszystkie: number): boolean {
  return wszystkie > 0 && martwe / wszystkie > PROG_AWARII;
}

// Linki zewnętrzne tylko z treści wpisu: od znacznika data-tresc-wpisu do
// data-koniec-tresci (oba w szablonie wpisu). Menu i stopka strony nie
// przechodzą przez podmianę na kopie, więc nie mogą trafić do mapy.
export function linkiZTresciWpisu(html: string): string[] {
  const start = html.indexOf('data-tresc-wpisu');
  const koniec = html.indexOf('data-koniec-tresci', start);
  if (start < 0 || koniec < 0) return [];
  const tresc = html.slice(start, koniec).replace(/<pre[\s\S]*?<\/pre>/gi, '');
  const linki: string[] = [];
  for (const [, href] of tresc.matchAll(/<a\b[^>]*\shref="(https?:\/\/[^"]+)"/gi)) {
    const url = rozwinEncje(href);
    let host: string;
    try {
      host = new URL(url).hostname;
    } catch {
      continue;
    }
    if (host === 'redpulse.tech' || host.endsWith('.redpulse.tech') || host === 'web.archive.org') continue;
    if (!linki.includes(url)) linki.push(url);
  }
  return linki;
}

async function linkiZWpisow(dist: string): Promise<string[]> {
  const linki = new Set<string>();
  for (const podkatalog of ['blog', 'en/blog']) {
    let wpisy;
    try {
      wpisy = await readdir(join(dist, podkatalog), { recursive: true, withFileTypes: true });
    } catch {
      continue;
    }
    for (const w of wpisy) {
      if (!w.isFile() || !w.name.endsWith('.html')) continue;
      for (const url of linkiZTresciWpisu(await readFile(join(w.parentPath, w.name), 'utf8'))) linki.add(url);
    }
  }
  return [...linki].sort();
}

async function sprawdzLink(url: string): Promise<{ status?: number; blad?: string }> {
  try {
    await lookup(new URL(url).hostname);
  } catch (e) {
    return { blad: (e as { code?: string }).code ?? 'dns' };
  }
  const zapytaj = (method: string) =>
    fetch(url, { method, headers: NAGLOWKI, redirect: 'follow', signal: AbortSignal.timeout(LIMIT_MS) });
  try {
    let odp = await zapytaj('HEAD');
    // HEAD bywa nieobsługiwany albo fałszywie zwraca 404; martwy wynik potwierdza GET.
    if (odp.status === 405 || czyMartwy({ status: odp.status })) odp = await zapytaj('GET');
    return { status: odp.status };
  } catch (e) {
    const nazwa = (e as Error).name;
    return { blad: nazwa === 'TimeoutError' ? 'timeout' : nazwa };
  }
}

async function poKolei<T, W>(elementy: T[], ile: number, f: (e: T) => Promise<W>): Promise<W[]> {
  const wyniki: W[] = new Array(elementy.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(ile, elementy.length) }, async () => {
      while (i < elementy.length) {
        const k = i++;
        wyniki[k] = await f(elementy[k]);
      }
    })
  );
  return wyniki;
}

if (import.meta.main) {
  const dist = process.argv[2] ?? 'dist';
  const stara = JSON.parse(await readFile(PLIK_MAPY, 'utf8')) as MapaArchiwum;
  const doSprawdzenia = (await linkiZWpisow(dist)).filter((url) => !stara[url]);
  const statusy = await poKolei(doSprawdzenia, ROWNOLEGLE, sprawdzLink);
  const martwe = doSprawdzenia.filter((_, k) => czyMartwy(statusy[k]));

  if (czyAwaria(martwe.length, doSprawdzenia.length)) {
    console.error(`Martwych ${martwe.length} z ${doSprawdzenia.length}: to wygląda na awarię sieci. Mapy nie zmieniam.`);
    process.exit(2);
  }

  const wyniki = await poKolei(martwe, ROWNOLEGLE, async (url) => ({
    url,
    kopia: await znajdzKopie(url, fetch).catch(() => null),
  }));
  const dzis = new Date().toISOString().slice(0, 10);
  const { mapa, bezKopii } = zaktualizujMape(stara, wyniki, dzis);
  const tresc = zapiszMape(mapa);
  if (tresc !== zapiszMape(stara)) await writeFile(PLIK_MAPY, tresc);

  const podmienione = wyniki.filter((w) => w.kopia);
  console.log(`## Linki zewnętrzne (${dzis})\n`);
  console.log(`Sprawdzone: ${doSprawdzenia.length}, martwe: ${martwe.length}.\n`);
  console.log('### Podmienione na kopię z archive.org\n');
  console.log(podmienione.length ? podmienione.map((w) => `- ${w.url} → ${w.kopia}`).join('\n') : '- brak');
  console.log('\n### Bez kopii, do ręcznej poprawki\n');
  console.log(bezKopii.length ? bezKopii.map((u) => `- ${u}`).join('\n') : '- brak');
}
