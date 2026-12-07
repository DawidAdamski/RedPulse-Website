import { describe, expect, test } from 'bun:test';
import { OFERTA, wstawOferte } from './oferta';

describe('wstawOferte', () => {
  test('podmienia ceny, e-mail i formularz', () => {
    const md =
      'Godzina kosztuje {{oferta:diagnoza-cena}}. Konsultacja: {{oferta:konsultacja-cena}} za {{oferta:konsultacja-czas}}. ' +
      'Napisz na [{{oferta:email}}](mailto:{{oferta:email}}) albo przez [formularz]({{oferta:formularz}}).';
    expect(wstawOferte(md)).toBe(
      `Godzina kosztuje ${OFERTA['diagnoza-cena']}. Konsultacja: ${OFERTA['konsultacja-cena']} za ${OFERTA['konsultacja-czas']}. ` +
        `Napisz na [${OFERTA.email}](mailto:${OFERTA.email}) albo przez [formularz](${OFERTA.formularz}).`
    );
  });

  test('e-mail pochodzi z danych kontaktowych strony', () => {
    expect(OFERTA.email).toBe('kontakt@redpulse.tech');
  });

  test('tekst bez znaczników zostaje bez zmian', () => {
    expect(wstawOferte('Zwykły akapit {{wykres:tco.przeciecie}}.')).toBe('Zwykły akapit {{wykres:tco.przeciecie}}.');
  });

  test('nieznany klucz przerywa build', () => {
    expect(() => wstawOferte('{{oferta:nie-ma-takiego}}')).toThrow(/nie-ma-takiego/);
  });

  test('toleruje spacje w znaczniku', () => {
    expect(wstawOferte('{{ oferta:diagnoza-cena }}')).toBe(OFERTA['diagnoza-cena']);
  });
});
