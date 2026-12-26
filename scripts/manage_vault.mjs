#!/usr/bin/env node
/**
 * Vault & ISR Drip Schedule Manager for MiPrimerAjedrez.com
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const todayIso = new Date().toISOString().slice(0, 10);

function isPublished(item) {
  if (item.seoStatus === "indexed") return true;
  return item.seoStatus === "vault" && item.releaseAt <= todayIso;
}

function cmdStatus() {
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  const active = plan.filter(isPublished);
  const inVault = plan.filter((p) => !isPublished(p));

  const byMonth = new Map();
  for (const item of plan) {
    const m = (item.releaseAt || "unknown").slice(0, 7);
    byMonth.set(m, (byMonth.get(m) || 0) + 1);
  }

  console.log("=== MiPrimerAjedrez.com — Estado de Bóveda ISR ===");
  console.log(`Fecha actual: ${todayIso}`);
  console.log(`Total en plan: ${plan.length} (${plan.filter((p) => p.type === "transactional").length} trans + ${plan.filter((p) => p.type === "informational").length} info)`);
  console.log(`Activos hoy (indexables): ${active.length}`);
  console.log(`En bóveda (noindex hasta releaseAt): ${inVault.length}`);
  console.log(`Artículos con imagen (requiresImage): ${plan.filter((p) => p.requiresImage).length}`);
  console.log(`Estado redacción: ${plan.filter((p) => p.status === "completed").length}/${plan.length} completed`);
  console.log("\nCalendario por mes:");
  for (const [m, count] of [...byMonth.entries()].sort()) {
    console.log(`  ${m}: ${count} artículos`);
  }
}

function cmdRelease(count) {
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  const pendingVault = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > todayIso)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  if (pendingVault.length === 0) {
    console.log("No hay artículos pendientes en bóveda futura para adelantar.");
    return;
  }

  const releasedSlugs = new Set(pendingVault.map((p) => p.slug));
  for (const item of plan) {
    if (releasedSlugs.has(item.slug)) {
      item.seoStatus = "indexed";
      item.releaseAt = todayIso;
      const fp = path.join(ARTICLES_DIR, `${item.slug}.json`);
      if (fs.existsSync(fp)) {
        const art = JSON.parse(fs.readFileSync(fp, "utf8"));
        art.seoStatus = "indexed";
        art.releaseAt = todayIso;
        art.publishedAt = todayIso;
        art.updatedAt = todayIso;
        fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
      }
    }
  }

  const lines = plan.map((p) => JSON.stringify(p));
  fs.writeFileSync(PLAN_PATH, "[\n" + lines.join(",\n") + "\n]\n", "utf8");
  console.log(`Adelantados ${pendingVault.length} artículos a activo (${todayIso}). Ejecuta node scripts/rebuild-article-index.mjs.`);
}

const args = process.argv.slice(2);
if (args[0] === "release") {
  const idx = args.indexOf("--count");
  const n = idx >= 0 ? parseInt(args[idx + 1], 10) : 5;
  cmdRelease(Number.isFinite(n) && n > 0 ? n : 5);
} else {
  cmdStatus();
}
