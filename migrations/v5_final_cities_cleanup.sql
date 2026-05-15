-- ================================================================
-- EBS Ordering — Migration v5
-- Title:  Final Cities Cleanup
-- Purpose: Remove every remaining database artifact that references
--          the cities table so the "relation public.cities does not
--          exist" error is permanently resolved.
--
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- It is idempotent — safe to run multiple times.
-- ================================================================


-- ----------------------------------------------------------------
-- STEP 0 — DIAGNOSTIC: identify what still references cities
--           (results in the Messages tab, not an error)
-- ----------------------------------------------------------------

DO $$
DECLARE
  r RECORD;
BEGIN
  RAISE NOTICE '=== Objects still referencing cities ===';

  -- Views
  FOR r IN
    SELECT schemaname, viewname
    FROM   pg_views
    WHERE  definition ILIKE '%cities%'
       OR  definition ILIKE '%city_id%'
  LOOP
    RAISE NOTICE 'VIEW: %.%', r.schemaname, r.viewname;
  END LOOP;

  -- Functions / Procedures
  FOR r IN
    SELECT n.nspname AS schema, p.proname AS name
    FROM   pg_proc p
    JOIN   pg_namespace n ON n.oid = p.pronamespace
    WHERE  pg_get_functiondef(p.oid) ILIKE '%cities%'
       OR  pg_get_functiondef(p.oid) ILIKE '%city_id%'
  LOOP
    RAISE NOTICE 'FUNCTION: %.%', r.schema, r.name;
  END LOOP;

  -- Triggers
  FOR r IN
    SELECT trigger_schema, trigger_name, event_object_table
    FROM   information_schema.triggers
    WHERE  action_statement ILIKE '%cities%'
       OR  action_statement ILIKE '%city_id%'
  LOOP
    RAISE NOTICE 'TRIGGER: % on %.%', r.trigger_name, r.trigger_schema, r.event_object_table;
  END LOOP;

  -- Columns named city_id on any table
  FOR r IN
    SELECT table_schema, table_name, column_name
    FROM   information_schema.columns
    WHERE  column_name = 'city_id'
  LOOP
    RAISE NOTICE 'COLUMN city_id on: %.%', r.table_schema, r.table_name;
  END LOOP;

  -- Policies referencing cities
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM   pg_policies
    WHERE  qual::text  ILIKE '%cities%'
       OR  with_check::text ILIKE '%cities%'
  LOOP
    RAISE NOTICE 'POLICY: % on %.%', r.policyname, r.schemaname, r.tablename;
  END LOOP;

  RAISE NOTICE '=== End diagnostic ===';
END;
$$;


-- ----------------------------------------------------------------
-- STEP 1 — Remove city_id column from orders (if still present)
-- ----------------------------------------------------------------

ALTER TABLE public.orders
  DROP COLUMN IF EXISTS city_id;


-- ----------------------------------------------------------------
-- STEP 2 — Drop cities table (if still present)
--           CASCADE removes any dependent constraints/views
-- ----------------------------------------------------------------

DROP TABLE IF EXISTS public.cities CASCADE;


-- ----------------------------------------------------------------
-- STEP 3 — Drop views that reference cities
--           (add more view names if STEP 0 reported any)
-- ----------------------------------------------------------------

DROP VIEW IF EXISTS public.vw_order_summary         CASCADE;
DROP VIEW IF EXISTS public.vw_orders_with_cities    CASCADE;
DROP VIEW IF EXISTS public.vw_orders_detail         CASCADE;
DROP VIEW IF EXISTS public.orders_with_location     CASCADE;
DROP VIEW IF EXISTS public.order_summary            CASCADE;


-- ----------------------------------------------------------------
-- STEP 4 — Drop kitchen-stage RPC functions (if any remain)
--           These are unrelated to cities but should be gone
-- ----------------------------------------------------------------

DROP FUNCTION IF EXISTS public.rpc_kitchen_start_preparing(UUID);
DROP FUNCTION IF EXISTS public.rpc_kitchen_mark_ready(UUID);
DROP FUNCTION IF EXISTS public.rpc_waiter_start_preparing(UUID);
DROP FUNCTION IF EXISTS public.rpc_waiter_mark_ready(UUID);


-- ----------------------------------------------------------------
-- STEP 5 — Replace waiter deliver RPC (region-only, no cities)
--           Uses only orders + profiles + order_status_history.
--           Prior status required: waiter_confirmed → delivered.
-- ----------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.rpc_waiter_deliver_order(p_order_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order       orders%ROWTYPE;
  v_actor_id    UUID := auth.uid();
  v_actor_role  TEXT;
BEGIN
  -- Verify caller role
  SELECT role INTO v_actor_role
  FROM   profiles
  WHERE  id = v_actor_id;

  IF v_actor_role NOT IN ('waiter', 'admin') THEN
    RAISE EXCEPTION 'Forbidden: only waiter or admin can deliver orders';
  END IF;

  -- Lock target order
  SELECT * INTO v_order
  FROM   orders
  WHERE  id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found: %', p_order_id;
  END IF;

  -- Only waiter_confirmed orders may be delivered
  IF v_order.status <> 'waiter_confirmed' THEN
    RAISE EXCEPTION
      'Cannot deliver order in status %. Expected waiter_confirmed.', v_order.status;
  END IF;

  -- Advance status
  UPDATE orders
  SET    status       = 'delivered',
         delivered_at = NOW(),
         updated_at   = NOW()
  WHERE  id = p_order_id;

  -- Audit trail
  INSERT INTO order_status_history
         (order_id, old_status, new_status, changed_by, changed_at, note)
  VALUES (p_order_id, 'waiter_confirmed', 'delivered', v_actor_id, NOW(), 'Delivered by waiter');
END;
$$;


-- ----------------------------------------------------------------
-- STEP 6 — Replace waiter confirm RPC (ensure no city refs)
-- ----------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.rpc_waiter_confirm_order(p_order_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order       orders%ROWTYPE;
  v_actor_id    UUID := auth.uid();
  v_actor_role  TEXT;
BEGIN
  SELECT role INTO v_actor_role
  FROM   profiles
  WHERE  id = v_actor_id;

  IF v_actor_role NOT IN ('waiter', 'admin') THEN
    RAISE EXCEPTION 'Forbidden: only waiter or admin can confirm orders';
  END IF;

  SELECT * INTO v_order
  FROM   orders
  WHERE  id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found: %', p_order_id;
  END IF;

  IF v_order.status <> 'submitted' THEN
    RAISE EXCEPTION
      'Cannot confirm order in status %. Expected submitted.', v_order.status;
  END IF;

  UPDATE orders
  SET    status               = 'waiter_confirmed',
         waiter_confirmed_at  = NOW(),
         updated_at           = NOW()
  WHERE  id = p_order_id;

  INSERT INTO order_status_history
         (order_id, old_status, new_status, changed_by, changed_at, note)
  VALUES (p_order_id, 'submitted', 'waiter_confirmed', v_actor_id, NOW(), 'Confirmed by waiter');
END;
$$;


-- ----------------------------------------------------------------
-- STEP 7 — Replace sales cancel & complete-feedback RPCs
--           (safety re-deploy; ensures no city_id usage)
-- ----------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.rpc_sales_cancel_order(
  p_order_id     UUID,
  p_cancel_reason TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order       orders%ROWTYPE;
  v_actor_id    UUID := auth.uid();
  v_actor_role  TEXT;
BEGIN
  SELECT role INTO v_actor_role
  FROM   profiles
  WHERE  id = v_actor_id;

  IF v_actor_role NOT IN ('sales_manager', 'admin') THEN
    RAISE EXCEPTION 'Forbidden: only sales_manager or admin can cancel orders';
  END IF;

  SELECT * INTO v_order
  FROM   orders
  WHERE  id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found: %', p_order_id;
  END IF;

  IF v_order.status <> 'submitted' THEN
    RAISE EXCEPTION
      'Only submitted orders can be cancelled. Current status: %', v_order.status;
  END IF;

  IF p_cancel_reason IS NULL OR TRIM(p_cancel_reason) = '' THEN
    RAISE EXCEPTION 'A cancellation reason is required.';
  END IF;

  UPDATE orders
  SET    status        = 'cancelled',
         cancel_reason = TRIM(p_cancel_reason),
         cancelled_at  = NOW(),
         updated_at    = NOW()
  WHERE  id = p_order_id;

  INSERT INTO order_status_history
         (order_id, old_status, new_status, changed_by, changed_at, note)
  VALUES (p_order_id, 'submitted', 'cancelled', v_actor_id, NOW(),
          'Cancelled: ' || TRIM(p_cancel_reason));
END;
$$;


CREATE OR REPLACE FUNCTION public.rpc_sales_complete_feedback(p_order_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order       orders%ROWTYPE;
  v_actor_id    UUID := auth.uid();
  v_actor_role  TEXT;
BEGIN
  SELECT role INTO v_actor_role
  FROM   profiles
  WHERE  id = v_actor_id;

  IF v_actor_role NOT IN ('sales_manager', 'admin') THEN
    RAISE EXCEPTION 'Forbidden: only sales_manager or admin can complete feedback';
  END IF;

  SELECT * INTO v_order
  FROM   orders
  WHERE  id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found: %', p_order_id;
  END IF;

  IF v_order.status <> 'delivered' THEN
    RAISE EXCEPTION
      'Feedback can only be completed on delivered orders. Current status: %', v_order.status;
  END IF;

  UPDATE orders
  SET    status                = 'feedback_completed',
         feedback_completed_at = NOW(),
         updated_at            = NOW()
  WHERE  id = p_order_id;

  INSERT INTO order_status_history
         (order_id, old_status, new_status, changed_by, changed_at, note)
  VALUES (p_order_id, 'delivered', 'feedback_completed', v_actor_id, NOW(), 'Feedback completed');
END;
$$;


-- ----------------------------------------------------------------
-- STEP 8 — Remove any stale city-related RLS policies
-- ----------------------------------------------------------------

DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM   pg_policies
    WHERE  qual::text  ILIKE '%cities%'
       OR  with_check::text ILIKE '%cities%'
       OR  policyname  ILIKE '%city%'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I',
                   pol.policyname, pol.schemaname, pol.tablename);
    RAISE NOTICE 'Dropped policy: % on %.%', pol.policyname, pol.schemaname, pol.tablename;
  END LOOP;
END;
$$;


-- ----------------------------------------------------------------
-- STEP 9 — Clean up any stale 'preparing' / 'ready' order statuses
--           (leftover from when the kitchen stage existed)
-- ----------------------------------------------------------------

UPDATE public.orders
SET    status     = 'waiter_confirmed',
       updated_at = NOW()
WHERE  status IN ('preparing', 'ready');


-- ----------------------------------------------------------------
-- STEP 10 — Notify PostgREST to reload schema cache
--            Ensures the Supabase API reflects all schema changes
-- ----------------------------------------------------------------

NOTIFY pgrst, 'reload schema';


-- ----------------------------------------------------------------
-- STEP 11 — Final verification
-- ----------------------------------------------------------------

DO $$
DECLARE
  city_col_count INT;
  city_view_count INT;
  city_fn_count   INT;
BEGIN
  -- Check for city_id columns
  SELECT COUNT(*) INTO city_col_count
  FROM   information_schema.columns
  WHERE  column_name = 'city_id';

  -- Check for views referencing cities
  SELECT COUNT(*) INTO city_view_count
  FROM   pg_views
  WHERE  definition ILIKE '%cities%';

  -- Check for functions referencing cities
  SELECT COUNT(*) INTO city_fn_count
  FROM   pg_proc p
  JOIN   pg_namespace n ON n.oid = p.pronamespace
  WHERE  pg_get_functiondef(p.oid) ILIKE '%cities%';

  RAISE NOTICE '=== Final verification ===';
  RAISE NOTICE 'city_id columns remaining: %', city_col_count;
  RAISE NOTICE 'Views referencing cities:  %', city_view_count;
  RAISE NOTICE 'Functions referencing cities: %', city_fn_count;

  IF city_col_count = 0 AND city_view_count = 0 AND city_fn_count = 0 THEN
    RAISE NOTICE '✅  All cities artifacts removed. Schema is clean.';
  ELSE
    RAISE WARNING '⚠️  Some city references remain. Check the NOTICE messages above.';
  END IF;
END;
$$;


-- ================================================================
-- END OF MIGRATION v5
-- ================================================================
--
-- After running this, also verify in Supabase Dashboard:
--   Table Editor → orders → columns (city_id should NOT appear)
--   Functions → no rpc_kitchen_* functions
--
-- Then test Create Order in the browser — no SQL errors should appear.
-- ================================================================
