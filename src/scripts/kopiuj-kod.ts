/**
 * Przycisk „Kopiuj” przy blokach kodu. Treść wpisu montuje Vue (client:visible),
 * więc bloki pojawiają się po starcie skryptu: obserwator zamiast jednorazowego skanu.
 */
export interface EtykietyKopiuj {
  kopiuj: string;
  skopiowano: string;
  blad: string;
}

export function uruchomKopiowanie(etykiety: EtykietyKopiuj): void {
  const dodajKopiuj = (pre: HTMLElement) => {
    if (pre.dataset.kopiuj) return;
    pre.dataset.kopiuj = '1';
    const przycisk = document.createElement('button');
    przycisk.type = 'button';
    przycisk.className = 'kopiuj-kod';
    przycisk.textContent = etykiety.kopiuj;
    przycisk.addEventListener('click', async () => {
      const kod = pre.querySelector('code')?.textContent ?? '';
      try {
        await navigator.clipboard.writeText(kod);
        przycisk.textContent = etykiety.skopiowano;
      } catch {
        przycisk.textContent = etykiety.blad;
      }
      setTimeout(() => (przycisk.textContent = etykiety.kopiuj), 2000);
    });
    pre.appendChild(przycisk);
  };
  const skanuj = () =>
    document.querySelectorAll<HTMLElement>('.prose pre.astro-code').forEach(dodajKopiuj);
  skanuj();
  new MutationObserver(skanuj).observe(document.body, { childList: true, subtree: true });
}
