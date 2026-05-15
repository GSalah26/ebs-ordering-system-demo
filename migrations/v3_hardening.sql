-- ================================================================
-- EBS Ordering System — Migration v3
-- Title:  Production Hardening
-- Date:   2026-05-11
-- Author: EBS Engineering
-- ================================================================
-- WHAT THIS MIGRATION DOES
--   1. Adds CHECK constraint on orders.status (only valid values)
--   2. Adds CHECK constraint on order_items.qty > 0
--   3. Ensures profiles.is_active defaults to FALSE for new signups
--   4. Adds UPDATE RLS ownership guard on orders (created_by = uid)
--   5. Adds performance indexes
-- ================================================================
-- Run in Supabase Dashboard → SQL Editor → New query
-- ================================================================


-- ----------------------------------------------------------------
-- SECTION 1 — Status CHECK constraint on orders
-- ----------------------------------------------------------------

-- Drop if it already exists to avoid duplicate errors
ALTER TABLE orders
  DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE orders
  ADD CONSTRAINT orders_status_check
  CHECK (
    status IN (
      'submitted',
      'waiter_confirmed',
      'delivered',
      'feedback_completed',
      'cancelled'
    )
  );


-- ----------------------------------------------------------------
-- SECTION 2 — Qty > 0 CHECK on order_items
-- ----------------------------------------------------------------

ALTER TABLE order_items
  DROP CONSTRAINT IF EXISTS order_items_qty_positive;

ALTER TABLE order_items
  ADD CONSTRAINT order_items_qty_positive
  CHECK (qty > 0);


-- ----------------------------------------------------------------
-- SECTION 3 — profiles.is_active defaults to false
--
-- New signups must be explicitly activated by admin.
-- ----------------------------------------------------------------

ALTER TABLE profiles
  ALTER COLUMN is_active SET DEFAULT FALSE;

-- Set any existing NULL values to false
UPDATE profiles
SET is_active = FALSE
WHERE is_active IS NULL;

ALTER TABLE profiles
  ALTER COLUMN is_active SET NOT NULL;


-- ----------------------------------------------------------------
-- SECTION 4 — Order ownership: sales_manager SELECT guard
--
-- Reinforce that sales_manager can only SELECT their own orders.
-- (This supplements any existing RLS SELECT policy.)
-- ----------------------------------------------------------------

-- Drop first if it exists (avoid duplicate policy error)
DROP POLICY IF EXISTS "sales_manager_select_own_orders" ON orders;

CREATE POLICY "sales_manager_select_own_orders"
ON orders
FOR SELECT
TO authenticated
USING (
  (
    SELECT role FROM profiles WHERE id = auth.uid()
  ) <> 'sales_manager'
  OR created_by = auth.uid()
);


-- ----------------------------------------------------------------
-- SECTION 5 — Tighten updateOrder ownership at the DB level
--
-- The existing UPDATE policy (v2) checks status = 'submitted'.
-- Add a belt-and-suspenders ownership check too.
-- ----------------------------------------------------------------

DROP POLICY IF EXISTS "sales_manager_update_submitted_order" ON orders;

CREATE POLICY "sales_manager_update_submitted_order"
ON orders
FOR UPDATE
TO authenticated
USING (
  created_by = auth.uid()
  AND status = 'submitted'
  AND (
    SELECT role FROM profiles WHERE id = auth.uid()
  ) = 'sales_manager'
)
WITH CHECK (
  created_by = auth.uid()
  AND status = 'submitted'
  AND (
    SELECT role FROM profiles WHERE id = auth.uid()
  ) = 'sales_manager'
);


-- ----------------------------------------------------------------
-- SECTION 6 — Tighten order_items ownership for edit
-- ----------------------------------------------------------------

DROP POLICY IF EXISTS "sales_manager_delete_items_on_submitted_order" ON order_items;
DROP POLICY IF EXISTS "sales_manager_insert_items_on_submitted_order" ON order_items;

CREATE POLICY "sales_manager_delete_items_on_submitted_order"
ON order_items
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM orders o
    WHERE o.id = order_items.order_id
      AND o.created_by = auth.uid()
      AND o.status = 'submitted'
  )
  AND (
    SELECT role FROM profiles WHERE id = auth.uid()
  ) = 'sales_manager'
);

CREATE POLICY "sales_manager_insert_items_on_submitted_order"
ON order_items
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM orders o
    WHERE o.id = order_items.order_id
      AND o.created_by = auth.uid()
      AND o.status = 'submitted'
  )
  AND (
    SELECT role FROM profiles WHERE id = auth.uid()
  ) = 'sales_manager'
);


-- ----------------------------------------------------------------
-- SECTION 7 — Performance indexes
-- ----------------------------------------------------------------

-- Orders: status filter (most-used filter across all pages)
CREATE INDEX IF NOT EXISTS idx_orders_status
  ON orders (status);

-- Orders: salesperson lookup (my-orders, reports)
CREATE INDEX IF NOT EXISTS idx_orders_created_by
  ON orders (created_by);

-- Orders: chronological sort (default sort everywhere)
CREATE INDEX IF NOT EXISTS idx_orders_created_at
  ON orders (created_at DESC);

-- Orders: status + created_at composite (common in monitoring queries)
CREATE INDEX IF NOT EXISTS idx_orders_status_created_at
  ON orders (status, created_at DESC);

-- order_items: joining back to orders
CREATE INDEX IF NOT EXISTS idx_order_items_order_id
  ON order_items (order_id);

-- products: subcategory filter
CREATE INDEX IF NOT EXISTS idx_products_subcategory_id
  ON products (subcategory_id);

-- profiles: role lookup (used by all RLS policies)
CREATE INDEX IF NOT EXISTS idx_profiles_role
  ON profiles (role);

-- profiles: is_active lookup
CREATE INDEX IF NOT EXISTS idx_profiles_is_active
  ON profiles (is_active);


-- ================================================================
-- END OF MIGRATION v3
-- ================================================================
