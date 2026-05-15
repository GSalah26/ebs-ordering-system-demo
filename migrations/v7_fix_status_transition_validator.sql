-- ================================================================
-- EBS Ordering — Migration v7
-- Title:  Fix order status transition validator
-- Date:   2026-05-11
--
-- The validate_order_status_transition() trigger function still
-- enforced the old kitchen-stage flow:
--   waiter_confirmed → preparing → ready → delivered
--
-- Kitchen stages have been removed. The correct flow is now:
--   submitted → waiter_confirmed | cancelled
--   waiter_confirmed → delivered
--   delivered → feedback_completed
--
-- Applied automatically via Supabase MCP on 2026-05-11.
-- ================================================================

CREATE OR REPLACE FUNCTION public.validate_order_status_transition()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    -- INSERT: new orders must always start as submitted
    IF TG_OP = 'INSERT' THEN
        IF NEW.status <> 'submitted' THEN
            RAISE EXCEPTION 'New orders must start with status = submitted.';
        END IF;
        RETURN NEW;
    END IF;

    -- UPDATE: no-op if status unchanged
    IF OLD.status = NEW.status THEN
        RETURN NEW;
    END IF;

    -- Allowed transitions (kitchen stages removed)
    IF OLD.status = 'submitted'        AND NEW.status IN ('waiter_confirmed', 'cancelled') THEN RETURN NEW; END IF;
    IF OLD.status = 'waiter_confirmed' AND NEW.status = 'delivered'          THEN RETURN NEW; END IF;
    IF OLD.status = 'delivered'        AND NEW.status = 'feedback_completed' THEN RETURN NEW; END IF;

    RAISE EXCEPTION 'Invalid status transition: % -> %', OLD.status, NEW.status;
END;
$$;

-- Notify PostgREST to reload schema cache
NOTIFY pgrst, 'reload schema';
