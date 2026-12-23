/**
 * Ruch na stronie głównej, raz, gdy sekcja wejdzie na ekran:
 * - liczby z [data-licz] w „O mnie” odliczają się od zera (src/lib/licznik.ts),
 * - kroki procesu wchodzą po kolei, a czerwony puls przebiega przez nie i gaśnie.
 *
 * Stan w atrybucie data-ruch-stan, jak przy diagramach bloga:
 *   brak   – skrypt jeszcze nie zdecydował, wszystko widać,
 *   czeka  – część ukryta lub liczba na zerze, czeka na start,
 *   gotowe – pełny obraz.
 * Każdy błąd kończy się stanem „gotowe” i wartością końcową.
 */
import { rozbierz, tekstWChwili } from '../lib/licznik';

// Kroki procesu: start, gdy górna krawędź listy minie 65% wysokości ekranu.
const START_KROKOW = { rootMargin: '0px 0px -35% 0px', threshold: 0 };
// Liczba jest mała: start, gdy cała jest na ekranie. Z marginesem jak wyżej
// mogłaby stać na dole ekranu jako „0+”, dopóki ktoś nie przewinie dalej.
const START_LICZNIKA = { threshold: 1 };
const LICZENIE = 1200;
// outQuad
const KRZYWA = 'cubic-bezier(0.5, 1, 0.89, 1)';
const KARTA = { czas: 450, odstep: 350 };
const PULS = { czas: 900, opoznienie: 150 };

const jestLicznikiem = (el: HTMLElement) => el.hasAttribute('data-licz');

function zakoncz(el: HTMLElement): void {
  el.dataset.ruchStan = 'gotowe';
  if (jestLicznikiem(el)) {
    el.textContent = el.dataset.licz ?? el.textContent;
    el.style.removeProperty('min-width');
    return;
  }
  // Stan „gotowe” najpierw: po anulowaniu animacji karty mają już pełne krycie z CSS.
  for (const a of el.getAnimations({ subtree: true })) a.cancel();
}

async function przygotuj(el: HTMLElement): Promise<void> {
  if (jestLicznikiem(el)) {
    const r = rozbierz(el.dataset.licz ?? '');
    if (!r) throw new Error('nierozpoznana liczba');
    // Szerokość wartości końcowej w docelowym kroju, żeby liczba nie skakała.
    await document.fonts.ready;
    el.style.minWidth = `${el.getBoundingClientRect().width}px`;
    el.textContent = tekstWChwili(r, 0);
  }
  el.dataset.ruchStan = 'czeka';
}

function policz(el: HTMLElement): Promise<void> {
  const r = rozbierz(el.dataset.licz ?? '');
  if (!r) return Promise.resolve();
  return new Promise((gotowe, blad) => {
    const t0 = performance.now();
    const klatka = (teraz: number) => {
      try {
        const t = (teraz - t0) / LICZENIE;
        el.textContent = tekstWChwili(r, t);
        if (t < 1) requestAnimationFrame(klatka);
        else gotowe();
      } catch (e) {
        blad(e);
      }
    };
    requestAnimationFrame(klatka);
  });
}

async function zagrajKroki(lista: HTMLElement): Promise<void> {
  // Na telefonie karty stoją w kolumnie: puls biegnie pionowo wzdłuż ich lewej krawędzi.
  const os = matchMedia('(max-width: 900px)').matches ? 'scaleY' : 'scaleX';
  const animacje: Animation[] = [];
  lista.querySelectorAll<HTMLElement>('.step').forEach((karta, i) => {
    const start = i * KARTA.odstep;
    animacje.push(
      karta.animate(
        [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: KARTA.czas, delay: start, easing: KRZYWA, fill: 'both' }
      )
    );
    const puls = karta.querySelector<HTMLElement>('.step-puls');
    if (!puls) return;
    animacje.push(
      puls.animate(
        [
          { transform: `${os}(0)`, opacity: 1 },
          { transform: `${os}(1)`, opacity: 1, offset: 0.55 },
          { transform: `${os}(1)`, opacity: 0 },
        ],
        { duration: PULS.czas, delay: start + PULS.opoznienie, easing: 'ease-out' }
      )
    );
  });
  await Promise.all(animacje.map((a) => a.finished));
}

async function zagraj(el: HTMLElement): Promise<void> {
  try {
    if (jestLicznikiem(el)) await policz(el);
    else await zagrajKroki(el);
  } catch {
    // Pokaż pełny obraz.
  } finally {
    zakoncz(el);
  }
}

export function uruchomRuchGlownej(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window) || typeof Element.prototype.animate !== 'function') return;

  const cele = [...document.querySelectorAll<HTMLElement>('[data-licz], .process-steps')];
  if (cele.length === 0) return;

  const startuj: IntersectionObserverCallback = (wpisy, obserwator) => {
    for (const wpis of wpisy) {
      if (!wpis.isIntersecting) continue;
      obserwator.unobserve(wpis.target);
      void zagraj(wpis.target as HTMLElement);
    }
  };
  const startKrokow = new IntersectionObserver(startuj, START_KROKOW);
  const startLicznika = new IntersectionObserver(startuj, START_LICZNIKA);

  // Pierwsze powiadomienie przychodzi po ułożeniu strony i przewinięciu do kotwicy
  // albo zapamiętanego miejsca. Co już widać, zostaje w spokoju: bez mignięcia.
  const pierwszy = new IntersectionObserver((wpisy) => {
    for (const wpis of wpisy) {
      const el = wpis.target as HTMLElement;
      pierwszy.unobserve(el);
      if (wpis.isIntersecting) {
        el.dataset.ruchStan = 'gotowe';
        continue;
      }
      przygotuj(el).then(
        () => (jestLicznikiem(el) ? startLicznika : startKrokow).observe(el),
        () => zakoncz(el)
      );
    }
  });

  for (const el of cele) pierwszy.observe(el);
}
