# Ożywione diagramy na blogu — plan wdrożenia (etap 1)

> **Dla agentów wykonawczych:** WYMAGANY SUB-SKILL: superpowers:subagent-driven-development (zalecany) albo superpowers:executing-plans. Kroki mają checkboxy (`- [ ]`).

**Cel:** diagramy SVG w artykułach bloga „składają się” na oczach czytelnika raz, gdy dojdzie do nich przy przewijaniu. Nowe diagramy narysowane według szablonu ożywają bez ręcznej pracy.

**Architektura:** przy buildzie `wstawDiagramy()` podmienia `<img src="/media/blog/…svg">` na SVG wstawione wprost w HTML, tak samo jak istniejące `wstawWykresy()` z `src/lib/charts`. Bez JS SVG wygląda jak dziś, z jednym wyjątkiem opisanym w zadaniu 1. W przeglądarce skrypt ukrywa części oznaczone `data-krok` tylko w diagramach, które są jeszcze pod ekranem. Gdy diagram wejdzie na ekran, skrypt ładuje silnik animacji (dynamiczny `import()`, osobny plik JS) i odtwarza kroki. Silnik siedzi w jednym module `src/scripts/diagramy-silnik.ts`, więc wybór biblioteki zmienia tylko ten plik.

**Stos:** Astro 7, Vue 3 (`ArticleDepth` renderuje **wszystkie** poziomy naraz przez `v-html`, wyspa `client:visible`), Bun (`bun test`, `bun install --frozen-lockfile` w CI i Dockerfile). Silnik animacji: anime.js 5.1.0 albo Web Animations API, do decyzji Dawida (patrz „Otwarte”).

**Spec:** decyzje z rozmowy z Dawidem 17.12.2026 (grill-me), streszczone niżej. Plan przeszedł przegląd EGM 17.12, a jego poprawki są tu wniesione.

## Spec — decyzje

1. Ruch ma tłumaczyć treść, a dopracowanie robi wrażenie. Styl to liniowy diagram z brand booka (§11). Bez 3D i bez grafik AI. Logo się nie rusza (§4).
2. Etap 1 to tylko blog. Strona główna to etap 2 (osobny plan). Diagram „firma na warstwy” jest odłożony.
3. Diagram składa się **sam, raz**, gdy wejdzie na ekran. Bez sterowania przewijaniem. Telefon działa tak samo.
4. Nowe diagramy według szablonu (`data-krok`) ożywają automatycznie.
5. Budżet **6–8 h**. Jeśli się nie zmieści, upraszczamy, nie dokładamy godzin. **Punkt cięcia ustalony z góry:** w budżecie mieści się oznaczenie tylko wpisu `jak-pisac-prompty` (4 SVG). Pozostałe dwa opublikowane wpisy (9 SVG) robimy tylko wtedy, gdy zostanie czas.
6. „Ogranicz ruch”: od razu gotowy obraz, nic nie jest ukrywane.
7. Strona nie może wyraźnie zwolnić. Kod animacji ładuje się dopiero, gdy diagram z ruchem wejdzie na ekran.

## Rozstrzygnięte 17.12

- **Silnik: Web Animations API, bez anime.js** (decyzja Dawida). Kroki z anime.js w planie pomijamy. Było do wyboru: anime.js 5.1.0 (dodatkowa zależność, `bun.lock`) albo wbudowane w przeglądarkę Web Animations API (`el.animate`, bez zależności, około 1–1,5 h mniej). Efekt dla czytelnika jest taki sam. Interfejs `odtworz()` z zadania 2 nie zależy od wyboru.

## Ograniczenia globalne

- Worktree `~/Projects/RedPulse-Website-diagramy`, gałąź `feat/ozywione-diagramy` od `origin/main`. Do pomiaru drugi worktree `~/Projects/RedPulse-Website-main` z `origin/main`. Główny katalog repo (gałąź `feat/polityka-2026-12`, nieśledzony szkic wpisu) **zostaje nietknięty**.
- Jeśli silnikiem jest anime.js: `bun add animejs@5.1.0 --exact`, a do commita idą `package.json` i `bun.lock`. Importy tylko w `diagramy-silnik.ts`: `animate` z `animejs/animation`, `createDrawable` z `animejs/svg`, `utils` z `animejs/utils`. Bez timeline, opóźnienia wylicza `zaplanuj`.
- Narzędzie do sprawdzeń w przeglądarce: serwer MCP Playwright tej sesji. Żadnych wpisów do `package.json` poza silnikiem.
- Szablon SVG: `<g data-krok="N" data-ruch="wsun|rysuj|zapal">`, gdzie `N` to liczba całkowita ≥ 1. Oba atrybuty muszą być razem, a grupy z tym samym `N` ruszają razem. `rysuj` tylko dla grup, których elementy mają `stroke` (linie, strzałki, obrysy). Wypełnione słupki to `wsun`.
- Plik diagramu: `public/media/blog/<slug>/<nazwa-małymi-z-myślnikami>.svg`. Inne ścieżki (także domyślne `/public/media` z CMS) nie są wstawiane i zostają obrazkiem.
- Czasy: `wsun`/`zapal` 450 ms, `rysuj` 600 ms, odstęp 150 ms, całość najwyżej **1800 ms**. `wsun` = przezroczystość 0→1 i przesunięcie 12 px → 0. `zapal` = przezroczystość 0→1 i skala 0,96→1 względem środka grupy. Krzywa wyjściowa „ease-out” (`outQuad`).
- Start: co najmniej 35% diagramu widoczne (`threshold: 0.35`).
- Nazwy w kodzie po polsku, jak w `src/lib`. Commity według skilla `agent-commits`. Bez pushowania i PR bez zgody Dawida.

## Na co uważać przy przeglądzie

1. **Diagram widoczny przy wejściu na stronę** (krótki wstęp, kotwica `#level-2`, odświeżenie w środku tekstu) nie może mignąć: pojawić się, zniknąć i złożyć od nowa. Taki diagram od razu dostaje stan `gotowe` (zadanie 2).
2. **Hydratacja wyspy `client:visible`** może wymienić węzły z HTML-u z serwera. Zagrany diagram nie może po niej zagrać drugi raz ani zostać ukryty (zadanie 2, sprawdzenie b).
3. **Błąd ładowania silnika albo wyjątek w animacji.** Diagram wraca do stanu końcowego (test i sprawdzenie d w zadaniu 2).
4. **Powtórzone `id` między diagramami** (`agent-4-elementy.svg:4`, `<marker id="a">`). Dostają prefiks z nazwy pliku (zadanie 1).
5. **Czytanie na głos i czas czytania** nie mogą obejmować podpisów z SVG (`stripForSpeech` w `[...slug].astro:44-50`, `readingMinutes` w `ArticleDepth.vue:38-42`), zadanie 1.

---

### Task 1 (Zadanie 1): Wstawianie SVG do HTML-u przy buildzie (~1,5–2 h)

**Pliki:**
- Utwórz: `src/lib/diagramy.ts`, `src/lib/diagramy.test.ts`
- Zmień: `src/pages/blog/[...slug].astro:33-36` (łańcuch) i `:44-50` (`stripForSpeech`), `src/components/ArticleDepth.vue:38-42` (`readingMinutes`), `src/styles/blog.css` (`.diagram-plotno svg` jak `.wykres-plotno svg`)

**Interfejsy:**
- Produkuje: `wstawDiagramy(html: string, czytaj: (sciezka: string) => string | null): string` i `bezSvg(html: string): string`. Wstawiony SVG ma znacznik `<div class="diagram-plotno" data-diagram="<nazwa-pliku>"[ data-ruch-jest]>…</div>`, w miejscu `<img>` wewnątrz istniejącej `<figure>`.

- [ ] **Krok 1: Napisz testy, które mają nie przejść** (`bun:test`). Wejście w kształcie prawdziwego znacznika z `zanim-dasz-agentowi-ai-dostep.md:22`: wcięcie, `<img src=… alt=… loading="lazy">`.
  - Taki znacznik daje wynik z `<svg`, `role="img"` i `aria-label` równym `alt`, bez `<img`. To samo przy odwrotnej kolejności atrybutów (`alt` przed `src`).
  - `alt` z encją `&amp;` → `aria-label` zawiera `&amp;`, a nie `&amp;amp;`. Atrybut przepisujemy bez ponownego escapowania.
  - `<marker id="a">` i `marker-end="url(#a)"` w pliku `agent-4-elementy.svg` → `agent-4-elementy-a` w obu miejscach. To samo dla `href="#a"`.
  - Ścieżka spoza `^/media/blog/[a-z0-9-]+/[a-z0-9-]+\.svg$` (`.jpg`, `../`, `https://`, `/media/x.svg`, wielkie litery) → HTML bez zmian, `czytaj` nie zostaje wywołane.
  - `czytaj` zwraca `null` → `<img>` zostaje.
  - SVG z `<script`, `<style`, `<foreignObject` albo atrybutem zdarzenia (`<[^>]*\son[a-z]+\s*=`) → `<img>` zostaje.
  - SVG z `data-krok="1"` → jest `data-ruch-jest`. Bez `data-krok` → nie ma.
  - `bezSvg('<p>A</p><svg><text>B</text></svg><p>C</p>')` → `'<p>A</p><p>C</p>'`.
- [ ] **Krok 2:** `bun test src/lib/diagramy.test.ts` → FAIL (brak modułu).
- [ ] **Krok 3: Zaimplementuj** `wstawDiagramy` i `bezSvg` na regexach na stringach, jak `charts/index.ts`. `<title>` z SVG usuń, bo opisem jest `alt`.
  - W `[...slug].astro`: `czytaj = (p) => { const f = join('public', p); return existsSync(f) ? readFileSync(f, 'utf8') : null; }`, a łańcuch to `podmienArchiwum(wstawDiagramy(wstawWykresy(...), czytaj), mapaArchiwum)`.
  - W `stripForSpeech` najpierw `bezSvg`. W `readingMinutes` najpierw wytnij `<svg[\s\S]*?<\/svg>` (jedna linia regex w Vue, bez importu).
- [ ] **Krok 4:** `bun test` → PASS (cały zestaw).
- [ ] **Krok 5: Sprawdź wygląd.** W worktree: `bun run build && bun run preview`, otwórz `/blog/zanim-dasz-agentowi-ai-dostep/`.
  - Strzałki w „4 elementy agenta” mają groty.
  - W HTML-u nie ma `<img …svg>`.
  - `bun run links` → bez błędów.
  - **Spodziewana zmiana:** SVG wstawiony w stronę dostaje webfont strony. Tekst w Plex Mono (`mail-faktura.svg`) przełączy się z kroju systemowego na Plex Mono z `@fontsource`, a Plex Sans się nie zmieni. Zrzut ekranu przed i po dla Dawida.
- [ ] **Krok 6: Commit** `feat(blog): wstawianie diagramów SVG do HTML-u przy buildzie`.

### Task 2 (Zadanie 2): Animacja w przeglądarce (~2–3 h)

**Pliki:**
- Utwórz: `src/lib/ruch-diagramow.ts` (czysta logika), `src/lib/ruch-diagramow.test.ts`, `src/scripts/diagramy-klient.ts` (obserwatory i stany), `src/scripts/diagramy-silnik.ts` (jedyny plik, który zna silnik)
- Zmień: `src/pages/blog/[...slug].astro` (nowy `<script>` z importem `diagramy-klient`), `src/styles/blog.css`. Przy anime.js także `package.json` i `bun.lock`. Jeden SVG wpisu `jak-pisac-prompty` (np. `prompty-trzy-sytuacje.svg`) oznacz już tutaj, do sprawdzeń.

**Interfejsy:**
- Konsumuje: `[data-diagram][data-ruch-jest]` z zadania 1.
- Produkuje:
  - `zaplanuj(kroki: { krok: number; ruch: 'wsun' | 'rysuj' | 'zapal' }[]): { krok: number; ruch: 'wsun' | 'rysuj' | 'zapal'; start: number; czas: number }[]`, posortowane po `krok`. Jeden wpis na numer kroku z jednym `ruch`. Przy mieszanym kroku wygrywa `rysuj`, bo ma dłuższy czas.
  - `odtworz(plotno: HTMLElement, plan: ReturnType<typeof zaplanuj>): Promise<void>` w `diagramy-silnik.ts`.
  - `uruchomDiagramy(): void` w `diagramy-klient.ts`.

- [ ] **Krok 1: Napisz testy, które mają nie przejść**, dla `zaplanuj`:
  - kroki 1, 2, 3 (`wsun`) → starty `0, 150, 300`, czas `450`,
  - dwie grupy z `krok: 2` → jeden wpis,
  - `rysuj` → `czas: 600`, a mieszany krok → `600`,
  - 20 kroków, w których **przedostatni** to `rysuj` → `max(start + czas) <= 1800`,
  - jeden krok → `start: 0`,
  - numery z lukami 5, 1, 2 → wynik w kolejności 1, 2, 5 z kolejnymi pozycjami na osi czasu,
  - `[]` → `[]`.
- [ ] **Krok 2:** `bun test src/lib/ruch-diagramow.test.ts` → FAIL.
- [ ] **Krok 3: Zaimplementuj** `zaplanuj` (`odstep = n <= 1 ? 0 : min(150, (1800 − max(czas)) / (n − 1))`, `start_i = i · odstep`), potem `uruchomDiagramy` i `odtworz`:
  - `prefers-reduced-motion: reduce` → wyjdź, niczego nie ukrywaj.
  - Skan i MutationObserver (wzorzec z `[...slug].astro:213-219`). Każdy `[data-ruch-jest]` bez `data-ruch-stan`:
    - jest choć częściowo widoczny (`getBoundingClientRect().top < innerHeight`) → `data-ruch-stan="gotowe"`, bez animacji,
    - jest w całości pod ekranem → `data-ruch-stan="czeka"` i trafia do IntersectionObservera (`threshold: 0.35`).
  - Stan przechowuj w atrybucie na elemencie. Jeśli hydratacja wymieni węzeł, nowy węzeł widoczny na ekranie dostanie `gotowe` według tej samej reguły.
  - CSS:
    - `[data-ruch-stan="czeka"] [data-krok] { opacity: 0 }`,
    - `.diagram-plotno [data-krok] { transform-box: fill-box; transform-origin: center }`,
    - `@media print { .diagram-plotno [data-krok] { opacity: 1 !important; transform: none !important } }`.
  - Wejście na ekran → `await import('./diagramy-silnik')` → `odtworz`. Dla każdego kroku z opóźnieniem `start`:
    - `wsun`/`zapal`: animacja `opacity` i `transform` na `<g>`.
    - `rysuj`: najpierw ustaw obrysy elementów w środku na „niewidoczne” (anime: `createDrawable` i `draw: '0 0'`; WAAPI: `pathLength="1"`, `stroke-dasharray: 1`, `stroke-dashoffset: 1`). Potem w chwili `start` ustaw `opacity: 1` na grupie i animuj obrys do pełnego. Groty strzałek (`marker-end`) pojawiają się razem z grupą. To znane ograniczenie, opisane w CONTENT.md.
  - Po zakończeniu wszystkich animacji, a także w `catch` (błąd importu albo wyjątek): `data-ruch-stan="gotowe"`, wyczyść style inline i odepnij obserwację.
- [ ] **Krok 4:** `bun test` → PASS.
- [ ] **Krok 5: Sprawdź w przeglądarce** (MCP Playwright, `bun run preview` w worktree, wpis `jak-pisac-prompty` z oznaczonym SVG):
  - (a) diagram gra raz po przewinięciu i nie gra ponownie po powrocie,
  - (b) przewinięcie przed hydratacją wyspy i po niej → brak drugiego odtworzenia i brak pustego diagramu,
  - (c) wejście z `#level-2` albo odświeżenie z diagramem na ekranie → brak mignięcia, diagram stoi gotowy,
  - (d) `route.abort` dla pliku silnika (chunk z `diagramy-silnik` w nazwie) → stan końcowy,
  - (e) szerokość 390 px → to samo co na desktopie,
  - (f) `emulateMedia({ reducedMotion: 'reduce' })` → wszystko widać od razu,
  - (g) lista requestów: wpis z SVG **bez** `data-krok` (np. `vendor-lock-in-…` przed zadaniem 3) i wpis z ruchem **przed** przewinięciem do diagramu → pliku silnika nie ma.
- [ ] **Krok 6: Commit** `feat(blog): animacja diagramów przy wejściu na ekran`.

### Task 3 (Zadanie 3): Szablon i oznaczenie diagramów (~1–1,5 h w budżecie)

**Pliki:**
- Utwórz: `src/lib/diagramy-pliki.test.ts`
- Zmień: `docs/CONTENT.md` (sekcja „Diagramy z ruchem” obok „Wykresy we wpisie”), SVG w `public/media/blog/jak-pisac-prompty/`. Opcjonalnie, jeśli zostanie czas: `zanim-dasz-agentowi-ai-dostep/`, `vendor-lock-in-suwerennosc-autarkia/`.

**Interfejsy:**
- Konsumuje: szablon z ograniczeń globalnych.

- [ ] **Krok 1: Napisz test plików** dla każdego `public/media/blog/**/*.svg`:
  - brak `<script`, `<style`, `<foreignObject` i atrybutów zdarzeń,
  - nazwa pliku i katalogu pasuje do `[a-z0-9-]+`,
  - `data-krok` i `data-ruch` występują tylko razem,
  - `data-krok` to liczba całkowita ≥ 1,
  - `data-ruch` należy do `wsun|rysuj|zapal`,
  - grupa z `rysuj` zawiera element ze `stroke`.

  Test przechodzi na obecnych plikach. To strażnik szablonu w CI (`bun test` w `links.yml:25`).
- [ ] **Krok 2: Opisz szablon w `docs/CONTENT.md`.**
  - Ścieżka pliku (nie domyślne `/public/media` z CMS).
  - Jak grupować: karta, strzałka albo etykieta to jedna grupa.
  - Kolejność za sensem, wzorzec `objaw → [przyczyna] → fix`. Jedyny czerwony element dostaje `zapal` i ostatni krok.
  - `rysuj` tylko na obrysach.
  - Słupki to `wsun`, każdy słupek z podpisem jako osobny krok.
  - Groty strzałek pojawiają się z grupą.
  - Bez `data-krok` diagram po prostu stoi.
  - Jeden przykład kodu.
- [ ] **Krok 3: Oznacz 4 SVG wpisu `jak-pisac-prompty`.** Oznaczenie polega tylko na owinięciu istniejących elementów w `<g data-krok data-ruch>`. Kontrola dla każdego pliku: `git diff --word-diff` pokazuje wyłącznie dodane `<g …>` i `</g>`. Pozostałe dwa wpisy oznacz tylko wtedy, gdy łączny czas jest poniżej 6 h. W przeciwnym razie zapisz je w raporcie jako zaległe.
- [ ] **Krok 4:** `bun test` → PASS. Na podglądzie każdy oznaczony diagram gra w sensownej kolejności. Nagraj GIF jednego diagramu dla Dawida (MCP Playwright albo `gif_creator`).
- [ ] **Krok 5: Commit** `feat(blog): diagramy z ruchem we wpisie o promptach i szablon w CONTENT.md`.

### Task 4 (Zadanie 4): Pomiar i przekazanie (~1 h)

- [ ] **Krok 1: Pomiar** na wpisie `jak-pisac-prompty`:
  - Uruchom `main` (worktree `RedPulse-Website-main`, `bun run build && bun run preview --port 4322`) i gałąź (`--port 4321`).
  - Na każdym `bunx lighthouse <url> --only-categories=performance --form-factor=mobile --output=json`, po 5 przebiegów.
  - Porównaj medianę LCP, TBT i CLS oraz wagę HTML-a (`curl -s <url> | wc -c`). Wstawiony SVG trafia do HTML-a dwa razy: w DOM-ie i w propsach wyspy `levels`.
  - Warunek: CLS bez wzrostu, LCP i TBT bez wzrostu poza rozrzutem przebiegów, HTML większy najwyżej o 30 KB.
  - Lighthouse nie przewija strony, więc silnika nie mierzy. Jego brak przed przewinięciem potwierdza sprawdzenie (g) z zadania 2.
  - Jeśli warunek nie przechodzi, zgłoś to Dawidowi i nie optymalizuj na ślepo.
- [ ] **Krok 2: Raport dla Dawida** według `bluf-report`: co działa, GIF, zrzut „przed i po” fontu, liczby z pomiaru, które diagramy nie zostały oznaczone, ile godzin zeszło. Push i PR dopiero po jego „tak”. Usuń worktree `RedPulse-Website-main`.
