/**
 * Dopisuje ruch do diagramów SVG wyeksportowanych z Archify.
 *
 * Eksport ma strzałki z numerem kroku (--step), ale stoi: ruch dodaje dopiero
 * skrypt w wersji HTML. Tu dopisujemy czysty CSS, który działa także w <img>:
 * czerwony punkt idzie po strzałkach w kolejności kroków, w pętli. Cały diagram
 * jest stale czytelny, a przy „ogranicz ruch” nic się nie rusza.
 *
 * Użycie: bun run ozyw public/media/blog/<slug>/*.svg
 * Można uruchamiać wielokrotnie. Pliki spoza Archify są pomijane.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { jestSamodzielny } from '../src/lib/diagramy-samodzielne';

const KROK_S = 0.9;
const PAUZA_S = 1.5;
const STYL = /<style id="ruch-archify">[\s\S]*?<\/style>/g;
const WARSTWA = /<g id="ruch-warstwa">[\s\S]*?<\/g>/g;
const STRZALKA = /<path\b[^>]*\sdata-animate="edge"[^>]*\/>/g;

const krokStrzalki = (path: string): number => Number(path.match(/--step:\s*(\d+)/)?.[1] ?? 0);

export function ozyw(svg: string): string {
  const czysty = svg.replace(STYL, '').replace(WARSTWA, '');
  // Numery kroków mogą mieć luki i powtórki; liczy się kolejność.
  const kroki = [...new Set((czysty.match(STRZALKA) ?? []).map(krokStrzalki))].sort((a, b) => a - b);
  if (!kroki.length) return svg;

  const calosc = kroki.length * KROK_S + PAUZA_S;
  const p = (ulamek: number) => `${((100 * KROK_S * ulamek) / calosc).toFixed(3)}%`;
  const czas = `${calosc.toFixed(1)}s`;

  const styl = `<style id="ruch-archify">
.ruch-punkt, .ruch-slad { opacity: 0; }
.ruch-punkt { fill: #c1272d; offset-rotate: 0deg; }
.ruch-slad { fill: none; stroke: #c1272d; stroke-width: 2.4px; }
@media (prefers-reduced-motion: no-preference) {
  .ruch-punkt { animation: ruch-punkt ${czas} linear calc(var(--k) * ${KROK_S}s) infinite; }
  .ruch-slad { animation: ruch-slad ${czas} linear calc(var(--k) * ${KROK_S}s) infinite; }
}
@keyframes ruch-punkt {
  0% { offset-distance: 0%; opacity: 0; }
  ${p(0.1)} { opacity: 1; }
  ${p(0.9)} { offset-distance: 100%; opacity: 1; }
  ${p(1)}, 100% { offset-distance: 100%; opacity: 0; }
}
@keyframes ruch-slad {
  0% { opacity: 0; }
  ${p(0.2)}, ${p(0.9)} { opacity: 0.75; }
  ${p(1.3)}, 100% { opacity: 0; }
}
</style>`;

  // Na wierzchu, żeby etykiety strzałek nie zasłaniały punktu.
  const warstwa = (czysty.match(STRZALKA) ?? [])
    .map((path) => {
      const d = path.match(/\sd="([^"]+)"/)?.[1];
      const k = kroki.indexOf(krokStrzalki(path));
      return d ? `<path class="ruch-slad" d="${d}" style="--k: ${k}"/><circle class="ruch-punkt" r="5" style="--k: ${k}; offset-path: path('${d}')"/>` : '';
    })
    .join('');

  return czysty.replace(/<\/svg>\s*$/, `<g id="ruch-warstwa">${warstwa}</g>${styl}</svg>\n`);
}

if (import.meta.main) {
  const pliki = process.argv.slice(2);
  if (!pliki.length) throw new Error('Użycie: bun run ozyw <plik.svg>...');
  for (const plik of pliki) {
    const svg = readFileSync(plik, 'utf8');
    if (!jestSamodzielny(svg)) {
      console.log(`pomijam (nie Archify): ${plik}`);
      continue;
    }
    writeFileSync(plik, ozyw(svg));
    console.log(`ruch: ${plik}`);
  }
}
