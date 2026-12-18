/**
 * Pary językowe wpisów bloga.
 *
 * Wpis angielski, który jest tłumaczeniem, ma we frontmatterze `translationOf`
 * z nazwą pliku polskiego wpisu (bez .md). Z tego powstają hreflang i adres
 * przełącznika języka. Wpis bez pary wskazuje w hreflang tylko sam siebie.
 */
export interface WpisEn {
  id: string;
  data: { translationOf?: string };
}

export interface Alternates {
  pl?: string;
  en?: string;
}

const adresPl = (id: string) => `/blog/${id}/`;
const adresEn = (id: string) => `/en/blog/${id}/`;

/** `wpisyEn` mają być już odfiltrowane ze szkiców, żeby hreflang nie wskazywał 404. */
export function paryDlaPl(idPl: string, wpisyEn: WpisEn[]): Alternates {
  const en = wpisyEn.find((w) => w.data.translationOf === idPl);
  return { pl: adresPl(idPl), ...(en ? { en: adresEn(en.id) } : {}) };
}

export function paryDlaEn(wpis: WpisEn, idyPl: string[]): Alternates {
  const pl = wpis.data.translationOf;
  return { ...(pl && idyPl.includes(pl) ? { pl: adresPl(pl) } : {}), en: adresEn(wpis.id) };
}
