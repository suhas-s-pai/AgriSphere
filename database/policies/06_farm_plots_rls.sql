-- ============================================================================
-- AGRISPHERE FARM LAND & POLYGON BOUNDARY RLS POLICIES
-- Migration 06: Strict User Isolation for Farms and Farm Plots
-- ============================================================================

ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farm_plots ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. FARMS POLICIES (Private to Owner)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Farmers can view their own farm" ON public.farms;
CREATE POLICY "Farmers can view their own farm"
ON public.farms FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Farmers can create their own farm" ON public.farms;
CREATE POLICY "Farmers can create their own farm"
ON public.farms FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Farmers can update their own farm" ON public.farms;
CREATE POLICY "Farmers can update their own farm"
ON public.farms FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Farmers can delete their own farm" ON public.farms;
CREATE POLICY "Farmers can delete their own farm"
ON public.farms FOR DELETE
USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 2. FARM PLOTS POLICIES (Private to Owner & Owned Farm)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Farmers can view their own farm plots" ON public.farm_plots;
CREATE POLICY "Farmers can view their own farm plots"
ON public.farm_plots FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Farmers can create plots in their own farm" ON public.farm_plots;
CREATE POLICY "Farmers can create plots in their own farm"
ON public.farm_plots FOR INSERT
WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
        SELECT 1 FROM public.farms f
        WHERE f.id = farm_id AND f.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Farmers can update their own farm plots" ON public.farm_plots;
CREATE POLICY "Farmers can update their own farm plots"
ON public.farm_plots FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
        SELECT 1 FROM public.farms f
        WHERE f.id = farm_id AND f.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Farmers can delete their own farm plots" ON public.farm_plots;
CREATE POLICY "Farmers can delete their own farm plots"
ON public.farm_plots FOR DELETE
USING (auth.uid() = user_id);
