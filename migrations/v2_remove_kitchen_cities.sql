-- ================================================================
-- EBS Ordering System — Migration v2
-- Title:  Remove Kitchen Stage & Cities
-- Date:   2026-05-11
-- Author: EBS Engineering
-- ================================================================
-- WHAT THIS MIGRATION DOES
--   1. Removes city_id column from orders (Region-only location model)
--   2. Drops the cities table entirely
--   3. Drops the two kitchen RPC functions (start_preparing, mark_ready)
--   4. Updates the waiter deliver RPC to accept waiter_confirmed
--      as the valid prior status (previously expected 'ready')
--   5. Adds RLS policies so sales_manager can update & delete/insert
--      order_items on their own submitted orders
-- ================================================================
-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query)
-- Each section is independent; run top-to-bottom in one pass.
-- ================================================================


-- ----------------------------------------------------------------
-- SECTION 1 — Remove city_id from orders
-- ----------------------------------------------------------------

ALTER TABLE orders
  DROP COLUMN IF EXISTS city_id;


-- ----------------------------------------------------------------
-- SECTION 2 — Drop the cities table
-- (FK on orders must be gone first — handled by section 1 above)
-- ----------------------------------------------------------------

DROP TABLE IF EXISTS cities CASCADE;


-- ----------------------------------------------------------------
-- SECTION 3 — Drop kitchen RPC functions
-- ----------------------------------------------------------------

DROP FUNCTION IF EXISTS rpc_kitchen_start_preparing(UUID);
DROP FUNCTION IF EXISTS rpc_kitchen_mark_ready(UUID);


-- ----------------------------------------------------------------
-- SECTION 4 — Update waiter deliver RPC
--
-- The old function required order status = 'ready' before marking
-- delivered. The new workflow goes directly from
-- 'waiter_confirmed' → 'delivered' (no kitchen stage).
--
-- Replace the function body to accept waiter_confirmed instead.
-- Adjust the function signature / body below to match whatever
-- your current rpc_waiter_deliver_order implementation looks like.
-- ----------------------------------------------------------------

CREATE OR REPLACE FUNCTION rpc_waiter_deliver_order(p_order_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order orders%ROWTYPE;
  v_actor_id UUID := auth.uid();
  v_actor_role TEXT;
BEGIN
  -- Resolve calling user's role
  SELECT role INTO v_actor_role
  FROM profiles
  WHERE id = v_actor_id;

  IF v_actor_role NOT IN ('waiter', 'admin') THEN
    RAISE EXCEPTION 'Forbidden: only waiter or admin can deliver orders';
  END IF;

  -- Lock the target order
  SELECT * INTO v_order
  FROM orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found: %', p_order_id;
  END IF;

  -- Accept waiter_confirmed as the only valid prior status
  IF v_order.status <> 'waiter_confirmed' THEN
    RAISE EXCEPTION
      'Cannot deliver order in status %. Expected waiter_confirmed.',
      v_order.status;
  END IF;

  -- Advance to delivered
  UPDATE orders
  SET
    status       = 'delivered',
    delivered_at = NOW(),
    updated_at   = NOW()
  WHERE id = p_order_id;

  -- Write status history
  INSERT INTO order_status_history
    (order_id, old_status, new_status, changed_by, changed_at, note)
  VALUES
    (p_order_id, 'waiter_confirmed', 'delivered', v_actor_id, NOW(), 'Delivered by waiter');

END;
$$;


-- ----------------------------------------------------------------
-- SECTION 5 — RLS: sales_manager can UPDATE their own SUBMITTED orders
-- ----------------------------------------------------------------

-- Allow UPDATE on the orders row itself (fields, not status)
CREATE POLICY "sales_manager_update_submitted_order"
ON orders
FOR UPDATE
TO authenticated
USING (
  salesperson_id = auth.uid()
  AND status = 'submitted'
  AND (
    SELECT role FROM profiles WHERE id = auth.uid()
  ) = 'sales_manager'
)
WITH CHECK (
  salesperson_id = auth.uid()
  AND status = 'submitted'
  AND (
    SELECT role FROM profiles WHERE id = auth.uid()
  ) = 'sales_manager'
);


-- ----------------------------------------------------------------
-- SECTION 6 — RLS: sales_manager can DELETE/INSERT order_items
--             on their own submitted orders
-- ----------------------------------------------------------------

-- Allow DELETE on order_items for submitted orders owned by this user
CREATE POLICY "sales_manager_delete_items_on_submitted_order"
ON order_items
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM orders o
    WHERE o.id = order_items.order_id
      AND o.salesperson_id = auth.uid()
      AND o.status = 'submitted'
  )
  AND (
    SELECT role FROM profiles WHERE id = auth.uid()
  ) = 'sales_manager'
);

-- Allow INSERT on order_items for submitted orders owned by this user
CREATE POLICY "sales_manager_insert_items_on_submitted_order"
ON order_items
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM orders o
    WHERE o.id = order_items.order_id
      AND o.salesperson_id = auth.uid()
      AND o.status = 'submitted'
  )
  AND (
    SELECT role FROM profiles WHERE id = auth.uid()
  ) = 'sales_manager'
);


-- ----------------------------------------------------------------
-- SECTION 7 — Optional: clean up leftover status values in data
--
-- If any orders were left in 'preparing' or 'ready' status during
-- the transition, move them to 'waiter_confirmed' so they appear
-- in the delivery queue.
-- ----------------------------------------------------------------

UPDATE orders
SET status = 'waiter_confirmed', updated_at = NOW()
WHERE status IN ('preparing', 'ready');


-- ================================================================
-- END OF MIGRATION v2
-- ================================================================
