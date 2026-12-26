#!/usr/bin/env node
/**
 * Strict Quality, Word-Count, Structure & Anti-AI-Cliché Validator for MiPrimerAjedrez.com
 */
import fs from "node:fs";
import path from "node:path";
import { computeArticleWordCount } from "./rebuild-article-index.mjs";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const BANNED_PHRASES = [
  "en el mundo actual",
  "en la era digital actual",
  "sumérgete en",
  "sumergete en",
  "ya seas un experto o un principiante",
  "en conclusión",
  "en conclusion",
  "es crucial destacar que",
];

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const planMap = new Map(plan.map((p) => [p.slug, p]));
const files = fs.existsSync(ARTICLES_DIR)
  ? fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort()
  : [];

const errors = [];
let minTrans = Infinity;
let minInfo = Infinity;

for (const f of files) {
  const fp = path.join(ARTICLES_DIR, f);
  const art = JSON.parse(fs.readFileSync(fp, "utf8"));
  const p = planMap.get(art.slug);
  if (!p) {
    errors.push(`Orphan article not in seo-plan.json: ${art.slug}`);
    continue;
  }

  const wc = computeArticleWordCount(art);
  if (p.type === "transactional") {
    if (wc < minTrans) minTrans = wc;
    if (wc < 1100) errors.push(`[WORDS] ${art.slug} (transactional): ${wc} < 1100`);
    if (!art.comparisonTable || !art.comparisonTable.rows?.length) {
      errors.push(`[TABLE] ${art.slug} (transactional) missing comparisonTable`);
    }
    if (!art.products || art.products.length < 2) {
      errors.push(`[PRODUCTS] ${art.slug} (transactional) has < 2 products`);
    }
  } else {
    if (wc < minInfo) minInfo = wc;
    if (wc < 850) errors.push(`[WORDS] ${art.slug} (informational): ${wc} < 850`);
    if (!art.products || art.products.length < 1) {
      errors.push(`[PRODUCTS] ${art.slug} (informational) missing contextual Amazon product card`);
    }
    const hasTableOrBullets =
      Boolean(art.comparisonTable?.rows?.length) ||
      (art.sections || []).some((s) => s.table?.rows?.length || (s.bullets && s.bullets.length >= 3));
    if (!hasTableOrBullets) {
      errors.push(`[STRUCT] ${art.slug} (informational) missing table or structured list`);
    }
  }

  if (!art.faqs || art.faqs.length < 3) {
    errors.push(`[FAQS] ${art.slug} has < 3 FAQs`);
  }

  if (!art.sections || art.sections.length < 4) {
    errors.push(`[SECTIONS] ${art.slug} has < 4 H2/H3 sections`);
  }

  // Check banned AI clichés
  const fullText = JSON.stringify(art).toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (fullText.includes(phrase)) {
      errors.push(`[CLICHE] ${art.slug} contains banned phrase: "${phrase}"`);
    }
  }

  // Check relatedSlugs do not point to future releaseAt
  for (const rel of art.relatedSlugs || []) {
    const target = planMap.get(rel);
    if (target && target.releaseAt > p.releaseAt) {
      errors.push(`[FUTURE_LINK] ${art.slug} (${p.releaseAt}) links to ${rel} (${target.releaseAt})`);
    }
  }
}

console.log(`=== ARTICLE VALIDATION (${files.length}/${plan.length} files on disk) ===`);
console.log(`Min transactional words: ${minTrans === Infinity ? "N/A" : minTrans} | Min informational words: ${minInfo === Infinity ? "N/A" : minInfo}`);
if (errors.length > 0) {
  console.error(`\nFAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 60)) console.error("  -", e);
  process.exit(1);
}
console.log(`Validated ${files.length}/${plan.length} articles: 0 errors.`);
