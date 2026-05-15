// =========================================================
// EBS Ordering - Toast Notification System
// Platform: Netlify
// Path: assets/js/toast.js
// =========================================================

(function (window) {
  "use strict";

  // ── Inject styles once ─────────────────────────────────
  (function injectStyles() {
    if (document.getElementById("ebs-toast-styles")) return;
    const style = document.createElement("style");
    style.id = "ebs-toast-styles";
    style.textContent = `
      #ebs-toast-container {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 99999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        pointer-events: none;
        max-width: 380px;
        width: calc(100% - 48px);
      }

      .ebs-toast {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 13px 16px;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0,0,0,.18);
        font-size: 0.875rem;
        font-family: inherit;
        line-height: 1.45;
        color: #fff;
        pointer-events: all;
        cursor: default;
        opacity: 0;
        transform: translateX(32px);
        transition: opacity .25s ease, transform .25s ease;
        will-change: opacity, transform;
        word-break: break-word;
      }

      .ebs-toast--visible {
        opacity: 1;
        transform: translateX(0);
      }

      .ebs-toast--success { background: #1a7f5c; }
      .ebs-toast--error   { background: #c0392b; }
      .ebs-toast--warning { background: #b45309; }
      .ebs-toast--info    { background: #1b56c6; }

      .ebs-toast__icon {
        font-size: 1.1rem;
        flex-shrink: 0;
        line-height: 1.3;
      }

      .ebs-toast__body {
        flex: 1;
        min-width: 0;
      }

      .ebs-toast__title {
        font-weight: 700;
        margin-bottom: 2px;
      }

      .ebs-toast__message {
        opacity: .92;
      }

      .ebs-toast__close {
        flex-shrink: 0;
        background: none;
        border: none;
        color: rgba(255,255,255,.75);
        font-size: 1.2rem;
        line-height: 1;
        cursor: pointer;
        padding: 0 2px;
        margin-left: 4px;
        transition: color .15s;
        font-family: inherit;
      }

      .ebs-toast__close:hover {
        color: #fff;
      }

      @media (max-width: 480px) {
        #ebs-toast-container {
          bottom: 16px;
          right: 12px;
          left: 12px;
          width: auto;
        }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  })();

  // ── Helpers ────────────────────────────────────────────
  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function getContainer() {
    let container = document.getElementById("ebs-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "ebs-toast-container";
      document.body.appendChild(container);
    }
    return container;
  }

  // ── Core show function ─────────────────────────────────
  const ICONS = {
    success: "✅",
    error:   "❌",
    warning: "⚠️",
    info:    "ℹ️",
  };

  const TITLES = {
    success: "Success",
    error:   "Error",
    warning: "Warning",
    info:    "Info",
  };

  /**
   * Show a toast notification.
   *
   * @param {string} message   — body text
   * @param {string} type      — "success" | "error" | "warning" | "info"
   * @param {object} [options]
   *   @param {number}  options.duration  — ms before auto-dismiss (0 = sticky). Default 4000.
   *   @param {string}  options.title     — override default title
   * @returns {{ dismiss: Function }}
   */
  function show(message, type = "info", options = {}) {
    const duration = typeof options === "number" ? options : (options.duration ?? 4000);
    const title    = (typeof options === "object" && options.title) ? options.title : TITLES[type] || "";
    const icon     = ICONS[type] || "ℹ️";

    const container = getContainer();
    const toast = document.createElement("div");
    toast.className = `ebs-toast ebs-toast--${type}`;
    toast.setAttribute("role", "alert");
    toast.setAttribute("aria-live", "assertive");

    toast.innerHTML = `
      <span class="ebs-toast__icon" aria-hidden="true">${icon}</span>
      <div class="ebs-toast__body">
        ${title ? `<div class="ebs-toast__title">${escapeHtml(title)}</div>` : ""}
        <div class="ebs-toast__message">${escapeHtml(message)}</div>
      </div>
      <button class="ebs-toast__close" aria-label="Dismiss notification">×</button>
    `;

    container.appendChild(toast);

    // Animate in on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.classList.add("ebs-toast--visible");
      });
    });

    function dismiss() {
      toast.classList.remove("ebs-toast--visible");
      toast.addEventListener(
        "transitionend",
        () => { if (toast.parentNode) toast.remove(); },
        { once: true }
      );
      // Fallback in case transitionend doesn't fire
      setTimeout(() => { if (toast.parentNode) toast.remove(); }, 400);
    }

    toast.querySelector(".ebs-toast__close").addEventListener("click", dismiss);

    let timer = null;
    if (duration > 0) {
      timer = setTimeout(dismiss, duration);
    }

    // Pause auto-dismiss on hover
    toast.addEventListener("mouseenter", () => {
      if (timer) clearTimeout(timer);
    });
    toast.addEventListener("mouseleave", () => {
      if (duration > 0) timer = setTimeout(dismiss, duration);
    });

    return { dismiss };
  }

  // ── Convenience wrappers ───────────────────────────────
  function success(message, options = {}) { return show(message, "success", options); }
  function error(message, options = {})   { return show(message, "error",   options); }
  function warning(message, options = {}) { return show(message, "warning", options); }
  function info(message, options = {})    { return show(message, "info",    options); }

  // ── Dismiss all ────────────────────────────────────────
  function dismissAll() {
    const container = document.getElementById("ebs-toast-container");
    if (!container) return;
    Array.from(container.children).forEach((el) => {
      el.classList.remove("ebs-toast--visible");
      setTimeout(() => { if (el.parentNode) el.remove(); }, 300);
    });
  }

  // ── Export ─────────────────────────────────────────────
  window.EBSOrdering = window.EBSOrdering || {};
  window.EBSOrdering.toast = { show, success, error, warning, info, dismissAll };

})(window);
