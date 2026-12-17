/**
 * Odtwarza ruch diagramu wbudowanym w przeglądarkę Web Animations API.
 * Jedyny plik, który wie, czym animujemy; ładowany dopiero, gdy diagram
 * wejdzie na ekran (import() w diagramy-klient.ts).
 */
import { zaplanuj, type KrokPlanu, type Ruch } from '../lib/ruch-diagramow';

// outQuad
const KRZYWA = 'cubic-bezier(0.5, 1, 0.89, 1)';
const OBRYSY = 'line, path, polyline, polygon, rect, circle, ellipse';

const KLATKI: Record<Exclude<Ruch, 'rysuj'>, Keyframe[]> = {
  wsun: [
    { opacity: 0, transform: 'translateY(12px)' },
    { opacity: 1, transform: 'none' },
  ],
  zapal: [
    { opacity: 0, transform: 'scale(0.96)' },
    { opacity: 1, transform: 'none' },
  ],
};

const ruchGrupy = (g: Element): Ruch => (g.getAttribute('data-ruch') as Ruch) ?? 'wsun';

export function planDiagramu(plotno: HTMLElement): KrokPlanu[] {
  return zaplanuj(
    [...plotno.querySelectorAll('[data-krok]')].map((g) => ({
      krok: Number(g.getAttribute('data-krok')),
      ruch: ruchGrupy(g),
    }))
  );
}

/** Elementy z widocznym obrysem; tylko je da się „narysować”. */
const zObrysem = (g: Element): SVGGeometryElement[] =>
  [...g.querySelectorAll<SVGGeometryElement>(OBRYSY)].filter((el) => {
    const s = getComputedStyle(el);
    return s.stroke !== 'none' && parseFloat(s.strokeWidth) > 0;
  });

function sprzatnij(plotno: HTMLElement, rysowane: SVGGeometryElement[]): void {
  for (const a of plotno.getAnimations({ subtree: true })) a.cancel();
  for (const el of rysowane) {
    el.removeAttribute('pathLength');
    el.style.removeProperty('stroke-dasharray');
    el.style.removeProperty('stroke-dashoffset');
  }
}

export async function odtworz(plotno: HTMLElement, plan: KrokPlanu[]): Promise<void> {
  const animacje: Animation[] = [];
  const rysowane: SVGGeometryElement[] = [];
  try {
    for (const { krok, start, czas } of plan) {
      for (const g of plotno.querySelectorAll<SVGGElement>(`[data-krok="${krok}"]`)) {
        const ruch = ruchGrupy(g);
        if (ruch !== 'rysuj') {
          animacje.push(g.animate(KLATKI[ruch], { duration: czas, delay: start, easing: KRZYWA, fill: 'forwards' }));
          continue;
        }
        // Grupa pokazuje się w chwili startu kroku, a obrysy w środku rysują się od zera.
        // Do tego momentu ukrywa ją reguła CSS stanu „czeka”.
        animacje.push(g.animate([{ opacity: 1 }, { opacity: 1 }], { duration: czas, delay: start, fill: 'forwards' }));
        for (const el of zObrysem(g)) {
          el.setAttribute('pathLength', '1');
          el.style.strokeDasharray = '1';
          rysowane.push(el);
          animacje.push(
            el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
              duration: czas,
              delay: start,
              easing: KRZYWA,
              fill: 'both',
            })
          );
        }
      }
    }
    await Promise.all(animacje.map((a) => a.finished));
  } finally {
    // Stan końcowy przejmuje zwykły CSS; style animacji znikają, żeby nic nie zostało w pół drogi.
    plotno.dataset.ruchStan = 'gotowe';
    sprzatnij(plotno, rysowane);
  }
}
