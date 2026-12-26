#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiPrimerAjedrez.com
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `miprimerajedrez-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs distinct visual specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/miprimerajedrez-images";
const TOKEN = process.env.MPA_IMG_TOKEN || "mpa-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level tabletop editorial chess framing",
  "50mm shallow depth-of-field close-up focusing on Staunton knight and king carved wood grain",
  "three-quarter elevated study-table composition with soft foreground bokeh",
  "45-degree diagonal overhead flat-lay on warm walnut and maple surfaces",
  "85mm tight macro detail shot highlighting brushed metal chess clock buttons and matte wood finishes",
  "low-angle natural living-room table framing emphasizing piece proportions and height",
  "horizontal lifestyle perspective across a sunlit wooden library desk",
  "clean side-profile tournament table angle capturing weighted bases and green felt pads",
  "overhead tidy organized arrangement showing folding board, pieces, and storage tray",
  "wide daylight chess club table view with soft architectural window depth",
];

const LIGHTINGS = [
  "soft diffused morning window light casting warm organic shadows",
  "crisp overcast Nordic daylight rendering clean satin wood reflections",
  "warm golden late-afternoon sunlight grazing walnut and maple chess squares",
  "balanced neutral daylight studio-grade home study illumination",
  "warm cozy library desk lamp paired with soft cool twilight window fill",
  "bright airy sunlit Mediterranean living room natural illumination",
  "soft directional side-lighting emphasizing carved wooden contours and brass details",
];

const SETTINGS = [
  "minimalist solid oak study desk beside a ceramic coffee cup and notebook",
  "warm sunlit library table surrounded by bookshelves softly blurred in background",
  "modern Spanish apartment dining table with natural linen runner and sunlit curtains",
  "classic walnut chess club tabletop with warm architectural plaster walls behind",
  "bright Scandinavian birch desk near a tall window with lush indoor plant bokeh",
  "cozy family living room wooden coffee table with warm afternoon light",
  "contemporary home office walnut credenza with brushed brass desk lamp",
  "sunny terrace stone café table overlooking quiet greenery in soft focus",
  "clean matte ivory table inside an airy contemporary classroom or study studio",
  "refined smoked oak side table beside a sleek leather travel pouch",
];

const PALETTES = [
  "deep walnut, warm honey maple, soft cream, tournament forest green",
  "caramel beechwood, matte espresso, chalk ivory, brushed brass",
  "anodized slate, warm amber wood, crisp alabaster, soft olive",
  "natural oak, satin obsidian, pearl white, subtle antique gold",
  "warm rosewood, pale boxwood, oatmeal linen, charcoal shadow",
  "classic mahogany, light sycamore, muted terracotta, deep umber",
  "clean matte charcoal, warm birch, soft ivory, subtle emerald felt",
  "sandstone beige, smoked walnut, frosty white, warm copper accent",
  "golden maple, dark ebony tone, soft parchment, forest green",
  "warm travertine, rich espresso wood, ivory cream, brushed bronze",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImagesOnDisk() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

function buildUniquePromptParts(item, index, usedPrompts) {
  const usedSignatures = new Set(usedPrompts.map((u) => u.signature));
  let chosen = null;

  for (let offset = 0; offset < 120; offset++) {
    const aIdx = (index + offset) % CAMERA_ANGLES.length;
    const lIdx = (index * 3 + offset + 1) % LIGHTINGS.length;
    const sIdx = (index * 5 + offset + 2) % SETTINGS.length;
    const pIdx = (index * 7 + offset + 3) % PALETTES.length;
    const signature = `${aIdx}-${lIdx}-${sIdx}-${pIdx}`;
    if (!usedSignatures.has(signature) || offset === 119) {
      chosen = {
        angle: CAMERA_ANGLES[aIdx],
        lighting: LIGHTINGS[lIdx],
        setting: SETTINGS[sIdx],
        palette: PALETTES[pIdx],
        signature,
      };
      break;
    }
  }

  const subject = item.uniqueVisualBrief || item.title;
  const action = "authentically staged for realistic editorial chess equipment photography";
  const prompt = `${subject}, ${action}, shot with ${chosen.angle}, ${chosen.lighting}, in a ${chosen.setting}, color palette featuring ${chosen.palette}`;
  return { ...chosen, subject, action, prompt };
}

async function compressUnder100KB(rawBuffer, outPath) {
  let width = 840;
  let height = 560;
  let quality = 78;

  for (let attempt = 0; attempt < 12; attempt++) {
    const outBuf = await sharp(rawBuffer)
      .resize(width, height, { fit: "cover", position: "centre" })
      .webp({ quality, effort: 6 })
      .toBuffer();

    if (outBuf.length < MAX_BYTES) {
      fs.writeFileSync(outPath, outBuf);
      return { bytes: outBuf.length, width, height, quality };
    }

    if (quality > 42) {
      quality -= 8;
    } else {
      width = Math.round(width * 0.9);
      height = Math.round(height * 0.9);
      quality = Math.max(36, quality - 4);
    }
  }

  throw new Error(`Could not compress image under 100 KB for ${outPath}`);
}

async function generateOne(item, index) {
  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`Refused: ${item.slug} is not a requiresImage transactional article.`);
  }

  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImagesOnDisk();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CEILING REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images exist. Blocking API call.`);
  }

  const usedPrompts = loadUsedPrompts();
  const parts = buildUniquePromptParts(item, index, usedPrompts);

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] Calling miprimerajedrez-images for ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-mpa-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt: parts.prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`Image API failed for ${item.slug}: HTTP ${res.status} ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const stats = await compressUnder100KB(rawBuf, outPath);

  const filtered = usedPrompts.filter((u) => u.slug !== item.slug);
  filtered.push({
    slug: item.slug,
    model: "gpt-image-2.5-flare",
    quality: "low",
    output_format: "webp",
    subject: parts.subject,
    action: parts.action,
    setting: parts.setting,
    lighting: parts.lighting,
    palette: parts.palette,
    angle: parts.angle,
    signature: parts.signature,
    bytes: stats.bytes,
    width: stats.width,
    height: stats.height,
    createdAt: new Date().toISOString(),
  });
  saveUsedPrompts(filtered);

  console.log(
    `[OK] ${item.slug}.webp saved (${(stats.bytes / 1024).toFixed(1)} KB, ${stats.width}x${stats.height}, q=${stats.quality})`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage);

  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${requiredItems.length} requiresImage items, exceeding hard cap ${MAX_TOTAL_IMAGES}`);
  }

  if (args.includes("--all-required")) {
    for (let i = 0; i < requiredItems.length; i++) {
      await generateOne(requiredItems[i], i);
    }
    console.log(`Done. Total WebP images on disk: ${countExistingImagesOnDisk()}/${MAX_TOTAL_IMAGES}`);
    return;
  }

  const slugIdx = args.indexOf("--slug");
  const slug = slugIdx >= 0 ? args[slugIdx + 1] : null;
  if (!slug) {
    console.error("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
    process.exit(1);
  }
  const idx = requiredItems.findIndex((p) => p.slug === slug);
  if (idx < 0) {
    throw new Error(`Slug ${slug} is not marked requiresImage: true in data/seo-plan.json`);
  }
  await generateOne(requiredItems[idx], idx);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
