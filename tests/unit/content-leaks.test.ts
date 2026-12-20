import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";

/**
 * Brand-independence guard for the LOCAL fallback content (src/content/local) plus
 * positive/negative detector tests. Mirrors the HARD tier of scripts/content-audit.mjs
 * (which gates built HTML in CI). "źródło" is flagged only in the source sense,
 * never ordinary Polish ("źródło nieporozumień"); legitimate honesty sections and
 * blog backlinks are allowed.
 */
const HARD: [string, RegExp][] = [
  ["source-attribution (źródło + verb)", /[Źź]ródł\w*\s+(operatora\s+)?(nie\s+(podaje|publikuje|określa|gwarant\w+)|podaje|publikuje|określa)/u],
  ["source-attribution (według/materiał/oryginał)", /(wg|według)\s+źródł|w\s+materiale\s+źródłow|brak\s+informacji\s+w\s+źródl|na\s+stronie\s+źródłow|w\s+oryginalnym\s+opisie/iu],
  ["brand source (Sekrety + verb)", /Sekret\w*\s+(nie\s+)?(podaje|publikuje|określa)/iu],
  ["brand name (Sekrety Egiptu)", /\bSekret\w*\s+Egipt\w*/u],
  ["editorial hedge (nie narzucamy)", /\bnie\s+narzucamy\b/iu],
  ["editorial hedge (nie wymyślamy)", /\bnie\s+wymyśl\w*/iu],
  ["operator-not-published", /operator\w*\s+nie\s+(podaje|publikuje|określa|gwarant\w+)/iu],
  ["research note", /na\s+podstawie\s+(dostarczon\w+|dostępn\w+\s+materiał)|do\s+weryfikacji\s+przez\s+właściciel|potwierdzić\s+z\s+klientem|nie\s+mamy\s+potwierdzenia\s+w\s+materiale/iu],
  ["migration note", /(skopiowan\w+|przeniesion\w+|zaimportowan\w+)\s+(z|ze)\s+/iu],
  ["AI/Polish artifact (entością)", /\bentoś\w+/iu],
  ["brand domain", /sekretyegiptu\.pl/iu],
  ["dev placeholder", /\b(TODO|FIXME|TBD)\b/],
  ["lorem ipsum", /lorem ipsum/iu],
];
const ALLOW = ["To najczęstsze źródło nieporozumień.", "Czego nie obiecujemy"];

function findLeaks(text: string): string[] {
  const hits: string[] = [];
  for (const [label, re] of HARD) {
    const m = text.match(re);
    if (!m) continue;
    const idx = m.index ?? 0;
    const ctx = text.slice(Math.max(0, idx - 40), idx + m[0].length + 40);
    if (ALLOW.some((a) => ctx.includes(a))) continue;
    hits.push(`[${label}] ...${ctx.replace(/\s+/g, " ").trim()}...`);
  }
  return hits;
}

describe("content-audit HARD detector: positive cases (must be flagged)", () => {
  const BAD = [
    "Źródło nie podaje godziny odbioru.",
    "Operator nie publikuje stałego grafiku.",
    "Cena wg źródła to 20 USD.",
    "Tej atrakcji nie narzucamy.",
    "Godzin nie wymyślamy.",
    "Ta wycieczka wyróżnia się entością GEM.",
    "Sprawdź ofertę na sekretyegiptu.pl teraz.",
    "Oferta w Sekrety Egiptu jest inna.",
    "TODO: dopisać cenę dziecka.",
    "Na podstawie dostarczonych danych przygotowaliśmy opis.",
  ];
  for (const s of BAD) it(`flags: ${s.slice(0, 48)}`, () => expect(findLeaks(s).length, s).toBeGreaterThan(0));
});

describe("content-audit HARD detector: negative cases (must NOT be flagged)", () => {
  const OK = [
    "To najczęstsze źródło nieporozumień.", // ordinary Polish, allowlisted
    "Woda to źródło życia na pustyni.", // ordinary "źródło"
    "Czego nie obiecujemy", // legitimate honest blog heading
    "Spotkanie delfinów nie jest gwarantowane.", // honest operational qualifier
    "Dorosły 40 USD, dziecko 5-11 lat 23 USD, poniżej 5 lat gratis.", // pricing
    "Rejs łodzią Seascope z Hurghady trwa około 2 godzin.", // ordinary copy
    "Sprzęt do snorkelingu można wypożyczyć na miejscu za dopłatą.",
  ];
  for (const s of OK) it(`allows: ${s.slice(0, 48)}`, () => expect(findLeaks(s), s).toEqual([]));
});

describe("local fallback content is brand-independent (no source/editorial leaks)", () => {
  const dir = join(process.cwd(), "src/content/local");
  const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
  for (const file of files) {
    it(file, () => {
      const hits = findLeaks(readFileSync(join(dir, file), "utf8"));
      expect(hits, hits.join("\n")).toEqual([]);
    });
  }
});
