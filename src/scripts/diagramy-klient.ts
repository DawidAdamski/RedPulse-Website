/**
 * Uruchamia ruch diagramów we wpisie: ukrywa części diagramów, które są jeszcze
 * pod ekranem, i odtwarza je raz, gdy górna krawędź diagramu minie 65% ekranu.
 *
 * Stan siedzi w atrybucie data-ruch-stan na .diagram-plotno:
 *   brak     – jeszcze nieobejrzany przez skrypt,
 *   czeka    – części ukryte (CSS), czeka na wejście na ekran,
 *   gotowe   – pełny obraz, nic więcej się nie dzieje.
 * Każdy błąd kończy się stanem „gotowe”, więc diagram nigdy nie zostaje pusty.
 */

// Start, gdy górna krawędź diagramu minie 65% wysokości ekranu. Margines zamiast
// progu ułamka: diagram wyższy niż ekran nigdy nie byłby widoczny w 35%.
const START = '0px 0px -35% 0px';
// Silnik doczytujemy ekran wcześniej, żeby diagram nie stał pusty w czasie ładowania.
const ZAPAS = '0px 0px 100% 0px';

let silnik: Promise<typeof import('./diagramy-silnik')> | null = null;
const wczytajSilnik = () => (silnik ??= import('./diagramy-silnik'));

async function zagraj(plotno: HTMLElement): Promise<void> {
  try {
    const { odtworz, planDiagramu } = await wczytajSilnik();
    await odtworz(plotno, planDiagramu(plotno));
  } catch {
    // Brak sieci albo błąd animacji: pokaż gotowy diagram.
  } finally {
    plotno.dataset.ruchStan = 'gotowe';
  }
}

export function uruchomDiagramy(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window) || typeof Element.prototype.animate !== 'function') return;

  const obserwator = new IntersectionObserver(
    (wpisy) => {
      for (const wpis of wpisy) {
        if (!wpis.isIntersecting) continue;
        const plotno = wpis.target as HTMLElement;
        obserwator.unobserve(plotno);
        void zagraj(plotno);
      }
    },
    { rootMargin: START, threshold: 0 }
  );

  const zwiadowca = new IntersectionObserver(
    (wpisy) => {
      if (!wpisy.some((w) => w.isIntersecting)) return;
      zwiadowca.disconnect();
      // Błąd ładowania obsłuży zagraj(); tu tylko nie zostawiamy odrzuconej obietnicy bez obsługi.
      wczytajSilnik().catch(() => {});
    },
    { rootMargin: ZAPAS, threshold: 0 }
  );

  // Treść wpisu montuje Vue (client:visible), więc węzły mogą się pojawić
  // albo wymienić po starcie skryptu: obserwator zamiast jednorazowego skanu.
  const skanuj = () => {
    for (const plotno of document.querySelectorAll<HTMLElement>('[data-ruch-jest]:not([data-ruch-stan])')) {
      // Diagram już (choćby częściowo) na ekranie zostaje w spokoju: bez mignięcia.
      if (plotno.getBoundingClientRect().top < innerHeight) {
        plotno.dataset.ruchStan = 'gotowe';
        continue;
      }
      plotno.dataset.ruchStan = 'czeka';
      obserwator.observe(plotno);
      zwiadowca.observe(plotno);
    }
  };

  skanuj();
  new MutationObserver(skanuj).observe(document.body, { childList: true, subtree: true });
}
