<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { zbudujSpis, type NaglowekSpisu } from '../lib/spis-tresci';

interface LevelInput {
  name: string;
  audience: string;
  html: string;
}

const props = defineProps<{
  levels: LevelInput[];
  labels: {
    readingTime: string; // e.g. "min czytania"
    levelLabel: string; // e.g. "Poziom"
    toc: string; // e.g. "Spis treści"
  };
}>();

interface Level {
  id: string;
  name: string;
  audience: string;
  html: string;
  minutes: number;
  color: string;
  tint: string;
  headings: NaglowekSpisu[];
}

const stripTags = (html: string): string =>
  html
    // Podpisy z diagramów i wykresów SVG to nie tekst do czytania.
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const readingMinutes = (html: string): number => {
  const text = stripTags(html);
  const words = text ? text.split(' ').filter(Boolean).length : 0;
  return Math.max(1, Math.round(words / 200));
};

// Identification color per level, interpolated across however many levels a
// post has (2, 3, 4 or 5). The stops are the brand book's status ramp (§5):
// calm green on the surface, amber in the middle, Puls Red at the bottom —
// the same escalation the rest of the site uses for "fine / watch / critical".
const STOPS: [number, number, number][] = [
  [44, 122, 69], // #2c7a45 — surface
  [184, 134, 11], // #b8860b — middle
  [193, 39, 45], // #c1272d Puls Red — deepest
];

const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

const levelRgb = (index: number, count: number): [number, number, number] => {
  const t = count <= 1 ? 0 : index / (count - 1);
  const seg = t <= 0.5 ? 0 : 1;
  const u = t <= 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
  const from = STOPS[seg];
  const to = STOPS[seg + 1];
  return [lerp(from[0], to[0], u), lerp(from[1], to[1], u), lerp(from[2], to[2], u)];
};

// Spis treści: nagłówki ### (h3) z każdego poziomu, z unikalnymi id (src/lib/spis-tresci.ts).
const levels = computed<Level[]>(() => {
  const spis = zbudujSpis(props.levels.map((lvl) => lvl.html));
  return props.levels.map((lvl, i) => {
    const [r, g, b] = levelRgb(i, props.levels.length);
    return {
      id: `level-${i + 1}`,
      name: lvl.name,
      audience: lvl.audience,
      html: spis[i].html,
      minutes: readingMinutes(lvl.html),
      color: `rgb(${r}, ${g}, ${b})`,
      tint: `rgba(${r}, ${g}, ${b}, 0.08)`,
      headings: spis[i].naglowki,
    };
  });
});

const hasDepth = computed(() => levels.value.length >= 2);

// Podświetlenie bieżącej sekcji: ostatni poziom albo nagłówek, którego górna
// krawędź minęła linię tuż pod przyklejonym menu strony.
const activeId = ref<string>('');
const activeLevel = ref<string>('');
const mobileToc = ref<HTMLDetailsElement | null>(null);
const SPY_LINE = 140;

let ticking = false;
const updateActive = () => {
  ticking = false;
  let current = '';
  let currentLevel = '';
  for (const level of levels.value) {
    const el = document.getElementById(level.id);
    if (!el) continue;
    if (el.getBoundingClientRect().top - SPY_LINE <= 0) {
      current = level.id;
      currentLevel = level.id;
    }
    for (const h of level.headings) {
      const hEl = document.getElementById(h.id);
      if (hEl && hEl.getBoundingClientRect().top - SPY_LINE <= 0) {
        current = h.id;
        currentLevel = level.id;
      }
    }
  }
  activeId.value = current;
  activeLevel.value = currentLevel;
};

const onScroll = () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(updateActive);
  }
};

// Na wąskim ekranie spis jest zwijanym blokiem; po wyborze pozycji zwijamy go.
const closeMobileToc = () => {
  if (mobileToc.value) mobileToc.value.open = false;
};

onMounted(() => {
  if (!hasDepth.value) return;
  window.addEventListener('scroll', onScroll, { passive: true });
  updateActive();
  // Treść montuje się po załadowaniu strony, więc przeglądarka mogła nie
  // trafić w kotwicę z adresu (np. stare linki #level-2). Przewijamy sami.
  // Uszkodzone kodowanie w adresie (np. samotne %) nie może wywrócić montowania.
  let hash = '';
  try {
    hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
  } catch {
    return;
  }
  if (hash) {
    const el = document.getElementById(hash);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
});
</script>

<template>
  <!-- Single level: a normal article, no depth UI -->
  <div v-if="!hasDepth" class="prose" v-html="levels[0].html"></div>

  <!-- Multiple levels: all levels visible, table of contents on the side -->
  <div v-else class="article-depth">
    <details ref="mobileToc" class="depth-toc depth-toc--inline">
      <summary>{{ labels.toc }}</summary>
      <nav :aria-label="labels.toc">
        <ol>
          <li
            v-for="level in levels"
            :key="level.id"
            :style="{ '--level-color': level.color, '--level-tint': level.tint }"
          >
            <a class="toc-level" :href="`#${level.id}`" @click="closeMobileToc">{{
              level.name
            }}</a>
            <ol v-if="level.headings.length">
              <li v-for="h in level.headings" :key="h.id">
                <a :href="`#${h.id}`" @click="closeMobileToc">{{ h.tekst }}</a>
              </li>
            </ol>
          </li>
        </ol>
      </nav>
    </details>

    <aside class="depth-toc depth-toc--side">
      <nav :aria-label="labels.toc">
        <p class="toc-title">{{ labels.toc }}</p>
        <ol>
          <li
            v-for="level in levels"
            :key="level.id"
            :style="{ '--level-color': level.color, '--level-tint': level.tint }"
            :class="{ 'is-current': activeLevel === level.id }"
          >
            <a
              class="toc-level"
              :class="{ 'is-active': activeId === level.id }"
              :href="`#${level.id}`"
              :aria-current="activeId === level.id ? 'location' : undefined"
            >
              {{ level.name }}
              <span class="toc-meta">~{{ level.minutes }} {{ labels.readingTime }}</span>
            </a>
            <ol v-if="level.headings.length">
              <li v-for="h in level.headings" :key="h.id">
                <a
                  :class="{ 'is-active': activeId === h.id }"
                  :href="`#${h.id}`"
                  :aria-current="activeId === h.id ? 'location' : undefined"
                  >{{ h.tekst }}</a
                >
              </li>
            </ol>
          </li>
        </ol>
      </nav>
    </aside>

    <section
      v-for="(level, i) in levels"
      :id="level.id"
      :key="level.id"
      class="depth-level"
      :style="{ '--level-color': level.color, '--level-tint': level.tint }"
    >
      <header class="depth-level-header">
        {{ labels.levelLabel }} {{ i + 1 }} · {{ level.name }} · {{ level.audience }} · ~{{
          level.minutes
        }}
        {{ labels.readingTime }}
      </header>
      <div class="prose" v-html="level.html"></div>
    </section>
  </div>
</template>
