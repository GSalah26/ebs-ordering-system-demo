#!/usr/bin/env node
/**
 * EBS Ordering — One-time Product Master Data Import
 * ─────────────────────────────────────────────────
 * Reads "all items.xlsx" and upserts categories, subcategories, and products
 * into Supabase.  Safe to re-run: existing records are reactivated and updated,
 * new records are inserted, and duplicates are skipped.
 *
 * Usage:
 *   npm run import:items
 *
 * Requirements:
 *   - Node.js v20.6+ (for --env-file flag)  OR  dotenv installed
 *   - .env.local with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 *   - "all items.xlsx" in the project root (or set EXCEL_FILE in .env.local)
 */

import { createClient } from "@supabase/supabase-js";
import * as XLSX from "xlsx";
import dotenv from "dotenv";
import { existsSync } from "fs";
import { resolve } from "path";

// ── Load .env.local (no-op if --env-file already set the vars) ───────────────
dotenv.config({ path: resolve(process.cwd(), ".env.local"), override: false });

// ── Config ────────────────────────────────────────────────────────────────────
const SUPABASE_URL             = (process.env.SUPABASE_URL            ?? "").trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
const EXCEL_FILE               = (process.env.EXCEL_FILE              ?? "all items.xlsx").trim();

// ── Pre-flight checks ─────────────────────────────────────────────────────────
if (!SUPABASE_URL) {
  console.error("❌  SUPABASE_URL is missing from .env.local");
  process.exit(1);
}
if (!SUPABASE_SERVICE_ROLE_KEY) {
  console.error("❌  SUPABASE_SERVICE_ROLE_KEY is missing from .env.local");
  process.exit(1);
}

const excelPath = resolve(process.cwd(), EXCEL_FILE);
if (!existsSync(excelPath)) {
  console.error(`❌  Excel file not found: ${excelPath}`);
  console.error(`    Place "${EXCEL_FILE}" in the project root and retry.`);
  process.exit(1);
}

// ── Supabase client (service-role — never expose to browser/Netlify) ──────────
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ── Text helpers ──────────────────────────────────────────────────────────────
const trim   = (v) => String(v ?? "").trim();
const lower  = (v) => trim(v).toLowerCase();
const upper  = (v) => trim(v).toUpperCase();
const safeInt = (v, fallback = 0) => { const n = parseInt(v, 10); return isNaN(n) ? fallback : n; };

// ── Category normalisation ────────────────────────────────────────────────────
/**
 * Maps raw category values from the Excel to a canonical code.
 *   "Grace"                      → "grace"
 *   "Raw Material" / "rawmaterial"
 *   / "raw_material" / "raw mat" → "rawmaterial"
 *
 * Add more mappings here if your Excel uses different names.
 */
function normalizeCategoryCode(raw) {
  const s = lower(raw).replace(/[\s_\-]+/g, "");
  if (s === "grace")                                    return "grace";
  if (["rawmaterial", "raw", "rawmat", "rm"].includes(s)) return "rawmaterial";
  // Fallback: use the slug as-is (unknown categories are still imported)
  return s || null;
}

function categoryDisplayName(code) {
  const NAMES = { grace: "Grace", rawmaterial: "Raw Material" };
  return NAMES[code] ?? code;
}

// ── Column detection ──────────────────────────────────────────────────────────
/**
 * Tries to match header row cells against known keyword sets.
 * Falls back to positional defaults:  category | subcategory | product | unit | sort
 */
function detectColumns(headerRow) {
  const slug   = (v) => lower(v).replace(/[\s_\-]+/g, "");
  const matches = (cell, keywords) => keywords.some((k) => slug(k) === slug(cell));

  const CAT  = ["category", "cat", "categorycode", "catcode", "group"];
  const SUB  = ["subcategory", "sub", "subcat", "subcategoryname", "subgroup"];
  const PROD = ["product", "item", "name", "productname", "itemname", "description"];
  const UNIT = ["unit", "uom", "unitofmeasure", "measure"];
  const SORT = ["sort", "sortorder", "order", "seq", "sequence", "no", "number"];

  // Positional defaults
  const cols = { category: 0, subcategory: 1, product: 2, unit: 3, sort: -1 };

  headerRow.forEach((cell, idx) => {
    if      (matches(cell, CAT))  cols.category    = idx;
    else if (matches(cell, SUB))  cols.subcategory = idx;
    else if (matches(cell, PROD)) cols.product     = idx;
    else if (matches(cell, UNIT)) cols.unit        = idx;
    else if (matches(cell, SORT)) cols.sort        = idx;
  });

  return cols;
}

// ── Excel parsing ─────────────────────────────────────────────────────────────
function parseExcel(filePath) {
  const wb   = XLSX.readFile(filePath, { cellDates: false });
  const sheetName = wb.SheetNames[0];
  const ws   = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", blankrows: false });

  if (!rows.length) throw new Error("Excel worksheet is empty.");

  const headerRow = rows[0];
  const cols      = detectColumns(headerRow);

  console.log(`📋  Sheet      : "${sheetName}" (${rows.length - 1} data rows)`);
  console.log(`📋  Column map : category[${cols.category}]  subcategory[${cols.subcategory}]  product[${cols.product}]  unit[${cols.unit}]  sort[${cols.sort < 0 ? "auto" : cols.sort}]\n`);

  const parsed  = [];
  let   skipped = 0;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];

    const catRaw  = trim(row[cols.category]);
    const subRaw  = trim(row[cols.subcategory]);
    const prodRaw = trim(row[cols.product]);

    // Skip entirely blank rows
    if (!catRaw && !subRaw && !prodRaw) { skipped++; continue; }

    // Validate category
    const catCode = normalizeCategoryCode(catRaw);
    if (!catCode) {
      console.warn(`⚠️   Row ${i + 1}: unrecognised category "${catRaw}" — skipped`);
      skipped++;
      continue;
    }

    // Skip rows without a product name
    if (!prodRaw) {
      console.warn(`⚠️   Row ${i + 1}: empty product name (cat="${catRaw}", sub="${subRaw}") — skipped`);
      skipped++;
      continue;
    }

    const unitRaw = upper(row[cols.unit]);

    parsed.push({
      categoryCode:    catCode,
      subcategoryName: subRaw || "(General)",
      productName:     prodRaw,
      unit:            unitRaw || "PCS",
      sortOrder:       cols.sort >= 0 ? safeInt(row[cols.sort], i) : i,
    });
  }

  if (skipped) console.log(`ℹ️   Skipped ${skipped} blank / invalid rows\n`);

  return parsed;
}

// ── Supabase helpers ──────────────────────────────────────────────────────────
async function fetchAll(table, columns = "*") {
  const { data, error } = await supabase.from(table).select(columns);
  if (error) throw new Error(`fetchAll(${table}): ${error.message}`);
  return data ?? [];
}

async function batchInsert(table, rows, label) {
  if (!rows.length) return;
  // Supabase accepts up to 500 rows per insert; chunk if larger
  const CHUNK = 500;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK);
    const { error } = await supabase.from(table).insert(chunk);
    if (error) throw new Error(`batchInsert(${table}): ${error.message}`);
  }
  console.log(`   ✔  Inserted ${rows.length} ${label}`);
}

async function updateOne(table, id, payload, label) {
  const { error } = await supabase.from(table).update(payload).eq("id", id);
  if (error) throw new Error(`update(${table}, id=${id}): ${error.message}`);
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log("════════════════════════════════════════════════════");
  console.log("  EBS Ordering — Product Master Data Import");
  console.log("════════════════════════════════════════════════════");
  console.log(`📂  Reading: ${excelPath}\n`);

  // 1. Parse Excel ────────────────────────────────────────────────────────────
  const rows = parseExcel(excelPath);

  if (!rows.length) {
    console.error("❌  No valid data rows found. Aborting.");
    process.exit(1);
  }
  console.log(`✅  ${rows.length} valid rows ready to import\n`);

  // 2. Fetch existing DB state ─────────────────────────────────────────────────
  console.log("🔍  Loading existing records from Supabase...");
  const [existingCats, existingSubs, existingProds] = await Promise.all([
    fetchAll("categories",    "id, code, name, is_active, sort_order"),
    fetchAll("subcategories", "id, category_id, name, is_active, sort_order"),
    fetchAll("products",      "id, category_id, subcategory_id, name, unit, is_active, sort_order"),
  ]);

  const catByCode  = new Map(existingCats.map((c) => [c.code,                                          c]));
  const subByKey   = new Map(existingSubs.map ((s) => [`${s.category_id}:${lower(s.name)}`,            s]));
  const prodByKey  = new Map(existingProds.map ((p) => [`${p.category_id}:${p.subcategory_id}:${lower(p.name)}`, p]));

  console.log(`   Found: ${existingCats.length} categories, ${existingSubs.length} subcategories, ${existingProds.length} products\n`);

  // 3. Process categories ──────────────────────────────────────────────────────
  console.log("── Categories ──────────────────────────────────────");

  const catCodes    = [...new Set(rows.map((r) => r.categoryCode))];
  let catInserted = 0, catUpdated = 0;

  for (const code of catCodes) {
    const name     = categoryDisplayName(code);
    const existing = catByCode.get(code);

    if (existing) {
      await updateOne("categories", existing.id, { name, is_active: true }, code);
      catByCode.set(code, { ...existing, name, is_active: true });
      catUpdated++;
    } else {
      // Insert and immediately retrieve the new row so we have its ID
      const { data, error } = await supabase
        .from("categories")
        .insert({ code, name, is_active: true, sort_order: catCodes.indexOf(code) })
        .select("id, code, name, is_active, sort_order")
        .single();

      if (error) throw new Error(`Insert category "${code}": ${error.message}`);
      catByCode.set(code, data);
      catInserted++;
    }
  }

  console.log(`   Inserted: ${catInserted}   Updated/reactivated: ${catUpdated}\n`);

  // 4. Process subcategories ───────────────────────────────────────────────────
  console.log("── Subcategories ───────────────────────────────────");

  // Deduplicate: one entry per (category, subcategory) pair
  const uniqueSubs = new Map(); // catId:lowerName → { catId, name }
  for (const row of rows) {
    const cat = catByCode.get(row.categoryCode);
    if (!cat) continue;
    const key = `${cat.id}:${lower(row.subcategoryName)}`;
    if (!uniqueSubs.has(key)) uniqueSubs.set(key, { catId: cat.id, name: row.subcategoryName });
  }

  let subInserted = 0, subUpdated = 0;
  const newSubRows = [];

  for (const [key, { catId, name }] of uniqueSubs) {
    const existing = subByKey.get(key);
    if (existing) {
      await updateOne("subcategories", existing.id, { is_active: true }, name);
      subUpdated++;
    } else {
      newSubRows.push({ category_id: catId, name, is_active: true, sort_order: subInserted++ });
    }
  }

  // Batch-insert all new subcategories, then reload the map
  if (newSubRows.length) {
    await batchInsert("subcategories", newSubRows, "new subcategories");
    subInserted = newSubRows.length;
  }
  console.log(`   Inserted: ${subInserted}   Updated/reactivated: ${subUpdated}\n`);

  // Reload subcategory map so we have fresh IDs for newly inserted rows
  const freshSubs = await fetchAll("subcategories", "id, category_id, name");
  const freshSubByKey = new Map(freshSubs.map((s) => [`${s.category_id}:${lower(s.name)}`, s]));

  // 5. Process products ─────────────────────────────────────────────────────────
  console.log("── Products ────────────────────────────────────────");

  let prodInserted = 0, prodUpdated = 0, prodSkipped = 0;
  const newProdRows = [];

  for (const row of rows) {
    const cat = catByCode.get(row.categoryCode);
    if (!cat) { prodSkipped++; continue; }

    const subKey = `${cat.id}:${lower(row.subcategoryName)}`;
    const sub    = freshSubByKey.get(subKey);
    if (!sub) {
      console.warn(`⚠️   Subcategory "${row.subcategoryName}" not found — product "${row.productName}" skipped`);
      prodSkipped++;
      continue;
    }

    const prodKey = `${cat.id}:${sub.id}:${lower(row.productName)}`;
    const existing = prodByKey.get(prodKey);

    if (existing) {
      // Always reactivate + sync unit and sort_order
      await updateOne(
        "products",
        existing.id,
        { unit: row.unit, sort_order: row.sortOrder, is_active: true },
        row.productName,
      );
      prodUpdated++;
    } else {
      newProdRows.push({
        category_id:    cat.id,
        subcategory_id: sub.id,
        name:           row.productName,
        unit:           row.unit,
        sort_order:     row.sortOrder,
        is_active:      true,
      });
    }
  }

  // Batch-insert new products
  if (newProdRows.length) {
    await batchInsert("products", newProdRows, "new products");
    prodInserted = newProdRows.length;
  }

  if (prodSkipped) console.log(`   Skipped: ${prodSkipped} (missing category/subcategory reference)`);
  console.log(`   Inserted: ${prodInserted}   Updated/reactivated: ${prodUpdated}\n`);

  // 6. Final summary ────────────────────────────────────────────────────────────
  console.log("════════════════════════════════════════════════════");
  console.log("  Import Complete");
  console.log("════════════════════════════════════════════════════");
  console.log(`  Categories    → inserted ${catInserted},  updated ${catUpdated}`);
  console.log(`  Subcategories → inserted ${subInserted},  updated ${subUpdated}`);
  console.log(`  Products      → inserted ${prodInserted},  updated ${prodUpdated}`);
  console.log("════════════════════════════════════════════════════");
  console.log("\n📋  Verification SQL (run in Supabase SQL Editor):\n");
  console.log(`  SELECT 'categories'   AS table_name, COUNT(*) AS total FROM categories`);
  console.log(`  UNION ALL`);
  console.log(`  SELECT 'subcategories',               COUNT(*)          FROM subcategories`);
  console.log(`  UNION ALL`);
  console.log(`  SELECT 'products',                    COUNT(*)          FROM products;\n`);
}

main().catch((err) => {
  console.error("\n❌  Fatal error during import:", err.message);
  process.exit(1);
});
