-- ============================================================================
-- AGRISPHERE FARM LAND & POLYGON BOUNDARY SCHEMA (SUPABASE / POSTGRESQL)
-- Migration 06: Farms and Individual Measured Field Plots
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. FARMS TABLE (One farm holding record per authenticated farmer)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
    farm_name VARCHAR(150) NOT NULL DEFAULT 'My Farm Holding',
    survey_number VARCHAR(100), -- Optional farmer-entered reference; never auto-generated
    village VARCHAR(120),
    district VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    full_address TEXT,
    center_latitude NUMERIC(10, 7),
    center_longitude NUMERIC(10, 7),
    water_source VARCHAR(120),
    soil_type VARCHAR(120),
    total_area_sqm NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (total_area_sqm >= 0),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. FARM PLOTS TABLE (Polygon boundaries + geodesic area measurements)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farm_plots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    plot_name VARCHAR(150) NOT NULL,
    boundary_geojson JSONB NOT NULL,
    boundary_coordinates JSONB NOT NULL,
    centroid_latitude NUMERIC(10, 7) NOT NULL,
    centroid_longitude NUMERIC(10, 7) NOT NULL,
    area_sqm NUMERIC(14, 2) NOT NULL CHECK (area_sqm > 0),
    area_hectares NUMERIC(14, 6) NOT NULL CHECK (area_hectares > 0),
    area_acres NUMERIC(14, 6) NOT NULL CHECK (area_acres > 0),
    perimeter_m NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (perimeter_m >= 0),
    crop_name VARCHAR(120) NOT NULL,
    soil_type VARCHAR(100) NOT NULL,
    irrigation_method VARCHAR(100) NOT NULL,
    growth_stage VARCHAR(120),
    notes TEXT,
    is_approximate_measurement BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_farms_user_id ON public.farms(user_id);
CREATE INDEX IF NOT EXISTS idx_farm_plots_farm_id ON public.farm_plots(farm_id);
CREATE INDEX IF NOT EXISTS idx_farm_plots_user_id ON public.farm_plots(user_id);

-- ----------------------------------------------------------------------------
-- TRIGGER: RECALCULATE FARM TOTAL AREA ON PLOT CHANGES
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.recalculate_farm_total_area()
RETURNS TRIGGER AS $$
DECLARE
    target_farm_id UUID;
BEGIN
    target_farm_id := COALESCE(NEW.farm_id, OLD.farm_id);
    UPDATE public.farms
    SET
        total_area_sqm = COALESCE(
            (SELECT SUM(area_sqm) FROM public.farm_plots WHERE farm_id = target_farm_id),
            0
        ),
        updated_at = NOW()
    WHERE id = target_farm_id;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_recalculate_farm_total_area ON public.farm_plots;
CREATE TRIGGER trigger_recalculate_farm_total_area
AFTER INSERT OR UPDATE OR DELETE ON public.farm_plots
FOR EACH ROW EXECUTE FUNCTION public.recalculate_farm_total_area();
