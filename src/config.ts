// Shared, language-independent site constants.

// The single main conversion path (see docs/REDESIGN.md, D1): every primary CTA
// on the site — hero, header, contact card — points here. A call has a lower
// threshold than writing an e-mail, so e-mail stays the secondary action.
export const CALENDLY_URL = 'https://calendly.com/dawid-adamski-redpulse/30min';

// Cloudflare Web Analytics site token (public by design: it ships in the page).
// The beacon is loaded only after the visitor accepts the "analytics" cookie
// category (CookieConsent.astro). Empty string = analytics off. Set up in the
// Cloudflare dashboard as "JS snippet" (manual), never "automatic injection",
// which would bypass the consent banner.
export const CF_WEB_ANALYTICS_TOKEN = 'f86a1d44ce914f248a4ac9b2f6d67696'; // gitleaks:allow (publiczny token beacona)
