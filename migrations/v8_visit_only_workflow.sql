-- ================================================================
-- EBS Ordering — Migration v8
-- Title:  Visit Only Workflow
-- Date:   2026-05-11
--
-- Adds a second order type (visit_only) that:
--   • has no products
--   • skips the waiter entirely
--   • transitions directly: submitted → feedback_completed
-- ================================================================

-- ── 1. Add order_type column ────────────────────────────────────
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS order_type text NOT NULL DEFAULT 'normal'
    CHECK (order_type IN ('normal', 'visit_only'));

-- ── 2. Add visit_reason column ──────────────────────────────────
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS visit_reason text NULL
    CHECK (visit_reason IN (
      'customer_data', 'marketing_visit', 'complaint',
      'sampling', 'follow_up'
    ) OR visit_reason IS NULL);

-- ── 3. Update status transition validator ───────────────────────
--       Allow:  submitted → feedback_completed  (visit_only only)
--       Block:  submitted → waiter_confirmed    (visit_only only)
CREATE OR REPLACE FUNCTION public.validate_order_status_transition()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.status <> 'submitted' THEN
            RAISE EXCEPTION 'New orders must start with status = submitted.';
        END IF;
        RETURN NEW;
    END IF;

    IF OLD.status = NEW.status THEN
        RETURN NEW;
    END IF;

    -- visit_only: submitted → feedback_completed only
    IF NEW.order_type = 'visit_only' THEN
        IF OLD.status = 'submitted' AND NEW.status = 'feedback_completed' THEN
            RETURN NEW;
        END IF;
        IF OLD.status = 'submitted' AND NEW.status = 'cancelled' THEN
            RETURN NEW;
        END IF;
        RAISE EXCEPTION 'Invalid status transition for visit_only order: % -> %',
            OLD.status, NEW.status;
    END IF;

    -- normal: full workflow
    IF OLD.status = 'submitted'        AND NEW.status IN ('waiter_confirmed', 'cancelled') THEN RETURN NEW; END IF;
    IF OLD.status = 'waiter_confirmed' AND NEW.status = 'delivered'                        THEN RETURN NEW; END IF;
    IF OLD.status = 'delivered'        AND NEW.status = 'feedback_completed'               THEN RETURN NEW; END IF;

    RAISE EXCEPTION 'Invalid status transition: % -> %', OLD.status, NEW.status;
END;
$$;

-- ── 4. Notify PostgREST ─────────────────────────────────────────
NOTIFY pgrst, 'reload schema';
