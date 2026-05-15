# Product Master Data Import Guide

One-time (re-runnable) script to import categories, subcategories, and products
from an Excel file into the EBS Ordering Supabase database.

---

## Prerequisites

| Requirement | Details |
|-------------|---------|
| Node.js | v20.6.0 or newer (`node -v` to check) |
| npm | v9+ (bundled with Node.js) |
| Supabase service-role key | Dashboard → Project Settings → API |
| Excel file | `all items.xlsx` (see format below) |

---

## Step 1 — Place the Excel file

Put `all items.xlsx` in the **project root** (same folder as `package.json`):

```
EBS Services/
├── all items.xlsx        ← here
├── package.json
├── scripts/
│   └── import-all-items.mjs
└── ...
```

If your file has a different name, set `EXCEL_FILE=your-file-name.xlsx` in `.env.local`.

---

## Step 2 — Expected Excel format

The script reads the **first worksheet**.  
Row 1 is treated as the **header row** (skipped from data).  
Data starts from **row 2**.

### Auto-detected columns

The script tries to match headers by keyword (case-insensitive).  
If no match is found it falls back to **positional order**:

| Position | Expected header keywords | Example values |
|----------|--------------------------|----------------|
| Column A | `Category`, `Cat`, `Group` | `Grace`, `Raw Material` |
| Column B | `Subcategory`, `Sub`, `Subcat` | `Bread`, `Additives` |
| Column C | `Product`, `Item`, `Name` | `White Bread Loaf` |
| Column D | `Unit`, `UOM` | `KG`, `PCS`, `BOX` |
| Column E | `Sort`, `Seq`, `Order` *(optional)* | `1`, `2`, `3` |

### Category name mapping

| Excel value | Stored code | Display name |
|-------------|-------------|--------------|
| `Grace` | `grace` | Grace |
| `Raw Material`, `rawmaterial`, `raw_material`, `RM` | `rawmaterial` | Raw Material |

Any unrecognised category value is skipped with a warning.

---

## Step 3 — Install dependencies

From the project root:

```bash
npm install
```

This installs:
- `@supabase/supabase-js` — Supabase client
- `dotenv` — `.env.local` loader
- `xlsx` — Excel file parser

---

## Step 4 — Create `.env.local`

Copy the example file and fill in your credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
EXCEL_FILE=all items.xlsx
```

> ⚠️ **Security**: `.env.local` is git-ignored and must **never** be committed
> or uploaded to Netlify.  The service-role key bypasses RLS — keep it private.

---

## Step 5 — Run the import

```bash
npm run import:items
```

### What happens

1. Reads and validates the Excel file
2. Detects column positions from the header row
3. Skips blank / invalid rows
4. For each row:
   - Normalises the category code
   - Upserts the category (insert if new, update if exists)
   - Upserts the subcategory (matched by category + name)
   - Upserts the product (matched by category + subcategory + name)
5. Reactivates (`is_active = true`) any previously deactivated records
6. Updates `unit` and `sort_order` for existing products
7. Prints a summary table

### Example output

```
════════════════════════════════════════════════════
  EBS Ordering — Product Master Data Import
════════════════════════════════════════════════════
📂  Reading: /path/to/EBS Services/all items.xlsx

📋  Sheet      : "Sheet1" (412 data rows)
📋  Column map : category[0]  subcategory[1]  product[2]  unit[3]  sort[auto]

✅  410 valid rows ready to import

🔍  Loading existing records from Supabase...
   Found: 0 categories, 0 subcategories, 0 products

── Categories ──────────────────────────────────────
   Inserted: 2   Updated/reactivated: 0

── Subcategories ───────────────────────────────────
   ✔  Inserted 24 new subcategories
   Inserted: 24   Updated/reactivated: 0

── Products ────────────────────────────────────────
   ✔  Inserted 386 new products
   Inserted: 386   Updated/reactivated: 0

════════════════════════════════════════════════════
  Import Complete
════════════════════════════════════════════════════
  Categories    → inserted 2,  updated 0
  Subcategories → inserted 24, updated 0
  Products      → inserted 386, updated 0
════════════════════════════════════════════════════
```

---

## Re-running the script

The script is **idempotent** — safe to run multiple times:

- Existing records are **updated** (unit, sort_order) and **reactivated** (`is_active = true`)
- New rows from Excel are **inserted**
- Deleted Excel rows are left untouched in the database (no hard deletes)

---

## Step 6 — Validate in Supabase

Open **Supabase Dashboard → SQL Editor** and run:

```sql
-- Row counts per table
SELECT 'categories'   AS table_name, COUNT(*) AS total FROM categories
UNION ALL
SELECT 'subcategories',               COUNT(*)          FROM subcategories
UNION ALL
SELECT 'products',                    COUNT(*)          FROM products;
```

Additional spot-checks:

```sql
-- All categories with product counts
SELECT
  c.code,
  c.name,
  c.is_active,
  COUNT(p.id) AS product_count
FROM categories c
LEFT JOIN products p ON p.category_id = c.id
GROUP BY c.id, c.code, c.name, c.is_active
ORDER BY c.code;

-- Inactive items (should be 0 after a fresh import)
SELECT 'categories'   AS tbl, COUNT(*) FROM categories   WHERE is_active = false
UNION ALL
SELECT 'subcategories',        COUNT(*) FROM subcategories WHERE is_active = false
UNION ALL
SELECT 'products',             COUNT(*) FROM products      WHERE is_active = false;

-- Subcategories per category
SELECT
  c.name  AS category,
  s.name  AS subcategory,
  COUNT(p.id) AS products
FROM subcategories s
JOIN categories c ON c.id = s.category_id
LEFT JOIN products p ON p.subcategory_id = s.id
GROUP BY c.name, s.name
ORDER BY c.name, s.name;

-- Sample products (first 20)
SELECT p.name, p.unit, c.code AS category, s.name AS subcategory
FROM products p
JOIN categories    c ON c.id = p.category_id
JOIN subcategories s ON s.id = p.subcategory_id
ORDER BY c.code, s.name, p.name
LIMIT 20;
```

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `SUPABASE_SERVICE_ROLE_KEY is missing` | Check `.env.local` exists and key is pasted correctly (no trailing spaces) |
| `Excel file not found` | Confirm `all items.xlsx` is in the project root, or set `EXCEL_FILE=` to the correct path |
| `unrecognised category "…"` | Add the category alias to `normalizeCategoryCode()` in `scripts/import-all-items.mjs` |
| Products show wrong unit | Check Column D in Excel; the script defaults to `PCS` for empty cells |
| `Insert category … failed` | Verify Supabase RLS allows service-role inserts (service-role bypasses RLS by default) |
| Node.js `--env-file` error | Upgrade to Node.js v20.6+ or set `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` as system env vars |

---

## Security notes

- `.env.local` is listed in `.gitignore` — never commit it
- The service-role key is only used in this local script
- The Netlify frontend uses the **anon (public) key** only — see `assets/js/supabase-client.js`
- RLS policies enforce data access rules for all authenticated front-end requests
