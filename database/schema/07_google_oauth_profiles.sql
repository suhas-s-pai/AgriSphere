-- ============================================================================
-- AGRISPHERE GOOGLE OAUTH PROFILE MIGRATION (SUPABASE / POSTGRESQL)
-- Migration 07: Google OAuth Metadata, Account Matching & Onboarding Support
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS avatar_url TEXT,
  ADD COLUMN IF NOT EXISTS auth_provider VARCHAR(50) DEFAULT 'google',
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE;

-- Expand role constraint to support all AgriSphere account types
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('farmer', 'buyer', 'shop', 'fpo', 'supplier', 'expert', 'admin', 'trader'));

-- Ensure normalized email uniqueness when email is present (prevents duplicate Google accounts)
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_normalized_email_unique
  ON public.profiles (LOWER(TRIM(email)))
  WHERE email IS NOT NULL;
