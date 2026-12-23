// Content collections for the bilingual (PL/EN) blog.
//
// PL and EN are two independent collections: an English post is NOT required to
// have a Polish counterpart (or vice versa). Each language has its own folder
// under src/content/blog/ and its own set of entries. A translated English post
// names its Polish original in `translationOf`; that pairing drives hreflang and
// the language switcher (src/lib/tlumaczenia.ts).
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

const blogSchema = z.object({
  title: z.string(),
  description: z.string(),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  heroImage: z.string().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  // Depth levels: 1–5 layered readings of the same topic. Each level has its
  // own per-post name + audience (who it's for) and its markdown body. The
  // first level is the required "surface"; a single level renders as a plain
  // article, two or more turn on the interactive depth reader.
  // Wykresy wpisu. Klucz to identyfikator używany w znaczniku w treści
  // ({{wykres:<klucz>.<widok>}}), `typ` wybiera rysownik z src/lib/charts,
  // `dane` to jego założenia. Wykres nie jest plikiem: SVG powstaje z tych
  // liczb przy buildzie i trafia wprost do HTML-u strony.
  charts: z
    .record(
      z.string(),
      z.object({
        typ: z.string(),
        dane: z.record(z.string(), z.any()),
      })
    )
    .optional(),
  // Wspólna stopka wpisu (markdown): źródła, notka o powstaniu tekstu. Renderowana
  // pod czytnikiem poziomów, widoczna niezależnie od wybranego poziomu.
  footer: z.string().optional(),
  levels: z
    .array(
      z.object({
        name: z.string(),
        audience: z.string(),
        body: z.string(),
      })
    )
    .min(1)
    .max(5),
});

const blogPl = defineCollection({
  loader: glob({ base: './src/content/blog/pl', pattern: '**/*.md' }),
  schema: blogSchema,
});

const blogEn = defineCollection({
  loader: glob({ base: './src/content/blog/en', pattern: '**/*.md' }),
  schema: blogSchema.extend({
    // Nazwa pliku polskiego oryginału, bez .md.
    translationOf: z.string().optional(),
  }),
});

// Site sections — one file per language (pl.json / en.json) in each folder, so
// each section is its own CMS entry (About, Services, FAQ), grouped by language.
const about = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/about' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    description: z.string(),
    stats: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    highlights: z.array(z.object({ icon: z.string(), title: z.string(), description: z.string() })).default([]),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    // `price` is an optional "od ..." / "wycena za rezultat" line shown on the card.
    items: z.array(z.object({ icon: z.string(), title: z.string(), price: z.string().optional(), description: z.string() })).default([]),
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/faq' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    items: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  }),
});

// "How working together looks" — the three steps (call → diagnosis → care) that
// answer "what happens after I click the button" right under the services.
const process = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/process' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    // `duration` is the small line under the step title ("30 minutes, free").
    steps: z
      .array(
        z.object({
          icon: z.string(),
          title: z.string(),
          duration: z.string().optional().default(''),
          description: z.string(),
        })
      )
      .default([]),
    cta: z.string(),
  }),
});

// Contact block — moved out of i18n so it is CMS-editable. `phone` is optional:
// when empty it is hidden on the site, and it appears once filled in via /admin.
const contact = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/contact' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    description: z.string(),
    emailLabel: z.string(),
    email: z.string(),
    phoneLabel: z.string(),
    phone: z.string().optional().default(''),
    consultationLabel: z.string(),
    consultationCta: z.string(),
    socialLabel: z.string(),
    cta: z.string(),
  }),
});

// The wiki. Starlight owns this collection; pages live under src/content/docs
// (PL) and src/content/docs/en (EN), and their folder path becomes the URL.
const docs = defineCollection({ loader: docsLoader(), schema: docsSchema() });

export const collections = { blogPl, blogEn, about, services, process, faq, contact, docs };
