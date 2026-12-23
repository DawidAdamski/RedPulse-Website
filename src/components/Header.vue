<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import Logo from './Logo.vue';
import { CALENDLY_URL } from '../config';

const props = defineProps<{
  t: {
    nav: {
      home: string;
      about: string;
      services: string;
      process: string;
      faq: string;
      contact: string;
      blog: string;
      wiki: string;
      bookCall: string;
    };
  };
  currentLocale: string;
  basePath?: string;
  /** Ta sama strona w drugim języku; bez tego przełącznik prowadzi na stronę główną. */
  altPath?: string;
}>();

const base = props.basePath ?? '';
const anchor = (hash: string) => `${base}${hash}`;
const logoHref = base || '#';

const blogPath = computed(() => props.currentLocale === 'en' ? '/en/blog/' : '/blog/');
const wikiPath = computed(() => props.currentLocale === 'en' ? '/en/wiki/' : '/wiki/');

const menuOpen = ref(false);
const menuButton = ref<HTMLButtonElement | null>(null);

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value;
};

const closeMenu = () => {
  menuOpen.value = false;
};

// While the menu is open the page underneath can be neither scrolled nor
// focused. The header stays active, because its hamburger closes the menu, and
// so does the cookie banner, which sits above the menu. `sync` lifts the lock
// before the browser follows a tapped #anchor.
watch(menuOpen, (open, _wasOpen, onCleanup) => {
  if (!open) return;

  const root = document.documentElement;
  const covered = document.querySelectorAll<HTMLElement>('main, footer, .skip-link');
  const mobile = window.matchMedia('(max-width: 768px)');

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    closeMenu();
    menuButton.value?.focus();
  };

  root.classList.add('mobile-menu-open');
  covered.forEach((el) => { el.inert = true; });
  document.addEventListener('keydown', onKeydown);
  // Rotating or widening past the breakpoint hides the menu, so close it too.
  mobile.addEventListener('change', closeMenu);

  onCleanup(() => {
    root.classList.remove('mobile-menu-open');
    covered.forEach((el) => { el.inert = false; });
    document.removeEventListener('keydown', onKeydown);
    mobile.removeEventListener('change', closeMenu);
  });
}, { flush: 'sync' });

const otherLocale = (locale: string) => locale === 'pl' ? 'en' : 'pl';
const localePath = (locale: string) => props.altPath ?? (locale === 'pl' ? '/' : '/en/');

const navLabel = computed(() => props.currentLocale === 'en' ? 'Main navigation' : 'Główna nawigacja');
</script>

<template>
  <header class="header">
    <div class="container header-container">
      <a :href="logoHref" class="logo">
        <Logo variant="light" :size="22" />
      </a>

      <nav class="nav" :aria-label="navLabel">
        <a :href="anchor('#about')" class="nav-link">{{ t.nav.about }}</a>
        <a :href="anchor('#services')" class="nav-link">{{ t.nav.services }}</a>
        <a :href="anchor('#process')" class="nav-link">{{ t.nav.process }}</a>
        <a :href="anchor('#faq')" class="nav-link">{{ t.nav.faq }}</a>
        <a :href="anchor('#contact')" class="nav-link">{{ t.nav.contact }}</a>
        <a :href="blogPath" class="nav-link">{{ t.nav.blog }}</a>
        <a :href="wikiPath" class="nav-link">{{ t.nav.wiki }}</a>
      </nav>

      <div class="header-actions">
        <a
          :href="localePath(otherLocale(currentLocale))"
          class="lang-switch"
          :aria-label="`Switch to ${otherLocale(currentLocale).toUpperCase()}`"
        >
          {{ otherLocale(currentLocale).toUpperCase() }}
        </a>
        <!-- Single main CTA (docs/REDESIGN.md, D1): booking a call, not e-mail.
             "Kontakt" stays available as a plain nav link. -->
        <a :href="CALENDLY_URL" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">{{ t.nav.bookCall }}</a>
      </div>
      
      <button
        ref="menuButton"
        class="mobile-menu-btn"
        :class="{ active: menuOpen }"
        aria-label="Menu"
        :aria-expanded="menuOpen ? 'true' : 'false'"
        aria-controls="mobile-menu"
        @click="toggleMenu"
      >
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
        <span aria-hidden="true"></span>
      </button>
    </div>

  </header>

  <Teleport to="body">
    <div
      id="mobile-menu"
      class="mobile-menu"
      :class="{ open: menuOpen }"
      :inert="!menuOpen"
      :aria-hidden="!menuOpen"
    >
      <nav class="mobile-nav" :aria-label="navLabel">
        <a :href="anchor('#about')" class="mobile-nav-link" @click="closeMenu">{{ t.nav.about }}</a>
        <a :href="anchor('#services')" class="mobile-nav-link" @click="closeMenu">{{ t.nav.services }}</a>
        <a :href="anchor('#process')" class="mobile-nav-link" @click="closeMenu">{{ t.nav.process }}</a>
        <a :href="anchor('#faq')" class="mobile-nav-link" @click="closeMenu">{{ t.nav.faq }}</a>
        <a :href="anchor('#contact')" class="mobile-nav-link" @click="closeMenu">{{ t.nav.contact }}</a>
        <a :href="blogPath" class="mobile-nav-link" @click="closeMenu">{{ t.nav.blog }}</a>
        <a :href="wikiPath" class="mobile-nav-link" @click="closeMenu">{{ t.nav.wiki }}</a>
      </nav>
      <div class="mobile-menu-actions">
        <a
          :href="localePath(otherLocale(currentLocale))"
          class="lang-switch"
          :aria-label="`Switch to ${otherLocale(currentLocale).toUpperCase()}`"
        >
          {{ otherLocale(currentLocale).toUpperCase() }}
        </a>
        <a
          :href="CALENDLY_URL"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-primary"
          @click="closeMenu"
        >{{ t.nav.bookCall }}</a>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: rgba(250, 248, 246, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--gray-200);
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 80px;
}

.logo {
  display: inline-flex;
  align-items: center;
}

.nav {
  display: flex;
  gap: 2.25rem;
}

/* Between the mobile breakpoint and ~1050px the seven nav items and the CTA
   start crowding each other, so the gap tightens instead of overflowing. */
@media (max-width: 1050px) {
  .nav {
    gap: 1.25rem;
  }
}

.nav-link {
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  color: var(--gray-600);
  transition: color var(--transition-fast);
}

.nav-link:hover {
  color: var(--black);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.lang-switch {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  padding: 0.5rem 1rem;
  border: 2px solid var(--gray-300);
  transition: all var(--transition-fast);
}

.lang-switch:hover {
  border-color: var(--black);
  background: var(--black);
  color: var(--white);
}

.btn-sm {
  padding: 0.6875rem 1.25rem;
  font-size: 0.875rem;
}

.mobile-menu-btn {
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  min-width: 44px;
  min-height: 44px;
}

.mobile-menu-btn span {
  width: 24px;
  height: 2px;
  background: var(--black);
  transition: all var(--transition-fast);
}

.mobile-menu-btn.active span:nth-child(1) {
  transform: translateY(8px) rotate(45deg);
}

.mobile-menu-btn.active span:nth-child(2) {
  opacity: 0;
}

.mobile-menu-btn.active span:nth-child(3) {
  transform: translateY(-8px) rotate(-45deg);
}

@media (max-width: 768px) {
  .nav,
  .header-actions {
    display: none;
  }

  .mobile-menu-btn {
    display: flex;
  }

}
</style>

<style>
.mobile-menu {
  display: none;
}

@media (max-width: 768px) {
  /* Scroll lock. It sits on <body>, whose overflow already applies to the
     viewport; the gutter keeps the header from shifting where scrollbars
     take up space. */
  .mobile-menu-open {
    scrollbar-gutter: stable;
  }

  .mobile-menu-open body {
    overflow: hidden;
  }

  .mobile-menu {
    display: block;
    position: fixed;
    top: 80px;
    left: 0;
    right: 0;
    bottom: 0;
    background: var(--paper);
    padding: 2rem;
    overflow-y: auto;
    overscroll-behavior: contain;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    z-index: 999;
  }

  .mobile-menu.open {
    transform: translateX(0);
  }

  .mobile-nav {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .mobile-nav-link {
    font-family: var(--font-sans);
    font-size: 1.0625rem;
    color: var(--gray-600);
    padding: 1rem 0;
    border-bottom: 1px solid var(--gray-200);
    transition: color var(--transition-fast);
  }

  .mobile-nav-link:hover {
    color: var(--black);
  }

  .mobile-menu-actions {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    margin-top: 2rem;
  }
}
</style>
