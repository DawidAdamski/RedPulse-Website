# Blog: spis treści, „O mnie” i kontrola linków — plan wdrożenia

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Artykuł wielopoziomowy pokazuje wszystkie poziomy ze spisem treści, menu mówi „O mnie”, martwe linki wewnętrzne czerwienią PR, a martwe zewnętrzne prowadzą do kopii z archive.org.

**Architecture:** Logika w czystych funkcjach TypeScript (`src/lib/`, `scripts/`) z testami `bun:test`; komponent Vue i strony Astro tylko je wołają. Kontrola linków działa na zbudowanym `dist/`. Dwa workflowy: kontrola na PR i cotygodniowy automat, który otwiera albo aktualizuje PR ze zmianą mapy archiwum.

**Tech Stack:** Astro 7, Vue 3, Bun 1.x (`bun test`, `bun run build`), GitHub Actions (`actions/checkout`, `actions/upload-artifact`, `actions/download-artifact`, obraz `oven/bun:1`).

**Spec:** `docs/superpowers/specs/2026-12-10-blog-spis-tresci-design.md`

**Przegląd EGM:** uwagi z 10.12.2026 naniesione (blokery B1–B4, poważne M1–M9, drobne).

## Global Constraints

- Kolumna tekstu wpisu: 840 px, bez zmian. Spis po lewej od szerokości ≥ 1320 px, szerokość 210 px.
- Etykiety: `blog.depth.toc` = „Spis treści” (pl) / „Contents” (en); `nav.about` (pl) = „O mnie”; `goDeeper` usunięte.
- Id sekcji poziomów: `level-N` (N od 1), bez zmian.
- Spis treści: tylko `h3` z atrybutem `id` (surowe `<h3>` bez id z markdownu są pomijane). Powtórzone id dostają przyrostek `-2`, `-3`… z pominięciem id już zajętych na stronie (w tym `level-N`).
- Martwy link zewnętrzny: wyłącznie 404 albo 410 (potwierdzone zapytaniem GET) albo `ENOTFOUND` z `node:dns/promises` `lookup`. 403, 429, 5xx, timeout i inne błędy = pomijany.
- Mapa archiwum: `src/data/archiwum-linkow.json`, kształt `{ "<url>": { "archiwum": "<url kopii>", "sprawdzono": "RRRR-MM-DD" } }`, zapis z kluczami posortowanymi, wcięcie 2, znak nowej linii na końcu; zapis tylko przy realnej zmianie. Podmieniony link dostaje `title="kopia z archive.org"`.
- Encje w HTML: Astro zapisuje `&` jako `&#x26;`. Jeden dekoder `rozwinEncje` (Task 1) dla wszystkich tasków; fixture'y testów używają `&#x26;`.
- Workflowy: tylko akcje `actions/*`; Bun przez `container: oven/bun:1`. `links.yml` nie jest wymaganym checkiem (spec).
- Skrypty CLI uruchamiają się tylko pod `if (import.meta.main)`, żeby testy importowały funkcje bez efektów ubocznych.
- Bez nowych zależności w `package.json`. Teksty i komentarze po polsku, jak w `src/lib/oferta.ts`.

## Review Focus

1. Kotwica z polskimi znakami: surowa (`#pułapki`, tak zapisuje spis z Vue) i zakodowana (`#pu%C5%82apki`) — obie muszą trafić w `id="pułapki"`; zły zapis (`%E0%A4%A`) nie może wywrócić skryptu (`URIError`). Testy w Task 2.
2. Linki techniczne na każdej stronie: `href="#"` (stopka, logo), `#top`, `//host` — pomijane, inaczej kontrola nigdy nie przejdzie. Test w Task 2.
3. URL z `&` w treści (w HTML `&#x26;`) — podmiana z mapy i kontrola linków muszą go rozpoznać. Testy w Task 2 i 3.
4. Masowa awaria sieci w runnerze (wszystko „martwe”) — bezpiecznik: przy ponad 30% martwych wyników skrypt kończy się błędem bez zapisu mapy. Test w Task 4.
5. Niescalony PR z mapą z poprzedniego tygodnia — automat aktualizuje tę samą gałąź `linki/archiwum` i ten sam PR zamiast otwierać drugi. Sprawdzane ręcznym przebiegiem w Task 4.

---

### Task 0: Przygotowanie drzewa roboczego

- [ ] **Step 1:** Usuń niezacommitowane kopie podglądu, które nie należą do tego PR: `src/content/blog/pl/ai-sdlc-od-pomyslu-do-utrzymania.md` i `public/media/blog/ai-sdlc-od-pomyslu-do-utrzymania/` (artykuł ma własny PR #12; jego link do wpisu o EGM jest martwy tylko dlatego, że #10 jeszcze nie wszedł). Zostaw `node_modules` (dowiązanie, w `.gitignore`).

Run: `git status --short`
Expected: tylko `src/components/ArticleDepth.vue`, `src/styles/blog.css`, `src/i18n/*.json` (spike) i `docs/superpowers/` jako zmiany.

### Task 1: Spis treści i „O mnie”

Spike z podglądu (`ArticleDepth.vue`, `blog.css`, i18n) jest w drzewie niezacommitowany. Wolno go użyć, ale logikę spisu i dekoder encji wyciągnij do biblioteki i najpierw napisz testy. Funkcja `stripTags` ze spike'u nie przechodzi testu z encjami — zastąp ją.

**Files:**
- Create: `src/lib/encje.ts`, `src/lib/spis-tresci.ts`, `src/lib/spis-tresci.test.ts`
- Modify: `src/components/ArticleDepth.vue`, `src/styles/blog.css` (sekcje „Depth meter” i „Go deeper” zastąpione „Spis treści”), `src/i18n/pl.json`, `src/i18n/en.json`

**Interfaces:**
- Produces: `rozwinEncje(tekst: string): string` (`&amp;`, `&#x26;`, `&#38;`, `&lt;`, `&gt;`, `&quot;`, `&#…;`, `&#x…;`); `zbudujSpis(poziomy: string[]): { html: string; naglowki: { id: string; tekst: string }[] }[]`.

- [ ] **Step 1: Testy w `src/lib/spis-tresci.test.ts`**

```ts
test('zbiera h3 z id z każdego poziomu, pomija h3 bez id', () => {
  const [a] = zbudujSpis(['<h2 id="x">X</h2><h3 id="krok-1">Krok 1</h3><h3>Bez id</h3>']);
  expect(a.naglowki).toEqual([{ id: 'krok-1', tekst: 'Krok 1' }]);
});
test('powtórzone id w innym poziomie dostaje przyrostek', () => {
  const w = zbudujSpis(['<h3 id="pulapki">Pułapki</h3>', '<h3 id="pulapki">Pułapki</h3>']);
  expect(w[1].naglowki[0].id).toBe('pulapki-2');
  expect(w[1].html).toBe('<h3 id="pulapki-2">Pułapki</h3>');
});
test('przyrostek omija id już zajęte przez slugger Astro', () => {
  const w = zbudujSpis(['<h3 id="x">X</h3><h3 id="x-2">X</h3>', '<h3 id="x">X</h3>']);
  expect(w[1].naglowki[0].id).toBe('x-3');
});
test('przyrostek omija id sekcji level-N', () => {
  const w = zbudujSpis(['<h3 id="level-2">A</h3>', '<h3 id="b">B</h3>']);
  expect(w[0].naglowki[0].id).toBe('level-2-2');
});
test('tekst bez tagów i z rozwiniętymi encjami Astro', () => {
  const [a] = zbudujSpis(['<h3 id="g"><code>gate.py</code> &#x26; sędzia</h3>']);
  expect(a.naglowki[0].tekst).toBe('gate.py & sędzia');
});
test('h3 z dodatkowymi atrybutami zostaje nienaruszony poza id', () => {
  const [a] = zbudujSpis(['<h3 id="a" class="k">A</h3>']);
  expect(a.html).toBe('<h3 id="a" class="k">A</h3>');
});
```

- [ ] **Step 2: `bun test src/lib/spis-tresci.test.ts`** — Expected: FAIL (brak modułu).
- [ ] **Step 3: Implementacja `rozwinEncje` i `zbudujSpis`**; zajęte id = wszystkie `id="…"` ze wszystkich poziomów plus `level-1…level-N`, zbierane przed nadawaniem przyrostków.
- [ ] **Step 4: `bun test`** — Expected: wszystkie PASS (także `oferta.test.ts`).
- [ ] **Step 5: `ArticleDepth.vue` woła `zbudujSpis`**; szablon i CSS jak w spike'u (wszystkie poziomy widoczne, `<details class="depth-toc depth-toc--inline">`, `<aside class="depth-toc depth-toc--side">`, podświetlenie bieżącej sekcji, przewinięcie do kotwicy z adresu po zamontowaniu). Etykiety i „O mnie” wg Global Constraints.
- [ ] **Step 6: Weryfikacja na buildzie**

Run:
```bash
bun run build
F=dist/blog/zanim-dasz-agentowi-ai-dostep/index.html
grep -q 'depth-toc--side' "$F" && grep -q 'href="#level-2"' "$F" && echo SPIS-OK
! grep -rlq 'go-deeper\|depth-meter' dist && echo BEZ-PRZYCISKU-OK
grep -o '<a[^>]*href="[^"]*#about"[^>]*>[^<]*' dist/index.html | grep -q 'O mnie' && echo MENU-OK
grep -rq 'depth-toc--side' dist/_astro/*.css && echo CSS-OK
```
Expected: `SPIS-OK`, `BEZ-PRZYCISKU-OK`, `MENU-OK`, `CSS-OK`. (Jeśli link menu do sekcji „O mnie” ma inny `href` niż `#about`, dopasuj wzorzec do `Header.vue`, nie usuwaj sprawdzenia.)

- [ ] **Step 7: Commit** — `feat(blog): spis treści zamiast „Zanurkuj głębiej”, menu „O mnie”` (razem z `docs/superpowers/`).

### Task 2: Kontrola linków wewnętrznych

**Files:**
- Create: `scripts/sprawdz-linki.ts`, `scripts/sprawdz-linki.test.ts`, `.github/workflows/links.yml`
- Modify: `package.json` (skrypt `"links": "bun scripts/sprawdz-linki.ts dist"`)

**Interfaces:**
- Consumes: `rozwinEncje` z Task 1.
- Produces: `wyciagnijLinki(html: string): string[]` (wartości `href`/`src` tylko z wnętrza tagów `<…>`, poza `<pre>…</pre>` i `<code>…</code>`); `sprawdzLinki(katalog: string): Promise<{ plik: string; link: string; powod: string }[]>`. CLI: `bun scripts/sprawdz-linki.ts <katalog>`; kod 1 i lista „plik: link (powód)”, gdy coś znalezione.

- [ ] **Step 1: Testy** (fixture w katalogu z `mkdtemp`):
  - `/blog/` i `/` → `index.html` istnieje: brak błędu.
  - `/blog` (bez ukośnika), `/blog/rss.xml`, `/media/a.svg`: brak błędu, gdy pliki są.
  - `/nie-ma/`: jeden błąd, `powod` zawiera `brak strony`.
  - `href="#pu%C5%82apki"` i `href="#pułapki"` przy `id="pułapki"` na tej samej stronie: brak błędów.
  - `/#about` i `/blog/x/#level-2` przy istniejących `id`: brak błędu; `/blog/x/#brak`: błąd, `powod` zawiera `brak kotwicy`.
  - `href="#"`, `href=""`, `#top`, `//cdn.example.com/a.js`, `https://…`, `mailto:`, `tel:`: pomijane.
  - `href="#%E0%A4%A"`: błąd z `powod` zawierającym `zły zapis`, bez wyjątku.
  - `href="/a?x=1&#x26;y=2"` przy istniejącym `a/index.html` lub `a.html`: brak błędu.
  - `wyciagnijLinki('<pre><code>href="/nie-ma/"</code></pre><p>tekst href="/x/" w akapicie</p>')` → `[]`.
- [ ] **Step 2: `bun test scripts/sprawdz-linki.test.ts`** — Expected: FAIL.
- [ ] **Step 3: Implementacja** (`node:fs/promises`; `rozwinEncje`, potem obcięcie `?…`, `decodeURIComponent` w `try`; `/x/` → `x/index.html`, `/x` → `x` jako plik albo `x.html` albo `x/index.html`).
- [ ] **Step 4: `bun test`** — Expected: PASS.
- [ ] **Step 5: Na prawdziwym buildzie** — `bun run build && bun run links`. Expected: kod 0. Martwe linki w istniejących wpisach na `main` poprawić w źródle w tym tasku i opisać w commicie.
- [ ] **Step 6: Test negatywny na buildzie** — dopisz tymczasowo do `dist/index.html` `<a href="/nie-ma/">`, uruchom `bun run links`. Expected: kod 1 i ta pozycja na liście. Przywróć plik (`bun run build`).
- [ ] **Step 7: `.github/workflows/links.yml`**: `on: pull_request`, `permissions: contents: read`, job w `container: oven/bun:1`, kroki: `actions/checkout@v4`, `bun install --frozen-lockfile`, `bun test`, `bun run build`, `bun run links`. W komentarzu: nie jest wymaganym checkiem (spec).
- [ ] **Step 8: Commit** — `ci: kontrola linków wewnętrznych na PR`

### Task 3: Podmiana martwych linków zewnętrznych na kopie z archive.org

**Files:**
- Create: `src/lib/archiwum.ts`, `src/lib/archiwum.test.ts`, `src/data/archiwum-linkow.json` (`{}`)
- Modify: `src/pages/blog/[...slug].astro` i `src/pages/en/blog/[...slug].astro` (HTML poziomów i stopki przechodzi przez `podmienArchiwum`)

**Interfaces:**
- Consumes: `rozwinEncje` z Task 1.
- Produces: `type MapaArchiwum = Record<string, { archiwum: string; sprawdzono: string }>`; `podmienArchiwum(html: string, mapa: MapaArchiwum): string`.

- [ ] **Step 1: Testy**

```ts
const mapa = { 'https://a.pl/x?p=1&q=2': { archiwum: 'https://web.archive.org/web/2026/https://a.pl/x?p=1&q=2', sprawdzono: '2026-12-14' } };
test('link z mapy prowadzi do kopii', () => {
  expect(podmienArchiwum('<a href="https://a.pl/x?p=1&#x26;q=2">A</a>', mapa))
    .toBe('<a href="https://web.archive.org/web/2026/https://a.pl/x?p=1&#x26;q=2" title="kopia z archive.org">A</a>');
});
test('link spoza mapy i pusta mapa bez zmian', () => {
  const html = '<a href="https://b.pl/">B</a>';
  expect(podmienArchiwum(html, mapa)).toBe(html);
  expect(podmienArchiwum(html, {})).toBe(html);
});
test('istniejący title zastąpiony, class i rel zostają', () => {
  expect(podmienArchiwum('<a class="ref" href="https://a.pl/x?p=1&#x26;q=2" title="stary" rel="noopener">A</a>', mapa))
    .toBe('<a class="ref" href="https://web.archive.org/web/2026/https://a.pl/x?p=1&#x26;q=2" title="kopia z archive.org" rel="noopener">A</a>');
});
```

- [ ] **Step 2: `bun test src/lib/archiwum.test.ts`** — Expected: FAIL.
- [ ] **Step 3: Implementacja** (dopasowanie tagów `<a …>`; klucz mapy porównywany z `rozwinEncje(href)`; nowy `href` zapisany z `&` → `&#x26;`).
- [ ] **Step 4: `bun test`** — Expected: PASS.
- [ ] **Step 5: Wpięcie i sprawdzenie na buildzie** — dopisz tymczasowo do mapy wpis dla dowolnego linku zewnętrznego z istniejącego wpisu; `bun run build`; `grep -c 'kopia z archive.org' dist/blog/<ten-wpis>/index.html`. Expected: ≥ 1. Przywróć mapę `{}`, `bun run build && bun run links` — Expected: kod 0.
- [ ] **Step 6: Commit** — `feat(blog): martwe linki zewnętrzne prowadzą do kopii z archive.org`

### Task 4: Cotygodniowe sprawdzanie linków zewnętrznych

**Files:**
- Create: `scripts/sprawdz-zewnetrzne.ts`, `scripts/sprawdz-zewnetrzne.test.ts`, `.github/workflows/external-links.yml`

**Interfaces:**
- Consumes: `MapaArchiwum` (Task 3), `rozwinEncje` (Task 1).
- Produces: `czyMartwy(wynik: { status?: number; blad?: string }): boolean`; `znajdzKopie(url: string, pobierz: typeof fetch): Promise<string | null>`; `zaktualizujMape(mapa: MapaArchiwum, wyniki: { url: string; kopia: string | null }[], dzis: string): { mapa: MapaArchiwum; bezKopii: string[] }`; `zapiszMape(mapa: MapaArchiwum): string` (stabilny JSON); `czyAwaria(martwe: number, wszystkie: number): boolean` (> 30%). CLI: `bun scripts/sprawdz-zewnetrzne.ts dist` aktualizuje plik mapy i wypisuje raport Markdown (nagłówek, lista „podmienione na kopię”, lista „bez kopii, do ręcznej poprawki”); ten raport jest treścią PR.

- [ ] **Step 1: Testy**
  - `czyMartwy`: `{status:404}`, `{status:410}`, `{blad:'ENOTFOUND'}` → true; `{status:403}`, `{status:429}`, `{status:503}`, `{blad:'timeout'}`, `{blad:'ECONNRESET'}`, `{status:200}` → false.
  - `znajdzKopie`: atrapa `fetch` sprawdza, że zapytanie ma `url=` zakodowany `encodeURIComponent`; odpowiedź `{"archived_snapshots":{"closest":{"available":true,"status":"200","url":"http://web.archive.org/web/2026/https://a.pl"}}}` → `https://web.archive.org/web/2026/https://a.pl`; `status: "404"` w kopii → `null`; `{"archived_snapshots":{}}` → `null`.
  - `zaktualizujMape`: nowy wpis z `sprawdzono = dzis`; URL bez kopii trafia do `bezKopii`, nie do mapy; istniejące wpisy zostają.
  - `zapiszMape({ b: …, a: … })` → klucze w kolejności `a`, `b`, wcięcie 2, `\n` na końcu.
  - `czyAwaria(4, 10)` → true; `czyAwaria(3, 10)` → false; `czyAwaria(0, 0)` → false.
- [ ] **Step 2: `bun test scripts/sprawdz-zewnetrzne.test.ts`** — Expected: FAIL.
- [ ] **Step 3: Implementacja CLI**: linki `<a href>` `http(s)` tylko z `dist/blog/**` i `dist/en/blog/**`, bez `redpulse.tech` i `web.archive.org`, bez adresów już w mapie; najpierw `lookup` domeny, potem `HEAD` (przy 405 i przy 404/410 potwierdzenie `GET`), limit 10 s, najwyżej 8 zapytań naraz, User-Agent `RedPulse-link-check`; przy `czyAwaria` kod 2 bez zapisu mapy; plik mapy nadpisany tylko, gdy `zapiszMape` daje inną treść.
- [ ] **Step 4: `bun test`** — Expected: PASS.
- [ ] **Step 5: `.github/workflows/external-links.yml`**: `on: schedule: cron '0 5 * * 1'` + `workflow_dispatch`. Komentarz na górze: PR otwarty przez `GITHUB_TOKEN` nie uruchamia `links.yml`, dlatego job 1 sam robi test, build i kontrolę linków wewnętrznych.
  - Job `sprawdz` (`container: oven/bun:1`, `permissions: contents: read`): `actions/checkout@v4`, `bun install --frozen-lockfile`, `bun test`, `bun run build`, `bun run links`, `bun scripts/sprawdz-zewnetrzne.ts dist > raport.md`, raport do `$GITHUB_STEP_SUMMARY`, `actions/upload-artifact@v4` z `src/data/archiwum-linkow.json` i `raport.md`.
  - Job `pr` (`needs: sprawdz`, `runs-on: ubuntu-latest`, `permissions: contents: write, pull-requests: write`, `env: GH_TOKEN: ${{ github.token }}`): `actions/checkout@v4`, `actions/download-artifact@v4`; jeśli `git diff --quiet src/data/archiwum-linkow.json` → koniec; inaczej `git config user.name "github-actions[bot]"`, `git config user.email "41898282+github-actions[bot]@users.noreply.github.com"`, commit na gałęzi `linki/archiwum`, `git push --force origin linki/archiwum`, potem `gh pr edit linki/archiwum --body-file raport.md` jeśli PR istnieje, inaczej `gh pr create --head linki/archiwum --title "Linki: kopie z archive.org" --body-file raport.md`.
- [ ] **Step 6: Krok właściciela (poza kodem)** — w ustawieniach repo, Actions → General: włączyć „Allow GitHub Actions to create and approve pull requests”. Zapisać w opisie PR jako warunek działania automatu.
- [ ] **Step 7: Ręczny przebieg lokalny** — `bun run build && bun scripts/sprawdz-zewnetrzne.ts dist`. Expected: raport bez wyjątku; ewentualne wpisy w mapie przejrzane przed commitem (mapa w commicie zostaje `{}`, chyba że wpis jest potwierdzony ręcznie). Po merge'u: jeden przebieg `workflow_dispatch` i drugi zaraz po nim — drugi nie może otworzyć nowego PR.
- [ ] **Step 8: Commit** — `ci: cotygodniowe sprawdzanie linków zewnętrznych z kopią z archive.org`
