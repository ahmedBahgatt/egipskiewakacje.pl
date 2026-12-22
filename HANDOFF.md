# Egipskie Wakacje - Project Handoff (current state)

Last update: **Jordania/Petra (Sharm) repriced to a flat 280 USD all-ages + Dead Sea fully removed - 2026-12-22.**

## 0W. JORDANIA/PETRA (SHARM) - FLAT 280 ALL-AGES + DEAD SEA REMOVED (2026-12-22)
Owner decision (final): one fixed **280 USD per person for every age** (no child/infant discount,
no free tier); excursion is now **Petra-only** (Dead Sea definitively removed from the product).
Sekrety mirror was edited the same day (visible 280, Petra-only) but left stale title/meta/schema
(240/Morze Martwe) - we used the owner's confirmation, not a Sekrety scrape.
- **Sanity doc** `tour.sharm-el-sheikh.jordania-petra-morze-martwe`: rev `JHyMA8oD6C24BrqVqZb9Kv`
  -> `WuCeZndTds2osK85pSkMtM` (revision-locked patch). priceAmount 270->280, priceFrom=false,
  **priceUniformAllAges=true**, priceOptions collapsed 4-tier (270/240/190/120) -> single
  `Cena za osobę 280`. priceInfantFree/priceChildAgeMin/priceChild stay UNSET (no free-child hint).
  Rewrote priceNote, shortDescription, overview (dropped the Dead Sea paragraph, kept passport/
  visa/no-prepay), highlights[4], attractions[2], planningNote, faqs (reworded fq0/fq1, **removed
  the Dead Sea FAQ fq5** -> 15->14), seoTitle/seoDescription (280). H1, title, slug, canonical,
  route, images/ALT, itinerary, availability, guide, included/excluded UNCHANGED.
- **Slug kept** `jordania-petra-morze-martwe` (SEO stability). "morze-martwe" allowed ONLY in
  slug/route/canonical/sitemap - never in visible copy/title/meta/FAQ/schema. No redirect, no new page.
- **New data-driven uniform-pricing model** (backward-compatible, all other tours unchanged):
  Sanity `priceUniformAllAges` -> GROQ `price.uniform` -> `PriceTier.uniform`. When true the shared
  BookingForm shows ONE "Liczba osób" counter (no adults/children split, no free-infant implication),
  priceHeadline caption reads "za osobę" (not "za osobę dorosłą"), and the WhatsApp message sends a
  single "Liczba osób: N" line. Files: types.ts, lib/format.ts, lib/whatsapp.ts, BookingForm.tsx(+css),
  TourDetail.tsx, sanity/queries.ts, sanity/map.ts, studio schema tour.ts.
- **Booking is a WhatsApp lead flow with NO in-app total** (by design): flat 280 x headcount.
  Verified arithmetic: 1=280, 2=560, 3=840, 2+1 child=840, 2+1 infant=840, 2+1+1=1120, 3+2=1400.
- **Local fallback** `src/content/local/tours.ts` (dormant, prod=sanity) synced to 280/uniform/
  Petra-only. **Regression tests added**: tour-inventory (Petra 280/uniform/no-DeadSea/no-old-price/
  slug-preserved), whatsapp (uniform line), format (uniform caption). 212 unit tests green.
- Finisher `studio/seed/finish-jordania-petra-sharm.mjs` is untracked (not deployed) and now stale;
  do NOT re-run it (would restore 270/Dead Sea). Backup of pre-change doc:
  scratchpad `petra-backup-20261222-143808/{published,after}.json` (NOT committed).

## 0Y. IMAGE / BRAND PIXEL-OCR AUDIT - PHASE CLOSED (2026-12-20)

## 0Y. IMAGE / BRAND PIXEL-OCR AUDIT - PHASE CLOSED (2026-12-20)
Full pixel pass completing section 0Z's "OCR pending" item. Report-only: **0 images modified or
deleted, 0 production content changed.** Installed tesseract 5.5.6 (pol+eng) + ImageMagick 7.1.2
(owner-authorized, local dev only).
- **Coverage 486/486** unique publicly-used image assets: 100% downloaded, 100% OCR'd (pol+eng),
  100% visually inspected (12 montage contact sheets at 485 + full-size review of the 1 retry +
  all canyon/graphic suspects). 79 orphan (unused) assets left untouched.
- **OCR result:** 0 competitor-brand tokens, 0 website/URL tokens, 0 emails, 0 real phone numbers.
  (2 "phone" regex hits were filename-hash false positives inside sheet header lines, not OCR text.)
- **Visual result:** 0 competitor logos, 0 watermarks, 0 incorrect-branding. Only brand text seen
  is EW's own "egipskiewakacje.pl" blog-cover graphic (correct first-party; OCR missed it on low
  contrast, visual pass caught it). All on-image signage = REAL attractions/vessels/vehicles, not
  competitor agencies (Royal Seascope, Glass Bottom, Eden Island, Paradise, Bianca Island Utopia,
  Hurghada Grand Aquarium, IB Magawish, Hula Hula, Mini Egypt Park, Aqua Blue boat, Polaris RZR).
- **1 real finding (ASSET REPLACEMENT REQUIRED, needs owner-supplied imagery):** 2 USA Antelope
  Canyon (Arizona) photos are live on `tour.sharm-el-sheikh.blue-hole-kolorowy-kanion`, labeled
  "Kolorowy Kanion na Synaju" - the **hero + OG/social-share image** (`90406ba...-900x600`,
  gallery[0]) and gallery[4] (`4e771dc...-740x440`). Affected URL:
  `/wycieczki-z-sharm-el-sheikh/blue-hole-kolorowy-kanion/` plus every card that renders this
  tour's hero (Sharm listing, `synaj` category, related-tours). gallery[2] (`6305947...`) is
  plausibly the real Sinai Colored Canyon (OK, lower confidence). Not fixable without new photos;
  left unchanged per report-only scope. To replace: get a real Sinai Colored Canyon shot (dry
  orange walls, sandy floor) + optionally a Dahab coast shot, re-run
  `studio/seed/finish-blue-hole-kolorowy-kanion.mjs`. Do NOT reuse the Antelope/Zion USA images.
- **Content & brand QA phase CLOSED.** No further image or content work pending in this phase.
  (Separate, still-open: performance Phase-2 - see 0C; and the Antelope-canyon asset replacement
  above, which is blocked on owner-supplied imagery.)

## 0Z. FINAL SITE-WIDE QA CLOSURE (2026-12-20)
Full qualitative pass on top of the brand-independence cleanup. Read all 146 rewritten
fields in context + scanned all 117 published docs.
- **Native Polish**: fixed 11 pre-existing defects across 6 tour docs (GEM "entością"->"właśnie
  GEM"; abu-dabbab "Spotkania żółwi"->"z żółwiami i diugoniem"; luksor-dendera "produkt
  prywatny, prywatnym"->fixed + "wczesnie"->"wcześnie"; marsa prywatna do-kairu/luksor-dendera
  stray "od N USD to najniższa"->removed). 0 mojibake/encoding/template artifacts.
- **Trust tone**: rewrote 7 defensive "nie obiecujemy/nie deklarujemy" sentences (6 tour docs)
  to confident honest phrasing; blog H2 "Czego nie obiecujemy" kept (legit). 0 fake urgency /
  fabricated social proof / fake discounts / wildlife-weather guarantees.
- **Pricing integrity**: numeric-diff across all 146 rewrites = 0; 0 stray/mismatched prose
  prices across 79 tours; 0 real cross-field contradictions (guide-lang, priceFrom, inc/exc all
  verified legit). Tiran 40 / Seascope 20 + 1 USD NP fee intact.
- **Images**: 486 used assets, 0 filename / 0 alt brand tokens. (Full pixel OCR + contact-sheet
  visual pass now DONE - see 0Y: 0 competitor branding; 1 wrong-location finding on blue-hole.)
- **Regression guard improved**: content-audit.mjs now HARD (build-block) + WARN (review) tiers,
  expanded source/AI-artifact/research-note patterns + tour-pricing-presence gate; unit test has
  positive+negative cases (204 tests green). All Sanity edits via revision-safe patches.


## 0A. SITE-WIDE BRAND-INDEPENDENCE + EDITORIAL CLEANUP (LIVE 2026-12-20)
Goal: EW reads as first-party; no trace content was sourced from Sekrety Egiptu; no internal
editorial/dev notes in customer content. Audited ALL published Sanity types (117 docs, 0 drafts).
- **49 tours** had source/editorial leaks ("Źródło/Sekrety/operator nie podaje|publikuje",
  "nie narzucamy", "nie wymyślamy"). Rewrote **146 fields across 50 docs** (49 tours + ozirea)
  via revision-safe exact-sentence patches (`studio/seed/_rewrite-leaks.mjs`, manifest
  `_manifest.json` - NOT committed). Facts preserved. Re-scan + full live crawl (106 URLs) = 0.
- **0** blog backlinks to sekretyegiptu.pl existed. blog "źródło nieporozumień" = legit, kept.
- Local fallback was already clean.
- **Regression guard committed d466b67:** `scripts/content-audit.mjs` (post-build gate in
  deploy.yml) + `tests/unit/content-leaks.test.ts` (in `npm run verify`) + `npm run audit:content`.
- Deploy run 50609692742 = SUCCESS (audit gate passed). Sanity patches don't fire the webhook;
  the d466b67 code push carried them live.

## 0B. TIRAN SNORKELING REPRICE 38->40 USD (LIVE 2026-12-20)
`tour.sharm-el-sheikh.wyspa-tiran-snorkeling` rev -> `JHyMA8oD6C24BrqVqZZN5r`. Adult 40 (child
5-11=23, under-5 free, priceFrom false). 6 source leaks removed. SEO title/desc/OG, overview,
priceNote, shortDescription + 5 FAQs updated. JSON-LD Offer.price=40 USD InStock, single offer,
Brand+provider, FAQPage 13, Breadcrumb OK. Local fallback synced + finisher SUPERSEDED-guarded
(commit 53a5084). Live-verified 40 at 360/390/768/1024/1440/1920, no overflow, no stale 38.

## 0C. PERF Phase-1 (read-only, 2026-12-18/20, NOTHING APPLIED - awaiting owner go-ahead)
Root causes: card images miss `sizes` (~5-10x over-fetch, measured 173KB vs 35KB/card); listing
HTML 1.57MB (full tour objects serialized per card, grows with catalog). Nav/prefetch/bfcache
healthy; no recent code regression. See memory `image-overfetch-cms-payload-perf`.

## 0. PHASE 2 (latest, LIVE 2026-12-18) - lion-cub tour targeted pass
Doc `tour.hurghada.zdjecia-z-lwiatkiem` rev -> `qG46Z2cemN2GdSjdAD9Wsz`. CMS-only, no code.
- Metadata repositioned off the sister-site phrasing: seoTitle "Zdjęcia z lwiątkiem w
  Hurghadzie - transfer i cena 35 USD", H1 "Zdjęcia z lwiątkiem w Hurghadzie - spotkanie z
  małym lwem", new meta desc; overview + shortDescription now LEAD with the primary keyword
  "Zdjęcia z lwiątkiem". `title`/card/breadcrumb/JSON-LD name kept = "Spotkanie z lwiątkiem w
  Hurghadzie". Slug/URL/canonical/pricing/programme/transfers UNCHANGED. Deploy run
  50378012173 = SUCCESS; live-verified.
- Image inventory reconciled to **10** (6 used + 4 excluded: 3 kissing/nuzzling incl
  graziella-elizabeth 450x450 kiss/avatar + images.webp 399x501 low-res).
- Internal linking: audited all 6 blog posts + sibling tours. **No genuine editorial inbound
  opportunity exists** (blogs = Kair/Luksor/Marsa-snorkeling/Hurghada-islands/dolphins; family
  sibling tours' single `compare` slot already occupied; `relatedTours` is inert). Added ZERO
  forced links by design. Proper fix = related-algorithm change (below) + a future "atrakcje w
  Hurghadzie / z dziećmi" guide. See [[related-tours-cheapest3-limitation]].
- SD audit: single non-zero Offer (35 USD, InStock), Brand, provider, FAQ(10), Breadcrumb;
  no zero-price offer (free child is visible-content only). schema.org validator 0 errors.
- WhatsApp 201055850536 = EW's OWN siteSettings value (same owner as Sekrety = shared number
  OK, not copied). Quick-question link decodes correct name+encoding. CTA: generate_lead fires
  once/submit (no duplicate conversion). Lighthouse lab: mobile 90/96/77/100, desktop
  82/96/77/100, CLS 0, LCP ~3.0-3.4s (hero = shared image pipeline). BP 77 = site-wide
  GA/Clarity 3rd-party cookies (not a regression).
- PROPOSED (not applied, needs owner OK - shared change): project+use editorial `relatedTours`
  in related.ts with cheapest-3 fallback, so higher-priced tours get inbound related links.

## 1. CURRENT OBJECTIVE (done, live-verified)
Created a brand-new Hurghada excursion end-to-end (CMS-only, no code changes):
**Spotkanie z lwiątkiem w Hurghadzie** (lion-cub encounter / photos with a lion cub).
Egipskie Wakacje only; original Polish copy (NOT copied from the sister
sekretyegiptu.pl page, which supplied the operator facts + photos).

- Doc `tour.hurghada.zdjecia-z-lwiatkiem` -> `/wycieczki-z-hurghady/zdjecia-z-lwiatkiem/`
- Price (per person): Dorosly 35 / Dziecko 5-11 lat 20 / poniżej 5 lat bezpłatnie.
  priceFrom=false. Category `atrakcje`. Daily, ~1-2 h, transfer within Hurghada incl.
- Transfer supplements (Sahl Hasheesh/Makadi +5; Safaga/Soma Bay/Abu Soma/El Gouna +10):
  operator did NOT confirm per-person vs per-vehicle -> `transferSupplements` left EMPTY
  (the TourDetail table hardcodes "od osoby / os." = would invent the unit). Amounts shown
  in overview + a FAQ with "jednostkę rozliczenia i ostateczny koszt potwierdzamy przy
  rezerwacji". Do NOT populate transferSupplements unless the owner confirms per-person.
- Responsible wild-animal framing (holding the cub only if staff/rules permit, never
  guaranteed; no kissing/feeding/independent handling; not risk-free; not conservation).

## 2. HOW IT WAS BUILT
`studio/seed/create-zdjecia-z-lwiatkiem-hurghada.mjs` (untracked, like all finishers):
env-loaded token, SHA-1 image dedup, length guards, ABORT-if-exists, create + (reverted)
reciprocal links, `--dry-run`. Txn `JHyMA8oD6C24BrqVqWzriD` (create + 6 image uploads).
Images: 9 operator photos reviewed, 6 used, 3 excluded (2 kissing frames + images.webp
399x501). Hero/OG = only landscape 1600x900; 6 distinct Polish ALT.
Sibling reciprocal relatedTours were added then REVERTED (txn `wUTktgfzl1o3p82TetGt16`)
because the `tours` GROQ does NOT project relatedTours - tour-tour related cards are
ALGORITHMIC (`src/lib/related.ts`: 3 cheapest same-category). Only the new doc is a change.

## 3. DEPLOY / VERIFY (LIVE 2026-12-18)
- @sanity/client write did NOT fire the publish webhook (known gotcha) -> forced build
  `gh workflow run deploy.yml --ref main` -> run **50369881854 = SUCCESS** (build+e2e+deploy).
- Live page: HTTP 200, lang pl, title "Spotkanie z lwiątkiem w Hurghadzie - zdjęcia z lwem,
  35 USD" (no double brand - layout template is "%s"), H1, canonical self-ref, robots
  index,follow, og:type website, og:image 1200x630 jpg. Pricing 35/20/Bezpłatnie in booking
  card; transfer amounts + "potwierdzamy przy rezerwacji" in overview+FAQ; no per-person
  transfer table. 0x "18 USD". WhatsApp number 201055850536 (EW).
- JSON-LD (5 blocks): Organization, WebSite, BreadcrumbList(3), [Product,TouristTrip] Offer
  price=35 USD InStock + inline Brand + ListItem itinerary (no TouristAttraction), FAQPage(10
  = visible). **schema.org validator: 0 errors.**
- Discoverable: Hurghada listing (35 USD card), /wycieczki/, atrakcje hub
  /wycieczki/atrakcje-i-rozrywka/, sitemap (lastmod 2026-12-18). Not an orphan.
- VQA 6 viewports (360/390/768/1024/1440/1920): 0 horizontal overflow, FAQ accordion 10,
  gallery 6, booking card + mobile sticky bar OK. Screenshots clean.

## 4. PRIOR WORK STILL LIVE (context)
- Hurghada Seascope repriced 20 USD + 1 USD onboard National Park fee (2026-12-18). Doc
  `tour.hurghada.lodz-seascope`. See the reprice script + backup under studio/seed/.
- Shared tour JSON-LD generator fixed (commit `c94921d`, deployed): inline Brand +
  Offer.availability InStock + ListItem itinerary across all 78 tour pages. reviews/
  shipping/return intentionally absent. Asserted in tests/unit/tour-schema.test.ts.

## 5. OPEN / OWNER ACTIONS
- **GSC indexing: OWNER-MANAGED** - do NOT run GSC/ADC/indexing actions. Sitemap lastmod
  updated to prompt recrawl; owner handles Search Console + "Request indexing" manually.
- **Child fee policy for Seascope** confirmed by owner (under-5 fully exempt). Lion child
  pricing (5-11 = 20, under-5 free) is operator-confirmed.
- This task is CMS-only: NO git commits/pushes were made (per "prefer CMS-only / do not
  create unnecessary commits"). The create script stays untracked on disk for rollback.

## 6. ROLLBACK (lion tour)
Unpublish: set `published=false` on `tour.hurghada.zdjecia-z-lwiatkiem` (or delete the doc),
then `gh workflow run deploy.yml --ref main`. Images can stay (dedup) or be removed.
