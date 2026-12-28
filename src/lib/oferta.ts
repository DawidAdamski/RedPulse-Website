/**
 * Jedno miejsce na dane oferty używane w treści wpisów bloga.
 *
 * W markdownie wpisu (poziomy i stopka) piszesz znacznik zamiast wartości:
 *   Godzina kosztuje {{oferta:diagnoza-cena}}.
 *   [{{oferta:email}}](mailto:{{oferta:email}}) albo [formularz]({{oferta:formularz}})
 * Przy buildzie znacznik zamienia się na wartość z tego pliku. Zmiana ceny albo
 * kontaktu tutaj zmienia ją we wszystkich wpisach naraz. Nieznany klucz
 * przerywa build, żeby literówka nie trafiła na stronę.
 *
 * Ceny na stronie głównej (src/content/services, faq, process, i18n) są na razie
 * osobnymi tekstami w JSON-ach edytowanych przez CMS.
 */
import kontakt from '../content/contact/pl.json';

export const OFERTA = {
  'konsultacja-cena': '200 zł netto',
  'konsultacja-czas': '30 minut',
  'diagnoza-cena': '350 zł netto',
  'diagnoza-cena-en': '€90 net',
  email: kontakt.email,
  formularz: '/#contact',
  'formularz-en': '/en/#contact',
} as const;

export type KluczOferty = keyof typeof OFERTA;

const WZORZEC = /\{\{\s*oferta:([a-z0-9_-]+)\s*\}\}/gi;

export function wstawOferte(markdown: string): string {
  return markdown.replace(WZORZEC, (_, klucz: string) => {
    if (!(klucz in OFERTA)) {
      throw new Error(
        `Nieznany znacznik {{oferta:${klucz}}}. Dostępne: ${Object.keys(OFERTA).join(', ')}`
      );
    }
    return OFERTA[klucz as KluczOferty];
  });
}
