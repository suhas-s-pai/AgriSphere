-- ============================================================================
-- AGRI SPHERE MARKETPLACE: FARMER SELLING & PROFIT MAXIMIZATION SCHEMA
-- Migration 05: Location-Based Buyer Discovery, Price Offers & Profit Engine
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. CROP BUYERS (Agricultural Wholesale Shops, Mandi Traders, Bulk Buyers, FPOs)
-- Purpose: Stores verified entities willing to purchase harvested crops from farmers.
-- Includes geographic coordinates for genuine Haversine distance calculations.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.crop_buyers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL,
    buyer_type VARCHAR(50) NOT NULL CHECK (buyer_type IN (
        'wholesale_trader', 
        'apmc_trader', 
        'vegetable_fruit_shop', 
        'grocery_distributor', 
        'fpo', 
        'bulk_processor', 
        'local_market'
    )),
    license_or_gstin VARCHAR(50),
    contact_number VARCHAR(20) NOT NULL,
    alternate_contact VARCHAR(20),
    email VARCHAR(100),
    address TEXT NOT NULL,
    village_town VARCHAR(100),
    taluk VARCHAR(100),
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL DEFAULT 'Karnataka',
    pincode VARCHAR(10),
    latitude NUMERIC(10, 7) NOT NULL,
    longitude NUMERIC(10, 7) NOT NULL,
    operating_hours VARCHAR(100) DEFAULT 'Mon - Sat: 08:00 AM - 06:00 PM',
    is_verified BOOLEAN DEFAULT FALSE,
    verification_source VARCHAR(100), -- e.g. 'APMC Licensed Commission Agent', 'Department of Agriculture'
    rating NUMERIC(3, 2) DEFAULT 4.8 CHECK (rating >= 1.0 AND rating <= 5.0),
    payment_modes TEXT[] DEFAULT ARRAY['Cash', 'UPI', 'NEFT/RTGS'],
    offers_farm_pickup BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. BUYER PRICE OFFERS (Crop-Specific Procurement Rates)
-- Purpose: Tracks current buying rates offered by shops/traders for specific crops.
-- Stores unit prices, quality grade requirements, accepted quantities, and freshness timestamp.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.buyer_price_offers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id UUID NOT NULL REFERENCES public.crop_buyers(id) ON DELETE CASCADE,
    crop_name VARCHAR(100) NOT NULL,
    category VARCHAR(80) NOT NULL CHECK (category IN (
        'Vegetables', 
        'Grains & Cereals', 
        'Pulses', 
        'Commercial Crops', 
        'Oilseeds', 
        'Fruits', 
        'Spices'
    )),
    variety VARCHAR(100),
    buying_price_per_kg NUMERIC(10, 2) NOT NULL CHECK (buying_price_per_kg > 0),
    buying_price_per_quintal NUMERIC(10, 2) GENERATED ALWAYS AS (buying_price_per_kg * 100) STORED,
    standard_unit VARCHAR(20) DEFAULT 'kg' CHECK (standard_unit IN ('kg', 'quintal', 'ton')),
    min_quantity NUMERIC(10, 2) DEFAULT 10.0 CHECK (min_quantity > 0),
    max_quantity NUMERIC(10, 2), -- NULL means unlimited or subject to daily lot capacity
    quality_grade_required VARCHAR(50) DEFAULT 'Grade A' CHECK (quality_grade_required IN (
        'Grade A', 
        'Grade B', 
        'Grade C', 
        'FAQ (Fair Average Quality)', 
        'Export Quality'
    )),
    payment_terms VARCHAR(100) DEFAULT 'Instant Cash / UPI on Spot Weighment',
    data_source VARCHAR(50) DEFAULT 'verified_trader' CHECK (data_source IN (
        'agmarknet_live', 
        'verified_trader', 
        'fpo_contract', 
        'sample_demo'
    )),
    is_active BOOLEAN DEFAULT TRUE,
    price_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT unique_buyer_crop_offer UNIQUE(buyer_id, crop_name, quality_grade_required)
);

-- ----------------------------------------------------------------------------
-- 3. FARMER SELLING ENQUIRIES (Intent to Sell & Offer Negotiations)
-- Purpose: Records when a farmer submits an enquiry to sell a specific harvest lot.
-- Avoids automatic sales; requires explicit mutual confirmation between farmer & buyer.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.farmer_selling_enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES public.crop_buyers(id) ON DELETE RESTRICT,
    offer_id UUID REFERENCES public.buyer_price_offers(id) ON DELETE SET NULL,
    crop_name VARCHAR(100) NOT NULL,
    category VARCHAR(80) NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
    unit VARCHAR(20) NOT NULL CHECK (unit IN ('kg', 'quintal', 'ton')),
    quality_grade VARCHAR(50) NOT NULL,
    offered_price_per_unit NUMERIC(10, 2) NOT NULL,
    expected_price_per_unit NUMERIC(10, 2),
    estimated_distance_km NUMERIC(8, 2),
    estimated_transport_cost NUMERIC(10, 2) DEFAULT 0,
    estimated_other_expenses NUMERIC(10, 2) DEFAULT 0,
    estimated_gross_revenue NUMERIC(12, 2) NOT NULL,
    estimated_net_profit NUMERIC(12, 2) NOT NULL,
    preferred_sale_date DATE,
    delivery_mode VARCHAR(50) DEFAULT 'farmer_delivery' CHECK (delivery_mode IN ('farmer_delivery', 'buyer_pickup')),
    farmer_phone VARCHAR(20) NOT NULL,
    farmer_notes TEXT,
    status VARCHAR(30) DEFAULT 'pending' CHECK (status IN (
        'pending', 
        'contacted', 
        'accepted', 
        'in_transit', 
        'completed', 
        'declined', 
        'cancelled'
    )),
    buyer_response_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. COMPLETED FARMER TRANSACTIONS (Historical Auditing & Ledger)
-- Purpose: Records finalized sales, actual price realized, actual expenses incurred,
-- and net profit locked in, helping farmers analyze historical profitability.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.completed_farmer_sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enquiry_id UUID NOT NULL REFERENCES public.farmer_selling_enquiries(id) ON DELETE RESTRICT UNIQUE,
    farmer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES public.crop_buyers(id) ON DELETE RESTRICT,
    final_quantity NUMERIC(10, 2) NOT NULL CHECK (final_quantity > 0),
    final_price_per_unit NUMERIC(10, 2) NOT NULL CHECK (final_price_per_unit > 0),
    unit VARCHAR(20) NOT NULL,
    actual_transport_cost NUMERIC(10, 2) DEFAULT 0,
    actual_loading_cost NUMERIC(10, 2) DEFAULT 0,
    actual_other_costs NUMERIC(10, 2) DEFAULT 0,
    gross_payout NUMERIC(12, 2) NOT NULL,
    net_profit_realized NUMERIC(12, 2) NOT NULL,
    payment_reference VARCHAR(100),
    payment_status VARCHAR(30) DEFAULT 'paid' CHECK (payment_status IN ('paid', 'pending', 'partial')),
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- INDEXES FOR FAST GEOGRAPHIC & COMMODITY LOOKUPS
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_crop_buyers_coords ON public.crop_buyers(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_crop_buyers_district ON public.crop_buyers(district);
CREATE INDEX IF NOT EXISTS idx_crop_buyers_type ON public.crop_buyers(buyer_type);
CREATE INDEX IF NOT EXISTS idx_buyer_offers_crop ON public.buyer_price_offers(crop_name);
CREATE INDEX IF NOT EXISTS idx_buyer_offers_category ON public.buyer_price_offers(category);
CREATE INDEX IF NOT EXISTS idx_buyer_offers_price ON public.buyer_price_offers(buying_price_per_kg);
CREATE INDEX IF NOT EXISTS idx_enquiries_farmer ON public.farmer_selling_enquiries(farmer_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_buyer ON public.farmer_selling_enquiries(buyer_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.farmer_selling_enquiries(status);

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE public.crop_buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyer_price_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmer_selling_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.completed_farmer_sales ENABLE ROW LEVEL SECURITY;

-- 1. Buyers: Anyone can read verified buyers
CREATE POLICY "Public can view active crop buyers"
    ON public.crop_buyers FOR SELECT
    USING (is_verified = TRUE OR auth.role() = 'authenticated');

-- 2. Price Offers: Anyone can browse active price offers
CREATE POLICY "Public can view active buyer price offers"
    ON public.buyer_price_offers FOR SELECT
    USING (is_active = TRUE);

-- 3. Selling Enquiries: Farmers can view and create their own enquiries
CREATE POLICY "Farmers can view own selling enquiries"
    ON public.farmer_selling_enquiries FOR SELECT
    USING (auth.uid() = farmer_id);

CREATE POLICY "Farmers can insert selling enquiries"
    ON public.farmer_selling_enquiries FOR INSERT
    WITH CHECK (auth.uid() = farmer_id);

CREATE POLICY "Farmers can update own pending enquiries"
    ON public.farmer_selling_enquiries FOR UPDATE
    USING (auth.uid() = farmer_id AND status = 'pending');

-- 4. Completed Sales: Farmers can view their own transaction history
CREATE POLICY "Farmers can view own completed sales"
    ON public.completed_farmer_sales FOR SELECT
    USING (auth.uid() = farmer_id);
