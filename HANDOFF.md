# Egipskie Wakacje - Project Handoff (current state)

Last update: **HURGHADA SEASCOPE REPRICE 20 USD + 1 USD National Park fee - 2026-12-18 (LIVE).**

## 1. CURRENT OBJECTIVE (done, live-verified)
Owner repriced the Hurghada Seascope boat tour and added a mandatory National
Park fee. Egipskie Wakacje ONLY (NOT Sekrety, NOT the Marsa Alam / Sharm Seascope
siblings). Final owner-confirmed rules (after two mid-task corrections):
- Adult: 20 USD rejs + 1 USD park fee = 21 USD (was 18 USD).
- Child 5-11: 10 USD + 1 USD = 11 USD (base child fare UNCHANGED).
- Under 5 (infant): bezpłatnie AND exempt from the park fee = 0 USD.
- The 1 USD park fee applies to adults + children 5-11 only; it is collected
  SEPARATELY on the boat. Base fares (20/10/free) stay the source of truth; the
  fee is disclosed as a separate onboard charge, NOT merged into the fare, the
  headline price, or the JSON-LD Offer.
- Everything else PRESERVED: duration ~2h, daily, transfer supplements
  (El Gouna+10 / Sahl Hasheesh+5 / Makadi+5 / Safaga,Soma Bay,Abu Soma+10),
  inclusions/exclusions, itinerary, images, slug/route/canonical.

Doc: `tour.hurghada.lodz-seascope`  ->  /wycieczki-z-hurghady/lodz-seascope/
  pre-patch rev `o5zTbjso5560uYSOIhSSmP` -> post-patch rev `qG46Z2cemN2GdSjdACnsST`.

## 2. SANITY - content patch (CMS-only; no schema change, no slug logic)
`studio/seed/reprice-lodz-seascope-hurghada-20-parkfee-2026-12-18.mjs` - fetch-live
-> guard (abort if priceAmount already 20) -> backup -> required-replace transform
-> revision-safe patch (ifRevisionID). Backup:
`studio/seed/backups/lodz-seascope-hurghada.before-20-parkfee.2026-12-18T14-57-23-095Z.json`.
Fields set: priceAmount 18->20; priceOptions Dorosły 18->20 (child 10 + under-5 0
unchanged); priceNote, shortDescription (full rewrite, now 300 <=320), overview
(answer-first price+fee+21 total; fee added to the "not included" sentence),
planningNote, highlights[price chip], excluded (park-fee line prepended), seoTitle
("...20 USD + 1 USD opłata"), seoDescription (174); faqs 12->14 (cost+under-5
updated; +2 new: fee-included/where, adult-total); updatedAt 2026-12-18.
No structured fee field exists and none was added (owner keeps fee separate ->
Offer stays the 20 USD base fare; fee lives in visible content + FAQPage JSON-LD).

## 3. CODE - working-tree only (NOT committed/pushed; prod is Sanity-authoritative)
- `src/content/local/tours.ts` Hurghada seascope fallback: price 18->20, adult
  option 20, price.note = park-fee line, excluded += park-fee line, seo.description
  20 USD + fee. (Dormant dev fallback; prod CONTENT_SOURCE=sanity never falls back.
  Touched so a mode-flip/import cannot restore 18. No test references it.)
- `studio/seed/finish-lodz-seascope.mjs` (original 2026-09 finisher, untracked):
  added a SUPERSEDED banner + hard guard - refuses to run (would restore the
  obsolete 18 USD) unless `--force-obsolete`; points at the reprice script.
- typecheck 0, lint 0, vitest 180/180 all green with these edits.

## 4. DEPLOY / VERIFY (LIVE 2026-12-18)
- Raw data/mutate did NOT fire the sanity-publish webhook (known gotcha). Forced
  rebuild: `gh workflow run deploy.yml --ref main` -> run **50321463236 = SUCCESS**
  (type/lint/unit/build/e2e desktop+mobile/deploy all green). Site = GitHub Pages,
  built with repo var CONTENT_SOURCE=sanity.
- Live detail page: HTTP 200, canonical self-ref, robots index,follow, lang pl,
  og:type website. 44x "20 USD", **0x "18 USD"** (and 0x >18</$18/18.00/18 dolar),
  10x "21 USD" total, park-fee text in lead + "Cena nie zawiera" (first item) +
  "Ceny" note + overview + FAQ. Booking card: Dorosły 20 USD / Dziecko 5-11 lat
  10 USD / Dziecko poniżej 5 lat Bezpłatnie; headline 20 USD.
- JSON-LD (5 blocks, all valid): Organization, WebSite, BreadcrumbList,
  [Product,TouristTrip] Offer price=20 USD @id #tour provider/brand=org, FAQPage
  (14, incl fee + adult-total questions matching visible FAQ).
- Listing cards: Hurghada destination + atrakcje hub show Seascope at 20 USD;
  sitemap lastmod 2026-12-18. Other tours' legit 18 USD (e.g. mini-egypt-park)
  preserved and never adjacent to the Seascope card.
- Siblings untouched: Marsa Alam Seascope 62, Sharm Seascope 38 (both published).

## 5. OPEN / OWNER ACTIONS
- **GSC indexing: BLOCKED** - ADC refresh token expired (`invalid_grant`). Could
  not run URL inspection or request indexing. Owner: re-auth
  (`gcloud auth application-default login`) OR use the GSC UI to inspect the URL
  and "Request indexing". Sitemap lastmod already updated to prompt recrawl.
- **Local-fallback + finisher edits are NOT committed/pushed** (no-push policy).
  Recommend committing `src/content/local/tours.ts` + the finisher guard so a clean
  checkout / mode-flip cannot resurface 18 USD. The LIVE fix needs no code (Sanity).
- Children base fare (5-11 = 10 USD) left unchanged per owner; under-5 fully free
  incl fee-exempt per owner's final correction. No remaining pricing questions.

## 6. ROLLBACK
Restore the pre-patch doc from the backup JSON (section 2) via a revision-safe
patch, or re-run with the backup as the source; then `gh workflow run deploy.yml
--ref main`. Revert the two working-tree files with `git checkout --` (local
fallback) / delete the untracked reprice script if desired.
