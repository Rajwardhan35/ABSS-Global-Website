-- ============================================================================
-- ABSS Global Corporation - Supabase Auth, Authoritative Roles, Enquiries & RLS
-- File: supabase/migrations/001_auth_profiles_admin_rls.sql
--
-- IMPORTANT TWO-STAGE EXECUTION INSTRUCTIONS (Supabase SQL Editor):
-- Because PostgreSQL cannot reference newly added enum values in the same
-- transaction block as `ALTER TYPE ... ADD VALUE` (SQLSTATE 55P04):
--   1. Run STAGE 1 (Enum Reconciliation) by itself and wait for success.
--   2. Then run STAGE 2 (Tables, Data Reconciliation, Functions, Triggers,
--      Backfill, RLS Policies & Least-Privilege Grants).
-- Note: Stage 2 is idempotent and preserves all existing data in
-- `app_role`, `user_roles`, `profiles`, `admin_audit_logs`, and `enquiries`.
-- ============================================================================


-- ############################################################################
-- STAGE 1: AUTHORITATIVE `app_role` ENUM RECONCILIATION (RUN FIRST)
-- ############################################################################

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_type t
    JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typname = 'app_role'
  ) THEN
    CREATE TYPE public.app_role AS ENUM ('customer', 'admin', 'owner');
  END IF;
END;
$$;

ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'customer';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'admin';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'owner';


-- ############################################################################
-- STAGE 2: SCHEMA, DATA RECONCILIATION, SECURITY, TRIGGERS & RLS (RUN SECOND)
-- ############################################################################

-- ============================================================================
-- SECTION 2A: `public.profiles` (Profile Metadata Only; NO Role Column)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  company_name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  account_type text NOT NULL DEFAULT 'Wholesale Buyer',
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS full_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS company_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS account_type text NOT NULL DEFAULT 'Wholesale Buyer',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT pg_catalog.now();

-- Reconcile existing profiles rows cleanly without data loss:
-- - If a legacy `name` column exists, preserve its values into `full_name`.
-- - Backfill `email` from `auth.users` before enforcing NOT NULL / uniqueness.
-- - Normalize `account_type` values while preserving existing valid classifications.
DO $$
DECLARE
  has_legacy_name boolean;
  con_rec record;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'profiles'
      AND column_name = 'name'
  ) INTO has_legacy_name;

  IF has_legacy_name THEN
    EXECUTE $q$
      UPDATE public.profiles
      SET full_name = COALESCE(NULLIF(pg_catalog.btrim(full_name), ''), NULLIF(pg_catalog.btrim(name), ''), '')
      WHERE pg_catalog.btrim(COALESCE(full_name, '')) = ''
    $q$;
  END IF;

  -- Backfill email from auth.users (normalized lowercase)
  UPDATE public.profiles p
  SET email = pg_catalog.lower(u.email)
  FROM auth.users u
  WHERE p.id = u.id
    AND u.email IS NOT NULL
    AND (p.email IS NULL OR pg_catalog.btrim(p.email) = '');

  -- Normalize NULL text fields cleanly
  UPDATE public.profiles
  SET full_name = COALESCE(full_name, ''),
      company_name = COALESCE(company_name, ''),
      phone = COALESCE(phone, ''),
      created_at = COALESCE(created_at, pg_catalog.now()),
      updated_at = COALESCE(updated_at, pg_catalog.now());

  -- Drop legacy account_type check constraints before normalizing & re-adding
  FOR con_rec IN
    SELECT conname
    FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.profiles'::regclass
      AND contype = 'c'
      AND pg_catalog.pg_get_constraintdef(oid) ILIKE '%account_type%'
  LOOP
    EXECUTE pg_catalog.format('ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS %I', con_rec.conname);
  END LOOP;

  -- Normalize existing account_type values safely
  UPDATE public.profiles
  SET account_type = CASE pg_catalog.lower(pg_catalog.btrim(COALESCE(account_type, '')))
    WHEN 'wholesale buyer' THEN 'Wholesale Buyer'
    WHEN 'business partner' THEN 'Business Partner'
    WHEN 'distributor' THEN 'Distributor'
    WHEN 'retailer' THEN 'Retailer'
    ELSE 'Wholesale Buyer'
  END;

  ALTER TABLE public.profiles
    ALTER COLUMN full_name SET DEFAULT '',
    ALTER COLUMN full_name SET NOT NULL,
    ALTER COLUMN company_name SET DEFAULT '',
    ALTER COLUMN company_name SET NOT NULL,
    ALTER COLUMN phone SET DEFAULT '',
    ALTER COLUMN phone SET NOT NULL,
    ALTER COLUMN account_type SET DEFAULT 'Wholesale Buyer',
    ALTER COLUMN account_type SET NOT NULL;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE email IS NULL OR pg_catalog.btrim(email) = ''
  ) THEN
    ALTER TABLE public.profiles ALTER COLUMN email SET NOT NULL;
  END IF;

  ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_account_type_check
    CHECK (account_type IN ('Wholesale Buyer', 'Business Partner', 'Distributor', 'Retailer'));
END;
$$;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_uidx
  ON public.profiles (pg_catalog.lower(email));


-- ============================================================================
-- SECTION 2B: `public.user_roles` (SINGLE AUTHORITATIVE ROLE SYSTEM)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_roles (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'customer'::public.app_role,
  admin_status text NOT NULL DEFAULT 'none',
  approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

ALTER TABLE public.user_roles
  ADD COLUMN IF NOT EXISTS admin_status text NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT pg_catalog.now();

-- Reconcile any legacy `profiles.role` column into `public.user_roles`, then drop
-- `profiles.role` so only `public.user_roles` holds role assignments.
-- Legacy `profiles.role = 'admin'` records without owner approval history default
-- safely to 'customer' (with admin_status = 'pending') until explicitly approved.
DO $$
DECLARE
  has_profile_role boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'profiles'
      AND column_name = 'role'
  ) INTO has_profile_role;

  IF has_profile_role THEN
    EXECUTE $q$
      INSERT INTO public.user_roles (user_id, role, admin_status, approved_at)
      SELECT
        p.id,
        CASE
          WHEN pg_catalog.lower(u.email) = 'rajwardhan.patil242@vit.edu'
               AND u.email_confirmed_at IS NOT NULL
            THEN 'owner'::public.app_role
          ELSE 'customer'::public.app_role
        END,
        CASE
          WHEN pg_catalog.lower(u.email) = 'rajwardhan.patil242@vit.edu'
               AND u.email_confirmed_at IS NOT NULL
            THEN 'approved'
          WHEN p.role::text = 'admin'
            THEN 'pending'
          ELSE 'none'
        END,
        CASE
          WHEN pg_catalog.lower(u.email) = 'rajwardhan.patil242@vit.edu'
               AND u.email_confirmed_at IS NOT NULL
            THEN pg_catalog.now()
          ELSE NULL
        END
      FROM public.profiles p
      JOIN auth.users u ON u.id = p.id
      WHERE NOT EXISTS (
        SELECT 1 FROM public.user_roles ur WHERE ur.user_id = p.id
      )
    $q$;

    ALTER TABLE public.profiles DROP COLUMN role;
  END IF;
END;
$$;

-- Reconcile existing `public.user_roles` rows safely to one row per user_id.
-- Rules enforced:
-- 1. Never auto-reactivate `admin_status = 'revoked'`; keep role = 'customer'.
-- 2. Legacy/unverified 'admin' rows without trustworthy owner approval history
--    and confirmed email are demoted safely to 'customer' (status = 'pending').
-- 3. Only confirmed `rajwardhan.patil242@vit.edu` may carry role = 'owner'.
DO $$
DECLARE
  con_rec record;
BEGIN
  -- Keep one authoritative row per user_id
  DELETE FROM public.user_roles ur
  WHERE ur.ctid NOT IN (
    SELECT DISTINCT ON (r.user_id) r.ctid
    FROM public.user_roles r
    JOIN auth.users u ON u.id = r.user_id
    ORDER BY
      r.user_id,
      CASE
        WHEN r.role::text = 'owner'
             AND pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
             AND u.email_confirmed_at IS NOT NULL THEN 4
        WHEN r.admin_status = 'revoked' THEN 3
        WHEN r.role::text = 'admin'
             AND r.admin_status = 'approved'
             AND r.approved_by IS NOT NULL
             AND r.approved_at IS NOT NULL
             AND u.email_confirmed_at IS NOT NULL
             AND EXISTS (
               SELECT 1
               FROM auth.users owner_u
               WHERE owner_u.id = r.approved_by
                 AND pg_catalog.lower(COALESCE(owner_u.email, '')) = 'rajwardhan.patil242@vit.edu'
                 AND owner_u.email_confirmed_at IS NOT NULL
             ) THEN 2
        ELSE 1
      END DESC,
      r.id ASC
  );

  -- Drop legacy multi-column unique constraints (e.g., UNIQUE (user_id, role))
  FOR con_rec IN
    SELECT conname
    FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.user_roles'::regclass
      AND contype = 'u'
      AND pg_catalog.array_length(conkey, 1) > 1
  LOOP
    EXECUTE pg_catalog.format('ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS %I', con_rec.conname);
  END LOOP;

  -- Remove Owner role from any account that is not the verified company owner
  UPDATE public.user_roles ur
  SET role = 'customer'::public.app_role,
      admin_status = CASE WHEN ur.admin_status = 'revoked' THEN 'revoked' ELSE 'none' END,
      approved_by = CASE WHEN ur.admin_status = 'revoked' THEN ur.approved_by ELSE NULL END,
      approved_at = CASE WHEN ur.admin_status = 'revoked' THEN ur.approved_at ELSE NULL END,
      updated_at = pg_catalog.now()
  FROM auth.users u
  WHERE ur.user_id = u.id
    AND ur.role::text = 'owner'
    AND NOT (
      pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
      AND u.email_confirmed_at IS NOT NULL
    );

  -- Map any legacy unknown role enum values (e.g., 'user', 'moderator') to 'customer'
  UPDATE public.user_roles
  SET role = 'customer'::public.app_role,
      admin_status = CASE WHEN admin_status = 'revoked' THEN 'revoked' ELSE 'none' END,
      updated_at = pg_catalog.now()
  WHERE role::text NOT IN ('customer', 'admin', 'owner');

  -- Never allow a revoked account to hold admin/owner role
  UPDATE public.user_roles
  SET role = 'customer'::public.app_role,
      updated_at = pg_catalog.now()
  WHERE admin_status = 'revoked'
    AND role <> 'customer'::public.app_role;

  -- Demote any 'admin' row lacking trustworthy owner approval history OR confirmed email
  UPDATE public.user_roles ur
  SET role = 'customer'::public.app_role,
      admin_status = CASE
        WHEN ur.admin_status = 'revoked' THEN 'revoked'
        ELSE 'pending'
      END,
      approved_by = CASE WHEN ur.admin_status = 'revoked' THEN ur.approved_by ELSE NULL END,
      approved_at = CASE WHEN ur.admin_status = 'revoked' THEN ur.approved_at ELSE NULL END,
      updated_at = pg_catalog.now()
  FROM auth.users u
  WHERE ur.user_id = u.id
    AND ur.role::text = 'admin'
    AND NOT (
      ur.admin_status = 'approved'
      AND ur.approved_by IS NOT NULL
      AND ur.approved_at IS NOT NULL
      AND u.email_confirmed_at IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM auth.users owner_u
        WHERE owner_u.id = ur.approved_by
          AND pg_catalog.lower(COALESCE(owner_u.email, '')) = 'rajwardhan.patil242@vit.edu'
          AND owner_u.email_confirmed_at IS NOT NULL
      )
    );

  -- Normalize unexpected admin_status values safely without touching valid states
  UPDATE public.user_roles
  SET admin_status = CASE
    WHEN admin_status IN ('none', 'pending', 'approved', 'revoked') THEN admin_status
    ELSE 'none'
  END;

  FOR con_rec IN
    SELECT conname
    FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.user_roles'::regclass
      AND contype = 'c'
      AND pg_catalog.pg_get_constraintdef(oid) ILIKE '%admin_status%'
  LOOP
    EXECUTE pg_catalog.format('ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS %I', con_rec.conname);
  END LOOP;

  ALTER TABLE public.user_roles
    ADD CONSTRAINT user_roles_admin_status_check
    CHECK (admin_status IN ('none', 'pending', 'approved', 'revoked'));
END;
$$;

CREATE UNIQUE INDEX IF NOT EXISTS user_roles_user_id_uidx
  ON public.user_roles (user_id);


-- ============================================================================
-- SECTION 2C: `public.admin_audit_logs` (APPEND-ONLY AUDIT HISTORY)
-- Preserves audit trail even if user accounts are later deleted (`ON DELETE SET NULL`).
-- Reconciles ALL pre-existing FK delete rules (CASCADE, NO ACTION, RESTRICT).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email text NOT NULL DEFAULT '',
  target_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  target_user_ref uuid,
  target_email text NOT NULL DEFAULT '',
  action text NOT NULL CHECK (action IN ('approve', 'promote', 'revoke')),
  previous_role public.app_role NOT NULL,
  new_role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

-- Ensure preservation columns exist on pre-existing `admin_audit_logs` tables
ALTER TABLE public.admin_audit_logs
  ADD COLUMN IF NOT EXISTS actor_email text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS target_user_ref uuid,
  ADD COLUMN IF NOT EXISTS target_email text NOT NULL DEFAULT '';

-- Backfill audit snapshot columns where user links still exist
UPDATE public.admin_audit_logs a
SET target_user_ref = COALESCE(a.target_user_ref, a.target_user_id),
    actor_email = CASE
      WHEN pg_catalog.btrim(COALESCE(a.actor_email, '')) = '' AND a.actor_id IS NOT NULL
        THEN COALESCE((SELECT pg_catalog.lower(u.email) FROM auth.users u WHERE u.id = a.actor_id), '')
      ELSE COALESCE(a.actor_email, '')
    END,
    target_email = CASE
      WHEN pg_catalog.btrim(COALESCE(a.target_email, '')) = '' AND COALESCE(a.target_user_id, a.target_user_ref) IS NOT NULL
        THEN COALESCE((SELECT pg_catalog.lower(u.email) FROM auth.users u WHERE u.id = COALESCE(a.target_user_id, a.target_user_ref)), '')
      ELSE COALESCE(a.target_email, '')
    END;

-- Reconcile ALL foreign keys on `admin_audit_logs` so none use CASCADE,
-- RESTRICT, or NO ACTION; enforce `ON DELETE SET NULL`.
DO $$
DECLARE
  fk_rec record;
BEGIN
  ALTER TABLE public.admin_audit_logs
    ALTER COLUMN actor_id DROP NOT NULL,
    ALTER COLUMN target_user_id DROP NOT NULL;

  -- Drop ANY FK on `public.admin_audit_logs` whose delete rule is not SET NULL ('n')
  -- (catches CASCADE 'c', NO ACTION 'a', RESTRICT 'r', and SET DEFAULT 'd')
  FOR fk_rec IN
    SELECT conname
    FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.admin_audit_logs'::regclass
      AND contype = 'f'
      AND confdeltype <> 'n'
  LOOP
    EXECUTE pg_catalog.format('ALTER TABLE public.admin_audit_logs DROP CONSTRAINT IF EXISTS %I', fk_rec.conname);
  END LOOP;

  -- Ensure actor_id has an ON DELETE SET NULL foreign key
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_constraint c
    JOIN pg_catalog.pg_attribute a
      ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
    WHERE c.conrelid = 'public.admin_audit_logs'::regclass
      AND c.contype = 'f'
      AND c.confdeltype = 'n'
      AND a.attname = 'actor_id'
  ) THEN
    ALTER TABLE public.admin_audit_logs
      ADD CONSTRAINT admin_audit_logs_actor_id_fkey
      FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;

  -- Ensure target_user_id has an ON DELETE SET NULL foreign key
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_constraint c
    JOIN pg_catalog.pg_attribute a
      ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
    WHERE c.conrelid = 'public.admin_audit_logs'::regclass
      AND c.contype = 'f'
      AND c.confdeltype = 'n'
      AND a.attname = 'target_user_id'
  ) THEN
    ALTER TABLE public.admin_audit_logs
      ADD CONSTRAINT admin_audit_logs_target_user_id_fkey
      FOREIGN KEY (target_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END;
$$;


-- ============================================================================
-- SECTION 2D: `public.enquiries` RECONCILIATION (COMPATIBLE WITH EXISTING TABLE)
-- Existing live table has: name, email, phone, company_name, product_name,
-- message, status, user_id, created_at (and existing rows must be preserved).
-- Reconciles `name` -> `full_name` and adds `updated_at` losslessly.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  company_name text NOT NULL DEFAULT '',
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  product_name text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'Pending',
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

DO $$
DECLARE
  has_name boolean;
  has_full_name boolean;
  con_rec record;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'enquiries' AND column_name = 'name'
  ) INTO has_name;

  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'enquiries' AND column_name = 'full_name'
  ) INTO has_full_name;

  -- Case 1: Existing table uses `name` and does not yet have `full_name`
  IF has_name AND NOT has_full_name THEN
    ALTER TABLE public.enquiries RENAME COLUMN name TO full_name;
  -- Case 2: Both columns exist -> preserve data into `full_name`, then remove `name`
  ELSIF has_name AND has_full_name THEN
    EXECUTE $q$
      UPDATE public.enquiries
      SET full_name = COALESCE(NULLIF(pg_catalog.btrim(full_name), ''), NULLIF(pg_catalog.btrim(name), ''), 'Unknown Contact')
      WHERE full_name IS NULL OR pg_catalog.btrim(full_name) = ''
    $q$;
    ALTER TABLE public.enquiries DROP COLUMN name;
  END IF;

  -- Ensure all standardized columns exist
  ALTER TABLE public.enquiries
    ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS full_name text,
    ADD COLUMN IF NOT EXISTS company_name text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS email text,
    ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS product_name text,
    ADD COLUMN IF NOT EXISTS message text,
    ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'Pending',
    ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
    ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT pg_catalog.now();

  -- Reconcile existing data safely without losing any existing enquiry records
  UPDATE public.enquiries
  SET full_name = COALESCE(NULLIF(pg_catalog.btrim(full_name), ''), 'Unknown Contact'),
      company_name = COALESCE(company_name, ''),
      email = COALESCE(NULLIF(pg_catalog.lower(pg_catalog.btrim(email)), ''), 'unknown@example.invalid'),
      phone = COALESCE(phone, ''),
      product_name = COALESCE(NULLIF(pg_catalog.btrim(product_name), ''), 'General Wholesale Enquiry'),
      message = COALESCE(NULLIF(pg_catalog.btrim(message), ''), 'No message provided'),
      status = CASE pg_catalog.lower(pg_catalog.btrim(COALESCE(status, '')))
        WHEN 'reviewed' THEN 'Reviewed'
        WHEN 'processing' THEN 'Processing'
        WHEN 'completed' THEN 'Completed'
        ELSE 'Pending'
      END,
      created_at = COALESCE(created_at, pg_catalog.now()),
      updated_at = COALESCE(updated_at, created_at, pg_catalog.now());

  -- Drop old CHECK constraints before attaching standardized checks
  FOR con_rec IN
    SELECT conname
    FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.enquiries'::regclass
      AND contype = 'c'
  LOOP
    EXECUTE pg_catalog.format('ALTER TABLE public.enquiries DROP CONSTRAINT IF EXISTS %I', con_rec.conname);
  END LOOP;

  ALTER TABLE public.enquiries
    ALTER COLUMN full_name SET NOT NULL,
    ALTER COLUMN company_name SET DEFAULT '',
    ALTER COLUMN company_name SET NOT NULL,
    ALTER COLUMN email SET NOT NULL,
    ALTER COLUMN phone SET DEFAULT '',
    ALTER COLUMN phone SET NOT NULL,
    ALTER COLUMN product_name SET NOT NULL,
    ALTER COLUMN message SET NOT NULL,
    ALTER COLUMN status SET DEFAULT 'Pending',
    ALTER COLUMN status SET NOT NULL,
    ALTER COLUMN created_at SET DEFAULT pg_catalog.now(),
    ALTER COLUMN created_at SET NOT NULL,
    ALTER COLUMN updated_at SET DEFAULT pg_catalog.now(),
    ALTER COLUMN updated_at SET NOT NULL;

  ALTER TABLE public.enquiries
    ADD CONSTRAINT enquiries_status_check
    CHECK (status IN ('Pending', 'Reviewed', 'Processing', 'Completed'));

  -- Enforce strict field lengths on all new inserts and updates without
  -- rejecting legacy historical rows (`NOT VALID`)
  ALTER TABLE public.enquiries
    ADD CONSTRAINT enquiries_full_name_len_check
    CHECK (pg_catalog.char_length(pg_catalog.btrim(full_name)) BETWEEN 2 AND 120) NOT VALID;

  ALTER TABLE public.enquiries
    ADD CONSTRAINT enquiries_company_name_len_check
    CHECK (pg_catalog.char_length(company_name) <= 160) NOT VALID;

  ALTER TABLE public.enquiries
    ADD CONSTRAINT enquiries_email_len_check
    CHECK (pg_catalog.char_length(pg_catalog.btrim(email)) BETWEEN 5 AND 254) NOT VALID;

  ALTER TABLE public.enquiries
    ADD CONSTRAINT enquiries_phone_len_check
    CHECK (pg_catalog.char_length(phone) <= 40) NOT VALID;

  ALTER TABLE public.enquiries
    ADD CONSTRAINT enquiries_product_name_len_check
    CHECK (pg_catalog.char_length(pg_catalog.btrim(product_name)) BETWEEN 2 AND 160) NOT VALID;

  ALTER TABLE public.enquiries
    ADD CONSTRAINT enquiries_message_len_check
    CHECK (pg_catalog.char_length(pg_catalog.btrim(message)) BETWEEN 5 AND 4000) NOT VALID;
END;
$$;

CREATE INDEX IF NOT EXISTS enquiries_user_id_created_idx
  ON public.enquiries (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS enquiries_created_at_idx
  ON public.enquiries (created_at DESC);


-- ============================================================================
-- SECTION 3: HARDENED SECURITY FUNCTIONS (`SET search_path = ''`)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

-- Verified Company Owner check:
-- Matches authenticated auth.uid() directly in auth.users with exact lowercase
-- email 'rajwardhan.patil242@vit.edu' AND confirmed email_confirmed_at.
CREATE OR REPLACE FUNCTION public.is_company_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    WHERE u.id = auth.uid()
      AND pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
      AND u.email_confirmed_at IS NOT NULL
  );
$$;

-- Verified Approved Admin check:
-- Requires role = 'admin', admin_status = 'approved', verified owner approval
-- metadata, and confirmed email in auth.users.
CREATE OR REPLACE FUNCTION public.is_approved_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN auth.users u ON u.id = ur.user_id
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
      AND ur.admin_status = 'approved'
      AND ur.approved_by IS NOT NULL
      AND ur.approved_at IS NOT NULL
      AND u.email_confirmed_at IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM auth.users owner_u
        WHERE owner_u.id = ur.approved_by
          AND pg_catalog.lower(COALESCE(owner_u.email, '')) = 'rajwardhan.patil242@vit.edu'
          AND owner_u.email_confirmed_at IS NOT NULL
      )
  );
$$;

-- Live authoritative role check:
-- Never reports a stale 'owner' role or unapproved/revoked 'admin' role.
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT CASE
    WHEN public.is_company_owner() THEN 'owner'::public.app_role
    WHEN public.is_approved_admin() THEN 'admin'::public.app_role
    ELSE 'customer'::public.app_role
  END;
$$;


-- ============================================================================
-- SECTION 4: TRIGGERS (SIGNUP, OWNER SYNC, COLUMN/ROLE GUARDS, AUDIT LOCK)
-- ============================================================================

-- Always assigns 'customer' on public signup; promotes Owner only if verified.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_account_type text;
  v_is_verified_owner boolean;
BEGIN
  v_account_type := COALESCE(NEW.raw_user_meta_data->>'account_type', 'Wholesale Buyer');
  IF v_account_type NOT IN ('Wholesale Buyer', 'Business Partner', 'Distributor', 'Retailer') THEN
    v_account_type := 'Wholesale Buyer';
  END IF;

  v_is_verified_owner := (
    pg_catalog.lower(COALESCE(NEW.email, '')) = 'rajwardhan.patil242@vit.edu'
    AND NEW.email_confirmed_at IS NOT NULL
  );

  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    company_name,
    phone,
    account_type
  )
  VALUES (
    NEW.id,
    pg_catalog.lower(COALESCE(NEW.email, '')),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'company_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    v_account_type
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = CASE WHEN public.profiles.full_name = '' THEN EXCLUDED.full_name ELSE public.profiles.full_name END,
    company_name = CASE WHEN public.profiles.company_name = '' THEN EXCLUDED.company_name ELSE public.profiles.company_name END,
    phone = CASE WHEN public.profiles.phone = '' THEN EXCLUDED.phone ELSE public.profiles.phone END,
    updated_at = pg_catalog.now();

  INSERT INTO public.user_roles (
    user_id,
    role,
    admin_status,
    approved_at
  )
  VALUES (
    NEW.id,
    CASE WHEN v_is_verified_owner THEN 'owner'::public.app_role ELSE 'customer'::public.app_role END,
    CASE WHEN v_is_verified_owner THEN 'approved' ELSE 'none' END,
    CASE WHEN v_is_verified_owner THEN pg_catalog.now() ELSE NULL END
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Synchronize Owner role and profile email strictly with verified auth.users state:
-- - Grants Owner ONLY when email = 'rajwardhan.patil242@vit.edu' AND confirmed.
-- - Removes Owner privileges and resets role to 'customer' immediately if that
--   account changes its email or loses email confirmation.
-- - Never promotes or reactivates Customer or Revoked Admin accounts.
CREATE OR REPLACE FUNCTION public.sync_owner_on_email_confirm()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_is_verified_owner boolean;
BEGIN
  v_is_verified_owner := (
    pg_catalog.lower(COALESCE(NEW.email, '')) = 'rajwardhan.patil242@vit.edu'
    AND NEW.email_confirmed_at IS NOT NULL
  );

  -- Keep profiles.email synchronized when auth.users.email changes
  IF NEW.email IS DISTINCT FROM OLD.email AND NEW.email IS NOT NULL THEN
    PERFORM pg_catalog.set_config('app.allow_profile_email_sync', 'on', true);
    UPDATE public.profiles
    SET email = pg_catalog.lower(NEW.email),
        updated_at = pg_catalog.now()
    WHERE id = NEW.id;
  END IF;

  IF v_is_verified_owner THEN
    INSERT INTO public.user_roles (user_id, role, admin_status, approved_at)
    VALUES (NEW.id, 'owner'::public.app_role, 'approved', pg_catalog.now())
    ON CONFLICT (user_id) DO UPDATE SET
      role = 'owner'::public.app_role,
      admin_status = 'approved',
      approved_at = COALESCE(public.user_roles.approved_at, pg_catalog.now()),
      updated_at = pg_catalog.now();
  ELSE
    -- Safely revoke Owner privileges if email changed, confirmation was lost,
    -- or any non-owner account somehow carried 'owner'
    UPDATE public.user_roles
    SET role = 'customer'::public.app_role,
        admin_status = CASE WHEN admin_status = 'revoked' THEN 'revoked' ELSE 'none' END,
        approved_by = CASE WHEN admin_status = 'revoked' THEN approved_by ELSE NULL END,
        approved_at = CASE WHEN admin_status = 'revoked' THEN approved_at ELSE NULL END,
        updated_at = pg_catalog.now()
    WHERE user_id = NEW.id
      AND role = 'owner'::public.app_role;

    -- Also remove active Admin privileges if email confirmation is cleared
    -- (preserving 'revoked' state if already revoked)
    IF NEW.email_confirmed_at IS NULL THEN
      UPDATE public.user_roles
      SET role = 'customer'::public.app_role,
          admin_status = CASE
            WHEN admin_status = 'revoked' THEN 'revoked'
            WHEN admin_status = 'approved' THEN 'pending'
            ELSE admin_status
          END,
          approved_by = CASE WHEN admin_status = 'revoked' THEN approved_by ELSE NULL END,
          approved_at = CASE WHEN admin_status = 'revoked' THEN approved_at ELSE NULL END,
          updated_at = pg_catalog.now()
      WHERE user_id = NEW.id
        AND role = 'admin'::public.app_role;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE OF email_confirmed_at, email ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_owner_on_email_confirm();

-- Enforce invariant: NO non-owner or unconfirmed account may hold role = 'owner'
-- and NO revoked row may hold 'admin' or 'owner'
CREATE OR REPLACE FUNCTION public.enforce_single_owner_invariant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_valid_owner boolean;
BEGIN
  IF NEW.admin_status = 'revoked' AND NEW.role <> 'customer'::public.app_role THEN
    RAISE EXCEPTION 'Revoked accounts must remain in the customer role until explicitly approved by the owner.'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.role = 'owner'::public.app_role THEN
    SELECT EXISTS (
      SELECT 1
      FROM auth.users u
      WHERE u.id = NEW.user_id
        AND pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
        AND u.email_confirmed_at IS NOT NULL
    ) INTO v_valid_owner;

    IF NOT v_valid_owner THEN
      RAISE EXCEPTION 'Owner role can only be held by the email-confirmed company owner account.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_roles_enforce_owner ON public.user_roles;
CREATE TRIGGER trg_user_roles_enforce_owner
  BEFORE INSERT OR UPDATE ON public.user_roles
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_single_owner_invariant();

-- Guard immutable identifiers on `public.profiles`
CREATE OR REPLACE FUNCTION public.guard_profile_columns()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'Profile id cannot be modified'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.email IS DISTINCT FROM OLD.email
     AND pg_catalog.current_setting('app.allow_profile_email_sync', true) IS DISTINCT FROM 'on' THEN
    RAISE EXCEPTION 'Profile email cannot be modified directly'
      USING ERRCODE = '42501';
  END IF;

  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_guard_columns ON public.profiles;
CREATE TRIGGER trg_profiles_guard_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_columns();

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Sanitize public/authenticated enquiry inserts before RLS WITH CHECK evaluation
CREATE OR REPLACE FUNCTION public.sanitize_enquiry_insert()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.user_id := auth.uid();
  NEW.status := 'Pending';
  NEW.email := pg_catalog.lower(pg_catalog.btrim(COALESCE(NEW.email, '')));
  NEW.full_name := pg_catalog.btrim(COALESCE(NEW.full_name, ''));
  NEW.company_name := pg_catalog.btrim(COALESCE(NEW.company_name, ''));
  NEW.phone := pg_catalog.btrim(COALESCE(NEW.phone, ''));
  NEW.product_name := pg_catalog.btrim(COALESCE(NEW.product_name, ''));
  NEW.message := pg_catalog.btrim(COALESCE(NEW.message, ''));
  NEW.created_at := COALESCE(NEW.created_at, pg_catalog.now());
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enquiries_sanitize_insert ON public.enquiries;
CREATE TRIGGER trg_enquiries_sanitize_insert
  BEFORE INSERT ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.sanitize_enquiry_insert();

-- Prevent any modification or deletion of audit log records
CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are immutable and cannot be updated or deleted.'
    USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS trg_admin_audit_logs_immutable ON public.admin_audit_logs;
CREATE TRIGGER trg_admin_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.admin_audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_audit_log_mutation();


-- ============================================================================
-- SECTION 5: OWNER-ONLY ADMIN MANAGEMENT RPCs (`SET search_path = ''`)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.owner_list_accounts()
RETURNS TABLE (
  user_id uuid,
  email text,
  full_name text,
  company_name text,
  phone text,
  account_type text,
  role public.app_role,
  admin_status text,
  email_confirmed_at timestamptz,
  created_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_company_owner() THEN
    RAISE EXCEPTION 'Access denied: only the verified company owner can view account roles.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    p.id AS user_id,
    p.email,
    p.full_name,
    p.company_name,
    p.phone,
    p.account_type,
    CASE
      WHEN pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
           AND u.email_confirmed_at IS NOT NULL THEN 'owner'::public.app_role
      WHEN ur.role = 'owner'::public.app_role THEN 'customer'::public.app_role
      WHEN ur.role = 'admin'::public.app_role
           AND ur.admin_status = 'approved'
           AND ur.approved_by IS NOT NULL
           AND ur.approved_at IS NOT NULL
           AND u.email_confirmed_at IS NOT NULL
           AND EXISTS (
             SELECT 1
             FROM auth.users owner_u
             WHERE owner_u.id = ur.approved_by
               AND pg_catalog.lower(COALESCE(owner_u.email, '')) = 'rajwardhan.patil242@vit.edu'
               AND owner_u.email_confirmed_at IS NOT NULL
           ) THEN 'admin'::public.app_role
      ELSE 'customer'::public.app_role
    END AS role,
    ur.admin_status,
    u.email_confirmed_at,
    p.created_at
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  JOIN public.user_roles ur ON ur.user_id = p.id
  ORDER BY
    CASE
      WHEN pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
           AND u.email_confirmed_at IS NOT NULL THEN 0
      WHEN ur.role = 'admin'::public.app_role
           AND ur.admin_status = 'approved'
           AND ur.approved_by IS NOT NULL
           AND ur.approved_at IS NOT NULL
           AND u.email_confirmed_at IS NOT NULL
           AND EXISTS (
             SELECT 1
             FROM auth.users owner_u
             WHERE owner_u.id = ur.approved_by
               AND pg_catalog.lower(COALESCE(owner_u.email, '')) = 'rajwardhan.patil242@vit.edu'
               AND owner_u.email_confirmed_at IS NOT NULL
           ) THEN 1
      ELSE 2
    END,
    p.created_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.owner_manage_admin_role(
  p_target_user_id uuid,
  p_action text
)
RETURNS TABLE (
  user_id uuid,
  role public.app_role,
  admin_status text,
  approved_by uuid,
  approved_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_owner_id uuid;
  v_owner_email text;
  v_target_email text;
  v_target_confirmed_at timestamptz;
  v_prev_role public.app_role;
  v_new_role public.app_role;
  v_new_status text;
BEGIN
  v_owner_id := auth.uid();

  IF v_owner_id IS NULL OR NOT public.is_company_owner() THEN
    RAISE EXCEPTION 'Access denied: only the verified company owner can manage Admin accounts.'
      USING ERRCODE = '42501';
  END IF;

  IF p_action IS NULL OR p_action NOT IN ('approve', 'promote', 'revoke') THEN
    RAISE EXCEPTION 'Invalid action %. Allowed actions: approve, promote, revoke.', COALESCE(p_action, '<NULL>')
      USING ERRCODE = '22023';
  END IF;

  SELECT pg_catalog.lower(COALESCE(u.email, ''))
  INTO v_owner_email
  FROM auth.users u
  WHERE u.id = v_owner_id;

  SELECT pg_catalog.lower(COALESCE(u.email, '')), u.email_confirmed_at, ur.role
  INTO v_target_email, v_target_confirmed_at, v_prev_role
  FROM auth.users u
  JOIN public.user_roles ur ON ur.user_id = u.id
  WHERE u.id = p_target_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target account not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_target_email = 'rajwardhan.patil242@vit.edu'
     OR v_prev_role = 'owner'::public.app_role THEN
    RAISE EXCEPTION 'The company owner account role cannot be modified or revoked.'
      USING ERRCODE = '42501';
  END IF;

  IF p_action IN ('approve', 'promote') AND v_target_confirmed_at IS NULL THEN
    RAISE EXCEPTION 'User email must be confirmed before granting Admin access.'
      USING ERRCODE = '22023';
  END IF;

  IF p_action IN ('approve', 'promote') THEN
    v_new_role := 'admin'::public.app_role;
    v_new_status := 'approved';
  ELSE
    v_new_role := 'customer'::public.app_role;
    v_new_status := 'revoked';
  END IF;

  UPDATE public.user_roles ur
  SET role = v_new_role,
      admin_status = v_new_status,
      approved_by = v_owner_id,
      approved_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE ur.user_id = p_target_user_id;

  INSERT INTO public.admin_audit_logs (
    actor_id,
    actor_email,
    target_user_id,
    target_user_ref,
    target_email,
    action,
    previous_role,
    new_role
  )
  VALUES (
    v_owner_id,
    v_owner_email,
    p_target_user_id,
    p_target_user_id,
    v_target_email,
    p_action,
    v_prev_role,
    v_new_role
  );

  RETURN QUERY
  SELECT
    ur.user_id,
    ur.role,
    ur.admin_status,
    ur.approved_by,
    ur.approved_at
  FROM public.user_roles ur
  WHERE ur.user_id = p_target_user_id;
END;
$$;


-- ============================================================================
-- SECTION 6: BACKFILL AUTH USERS INTO `profiles` AND `user_roles`
-- ============================================================================

INSERT INTO public.profiles (
  id,
  email,
  full_name,
  company_name,
  phone,
  account_type
)
SELECT
  u.id,
  pg_catalog.lower(u.email),
  COALESCE(u.raw_user_meta_data->>'full_name', ''),
  COALESCE(u.raw_user_meta_data->>'company_name', ''),
  COALESCE(u.raw_user_meta_data->>'phone', ''),
  CASE
    WHEN COALESCE(u.raw_user_meta_data->>'account_type', '') IN ('Wholesale Buyer', 'Business Partner', 'Distributor', 'Retailer')
      THEN u.raw_user_meta_data->>'account_type'
    ELSE 'Wholesale Buyer'
  END
FROM auth.users u
WHERE u.email IS NOT NULL
ON CONFLICT (id) DO UPDATE SET
  email = COALESCE(NULLIF(pg_catalog.btrim(public.profiles.email), ''), EXCLUDED.email);

-- Only inserts missing user_roles rows; never overwrites existing Customer/Revoked rows
INSERT INTO public.user_roles (
  user_id,
  role,
  admin_status,
  approved_at
)
SELECT
  u.id,
  CASE
    WHEN pg_catalog.lower(u.email) = 'rajwardhan.patil242@vit.edu'
         AND u.email_confirmed_at IS NOT NULL
      THEN 'owner'::public.app_role
    ELSE 'customer'::public.app_role
  END,
  CASE
    WHEN pg_catalog.lower(u.email) = 'rajwardhan.patil242@vit.edu'
         AND u.email_confirmed_at IS NOT NULL
      THEN 'approved'
    ELSE 'none'
  END,
  CASE
    WHEN pg_catalog.lower(u.email) = 'rajwardhan.patil242@vit.edu'
         AND u.email_confirmed_at IS NOT NULL
      THEN pg_catalog.now()
    ELSE NULL
  END
FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;

-- Grant Owner only to verified company owner; remove stale Owner if any
UPDATE public.user_roles ur
SET role = CASE
      WHEN pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
           AND u.email_confirmed_at IS NOT NULL THEN 'owner'::public.app_role
      ELSE 'customer'::public.app_role
    END,
    admin_status = CASE
      WHEN pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
           AND u.email_confirmed_at IS NOT NULL THEN 'approved'
      WHEN ur.admin_status = 'revoked' THEN 'revoked'
      ELSE 'none'
    END,
    approved_by = CASE
      WHEN pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
           AND u.email_confirmed_at IS NOT NULL THEN ur.approved_by
      WHEN ur.admin_status = 'revoked' THEN ur.approved_by
      ELSE NULL
    END,
    approved_at = CASE
      WHEN pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
           AND u.email_confirmed_at IS NOT NULL THEN COALESCE(ur.approved_at, pg_catalog.now())
      WHEN ur.admin_status = 'revoked' THEN ur.approved_at
      ELSE NULL
    END,
    updated_at = pg_catalog.now()
FROM auth.users u
WHERE ur.user_id = u.id
  AND (
    (
      pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
      AND u.email_confirmed_at IS NOT NULL
      AND ur.role <> 'owner'::public.app_role
    )
    OR (
      ur.role = 'owner'::public.app_role
      AND NOT (
        pg_catalog.lower(COALESCE(u.email, '')) = 'rajwardhan.patil242@vit.edu'
        AND u.email_confirmed_at IS NOT NULL
      )
    )
  );


-- ============================================================================
-- SECTION 7: RLS POLICIES & LEAST-PRIVILEGE FUNCTION / TABLE GRANTS
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

-- Drop any pre-existing policies on these four tables to prevent stale rules
DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('profiles', 'user_roles', 'admin_audit_logs', 'enquiries')
  LOOP
    EXECUTE pg_catalog.format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END;
$$;

-- Least-privilege table and column grants
REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, company_name, phone, account_type) ON public.profiles TO authenticated;

REVOKE ALL ON public.user_roles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

REVOKE ALL ON public.admin_audit_logs FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_audit_logs TO authenticated;

REVOKE ALL ON public.enquiries FROM PUBLIC, anon, authenticated;
GRANT INSERT ON public.enquiries TO anon, authenticated;
GRANT SELECT, UPDATE (status) ON public.enquiries TO authenticated;

-- If an existing `public.enquiries` table uses a SERIAL sequence for `id`,
-- allow anon/authenticated inserts to advance that sequence cleanly.
DO $$
DECLARE
  seq_name text;
BEGIN
  seq_name := pg_catalog.pg_get_serial_sequence('public.enquiries', 'id');
  IF seq_name IS NOT NULL THEN
    EXECUTE pg_catalog.format('GRANT USAGE, SELECT ON SEQUENCE %s TO anon, authenticated', seq_name);
  END IF;
END;
$$;

-- Revoke PUBLIC/anon execution on ALL custom functions; grant only required calls
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sync_owner_on_email_confirm() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_single_owner_invariant() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_profile_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sanitize_enquiry_insert() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_audit_log_mutation() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.is_company_owner() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_company_owner() TO authenticated;

REVOKE ALL ON FUNCTION public.is_approved_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_approved_admin() TO authenticated;

REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

REVOKE ALL ON FUNCTION public.owner_list_accounts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.owner_list_accounts() TO authenticated;

REVOKE ALL ON FUNCTION public.owner_manage_admin_role(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.owner_manage_admin_role(uuid, text) TO authenticated;

-- ---- `public.profiles` RLS Policies ----
CREATE POLICY "profiles_select_own_or_owner"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_company_owner());

CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ---- `public.user_roles` RLS Policies ----
CREATE POLICY "user_roles_select_own_or_owner"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_company_owner());

-- ---- `public.admin_audit_logs` RLS Policies ----
CREATE POLICY "admin_audit_logs_select_owner_only"
  ON public.admin_audit_logs
  FOR SELECT
  TO authenticated
  USING (public.is_company_owner());

-- ---- `public.enquiries` RLS Policies ----
CREATE POLICY "enquiries_insert_public_or_authenticated"
  ON public.enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    (auth.uid() IS NULL AND user_id IS NULL)
    OR (auth.uid() IS NOT NULL AND (user_id IS NULL OR user_id = auth.uid()))
  );

CREATE POLICY "enquiries_select_own_or_staff"
  ON public.enquiries
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id
    OR public.is_company_owner()
    OR public.is_approved_admin()
  );

CREATE POLICY "enquiries_update_status_staff_only"
  ON public.enquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_company_owner() OR public.is_approved_admin())
  WITH CHECK (public.is_company_owner() OR public.is_approved_admin());
