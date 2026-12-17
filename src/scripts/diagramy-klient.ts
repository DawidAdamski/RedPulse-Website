/**
 * Uruchamia ruch diagramów we wpisie: ukrywa części diagramów, które są jeszcze
 * pod ekranem, i odtwarza je raz, gdy diagram wejdzie na ekran.
 *
 * Stan siedzi w atrybucie data-ruch-stan na .diagram-plotno:
 *   brak     – jeszcze nieobejrzany przez skrypt,
 *   czeka    – części ukryte (CSS), czeka na wejście na ekran,
 *   gotowe   – pełny obraz, nic więcej się nie dzieje.
 * Każdy błąd kończy się stanem „gotowe”, więc diagram nigdy nie zostaje pusty.
 */

const PROG = 0.35;

async function zagraj(plotno: HTMLElement): Promise<void> {
  try {
    const { odtworz, planDiagramu } = await import('./diagramy-silnik');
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
    { threshold: PROG }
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
    }
  };

  skanuj();
  new MutationObserver(skanuj).observe(document.body, { childList: true, subtree: true });
}
