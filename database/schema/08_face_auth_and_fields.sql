-- ============================================================================
-- AGRISPHERE FACE AUTHENTICATION, ONBOARDING & MULTIPLE FIELDS SCHEMA
-- Migration 08: Farmer Profiles, Multiple Fields, Encrypted Face Templates,
--               Liveness Verification Sessions & Biometric Audit Logs
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. EXTEND PROFILES FOR COMBINED ONBOARDING & FACE ENROLLMENT STATUS
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS profile_completed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS face_enrolled BOOLEAN NOT NULL DEFAULT FALSE;

-- ----------------------------------------------------------------------------
-- 2. FARMER FIELDS TABLE (Multiple Agricultural Fields per Farmer)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farmer_fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    field_name VARCHAR(150) NOT NULL,
    address TEXT NOT NULL,
    latitude NUMERIC(10, 7) NOT NULL CHECK (latitude >= -90 AND latitude <= 90),
    longitude NUMERIC(10, 7) NOT NULL CHECK (longitude >= -180 AND longitude <= 180),
    city VARCHAR(120),
    district VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    crop_name VARCHAR(120),
    area_acres NUMERIC(10, 2) CHECK (area_acres IS NULL OR area_acres > 0),
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_farmer_fields_farmer_id ON public.farmer_fields(farmer_id);
CREATE INDEX IF NOT EXISTS idx_farmer_fields_active ON public.farmer_fields(farmer_id, is_active);

-- ----------------------------------------------------------------------------
-- 3. FACE ENROLLMENTS TABLE (AES-256-GCM Encrypted 128-d Descriptors)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.face_enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
    encrypted_template TEXT NOT NULL,
    model_version VARCHAR(80) NOT NULL DEFAULT 'vladmandic-face-api-resnet34-128d',
    enrollment_status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (enrollment_status IN ('active', 'revoked')),
    quality_score NUMERIC(5, 3),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_face_enrollments_farmer_id ON public.face_enrollments(farmer_id);

-- ----------------------------------------------------------------------------
-- 4. FACE VERIFICATION SESSIONS TABLE (Single-Use Challenges & Tokens)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.face_verification_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    challenge_type VARCHAR(30) NOT NULL CHECK (challenge_type IN ('look_left', 'look_right')),
    challenge_nonce VARCHAR(128) NOT NULL UNIQUE,
    challenge_status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (challenge_status IN ('pending', 'verified', 'failed', 'expired', 'consumed')),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    consumed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_face_verif_sessions_farmer_id ON public.face_verification_sessions(farmer_id);

-- ----------------------------------------------------------------------------
-- 5. FACE AUTH AUDIT LOGS (No Biometric Content Stored)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.face_auth_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    event_type VARCHAR(60) NOT NULL,
    result VARCHAR(30) NOT NULL CHECK (result IN ('success', 'failure', 'blocked')),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_face_auth_audit_farmer_id ON public.face_auth_audit_logs(farmer_id);
CREATE INDEX IF NOT EXISTS idx_face_auth_audit_created_at ON public.face_auth_audit_logs(created_at DESC);
