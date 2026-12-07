-- ============================================================================
-- AGRISPHERE PRODUCTION REPAIR MIGRATION: public.farmer_fields & RLS
-- Safe, idempotent migration (never drops or truncates existing tables/data).
-- Run this in the Supabase SQL Editor, then verify table & schema cache.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. ENSURE PROFILES COLUMNS & INSERT RLS POLICY EXIST
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS profile_completed BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS face_enrolled BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. CREATE OR REPAIR public.farmer_fields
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
-- 3. GRANTS & ROW LEVEL SECURITY POLICIES FOR public.farmer_fields
-- ----------------------------------------------------------------------------
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.farmer_fields TO authenticated;
GRANT ALL ON TABLE public.farmer_fields TO service_role;

ALTER TABLE public.farmer_fields ENABLE ROW LEVEL SECURITY;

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
-- 4. REFRESH SUPABASE POSTGREST SCHEMA CACHE
-- ----------------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';
