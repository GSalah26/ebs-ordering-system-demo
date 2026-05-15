-- ============================================================
-- Migration v4: Admin RLS Policies for Master Data Tables
-- Run this in your Supabase SQL Editor (project SQL editor)
-- ============================================================

-- Helper: Inline role lookup used in USING / WITH CHECK clauses.
-- Avoids joins; uses a single-row sub-select from profiles.

-- ============================================================
-- 1. CATEGORIES
-- ============================================================

-- Allow admin to read ALL categories (including inactive ones)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_select_categories' AND tablename = 'categories'
  ) THEN
    CREATE POLICY "admin_select_categories"
      ON categories
      FOR SELECT
      TO authenticated
      USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow admin to insert new categories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_insert_categories' AND tablename = 'categories'
  ) THEN
    CREATE POLICY "admin_insert_categories"
      ON categories
      FOR INSERT
      TO authenticated
      WITH CHECK (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow admin to update categories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_update_categories' AND tablename = 'categories'
  ) THEN
    CREATE POLICY "admin_update_categories"
      ON categories
      FOR UPDATE
      TO authenticated
      USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      )
      WITH CHECK (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow all authenticated users to read ACTIVE categories (for order forms)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'authenticated_select_active_categories' AND tablename = 'categories'
  ) THEN
    CREATE POLICY "authenticated_select_active_categories"
      ON categories
      FOR SELECT
      TO authenticated
      USING (is_active = true);
  END IF;
END $$;


-- ============================================================
-- 2. SUBCATEGORIES
-- ============================================================

-- Allow admin to read ALL subcategories (including inactive ones)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_select_subcategories' AND tablename = 'subcategories'
  ) THEN
    CREATE POLICY "admin_select_subcategories"
      ON subcategories
      FOR SELECT
      TO authenticated
      USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow admin to insert new subcategories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_insert_subcategories' AND tablename = 'subcategories'
  ) THEN
    CREATE POLICY "admin_insert_subcategories"
      ON subcategories
      FOR INSERT
      TO authenticated
      WITH CHECK (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow admin to update subcategories
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_update_subcategories' AND tablename = 'subcategories'
  ) THEN
    CREATE POLICY "admin_update_subcategories"
      ON subcategories
      FOR UPDATE
      TO authenticated
      USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      )
      WITH CHECK (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow all authenticated users to read ACTIVE subcategories (for order forms)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'authenticated_select_active_subcategories' AND tablename = 'subcategories'
  ) THEN
    CREATE POLICY "authenticated_select_active_subcategories"
      ON subcategories
      FOR SELECT
      TO authenticated
      USING (is_active = true);
  END IF;
END $$;


-- ============================================================
-- 3. PRODUCTS
-- ============================================================

-- Allow admin to read ALL products (including inactive ones)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_select_products' AND tablename = 'products'
  ) THEN
    CREATE POLICY "admin_select_products"
      ON products
      FOR SELECT
      TO authenticated
      USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow admin to insert new products
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_insert_products' AND tablename = 'products'
  ) THEN
    CREATE POLICY "admin_insert_products"
      ON products
      FOR INSERT
      TO authenticated
      WITH CHECK (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow admin to update products
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_update_products' AND tablename = 'products'
  ) THEN
    CREATE POLICY "admin_update_products"
      ON products
      FOR UPDATE
      TO authenticated
      USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      )
      WITH CHECK (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow all authenticated users to read ACTIVE products (for order forms)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'authenticated_select_active_products' AND tablename = 'products'
  ) THEN
    CREATE POLICY "authenticated_select_active_products"
      ON products
      FOR SELECT
      TO authenticated
      USING (is_active = true);
  END IF;
END $$;


-- ============================================================
-- 4. REGIONS
-- ============================================================

-- Allow admin to read ALL regions (including inactive ones)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_select_regions' AND tablename = 'regions'
  ) THEN
    CREATE POLICY "admin_select_regions"
      ON regions
      FOR SELECT
      TO authenticated
      USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow admin to insert new regions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_insert_regions' AND tablename = 'regions'
  ) THEN
    CREATE POLICY "admin_insert_regions"
      ON regions
      FOR INSERT
      TO authenticated
      WITH CHECK (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow admin to update regions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_update_regions' AND tablename = 'regions'
  ) THEN
    CREATE POLICY "admin_update_regions"
      ON regions
      FOR UPDATE
      TO authenticated
      USING (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      )
      WITH CHECK (
        (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow all authenticated users to read ACTIVE regions (for order forms)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'authenticated_select_active_regions' AND tablename = 'regions'
  ) THEN
    CREATE POLICY "authenticated_select_active_regions"
      ON regions
      FOR SELECT
      TO authenticated
      USING (is_active = true);
  END IF;
END $$;


-- ============================================================
-- 5. PROFILES
-- ============================================================

-- Allow admin to read ALL profiles (for users directory page)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_select_profiles' AND tablename = 'profiles'
  ) THEN
    CREATE POLICY "admin_select_profiles"
      ON profiles
      FOR SELECT
      TO authenticated
      USING (
        (SELECT role FROM profiles p WHERE p.id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow admin to update any profile (role, is_active, salesperson_code, etc.)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'admin_update_profiles' AND tablename = 'profiles'
  ) THEN
    CREATE POLICY "admin_update_profiles"
      ON profiles
      FOR UPDATE
      TO authenticated
      USING (
        (SELECT role FROM profiles p WHERE p.id = auth.uid()) = 'admin'
      )
      WITH CHECK (
        (SELECT role FROM profiles p WHERE p.id = auth.uid()) = 'admin'
      );
  END IF;
END $$;

-- Allow each user to read their own profile
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'user_select_own_profile' AND tablename = 'profiles'
  ) THEN
    CREATE POLICY "user_select_own_profile"
      ON profiles
      FOR SELECT
      TO authenticated
      USING (id = auth.uid());
  END IF;
END $$;

-- Allow each user to update their own profile (basic self-service)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'user_update_own_profile' AND tablename = 'profiles'
  ) THEN
    CREATE POLICY "user_update_own_profile"
      ON profiles
      FOR UPDATE
      TO authenticated
      USING (id = auth.uid())
      WITH CHECK (id = auth.uid());
  END IF;
END $$;

-- ============================================================
-- End of migration v4
-- ============================================================
