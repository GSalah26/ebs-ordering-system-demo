-- ================================================================
-- EBS Ordering — Migration v6
-- Title:  Drop city validation trigger & function
-- Date:   2026-05-11
--
-- Root cause of "relation public.cities does not exist" error:
--   trigger trg_orders_validate_city_region fires on every INSERT
--   to orders and calls validate_order_city_region() which queries
--   public.cities — that table no longer exists.
--
-- The cities table, city_id column, and all views were already
-- removed by prior migrations. This migration removes the last
-- remaining artifact: the trigger + trigger function.
--
-- Applied automatically via Supabase MCP on 2026-05-11.
-- ================================================================

-- 1. Drop the trigger first (depends on the function)
DROP TRIGGER IF EXISTS trg_orders_validate_city_region ON public.orders;

-- 2. Drop the function
DROP FUNCTION IF EXISTS public.validate_order_city_region();

-- 3. Notify PostgREST to reload schema cache
NOTIFY pgrst, 'reload schema';
