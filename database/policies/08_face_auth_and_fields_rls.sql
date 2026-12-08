-- ============================================================================
-- AGRISPHERE FACE AUTHENTICATION & MULTIPLE FIELDS RLS POLICIES
-- Migration 08: Strict Ownership & Backend-Only Biometric Isolation
-- ============================================================================

ALTER TABLE public.farmer_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.face_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.face_verification_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.face_auth_audit_logs ENABLE ROW LEVEL SECURITY;

-- Ensure authenticated users can insert/update their own profile row
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 1. FARMER FIELDS POLICIES (Farmers access only their own fields)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Farmers can view their own fields" ON public.farmer_fields;
CREATE POLICY "Farmers can view their own fields"
ON public.farmer_fields FOR SELECT
USING (auth.uid() = farmer_id);

DROP POLICY IF EXISTS "Farmers can create their own fields" ON public.farmer_fields;
CREATE POLICY "Farmers can create their own fields"
ON public.farmer_fields FOR INSERT
WITH CHECK (auth.uid() = farmer_id);

DROP POLICY IF EXISTS "Farmers can update their own fields" ON public.farmer_fields;
CREATE POLICY "Farmers can update their own fields"
ON public.farmer_fields FOR UPDATE
USING (auth.uid() = farmer_id)
WITH CHECK (auth.uid() = farmer_id);

DROP POLICY IF EXISTS "Farmers can delete their own fields" ON public.farmer_fields;
CREATE POLICY "Farmers can delete their own fields"
ON public.farmer_fields FOR DELETE
USING (auth.uid() = farmer_id);

-- ----------------------------------------------------------------------------
-- 2. BIOMETRIC TABLES: BACKEND SERVICE-ROLE ONLY (No direct client access)
--    With RLS enabled and zero permissive policies for anon/authenticated roles,
--    all client-side Supabase queries to biometric tables are denied by default.
--    Only the Node.js backend using SUPABASE_SERVICE_ROLE_KEY can read/write.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Deny direct client access to face_enrollments" ON public.face_enrollments;
DROP POLICY IF EXISTS "Deny direct client access to face_verification_sessions" ON public.face_verification_sessions;
DROP POLICY IF EXISTS "Deny direct client access to face_auth_audit_logs" ON public.face_auth_audit_logs;
