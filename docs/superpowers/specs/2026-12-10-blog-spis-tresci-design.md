# Blog: spis treści, „O mnie” i kontrola linków

Data: 10.12.2026. Status: zatwierdzony przez właściciela (wariant C z makiet, podgląd obejrzany).

## Po co

Uwagi czytelników strony:

1. Menu mówi „O nas”, a sekcja na stronie „O mnie”. Firma to jedna osoba.
2. Przycisk „Zanurkuj głębiej”, który trzeba klikać po każdym poziomie artykułu, irytuje.
3. Przy długich artykułach (AI SDLC ma 15 kroków w jednym poziomie) brakuje spisu treści do przeskakiwania między rozdziałami i podrozdziałami.

Do tego właściciel chce łapać martwe linki: wewnętrzne przed merge'em, zewnętrzne łagodnie, przez kopię z archive.org.

## Cele

- Menu: „O mnie”.
- Wszystkie poziomy artykułu widoczne od razu; bez „Zanurkuj głębiej” i bez paska kafelków poziomów.
- Spis treści: rozdziały = poziomy, podrozdziały = nagłówki `###` z treści.
- Martwy link wewnętrzny (strona, plik, kotwica) zatrzymuje PR.
- Martwy link zewnętrzny z kopią w Wayback Machine prowadzi do kopii; bez kopii trafia do raportu.

## Poza zakresem

- Animacja przejścia paska w spis treści (makiety A i B odrzucone).
- Nagłówki głębsze niż `###` w spisie treści.
- Sprawdzanie linków zewnętrznych na każdym PR.
- Wersja angielska bloga poza etykietą „Contents”.

## Czego nie chcemy (anty-cele)

- Pływającego przycisku na telefonie (czytelnik narzekał na przycisk do klikania).
- Czerwonego CI z powodu chwilowo niedostępnej cudzej strony.
- Zmian w treści artykułów przy podmianie martwego linku zewnętrznego.
- Nowych bibliotek w przeglądarce.

## Ograniczenia

- Astro 7 + Vue 3, styl w `src/styles/blog.css` na tokenach z `global.css`.
- Kolumna tekstu wpisu ma 840 px i się nie zmienia.
- Artykuły publikuje automat `f/blog/publikuj` (merge PR o zadanej godzinie). Ten PR nie jest artykułem i scala go właściciel.
- Stare linki `#level-N` muszą działać.
- Workflow GitHub Actions: tylko akcje GitHuba (`actions/*`), zgodnie z zasadą zaufanych dostawców. Bun (menedżer pakietów i testy repo) przez obraz `oven/bun` (ten sam dostawca co w `Dockerfile`; w workflowach tag `1`).

## Podejścia

Spis treści (makiety w przeglądarce, wybór właściciela):

- A. Morfing: kafelki poziomów przelatują z paska do lewej kolumny. Odrzucone: efektowne, ale kruche (pozycje liczone w JS).
- B. Zjazd: pasek znika, spis wjeżdża z lewej. Odrzucone na rzecz prostszego C.
- **C. Bez animacji: spis zawsze po lewej, pasek usunięty. Wybrane.**

Linki zewnętrzne:

- Sam raport, ręczna podmiana w artykułach. Odrzucone: praca co tydzień.
- **Automat: cotygodniowe sprawdzanie, plik z mapą martwy URL → kopia z archive.org, podmiana przy budowaniu, zmiany przez PR. Wybrane.**

## Ustalenia

### „O mnie”

`src/i18n/pl.json`: `nav.about` = „O mnie”. Angielskie „About” zostaje.

### Artykuł i spis treści

- `ArticleDepth.vue` renderuje wszystkie poziomy naraz, z nagłówkiem „Poziom N · nazwa · odbiorca · ~X min czytania” w kolorze poziomu. Id sekcji `level-N` bez zmian.
- Spis treści budowany z `<h3 id>` w HTML każdego poziomu. Powtórzone id w różnych poziomach dostają przyrostek `-2`, `-3`.
- Szeroki ekran (≥ 1320 px): spis w ramce (tło `--paper`, czerwony pasek u góry) na lewo od kolumny tekstu, przyklejony pod menu, z czasem czytania przy poziomie. Podświetlenie bieżącej sekcji; pod kursorem tło w kolorze poziomu i lekkie odsunięcie.
- Węższy ekran: zwijany blok „Spis treści” nad treścią, domyślnie zwinięty, zwija się po wyborze pozycji.
- Wpis z jednym poziomem: bez zmian (bez spisu treści).
- Etykiety: `blog.depth.toc` = „Spis treści” / „Contents”; `goDeeper` usunięte.

### Linki wewnętrzne (blokujące)

- `scripts/sprawdz-linki.ts` przechodzi po `dist/**/*.html` po buildzie i sprawdza każde `href`/`src` (wewnątrz tagów) zaczynające się od `/` albo `#`, z pominięciem `#`, `#top` i `//host`: czy istnieje plik lub strona (`/x/` → `x/index.html`, `/x` → `x.html` albo `x/index.html`) i czy kotwica istnieje jako `id` na stronie docelowej.
- Workflow `.github/workflows/links.yml` na `pull_request`: `bun install --frozen-lockfile`, `bun test`, `bun run build`, `bun run links`. Czerwony przy martwym linku. Nie jest wymaganym checkiem w ochronie gałęzi: automat publikacji scala artykuły o zadanej godzinie, a czerwony wynik ma być sygnałem dla właściciela, nie blokadą automatu.

### Linki zewnętrzne (łagodne)

- `scripts/sprawdz-zewnetrzne.ts` raz w tygodniu sprawdza linki `<a href>` `http(s)` z wpisów bloga w `dist/blog/` i `dist/en/blog/` (bez `redpulse.tech` i `web.archive.org`). Martwy = 404, 410 albo brak domeny (DNS). 403, 429, 5xx i timeouty pomijane.
- Dla martwego pyta API Wayback (`archive.org/wayback/available`). Jest kopia → wpis w `src/data/archiwum-linkow.json` (`{ "url": { "archiwum": "...", "sprawdzono": "RRRR-MM-DD" } }`). Brak kopii → raport w podsumowaniu workflowu.
- Przy budowaniu linki z mapy dostają `href` kopii i `title="kopia z archive.org"`. Treść markdown się nie zmienia.
- Workflow `.github/workflows/external-links.yml` (cron raz w tygodniu + ręczne uruchomienie) otwiera PR ze zmianą mapy, który scala właściciel.

## Zostaje dla wykonawcy

- Dokładne miejsce podmiany linków z mapy (proponowane: przy renderowaniu poziomów w `[...slug].astro`, obok `wstawOferte`).
- Dzień i godzina crona; sposób otwarcia PR z workflowu (`gh pr create` z `GITHUB_TOKEN`).
