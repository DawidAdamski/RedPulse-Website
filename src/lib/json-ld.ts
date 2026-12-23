// Dane strukturalne (JSON-LD) trafiają do <script type="application/ld+json">
// przez set:html, więc przeglądarka czyta je jako HTML aż do pierwszego
// "</script>". Tytuł albo opis z takim tekstem (całkiem możliwy na blogu o IT)
// zamknąłby znacznik. Kodujemy znaki HTML jako sekwencje \uXXXX, które JSON
// odczytuje bez zmian.
const ZAMIANY: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};

export function jsonLd(dane: unknown): string {
  return JSON.stringify(dane).replace(/[<>&\u2028\u2029]/g, (znak) => ZAMIANY[znak]);
}
