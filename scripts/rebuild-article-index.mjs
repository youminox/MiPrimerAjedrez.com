#!/usr/bin/env node
/**
 * Rebuilds data/article-index.json from src/content/articles/*.json
 * and synchronizes status: "completed" in data/seo-plan.json.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");

function countWords(text) {
  if (!text) return 0;
  return String(text)
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function computeArticleWordCount(a) {
  let words = 0;
  words += countWords(a.title);
  words += countWords(a.directAnswer);
  for (const b of a.verdictBullets || []) words += countWords(b);
  if (a.comparisonTable) {
    words += countWords(a.comparisonTable.caption);
    for (const h of a.comparisonTable.headers || []) words += countWords(h);
    for (const row of a.comparisonTable.rows || []) {
      for (const cell of row) words += countWords(cell);
    }
  }
  for (const p of a.products || []) {
    words += countWords(p.name) + countWords(p.bestFor) + countWords(p.analysis);
    for (const s of p.keySpecs || []) words += countWords(s);
    for (const pr of p.pros || []) words += countWords(pr);
    for (const cn of p.cons || []) words += countWords(cn);
  }
  for (const sec of a.sections || []) {
    words += countWords(sec.heading);
    for (const p of sec.paragraphs || []) words += countWords(p);
    for (const b of sec.bullets || []) words += countWords(b);
    if (sec.callout) words += countWords(sec.callout.label) + countWords(sec.callout.text);
    if (sec.table) {
      for (const h of sec.table.headers || []) words += countWords(h);
      for (const row of sec.table.rows || []) {
        for (const cell of row) words += countWords(cell);
      }
    }
  }
  if (a.buyersGuide) {
    words += countWords(a.buyersGuide.heading);
    for (const p of a.buyersGuide.paragraphs || []) words += countWords(p);
    for (const b of a.buyersGuide.bullets || []) words += countWords(b);
  }
  for (const f of a.faqs || []) {
    words += countWords(f.question) + countWords(f.answer);
  }
  return words;
}

function main() {
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  const planMap = new Map(plan.map((p) => [p.slug, p]));
  fs.mkdirSync(ARTICLES_DIR, { recursive: true });

  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
  const indexEntries = [];
  const completedSlugs = new Set();

  for (const f of files) {
    const fp = path.join(ARTICLES_DIR, f);
    const art = JSON.parse(fs.readFileSync(fp, "utf8"));
    const planItem = planMap.get(art.slug);
    const wc = computeArticleWordCount(art);
    const readTime = `${Math.max(4, Math.ceil(wc / 210))} min de lectura`;

    let validImage = null;
    if (art.type === "transactional" && planItem?.requiresImage) {
      const expectedImg = `/images/articles/${art.slug}.webp`;
      const absImg = path.join(PUBLIC_DIR, expectedImg.replace(/^\/+/, ""));
      if (fs.existsSync(absImg) && fs.statSync(absImg).size < 100 * 1024) {
        validImage = expectedImg;
      }
    }

    // Sync canonical fields from plan
    if (planItem) {
      art.id = planItem.id;
      art.type = planItem.type;
      art.transactionalSubtype = planItem.transactionalSubtype;
      art.cluster = planItem.cluster;
      art.seoStatus = planItem.seoStatus;
      art.releaseAt = planItem.releaseAt;
      art.publishedAt = planItem.releaseAt;
      art.updatedAt = planItem.releaseAt;
      art.requiresImage = Boolean(planItem.requiresImage && validImage);
      art.image = validImage;
      art.imageWidth = validImage ? 840 : null;
      art.imageHeight = validImage ? 560 : null;
      if (validImage && !art.imageAlt) {
        art.imageAlt = `Fotografía editorial de ${art.primaryKeyword || art.title}`;
      }
      if (!validImage) art.imageAlt = null;
      art.wordCount = wc;
      art.readTime = readTime;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
      completedSlugs.add(art.slug);
    }

    indexEntries.push({
      slug: art.slug,
      type: art.type,
      transactionalSubtype: art.transactionalSubtype || null,
      cluster: art.cluster,
      title: art.title,
      metaDescription: art.metaDescription,
      primaryKeyword: art.primaryKeyword,
      wordCount: wc,
      requiresImage: Boolean(art.requiresImage && validImage),
      image: validImage,
      imageWidth: validImage ? 840 : null,
      imageHeight: validImage ? 560 : null,
      imageAlt: validImage ? art.imageAlt : null,
      readTime,
      seoStatus: art.seoStatus,
      releaseAt: art.releaseAt,
      publishedAt: art.publishedAt || art.releaseAt,
      updatedAt: art.updatedAt || art.releaseAt,
    });
  }

  for (const p of plan) {
    p.status = completedSlugs.has(p.slug) ? "completed" : "pending";
  }

  fs.writeFileSync(PLAN_PATH, "[\n" + plan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n", "utf8");
  fs.writeFileSync(INDEX_PATH, JSON.stringify(indexEntries, null, 2) + "\n", "utf8");
  console.log(`Rebuilt article-index.json (${indexEntries.length} entries). Completed in seo-plan.json: ${completedSlugs.size}/${plan.length}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
