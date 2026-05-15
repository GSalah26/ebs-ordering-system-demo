// =========================================================
// EBS Ordering - Supabase Client
// Platform: Netlify
// Path: assets/js/supabase-client.js
// =========================================================

(function (window) {
  "use strict";

  const SUPABASE_URL = "https://ivrzwgtlpqbtwxjyjqao.supabase.co";
  const SUPABASE_ANON_KEY =
    "sb_publishable_JvdVJnaf9lai4BYPEuf54Q_PH2iyCni";

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error(
      "[EBS Ordering] Supabase CDN client is not loaded. Make sure the Supabase CDN script is included before supabase-client.js."
    );
    return;
  }

  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    }
  );

  const Roles = Object.freeze({
    ADMIN: "admin",
    SALES_MANAGER: "sales_manager",
    WAITER: "waiter",
  });

  const OrderStatuses = Object.freeze({
    SUBMITTED: "submitted",
    WAITER_CONFIRMED: "waiter_confirmed",
    DELIVERED: "delivered",
    FEEDBACK_COMPLETED: "feedback_completed",
    CANCELLED: "cancelled",
  });

  const FeedbackStatuses = Object.freeze({
    LIKED: "liked",
    NOT_LIKED: "not_liked",
    NEUTRAL: "neutral",
    NO_FEEDBACK: "no_feedback",
  });

  const ProductCategories = Object.freeze({
    GRACE: "grace",
    RAW_MATERIAL: "rawmaterial",
  });

  const OrderTypes = Object.freeze({
    NORMAL:     "normal",
    VISIT_ONLY: "visit_only",
  });

  const VisitReasons = Object.freeze({
    CUSTOMER_DATA:    "customer_data",
    MARKETING_VISIT:  "marketing_visit",
    COMPLAINT:        "complaint",
    SAMPLING:         "sampling",
    FOLLOW_UP:        "follow_up",
  });

  async function getSession() {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
      console.error("[EBS Ordering] getSession error:", error);
      return null;
    }
    return data.session || null;
  }

  async function getCurrentUser() {
    const { data, error } = await supabaseClient.auth.getUser();
    if (error) {
      console.error("[EBS Ordering] getCurrentUser error:", error);
      return null;
    }
    return data.user || null;
  }

  async function getCurrentProfile() {
    const user = await getCurrentUser();
    if (!user) return null;

    const { data, error } = await supabaseClient
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("[EBS Ordering] getCurrentProfile error:", error);
      return null;
    }

    return data;
  }

  async function signIn(email, password) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    return { data, error };
  }

  async function signOut() {
    const { error } = await supabaseClient.auth.signOut();
    return { error };
  }

  async function requireAuth(options = {}) {
    const session = await getSession();

    if (!session) {
      const redirectTo = options.redirectTo || "/login.html";
      window.location.href = redirectTo;
      return null;
    }

    const profile = await getCurrentProfile();

    if (!profile) {
      console.warn("[EBS Ordering] Profile not found for authenticated user.");
      return null;
    }

    // is_active guard — inactive accounts are signed out immediately
    if (profile.is_active === false) {
      try { await supabaseClient.auth.signOut(); } catch (e) { /* ignore */ }
      try { sessionStorage.setItem("ebs_auth_error", "inactive"); } catch (e) { /* ignore */ }
      window.location.href = options.redirectTo || "/login.html";
      return null;
    }

    if (options.roles && Array.isArray(options.roles) && options.roles.length > 0) {
      const isAllowed = options.roles.includes(profile.role);

      if (!isAllowed) {
        const fallback = options.unauthorizedRedirect || "/index.html";
        window.location.href = fallback;
        return null;
      }
    }

    return {
      session,
      profile,
    };
  }

  function getDashboardPathByRole(role) {
    switch (role) {
      case Roles.ADMIN:
        return "/admin/dashboard.html";
      case Roles.SALES_MANAGER:
        return "/sales/my-orders.html";
      case Roles.WAITER:
        return "/waiter/new-orders.html";
      default:
        return "/index.html";
    }
  }

  window.EBSOrdering = window.EBSOrdering || {};
  window.EBSOrdering.supabase = supabaseClient;
  window.EBSOrdering.constants = {
    Roles,
    OrderStatuses,
    FeedbackStatuses,
    ProductCategories,
    OrderTypes,
    VisitReasons,
  };
  window.EBSOrdering.auth = {
    getSession,
    getCurrentUser,
    getCurrentProfile,
    signIn,
    signOut,
    requireAuth,
    getDashboardPathByRole,
  };
})(window);