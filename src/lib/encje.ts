// Rozwija encje HTML, które Astro i markdown zostawiają w wygenerowanym HTML-u
// (Astro zapisuje „&” jako „&#x26;”). Wspólne dla spisu treści, podmiany
// linków na kopie z archive.org i kontroli linków.
const NAZWANE: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

export function rozwinEncje(tekst: string): string {
  return tekst.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (calosc, kod: string) => {
    if (kod[0] === '#') {
      const liczba = kod[1] === 'x' || kod[1] === 'X' ? parseInt(kod.slice(2), 16) : Number(kod.slice(1));
      return Number.isFinite(liczba) ? String.fromCodePoint(liczba) : calosc;
    }
    return NAZWANE[kod.toLowerCase()] ?? calosc;
  });
}
