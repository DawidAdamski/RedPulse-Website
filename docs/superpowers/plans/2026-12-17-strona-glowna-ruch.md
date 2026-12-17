# Ruch na stronie głównej — plan wdrożenia (etap 2)

> **Dla agentów wykonawczych:** WYMAGANY SUB-SKILL: superpowers:executing-plans (wykonanie w tej sesji, jak w etapie 1). Kroki mają checkboxy (`- [ ]`).

**Cel:** na stronie głównej (PL i EN) liczba „2000+” w „O mnie” odlicza się od zera, a kroki procesu wchodzą po kolei, z czerwonym pulsem, który przebiega przez nie i gaśnie. Wszystko raz, przy wejściu sekcji na ekran.

**Architektura:** `About.vue` i `Process.vue` to statyczny HTML (w `index.astro` nie mają dyrektywy `client:`), bez hydratacji. Jeden skrypt `src/scripts/ruch-glownej.ts` ładuje się w `index.astro` i `en/index.astro`. Reguły są takie same jak w etapie 1:
- stan w atrybucie `data-ruch-stan` (`czeka` / `gotowe`),
- start, gdy górna krawędź sekcji minie 65% ekranu,
- „ogranicz ruch” wyłącza ruch,
- każdy błąd kończy się pełnym obrazem.

Czysta logika liczb siedzi w `src/lib/licznik.ts` (`bun test`).

**Stos:** Astro 7, Vue 3 (SSR), Web Animations API i `requestAnimationFrame`, bez nowych zależności.

**Spec:** decyzje Dawida z 17.12.2026: grill-me P10–P12 oraz po przeglądzie EGM planu „P1 a, P2 tak”.

## Spec — decyzje

1. Liczby w „O mnie” odliczają się od zera (P10), **z wyjątkiem wartości z jednostką czasu**. „24h” zostaje nieruchome, bo brand book §12 mówi: „24 godziny to czas reakcji, nie naprawy”.
2. Kroki procesu wchodzą po kolei i łączy je rysująca się linia (P11) w postaci **czerwonego pulsu, który przebiega i gaśnie**. Po animacji strona wygląda dokładnie jak dziś, więc bez stałej czerwieni (brand book §5: Puls Red to „jeden element na widok”). Na komputerze puls biegnie poziomo nad kartami, na telefonie (≤ 900 px) pionowo wzdłuż lewej krawędzi kart.
3. Ceny zostają nieruchome (P12).
4. Z etapu 1: ruch tłumaczy, a nie ozdabia. Raz, sam, telefon tak samo. „Ogranicz ruch” i błąd dają gotowy obraz. Logo się nie rusza (§4).

## Ograniczenia globalne

- Worktree `~/Projects/RedPulse-Website-glowna`, gałąź `feat/strona-glowna-ruch` od `origin/main` (b8a6cad). Bez nowych zależności i bez zmian w JSON-ach treści.
- **Liczenie:** 1200 ms, `outQuad` (`1 − (1 − t)²`), `requestAnimationFrame`. Liczba to `display: inline-block`, `font-variant-numeric: tabular-nums`, `text-align: end`, a `min-width` to szerokość wartości końcowej mierzona po `document.fonts.ready`. Dzięki temu lewa krawędź się nie rusza.
- **Wartości, które się nie liczą (zostają bez zmian):**
  - z jednostką czasu po liczbie (`h`, `godz`, `min`, `s`, `d`, `dni`, `tyg`, `mies`, `hours`, `days`),
  - z separatorem tysięcy (`2,000+`, `2 000+`),
  - wszystko, czego `rozbierz` nie rozpozna.
- **Proces:** karta `i` (od 0) wchodzi jako `wsun` (przezroczystość 0→1, 12 px → 0, 450 ms) od `i·350 ms`. Jej puls (`<span class="step-puls">`, 2 px, `--puls-red`) od `i·350 + 150 ms` trwa 900 ms: rysuje się (`scaleX` albo `scaleY` 0→1) do 55% czasu, potem gaśnie (przezroczystość 1→0). Koniec po 1750 ms. Puls jest domyślnie niewidoczny (`opacity: 0`).
- `.step` ma `transition` tylko dla `border-color, box-shadow` (zamiast `all`), żeby karty nie mrugnęły po `cancel()` animacji.
- Dla czytnika ekranu wartość końcowa jest zawsze w `.sr-only` (nowa klasa w `global.css`), a animowany tekst ma `aria-hidden="true"`.
- **Widoczne przy wejściu:** o stanie decyduje pierwsze wywołanie IntersectionObservera bez marginesu, które przychodzi po ułożeniu strony i przewinięciu do kotwicy. Cel widoczny zostaje bez zmian. Niewidoczny przechodzi w `czeka` i czeka na start.
- **Każdy cel w `try/catch`** już od rejestracji. Błąd oznacza wartość końcową i stan `gotowe`.
- Budżet **4 h**. Przy przekroczeniu: Lighthouse 3 przebiegi i tylko `/`, zrzuty zamiast GIF-a.
- Commity według `agent-commits`. Push i PR dopiero po „tak” Dawida.

## Na co uważać przy przeglądzie

1. Sekcja widoczna przy wejściu (odświeżenie w połowie strony, `/#process` z bloga, wysoki ekran) nie miga i nie pokazuje „0+”.
2. Karty procesu nie mrugają po zakończeniu animacji (przezroczystość nie spada poniżej 1 przez 300 ms po końcu).
3. Liczba nie przesuwa się w poziomie w trakcie liczenia, a CLS zostaje 0.
4. Wartości nierozpoznane albo czasowe zostają dokładnie takie jak w JSON (nigdy „NaN”, nigdy „0h”).
5. Wyjątek w `animate` albo `requestAnimationFrame` daje pełne liczby i widoczne karty.

---

### Task 1 (Zadanie 1): Logika licznika

**Pliki:** Utwórz `src/lib/licznik.ts`, `src/lib/licznik.test.ts`.

**Interfejsy:**
- Produkuje:
  - `rozbierz(tekst: string): { przed: string; liczba: number; po: string; miejsca: number } | null`
  - `czyLiczyc(tekst: string): boolean`
  - `tekstWChwili(r: Rozbior, t: number): string`, gdzie `Rozbior = NonNullable<ReturnType<typeof rozbierz>>`.

- [ ] **Krok 1: Napisz testy, które mają nie przejść:**
  - `rozbierz('2000+')` → `{ przed: '', liczba: 2000, po: '+', miejsca: 0 }`
  - `rozbierz('~1,5 mln')` → `{ przed: '~', liczba: 1.5, po: ' mln', miejsca: 1 }`
  - `rozbierz('24/7')`, `rozbierz('ponad 10')`, `rozbierz('')`, `rozbierz('2,000+')`, `rozbierz('2 000+')` → `null`
  - `czyLiczyc('2000+')` → `true`
  - `czyLiczyc('24h')`, `czyLiczyc('15 min')`, `czyLiczyc('3 dni')`, `czyLiczyc('48 hours')`, `czyLiczyc('abc')` → `false`
  - `tekstWChwili(r2000, 0)` → `'0+'`, `(…, 0.5)` → `'1500+'`, `(…, 1)` → `'2000+'`, `(…, 2)` → `'2000+'`
  - `tekstWChwili(r1_5, 1)` → `'~1,5 mln'`
- [ ] **Krok 2:** `bun test src/lib/licznik.test.ts` → FAIL.
- [ ] **Krok 3: Zaimplementuj.**
  - Wzorzec `rozbierz`: `^([^\p{L}\d\s]?)(\d+(?:,\d{1,2})?)(?![,\s]?\d)(\D*)$` z flagą `u`. Przecinek z 1–2 cyframi to ułamek. `2,000` i `2 000` nie pasują.
  - `czyLiczyc` = `rozbierz` ≠ `null` i `po.trim()` nie pasuje do `^(h|godz|min|s|d|dni|tyg|mies|hours?|days?)\.?$` (bez rozróżniania wielkości liter).
- [ ] **Krok 4:** `bun test` → PASS.
- [ ] **Krok 5: Commit** `feat(strona): logika licznika liczb na stronie głównej`.

### Task 2 (Zadanie 2): Ruch w „O mnie” i „Proces”

**Pliki:**
- Utwórz: `src/scripts/ruch-glownej.ts`.
- Zmień:
  - `src/components/About.vue`: `.sr-only` z wartością i `<span class="stat-liczba" aria-hidden="true" data-licz>`. Atrybut `data-licz` tylko gdy `czyLiczyc(s.value)`.
  - `src/components/Process.vue`: `<span class="step-puls" aria-hidden="true">`, `position: relative` na `.step`, zawężona `transition`, styl stanu `czeka`, wariant pionowy ≤ 900 px, wydruk.
  - `src/styles/global.css`: `.sr-only`.
  - `src/pages/index.astro`, `src/pages/en/index.astro`: `<script>` z importem `ruch-glownej`.
  - `docs/CONTENT.md`: sekcja „Liczby z ruchem”, czyli które zapisy w `about/*.json` się liczą, a które zostają nieruchome.

**Interfejsy:**
- Konsumuje: `rozbierz`, `czyLiczyc`, `tekstWChwili` z zadania 1.
- Produkuje: `uruchomRuchGlownej(): void`. Cele: `[data-licz]` i `.process-steps`.

- [ ] **Krok 1: Napisz sprawdzenia w przeglądarce, które mają nie przejść.** Skrypt Playwright w scratchpadzie na `bun run preview`:
  - (a) „2000+”: w trakcie liczenia wartość < 2000, a lewa krawędź liczby się nie rusza (±1 px). Po 1,5 s tekst to „2000+”. „24h” cały czas „24h”.
  - (b) karty procesu wchodzą po kolei, puls jest widoczny w trakcie (przezroczystość > 0), a na końcu przezroczystość pulsu to 0. Przezroczystość kart przez 300 ms po końcu nie spada poniżej 1.
  - (c) odświeżenie w połowie strony oraz wejście z `/blog/` na `/#process` → bez „0+” i bez ukrytych kart.
  - (d) `reducedMotion: 'reduce'` → stan końcowy od początku.
  - (e) 390 px → puls pionowy (`scaleY`), reszta jak (a)/(b).
  - (f) `/en/` → jak (a)/(b).
  - (g) `addInitScript`, który psuje `Element.prototype.animate` i `requestAnimationFrame` (rzuca wyjątek) → „2000+” i widoczne karty.

  Przed implementacją (a), (b) i (e) nie przechodzą.
- [ ] **Krok 2: Zaimplementuj** według ograniczeń globalnych.
- [ ] **Krok 3:** sprawdzenia (a)–(g) przechodzą, `bun test` → PASS, `bun run build && bun run links` → OK.
- [ ] **Krok 4: Zrzuty i GIF** obu sekcji dla Dawida.
- [ ] **Krok 5: Commit** `feat(strona): licznik w „O mnie” i puls przez kroki procesu`.

### Task 3 (Zadanie 3): Pomiar, przegląd i przekazanie

- [ ] **Krok 1: Lighthouse** (telefon, 5 przebiegów, przy przekroczeniu budżetu 3) na `/`, `main` (port 4322) kontra gałąź (4321). Warunek: CLS 0, a LCP i TBT bez wzrostu poza rozrzutem.
- [ ] **Krok 2: Przegląd całej gałęzi** przez świeżego recenzenta, poprawki ważnych uwag (TDD), raport dla Dawida. Push i PR po jego „tak”.
