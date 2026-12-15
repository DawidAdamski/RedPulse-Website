import { createHash } from 'node:crypto';
import { describe, expect, test } from 'bun:test';
import { dataPl, relLinku, wczytaj } from './nocodb';

const polecenie = {
  klucz: 'przyklad',
  nazwa: 'Przykład',
  kategoria: 'hosting',
  opis: 'Opis przykładu.',
  dlaczego: 'Bo tak.',
  link: 'https://example.com/?r=abc',
  afiliacyjny: true,
  cena: '10 zł',
  cenySprawdzono: '2026-12-14',
};
const certyfikat = {
  klucz: 'egzamin',
  nazwa: 'Przykładowy egzamin',
  wystawca: 'Przykład Sp. z o.o.',
  kategoria: null,
  typ: 'Egzamin',
  wydano: '2017-11-01',
  wygasa: null,
  weryfikacja: 'https://example.com/weryfikacja',
};
const tekst = (o: unknown) => JSON.stringify(o, null, 2) + '\n';

describe('wczytaj', () => {
  test('puste dokumenty', () => {
    const w = wczytaj(tekst({ polecam: [], certyfikaty: [] }));
    expect(w.polecam).toEqual([]);
    expect(w.certyfikaty).toEqual([]);
  });

  test('poprawne wpisy', () => {
    const w = wczytaj(tekst({ polecam: [polecenie], certyfikaty: [certyfikat] }));
    expect(w.polecam[0].nazwa).toBe('Przykład');
    expect(w.certyfikaty[0].typ).toBe('Egzamin');
  });

  test('wersja to 12 znaków SHA-256 z surowego tekstu', () => {
    const t = tekst({ polecam: [polecenie], certyfikaty: [] });
    const oczekiwana = createHash('sha256').update(t).digest('hex').slice(0, 12);
    expect(wczytaj(t).wersja).toBe(oczekiwana);
    expect(wczytaj(t).wersja).toHaveLength(12);
  });

  test('nieznane pole przerywa', () => {
    expect(() =>
      wczytaj(tekst({ polecam: [{ ...polecenie, notatki: 'x' }], certyfikaty: [] }))
    ).toThrow();
    expect(() => wczytaj(tekst({ polecam: [], certyfikaty: [], inne: [] }))).toThrow();
  });

  test('brak wymaganego pola przerywa', () => {
    const { dlaczego, ...bez } = polecenie;
    expect(() => wczytaj(tekst({ polecam: [bez], certyfikaty: [] }))).toThrow();
  });

  test('link inny niż https przerywa', () => {
    for (const link of ['http://example.com', 'javascript:alert(1)', 'ftp://example.com', '//example.com']) {
      expect(() => wczytaj(tekst({ polecam: [{ ...polecenie, link }], certyfikaty: [] }))).toThrow();
    }
    expect(() =>
      wczytaj(tekst({ polecam: [], certyfikaty: [{ ...certyfikat, weryfikacja: 'http://example.com' }] }))
    ).toThrow();
  });

  test('weryfikacja null jest dozwolona', () => {
    const w = wczytaj(tekst({ polecam: [], certyfikaty: [{ ...certyfikat, weryfikacja: null }] }));
    expect(w.certyfikaty[0].weryfikacja).toBeNull();
  });
});

describe('relLinku', () => {
  test('afiliacyjny', () => {
    const w = wczytaj(tekst({ polecam: [polecenie], certyfikaty: [] }));
    expect(relLinku(w.polecam[0])).toBe('sponsored nofollow noopener');
  });
  test('zwykły', () => {
    const w = wczytaj(tekst({ polecam: [{ ...polecenie, afiliacyjny: false }], certyfikaty: [] }));
    expect(relLinku(w.polecam[0])).toBe('noopener');
  });
});

describe('dataPl', () => {
  test('format polski, niezależnie od strefy', () => {
    const tz = process.env.TZ;
    for (const strefa of ['UTC', 'Pacific/Auckland', 'America/Los_Angeles']) {
      process.env.TZ = strefa;
      expect(dataPl('2017-11-01')).toBe('1 listopada 2017');
    }
    process.env.TZ = tz;
  });
  test('inne miesiące', () => {
    expect(dataPl('2026-12-14')).toBe('14 grudnia 2026');
    expect(dataPl('2020-03-05')).toBe('5 marca 2020');
  });
});
