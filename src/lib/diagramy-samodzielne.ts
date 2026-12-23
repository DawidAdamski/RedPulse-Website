/**
 * Diagram z własnymi stylami, czcionkami i animacją w pliku: eksport z Archify
 * (poznajemy go po atrybucie data-quality-profile na <svg>). Celowo zostaje
 * zwykłym <img>: wstawDiagramy go nie osadza, więc style nie wyciekają na stronę.
 * Testy pozwalają mu tylko na <style>; zasady: docs/CONTENT.md, „Diagramy z ruchem”.
 */
export const jestSamodzielny = (svg: string): boolean =>
  /\sdata-quality-profile="/.test(svg.match(/<svg\b[^>]*>/)?.[0] ?? '');
