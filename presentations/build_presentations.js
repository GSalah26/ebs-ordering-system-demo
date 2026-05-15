"use strict";
const pptxgen = require("pptxgenjs");

// ─── PALETTE ───────────────────────────────────────────────────────────────
const C = {
  NAVY:       "0d2d6c",
  BLUE:       "1b56c6",
  BLUE_MID:   "2563eb",
  LIGHT_BLUE: "dbeafe",
  ICE:        "eff6ff",
  WHITE:      "FFFFFF",
  OFF_WHITE:  "f8fafc",
  TEXT:       "1e293b",
  MUTED:      "64748b",
  TEAL:       "0891b2",
  TEAL_LIGHT: "cffafe",
  GREEN:      "059669",
  GREEN_LIGHT:"d1fae5",
  ORANGE:     "d97706",
  ORANGE_LIGHT:"fef3c7",
  RED:        "dc2626",
  GOLD:       "f59e0b",
  SLATE:      "334155",
};

// ─── HELPERS ───────────────────────────────────────────────────────────────

function makeShadow() {
  return { type: "outer", blur: 8, offset: 3, angle: 135, color: "000000", opacity: 0.12 };
}

function addHeaderBar(slide, title, accentColor) {
  const navyColor = accentColor || C.NAVY;
  slide.addShape("rect", {
    x: 0, y: 0, w: 10, h: 0.85,
    fill: { color: navyColor },
    line: { color: navyColor, width: 0 },
  });
  slide.addShape("rect", {
    x: 0, y: 0.85, w: 10, h: 0.06,
    fill: { color: C.BLUE_MID },
    line: { color: C.BLUE_MID, width: 0 },
  });
  slide.addText(title, {
    x: 0.4, y: 0, w: 9.2, h: 0.85,
    fontSize: 22, bold: true, color: C.WHITE,
    fontFace: "Calibri", valign: "middle", margin: 0,
  });
}

function addFooter(slide, pres) {
  slide.addShape("rect", {
    x: 0, y: 5.375, w: 10, h: 0.25,
    fill: { color: C.NAVY },
    line: { color: C.NAVY, width: 0 },
  });
  slide.addText("EBS Ordering System  |  Egypt Bakery Stores  |  ebs-services.netlify.app", {
    x: 0, y: 5.375, w: 10, h: 0.25,
    fontSize: 8, color: C.LIGHT_BLUE, align: "center", valign: "middle", margin: 0,
  });
}

function addContentSlide(pres, title, accentColor) {
  const slide = pres.addSlide();
  slide.background = { color: C.OFF_WHITE };
  addHeaderBar(slide, title, accentColor);
  addFooter(slide);
  return slide;
}

function infoCard(slide, x, y, w, h, label, value, icon, bgColor, accentColor) {
  const bg = bgColor || C.WHITE;
  const acc = accentColor || C.BLUE;
  slide.addShape("rect", {
    x, y, w, h,
    fill: { color: bg },
    line: { color: "e2e8f0", width: 1 },
    shadow: makeShadow(),
  });
  slide.addShape("rect", {
    x, y, w: 0.07, h,
    fill: { color: acc },
    line: { color: acc, width: 0 },
  });
  if (icon) {
    slide.addText(icon, {
      x: x + 0.15, y: y + 0.08, w: 0.5, h: 0.5,
      fontSize: 22, align: "center", margin: 0,
    });
  }
  const textX = icon ? x + 0.15 + 0.5 : x + 0.18;
  slide.addText(label, {
    x: textX, y: y + 0.1, w: w - textX + x - 0.15, h: 0.28,
    fontSize: 9, color: C.MUTED, bold: false, fontFace: "Calibri", margin: 0,
  });
  slide.addText(value, {
    x: textX, y: y + 0.35, w: w - textX + x - 0.15, h: h - 0.45,
    fontSize: 11.5, color: C.TEXT, bold: true, fontFace: "Calibri",
    margin: 0, wrap: true,
  });
}

function stepCard(slide, x, y, w, h, stepNum, title, body, accentColor) {
  const acc = accentColor || C.BLUE;
  slide.addShape("rect", {
    x, y, w, h,
    fill: { color: C.WHITE },
    line: { color: "e2e8f0", width: 1 },
    shadow: makeShadow(),
  });
  // step circle
  slide.addShape("ellipse", {
    x: x + 0.18, y: y + 0.15, w: 0.44, h: 0.44,
    fill: { color: acc },
    line: { color: acc, width: 0 },
  });
  slide.addText(String(stepNum), {
    x: x + 0.18, y: y + 0.15, w: 0.44, h: 0.44,
    fontSize: 14, bold: true, color: C.WHITE, align: "center", valign: "middle", margin: 0,
  });
  slide.addText(title, {
    x: x + 0.72, y: y + 0.13, w: w - 0.85, h: 0.35,
    fontSize: 12, bold: true, color: acc, fontFace: "Calibri", margin: 0,
  });
  slide.addText(body, {
    x: x + 0.18, y: y + 0.62, w: w - 0.28, h: h - 0.72,
    fontSize: 10, color: C.TEXT, fontFace: "Calibri", margin: 0, wrap: true,
  });
}

// ══════════════════════════════════════════════════════════════════════════
//  PRESENTATION 1 — EBS Project Overview
// ══════════════════════════════════════════════════════════════════════════

function buildProjectOverview() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.title = "EBS Ordering System — Project Overview";
  pres.author = "EBS Egypt Bakery Stores";

  // ── Slide 1: Title ───────────────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.NAVY };
    // decorative left strip
    s.addShape("rect", { x: 0, y: 0, w: 0.55, h: 5.625, fill: { color: C.BLUE }, line: { color: C.BLUE, width: 0 } });
    s.addShape("rect", { x: 0.55, y: 0, w: 0.07, h: 5.625, fill: { color: C.GOLD }, line: { color: C.GOLD, width: 0 } });
    // top badge
    s.addShape("rect", { x: 1.1, y: 0.55, w: 2.8, h: 0.38, fill: { color: C.BLUE_MID }, line: { color: C.BLUE_MID, width: 0 } });
    s.addText("EGYPT BAKERY STORES", { x: 1.1, y: 0.55, w: 2.8, h: 0.38, fontSize: 9, bold: true, color: C.WHITE, align: "center", valign: "middle", margin: 0, charSpacing: 2 });
    // big title
    s.addText("EBS Ordering\nSystem", {
      x: 1.1, y: 1.15, w: 8.5, h: 2.0,
      fontSize: 52, bold: true, color: C.WHITE, fontFace: "Calibri", valign: "middle",
    });
    // subtitle line
    s.addShape("rect", { x: 1.1, y: 3.25, w: 5.5, h: 0.05, fill: { color: C.GOLD }, line: { color: C.GOLD, width: 0 } });
    s.addText("Egypt Bakery Stores — Bakery Operations Platform", {
      x: 1.1, y: 3.38, w: 7.5, h: 0.45,
      fontSize: 15, color: C.LIGHT_BLUE, fontFace: "Calibri", italic: true,
    });
    s.addText("Digital order management • Multi-role workflow • Real-time tracking", {
      x: 1.1, y: 3.95, w: 7.5, h: 0.35,
      fontSize: 11, color: "93c5fd", fontFace: "Calibri",
    });
    // bottom right URL
    s.addText("ebs-services.netlify.app", {
      x: 6.5, y: 5.1, w: 3.2, h: 0.3,
      fontSize: 10, color: C.GOLD, align: "right", fontFace: "Calibri",
    });
  }

  // ── Slide 2: What is EBS Ordering? ──────────────────────────────────────
  {
    const s = addContentSlide(pres, "What is EBS Ordering?");
    s.addText("A digital platform that replaces manual order tracking for Egypt Bakery Stores.", {
      x: 0.5, y: 1.05, w: 9, h: 0.55,
      fontSize: 15, color: C.TEXT, fontFace: "Calibri", bold: false, italic: true,
    });
    const cards = [
      ["🏭", "Purpose", "Manage bakery product orders from creation to delivery with full audit trail"],
      ["🌐", "Platform", "Web-based — works on desktop and mobile, no app installation needed"],
      ["♻️", "Replaces", "Manual tracking on paper/spreadsheets — now fully digital & real-time"],
      ["👥", "Users", "3 roles: Admin, Sales Manager, Waiter — each with dedicated workflow"],
    ];
    const cols = [[0, 1], [2, 3]];
    cols.forEach(([a, b], ci) => {
      [a, b].forEach((i, ri) => {
        const cx = ci < 1 ? 0.4 : 5.2;
        const cy = ri < 1 ? 1.72 : 3.15;
        infoCard(s, cx, cy, 4.4, 1.25, cards[i][1], cards[i][2], cards[i][0], C.WHITE, C.BLUE);
      });
    });
  }

  // ── Slide 3: Technology Stack ────────────────────────────────────────────
  {
    const s = addContentSlide(pres, "Technology Stack");
    const stack = [
      { icon: "🌐", label: "Frontend", value: "Pure HTML / CSS / JavaScript\nNo frameworks — lightweight & fast", color: C.BLUE },
      { icon: "⚡", label: "Hosting", value: "Netlify\nGlobal CDN — ebs-services.netlify.app", color: C.TEAL },
      { icon: "🗄️", label: "Backend", value: "Supabase (PostgreSQL)\nAuth + Row Level Security + Real-time", color: C.GREEN },
      { icon: "🔐", label: "Security", value: "Supabase Auth (email/password)\nServer-side role validation via Postgres RPC", color: C.SLATE },
    ];
    stack.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = col === 0 ? 0.4 : 5.2;
      const cy = 1.05 + row * 1.55;
      infoCard(s, cx, cy, 4.4, 1.35, item.label, item.value, item.icon, C.WHITE, item.color);
    });
  }

  // ── Slide 4: User Roles ──────────────────────────────────────────────────
  {
    const s = addContentSlide(pres, "User Roles");
    const roles = [
      {
        icon: "👑", label: "Admin", color: C.NAVY,
        points: ["Full system control", "Manage users, products, regions", "Orders monitoring & reports", "Dashboard with KPIs & charts"],
      },
      {
        icon: "💼", label: "Sales Manager", color: C.BLUE,
        points: ["Create & track orders", "Client info & product selection", "Record feedback after delivery", "Duration tracking per order"],
      },
      {
        icon: "🛎️", label: "Waiter", color: C.TEAL,
        points: ["Confirm submitted orders", "Kitchen queue — start preparing", "Mark orders as ready", "Deliver to client"],
      },
    ];
    roles.forEach((role, i) => {
      const cx = 0.32 + i * 3.15;
      const cy = 1.08;
      const w = 3.0;
      const h = 3.9;
      s.addShape("rect", { x: cx, y: cy, w, h, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("rect", { x: cx, y: cy, w, h: 0.06, fill: { color: role.color }, line: { color: role.color, width: 0 } });
      // icon circle
      s.addShape("ellipse", { x: cx + w / 2 - 0.35, y: cy + 0.2, w: 0.7, h: 0.7, fill: { color: role.color }, line: { color: role.color, width: 0 } });
      s.addText(role.icon, { x: cx + w / 2 - 0.35, y: cy + 0.2, w: 0.7, h: 0.7, fontSize: 20, align: "center", valign: "middle", margin: 0 });
      s.addText(role.label, { x: cx + 0.1, y: cy + 1.02, w: w - 0.2, h: 0.38, fontSize: 16, bold: true, color: role.color, align: "center", fontFace: "Calibri", margin: 0 });
      role.points.forEach((pt, pi) => {
        s.addText([{ text: pt, options: { bullet: true } }], {
          x: cx + 0.18, y: cy + 1.52 + pi * 0.52, w: w - 0.3, h: 0.48,
          fontSize: 10.5, color: C.TEXT, fontFace: "Calibri", margin: 0,
        });
      });
    });
    s.addText("Note: Kitchen preparation workflow is handled by the Waiter role", {
      x: 0.5, y: 5.1, w: 9, h: 0.28,
      fontSize: 9, color: C.MUTED, italic: true, align: "center", margin: 0,
    });
  }

  // ── Slide 5: Order Lifecycle ─────────────────────────────────────────────
  {
    const s = addContentSlide(pres, "Order Lifecycle");
    const steps = [
      { label: "Submitted", role: "Sales Mgr", color: C.BLUE },
      { label: "Waiter\nConfirmed", role: "Waiter", color: C.TEAL },
      { label: "Preparing", role: "Waiter", color: C.ORANGE },
      { label: "Ready", role: "Waiter", color: C.GREEN },
      { label: "Delivered", role: "Waiter", color: C.NAVY },
      { label: "Feedback\nCompleted", role: "Sales Mgr", color: C.SLATE },
    ];
    const boxW = 1.35;
    const boxH = 0.75;
    const startX = 0.22;
    const baseY = 2.1;
    steps.forEach((st, i) => {
      const cx = startX + i * 1.6;
      s.addShape("rect", { x: cx, y: baseY, w: boxW, h: boxH, fill: { color: st.color }, line: { color: st.color, width: 0 }, shadow: makeShadow() });
      s.addText(st.label, { x: cx, y: baseY, w: boxW, h: boxH, fontSize: 10.5, bold: true, color: C.WHITE, align: "center", valign: "middle", fontFace: "Calibri", margin: 0 });
      s.addText(st.role, { x: cx, y: baseY + 0.82, w: boxW, h: 0.3, fontSize: 9, color: C.MUTED, align: "center", fontFace: "Calibri", margin: 0 });
      if (i < steps.length - 1) {
        s.addShape("rect", { x: cx + boxW, y: baseY + 0.28, w: 0.25, h: 0.18, fill: { color: "cbd5e1" }, line: { color: "cbd5e1", width: 0 } });
        // arrow head
        s.addShape("rect", { x: cx + boxW + 0.18, y: baseY + 0.22, w: 0.06, h: 0.3, fill: { color: "94a3b8" }, line: { color: "94a3b8", width: 0 } });
      }
    });

    // duration bar
    s.addShape("rect", { x: 0.22, y: 3.35, w: 9.56, h: 0.06, fill: { color: "cbd5e1" }, line: { color: "cbd5e1", width: 0 } });
    s.addText("⏱  Duration tracked from order creation → feedback completion", {
      x: 0.5, y: 3.5, w: 9, h: 0.3,
      fontSize: 10, color: C.MUTED, align: "center", italic: true, fontFace: "Calibri", margin: 0,
    });

    // cancelled note
    s.addShape("rect", { x: 0.5, y: 3.95, w: 9, h: 0.55, fill: { color: "fef2f2" }, line: { color: "fca5a5", width: 1 } });
    s.addText("⚠  Cancelled: Only SUBMITTED orders can be cancelled by the Sales Manager", {
      x: 0.7, y: 3.95, w: 8.6, h: 0.55,
      fontSize: 10.5, color: C.RED, fontFace: "Calibri", valign: "middle", margin: 0,
    });
  }

  // ── Slide 6: Admin Capabilities ──────────────────────────────────────────
  {
    const s = addContentSlide(pres, "Admin Capabilities");
    const items = [
      ["📊", "Dashboard", "KPI cards, orders chart, recent activity panel, role distribution"],
      ["📦", "Products", "Manage categories, subcategories, and products with units"],
      ["🗺️", "Regions & Cities", "Configure delivery regions and city mappings"],
      ["👥", "Users & Roles", "Create, edit, and deactivate users — assign Admin / Sales / Waiter roles"],
      ["📋", "Orders Monitoring", "View all orders across all statuses, filter and search, duration tracking"],
      ["📈", "Reports", "Activity reports and operational analytics"],
    ];
    items.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = col === 0 ? 0.4 : 5.15;
      const cy = 1.08 + row * 1.35;
      infoCard(s, cx, cy, 4.4, 1.18, item[1], item[2], item[0], C.WHITE, C.NAVY);
    });
  }

  // ── Slide 7: Sales Manager Capabilities ─────────────────────────────────
  {
    const s = addContentSlide(pres, "Sales Manager Capabilities");
    const items = [
      ["➕", "Create Order", "Client info (name, phone, company, job title, region, city, table, note) + products"],
      ["📋", "My Orders", "Track all personal orders with status, feedback status, and duration columns"],
      ["⭐", "Feedback", "Rate each product after delivery (Liked / Not Liked / Neutral / No Feedback)"],
      ["❌", "Cancel Order", "Cancel SUBMITTED orders only — requires a cancellation reason"],
    ];
    items.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = col === 0 ? 0.4 : 5.15;
      const cy = 1.08 + row * 1.75;
      infoCard(s, cx, cy, 4.4, 1.55, item[1], item[2], item[0], C.WHITE, C.BLUE);
    });
  }

  // ── Slide 8: Waiter Capabilities ─────────────────────────────────────────
  {
    const s = addContentSlide(pres, "Waiter Capabilities");
    const items = [
      ["🛎️", "New Orders", "Review and confirm SUBMITTED orders from the Sales Manager queue"],
      ["🧑‍🍳", "Kitchen Queue", "Start preparing WAITER_CONFIRMED orders; mark as READY when done"],
      ["✅", "Ready to Deliver", "View READY orders and confirm physical delivery to the client"],
      ["📄", "Order Details", "Full order view: client info, products, timestamps, and status history"],
    ];
    items.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = col === 0 ? 0.4 : 5.15;
      const cy = 1.08 + row * 1.75;
      infoCard(s, cx, cy, 4.4, 1.55, item[1], item[2], item[0], C.WHITE, C.TEAL);
    });
  }

  // ── Slide 9: Key Features ────────────────────────────────────────────────
  {
    const s = addContentSlide(pres, "Key Features");
    const features = [
      ["📱", "Mobile-Responsive Design", "Fully optimized for phones and tablets — sidebar collapses, tables scroll horizontally"],
      ["🔒", "Role-Based Access Control", "Each role sees only their screens — enforced on both frontend and database level"],
      ["⚡", "Real-Time Order Status", "Status updates reflect immediately across all users without page refresh"],
      ["⏱️", "Duration Tracking", "Every order tracks elapsed time from creation to feedback completion"],
      ["📜", "Complete Audit Trail", "Full status history with timestamps for every transition on every order"],
    ];
    features.forEach((f, i) => {
      const cy = 1.08 + i * 0.85;
      s.addShape("rect", { x: 0.4, y: cy, w: 9.2, h: 0.75, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("rect", { x: 0.4, y: cy, w: 0.07, h: 0.75, fill: { color: C.BLUE }, line: { color: C.BLUE, width: 0 } });
      s.addText(f[0], { x: 0.52, y: cy + 0.13, w: 0.5, h: 0.5, fontSize: 18, align: "center", margin: 0 });
      s.addText(f[1], { x: 1.12, y: cy + 0.08, w: 3.2, h: 0.3, fontSize: 11.5, bold: true, color: C.NAVY, fontFace: "Calibri", margin: 0 });
      s.addText(f[2], { x: 1.12, y: cy + 0.38, w: 8.3, h: 0.3, fontSize: 10, color: C.TEXT, fontFace: "Calibri", margin: 0 });
    });
  }

  // ── Slide 10: Database Schema ─────────────────────────────────────────────
  {
    const s = addContentSlide(pres, "Database Schema (Supabase PostgreSQL)");
    const tables = [
      { name: "profiles", desc: "User accounts with role, salesperson_code, display_name" },
      { name: "orders", desc: "Core order record — status, timestamps, client info, salesperson" },
      { name: "order_items", desc: "Products in each order with qty, unit" },
      { name: "order_item_feedback", desc: "Per-product feedback ratings after delivery" },
      { name: "order_status_history", desc: "Audit log — every status change with timestamp and note" },
      { name: "products", desc: "Bakery product catalog with category, subcategory, unit" },
      { name: "categories / subcategories", desc: "Product groupings (Grace, Raw Material, ...)" },
      { name: "regions / cities", desc: "Delivery location hierarchy" },
    ];
    const colW = [2.4, 6.4];
    const hdrData = [
      [
        { text: "Table Name", options: { bold: true, color: C.WHITE, fill: { color: C.NAVY }, align: "center" } },
        { text: "Description", options: { bold: true, color: C.WHITE, fill: { color: C.NAVY }, align: "center" } },
      ],
    ];
    const rows = tables.map((t, i) => {
      const bg = i % 2 === 0 ? C.WHITE : C.ICE;
      return [
        { text: t.name, options: { bold: true, color: C.BLUE, fill: { color: bg }, fontFace: "Consolas", fontSize: 10 } },
        { text: t.desc, options: { color: C.TEXT, fill: { color: bg }, fontSize: 10 } },
      ];
    });
    s.addTable([...hdrData, ...rows], {
      x: 0.4, y: 1.08, w: 9.2,
      colW,
      border: { pt: 0.5, color: "e2e8f0" },
      rowH: 0.46,
    });
  }

  // ── Slide 11: Security ───────────────────────────────────────────────────
  {
    const s = addContentSlide(pres, "Security Architecture");
    const items = [
      ["🛡️", "Row Level Security (RLS)", "All Supabase tables have RLS enabled. Each role can only read/write the rows they own or are permitted to see."],
      ["🔑", "Supabase Auth", "Email/password authentication with JWT tokens. Sessions managed server-side — no sensitive data in local storage."],
      ["⚙️", "Server-side Role Validation", "All status transitions go through Postgres RPC functions (rpc_*) that call assert_role() — the client cannot spoof a role."],
      ["🚫", "No Client-side Trust", "The frontend only renders UI — all business logic and permission checks live in the database layer."],
    ];
    items.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = col === 0 ? 0.4 : 5.15;
      const cy = 1.08 + row * 1.85;
      infoCard(s, cx, cy, 4.4, 1.68, item[1], item[2], item[0], C.WHITE, C.NAVY);
    });
  }

  // ── Slide 12: Thank You ──────────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.NAVY };
    s.addShape("rect", { x: 0, y: 0, w: 0.55, h: 5.625, fill: { color: C.BLUE }, line: { color: C.BLUE, width: 0 } });
    s.addShape("rect", { x: 0.55, y: 0, w: 0.07, h: 5.625, fill: { color: C.GOLD }, line: { color: C.GOLD, width: 0 } });
    s.addText("Thank You", { x: 1.1, y: 1.0, w: 8.5, h: 1.3, fontSize: 58, bold: true, color: C.WHITE, fontFace: "Calibri" });
    s.addShape("rect", { x: 1.1, y: 2.35, w: 5.5, h: 0.05, fill: { color: C.GOLD }, line: { color: C.GOLD, width: 0 } });
    s.addText("EBS Ordering — Powered by Egypt Bakery Stores", { x: 1.1, y: 2.5, w: 8, h: 0.45, fontSize: 16, color: C.LIGHT_BLUE, italic: true, fontFace: "Calibri" });
    s.addText([
      { text: "🌐  ", options: {} },
      { text: "ebs-services.netlify.app", options: { color: C.GOLD } },
    ], { x: 1.1, y: 3.15, w: 8, h: 0.4, fontSize: 13, color: C.LIGHT_BLUE, fontFace: "Calibri" });
    s.addText("Built with HTML / CSS / JavaScript  +  Supabase  +  Netlify", {
      x: 1.1, y: 3.65, w: 8, h: 0.35, fontSize: 11, color: "93c5fd", fontFace: "Calibri",
    });
  }

  return pres;
}

// ══════════════════════════════════════════════════════════════════════════
//  PRESENTATION 2 — Waiter Guide
// ══════════════════════════════════════════════════════════════════════════

function buildWaiterGuide() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.title = "EBS Ordering — Waiter Guide";
  pres.author = "EBS Egypt Bakery Stores";

  const ACC = C.TEAL;

  function addWaiterHeader(slide, title) {
    slide.addShape("rect", { x: 0, y: 0, w: 10, h: 0.85, fill: { color: C.NAVY }, line: { color: C.NAVY, width: 0 } });
    slide.addShape("rect", { x: 0, y: 0.85, w: 10, h: 0.06, fill: { color: ACC }, line: { color: ACC, width: 0 } });
    // role badge
    slide.addShape("rect", { x: 0, y: 0, w: 0.85, h: 0.85, fill: { color: ACC }, line: { color: ACC, width: 0 } });
    slide.addText("🛎️", { x: 0, y: 0, w: 0.85, h: 0.85, fontSize: 24, align: "center", valign: "middle", margin: 0 });
    slide.addText(title, { x: 0.95, y: 0, w: 8.9, h: 0.85, fontSize: 22, bold: true, color: C.WHITE, fontFace: "Calibri", valign: "middle", margin: 0 });
    slide.addText("EBS Ordering  |  Waiter Guide", { x: 0, y: 5.375, w: 10, h: 0.25, fontSize: 8, color: C.TEAL_LIGHT, align: "center", valign: "middle", margin: 0 });
    slide.addShape("rect", { x: 0, y: 5.375, w: 10, h: 0.25, fill: { color: C.NAVY }, line: { color: C.NAVY, width: 0 } });
    slide.addText("EBS Ordering  |  Waiter How-To Guide  |  ebs-services.netlify.app", { x: 0, y: 5.375, w: 10, h: 0.25, fontSize: 8, color: C.TEAL_LIGHT, align: "center", valign: "middle", margin: 0 });
    return slide;
  }

  function addWaiterSlide(pres, title) {
    const s = pres.addSlide();
    s.background = { color: C.OFF_WHITE };
    addWaiterHeader(s, title);
    return s;
  }

  // ── Slide 1: Title ────────────────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.NAVY };
    s.addShape("rect", { x: 0, y: 0, w: 0.55, h: 5.625, fill: { color: ACC }, line: { color: ACC, width: 0 } });
    s.addShape("rect", { x: 0.55, y: 0, w: 0.07, h: 5.625, fill: { color: C.GOLD }, line: { color: C.GOLD, width: 0 } });
    s.addShape("rect", { x: 1.1, y: 0.55, w: 2.4, h: 0.38, fill: { color: ACC }, line: { color: ACC, width: 0 } });
    s.addText("🛎️  WAITER GUIDE", { x: 1.1, y: 0.55, w: 2.8, h: 0.38, fontSize: 9, bold: true, color: C.WHITE, align: "center", valign: "middle", margin: 0, charSpacing: 2 });
    s.addText("Waiter\nGuide", { x: 1.1, y: 1.15, w: 8.5, h: 2.0, fontSize: 52, bold: true, color: C.WHITE, fontFace: "Calibri", valign: "middle" });
    s.addShape("rect", { x: 1.1, y: 3.25, w: 5.5, h: 0.05, fill: { color: C.GOLD }, line: { color: C.GOLD, width: 0 } });
    s.addText("How to Use EBS Ordering System", { x: 1.1, y: 3.38, w: 7.5, h: 0.45, fontSize: 15, color: C.TEAL_LIGHT, fontFace: "Calibri", italic: true });
    s.addText("Confirm orders • Prepare in kitchen • Deliver to clients", { x: 1.1, y: 3.95, w: 7.5, h: 0.35, fontSize: 11, color: "99f6e4", fontFace: "Calibri" });
    s.addText("ebs-services.netlify.app", { x: 6.5, y: 5.1, w: 3.2, h: 0.3, fontSize: 10, color: C.GOLD, align: "right", fontFace: "Calibri" });
  }

  // ── Slide 2: Getting Started ──────────────────────────────────────────────
  {
    const s = addWaiterSlide(pres, "Getting Started");
    const steps = [
      { n: 1, title: "Open the App", body: "Go to:\nebs-services.netlify.app" },
      { n: 2, title: "Login", body: "Enter your email address and password provided by your Admin" },
      { n: 3, title: "You're In!", body: "You land automatically on the New Orders page — your first action queue" },
    ];
    steps.forEach((st, i) => {
      stepCard(s, 0.4 + i * 3.12, 1.1, 2.9, 3.5, st.n, st.title, st.body, ACC);
    });
    s.addShape("rect", { x: 0.4, y: 4.75, w: 9.2, h: 0.4, fill: { color: C.TEAL_LIGHT }, line: { color: ACC, width: 1 } });
    s.addText("💡  If you forget your password, contact your Admin — they can reset it for you.", {
      x: 0.6, y: 4.75, w: 9, h: 0.4, fontSize: 10, color: C.TEAL, fontFace: "Calibri", valign: "middle", margin: 0,
    });
  }

  // ── Slide 3: Navigation Menu ──────────────────────────────────────────────
  {
    const s = addWaiterSlide(pres, "Your Navigation Menu");
    s.addText("The left sidebar gives you access to your 3 work queues:", {
      x: 0.5, y: 1.0, w: 9, h: 0.38, fontSize: 13, color: C.TEXT, fontFace: "Calibri",
    });
    const nav = [
      { icon: "🛎️", label: "New Orders", desc: "SUBMITTED orders waiting for your confirmation", color: C.BLUE },
      { icon: "✅", label: "Ready to Deliver", desc: "Orders that are READY and need to be delivered to clients", color: C.GREEN },
      { icon: "🧑‍🍳", label: "Kitchen Queue", desc: "WAITER CONFIRMED orders ready for kitchen preparation", color: C.ORANGE },
    ];
    nav.forEach((item, i) => {
      const cy = 1.55 + i * 1.2;
      s.addShape("rect", { x: 0.4, y: cy, w: 9.2, h: 1.05, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("rect", { x: 0.4, y: cy, w: 0.07, h: 1.05, fill: { color: item.color }, line: { color: item.color, width: 0 } });
      s.addShape("ellipse", { x: 0.58, y: cy + 0.16, w: 0.72, h: 0.72, fill: { color: item.color }, line: { color: item.color, width: 0 } });
      s.addText(item.icon, { x: 0.58, y: cy + 0.16, w: 0.72, h: 0.72, fontSize: 22, align: "center", valign: "middle", margin: 0 });
      s.addText(item.label, { x: 1.45, y: cy + 0.12, w: 4.0, h: 0.38, fontSize: 14, bold: true, color: item.color, fontFace: "Calibri", margin: 0 });
      s.addText(item.desc, { x: 1.45, y: cy + 0.5, w: 8.0, h: 0.38, fontSize: 11, color: C.TEXT, fontFace: "Calibri", margin: 0 });
    });
  }

  // ── Slides 4-7: Steps ─────────────────────────────────────────────────────
  const stepSlides = [
    {
      title: "Step 1: Confirm New Orders",
      color: C.BLUE,
      actions: [
        "Go to 🛎️ New Orders",
        "All SUBMITTED orders appear here",
        "Click Details to review the full order contents",
        "Click Confirm Order to accept it",
      ],
      result: { label: "Status becomes:", badge: "WAITER CONFIRMED ✅", color: C.TEAL },
      note: "Always review the order details carefully before confirming — check products and quantities.",
    },
    {
      title: "Step 2: Start Preparing (Kitchen Queue)",
      color: C.ORANGE,
      actions: [
        "Go to 🧑‍🍳 Kitchen Queue",
        "All WAITER CONFIRMED orders appear here",
        "Click Details on the order",
        "Click Start Preparing when kitchen is ready",
      ],
      result: { label: "Status becomes:", badge: "PREPARING 🟡", color: C.ORANGE },
      note: "Only click Start Preparing when the kitchen team is actually ready to begin work.",
    },
    {
      title: "Step 3: Mark Order Ready",
      color: C.GREEN,
      actions: [
        "Stay in 🧑‍🍳 Kitchen Queue",
        "Find the PREPARING order",
        "Click Details on the order",
        "Click Mark as Ready when food is prepared",
      ],
      result: { label: "Status becomes:", badge: "READY ✅", color: C.GREEN },
      note: "The order will now appear in the Ready to Deliver queue for delivery.",
    },
    {
      title: "Step 4: Deliver the Order",
      color: C.NAVY,
      actions: [
        "Go to ✅ Ready to Deliver",
        "All READY orders appear here",
        "Physically bring the order to the client",
        "Click Deliver to confirm delivery",
      ],
      result: { label: "Status becomes:", badge: "DELIVERED 🟢", color: C.NAVY },
      note: "Only confirm delivery after the order is physically in the client's hands.",
    },
  ];

  stepSlides.forEach((step, si) => {
    const s = addWaiterSlide(pres, step.title);
    // action list
    s.addShape("rect", { x: 0.4, y: 1.05, w: 5.8, h: 2.7, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
    s.addShape("rect", { x: 0.4, y: 1.05, w: 0.07, h: 2.7, fill: { color: step.color }, line: { color: step.color, width: 0 } });
    s.addText("Actions", { x: 0.6, y: 1.1, w: 5.4, h: 0.32, fontSize: 11, bold: true, color: step.color, fontFace: "Calibri", margin: 0 });
    step.actions.forEach((act, ai) => {
      s.addText([{ text: `${ai + 1}.  ${act}`, options: {} }], {
        x: 0.62, y: 1.48 + ai * 0.54, w: 5.3, h: 0.5,
        fontSize: 11.5, color: C.TEXT, fontFace: "Calibri", margin: 0,
      });
    });
    // result card
    s.addShape("rect", { x: 6.55, y: 1.05, w: 3.05, h: 1.5, fill: { color: step.result.color }, line: { color: step.result.color, width: 0 }, shadow: makeShadow() });
    s.addText(step.result.label, { x: 6.65, y: 1.15, w: 2.85, h: 0.3, fontSize: 9, color: "dbeafe", fontFace: "Calibri", margin: 0 });
    s.addText(step.result.badge, { x: 6.55, y: 1.5, w: 3.05, h: 0.85, fontSize: 14, bold: true, color: C.WHITE, align: "center", valign: "middle", fontFace: "Calibri", margin: 0 });
    // tip box
    s.addShape("rect", { x: 0.4, y: 3.9, w: 9.2, h: 0.72, fill: { color: C.TEAL_LIGHT }, line: { color: ACC, width: 1 } });
    s.addText(`💡  ${step.note}`, { x: 0.6, y: 3.9, w: 9.0, h: 0.72, fontSize: 10.5, color: C.TEAL, fontFace: "Calibri", valign: "middle", margin: 0, wrap: true });
  });

  // ── Slide 8: Order Status Summary ─────────────────────────────────────────
  {
    const s = addWaiterSlide(pres, "Order Status Summary");
    const hdr = [
      [
        { text: "Status", options: { bold: true, color: C.WHITE, fill: { color: C.NAVY }, align: "center" } },
        { text: "Your Action", options: { bold: true, color: C.WHITE, fill: { color: C.NAVY }, align: "center" } },
        { text: "Result", options: { bold: true, color: C.WHITE, fill: { color: C.NAVY }, align: "center" } },
        { text: "Where", options: { bold: true, color: C.WHITE, fill: { color: C.NAVY }, align: "center" } },
      ],
    ];
    const rows = [
      ["Submitted", "Confirm Order", "Waiter Confirmed", "🛎️ New Orders"],
      ["Waiter Confirmed", "Start Preparing", "Preparing", "🧑‍🍳 Kitchen Queue"],
      ["Preparing", "Mark as Ready", "Ready", "🧑‍🍳 Kitchen Queue"],
      ["Ready", "Deliver", "Delivered", "✅ Ready to Deliver"],
    ];
    const tableRows = rows.map((r, i) => {
      const bg = i % 2 === 0 ? C.WHITE : C.ICE;
      return r.map(cell => ({ text: cell, options: { fill: { color: bg }, color: C.TEXT, fontSize: 11 } }));
    });
    s.addTable([...hdr, ...tableRows], {
      x: 0.4, y: 1.08, w: 9.2,
      colW: [2.5, 2.5, 2.5, 1.7],
      border: { pt: 0.5, color: "e2e8f0" },
      rowH: 0.68,
    });
  }

  // ── Slide 9: Viewing Order Details ───────────────────────────────────────
  {
    const s = addWaiterSlide(pres, "Viewing Order Details");
    s.addText("Click Details on any order to see the full order information:", {
      x: 0.5, y: 1.0, w: 9, h: 0.38, fontSize: 13, color: C.TEXT, fontFace: "Calibri",
    });
    const cols = [
      [["📋", "Order number and status"], ["👤", "Client name & phone"], ["🪑", "Table number"]],
      [["🏢", "Company & job title"], ["📦", "Products list with quantities and units"], ["⏰", "Timestamps for each status change"]],
    ];
    cols.forEach((col, ci) => {
      col.forEach((item, ri) => {
        const cx = ci === 0 ? 0.4 : 5.15;
        const cy = 1.52 + ri * 1.1;
        s.addShape("rect", { x: cx, y: cy, w: 4.4, h: 0.95, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
        s.addShape("rect", { x: cx, y: cy, w: 0.07, h: 0.95, fill: { color: ACC }, line: { color: ACC, width: 0 } });
        s.addText(item[0], { x: cx + 0.15, y: cy + 0.17, w: 0.55, h: 0.55, fontSize: 20, align: "center", margin: 0 });
        s.addText(item[1], { x: cx + 0.78, y: cy + 0.24, w: 3.45, h: 0.5, fontSize: 11, color: C.TEXT, fontFace: "Calibri", valign: "middle", margin: 0 });
      });
    });
  }

  // ── Slide 10: Tips & Best Practices ──────────────────────────────────────
  {
    const s = addWaiterSlide(pres, "Tips & Best Practices");
    const tips = [
      ["🔄", "Refresh the queue before confirming orders to ensure you see the latest submissions"],
      ["📏", "Check product quantities carefully before starting preparation — fix issues early"],
      ["🤝", "Only confirm delivery when the order is physically in the client's hands"],
      ["🔍", "Use the search box to quickly find a specific order by number or client name"],
      ["📱", "The app works on your phone — use it wherever you are in the venue"],
    ];
    tips.forEach((tip, i) => {
      const cy = 1.05 + i * 0.85;
      s.addShape("rect", { x: 0.4, y: cy, w: 9.2, h: 0.75, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("rect", { x: 0.4, y: cy, w: 0.07, h: 0.75, fill: { color: ACC }, line: { color: ACC, width: 0 } });
      s.addText(tip[0], { x: 0.55, y: cy + 0.12, w: 0.5, h: 0.5, fontSize: 18, align: "center", margin: 0 });
      s.addText(tip[1], { x: 1.12, y: cy + 0.18, w: 8.35, h: 0.45, fontSize: 11.5, color: C.TEXT, fontFace: "Calibri", margin: 0, wrap: true });
    });
  }

  // ── Slide 11: Need Help? ──────────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.NAVY };
    s.addShape("rect", { x: 0, y: 0, w: 0.55, h: 5.625, fill: { color: ACC }, line: { color: ACC, width: 0 } });
    s.addShape("rect", { x: 0.55, y: 0, w: 0.07, h: 5.625, fill: { color: C.GOLD }, line: { color: C.GOLD, width: 0 } });
    s.addText("Need Help?", { x: 1.1, y: 0.9, w: 8.5, h: 1.1, fontSize: 48, bold: true, color: C.WHITE, fontFace: "Calibri" });
    s.addShape("rect", { x: 1.1, y: 2.05, w: 5.5, h: 0.05, fill: { color: C.GOLD }, line: { color: C.GOLD, width: 0 } });
    const helps = [
      "👤  Contact your Admin for account or access issues",
      "📜  Check the status history on any order to trace what happened",
      "🔄  Refresh the page if something doesn't load correctly",
      "📱  Use the app from your phone if desktop is unavailable",
    ];
    helps.forEach((h, i) => {
      s.addText(h, { x: 1.1, y: 2.25 + i * 0.65, w: 8.5, h: 0.55, fontSize: 13, color: C.TEAL_LIGHT, fontFace: "Calibri", margin: 0 });
    });
    s.addText("ebs-services.netlify.app", { x: 6.5, y: 5.1, w: 3.2, h: 0.3, fontSize: 10, color: C.GOLD, align: "right", fontFace: "Calibri" });
  }

  return pres;
}

// ══════════════════════════════════════════════════════════════════════════
//  PRESENTATION 3 — Sales Manager Guide
// ══════════════════════════════════════════════════════════════════════════

function buildSalesGuide() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.title = "EBS Ordering — Sales Manager Guide";
  pres.author = "EBS Egypt Bakery Stores";

  const ACC = C.GOLD;
  const ACC2 = C.ORANGE;

  function addSalesHeader(slide, title) {
    slide.addShape("rect", { x: 0, y: 0, w: 10, h: 0.85, fill: { color: C.NAVY }, line: { color: C.NAVY, width: 0 } });
    slide.addShape("rect", { x: 0, y: 0.85, w: 10, h: 0.06, fill: { color: ACC2 }, line: { color: ACC2, width: 0 } });
    slide.addShape("rect", { x: 0, y: 0, w: 0.85, h: 0.85, fill: { color: ACC2 }, line: { color: ACC2, width: 0 } });
    slide.addText("💼", { x: 0, y: 0, w: 0.85, h: 0.85, fontSize: 24, align: "center", valign: "middle", margin: 0 });
    slide.addText(title, { x: 0.95, y: 0, w: 8.9, h: 0.85, fontSize: 22, bold: true, color: C.WHITE, fontFace: "Calibri", valign: "middle", margin: 0 });
    slide.addShape("rect", { x: 0, y: 5.375, w: 10, h: 0.25, fill: { color: C.NAVY }, line: { color: C.NAVY, width: 0 } });
    slide.addText("EBS Ordering  |  Sales Manager How-To Guide  |  ebs-services.netlify.app", { x: 0, y: 5.375, w: 10, h: 0.25, fontSize: 8, color: C.ORANGE_LIGHT, align: "center", valign: "middle", margin: 0 });
    return slide;
  }

  function addSalesSlide(pres, title) {
    const s = pres.addSlide();
    s.background = { color: C.OFF_WHITE };
    addSalesHeader(s, title);
    return s;
  }

  // ── Slide 1: Title ────────────────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.NAVY };
    s.addShape("rect", { x: 0, y: 0, w: 0.55, h: 5.625, fill: { color: ACC2 }, line: { color: ACC2, width: 0 } });
    s.addShape("rect", { x: 0.55, y: 0, w: 0.07, h: 5.625, fill: { color: ACC }, line: { color: ACC, width: 0 } });
    s.addShape("rect", { x: 1.1, y: 0.55, w: 3.1, h: 0.38, fill: { color: ACC2 }, line: { color: ACC2, width: 0 } });
    s.addText("💼  SALES MANAGER GUIDE", { x: 1.1, y: 0.55, w: 3.5, h: 0.38, fontSize: 9, bold: true, color: C.WHITE, align: "center", valign: "middle", margin: 0, charSpacing: 2 });
    s.addText("Sales Manager\nGuide", { x: 1.1, y: 1.15, w: 8.5, h: 2.0, fontSize: 46, bold: true, color: C.WHITE, fontFace: "Calibri", valign: "middle" });
    s.addShape("rect", { x: 1.1, y: 3.25, w: 5.5, h: 0.05, fill: { color: ACC }, line: { color: ACC, width: 0 } });
    s.addText("How to Use EBS Ordering System", { x: 1.1, y: 3.38, w: 7.5, h: 0.45, fontSize: 15, color: C.ORANGE_LIGHT, fontFace: "Calibri", italic: true });
    s.addText("Create orders • Track status • Record feedback • Monitor duration", { x: 1.1, y: 3.95, w: 7.5, h: 0.35, fontSize: 11, color: "fde68a", fontFace: "Calibri" });
    s.addText("ebs-services.netlify.app", { x: 6.5, y: 5.1, w: 3.2, h: 0.3, fontSize: 10, color: ACC, align: "right", fontFace: "Calibri" });
  }

  // ── Slide 2: Getting Started ──────────────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Getting Started");
    const steps = [
      { n: 1, title: "Open the App", body: "Go to:\nebs-services.netlify.app" },
      { n: 2, title: "Login", body: "Enter your email address and password provided by your Admin" },
      { n: 3, title: "You're In!", body: "You land automatically on My Orders — your order dashboard" },
    ];
    steps.forEach((st, i) => {
      stepCard(s, 0.4 + i * 3.12, 1.1, 2.9, 3.5, st.n, st.title, st.body, ACC2);
    });
    s.addShape("rect", { x: 0.4, y: 4.75, w: 9.2, h: 0.4, fill: { color: C.ORANGE_LIGHT }, line: { color: ACC2, width: 1 } });
    s.addText("💡  Only your Admin can create new user accounts — contact them if you need access.", {
      x: 0.6, y: 4.75, w: 9, h: 0.4, fontSize: 10, color: ACC2, fontFace: "Calibri", valign: "middle", margin: 0,
    });
  }

  // ── Slide 3: Navigation Menu ──────────────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Your Navigation Menu");
    s.addText("The left sidebar gives you access to your 2 main sections:", {
      x: 0.5, y: 1.0, w: 9, h: 0.38, fontSize: 13, color: C.TEXT, fontFace: "Calibri",
    });
    const nav = [
      { icon: "➕", label: "Create Order", desc: "Create a new customer order — fill in client details and select products", color: C.BLUE },
      { icon: "📋", label: "My Orders", desc: "Track all your orders — view status, duration, and access the feedback form", color: ACC2 },
    ];
    nav.forEach((item, i) => {
      const cy = 1.7 + i * 1.55;
      s.addShape("rect", { x: 0.4, y: cy, w: 9.2, h: 1.35, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("rect", { x: 0.4, y: cy, w: 0.07, h: 1.35, fill: { color: item.color }, line: { color: item.color, width: 0 } });
      s.addShape("ellipse", { x: 0.62, y: cy + 0.3, w: 0.72, h: 0.72, fill: { color: item.color }, line: { color: item.color, width: 0 } });
      s.addText(item.icon, { x: 0.62, y: cy + 0.3, w: 0.72, h: 0.72, fontSize: 22, align: "center", valign: "middle", margin: 0 });
      s.addText(item.label, { x: 1.5, y: cy + 0.22, w: 4.0, h: 0.42, fontSize: 16, bold: true, color: item.color, fontFace: "Calibri", margin: 0 });
      s.addText(item.desc, { x: 1.5, y: cy + 0.65, w: 8.0, h: 0.45, fontSize: 11.5, color: C.TEXT, fontFace: "Calibri", margin: 0 });
    });
  }

  // ── Slide 4: Create Order — Client Info ──────────────────────────────────
  {
    const s = addSalesSlide(pres, "Step 1: Create a New Order — Client Info");
    const fields = [
      ["⚙️ Auto", "Salesperson Code", "Auto-filled from your profile — read only"],
      ["⚙️ Auto", "Event Date", "Auto-filled with today's date"],
      ["⚙️ Auto", "Order Time", "Auto-recorded — cannot be edited"],
      ["✏️ Required", "Table No", "Table number for the order"],
      ["✏️ Required", "Client Name", "Full client name"],
      ["✏️ Required", "Phone No", "Client phone number"],
      ["✏️ Required", "Company Name", "Client company"],
      ["○ Optional", "Job Title", "Client's job title"],
      ["○ Optional", "Region & City", "Delivery location"],
      ["○ Optional", "Note", "Any special instructions"],
    ];
    const colA = fields.slice(0, 5);
    const colB = fields.slice(5);
    [colA, colB].forEach((col, ci) => {
      col.forEach((f, ri) => {
        const cx = ci === 0 ? 0.4 : 5.15;
        const cy = 1.05 + ri * 0.82;
        const isAuto = f[0].includes("Auto");
        const isReq = f[0].includes("Required");
        const badgeColor = isAuto ? C.TEAL : (isReq ? C.BLUE : C.MUTED);
        s.addShape("rect", { x: cx, y: cy, w: 4.4, h: 0.72, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
        s.addShape("rect", { x: cx, y: cy, w: 0.07, h: 0.72, fill: { color: badgeColor }, line: { color: badgeColor, width: 0 } });
        s.addText(f[1], { x: cx + 0.15, y: cy + 0.07, w: 2.5, h: 0.28, fontSize: 10.5, bold: true, color: C.TEXT, fontFace: "Calibri", margin: 0 });
        s.addShape("rect", { x: cx + 2.75, y: cy + 0.1, w: 1.5, h: 0.22, fill: { color: badgeColor }, line: { color: badgeColor, width: 0 } });
        s.addText(f[0], { x: cx + 2.75, y: cy + 0.1, w: 1.5, h: 0.22, fontSize: 7.5, bold: true, color: C.WHITE, align: "center", valign: "middle", margin: 0 });
        s.addText(f[2], { x: cx + 0.15, y: cy + 0.4, w: 4.1, h: 0.25, fontSize: 9, color: C.MUTED, fontFace: "Calibri", margin: 0 });
      });
    });
  }

  // ── Slide 5: Select Products ──────────────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Step 2: Select Products");
    const steps2 = [
      { n: 1, title: "Choose Category", body: "Select Grace or Raw Material from the category dropdown" },
      { n: 2, title: "Filter Subcategory", body: "Optional — narrow down the product list by subcategory" },
      { n: 3, title: "Select Product", body: "Pick the product from the product dropdown" },
      { n: 4, title: "Enter Quantity", body: "Type the required quantity" },
      { n: 5, title: "Add Item", body: "Click Add Item — it appears in the Selected Items list below" },
      { n: 6, title: "Repeat", body: "Repeat for all products needed in this order" },
    ];
    steps2.forEach((st, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = col === 0 ? 0.4 : 5.15;
      const cy = 1.05 + row * 1.35;
      s.addShape("rect", { x: cx, y: cy, w: 4.4, h: 1.2, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("ellipse", { x: cx + 0.18, y: cy + 0.18, w: 0.44, h: 0.44, fill: { color: ACC2 }, line: { color: ACC2, width: 0 } });
      s.addText(String(st.n), { x: cx + 0.18, y: cy + 0.18, w: 0.44, h: 0.44, fontSize: 14, bold: true, color: C.WHITE, align: "center", valign: "middle", margin: 0 });
      s.addText(st.title, { x: cx + 0.75, y: cy + 0.16, w: 3.5, h: 0.32, fontSize: 12, bold: true, color: ACC2, fontFace: "Calibri", margin: 0 });
      s.addText(st.body, { x: cx + 0.18, y: cy + 0.65, w: 4.1, h: 0.45, fontSize: 10.5, color: C.TEXT, fontFace: "Calibri", margin: 0 });
    });
  }

  // ── Slide 6: Review & Submit ──────────────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Step 3: Review & Submit");
    stepCard(s, 0.4, 1.05, 4.4, 3.2, 1, "Review Selected Items", "Scroll down to see your Selected Items list.\nCheck that all products, quantities, and units are correct.", ACC2);
    stepCard(s, 5.15, 1.05, 4.4, 3.2, 2, "Submit the Order", "Click the Submit Order button at the bottom of the form.\nThe system validates all required fields.", ACC2);
    // result banner
    s.addShape("rect", { x: 0.4, y: 4.4, w: 9.2, h: 0.75, fill: { color: C.NAVY }, line: { color: C.NAVY, width: 0 }, shadow: makeShadow() });
    s.addText("✅  Order submitted! You receive a unique Order No (e.g. ORD-20260425-0001) — Status: SUBMITTED", {
      x: 0.6, y: 4.4, w: 9.0, h: 0.75, fontSize: 13, bold: true, color: C.WHITE, fontFace: "Calibri", valign: "middle", margin: 0,
    });
  }

  // ── Slide 7: My Orders ────────────────────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Tracking Your Orders — My Orders");
    s.addText("All your orders are visible in the My Orders table:", {
      x: 0.5, y: 1.0, w: 9, h: 0.38, fontSize: 13, color: C.TEXT, fontFace: "Calibri",
    });
    const cols2 = [
      ["Order No", "Unique identifier (ORD-YYYYMMDD-XXXX)"],
      ["Client", "Client name — click for details"],
      ["Status", "Current order status with color badge"],
      ["Duration", "Time from creation to feedback completion"],
      ["Feedback", "Feedback button appears after delivery"],
      ["Event Date", "The scheduled event date"],
      ["Region / City", "Delivery location"],
      ["Created At", "When the order was submitted"],
    ];
    const hdr2 = [[
      { text: "Column", options: { bold: true, color: C.WHITE, fill: { color: C.NAVY }, align: "center" } },
      { text: "Description", options: { bold: true, color: C.WHITE, fill: { color: C.NAVY }, align: "center" } },
    ]];
    const tableRows2 = cols2.map((r, i) => {
      const bg = i % 2 === 0 ? C.WHITE : C.ICE;
      return [
        { text: r[0], options: { bold: true, color: C.BLUE, fill: { color: bg }, fontSize: 10 } },
        { text: r[1], options: { color: C.TEXT, fill: { color: bg }, fontSize: 10 } },
      ];
    });
    s.addTable([...hdr2, ...tableRows2], {
      x: 0.4, y: 1.45, w: 9.2,
      colW: [2.4, 6.8],
      border: { pt: 0.5, color: "e2e8f0" },
      rowH: 0.42,
    });
  }

  // ── Slide 8: Order Status Flow ────────────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Order Status Flow — What Each Status Means for You");
    const statuses = [
      { name: "Submitted", color: C.BLUE, you: "Waiting for the Waiter to confirm", action: "Wait or cancel if needed" },
      { name: "Waiter Confirmed", color: C.TEAL, you: "Waiter has accepted the order", action: "Kitchen will start soon" },
      { name: "Preparing", color: C.ORANGE, you: "Kitchen is actively working", action: "Food is being prepared" },
      { name: "Ready", color: C.GREEN, you: "Food is ready — waiter will deliver", action: "Expect delivery shortly" },
      { name: "Delivered", color: C.NAVY, you: "Order physically delivered ✅", action: "Click Feedback to close!" },
      { name: "Feedback Completed", color: C.SLATE, you: "Order fully closed", action: "Duration finalized" },
    ];
    statuses.forEach((st, i) => {
      const cy = 1.05 + i * 0.72;
      s.addShape("rect", { x: 0.4, y: cy, w: 9.2, h: 0.62, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 } });
      s.addShape("rect", { x: 0.4, y: cy, w: 2.2, h: 0.62, fill: { color: st.color }, line: { color: st.color, width: 0 } });
      s.addText(st.name, { x: 0.4, y: cy, w: 2.2, h: 0.62, fontSize: 10, bold: true, color: C.WHITE, align: "center", valign: "middle", fontFace: "Calibri", margin: 0 });
      s.addText(st.you, { x: 2.75, y: cy + 0.08, w: 3.8, h: 0.28, fontSize: 10.5, color: C.TEXT, fontFace: "Calibri", margin: 0 });
      s.addText(st.action, { x: 6.65, y: cy + 0.08, w: 2.8, h: 0.28, fontSize: 10, color: st.color, bold: true, fontFace: "Calibri", align: "right", margin: 0 });
    });
  }

  // ── Slide 9: Record Feedback ──────────────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Step 4: Record Feedback (After Delivery)");
    const fbSteps = [
      { n: 1, title: "Go to My Orders", body: "Find the DELIVERED order in your My Orders list" },
      { n: 2, title: "Click Feedback", body: "The Feedback button appears only after status = Delivered" },
      { n: 3, title: "Rate Each Product", body: "For every item: choose 👍 Liked / 👎 Not Liked / 😐 Neutral / ➖ No Feedback" },
      { n: 4, title: "Add Notes (Optional)", body: "Type a note for specific products if needed" },
      { n: 5, title: "Submit Feedback", body: "Click Submit — order status becomes Feedback Completed ✅" },
    ];
    fbSteps.forEach((st, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = col === 0 ? 0.4 : 5.15;
      const cy = i < 4 ? 1.05 + row * 1.55 : 3.7;
      const w2 = i < 4 ? 4.4 : 9.2;
      s.addShape("rect", { x: cx, y: cy, w: w2, h: 1.35, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("ellipse", { x: cx + 0.18, y: cy + 0.18, w: 0.44, h: 0.44, fill: { color: ACC2 }, line: { color: ACC2, width: 0 } });
      s.addText(String(st.n), { x: cx + 0.18, y: cy + 0.18, w: 0.44, h: 0.44, fontSize: 14, bold: true, color: C.WHITE, align: "center", valign: "middle", margin: 0 });
      s.addText(st.title, { x: cx + 0.75, y: cy + 0.16, w: w2 - 0.9, h: 0.35, fontSize: 12, bold: true, color: ACC2, fontFace: "Calibri", margin: 0 });
      s.addText(st.body, { x: cx + 0.18, y: cy + 0.6, w: w2 - 0.3, h: 0.65, fontSize: 10.5, color: C.TEXT, fontFace: "Calibri", margin: 0, wrap: true });
    });
  }

  // ── Slide 10: Order Duration ──────────────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Order Duration Tracking");
    // big visual
    s.addShape("rect", { x: 0.4, y: 1.05, w: 9.2, h: 1.35, fill: { color: C.NAVY }, line: { color: C.NAVY, width: 0 }, shadow: makeShadow() });
    s.addText("⏱  Duration = Time from Order Creation → Feedback Completion", {
      x: 0.6, y: 1.05, w: 9.0, h: 1.35, fontSize: 16, bold: true, color: C.WHITE, align: "center", valign: "middle", fontFace: "Calibri", margin: 0,
    });
    const durCards = [
      { icon: "⏳", label: "In Progress", val: "2h 15m ⏳", desc: "Shows elapsed time while order is still active", color: C.ORANGE },
      { icon: "✅", label: "Completed", val: "1h 48m", desc: "Final time shown once feedback is submitted", color: C.GREEN },
      { icon: "-", label: "No Duration", val: "—", desc: "Shown if order was cancelled or feedback not yet done", color: C.MUTED },
    ];
    durCards.forEach((card, i) => {
      const cx = 0.4 + i * 3.12;
      s.addShape("rect", { x: cx, y: 2.6, w: 2.9, h: 1.85, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("rect", { x: cx, y: 2.6, w: 2.9, h: 0.06, fill: { color: card.color }, line: { color: card.color, width: 0 } });
      s.addText(card.label, { x: cx + 0.1, y: 2.72, w: 2.7, h: 0.32, fontSize: 11, bold: true, color: card.color, fontFace: "Calibri", margin: 0 });
      s.addText(card.val, { x: cx + 0.1, y: 3.08, w: 2.7, h: 0.45, fontSize: 18, bold: true, color: C.NAVY, fontFace: "Calibri", margin: 0 });
      s.addText(card.desc, { x: cx + 0.1, y: 3.6, w: 2.7, h: 0.68, fontSize: 9.5, color: C.MUTED, fontFace: "Calibri", margin: 0, wrap: true });
    });
    s.addShape("rect", { x: 0.4, y: 4.6, w: 9.2, h: 0.5, fill: { color: C.ORANGE_LIGHT }, line: { color: ACC2, width: 1 } });
    s.addText("💡  Use the Duration column in My Orders to identify slow orders and optimize operations.", {
      x: 0.6, y: 4.6, w: 9.0, h: 0.5, fontSize: 10.5, color: ACC2, fontFace: "Calibri", valign: "middle", margin: 0,
    });
  }

  // ── Slide 11: Cancelling an Order ─────────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Cancelling an Order");
    s.addShape("rect", { x: 0.4, y: 1.05, w: 9.2, h: 0.6, fill: { color: "fef2f2" }, line: { color: "fca5a5", width: 1 } });
    s.addText("⚠  Only SUBMITTED orders can be cancelled — once a Waiter confirms it, cancellation is not possible", {
      x: 0.6, y: 1.05, w: 9.0, h: 0.6, fontSize: 11, color: C.RED, fontFace: "Calibri", valign: "middle", margin: 0,
    });
    const steps3 = [
      { n: 1, title: "Find the Order", body: "Go to My Orders — find the SUBMITTED order you want to cancel" },
      { n: 2, title: "Click Cancel", body: "Click the Cancel button in the order row" },
      { n: 3, title: "Enter Reason", body: "Type a cancellation reason (required — cannot be left empty)" },
      { n: 4, title: "Confirm", body: "Click Confirm — order becomes CANCELLED and cannot be undone" },
    ];
    steps3.forEach((st, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = col === 0 ? 0.4 : 5.15;
      const cy = 1.82 + row * 1.55;
      s.addShape("rect", { x: cx, y: cy, w: 4.4, h: 1.35, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("ellipse", { x: cx + 0.18, y: cy + 0.18, w: 0.44, h: 0.44, fill: { color: C.RED }, line: { color: C.RED, width: 0 } });
      s.addText(String(st.n), { x: cx + 0.18, y: cy + 0.18, w: 0.44, h: 0.44, fontSize: 14, bold: true, color: C.WHITE, align: "center", valign: "middle", margin: 0 });
      s.addText(st.title, { x: cx + 0.75, y: cy + 0.16, w: 3.5, h: 0.35, fontSize: 12, bold: true, color: C.RED, fontFace: "Calibri", margin: 0 });
      s.addText(st.body, { x: cx + 0.18, y: cy + 0.6, w: 4.1, h: 0.65, fontSize: 10.5, color: C.TEXT, fontFace: "Calibri", margin: 0, wrap: true });
    });
  }

  // ── Slide 12: Tips & Best Practices ──────────────────────────────────────
  {
    const s = addSalesSlide(pres, "Tips & Best Practices");
    const tips2 = [
      ["📞", "Double-check the client's phone number before submitting — it's needed for delivery coordination"],
      ["📝", "Use the Note field for special requests, dietary requirements, or VIP instructions"],
      ["👀", "Monitor your orders after submission — status changes in real time"],
      ["⭐", "Complete feedback promptly after delivery — it closes the order cycle and finalizes duration"],
      ["⏱️", "Check the Duration column regularly to identify orders that are taking too long"],
      ["❌", "If you made a mistake on a submitted order, cancel and recreate — only the Admin can modify orders"],
    ];
    tips2.forEach((tip, i) => {
      const cy = 1.05 + i * 0.72;
      s.addShape("rect", { x: 0.4, y: cy, w: 9.2, h: 0.62, fill: { color: C.WHITE }, line: { color: "e2e8f0", width: 1 }, shadow: makeShadow() });
      s.addShape("rect", { x: 0.4, y: cy, w: 0.07, h: 0.62, fill: { color: ACC2 }, line: { color: ACC2, width: 0 } });
      s.addText(tip[0], { x: 0.55, y: cy + 0.08, w: 0.5, h: 0.45, fontSize: 18, align: "center", margin: 0 });
      s.addText(tip[1], { x: 1.12, y: cy + 0.14, w: 8.35, h: 0.38, fontSize: 11, color: C.TEXT, fontFace: "Calibri", margin: 0, wrap: true });
    });
  }

  // ── Slide 13: Need Help? ──────────────────────────────────────────────────
  {
    const s = pres.addSlide();
    s.background = { color: C.NAVY };
    s.addShape("rect", { x: 0, y: 0, w: 0.55, h: 5.625, fill: { color: ACC2 }, line: { color: ACC2, width: 0 } });
    s.addShape("rect", { x: 0.55, y: 0, w: 0.07, h: 5.625, fill: { color: ACC }, line: { color: ACC, width: 0 } });
    s.addText("Need Help?", { x: 1.1, y: 0.9, w: 8.5, h: 1.1, fontSize: 48, bold: true, color: C.WHITE, fontFace: "Calibri" });
    s.addShape("rect", { x: 1.1, y: 2.05, w: 5.5, h: 0.05, fill: { color: ACC }, line: { color: ACC, width: 0 } });
    const helps2 = [
      "👤  Contact your Admin for account, access, or role issues",
      "🔄  Only SUBMITTED orders can be cancelled — act quickly",
      "⭐  Feedback must be completed to close the order and record duration",
      "📞  Admin is the only one who can create new user accounts",
    ];
    helps2.forEach((h, i) => {
      s.addText(h, { x: 1.1, y: 2.25 + i * 0.65, w: 8.5, h: 0.55, fontSize: 13, color: C.ORANGE_LIGHT, fontFace: "Calibri", margin: 0 });
    });
    s.addText("ebs-services.netlify.app", { x: 6.5, y: 5.1, w: 3.2, h: 0.3, fontSize: 10, color: ACC, align: "right", fontFace: "Calibri" });
  }

  return pres;
}

// ══════════════════════════════════════════════════════════════════════════
//  MAIN
// ══════════════════════════════════════════════════════════════════════════

async function main() {
  const OUT = "E:\\Backup Labtop\\New Work\\Devolpment\\Web\\EBS Services\\presentations\\";

  console.log("Building Presentation 1: EBS Project Overview...");
  const p1 = buildProjectOverview();
  await p1.writeFile({ fileName: OUT + "EBS_Project_Overview.pptx" });
  console.log("  -> EBS_Project_Overview.pptx saved.");

  console.log("Building Presentation 2: Waiter Guide...");
  const p2 = buildWaiterGuide();
  await p2.writeFile({ fileName: OUT + "EBS_Waiter_Guide.pptx" });
  console.log("  -> EBS_Waiter_Guide.pptx saved.");

  console.log("Building Presentation 3: Sales Manager Guide...");
  const p3 = buildSalesGuide();
  await p3.writeFile({ fileName: OUT + "EBS_Sales_Manager_Guide.pptx" });
  console.log("  -> EBS_Sales_Manager_Guide.pptx saved.");

  console.log("\nAll 3 presentations created successfully!");
}

main().catch(err => { console.error("Error:", err); process.exit(1); });
