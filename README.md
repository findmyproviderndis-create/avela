# avelacare.com.au

Static one-page site for Avela Care (NDIS support provider, Lake Macquarie / Maitland / Hunter).

- `index.html` — the whole site (Tailwind classes + a small inline script for the
  scroll-reveal animations, the animated "Getting started" stepper, mobile menu
  and contact form).
- `styles.css` — compiled Tailwind output. **Rebuild after editing index.html classes:**
  `npx -y tailwindcss@3.4.17 -c tailwind.config.js -i input.css -o styles.css --minify`
- `api/contact.mjs` — Vercel serverless function; emails form enquiries via Resend.
  Env vars: `RESEND_API_KEY` (required), `CONTACT_TO_EMAIL` (default james@avelacare.com.au),
  `CONTACT_FROM_EMAIL` (default `Avela Care <enquiries@avelacare.com.au>` — the from
  domain must be verified in Resend). Without `RESEND_API_KEY` the form shows a
  friendly "email us directly" fallback.
- Image placeholders: the two `.ph` blocks (hero + about). When AI images are ready,
  replace each `.ph` div with `<img src="./hero.jpg" class="aspect-[4/5] w-full rounded-[2.2rem] object-cover shadow-soft ring-1 ring-sage-soft" alt="…" />`
  (and `aspect-[5/4]` for the about one).

Deploy: Vercel, Framework Preset "Other", no build command, output directory default.

Still placeholder (update before/at launch): phone number `0400 000 000`, ABN (currently
omitted), the two photo blocks.
