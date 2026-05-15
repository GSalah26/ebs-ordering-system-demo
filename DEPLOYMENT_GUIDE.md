# EBS Services - Deployment Guide



## Platforms Used
- **Frontend / Hosting:** Netlify
- **Backend / Auth / Database / Realtime / RPC:** Supabase

---

# 1) Final Project Structure

```text
/
├─ index.html
├─ login.html
├─ signup.html
├─ setup-check.html
├─ 404.html
├─ netlify.toml
│
├─ assets/
│  ├─ css/
│  │  └─ main.css
│  └─ js/
│     ├─ supabase-client.js
│     ├─ app.js
│     ├─ realtime.js
│     └─ order-actions.js
│
├─ sales/
│  ├─ create-order.html
│  ├─ my-orders.html
│  └─ feedback.html
│
├─ waiter/
│  ├─ new-orders.html
│  ├─ order-details.html
│  └─ ready-to-deliver.html
│
├─ kitchen/
│  ├─ queue.html
│  └─ details.html
│
├─ admin/
│  ├─ dashboard.html
│  ├─ orders-monitoring.html
│  ├─ products.html
│  ├─ regions.html
│  ├─ users.html
│  └─ reports.html
│
└─ supabase/
   ├─ schema.sql
   ├─ policies.sql
   ├─ seed.sql
   ├─ bootstrap_profiles.sql
   ├─ reporting_views.sql
   └─ order_rpc.sql
