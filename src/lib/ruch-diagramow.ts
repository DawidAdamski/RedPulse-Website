/**
 * Plan odtwarzania diagramu: kiedy rusza i ile trwa każdy krok.
 * Czysta logika bez DOM-u; odtwarza ją src/scripts/diagramy-silnik.ts.
 */

export type Ruch = 'wsun' | 'rysuj' | 'zapal';

export interface KrokPlanu {
  krok: number;
  ruch: Ruch;
  start: number;
  czas: number;
}

export const CZAS: Record<Ruch, number> = { wsun: 450, zapal: 450, rysuj: 600 };
const ODSTEP = 150;
const LIMIT = 1800;

export function zaplanuj(kroki: { krok: number; ruch: Ruch }[]): KrokPlanu[] {
  const wgNumeru = new Map<number, Ruch>();
  for (const { krok, ruch } of kroki) {
    const byl = wgNumeru.get(krok);
    // W mieszanym kroku wygrywa dłuższy ruch, żeby nic nie zostało ucięte.
    if (!byl || CZAS[ruch] > CZAS[byl]) wgNumeru.set(krok, ruch);
  }

  const numery = [...wgNumeru.keys()].sort((a, b) => a - b);
  const n = numery.length;
  if (n === 0) return [];

  const najdluzszy = Math.max(...numery.map((k) => CZAS[wgNumeru.get(k)!]));
  const odstep = n <= 1 ? 0 : Math.min(ODSTEP, (LIMIT - najdluzszy) / (n - 1));

  return numery.map((krok, i) => {
    const ruch = wgNumeru.get(krok)!;
    return { krok, ruch, start: Math.round(i * odstep), czas: CZAS[ruch] };
  });
}
