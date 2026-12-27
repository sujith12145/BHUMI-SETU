-- ============================================================================
-- BHUMI-SETU: AUTOMATIC COMPENSATION CALCULATOR (RFCTLARR ACT 2013)
-- PostgreSQL DDL Schema Definition (Part G)
-- ============================================================================

-- 1. Compensation Calculations Table (Schedule I)
CREATE TABLE IF NOT EXISTS compensation_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parcel_id UUID NOT NULL,
  family_id UUID,
  land_area DECIMAL(12,4) NOT NULL, -- In acres
  circle_rate DECIMAL(15,2) NOT NULL, -- Per acre rate (₹)
  comparable_sales JSONB NOT NULL, -- Array of SRO sale deeds with weights
  multiplier DECIMAL(4,2) NOT NULL, -- Rural 1.25x - 2.0x, Urban 1.0x - 1.5x
  land_value DECIMAL(15,2) NOT NULL, -- Market Value x Multiplier x Area
  assets_value DECIMAL(15,2) DEFAULT 0.00, -- Structures value
  trees_value DECIMAL(15,2) DEFAULT 0.00, -- Trees value
  crops_value DECIMAL(15,2) DEFAULT 0.00, -- Standing crops value
  subtotal DECIMAL(15,2) NOT NULL, -- Total land + assets + trees + crops
  solatium DECIMAL(15,2) NOT NULL, -- 100% of adjusted land value
  additional_interest DECIMAL(15,2) NOT NULL, -- 12% p.a. simple interest
  total_compensation DECIMAL(15,2) NOT NULL, -- Final statutory award total
  calculation_basis JSONB NOT NULL, -- Detailed breakdown payload
  calculated_by UUID NOT NULL,
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(30) NOT NULL DEFAULT 'CALCULATED' CHECK (status IN ('CALCULATED', 'SUBMITTED', 'REVISED', 'APPROVED', 'DISBURSED'))
);

-- 2. Rehabilitation & Resettlement Entitlements Table (Schedules II & III)
CREATE TABLE IF NOT EXISTS rr_entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL,
  housing_amount DECIMAL(15,2) NOT NULL DEFAULT 150000.00, -- ₹1,50,000 rural housing grant
  land_for_land_area DECIMAL(12,4) DEFAULT 0.0000, -- 25% of acquired area
  subsistence_allowance DECIMAL(15,2) NOT NULL DEFAULT 36000.00, -- ₹3,000 x 12 months = ₹36,000
  transportation DECIMAL(15,2) NOT NULL DEFAULT 50000.00, -- ₹50,000 one-time
  resettlement_grant DECIMAL(15,2) NOT NULL DEFAULT 50000.00, -- ₹50,000 one-time
  training_amount DECIMAL(15,2) DEFAULT 25000.00, -- ₹25,000 artisan training
  employment_value DECIMAL(15,2) NOT NULL DEFAULT 500000.00, -- ₹5,00,000 cash grant vs job
  total_entitlement DECIMAL(15,2) NOT NULL,
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Sub-Registrar Office (SRO) Circle Rates Table
CREATE TABLE IF NOT EXISTS circle_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_code VARCHAR(10) NOT NULL,
  district_code VARCHAR(10) NOT NULL,
  land_type VARCHAR(50) NOT NULL, -- Wet (Bagayat), Dry (Jirayat), Commercial, Residential
  rate_per_unit DECIMAL(15,2) NOT NULL,
  unit VARCHAR(20) NOT NULL DEFAULT 'ACRE' CHECK (unit IN ('ACRE', 'HECTARE', 'SQ_FT')),
  effective_year INTEGER NOT NULL DEFAULT 2023,
  source VARCHAR(100) NOT NULL, -- AP Registration Dept Guidance Value 2023
  CONSTRAINT unq_circle_rate UNIQUE (state_code, district_code, land_type, effective_year)
);

-- Seed SRO Circle Rates for Guntur District AP
INSERT INTO circle_rates (id, state_code, district_code, land_type, rate_per_unit, unit, effective_year, source)
VALUES
  (gen_random_uuid(), 'AP', 'GNT', 'Wet (Bagayat)', 1800000.00, 'ACRE', 2023, 'AP Registration Dept Guidance Value 2023 (Thullur SRO)'),
  (gen_random_uuid(), 'AP', 'GNT', 'Dry (Jirayat)', 1200000.00, 'ACRE', 2023, 'AP Registration Dept Guidance Value 2023 (Thullur SRO)'),
  (gen_random_uuid(), 'AP', 'GNT', 'Commercial', 8500000.00, 'ACRE', 2023, 'AP Registration Dept SRO Guidance Value 2023'),
  (gen_random_uuid(), 'AP', 'GNT', 'Residential', 6000000.00, 'ACRE', 2023, 'AP Registration Dept SRO Guidance Value 2023')
ON CONFLICT (state_code, district_code, land_type, effective_year) DO NOTHING;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_comp_calc_parcel ON compensation_calculations(parcel_id);
CREATE INDEX IF NOT EXISTS idx_rr_entitlements_family ON rr_entitlements(family_id);
CREATE INDEX IF NOT EXISTS idx_circle_rates_lookup ON circle_rates(state_code, district_code, land_type);
