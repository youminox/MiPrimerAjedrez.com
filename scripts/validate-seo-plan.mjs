#!/usr/bin/env node
/**
 * Deep Anti-Cannibalization, Vault Schedule & SEO Plan Audit for MiPrimerAjedrez.com
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const errors = [];

const VALID_SUBTYPES = new Set(["single-product", "brand", "product-type", "top-ranking", "vs-comparison"]);
const CLUSTERS = [
  "tableros-electronicos",
  "ajedrez-de-madera",
  "ajedrez-magnetico-viaje",
  "relojes-de-ajedrez",
  "piezas-torneo-accesorios",
  "ajedrez-ninos-tematicos",
  "libros-aperturas-tactica",
  "estrategia-finales-entrenamiento",
];

if (plan.length !== 250) errors.push(`Expected 250 plan entries, found ${plan.length}`);

const trans = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
if (trans.length !== 130) errors.push(`Expected 130 transactional, found ${trans.length}`);
if (info.length !== 120) errors.push(`Expected 120 informational, found ${info.length}`);

const withImg = plan.filter((p) => p.requiresImage);
if (withImg.length !== 20) errors.push(`Expected exactly 20 requiresImage:true, found ${withImg.length}`);
for (const item of withImg) {
  if (item.type !== "transactional") errors.push(`Non-transactional item requiresImage: ${item.slug}`);
  if (item.seoStatus !== "indexed") errors.push(`Image item not in Day-1 indexed wave: ${item.slug}`);
  if (!item.uniqueVisualBrief) errors.push(`Missing uniqueVisualBrief for ${item.slug}`);
}

const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");
if (indexed.length !== 50) errors.push(`Expected 50 Day-1 indexed (20%), found ${indexed.length}`);
if (vault.length !== 200) errors.push(`Expected 200 vault (80%), found ${vault.length}`);

// Check every cluster has >= 6 indexed on Day 1
for (const c of CLUSTERS) {
  const cIdx = indexed.filter((p) => p.cluster === c).length;
  if (cIdx < 6) errors.push(`Cluster ${c} has only ${cIdx} Day-1 active articles (expected >= 6)`);
}

// Uniqueness checks
const slugs = new Set();
const titles = new Set();
const metas = new Set();
const kws = new Set();
const bySlug = new Map(plan.map((p) => [p.slug, p]));

for (const p of plan) {
  if (!/^[a-z0-9-]+$/.test(p.slug)) errors.push(`Invalid slug format: ${p.slug}`);
  if (slugs.has(p.slug)) errors.push(`Duplicate slug: ${p.slug}`);
  slugs.add(p.slug);

  const tNorm = p.title.toLowerCase().trim();
  if (titles.has(tNorm)) errors.push(`Duplicate title: ${p.title}`);
  titles.add(tNorm);

  const mNorm = p.metaDescription.toLowerCase().trim();
  if (metas.has(mNorm)) errors.push(`Duplicate metaDescription: ${p.slug}`);
  metas.add(mNorm);

  const kwNorm = p.primaryKeyword.toLowerCase().trim();
  if (kws.has(kwNorm)) errors.push(`Duplicate primaryKeyword: ${p.primaryKeyword}`);
  kws.add(kwNorm);

  if (!CLUSTERS.includes(p.cluster)) errors.push(`Unknown cluster ${p.cluster} on ${p.slug}`);
  if (p.type === "transactional") {
    if (!VALID_SUBTYPES.has(p.transactionalSubtype)) errors.push(`Invalid subtype on ${p.slug}`);
    if (!Array.isArray(p.amazonBrandsModels) || p.amazonBrandsModels.length === 0) {
      errors.push(`Missing amazonBrandsModels on ${p.slug}`);
    }
    if (p.minWords !== 1100) errors.push(`Expected minWords=1100 on ${p.slug}`);
  } else {
    if (p.transactionalSubtype !== null) errors.push(`Informational has non-null subtype: ${p.slug}`);
    if (p.requiresImage) errors.push(`Informational has requiresImage:true: ${p.slug}`);
    if (p.minWords !== 850) errors.push(`Expected minWords=850 on ${p.slug}`);
  }

  // Interlinking safety: no link to future releaseAt
  for (const rel of p.relatedClusterSlugs || []) {
    const target = bySlug.get(rel);
    if (!target) {
      errors.push(`Broken relatedClusterSlug ${rel} in ${p.slug}`);
    } else if (target.releaseAt > p.releaseAt) {
      errors.push(`Future link violation: ${p.slug} (${p.releaseAt}) -> ${rel} (${target.releaseAt})`);
    }
  }
}

// Vault daily rate check (no spikes > 3/day)
const perDay = new Map();
for (const v of vault) {
  perDay.set(v.releaseAt, (perDay.get(v.releaseAt) || 0) + 1);
}
for (const [day, cnt] of perDay.entries()) {
  if (cnt > 3) errors.push(`Vault spike on ${day}: ${cnt} articles`);
}

console.log("=== SEO PLAN AUDIT (MiPrimerAjedrez.com) ===");
console.log(`Total: ${plan.length} | Trans: ${trans.length} | Info: ${info.length} | Images: ${withImg.length} | Indexed: ${indexed.length} | Vault: ${vault.length}`);
if (errors.length > 0) {
  console.error(`\nFAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 40)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN AUDIT PASSED (0 errors).");
