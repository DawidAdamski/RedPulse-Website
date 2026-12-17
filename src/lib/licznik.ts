/**
 * Liczby na stronie głównej, które odliczają się od zera (src/scripts/ruch-glownej.ts).
 * Zapis, który się liczy, opisuje docs/CONTENT.md, „Liczby z ruchem”.
 */

export interface Rozbior {
  przed: string;
  liczba: number;
  po: string;
  miejsca: number;
}

// Jeden znak przed liczbą (np. „~”), liczba z ewentualnym ułamkiem po przecinku
// (1–2 cyfry), dalej tekst bez cyfr. Zapisy z separatorem tysięcy („2,000”,
// „2 000”) są niejednoznaczne, więc zostają nieruchome.
const WZORZEC = /^([^\p{L}\d\s]?)(\d+(?:,\d{1,2})?)(?![,\s]?\d)(\D*)$/u;
// Czas rosnący od zera czytałby się jak „coraz wolniej” (brand book §12).
// Formy z przedrostkiem łapią odmianę: „godzin”, „minutes”, „tydzień”, „miesiące”.
const JEDNOSTKA_CZASU =
  /^(h|hrs?|hours?|godz\p{L}*|min\p{L}*|s|sek\p{L}*|sec\p{L}*|d|dni|dzie\p{L}*|days?|tyg\p{L}*|tydz\p{L}*|weeks?|mies\p{L}*|months?)\.?$/iu;

export function rozbierz(tekst: string): Rozbior | null {
  const m = tekst.match(WZORZEC);
  if (!m) return null;
  const [, przed, liczbaTekst, po] = m;
  const miejsca = liczbaTekst.split(',')[1]?.length ?? 0;
  return { przed, liczba: Number(liczbaTekst.replace(',', '.')), po, miejsca };
}

export function czyLiczyc(tekst: string): boolean {
  const r = rozbierz(tekst);
  return r !== null && !JEDNOSTKA_CZASU.test(r.po.trim());
}

const outQuad = (t: number) => 1 - (1 - t) * (1 - t);

export function tekstWChwili(r: Rozbior, t: number): string {
  const postep = outQuad(Math.min(1, Math.max(0, t)));
  const wartosc = (r.liczba * postep).toFixed(r.miejsca).replace('.', ',');
  return `${r.przed}${wartosc}${r.po}`;
}
