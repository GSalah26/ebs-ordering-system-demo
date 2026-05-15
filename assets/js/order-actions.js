// =========================================================
// EBS Ordering - Order Actions via Supabase RPC
// Platform: Netlify
// Path: assets/js/order-actions.js
// =========================================================

(function (window) {
  "use strict";

  if (!window.EBSOrdering || !window.EBSOrdering.supabase) {
    console.error("[EBS Ordering] supabase-client.js must be loaded before order-actions.js");
    return;
  }

  const supabase = window.EBSOrdering.supabase;

  async function callRpc(fnName, payload) {
    const { data, error } = await supabase.rpc(fnName, payload);

    if (error) {
      console.error(`[EBS Ordering] ${fnName} error:`, error);
      throw error;
    }

    return data;
  }

  async function waiterConfirmOrder(orderId) {
    if (!orderId) throw new Error("orderId is required.");

    return callRpc("rpc_waiter_confirm_order", {
      p_order_id: orderId,
    });
  }

  async function waiterDeliverOrder(orderId) {
    if (!orderId) throw new Error("orderId is required.");

    return callRpc("rpc_waiter_deliver_order", {
      p_order_id: orderId,
    });
  }

  async function salesCompleteFeedback(orderId) {
    if (!orderId) throw new Error("orderId is required.");

    return callRpc("rpc_sales_complete_feedback", {
      p_order_id: orderId,
    });
  }

  async function salesCancelOrder(orderId, cancelReason) {
    if (!orderId) throw new Error("orderId is required.");

    const reason = String(cancelReason || "").trim();
    if (!reason) {
      throw new Error("cancelReason is required.");
    }

    return callRpc("rpc_sales_cancel_order", {
      p_order_id: orderId,
      p_cancel_reason: reason,
    });
  }

  window.EBSOrdering = window.EBSOrdering || {};
  window.EBSOrdering.orderActions = {
    waiterConfirmOrder,
    waiterDeliverOrder,
    salesCompleteFeedback,
    salesCancelOrder,
  };
})(window);