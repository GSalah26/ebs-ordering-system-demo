// =========================================================
// EBS Ordering - Shared App Logic
// Platform: Netlify
// Path: assets/js/app.js
// =========================================================

(function (window, document) {
  "use strict";

  if (!window.EBSOrdering || !window.EBSOrdering.supabase) {
    console.error("[EBS Ordering] supabase-client.js must be loaded before app.js");
    return;
  }

  const { supabase, auth, constants } = window.EBSOrdering;
  const { Roles, OrderStatuses, FeedbackStatuses, ProductCategories, OrderTypes, VisitReasons } = constants;

  function qs(selector, root = document) {
    return root.querySelector(selector);
  }

  function qsa(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function formatDate(value) {
    if (!value) return "-";
    try {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;
      return new Intl.DateTimeFormat("en-GB", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(date);
    } catch {
      return value;
    }
  }

  function formatDateTime(value) {
    if (!value) return "-";
    try {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;
      return new Intl.DateTimeFormat("en-GB", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    } catch {
      return value;
    }
  }

  /**
   * Format the elapsed time between two timestamps.
   * If endTs is null/undefined the order is still in progress.
   * Returns strings like "1h 23m", "45m", "1h 23m ⏳" (in-progress).
   */
  function formatDuration(startTs, endTs) {
    if (!startTs) return "-";
    const start = new Date(startTs);
    if (Number.isNaN(start.getTime())) return "-";

    const finished = endTs ? new Date(endTs) : null;
    const isFinished = finished && !Number.isNaN(finished.getTime());

    const refMs = isFinished ? finished.getTime() : Date.now();
    const diffMs = refMs - start.getTime();
    if (diffMs < 0) return "-";

    const totalMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    const label = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

    return isFinished ? label : `${label} ⏳`;
  }

  function statusToBadgeClass(status) {
    switch (status) {
      case OrderStatuses.SUBMITTED:
        return "badge badge--submitted";
      case OrderStatuses.WAITER_CONFIRMED:
        return "badge badge--waiter-confirmed";
      case OrderStatuses.DELIVERED:
        return "badge badge--delivered";
      case OrderStatuses.FEEDBACK_COMPLETED:
        return "badge badge--feedback-completed";
      case OrderStatuses.CANCELLED:
        return "badge badge--cancelled";
      default:
        return "badge";
    }
  }

  function statusToLabel(status) {
    switch (status) {
      case OrderStatuses.SUBMITTED:
        return "Submitted";
      case OrderStatuses.WAITER_CONFIRMED:
        return "Waiter Confirmed";
      case OrderStatuses.DELIVERED:
        return "Delivered";
      case OrderStatuses.FEEDBACK_COMPLETED:
        return "Feedback Completed";
      case OrderStatuses.CANCELLED:
        return "Cancelled";
      default:
        return status || "-";
    }
  }

  function feedbackToLabel(status) {
    switch (status) {
      case FeedbackStatuses.LIKED:
        return "Liked";
      case FeedbackStatuses.NOT_LIKED:
        return "Not Liked";
      case FeedbackStatuses.NEUTRAL:
        return "Neutral";
      case FeedbackStatuses.NO_FEEDBACK:
        return "No Feedback";
      default:
        return status || "-";
    }
  }

  function orderTypeToLabel(orderType) {
    switch (orderType) {
      case OrderTypes.NORMAL:     return "Normal";
      case OrderTypes.VISIT_ONLY: return "Visit Only";
      default: return orderType || "-";
    }
  }

  function visitReasonToLabel(reason) {
    switch (reason) {
      case VisitReasons.CUSTOMER_DATA:   return "Customer Data";
      case VisitReasons.MARKETING_VISIT: return "Marketing Visit";
      case VisitReasons.COMPLAINT:       return "Complaint";
      case VisitReasons.SAMPLING:        return "Sampling";
      case VisitReasons.FOLLOW_UP:       return "Follow Up";
      default: return reason || "-";
    }
  }

  function categoryToLabel(categoryCode) {
    switch (categoryCode) {
      case ProductCategories.GRACE:
        return "Grace";
      case ProductCategories.RAW_MATERIAL:
        return "Raw Material";
      default:
        return categoryCode || "-";
    }
  }

  function roleToLabel(role) {
    switch (role) {
      case Roles.ADMIN:
        return "Admin";
      case Roles.SALES_MANAGER:
        return "Sales Manager";
      case Roles.WAITER:
        return "Waiter";
      default:
        return role || "-";
    }
  }

  function roleToShortLabel(role) {
    switch (role) {
      case Roles.ADMIN:
        return "ADMIN";
      case Roles.SALES_MANAGER:
        return "SALES";
      case Roles.WAITER:
        return "WTR";
      default:
        return "USR";
    }
  }

  function getInitials(fullName) {
    const parts = String(fullName || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (!parts.length) return "US";

    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }

    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }

  function showElement(element) {
    if (element) element.classList.remove("hidden");
  }

  function hideElement(element) {
    if (element) element.classList.add("hidden");
  }

  function setText(selectorOrElement, value) {
    const element =
      typeof selectorOrElement === "string"
        ? qs(selectorOrElement)
        : selectorOrElement;

    if (element) {
      element.textContent = value ?? "";
    }
  }

  function setHtml(selectorOrElement, value) {
    const element =
      typeof selectorOrElement === "string"
        ? qs(selectorOrElement)
        : selectorOrElement;

    if (element) {
      element.innerHTML = value ?? "";
    }
  }

  function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  function redirect(path) {
    window.location.href = path;
  }

  async function logout() {
    const { error } = await auth.signOut();
    if (error) {
      console.error("[EBS Ordering] Logout error:", error);
      return;
    }
    redirect("/login.html");
  }

  function wireLogoutButtons() {
    qsa("[data-logout]").forEach((button) => {
      button.addEventListener("click", async function () {
        await logout();
      });
    });
  }

  function wireSidebarActiveState() {
    const currentPath = window.location.pathname.toLowerCase();

    qsa(".page-nav__link").forEach((link) => {
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (!href) return;

      link.classList.remove("is-active");

      if (currentPath === href || (href !== "/" && currentPath.endsWith(href))) {
        link.classList.add("is-active");
      }
    });
  }

  function getPageGreeting(profile) {
    const name = profile?.full_name || "User";
    return `Welcome back, ${name}! 👋`;
  }

  function getPageSubtitleByRole(role) {
    switch (role) {
      case Roles.ADMIN:
        return "Monitor branches, products, users and order workflow from one place.";
      case Roles.SALES_MANAGER:
        return "Create new orders and track your customer requests in real time.";
      case Roles.WAITER:
        return "Confirm incoming orders and manage delivery-ready workflow smoothly.";
      default:
        return "Manage daily bakery operations through EBS Ordering.";
    }
  }

  function getSidebarLogoHtml() {
    return `
      <img
        src="/assets/images/ebs-logo.jpg"
        alt="Egypt Bakery Stores"
        onerror="this.style.display='none';this.parentNode.innerHTML='EBS';"
      />
    `;
  }

  function getTopbarClockHtml() {
    const now = new Date();
    const dateText = new Intl.DateTimeFormat("en-GB", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(now);

    const timeText = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(now);

    return `
      <div class="topbar-clock-widget">
        <div class="topbar-clock-widget__icon">📅</div>
        <div>
          <div class="topbar-clock-widget__date">${escapeHtml(dateText)}</div>
          <div class="topbar-clock-widget__time">${escapeHtml(timeText)}</div>
        </div>
      </div>
    `;
  }

  function buildTopbarUserHtml(profile) {
    const fullName = escapeHtml(profile?.full_name || "Unknown User");
    const role = escapeHtml(roleToLabel(profile?.role));
    const initials = escapeHtml(getInitials(profile?.full_name || "User"));

    return `
      <div class="topbar-user-row">
        ${getTopbarClockHtml()}

        <div class="topbar-icon-group">
          <div class="auth-toolbar-icon" title="Search">🔍</div>
          <div class="auth-toolbar-icon" title="Notifications">🔔</div>
        </div>

        <div class="topbar-user-card">
          <div class="auth-avatar topbar-user-avatar" style="background:linear-gradient(135deg,#1b56c6,#0d2d6c);">${initials}</div>
          <div class="topbar-user-info">
            <div class="topbar-user-name">${fullName}</div>
            <div class="topbar-user-role">${role}</div>
          </div>
          <button type="button" class="btn btn--secondary btn--sm topbar-logout-btn" data-logout>
            Logout
          </button>
        </div>
      </div>
    `;
  }

  function renderTopbarUser(profile) {
    const host = byId("topbarUser");
    if (!host) return;

    setHtml(host, buildTopbarUserHtml(profile));
    wireLogoutButtons();
  }

  function getNavigationByRole(role) {
    const sections = [];

    if (role === Roles.ADMIN) {
      sections.push({
        title: "Admin",
        items: [
          { href: "/admin/dashboard.html", label: "Dashboard", icon: "🏠" },
          { href: "/admin/products.html", label: "Products", icon: "📦" },
          { href: "/admin/regions.html", label: "Regions", icon: "🗺️" },
          { href: "/admin/users.html", label: "Users & Roles", icon: "👥" },
          { href: "/admin/orders-monitoring.html", label: "Orders Monitoring", icon: "🧾" },
          { href: "/admin/reports.html", label: "Reports", icon: "📊" },
        ],
      });
    }

    if (role === Roles.SALES_MANAGER) {
      sections.push({
        title: "Sales",
        items: [
          { href: "/sales/create-order.html", label: "Create Order", icon: "➕" },
          { href: "/sales/my-orders.html", label: "My Orders", icon: "📋" },
        ],
      });
    }

    if (role === Roles.WAITER) {
      sections.push({
        title: "Waiter",
        items: [
          { href: "/waiter/new-orders.html", label: "New Orders", icon: "🛎️" },
          { href: "/waiter/ready-to-deliver.html", label: "Ready to Deliver", icon: "✅" },
        ],
      });
    }

    return sections;
  }

  function buildSidebar(profile) {
    const role = profile?.role;
    const fullName = escapeHtml(profile?.full_name || "Unknown User");
    const roleLabel = escapeHtml(roleToLabel(role));
    const roleShort = escapeHtml(roleToShortLabel(role));
    const initials = escapeHtml(getInitials(profile?.full_name || "User"));
    const salespersonCode = escapeHtml(profile?.salesperson_code || roleShort);
    const sections = getNavigationByRole(role);

    return `
      <div class="page-sidebar__brand">
        <div class="page-sidebar__logo">
          ${getSidebarLogoHtml()}
        </div>

        <div class="page-sidebar__brand-text">
          <h1>EBS Ordering</h1>
          <p>${roleLabel}</p>
        </div>
      </div>

      <nav class="page-nav">
        ${sections
          .map(
            (section) => `
          <div class="page-nav__section-title">${escapeHtml(section.title)}</div>
          ${section.items
            .map(
              (item) => `
            <a class="page-nav__link" href="${item.href}">
              <span style="width:18px;text-align:center;">${item.icon}</span>
              <span>${escapeHtml(item.label)}</span>
            </a>
          `
            )
            .join("")}
        `
          )
          .join("")}
      </nav>

      <div class="page-sidebar__footer">
        <div class="page-sidebar__user">
          <div class="auth-avatar" style="background:rgba(255,255,255,.14);border-radius:16px;">${initials}</div>
          <div class="page-sidebar__user-meta">
            <strong>${fullName}</strong>
            <span>${roleLabel} · ${salespersonCode}</span>
          </div>
        </div>

        <button type="button" class="btn btn--ghost btn--block" data-logout>
          Sign Out
        </button>
      </div>
    `;
  }

  function renderSidebar(profile) {
    const host = byId("appSidebar");
    if (!host) return;

    setHtml(host, buildSidebar(profile));
    wireSidebarActiveState();
    wireLogoutButtons();

    const toggleBtn = byId("sidebarToggleBtn");
    const overlay = byId("sidebarOverlay");
    if (toggleBtn && overlay) {
      function openSidebar() {
        host.classList.add("is-open");
        overlay.classList.add("is-open");
        document.body.style.overflow = "hidden";
      }
      function closeSidebar() {
        host.classList.remove("is-open");
        overlay.classList.remove("is-open");
        document.body.style.overflow = "";
      }
      toggleBtn.addEventListener("click", openSidebar);
      overlay.addEventListener("click", closeSidebar);
    }
  }

  async function initProtectedPage(options = {}) {
    const authResult = await auth.requireAuth({
      roles: options.roles || [],
      redirectTo: "/login.html",
      unauthorizedRedirect: "/index.html",
    });

    if (!authResult) return null;

    const { profile, session } = authResult;

    renderSidebar(profile);
    renderTopbarUser(profile);

    setText("#pageUserName", profile.full_name || "");
    setText("#pageUserRole", roleToLabel(profile.role));
    setText("#pageSalespersonCode", profile.salesperson_code || "-");

    document.body.setAttribute("data-role", profile.role);

    if (!options.keepExistingPageTitle) {
      const titleElement = byId("pageTitle");
      const subtitleElement = byId("pageSubtitle");

      if (titleElement && !titleElement.textContent.trim()) {
        titleElement.textContent = getPageGreeting(profile);
      }

      if (subtitleElement && !subtitleElement.textContent.trim()) {
        subtitleElement.textContent = getPageSubtitleByRole(profile.role);
      }
    }

    return { profile, session };
  }

  function setPageTitle(title, subtitle = "") {
    setText("#pageTitle", title);
    setText("#pageSubtitle", subtitle);
    document.title = title ? `EBS Ordering | ${title}` : "EBS Ordering";
  }

  /**
   * Render an empty-state block.
   *
   * Simple usage:   renderEmptyState("No orders found.")
   * Rich usage:     renderEmptyState("No orders found.", {
   *                   icon: "📋",
   *                   subtitle: "Create your first order to get started.",
   *                   ctaLabel: "Create Order",
   *                   ctaHref: "/sales/create-order.html"
   *                 })
   */
  function renderEmptyState(message = "No data found.", options = {}) {
    const hasOptions =
      options &&
      typeof options === "object" &&
      (options.icon || options.subtitle || options.ctaLabel);

    if (!hasOptions) {
      return `
        <div class="empty-state">
          <div class="empty-state__icon">📭</div>
          <div class="empty-state__title">${escapeHtml(message)}</div>
        </div>
      `;
    }

    const icon      = options.icon     || "📭";
    const subtitle  = options.subtitle || "";
    const ctaLabel  = options.ctaLabel || "";
    const ctaHref   = options.ctaHref  || "#";

    return `
      <div class="empty-state">
        <div class="empty-state__icon">${icon}</div>
        <div class="empty-state__title">${escapeHtml(message)}</div>
        ${subtitle ? `<p class="empty-state__subtitle">${escapeHtml(subtitle)}</p>` : ""}
        ${ctaLabel ? `<a href="${ctaHref}" class="btn btn--primary btn--sm" style="margin-top:14px;">${escapeHtml(ctaLabel)}</a>` : ""}
      </div>
    `;
  }

  // ── Loading Skeleton Helpers ──────────────────────────

  /**
   * Table skeleton while data loads.
   * @param {number} rows  — placeholder row count (default 5)
   * @param {number} cols  — placeholder column count (default 5)
   */
  function renderTableSkeleton(rows = 5, cols = 5) {
    const headerCells = Array.from({ length: cols }, () => `<th><div class="skeleton skeleton--text"></div></th>`).join("");
    const bodyRows = Array.from({ length: rows }, () => {
      const cells = Array.from({ length: cols }, () => `<td><div class="skeleton skeleton--text"></div></td>`).join("");
      return `<tr>${cells}</tr>`;
    }).join("");

    return `
      <div class="table-wrap">
        <table class="table">
          <thead><tr>${headerCells}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
    `;
  }

  /**
   * KPI card skeleton while data loads.
   * @param {number} count — number of KPI cards (default 4)
   */
  function renderKpiSkeleton(count = 4) {
    const cards = Array.from({ length: count }, () => `
      <div class="kpi-card">
        <div class="skeleton skeleton--text" style="width:60%;margin-bottom:12px;"></div>
        <div class="skeleton skeleton--text" style="width:40%;height:2rem;margin-bottom:10px;"></div>
        <div class="skeleton skeleton--text" style="width:70%;"></div>
      </div>
    `).join("");

    return `<section class="kpi-grid">${cards}</section>`;
  }

  /**
   * Generic card body skeleton.
   */
  function renderCardSkeleton() {
    return `
      <div class="section-stack">
        <div class="skeleton skeleton--text" style="width:35%;height:1.4rem;"></div>
        <div class="skeleton skeleton--text" style="width:60%;"></div>
        <div class="skeleton skeleton--text" style="width:100%;height:8rem;margin-top:8px;"></div>
      </div>
    `;
  }

  // ── Frontend Validation Utilities ─────────────────────
  const validate = Object.freeze({
    /** True if value is non-empty after trim */
    required(val) {
      return typeof val === "string" ? val.trim().length > 0 : val != null;
    },

    /** Basic email pattern check */
    email(val) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val ?? "").trim());
    },

    /** Loose phone: digits, spaces, +, -, parentheses; 7–20 chars */
    phone(val) {
      return /^[+\d\s\-().]{7,20}$/.test(String(val ?? "").trim());
    },

    /** Positive finite integer or decimal */
    qty(val) {
      const n = Number(val);
      return Number.isFinite(n) && n > 0;
    },

    /** Max character length after trim */
    maxLength(val, max) {
      return String(val ?? "").trim().length <= max;
    },

    /** Collect and trim all text/email/tel inputs inside a form element */
    trimForm(formEl) {
      if (!formEl) return;
      Array.from(formEl.querySelectorAll("input[type=text], input[type=email], input[type=tel], textarea"))
        .forEach((el) => { el.value = el.value.trim(); });
    },
  });

  function renderStatusBadge(status) {
    return `<span class="${statusToBadgeClass(status)}">${escapeHtml(
      statusToLabel(status)
    )}</span>`;
  }

  function buildAppShell({ title = "", subtitle = "" } = {}) {
    return `
      <div class="page-shell">
        <aside id="appSidebar" class="page-sidebar"></aside>

        <div class="page-main">
          <header class="page-topbar">
            <div class="page-topbar__row">
              <button id="sidebarToggleBtn" class="sidebar-toggle-btn" aria-label="Open navigation">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <line x1="3" y1="12" x2="21" y2="12"/>
                  <line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              </button>

              <div class="page-topbar__title">
                <h1 id="pageTitle">${escapeHtml(title)}</h1>
                <p id="pageSubtitle">${escapeHtml(subtitle)}</p>
              </div>

              <div class="page-topbar__actions">
                <div id="topbarUser"></div>
              </div>
            </div>
          </header>

          <main class="page-content">
            <div class="page-container">
              <div id="pageBody"></div>
            </div>
          </main>
        </div>
      </div>
      <div id="sidebarOverlay" class="sidebar-overlay"></div>
    `;
  }

  async function fetchRegions() {
    const { data, error } = await supabase
      .from("regions")
      .select("id, name")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) {
      console.error("[EBS Ordering] fetchRegions error:", error);
      return [];
    }

    return data || [];
  }

  async function fetchCategories() {
    const { data, error } = await supabase
      .from("categories")
      .select("id, code, name")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("[EBS Ordering] fetchCategories error:", error);
      return [];
    }

    return data || [];
  }

  async function fetchSubcategoriesByCategory(categoryCode) {
    if (!categoryCode) return [];

    const { data, error } = await supabase
      .from("subcategories")
      .select("id, name, category_id, categories!inner(code)")
      .eq("is_active", true)
      .eq("categories.code", categoryCode)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("[EBS Ordering] fetchSubcategoriesByCategory error:", error);
      return [];
    }

    return data || [];
  }

  async function fetchProductsByCategory(categoryCode) {
    if (!categoryCode) return [];

    const { data, error } = await supabase
      .from("products")
      .select(`
        id,
        name,
        unit,
        is_active,
        sort_order,
        category_id,
        subcategory_id,
        categories!inner(code, name),
        subcategories(id, name)
      `)
      .eq("is_active", true)
      .eq("categories.code", categoryCode)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error) {
      console.error("[EBS Ordering] fetchProductsByCategory error:", error);
      return [];
    }

    return data || [];
  }

  async function fetchMyOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select(`
        id,
        order_no,
        table_no,
        client_name,
        phone_no,
        company_name,
        job_title,
        status,
        order_type,
        visit_reason,
        created_at,
        delivered_at,
        feedback_completed_at,
        event_date,
        salesperson_code,
        regions(id, name)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[EBS Ordering] fetchMyOrders error:", error);
      return [];
    }

    return data || [];
  }

  async function fetchOrdersByStatuses(statuses = [], options = {}) {
    let query = supabase
      .from("orders")
      .select(`
        id,
        order_no,
        table_no,
        client_name,
        status,
        order_type,
        visit_reason,
        created_at,
        waiter_confirmed_at,
        event_date,
        salesperson_code,
        regions(id, name),
        order_items(
          id,
          qty,
          unit,
          products(id, name)
        )
      `)
      .order("created_at", { ascending: false });

    if (Array.isArray(statuses) && statuses.length > 0) {
      query = query.in("status", statuses);
    }

    // Waiter pages must never see visit_only orders
    if (options.normalOnly) {
      query = query.eq("order_type", OrderTypes.NORMAL);
    }

    const { data, error } = await query;

    if (error) {
      console.error("[EBS Ordering] fetchOrdersByStatuses error:", error);
      return [];
    }

    return data || [];
  }

  async function fetchOrderDetails(orderId) {
    if (!orderId) return null;

    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        regions(id, name),
        order_items(
          id,
          qty,
          unit,
          product_id,
          products(
            id,
            name,
            unit,
            categories(id, code, name),
            subcategories(id, name)
          )
        ),
        order_status_history(
          id,
          old_status,
          new_status,
          changed_at,
          note
        )
      `)
      .eq("id", orderId)
      .single();

    if (error) {
      console.error("[EBS Ordering] fetchOrderDetails error:", error);
      return null;
    }

    return data;
  }

  async function createOrder(orderPayload, itemsPayload) {
    const profile = await auth.getCurrentProfile();
    if (!profile) {
      throw new Error("Authenticated profile is required.");
    }

    const orderInsert = {
      sales_manager_id: profile.id,
      salesperson_code: profile.salesperson_code || "",
      table_no: orderPayload.table_no,
      client_name: orderPayload.client_name,
      phone_no: orderPayload.phone_no,
      email: orderPayload.email || null,
      company_name: orderPayload.company_name,
      job_title: orderPayload.job_title,
      note: orderPayload.note || null,
      region_id: orderPayload.region_id,
      event_date: orderPayload.event_date,
      status: OrderStatuses.SUBMITTED,
      created_by: profile.id,
    };

    const { data: createdOrder, error: orderError } = await supabase
      .from("orders")
      .insert(orderInsert)
      .select("id, order_no, status")
      .single();

    if (orderError) {
      throw orderError;
    }

    const itemsToInsert = itemsPayload.map((item) => ({
      order_id: createdOrder.id,
      product_id: item.product_id,
      qty: Number(item.qty),
      unit: item.unit,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(itemsToInsert);

    if (itemsError) {
      throw itemsError;
    }

    return createdOrder;
  }

  /**
   * Create a visit-only order (no products).
   * Immediately advances status to feedback_completed in the same call chain.
   */
  async function createVisitOrder(orderPayload) {
    const profile = await auth.getCurrentProfile();
    if (!profile) {
      throw new Error("Authenticated profile is required.");
    }

    const orderInsert = {
      sales_manager_id: profile.id,
      salesperson_code:  profile.salesperson_code || "",
      table_no:    orderPayload.table_no,
      client_name: orderPayload.client_name,
      phone_no:    orderPayload.phone_no,
      email:       orderPayload.email || null,
      company_name: orderPayload.company_name,
      job_title:   orderPayload.job_title,
      note:        orderPayload.note || null,
      region_id:   orderPayload.region_id,
      event_date:  orderPayload.event_date,
      order_type:  OrderTypes.VISIT_ONLY,
      visit_reason: orderPayload.visit_reason || null,
      status:       OrderStatuses.SUBMITTED,
      created_by:  profile.id,
    };

    const { data: createdOrder, error: orderError } = await supabase
      .from("orders")
      .insert(orderInsert)
      .select("id, order_no, status")
      .single();

    if (orderError) throw orderError;

    // Immediately complete — no waiter or delivery step
    const { error: completeError } = await supabase
      .from("orders")
      .update({
        status:               OrderStatuses.FEEDBACK_COMPLETED,
        feedback_completed_at: new Date().toISOString(),
        feedback_created_by:  profile.id,
        updated_at:           new Date().toISOString(),
      })
      .eq("id", createdOrder.id);

    if (completeError) throw completeError;

    return { ...createdOrder, status: OrderStatuses.FEEDBACK_COMPLETED };
  }

  async function updateOrder(orderId, orderPayload, itemsPayload) {
    if (!orderId) throw new Error("orderId is required.");

    const orderUpdate = {
      table_no: orderPayload.table_no,
      client_name: orderPayload.client_name,
      phone_no: orderPayload.phone_no,
      email: orderPayload.email || null,
      company_name: orderPayload.company_name,
      job_title: orderPayload.job_title,
      note: orderPayload.note || null,
      region_id: orderPayload.region_id,
    };

    const { error: orderError } = await supabase
      .from("orders")
      .update(orderUpdate)
      .eq("id", orderId);

    if (orderError) {
      throw orderError;
    }

    // Replace all order items
    const { error: deleteError } = await supabase
      .from("order_items")
      .delete()
      .eq("order_id", orderId);

    if (deleteError) {
      throw deleteError;
    }

    const itemsToInsert = itemsPayload.map((item) => ({
      order_id: orderId,
      product_id: item.product_id,
      qty: Number(item.qty),
      unit: item.unit,
    }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(itemsToInsert);

    if (itemsError) {
      throw itemsError;
    }

    return true;
  }

  async function updateOrderStatus(orderId, patch = {}) {
    if (!orderId) throw new Error("orderId is required.");

    const currentUser = await auth.getCurrentUser();

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, role")
      .eq("id", currentUser?.id || "")
      .single();

    if (!profile) {
      throw new Error("Authenticated profile not found.");
    }

    const payload = { ...patch };

    if (payload.status === OrderStatuses.WAITER_CONFIRMED) {
      payload.waiter_confirmed_by = profile.id;
    }

    if (payload.status === OrderStatuses.DELIVERED) {
      payload.delivered_by = profile.id;
    }

    if (payload.status === OrderStatuses.FEEDBACK_COMPLETED) {
      payload.feedback_created_by = profile.id;
    }

    if (payload.status === OrderStatuses.CANCELLED) {
      payload.cancelled_by = profile.id;
    }

    const { data, error } = await supabase
      .from("orders")
      .update(payload)
      .eq("id", orderId)
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async function saveFeedback(orderId, feedbackRows = []) {
    const profile = await auth.getCurrentProfile();
    if (!profile) {
      throw new Error("Authenticated profile is required.");
    }

    const rows = feedbackRows.map((item) => ({
      order_id: orderId,
      order_item_id: item.order_item_id,
      product_id: item.product_id,
      feedback_status: item.feedback_status,
      feedback_note: item.feedback_note || null,
      created_by: profile.id,
    }));

    const { error } = await supabase
      .from("order_item_feedback")
      .upsert(rows, { onConflict: "order_item_id" });

    if (error) {
      throw error;
    }

    if (
      window.EBSOrdering.orderActions &&
      typeof window.EBSOrdering.orderActions.salesCompleteFeedback === "function"
    ) {
      await window.EBSOrdering.orderActions.salesCompleteFeedback(orderId);
    } else {
      await updateOrderStatus(orderId, {
        status: OrderStatuses.FEEDBACK_COMPLETED,
      });
    }

    return true;
  }

  function renderOrderItemsSummary(orderItems = []) {
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return "-";
    }

    return orderItems
      .map((item) => {
        const productName = item.products?.name || "Item";
        return `${productName} (${item.qty} ${item.unit})`;
      })
      .join(", ");
  }

  window.EBSOrdering = window.EBSOrdering || {};
  window.EBSOrdering.ui = {
    qs,
    qsa,
    byId,
    escapeHtml,
    showElement,
    hideElement,
    setText,
    setHtml,
    getQueryParam,
    redirect,
    setPageTitle,
    renderEmptyState,
    renderStatusBadge,
    statusToLabel,
    feedbackToLabel,
    categoryToLabel,
    orderTypeToLabel,
    visitReasonToLabel,
    roleToLabel,
    formatDate,
    formatDateTime,
    formatDuration,
    buildAppShell,
    renderOrderItemsSummary,
    renderTableSkeleton,
    renderKpiSkeleton,
    renderCardSkeleton,
    validate,
  };

  window.EBSOrdering.app = {
    initProtectedPage,
    logout,
    fetchRegions,
    fetchCategories,
    fetchSubcategoriesByCategory,
    fetchProductsByCategory,
    fetchMyOrders,
    fetchOrdersByStatuses,
    fetchOrderDetails,
    createOrder,
    createVisitOrder,
    updateOrder,
    updateOrderStatus,
    saveFeedback,
  };
})(window, document);