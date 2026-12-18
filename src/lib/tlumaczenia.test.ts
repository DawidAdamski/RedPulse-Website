import { describe, expect, test } from 'bun:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { paryDlaEn, paryDlaPl } from './tlumaczenia';

const en = [{ id: 'hello', data: { translationOf: 'czesc' } }, { id: 'only-en', data: {} }];

describe('pary językowe wpisów', () => {
  test('para wskazuje na siebie nawzajem, z ukośnikiem na końcu', () => {
    const para = { pl: '/blog/czesc/', en: '/en/blog/hello/' };
    expect(paryDlaPl('czesc', en)).toEqual(para);
    expect(paryDlaEn(en[0], ['czesc'])).toEqual(para);
  });

  test('wpis bez pary wskazuje tylko siebie', () => {
    expect(paryDlaPl('inny', en)).toEqual({ pl: '/blog/inny/' });
    expect(paryDlaEn(en[1], ['czesc'])).toEqual({ en: '/en/blog/only-en/' });
  });

  test('nieopublikowany polski oryginał nie trafia do hreflang', () => {
    expect(paryDlaEn(en[0], [])).toEqual({ en: '/en/blog/hello/' });
  });
});

const BLOG = join(import.meta.dir, '../content/blog');
const KATALOG_EN = join(BLOG, 'en');
const pliki = existsSync(KATALOG_EN) ? readdirSync(KATALOG_EN).filter((f) => f.endsWith('.md')) : [];

test('translationOf wskazuje istniejący wpis i nie powtarza się', () => {
  const oryginaly = pliki
    .map((f) => readFileSync(join(KATALOG_EN, f), 'utf8').match(/^translationOf:\s*"?([a-z0-9-]+)"?\s*$/m)?.[1])
    .filter((v): v is string => v !== undefined);
  for (const o of oryginaly) expect(existsSync(join(BLOG, 'pl', `${o}.md`))).toBe(true);
  expect(new Set(oryginaly).size).toBe(oryginaly.length);
});
