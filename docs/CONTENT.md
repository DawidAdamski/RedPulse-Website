# Content guide

This is a friendly, step-by-step guide to writing blog posts for the RedPulse
website. You do **not** need to be a programmer to use it. A blog post is just a
plain text file with a short "info block" at the top and your writing below it.

If you get stuck, skim the [Quick cheat-sheet](#quick-cheat-sheet) near the
bottom — it fits the most common things you'll do onto one screen.

---

## The big picture in 30 seconds

1. A post is one text file ending in `.md` (a "Markdown" file).
2. Polish posts go in `src/content/blog/pl/`, English posts in
   `src/content/blog/en/`.
3. The **file name becomes the web address** (URL). `moj-wpis.md` becomes
   `https://redpulse.tech/blog/moj-wpis`.
4. Each file is a **frontmatter** block (the info block at the top, between two
   `---` lines). Alongside the usual settings (title, date, tags…), the info block
   holds your actual writing in up to **three Markdown fields** —
   `surface` (required), `dive` (optional) and `depth` (optional) — which render
   on the page as progressive "depth levels" (see
   [Depth levels](#depth-levels-3-warstwy)).
5. Pictures go in the `public/media/` folder and are written in posts as
   `/media/your-file.jpg`.
6. When you're happy, you commit the file to git and push to `main`; the post
   goes live after the server container is restarted (see
   [Publishing](#c-publishing)).

You can write posts two ways: with the built-in visual editor (the **CMS**, easiest
if you don't like typing symbols) or **by hand** in a text editor. Both create the
exact same file — pick whichever you prefer.

---

## Where posts live & languages

The blog is bilingual, but the two languages are **completely independent**:

- Polish posts: `src/content/blog/pl/`
- English posts: `src/content/blog/en/`

There is **no forced translation**. You can publish a Polish-only post, an
English-only post, or both — nothing links a PL post to an EN post. If you want the
"same" article in both languages, you simply create two files (one in each folder)
and write each one.

**The file name = the URL slug.** Choose the file name carefully and use
`lowercase-words-separated-by-dashes` (this is called *kebab-case*). Examples:

| File you create                                | Web address it becomes                  |
| ---------------------------------------------- | --------------------------------------- |
| `src/content/blog/pl/moj-wpis.md`              | `https://redpulse.tech/blog/moj-wpis`   |
| `src/content/blog/en/hello-world.md`           | `https://redpulse.tech/en/blog/hello-world` |

Tips for file names:
- Use only lowercase letters `a-z`, numbers, and dashes `-`.
- No spaces, no Polish accented characters (ą, ć, ż…), no uppercase — these can
  break the link or look ugly in the address bar.
- Keep it short but descriptive: `automatyzacja-fakturowania.md` is great.

Images live in `public/media/` and are referenced in content as `/media/...`.
More on that in [Images](#images-in-depth).

---

## The frontmatter (the info block at the top)

Every post starts with a **frontmatter** block: a few lines of settings wrapped
between two lines that each contain only three dashes `---`. It must be the very
first thing in the file, with nothing above it.

### Every field explained

These are all the fields the site understands (defined in
`src/content.config.ts`):

| Field         | Required? | What it is                                                                                     |
| ------------- | --------- | ---------------------------------------------------------------------------------------------- |
| `title`       | **Yes**   | The headline of the post. Shown as the big title and in the browser tab.                       |
| `description` | **Yes**   | One or two sentences. Shown on the blog listing card **and** used as the SEO/meta description (what Google shows under the link). Write it for a human. |
| `pubDate`     | **Yes**   | Publish date in `YYYY-MM-DD` format, e.g. `2026-07-12`. Shown as "Published".                  |
| `updatedDate` | No        | Date you last revised it, same `YYYY-MM-DD` format. If present, shown as "Updated". Omit it for brand-new posts. |
| `heroImage`   | No        | Path to a big image shown at the top of the post, e.g. `/media/my-photo.jpg`. Leave it out for no hero image. |
| `tags`        | No        | A list of short topic labels shown as little chips, e.g. `automatyzacja`, `AI`. If you omit it, the post simply has no tags. |
| `draft`       | No        | `true` or `false`. `true` **hides the post from the live website** (great while you're still writing). `false` (or leaving it out) publishes it. Note: drafts **still appear** when you preview locally, so you can see your work in progress. |
| `surface`     | **Yes**   | Your article's first depth level, written in **Markdown**. This is the "what & why" for a decision-maker — plain language, roughly a 3-minute read. A post with only `surface` renders as a normal single article. See [Depth levels](#depth-levels-3-warstwy). |
| `dive`        | No        | An optional second depth level, in Markdown — "how it works", aimed at a team lead. Omit it if the post doesn't need one. |
| `depth`       | No        | An optional third depth level, in Markdown — the deepest layer, aimed at an engineer (configs & code). Omit it if the post doesn't need one. |

### Copy-paste frontmatter template

Copy this to the very top of a new post and fill it in. The `#` lines are
comments — you can delete them, they're just notes for you.

```markdown
---
title: Your headline goes here            # required
description: One or two sentences that sell the post and become the Google snippet.  # required
pubDate: 2026-07-12                        # required — format YYYY-MM-DD
updatedDate: 2026-07-15                    # optional — delete this line if not revised yet
heroImage: /media/my-hero.jpg             # optional — delete this line if no top image
tags:                                      # optional — delete these lines if no tags
  - automatyzacja
  - AI
draft: true                                # true = hidden while you write; false = live
surface: |                                 # required — the "what & why" level (Markdown)
  Your article starts here — plain language for a decision-maker.

  Write as many Markdown paragraphs, lists and images as you like; just keep
  every line indented by two spaces so it stays inside the `surface:` block.
dive: |                                    # optional — "how it works" (delete if unused)
  A deeper explanation for a team lead. Same Markdown rules, still indented two spaces.
depth: |                                    # optional — configs & code (delete if unused)
  The technical layer for an engineer — code blocks, configuration, details.
---
```

The `|` after `surface:`, `dive:` and `depth:` means "everything indented below is
one block of text". Indent **every** line of that block by two spaces; the first
blank, unindented `---` (or the next unindented field) ends it. If you only fill in
`surface` and delete the `dive:`/`depth:` blocks, the post is a normal single
article.

### Things that trip people up in frontmatter

- The three-dash lines `---` are required both **above** and **below** the info
  block. Don't remove them.
- Dates have **no quotes** and use dashes: `2026-07-12` (year-month-day).
- If a title or description contains a colon `:`, wrap the whole value in quotes,
  e.g. `title: "AI: co warto wiedzieć"`. Otherwise the file can fail to load.
- Indentation matters for lists like `tags`. Each tag is on its own line, starting
  with two spaces, then a dash, then a space: `  - AI`. (An inline form
  `tags: ["AI", "automatyzacja"]` also works — the existing sample post uses it.)
- The content fields `surface`, `dive` and `depth` use the `|` block form. Keep
  **every** line of the text indented by the same two spaces. A line that drops back
  to the left margin ends the block, so a stray un-indented line will cut your
  article short.

---

## Depth levels (3 warstwy)

A RedPulse post can speak to three different readers at once, in three progressive
**depth levels**. You write each level as its own Markdown field in the frontmatter:

| Field     | Level (on the page) | Written for…    | What goes in it                                        |
| --------- | ------------------- | --------------- | ------------------------------------------------------ |
| `surface` | **Powierzchnia**    | a decision-maker | The "what & why". Plain language, no jargon, ~3-minute read. **Required.** |
| `dive`    | **Nurkowanie**      | a team lead      | The "how it works" — the approach, trade-offs, moving parts. Optional. |
| `depth`   | **Głębia**          | an engineer      | The deepest layer — configuration, commands, code. Optional. |

### Only `surface` is required

Fill in as many levels as the topic needs:
- **`surface` alone** → the post renders as a normal, single article. No depth UI
  appears. This is completely fine — most posts can live at one level.
- **`surface` + `dive`**, or **all three**, → the reader sees a small **depth meter**
  and can step down Powierzchnia → Nurkowanie → Głębia.

Skipping a level is fine: `surface` + `depth` (no `dive`) works too. Just don't
leave `surface` empty — it's the entry point everyone sees first.

### How progressive reveal & deep-linking work

- The reader always lands on **Powierzchnia** (`surface`).
- If deeper levels exist, a depth meter lets them **click** to reveal Nurkowanie,
  then Głębia. Each deeper level expands in place.
- Every level is **deep-linkable**: `…/blog/my-post#dive` opens the post scrolled to
  the Nurkowanie level, and `#depth` to Głębia. Handy for sharing the exact layer a
  particular reader cares about.

### Why this is good for SEO

All three levels are present in the page's HTML from the start — the reveal is just
visual. That means search engines **crawl and index every level**, so each can
target its own audience and keywords: `surface` can rank for the plain-language
question a client would type, while `depth` can rank for the specific tool, config
key or error message an engineer would search. One post, three sets of keywords.

### A quick guideline for each level

- **`surface` — Powierzchnia:** Answer "what is this and why should I care?" in a few
  short paragraphs. Assume no technical background. Lead with the outcome/benefit.
- **`dive` — Nurkowanie:** Explain *how* it works at a conceptual level — the steps,
  the choices you made and why. A team lead should finish able to explain it to
  someone else.
- **`depth` — Głębia:** Show the real thing — commands, config files, code blocks,
  gotchas. This is where technical readers go to actually reproduce your work.

---

## Writing each level (Markdown cheat-sheet)

Each of the three depth fields — `surface`, `dive` and `depth` — is written in
**Markdown**. Everything in this cheat-sheet works **inside any level**: headings,
lists, links, quotes, tables, images and code blocks are all fair game in
`surface`, `dive` or `depth` alike. (In practice, code and configuration usually
belong in `depth`, but nothing stops you using a small snippet higher up.) Markdown
is a simple way to add formatting using ordinary punctuation: you type plain text
plus a few symbols and the site turns it into nicely styled HTML. Here's everything
the blog supports, with what it looks like once published.

> Remember the two-space indent: because each level lives inside a `|` block in the
> frontmatter, every Markdown line below must be indented two spaces. The examples
> in this cheat-sheet show the Markdown itself — add the two-space indent when you
> paste it under `surface:`, `dive:` or `depth:`.

> Heads-up about headings: the big `#` (H1) heading is reserved for the post
> **title**, which comes from `title:` in the frontmatter. So **don't** start your
> headings with a single `#`. Start your section headings at `##`.

### Headings

```markdown
## A big section heading
### A smaller sub-heading
```

`##` becomes a large section heading; `###` a smaller one. Use them to break a long
post into scannable sections. (`####` also works but is rarely needed.)

### Bold and italic

```markdown
This is **bold** and this is *italic*.
```

`**text**` renders as **bold**, `*text*` renders as *italic*. Use them for
emphasis, sparingly.

### Bullet lists and numbered lists

```markdown
- First point
- Second point
  - An indented sub-point (two spaces before the dash)

1. Step one
2. Step two
3. Step three
```

A dash `-` starts a bullet; `1.` `2.` `3.` starts a numbered list. On the site
these get comfortable spacing between items.

### Links

```markdown
Read our [homepage](https://redpulse.tech) for more.
```

The words in `[square brackets]` become the clickable link text; the address in
`(parentheses)` is where it goes. Links appear in red and underlined. You can link
to other pages of the site with a path like `[the blog](/blog)`.

### Blockquotes

```markdown
> This is a quote or a callout. It gets a red bar on the left and italic text.
```

Start a line with `>` to make a blockquote. Good for pulling out a key sentence or
quoting someone.

### Inline code and code blocks

For a short snippet inside a sentence, wrap it in single backticks:

```markdown
Run `bun run dev` to start the site.
```

`bun run dev` renders in a monospace font with a light grey background.

For a whole block of code or commands, use three backticks on their own line before
and after (optionally name the language after the first three):

````markdown
```sh
git add .
git commit -m "new post"
```
````

This renders as a grey, bordered box that scrolls sideways if a line is long.

### Tables

```markdown
| Column A | Column B |
| -------- | -------- |
| Row 1    | Value    |
| Row 2    | Value    |
```

The line of dashes under the header row is required — it separates the header from
the body of the table.

### Horizontal rule (divider)

```markdown
---
```

Three dashes **on their own (indented) line inside a level** draw a thin horizontal
divider. Because you're inside a `|` block, keep the two-space indent so YAML treats
them as text — un-indented `---` at the left margin would instead end the block.

---

## Images (in depth)

This is the part most people ask about, so here's the full story.

### Where the image files go

All pictures live in the folder `public/media/`. If that folder doesn't exist yet,
just create it (it's a normal folder). Drop your image files straight in there,
e.g. `public/media/zespol.jpg`.

**Important quirk:** even though the file physically sits in `public/media/`, you
refer to it in posts **without** the word `public` — you write `/media/zespol.jpg`.
(This is because of the site's configuration, `public_folder: /media`.) So:

- File on disk: `public/media/zespol.jpg`
- What you type in the post: `/media/zespol.jpg`

### The hero image (big image at the top of the post)

Set it in the frontmatter:

```markdown
heroImage: /media/zespol.jpg
```

It renders full-width at the top of the post, right under the title and date. Leave
the line out entirely if you don't want one.

### Inline images (pictures inside a level)

Anywhere inside any level (`surface`, `dive` or `depth`), use this pattern:

```markdown
![Zespół RedPulse przy pracy](/media/zespol.jpg)
```

Breaking that down:
- The `!` at the start means "this is an image" (not a link).
- The text in `[square brackets]` is the **alt text** — a short description of the
  picture. **Always write it.** Screen readers read it aloud to blind visitors, and
  search engines use it to understand the image. Describe what's in the photo, e.g.
  `![Wykres oszczędności czasu po automatyzacji](/media/wykres.png)`.
- The path in `(parentheses)` is `/media/your-file`.

Inline images automatically shrink to fit the page width, so you don't need to
worry about them overflowing.

### The easy way: upload through the CMS

If you use the built-in editor (Sveltia CMS, see below), you don't have to think
about any of the paths. When you click the image field or the "insert image" button
inside any of the depth-level editors (Powierzchnia / Nurkowanie / Głębia) and pick
a file from your computer, the CMS:
1. copies the file into `public/media/` for you, and
2. inserts the correct `/media/...` path automatically.

This is the recommended path if typing file paths feels fiddly.

### Practical image tips

- **Format:** prefer `.webp` (smallest, modern) or a well-compressed `.jpg` for
  photos. Use `.png` for graphics, logos, or anything needing transparency.
- **Size:** a hero image around **1600px wide is plenty** — bigger just slows the
  page down. Inline images can be smaller.
- **Compress before adding.** A phone photo can be 5–10 MB; that's far too heavy
  for the web. Run it through a free tool (e.g. Squoosh, TinyPNG) to get it down to
  a few hundred KB.
- **Always write alt text** (see above) — it's good for accessibility and SEO.
- **Name files** in `lowercase-with-dashes`, no spaces or accents:
  `wdrozenie-ai-2026.jpg`, not `Wdrożenie AI (final).JPG`.

> This guide references example images like `/media/zespol.jpg` for illustration.
> No such files ship with the project — add your own real images to `public/media/`
> before using those paths, or the picture will simply appear broken.

---

## How you write posts: two options

You can create the same Markdown file either way.

### a) Local editing with the CMS

Sveltia CMS runs locally with no server, OAuth, or proxy — it uses the browser's
File System Access API (Chrome or Edge only).

1. Start the dev server:
   ```sh
   bun run dev
   ```
2. Open http://localhost:4321/admin/
3. Click **"Work with Local Repository"** and grant access to the project folder
   when the browser prompts.
4. Create or edit posts in the **Blog (PL)** and **Blog (EN)** collections. Each
   post shows the meta fields plus three Markdown editors —
   **Powierzchnia** (`surface`, required), **Nurkowanie** (`dive`) and
   **Głębia** (`depth`) — one per depth level; fill in the ones you need. Saving
   writes the Markdown file directly into your working tree.
5. Review the changes and commit them with git:
   ```sh
   git add src/content public/media
   git commit -m "content: new post"
   git push
   ```

The CMS only saves to disk — it does not commit for you.

### b) Writing a post by hand

Create a `.md` file in the correct language folder. Filename becomes part of the
URL slug, so use kebab-case, e.g. `src/content/blog/pl/moj-pierwszy-post.md`.

Frontmatter fields:

| Field         | Type            | Required | Notes                                  |
| ------------- | --------------- | -------- | -------------------------------------- |
| `title`       | string          | yes      | Post title                             |
| `description` | string          | yes      | Short summary / meta description       |
| `pubDate`     | date            | yes      | `YYYY-MM-DD`                           |
| `updatedDate` | date            | no       | `YYYY-MM-DD`                           |
| `heroImage`   | string (path)   | no       | e.g. `/media/hero.jpg`                 |
| `tags`        | list of strings | no       | e.g. `[astro, seo]`                    |
| `draft`       | boolean         | no       | `true` hides the post; defaults `false`|
| `surface`     | markdown (`\|`)  | yes      | First depth level — "what & why"       |
| `dive`        | markdown (`\|`)  | no       | Second depth level — "how it works"    |
| `depth`       | markdown (`\|`)  | no       | Third depth level — configs & code     |

Example (`src/content/blog/pl/moj-pierwszy-post.md`):

```markdown
---
title: Mój pierwszy post
description: Krótkie wprowadzenie do bloga RedPulse.
pubDate: 2026-07-12
updatedDate: 2026-07-13
heroImage: /media/pierwszy-post.jpg
tags:
  - astro
  - blog
draft: false
surface: |
  Treść posta w Markdown. Obrazy wstawiaj jako `/media/...`:

  ![Opis](/media/pierwszy-post.jpg)
---
```

Set `draft: true` to keep a post out of the published site while you work on it.

---

## c) Draft to publish workflow

Writing and publishing are two separate steps. Nothing goes live by accident.

1. **While writing**, keep `draft: true` in the frontmatter. The post is hidden
   from the live site but **still visible when you preview locally** with
   `bun run dev` (http://localhost:4321/blog), so you can see exactly how it looks.
2. **When ready to publish**, change it to `draft: false` (or delete the `draft`
   line entirely — the default is "published").
3. **Commit and push** your content to `main`:
   ```sh
   git add src/content public/media
   git commit -m "content: new post"
   git push
   ```
4. Pushing to `main` triggers the GitHub Actions workflow, which builds the Docker
   image (nginx serving the Astro `dist/`) and publishes it.
5. The post goes live only after the owner **restarts the container on the mikr.us
   VPS** to pull the newly built image. A push alone does not update the live site.
   The exact restart steps are in [`docs/DEPLOY.md`](./DEPLOY.md).

---

## A complete worked example

Here's an entire, realistic post you can copy into a new file (for example
`src/content/blog/pl/serwery-z-ansible.md`) and adapt. It uses all three depth
levels: `surface` for the client-facing "what & why", `dive` for the team lead, and
`depth` with real commands for an engineer. Notice how each level is a `|` block and
every line inside it is indented two spaces.

```markdown
---
title: Jak konfigurujemy serwery jednym poleceniem dzięki Ansible
description: Dlaczego automatyczna konfiguracja serwerów oszczędza czas i eliminuje błędy — od strony biznesu i od strony technicznej.
pubDate: 2026-07-12
heroImage: /media/ansible-hero.jpg
tags:
  - automatyzacja
  - ansible
  - devops
draft: false
surface: |
  Ręczne stawianie serwerów jest wolne i podatne na błędy. Używamy **Ansible**,
  żeby opisać cały serwer w plikach tekstowych i odtworzyć go jednym poleceniem.

  Dla klienta oznacza to trzy rzeczy:

  - nowe środowisko gotowe w minuty, nie w godziny,
  - każdy serwer skonfigurowany dokładnie tak samo,
  - pełną powtarzalność — awarię usuwamy, odtwarzając konfigurację od zera.
dive: |
  ## Jak to działa

  Konfigurację zapisujemy w **playbookach** — czytelnych plikach YAML, które
  opisują pożądany stan serwera (pakiety, użytkownicy, usługi). Ansible łączy się
  z maszyną przez SSH i doprowadza ją do tego stanu.

  Kluczowa cecha to **idempotentność**: ten sam playbook można uruchomić wiele
  razy, a zmiany nastąpią tylko tam, gdzie stan faktycznie się różni. Dzięki temu
  konfiguracja jest jednocześnie dokumentacją.

  Więcej o naszym podejściu przeczytasz na [stronie głównej](https://redpulse.tech).
depth: |
  ## Minimalny przykład

  Inwentarz (`inventory.ini`) z jednym hostem:

  ```ini
  [web]
  app01 ansible_host=10.0.0.5 ansible_user=deploy
  ```

  Playbook (`site.yml`) instalujący i uruchamiający nginx:

  ```yaml
  - hosts: web
    become: true
    tasks:
      - name: Zainstaluj nginx
        ansible.builtin.apt:
          name: nginx
          state: present
          update_cache: true
      - name: Uruchom i włącz nginx
        ansible.builtin.service:
          name: nginx
          state: started
          enabled: true
  ```

  Uruchomienie:

  ```sh
  ansible-playbook -i inventory.ini site.yml
  ```

  Drugie uruchomienie nie zmieni już nic — to właśnie idempotentność w praktyce.
---
```

That's a complete, publishable post with three depth levels. On the page, a reader
starts at Powierzchnia and can click down to Nurkowanie and Głębia (or jump
straight in via `#dive` / `#depth`). Change the file name, the frontmatter, and the
words, add your own images to `public/media/`, and you're done. If a post doesn't
need the deeper layers, just keep `surface` and delete the `dive:`/`depth:` blocks.

---

## Quick cheat-sheet

| I want to…                     | I type…                                             |
| ------------------------------ | --------------------------------------------------- |
| New Polish post                | Create `src/content/blog/pl/my-slug.md`             |
| New English post               | Create `src/content/blog/en/my-slug.md`             |
| The required "what & why" level| `surface: \|` then indented Markdown (in frontmatter)|
| Add a "how it works" level     | `dive: \|` then indented Markdown (in frontmatter)   |
| Add a configs & code level     | `depth: \|` then indented Markdown (in frontmatter)  |
| A section heading              | `## Heading`                                         |
| A sub-heading                  | `### Sub-heading`                                    |
| Bold                           | `**bold**`                                           |
| Italic                         | `*italic*`                                           |
| Bullet list                    | `- item` (one per line)                             |
| Numbered list                  | `1. item` (one per line)                            |
| A link                         | `[text](https://example.com)`                       |
| A quote / callout              | `> quoted text`                                     |
| Inline code                    | `` `code` ``                                        |
| Hero image (top of post)       | `heroImage: /media/photo.jpg` (in frontmatter)      |
| Inline image                   | `![alt text](/media/photo.jpg)`                     |
| Hide while writing             | `draft: true` (in frontmatter)                      |
| Publish                        | `draft: false`, then commit + push, then restart container |

---

## d) Hosted editing (future)

Editing through the live site at https://redpulse.tech/admin/ is not enabled yet.
Sveltia's `github` backend needs a GitHub OAuth relay to authenticate in the
browser — the recommended one is the
[sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth) Cloudflare Worker.
Once that relay is deployed and its URL configured, `/admin/` on the live site will
allow editing directly on GitHub. No change to `public/admin/config.yml` is needed
for that — the `github` backend is already set.

Until then, edit locally as described in section (a).

---

## Wykresy we wpisie (stan aktualny względem schematu)

> Uwaga: sekcje wyżej opisują pola `surface` / `dive` / `depth`. Schemat w
> `src/content.config.ts` używa dziś tablicy `levels[]` (`name`, `audience`,
> `body`). Ta sekcja jest zgodna ze schematem; starsze akapity czekają na
> aktualizację.

Wykres nie jest plikiem graficznym. We frontmatterze wpisu leżą tylko założenia,
a SVG powstaje z nich przy buildzie i trafia wprost do HTML-u strony. Dzięki temu
w repozytorium nie przybywa żadnej grafiki, nie ma dodatkowego requestu ani
przeskoku layoutu, a wykres widzi zarówno wyszukiwarka, jak i czytelnik
z wyłączonym JavaScriptem.

### Frontmatter

```yaml
charts:
  tco:                      # identyfikator używany w znaczniku
    typ: tco                # rysownik z src/lib/charts
    dane:                   # założenia przekazywane rysownikowi
      miesiace: 36
      osoby: 15
      stawkaGodz: 180
      abonament: { nazwa: Abonament, wdrozenie: 0, zaOsobeMies: 120 }
      wlasny:
        nazwa: Własny serwer u dostawcy
        wdrozenie: 18000
        hostingMies: 250
        utrzymanieGodzMies: 2
        drugiCzlowiek: 6000
      dedyk:
        nazwa: Serwer dedykowany
        wdrozenie: 34000
        hostingMies: 350
        utrzymanieGodzMies: 3
        drugiCzlowiek: 6000
```

### Znacznik w treści

```
{{wykres:tco.przeciecie}}
{{wykres:tco.skladniki|Czerwone to wszystko, czego nie ma w ofercie.}}
```

Składnia to `{{wykres:<identyfikator>.<widok>}}`, opcjonalnie z podpisem po
pionowej kresce. Znacznik stawiasz w osobnym akapicie; podmiana usuwa otaczające
`<p>`, więc figura nie ląduje w środku akapitu.

### Dostępne widoki

| Typ | Widok | Co pokazuje |
|---|---|---|
| `tco` | `przeciecie` | Koszt skumulowany trzech wariantów w czasie, z zaznaczonym miesiącem przecięcia. Ten widok dostaje suwaki. |
| `tco` | `skladniki` | Kaskada: kwota z oferty plus pozycje spoza oferty, z sumą na dole. |

### Warstwa interaktywna

Widoki z listy `INTERAKTYWNE` w `src/lib/charts/index.ts` dostają atrybut
`data-zalozenia` z założeniami w JSON. Skrypt na stronie wpisu dorysowuje pod
wykresem suwaki i przerysowuje SVG z nowych liczb. Bez JavaScriptu suwaki się
nie pojawiają, a czytelnik widzi wykres z wartościami z frontmattera.

### Nowy typ wykresu

1. Dopisz moduł w `src/lib/charts/` z funkcjami budującymi SVG jako string.
   Moduł musi być izomorficzny (żadnego Node API), bo działa i przy buildzie,
   i w przeglądarce.
2. Zarejestruj typ i jego widoki w `REJESTR` w `src/lib/charts/index.ts`.
3. Jeśli widok ma być interaktywny, dodaj `typ.widok` do `INTERAKTYWNE`.

### Czego to nie załatwia

Podgląd linku na LinkedInie i Facebooku nie uruchamia JavaScriptu i nie renderuje
osadzonego SVG, więc `heroImage` i obrazek OG muszą pozostać rastrem. Generuje je
`npm run og` ze stron `/og/<lang>`.

## Liczby z ruchem

Liczby w sekcji „O mnie” (`stats` w `src/content/about/{pl,en}.json`) odliczają
się od zera, gdy cała liczba pojawi się na ekranie
(`src/scripts/ruch-glownej.ts`, reguły w `src/lib/licznik.ts`). Czytnik ekranu
zawsze dostaje wartość końcową. Bez JS i przy „ogranicz ruch” liczba stoi.

Liczy się zapis: jeden znak przed liczbą (opcjonalnie), liczba bez separatora
tysięcy, ułamek po przecinku z 1–2 cyframi, potem tekst bez cyfr.

| Zapis | Co się dzieje |
|---|---|
| `2000+`, `~1,5 mln`, `40%` | odlicza się od zera |
| `24h`, `48 godzin`, `15 min`, `3 dni`, `2 weeks` | stoi: czas rosnący od zera czytałby się jak „coraz wolniej” (brand book §12) |
| `2 000+`, `2,000+` | stoi: separator tysięcy jest niejednoznaczny, pisz `2000+` |
| `24/7`, `ponad 10` | stoi |

Kroki w sekcji „Jak wygląda współpraca” wchodzą po kolei, a czerwony puls przebiega
przez nie i gaśnie. Po animacji wyglądają tak jak bez niej, więc treść kroków
nie ma tu żadnych wymagań.

## Tłumaczenie wpisu na angielski

Wpis angielski to osobny plik w `src/content/blog/en/` z angielską nazwą.
We frontmatterze ma `translationOf` z nazwą pliku polskiego oryginału bez `.md`:

```yaml
translationOf: jak-pisac-prompty
```

Z tego pola build robi hreflang w obu wpisach i przełącznik języka, który
prowadzi do drugiej wersji. Szkic nie trafia do hreflang. Wpis bez pary wskazuje
tylko sam siebie. Diagramy SVG z tekstem mają angielskie kopie w
`public/media/blog/<angielski-slug>/`, ilustracje bez tekstu są wspólne.
Zmieniasz fakt albo źródło w jednej wersji, zmień je też w drugiej.

## Diagramy z ruchem

Diagram SVG we wpisie wstawiasz jak zwykły obrazek:

```html
<figure>
<img src="/media/blog/<slug>/<nazwa>.svg" alt="Co pokazuje diagram, jednym zdaniem" loading="lazy">
<figcaption>Rys. 1. Podpis.</figcaption>
</figure>
```

Przy buildzie `src/lib/diagramy.ts` podmienia `<img>` na treść pliku. Bez JS
diagram wygląda tak samo jak obrazek, a `alt` staje się jego opisem dla
czytników ekranu (`<title>` z pliku jest pomijany). W przeglądarce
`src/scripts/diagramy-klient.ts` składa diagram raz, gdy wejdzie na ekran.
Przy „ogranicz ruch”, przy diagramie widocznym od wejścia na stronę i przy
każdym błędzie od razu widać pełny obraz.

**Ścieżka:** `public/media/blog/<slug>/<nazwa>.svg`, tylko małe litery, cyfry
i myślniki. Plik z innej ścieżki (także domyślne `/public/media` z CMS) zostaje
zwykłym obrazkiem bez ruchu.

**Zakazane w pliku:** `<script>`, `<style>`, `<foreignObject>` i atrybuty
zdarzeń (`onload=` itp.). Taki plik zostaje obrazkiem. Pilnuje tego test
`src/lib/diagramy-pliki.test.ts`.

**Wyjątek:** eksport z Archify ma własne `<style>` i czcionki, więc zostaje
obrazkiem. Build i testy poznają go po atrybucie `data-quality-profile`. Skrypty,
zdarzenia i adresy zewnętrzne nadal są w nim zakazane. Sam eksport stoi, ruch
dopisujesz poleceniem (można powtarzać):

```bash
bun run ozyw public/media/blog/<slug>/*.svg
```

Czerwony punkt idzie wtedy po strzałkach w kolejności kroków, w pętli. Przy
„ogranicz ruch” diagram stoi.

### Szablon ruchu

Części diagramu owijasz w grupy:

```svg
<g data-krok="1" data-ruch="wsun"><rect …/><text …>Objaw</text></g>
<g data-krok="2" data-ruch="rysuj"><line … stroke="#8d837c"/></g>
<g data-krok="3" data-ruch="zapal"><rect … fill="#c1272d"/><text …>Przyczyna</text></g>
```

- `data-krok`: kolejność, liczba całkowita od 1. Grupy z tym samym numerem
  ruszają razem. Luki w numeracji nie przeszkadzają.
- `data-ruch`:
  - `wsun`: pojawia się i wsuwa o 12 px od dołu (karty, podpisy, słupki),
  - `rysuj`: linie i obrysy rysują się od początku do końca. Tylko dla grup
    z elementami, które mają `stroke`. Groty strzałek (`marker-end`) pojawiają
    się razem z grupą, nie na końcu linii. Linia przerywana (`stroke-dasharray`)
    w trakcie rysowania jest ciągła, więc dla niej wybierz `wsun`.
  - `zapal`: pojawia się z lekkim powiększeniem. Dla jedynego czerwonego
    elementu (brand book §11).
- Jedna karta, strzałka albo etykieta to jedna grupa. Kolejność idzie za sensem,
  wzorzec `objaw → [przyczyna] → fix`. Czerwony element dostaje `zapal`
  i zwykle ostatni krok.
- Wykres słupkowy: każdy słupek z podpisem to osobny krok `wsun`.
- Całość trwa najwyżej 1,8 s. Przy wielu krokach odstępy same się skracają.
- Diagram bez `data-krok` po prostu stoi. To nie błąd.

Oznaczając istniejący plik, tylko owijasz elementy w `<g>`, bez zmiany ich
atrybutów. Kontrola: `git diff --word-diff` pokazuje wyłącznie dodane `<g …>`
i `</g>`.

## Niewypełnione znaczniki

Miejsce do uzupełnienia oznaczaj w szkicu jako `[X]` albo `[X: czego brakuje]`.
Build kończy się błędem, jeśli taki znacznik (albo niepodmienione `{{oferta:...}}`
lub `{{wykres:...}}`) zostanie na gotowej stronie, więc nie trafi do czytelników.
Znaczniki w blokach kodu są dozwolone. Reguły: `src/lib/znaczniki.ts`.

## Dane oferty w treści wpisu

Ceny i kontakt nie są wpisywane do artykułów na sztywno. W markdownie poziomu
albo stopki wpisu piszesz znacznik, a przy buildzie zamienia się
on na wartość z `src/lib/oferta.ts`. Zmiana ceny albo adresu w tym jednym pliku
zmienia ją we wszystkich wpisach.

| Znacznik | Wartość |
|---|---|
| `{{oferta:konsultacja-cena}}` | 200 zł netto |
| `{{oferta:konsultacja-czas}}` | 30 minut |
| `{{oferta:diagnoza-cena}}` | 350 zł netto |
| `{{oferta:diagnoza-cena-en}}` | €90 net (wpisy po angielsku) |
| `{{oferta:email}}` | e-mail z `src/content/contact/pl.json` |
| `{{oferta:formularz}}` | `/#contact` |
| `{{oferta:formularz-en}}` | `/en/#contact` |

Przykład:

```
Godzina kosztuje {{oferta:diagnoza-cena}}. Napisz na
[{{oferta:email}}](mailto:{{oferta:email}}) albo przez [formularz]({{oferta:formularz}}).
```

Nieznany klucz przerywa build. Test: `bun test src/lib/oferta.test.ts`.
Ceny na stronie głównej (`src/content/services`, `faq`, `process`, `src/i18n`)
są na razie osobnymi tekstami w JSON-ach.

## Polecenia i certyfikaty (`/polecam/`, `/certyfikaty/`)

Treść tych dwóch stron pochodzi z NocoDB. Zadanie Windmill zapisuje plik
`src/data/nocodb.json` i otwiera PR; nie edytuj tego pliku ręcznie. Teksty stron
(zdanie o linkach afiliacyjnych, nagłówki, etykiety) są w bloku `katalog` w
`src/i18n/pl.json`. Plik czyta `src/lib/nocodb.ts`: nieznane pole albo link inny
niż `https:` przerywa build. `<main>` na `/polecam/` ma atrybut `data-wersja`
(pierwsze 12 znaków SHA-256 z pliku), po którym zadanie sprawdza, że wersja jest
na żywo. Pusta sekcja ma `noindex` i zdanie „Na razie nic tu nie ma.”.
Linków do tych stron nie ma jeszcze w nawigacji ani stopce. Test: `bun test src/lib/nocodb.test.ts`.
