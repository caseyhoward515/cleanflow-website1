# 💧 CleanFlow of Ohio | Official Website

A high-performance, mobile-first static marketing website for CleanFlow of Ohio,
serving the greater Miami Valley with gutter cleaning, gutter protection, seamless
gutter installation, dryer vent cleaning, and drainage-related exterior services.

---

## Project Overview

This repository contains the custom-built static frontend for **CleanFlow of Ohio**.
The site uses semantic HTML, CSS, and vanilla JavaScript.
There is no framework, no build step, and no package manifest — the files in
this repository are the files that ship.

That means there are **no local package dependencies to install**, but the site is
**not dependency-free at runtime**. It relies on several third-party services that
must be reachable in the browser; see [Runtime dependencies](#runtime-dependencies).

The site is designed to support local SEO and lead generation for high-value
exterior services, including gutter cleaning, gutter guards, seamless gutter
installation, dryer vent cleaning, underground downspout extensions, and drainage
solutions.

---

## Core Features

- **Static, fast-loading website:** No frontend framework, no bundler, and nothing
  to install locally.
- **Mobile-first design:** Responsive layout for phones, tablets, and desktops.
- **Accessible interaction:** Semantic controls, keyboard-operable menu, service
  wheel, accordions and seasonal tabs, skip links, and `prefers-reduced-motion`
  support throughout.
- **Local SEO structure:** Per-page titles, meta descriptions, canonical URLs,
  Open Graph and Twitter metadata, JSON-LD structured data, sitemap, and clean routing.
- **Conversion-focused layout:** Quote form, the CleanFlow Checkup, a gutter-cleaning
  cost calculator, a floating phone CTA, a floating service wheel, and FAQs.
- **Vercel-ready deployment:** `vercel.json` supplies clean-URL rewrites, the
  non-www redirect, and caching headers.

---

## Site Architecture

```text
cleanflow-website1/
├── index.html                    Homepage
├── services.html                 Services overview
├── about.html
├── resources.html                Resources hub
├── privacy.html                  Privacy & cookies (own styles, loads no site scripts)
├── gutter-cleaning-cost-calculator.html  Price landing page (Clone 92)
├── services/
│   ├── gutter-cleaning.html
│   ├── gutter-installation.html
│   ├── underground-downspout-drainage.html
│   ├── dryer-vent-cleaning.html
│   ├── gutter-installation.js    Installation page: planner, estimator, mobile dock
│   ├── gutter-installation.css
│   ├── gutter-conversion.css
│   └── gutter-hardening.css
├── resources/
│   ├── why-gutters-overflow-dayton-ohio.html
│   └── resources.css
├── assets/
│   ├── home-motion.css / .js     Homepage only: card entrances, drain scene, Services heartbeat
│   ├── services-motion.css / .js Services page only: desktop photo reveal
│   ├── site-photography.css
│   ├── cost-page.css / .js       Cost calculator page only (Clone 92)
│   ├── home.css                 Generated: the homepage's six stylesheets in one file (Clone 90). Do not edit
│   ├── fonts/v1/                Homepage Poppins and icon subset, with licenses (Clone 90)
│   ├── winter-special.css       Homepage winter offer (Clone 87), loaded after polish.css
│   ├── winter/                  Winter scene images (WebP)
│   ├── polish.css               Design polish (Clone 84): loaded last on every page except privacy
│   ├── brand/                    Logo, mascot, favicon master, hero pattern, OG image source
│   ├── work/                     CleanFlow job photography (WebP)
│   ├── og-*.png, og-*.jpg        Social sharing images
│   ├── *.svg                     Calculator illustrations
│   └── README.md                 Asset ownership and licensing
├── integrations/quote-sms/       Apps Script for lead text alerts (not deployed)
├── tools/                        Homepage builder and cost-table price check
├── script.js                     Shared behaviour for every page except privacy
├── analytics.js                  GA4 and form sending (see Analytics)
├── cleaning-calculator.js        Gutter-cleaning cost calculator (home, gutter cleaning, cost page)
├── style.css
├── favicon.ico, apple-touch-icon.png
├── sitemap.xml, robots.txt
├── vercel.json, .vercelignore
├── README.md
└── LICENSE
```

All imagery is tracked locally under `assets/`. The site loads **no externally
hosted images**. Where an authentic CleanFlow photograph is not available, the
page uses a branded media panel (`.brand-media`) rather than a stand-in
photograph, so nothing on the site implies a job result that did not happen.

The brand mark, social-preview images, calculator art and the flow-test
photographs are recorded, with their ownership or licensing basis, in
[`assets/README.md`](assets/README.md). Fifteen files are not recorded there
yet: the photographs in `assets/work/service-cards/` and
`assets/work/site-photography/`, and two social-preview images
(`og-seamless-gutter-installation-v2.png`, `og-underground-drainage.png`). Add
their entries, with the owner's confirmation of where each came from, before
treating that manifest as complete.

---

## Current Pages and Routes

| Page | File | Clean URL | Vercel rewrite |
| --- | --- | --- | --- |
| Home | `index.html` | `/` | n/a (root) |
| Services overview | `services.html` | `/services` | yes |
| About | `about.html` | `/about` | yes |
| Resources | `resources.html` | `/resources` | yes |
| Why gutters overflow (article) | `resources/why-gutters-overflow-dayton-ohio.html` | `/resources/why-gutters-overflow-dayton-ohio` | yes |
| Gutter cleaning | `services/gutter-cleaning.html` | `/services/gutter-cleaning` | yes |
| Seamless gutter installation | `services/gutter-installation.html` | `/services/gutter-installation` | yes |
| Underground downspout drainage | `services/underground-downspout-drainage.html` | `/services/underground-downspout-drainage` | yes |
| Dryer vent cleaning | `services/dryer-vent-cleaning.html` | `/services/dryer-vent-cleaning` | yes |
| Gutter cleaning cost calculator | `gutter-cleaning-cost-calculator.html` | `/gutter-cleaning-cost-calculator` | yes |
| Privacy & cookies | `privacy.html` | `/privacy.html` | no (served by file name) |

Every route except the privacy page appears in `sitemap.xml`. Each
page's canonical URL is the URL above. Internal links throughout the site use
these paths.

Gutter repairs and gutter guards are sections on `/services`
(`#gutter-repairs-service`, `#gutter-protection-service`) rather than dedicated
pages. Underground drainage has its own page and also keeps a section on
`/services` (`#underground-drainage-service`).

### Cost calculator page (Clone 92)

`/gutter-cleaning-cost-calculator` is the landing page for price searches. It
is linked from Resources and from every footer "Cost Calculator" link. The
calculators on the homepage and the gutter-cleaning page stay where they are.

- It runs the same `cleaning-calculator.js`, so prices live in one place.
  `assets/cost-page.js` and `assets/cost-page.css` add the tap buttons, the
  "Text this range" link, the price-by-home-size table and the phone bar.
- The price table is also written into the HTML so search engines and visitors
  without JavaScript can read it. **After changing prices, run
  `node tools/check-cost-page.js`** and update the table (and the FAQ wording
  and its schema) if it reports a difference.
- Requests sent from this page keep the usual subject line and carry
  `lead_source: gutter_cost_page`.
- The floating Services and Back to Top buttons are hidden here. Below 992px a
  Call / Text / price bar appears instead, only while the calculator, closing
  section and footer are off screen.

---

## Shared Front-End Behaviour

`script.js` is a single IIFE. Every initialiser guards for missing DOM, so each
page only wires up the components it actually contains.

| Component | Notes |
| --- | --- |
| Service wheel | A complete six-service static fallback ships in every page except the privacy page. JavaScript enhances that markup and only fills the overlay if a page shipped it empty. Exactly one floating trigger is guaranteed. |
| Mobile navigation | Toggle button with `aria-expanded` / `aria-controls`, Escape to close, and focus moved into and restored out of the menu. |
| Cost calculator | The homepage, gutter-cleaning page and cost calculator page share one calculator. Home size and stories give a price range and the option to request a free on-site estimate. Optional refinements cover roof shape, room for a ladder, gutter length and debris. Some steep sections add $45 to the high end. A mostly steep roof or difficult ground adds $45 to both ends, once even when both apply. |
| CleanFlow Checkup | Guided questionnaire that assembles a summary, preselects the quote form's service, and posts to Formspree as `multipart/form-data` with optional photos. Photos are validated client-side for type, per-file size, and total size before submit. |
| Review carousel | Auto-advancing with pause control, dot navigation with `aria-current`, and reduced-motion handling. |
| Accordions | Semantic buttons with `aria-expanded` and `aria-controls`. |
| Seasonal tabs | Full `tablist` / `tab` / `tabpanel` pattern with arrow, Home, and End key navigation. |
| Reduced motion | When `prefers-reduced-motion: reduce` is set, infinite pulses stop (including the homepage Services heartbeat), card entrances and the drain-scene water loop do not run, transitions are neutralised, and the review carousel does not auto-advance. Content stays visible without animating. |

---

## Intentional behaviour — do not "fix"

These can look like bugs or clutter during a tidy-up. Each one is deliberate
and approved by the owner. Change them only with the owner's approval.

- **Services heartbeat (homepage).** The floating Services button pulses for
  the whole visit: two gold rings, then a rest, every 6 seconds
  (`services-heartbeat` and `services-heartbeat-ring` in
  `assets/home-motion.css`). It pauses while pressed. While at least 30% of
  the house-and-water drain scene is on screen it finishes its current
  two-ring beat, then holds still and visible. A ring is never cut off halfway.
- **One steady shadow on the Services button.** The shadow is the same at rest
  and mid-pulse (`0 16px 36px`). Clone 69 rested at `0 4px 12px`, jumped to
  `0 16px 36px` when a pulse began and grew to `0 18px 42px` at its peak;
  Clone 70 dropped that so the pulse animates only `transform` and `opacity`.
- **Services cue (other pages).** Other pages play two gold rings once per
  browser tab, and skip them if the homepage was already opened in that tab
  (`initServicesIntro` in `script.js`).
- **The Services button steps aside.** It hides while a menu is open. On the
  homepage it also hides when the quote form, the Checkup, the calculator, the
  special offer or the contact section reaches the middle of the screen, or
  when it would cover a call, estimate or review control. On other pages it
  shares the clearance rules in `initShortcutClearance` with Back to Top and
  the installation dock. They hide while a quote form, calculator, Checkup,
  gutter planner or review area (including installation reviews) is on screen.
  They also step aside for links, buttons, inline contact panels, hero and
  trust content, the Services, Resources and drainage introductions, the
  article introduction and photo caption, the About story, the dryer vent
  warning and the installation page’s local business highlights.
- **Early homepage navigation (Clone 91).** As the hero arrives, the header
  menu works immediately and a temporary Services shortcut reuses the header
  destination. The permanent link after the footer takes over as soon as
  the browser parses it. Before the wheel is ready, the link opens /services.
  When the deferred navigation script loads, it takes over any open drawer
  and removes the early handlers. Test with HTML paused after the hero, then
  with only analytics.js delayed. One tap should yield one menu action.
- **Drain-scene loop (homepage).** After the first pass draws the pipe, water
  runs to the pop-up emitter again about every 4 seconds while at least 70% of
  the scene is in the window. No new run starts once less than 70% is in the
  window, the tab is hidden or a menu is open. A run already under way finishes
  (just over 2 seconds), because the scene is usually still on screen at that
  point and the water would otherwise vanish mid-pipe. The 70% is measured
  against the whole window, so the sticky header can cover part of the scene
  (`assets/home-motion.js`).
- **Design polish layer (Clone 84).** `assets/polish.css` loads after every
  other stylesheet on every page except `privacy.html`. It sets the shared type
  scale, spacing, corner radii, shadows, buttons and card layouts, and restyles
  How It Works, Benefits, What You Get and the dryer vent special. It holds
  appearance only, no content. Removing its `<link>` from a page returns that
  page to its Clone 83 look. When it changes, raise `polish.css?v=N` on every
  page that loads it.
- **Homepage styles (Clones 90 and 91).** The header and hero styles arrive
  in the head. The complete generated CSS follows the hero inline, so an
  independent stylesheet request cannot stall the parser or fail halfway
  down the page. A new HTML download includes the CSS even on return visits.
  The six source stylesheets remain authoritative. The generated
  `assets/home.css` is a build artifact and matches the embedded styles.
  The no-script rule keeps the Signs explanations expanded even though
  the bundle arrives later in the document.
  After changes to any source stylesheet, the header or hero, icons, or
  homepage photos, run `python3 tools/build-home.py --packages node_modules`.
  Setup is at the top of that file. The rebuild checks early styles, mobile
  menu activation and the Signs explanations with JavaScript disabled.
  Run `python3 tools/build-home.py --check` before pushing to verify hashes,
  embedded styles and responsive photo attributes without writing files.
  Do not edit generated blocks by hand.
- **Winter special (homepage, Clone 87).** `#special-offer` shows a snow-covered
  home at dusk (`assets/winter-special.css`, images in `assets/winter/`). The
  images load lazily. Snow falls only while the section is on screen
  (`is-snowing`, set in `assets/home-motion.js`). The offer is $185, regularly
  $235, through March 19, 2027, the last day of winter. When it ends, change
  the price, date and scene in `index.html` and every mention in
  `services/dryer-vent-cleaning.html`, including its `Offer` schema. Also change
  the offer line and hidden `offer` field in `#dryerVentForm`.
- **Dryer vent request (homepage winter special, Clone 87).** Schedule turns
  the offer into `#dryerVentForm` in the same spot. It uses the same Formspree address as
  the quote form, with its own subject, **New Dryer Vent Cleaning Request**, and
  is counted as `dryer_vent`. To send it to a separate Formspree form, change
  the form's `action`.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, none of the above
  animates. The button and the scene stay visible and still.

---

## Runtime dependencies

No packages are installed to build or serve this site, but the following external
services are loaded at runtime and are real dependencies. If one is unreachable,
the corresponding part of the page degrades.

| Dependency | Loaded from | Used for | If unavailable |
| --- | --- | --- | --- |
| Poppins | `fonts.googleapis.com` / `fonts.gstatic.com` | Site typeface on the inner pages and privacy page. The homepage serves its own copy from `assets/fonts/v1/` | Falls back to the system sans-serif |
| Font Awesome Free 6.4.0 | `cdn.jsdelivr.net` | Icons on the inner pages and privacy page, including the CSS pseudo-element glyphs. The homepage serves its own subset from `assets/fonts/v1/` | Icons do not render |
| Formspree | `formspree.io` | Quote form, dryer vent request and CleanFlow Checkup submissions | Form submissions fail; the phone and text fallback is always shown |
| Google Analytics 4 | `www.googletagmanager.com` | Visit and lead measurement, production only (see [Analytics](#analytics)) | Nothing on the page changes; visits are not measured |
| — | — | Imagery is **not** an external dependency. Every image is tracked in `assets/`, or drawn with CSS. See [`assets/README.md`](assets/README.md). | — |

The Font Awesome CDN link is version-pinned. Inner pages still use that CDN;
only the homepage uses the in-repo copy (Clone 90). **Imagery is already local** — the site
references no external image host.

---

## Analytics

`analytics.js` loads Google Analytics 4 (measurement ID `G-6H7V6QZYK5`) only on
`www.cleanflowohio.com` and `cleanflowohio.com`. On Vercel previews
(`*.vercel.app`) it loads no analytics and sends no form submissions: forms
show "Preview only", and a `form-action 'none'` header blocks them as a
backstop.

Events sent on production:

| Event | When | Parameters |
| --- | --- | --- |
| Page views | GA4's default page tracking | GA4 defaults |
| `generate_lead` | Once per form submission that Formspree confirms | `form_name` (`quote`, `checkup`, `gutter_installation` or `dryer_vent`), plus `lead_source` for estimate requests from the calculator: `gutter_cleaning_calculator`, or `gutter_cost_page` from the cost calculator page |
| `services_wheel_open` | Each time a visitor opens the Services wheel from the floating Services button by tap, click or key press (added in Clone 71). A script's `click()` is not counted. A tap that lands before `analytics.js` has loaded is counted once it does. | None of its own; GA4 still records its standard page and device details |

The installation and dryer vent forms send immediately and hold the Send
button steady for at least half a second. On a fresh thank-you page, taps on
Call or Text are ignored for the first second after navigation starts. The
inline guard honors an input timestamp of zero when a tap crosses page
navigation and the browser dispatches the click late. If a
send fails, the same protection ends one second after Send. Keyboard calls
and retries are unaffected. Refreshing a receipt does not restart the guard.

If a visitor leaves after confirmation during the half-second wait, the page
records the lead and saves the receipt in that history entry. When storage
is blocked and the lead is already queued, leaving during the callback wait
saves only the receipt. Back centers this interrupted confirmation once,
after the previous scroll position is restored. Later Back visits respect
the visitor's scroll position. A page restored from memory reloads once to
display the confirmation. Neither Back nor refresh counts another lead.

No event includes a name, phone number, address, notes or photos. Google
signals are off (`allow_google_signals: false`). GA4 sets first-party cookies
(`_ga` and `_ga_6H7V6QZYK5`). `privacy.html` describes Google Analytics'
first-party cookies and names `_ga`.

---

## Local Testing

This is a static website with no backend, database, or build system.

Serve the folder over HTTP so root-relative files such as `/style.css` and
`/assets/...` load:

```bash
python3 -m http.server 8000
```

Then visit:

```text
http://localhost:8000
```

Clean URLs (`/services`, `/services/gutter-cleaning`) are produced by Vercel
rewrites, so a plain static server cannot resolve them. Locally, open the
`.html` files (`/services.html`, `/services/gutter-cleaning.html`), or use a
Vercel preview deployment to test routing end to end.

**Do not submit a form while testing on `localhost`.** `analytics.js` steps in
only on production and Vercel previews. On `localhost` the forms post straight
to the live Formspree endpoint and send a real lead.

Static checks used on this project:

```bash
node --check script.js     # JavaScript syntax
python3 - <<'PY'           # every JSON-LD block must parse
import json, pathlib, re
blocks = 0
for page in pathlib.Path(".").rglob("*.html"):
    text = page.read_text(encoding="utf-8")
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S):
        json.loads(block)
        blocks += 1
print(blocks, "JSON-LD blocks parsed")
PY
```

---

## Deployment

This project is configured for deployment on Vercel. `vercel.json` provides:

- Clean-URL rewrites for `/services`, `/about`, `/resources`, the overflow
  article, and the four service pages
- A permanent non-www to www redirect
- Long-lived, immutable caching for image formats
- `max-age=0, must-revalidate` for everything else, including HTML, CSS and
  JavaScript
- On `*.vercel.app` previews only, a `form-action 'none'` content security
  policy, so preview forms cannot post anywhere

When changing `style.css` or `script.js`, raise the version on each page
that loads that file. The homepage embeds the generated CSS and uses
`assets/checkup77/script.js`. The homepage and installation page both
request `analytics.js?v=91` for the updated receipt behavior.

The body font stack is `'Poppins', 'Poppins Fallback', sans-serif`.
`Poppins Fallback` (top of `style.css`) is Arial or Roboto scaled to Poppins'
measurements, so text keeps its size while Poppins downloads and nothing jumps
when it arrives. Keep it if the fonts change; recompute its numbers for a new
font.

---

## Important Business Notes

- Business name: **CleanFlow of Ohio**
- Website: `https://www.cleanflowohio.com`
- Phone: `937-478-0689`
- Email: `cleanflowofohio@gmail.com`
- Established: 2024, backed by more than 20 years of hands-on industry experience
- Availability: call or text 24 hours a day, 7 days a week to request service or
  schedule an appointment. Field service is completed during scheduled appointment
  times.
- Credentials: fully insured and bonded
- Service area: greater Miami Valley, including Dayton, Kettering, Centerville,
  Washington Township, Oakwood, Beavercreek, and surrounding communities

### Published pricing and warranty facts

- Gutter cleaning starts at **$150**. A typical smaller one-story home is generally
  around **$185**; a typical two-story home is generally around **$235**. Final
  pricing depends on home size, height, gutter length, access, debris level, system
  condition, and safety.
- Gutter guards carry a **lifetime warranty**.
- New gutter and downspout installations carry a **one-year CleanFlow installation
  workmanship warranty**, separate from any manufacturer product warranty.

---

## Services Represented

- Gutter cleaning
- Gutter repairs
- Gutter guard installation
- Seamless gutter installation
- Dryer vent cleaning
- Underground downspout extensions
- Drainage solutions for pooling water and foundation runoff

---

## License

This software is distributed under the MIT License. See the `LICENSE` file for details.
