import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";

/**
 * Brand-independence guard for the LOCAL fallback content (src/content/local).
 * Mirrors scripts/content-audit.mjs (which gates the built HTML in CI) so a
 * fallback-mode build or a future edit can never reintroduce source-attribution
 * or internal editorial leakage. "źródło" is flagged only in the source sense,
 * never ordinary Polish ("źródło nieporozumień").
 */
const RULES: [string, RegExp][] = [
  ["source-attribution (źródło + verb)", /[Źź]ródł\w*\s+(operatora\s+)?(nie\s+(podaje|publikuje|określa|gwarant\w+)|podaje|publikuje|określa)/u],
  ["brand source (Sekrety + verb)", /Sekret\w*\s+(nie\s+)?(podaje|publikuje|określa)/iu],
  ["brand name (Sekrety Egiptu)", /\bSekret\w*\s+Egipt\w*/u],
  ["editorial hedge (nie narzucamy)", /\bnie\s+narzucamy\b/iu],
  ["editorial hedge (nie wymyślamy)", /\bnie\s+wymyśl\w*/iu],
  ["operator-not-published", /operator\w*\s+nie\s+(podaje|publikuje|określa|gwarant\w+)/iu],
  ["brand domain", /sekretyegiptu\.pl/iu],
  ["dev placeholder", /\b(TODO|FIXME|TBD)\b/],
  ["lorem ipsum", /lorem ipsum/iu],
];
const ALLOW = ["To najczęstsze źródło nieporozumień."];

const dir = join(process.cwd(), "src/content/local");
const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));

describe("local fallback content is brand-independent (no source/editorial leaks)", () => {
  for (const file of files) {
    it(file, () => {
      const text = readFileSync(join(dir, file), "utf8");
      const hits: string[] = [];
      for (const [label, re] of RULES) {
        const m = text.match(re);
        if (!m) continue;
        const idx = m.index ?? 0;
        const ctx = text.slice(Math.max(0, idx - 40), idx + m[0].length + 40);
        if (ALLOW.some((a) => ctx.includes(a))) continue;
        hits.push(`[${label}] ...${ctx.replace(/\s+/g, " ").trim()}...`);
      }
      expect(hits, hits.join("\n")).toEqual([]);
    });
  }
});
