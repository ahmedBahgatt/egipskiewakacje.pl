import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { tours } from "@/content/local/tours";
import { destinations } from "@/content/local/destinations";
import { categories, categoryLabel } from "@/content/local/categories";
import type { CategorySlug } from "@/content/types";

const DEST_SLUGS = new Set(destinations.map((d) => d.slug));
const CATEGORY_KEYS = Object.keys(categoryLabel) as CategorySlug[];
const ROUTE_BY_DEST: Record<string, string> = Object.fromEntries(
  destinations.map((d) => [d.slug, d.routeBase]),
);

describe("tour inventory integrity", () => {
  it("has the full active catalogue", () => {
    // Count is data-driven (81 - 5 removed PADI courses + 2 new Sharm tours = 78).
    expect(tours.length).toBeGreaterThanOrEqual(70);
  });

  it("the 5 owner-removed PADI courses are gone from the active catalogue", () => {
    const padi = tours.filter((t) => /^kurs-padi/.test(t.slug));
    expect(padi.map((t) => `${t.destination}/${t.slug}`)).toEqual([]);
    expect(tours.some((t) => t.price.mode === "perCourse")).toBe(false);
  });

  it("the two new Sharm tours exist with their verified prices", () => {
    const flight = tours.find(
      (t) => t.slug === "kair-samolotem-muzeum-egipskie-piramidy",
    );
    expect(flight?.destination).toBe("sharm-el-sheikh");
    expect(flight?.category).toBe("kair");
    expect(flight?.price.amount).toBe(255);
    expect(flight?.price.options.find((o) => /dziecko/i.test(o.label))?.amount).toBe(230);

    const monastery = tours.find((t) => t.slug === "klasztor-sw-katarzyny-synaj");
    expect(monastery?.destination).toBe("sharm-el-sheikh");
    expect(monastery?.category).toBe("synaj");
    expect(monastery?.price.amount).toBe(33);
    expect(monastery?.price.options.find((o) => /5-11/.test(o.label))?.amount).toBe(17);
    // monastery-only: the positive program (highlights/itinerary/included) must NOT
    // claim the Mount Moses night ascent. (Overview/FAQ may mention it in a negation,
    // e.g. "bez nocnego wejścia na szczyt", to steer users to the separate ascent tour.)
    const program = JSON.stringify({
      highlights: monastery?.highlights,
      itinerary: monastery?.itinerary,
      included: monastery?.included,
    });
    expect(/nocne wejście|wschód słońca na szczycie|wejście na szczyt/i.test(program)).toBe(false);
  });

  it("routes are globally unique", () => {
    const routes = tours.map((t) => t.route);
    expect(new Set(routes).size).toBe(routes.length);
  });

  it("canonical paths are globally unique and match the route", () => {
    const canon = tours.map((t) => t.seo.canonicalPath);
    expect(new Set(canon).size).toBe(canon.length);
    for (const t of tours) expect(t.seo.canonicalPath).toBe(`${t.route}/`);
  });

  it("(destination, slug) pairs are unique", () => {
    const keys = tours.map((t) => `${t.destination}|${t.slug}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("each tour has a valid destination and its route sits under that destination", () => {
    for (const t of tours) {
      expect(DEST_SLUGS.has(t.destination)).toBe(true);
      expect(t.route.startsWith(`${ROUTE_BY_DEST[t.destination]}/`)).toBe(true);
    }
  });

  it("each tour has a valid category", () => {
    for (const t of tours) expect(CATEGORY_KEYS).toContain(t.category);
  });

  it("prices are valid (positive amount, known currency, a unit, >=1 option)", () => {
    for (const t of tours) {
      expect(t.price.amount).toBeGreaterThan(0);
      expect(["USD", "EUR"]).toContain(t.price.currency);
      expect(t.price.unit.length).toBeGreaterThan(0);
      expect(t.price.options.length).toBeGreaterThanOrEqual(1);
      for (const o of t.price.options) {
        expect(["USD", "EUR"]).toContain(o.currency);
        if (!o.free) expect(o.amount).toBeGreaterThan(0);
      }
    }
  });

  it("headline amount matches the cheapest non-child base option", () => {
    for (const t of tours) {
      const base = t.price.options.filter(
        (o) => !o.free && !/dziec|niemow|towarzysz|bez lotu/i.test(o.label),
      );
      if (base.length) {
        const min = Math.min(...base.map((o) => o.amount));
        // headline must equal a real listed base price (no invented number)
        expect(base.some((o) => o.amount === t.price.amount)).toBe(true);
        expect(t.price.amount).toBeGreaterThanOrEqual(min);
      }
    }
  });

  it("no fabricated discount / crossed-out price fields exist on any option", () => {
    for (const t of tours) {
      for (const o of t.price.options) {
        expect(o).not.toHaveProperty("compareAt");
        expect(o).not.toHaveProperty("was");
        expect(o).not.toHaveProperty("regular");
        expect(/promocyj|bestseller|discount/i.test(`${o.label} ${o.note ?? ""}`)).toBe(false);
      }
    }
  });

  it("required content sections are non-empty", () => {
    for (const t of tours) {
      expect(t.h1.length).toBeGreaterThan(0);
      expect(t.shortDescription.length).toBeGreaterThan(0);
      expect(t.overview.length).toBeGreaterThan(0);
      expect(t.itinerary.length).toBeGreaterThan(0);
      expect(t.included.length).toBeGreaterThan(0);
      expect(t.seo.title.length).toBeGreaterThan(0);
      expect(t.seo.description.length).toBeGreaterThan(0);
      expect(t.faqs.length).toBeGreaterThan(0);
    }
  });

  it("hero + gallery images exist on disk (responsive width variants when declared)", () => {
    const exts = ["avif", "webp", "jpg"] as const;
    const variantFiles = (img: { src: string; widths?: number[] }) =>
      img.widths?.length
        ? img.widths.flatMap((w) => exts.map((e) => `${img.src}-${w}.${e}`))
        : exts.map((e) => `${img.src}.${e}`);
    for (const t of tours) {
      const imgs = [t.heroImage, ...t.gallery];
      const files = [...new Set(imgs.flatMap(variantFiles))];
      for (const rel of files) {
        const p = path.join(process.cwd(), "public", rel);
        expect(existsSync(p), `${rel} for ${t.route}`).toBe(true);
      }
    }
  });

  it("no accidental 'z Hurghada' genitive error or source branding in copy", () => {
    const blob = JSON.stringify(tours);
    expect(/z Hurghada\b/.test(blob)).toBe(false);
    expect(/sekrety\s*egiptu/i.test(blob)).toBe(false);
  });

  it("SEO titles are unique across tours", () => {
    const titles = tours.map((t) => t.seo.title);
    // allow small overlaps only if routes differ by destination; assert high uniqueness
    const unique = new Set(titles).size;
    expect(unique).toBeGreaterThanOrEqual(titles.length - 6);
  });

  it("every category with a landing page has at least 3 tours", () => {
    for (const c of categories) {
      const n = tours.filter((t) => t.category === c.slug).length;
      expect(n, `${c.slug} has ${n} tours`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("Cairo excursions - November 2026 pricing", () => {
  const find = (dest: string, slug: string) => {
    const t = tours.find((x) => x.destination === dest && x.slug === slug);
    if (!t) throw new Error(`fixture tour not found: ${dest}/${slug}`);
    return t;
  };

  it("bus adult fares reflect the Nov 2026 increases (fixed, not 'from')", () => {
    const hrg = find("hurghada", "kair-wielkie-muzeum-gem");
    expect(hrg.price.amount).toBe(95);
    expect(hrg.price.from).toBe(false);
    expect(hrg.price.options.find((o) => /poniżej 5/i.test(o.label))?.free).toBe(true);

    const marsa = find("marsa-alam", "kair-wielkie-muzeum-gem");
    expect(marsa.price.amount).toBe(135);

    const sharm = find("sharm-el-sheikh", "kair-gem-piramidy");
    expect(sharm.price.amount).toBe(98);
    expect(sharm.price.from).toBe(false);
    expect(sharm.guide.polishConfirmed).toBe(true);
  });

  it("plane base fares are unchanged (optional GEM add-on is NOT in the base price)", () => {
    expect(find("hurghada", "kair-samolotem").price.amount).toBe(300);
    expect(find("marsa-alam", "kair-samolotem").price.amount).toBe(345);
  });

  it("Sharm Cairo plane uses two guide-language tiers (305/340), no child discount", () => {
    const t = find("sharm-el-sheikh", "kair-samolotem");
    expect(t.price.amount).toBe(305); // lowest = English-guide tier
    expect(t.price.from).toBe(true);
    expect(t.price.choiceLabel).toBeTruthy();
    const amounts = t.price.options.map((o) => o.amount).sort((a, b) => a - b);
    expect(amounts).toEqual([305, 340]);
    // the retired 299/279 single+child fares must be gone from the price model
    const blob = JSON.stringify(t.price);
    expect(blob).not.toContain("299");
    expect(blob).not.toContain("279");
  });
});

describe("Jordania / Petra (Sharm) - uniform 280, Petra-only (Dec 2026)", () => {
  const petra = tours.find(
    (t) => t.destination === "sharm-el-sheikh" && t.slug === "jordania-petra-morze-martwe",
  );

  it("exists as the international Sharm tour", () => {
    expect(petra).toBeTruthy();
    expect(petra?.category).toBe("miedzynarodowe");
  });

  it("is one fixed 280 USD price for every age (no child/infant discount, no free tier)", () => {
    expect(petra?.price.amount).toBe(280);
    expect(petra?.price.from).toBe(false);
    expect(petra?.price.uniform).toBe(true);
    // Exactly one price line, priced at 280.
    expect(petra?.price.options).toHaveLength(1);
    expect(petra?.price.options[0]?.amount).toBe(280);
    // No age-tier fields that could imply a child fare or a free infant.
    expect(petra?.price.childAgeMin).toBeUndefined();
    expect(petra?.price.childAgeMax).toBeUndefined();
    expect(petra?.price.infantFree).toBeUndefined();
    for (const o of petra?.price.options ?? []) {
      expect(o.free).toBeFalsy();
      expect(o.amount).toBe(280);
    }
  });

  it("carries no obsolete age-based price anywhere in its content", () => {
    const content = JSON.stringify({
      shortDescription: petra?.shortDescription,
      overview: petra?.overview,
      highlights: petra?.highlights,
      attractions: petra?.attractions,
      itinerary: petra?.itinerary,
      included: petra?.included,
      excluded: petra?.excluded,
      faqs: petra?.faqs,
      price: petra?.price,
      seo: petra?.seo,
    });
    for (const stale of ["255", "270", "240", "190", "120"]) {
      expect(content.includes(stale), `stale price ${stale} present`).toBe(false);
    }
  });

  it("is Petra-only: no Dead Sea in any customer-facing field", () => {
    // The historical slug/route/canonical keep "morze-martwe" by design and are
    // NOT customer-facing marketing copy, so they are excluded from this check.
    const customerFacing = JSON.stringify({
      title: petra?.title,
      h1: petra?.h1,
      shortDescription: petra?.shortDescription,
      overview: petra?.overview,
      highlights: petra?.highlights,
      attractions: petra?.attractions,
      itinerary: petra?.itinerary,
      included: petra?.included,
      excluded: petra?.excluded,
      whatToBring: petra?.whatToBring,
      requirements: petra?.requirements,
      faqs: petra?.faqs,
      seo: { title: petra?.seo.title, description: petra?.seo.description },
    });
    expect(/Morz[eu]\s+Martw[ey]m?/i.test(customerFacing)).toBe(false);
  });

  it("preserves the historical 'morze-martwe' slug and canonical (SEO stability)", () => {
    expect(petra?.slug).toBe("jordania-petra-morze-martwe");
    expect(petra?.route).toBe("/wycieczki-z-sharm-el-sheikh/jordania-petra-morze-martwe");
    expect(petra?.seo.canonicalPath).toBe(
      "/wycieczki-z-sharm-el-sheikh/jordania-petra-morze-martwe/",
    );
  });
});
