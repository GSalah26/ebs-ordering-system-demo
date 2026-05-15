// =========================================================
// EBS Ordering - Realtime Helper
// Platform: Netlify
// Path: assets/js/realtime.js
// =========================================================

(function (window) {
  "use strict";

  if (!window.EBSOrdering || !window.EBSOrdering.supabase) {
    console.error("[EBS Ordering] supabase-client.js must be loaded before realtime.js");
    return;
  }

  const supabase = window.EBSOrdering.supabase;
  const activeChannels = new Map();

  function buildChannelKey(name) {
    return `ebs-ordering-${name}`;
  }

  function subscribeToTable({
    channelName,
    table,
    schema = "public",
    event = "*",
    callback = function () {},
    onStatus,
  }) {
    const key = buildChannelKey(channelName);

    if (activeChannels.has(key)) {
      try {
        supabase.removeChannel(activeChannels.get(key));
      } catch (error) {
        console.warn("[EBS Ordering] Failed to remove existing realtime channel:", error);
      }
      activeChannels.delete(key);
    }

    const channel = supabase
      .channel(key)
      .on(
        "postgres_changes",
        {
          event,
          schema,
          table,
        },
        function (payload) {
          try {
            callback(payload);
          } catch (error) {
            console.error("[EBS Ordering] Realtime callback error:", error);
          }
        }
      )
      .subscribe(function (status) {
        if (typeof onStatus === "function") {
          onStatus(status);
        }
      });

    activeChannels.set(key, channel);
    return channel;
  }

  function subscribeToOrders(options = {}) {
    return subscribeToTable({
      channelName: options.channelName || "orders",
      table: options.table || "orders",
      schema: options.schema || "public",
      event: options.event || "*",
      callback: options.callback,
      onStatus: options.onStatus,
    });
  }

  function subscribeToOrderItems(options = {}) {
    return subscribeToTable({
      channelName: options.channelName || "order-items",
      table: "order_items",
      schema: "public",
      event: options.event || "*",
      callback: options.callback,
      onStatus: options.onStatus,
    });
  }

  function subscribeToFeedback(options = {}) {
    return subscribeToTable({
      channelName: options.channelName || "feedback",
      table: "order_item_feedback",
      schema: "public",
      event: options.event || "*",
      callback: options.callback,
      onStatus: options.onStatus,
    });
  }

  function unsubscribe(channelName) {
    const key = buildChannelKey(channelName);
    const channel = activeChannels.get(key);

    if (!channel) return;

    try {
      supabase.removeChannel(channel);
    } catch (error) {
      console.warn("[EBS Ordering] Failed to unsubscribe channel:", error);
    }

    activeChannels.delete(key);
  }

  function unsubscribeAll() {
    activeChannels.forEach(function (channel) {
      try {
        supabase.removeChannel(channel);
      } catch (error) {
        console.warn("[EBS Ordering] Failed to unsubscribe channel:", error);
      }
    });

    activeChannels.clear();
  }

  window.addEventListener("beforeunload", function () {
    unsubscribeAll();
  });

  window.EBSOrdering = window.EBSOrdering || {};
  window.EBSOrdering.realtime = {
    subscribeToOrders,
    subscribeToOrderItems,
    subscribeToFeedback,
    unsubscribe,
    unsubscribeAll,
  };
})(window);