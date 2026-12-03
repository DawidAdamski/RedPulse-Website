/**
 * Wykresy kosztu całkowitego (TCO) dla wpisu o kosztach automatyzacji.
 *
 * Moduł jest izomorficzny: te same funkcje budują SVG przy buildzie (w Astro)
 * i w przeglądarce, kiedy czytelnik przesuwa suwaki. Żadnych zależności,
 * żadnego Node API, wyjściem jest string z markupem.
 *
 * Paleta: brand book §5. Serie Puls Red / Ink / Stone są zwalidowane pod kątem
 * daltonizmu (ΔE 25.0 protan, 38.7 przy normalnym widzeniu), a każda seria ma
 * dodatkowo legendę i etykietę przy linii, więc rozpoznanie nie stoi na kolorze.
 */

export interface WariantTCO {
  nazwa: string;
  wdrozenie: number;
  zaOsobeMies?: number;
  hostingMies?: number;
  utrzymanieGodzMies?: number;
  drugiCzlowiek?: number;
}

export interface ZalozeniaTCO {
  miesiace: number;
  osoby: number;
  stawkaGodz: number;
  abonament: WariantTCO;
  wlasny: WariantTCO;
  dedyk: WariantTCO;
}

const C = {
  paper: '#faf8f6',
  rule: '#e2dbd4',
  ink: '#17120f',
  graphite: '#554d48',
  stone: '#8d837c',
  red: '#c1272d',
};
const FONT = "'IBM Plex Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

export const zl = (v: number): string =>
  Math.round(v).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const esc = (s: unknown): string =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const kosztStartowy = (o: WariantTCO): number => o.wdrozenie + (o.drugiCzlowiek ?? 0);

export const kosztMiesieczny = (o: WariantTCO, z: ZalozeniaTCO): number =>
  (o.zaOsobeMies ?? 0) * z.osoby + (o.hostingMies ?? 0) + (o.utrzymanieGodzMies ?? 0) * z.stawkaGodz;

export const skumulowany = (o: WariantTCO, m: number, z: ZalozeniaTCO): number =>
  kosztStartowy(o) + kosztMiesieczny(o, z) * m;

/** Pierwszy miesiąc, w którym wariant B jest tańszy od A. null = nie zdarza się w horyzoncie. */
export function przeciecie(a: WariantTCO, b: WariantTCO, z: ZalozeniaTCO): number | null {
  for (let m = 0; m <= z.miesiace; m++) {
    if (skumulowany(b, m, z) < skumulowany(a, m, z)) return m;
  }
  return null;
}

export const roznicaNaKoniec = (z: ZalozeniaTCO): number =>
  skumulowany(z.abonament, z.miesiace, z) - skumulowany(z.wlasny, z.miesiace, z);

interface OpcjeTekstu {
  size?: number;
  fill?: string;
  weight?: number;
  anchor?: 'start' | 'middle' | 'end';
  tab?: boolean;
}

function tekst(x: number, y: number, s: string, o: OpcjeTekstu = {}): string {
  const { size = 14, fill = C.graphite, weight = 400, anchor = 'start', tab = false } = o;
  return `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${
    tab ? ' style="font-variant-numeric:tabular-nums"' : ''
  }>${esc(s)}</text>`;
}

function ramka(w: number, h: number, tytul: string, podtytul: string): string {
  return [
    `<rect width="${w}" height="${h}" fill="${C.paper}"/>`,
    tekst(48, 56, tytul, { size: 26, fill: C.ink, weight: 700 }),
    tekst(48, 84, podtytul, { size: 15, fill: C.graphite }),
  ].join('');
}

const otwarcie = (w: number, h: number, aria: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="auto" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(aria)}">`;

/* ---------- Widok 1: koszt skumulowany i punkt przecięcia ---------- */

export function opisPrzeciecia(z: ZalozeniaTCO): string {
  const p = przeciecie(z.abonament, z.wlasny, z);
  const serie = [z.abonament, z.wlasny, z.dedyk]
    .map((o) => `${o.nazwa}: ${zl(skumulowany(o, z.miesiace, z))} zł`)
    .join(', ');
  const koda =
    p !== null
      ? `Własny serwer wychodzi taniej od abonamentu od ${p}. miesiąca.`
      : 'W tym horyzoncie abonament pozostaje najtańszy.';
  return `Koszt skumulowany na ${z.miesiace} miesięcy dla ${z.osoby} osób. ${serie}. ${koda}`;
}

export function svgPrzeciecie(z: ZalozeniaTCO): string {
  const W = 960,
    H = 560,
    L = 96,
    R = 300,
    T = 130,
    B = 92;
  const pw = W - L - R;
  const ph = H - T - B;
  const serie = [
    { o: z.abonament, kolor: C.red },
    { o: z.wlasny, kolor: C.ink },
    { o: z.dedyk, kolor: C.stone },
  ];
  const max = Math.max(...serie.map((s) => skumulowany(s.o, z.miesiace, z)), 1);
  const krok = Math.pow(10, Math.floor(Math.log10(max / 4)));
  const tick = Math.ceil(max / 4 / krok) * krok;
  const gora = tick * Math.ceil(max / tick);
  const X = (m: number) => L + (m / z.miesiace) * pw;
  const Y = (v: number) => T + ph - (v / gora) * ph;

  const out: string[] = [
    ramka(
      W,
      H,
      `Koszt skumulowany na ${z.miesiace} miesięcy`,
      `${z.osoby} osób · stawka utrzymania ${zl(z.stawkaGodz)} zł/h · wszystko netto`
    ),
  ];

  for (let v = 0; v <= gora + 1; v += tick) {
    out.push(`<line x1="${L}" y1="${Y(v)}" x2="${L + pw}" y2="${Y(v)}" stroke="${C.rule}" stroke-width="1"/>`);
    out.push(tekst(L - 14, Y(v) + 5, `${zl(v)} zł`, { size: 13, fill: C.stone, anchor: 'end', tab: true }));
  }
  const krokOsi = z.miesiace <= 12 ? 3 : 6;
  for (let m = 0; m <= z.miesiace; m += krokOsi) {
    out.push(tekst(X(m), T + ph + 30, `${m}`, { size: 13, fill: C.stone, anchor: 'middle', tab: true }));
  }
  out.push(tekst(L + pw + 14, T + ph + 30, 'miesiąc', { size: 13, fill: C.stone }));

  const p = przeciecie(z.abonament, z.wlasny, z);
  if (p !== null) {
    out.push(`<line x1="${X(p)}" y1="${T - 18}" x2="${X(p)}" y2="${T + ph}" stroke="${C.graphite}" stroke-width="1"/>`);
    out.push(tekst(X(p) + 10, T - 24, `przecięcie, miesiąc ${p}`, { size: 13, fill: C.ink, weight: 600 }));
    const yp = (Y(skumulowany(z.abonament, p, z)) + Y(skumulowany(z.wlasny, p, z))) / 2;
    out.push(`<circle cx="${X(p)}" cy="${yp.toFixed(1)}" r="5" fill="none" stroke="${C.ink}" stroke-width="2"/>`);
  }

  for (const s of serie) {
    const d = Array.from(
      { length: z.miesiace + 1 },
      (_, m) => `${m ? 'L' : 'M'}${X(m).toFixed(1)} ${Y(skumulowany(s.o, m, z)).toFixed(1)}`
    ).join(' ');
    out.push(`<path d="${d}" fill="none" stroke="${s.kolor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
  }

  // Etykiety końcowe rozsuwają się, kiedy serie się zbiegają; wtedy dochodzi
  // cienka linia prowadząca, żeby etykieta nie oderwała się od swojej linii.
  const ODSTEP = 46;
  const etykiety = serie
    .map((s) => {
      const koniec = skumulowany(s.o, z.miesiace, z);
      return { s, koniec, y: Y(koniec), cel: Y(koniec) };
    })
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < etykiety.length; i++) {
    if (etykiety[i].cel - etykiety[i - 1].cel < ODSTEP) etykiety[i].cel = etykiety[i - 1].cel + ODSTEP;
  }
  for (const e of etykiety) {
    const x = X(z.miesiace);
    out.push(`<circle cx="${x}" cy="${e.y}" r="4.5" fill="${e.s.kolor}" stroke="${C.paper}" stroke-width="2"/>`);
    if (Math.abs(e.cel - e.y) > 1) {
      out.push(`<path d="M${x + 7} ${e.y.toFixed(1)} L${x + 20} ${e.cel.toFixed(1)}" fill="none" stroke="${C.rule}" stroke-width="1"/>`);
    }
    out.push(tekst(x + 26, e.cel - 3, e.s.o.nazwa, { size: 14, fill: C.ink, weight: 600 }));
    out.push(tekst(x + 26, e.cel + 17, `${zl(e.koniec)} zł`, { size: 14, fill: C.graphite, tab: true }));
  }

  let lx = L;
  for (const s of serie) {
    out.push(`<line x1="${lx}" y1="${H - 30}" x2="${lx + 18}" y2="${H - 30}" stroke="${s.kolor}" stroke-width="2" stroke-linecap="round"/>`);
    out.push(tekst(lx + 26, H - 25, s.o.nazwa, { size: 13, fill: C.graphite }));
    lx += 26 + s.o.nazwa.length * 7.1 + 28;
  }

  return `${otwarcie(W, H, opisPrzeciecia(z))}${out.join('')}</svg>`;
}

/* ---------- Widok 2: z czego składa się kwota spoza oferty ---------- */

interface KrokKaskady {
  etykieta: string;
  wartosc: number;
  wOfercie: boolean;
}

function krokiKaskady(z: ZalozeniaTCO): KrokKaskady[] {
  const o = z.wlasny;
  const m = z.miesiace;
  return [
    { etykieta: 'Kwota z oferty', wartosc: o.wdrozenie, wOfercie: true },
    { etykieta: `Hosting (${m} mies.)`, wartosc: (o.hostingMies ?? 0) * m, wOfercie: false },
    {
      etykieta: `Czas utrzymania (${o.utrzymanieGodzMies ?? 0} h/mies.)`,
      wartosc: (o.utrzymanieGodzMies ?? 0) * z.stawkaGodz * m,
      wOfercie: false,
    },
    { etykieta: 'Druga osoba (bus factor)', wartosc: o.drugiCzlowiek ?? 0, wOfercie: false },
  ];
}

export function opisSkladnikow(z: ZalozeniaTCO): string {
  const kroki = krokiKaskady(z);
  const razem = kroki.reduce((s, k) => s + k.wartosc, 0);
  return `Rozbicie kosztu: ${kroki.map((k) => `${k.etykieta} ${zl(k.wartosc)} zł`).join(', ')}. Razem ${zl(
    razem
  )} zł na ${z.miesiace} miesięcy.`;
}

export function udzialOferty(z: ZalozeniaTCO): number {
  const kroki = krokiKaskady(z);
  const razem = kroki.reduce((s, k) => s + k.wartosc, 0);
  return razem > 0 ? Math.round((z.wlasny.wdrozenie / razem) * 100) : 0;
}

export function svgSkladniki(z: ZalozeniaTCO): string {
  const kroki = krokiKaskady(z);
  const razem = Math.max(
    kroki.reduce((s, k) => s + k.wartosc, 0),
    1
  );
  const W = 960,
    H = 470,
    L = 300,
    R = 150,
    T = 130,
    B = 90;
  const pw = W - L - R;
  const ph = H - T - B;
  const wiersze: (KrokKaskady & { suma?: boolean })[] = [
    ...kroki,
    { etykieta: `Koszt na ${z.miesiace} miesięcy`, wartosc: razem, wOfercie: false, suma: true },
  ];
  const skok = ph / wiersze.length;
  const gruby = Math.min(24, skok - 14);

  const out: string[] = [
    ramka(W, H, 'Kwota z oferty to nie jest koszt', `${z.wlasny.nazwa}, ${z.osoby} osób, ${z.miesiace} miesięcy · netto`),
  ];

  let narastajaco = 0;
  wiersze.forEach((k, i) => {
    const y = T + i * skok + (skok - gruby) / 2;
    const x0 = k.suma ? L : L + (narastajaco / razem) * pw;
    const szer = Math.max(2, (k.wartosc / razem) * pw - (k.suma ? 0 : 2));
    const kolor = k.suma ? C.ink : k.wOfercie ? C.graphite : C.red;
    if (k.suma) {
      const r = 4;
      const x1 = x0 + szer;
      out.push(
        `<path d="M${x0} ${y} H${x1 - r} a${r} ${r} 0 0 1 ${r} ${r} V${y + gruby - r} a${r} ${r} 0 0 1 -${r} ${r} H${x0} Z" fill="${kolor}"/>`
      );
      out.push(`<line x1="${L}" y1="${y - 10}" x2="${L + pw}" y2="${y - 10}" stroke="${C.rule}" stroke-width="1"/>`);
    } else {
      out.push(`<rect x="${x0.toFixed(1)}" y="${y}" width="${szer.toFixed(1)}" height="${gruby}" rx="4" fill="${kolor}"/>`);
      narastajaco += k.wartosc;
    }
    out.push(
      tekst(L - 20, y + gruby / 2 + 5, k.etykieta, {
        size: 14,
        fill: k.suma ? C.ink : C.graphite,
        weight: k.suma ? 600 : 400,
        anchor: 'end',
      })
    );
    out.push(
      tekst(x0 + szer + 12, y + gruby / 2 + 5, `${zl(k.wartosc)} zł`, {
        size: 14,
        fill: k.suma ? C.ink : C.graphite,
        weight: k.suma ? 600 : 400,
        tab: true,
      })
    );
  });

  let lx = L;
  for (const [n, c] of [
    ['W ofercie', C.graphite],
    ['Poza ofertą', C.red],
  ] as [string, string][]) {
    out.push(`<rect x="${lx}" y="${H - 36}" width="12" height="12" rx="2" fill="${c}"/>`);
    out.push(tekst(lx + 20, H - 26, n, { size: 13, fill: C.graphite }));
    lx += 20 + n.length * 7.1 + 28;
  }

  return `${otwarcie(W, H, opisSkladnikow(z))}${out.join('')}</svg>`;
}
