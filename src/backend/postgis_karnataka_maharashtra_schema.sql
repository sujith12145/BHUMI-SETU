-- ============================================================================
-- BHUMI-SETU: POSTGIS SPATIAL DATABASE SCHEMA FOR KARNATAKA & MAHARASHTRA
-- Standard: PostGIS 3.0+ / PostgreSQL 14+ / EPSG:4326 (WGS 84)
-- ============================================================================

-- Enable PostGIS extension if not already enabled
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;

-- ─── 1. ADMINISTRATIVE BOUNDARY TABLES (EPSG:4326) ──────────────────────────

-- Karnataka State Boundary Table
CREATE TABLE IF NOT EXISTS karnataka_state (
    id SERIAL PRIMARY KEY,
    state_code INT UNIQUE NOT NULL DEFAULT 29,
    state_name VARCHAR(100) NOT NULL DEFAULT 'Karnataka',
    area_sq_km NUMERIC(10, 2),
    geom GEOMETRY(MultiPolygon, 4326),
    source_name VARCHAR(255) DEFAULT 'KSRSAC / Survey of India ABDB',
    source_url VARCHAR(255) DEFAULT 'https://ksrsac.karnataka.gov.in/',
    data_as_of DATE DEFAULT '2024-01-15'
);

-- Maharashtra State Boundary Table
CREATE TABLE IF NOT EXISTS maharashtra_state (
    id SERIAL PRIMARY KEY,
    state_code INT UNIQUE NOT NULL DEFAULT 27,
    state_name VARCHAR(100) NOT NULL DEFAULT 'Maharashtra',
    area_sq_km NUMERIC(10, 2),
    geom GEOMETRY(MultiPolygon, 4326),
    source_name VARCHAR(255) DEFAULT 'MRSAC / Survey of India ABDB',
    source_url VARCHAR(255) DEFAULT 'https://mrsac.gov.in/',
    data_as_of DATE DEFAULT '2024-01-15'
);

-- Karnataka District Boundaries Table
CREATE TABLE IF NOT EXISTS karnataka_districts (
    id SERIAL PRIMARY KEY,
    district_code VARCHAR(20) UNIQUE NOT NULL,
    lgd_district_code INT UNIQUE NOT NULL,
    district_name VARCHAR(100) NOT NULL,
    headquarters VARCHAR(100),
    population_2011 INT,
    total_talukas INT,
    total_villages INT,
    geom GEOMETRY(MultiPolygon, 4326),
    source_name VARCHAR(255) DEFAULT 'KSRSAC / MoPR LGD Directory',
    source_url VARCHAR(255) DEFAULT 'https://lgdirectory.gov.in/',
    verified BOOLEAN DEFAULT TRUE
);

-- Maharashtra District Boundaries Table
CREATE TABLE IF NOT EXISTS maharashtra_districts (
    id SERIAL PRIMARY KEY,
    district_code VARCHAR(20) UNIQUE NOT NULL,
    lgd_district_code INT UNIQUE NOT NULL,
    district_name VARCHAR(100) NOT NULL,
    headquarters VARCHAR(100),
    population_2011 INT,
    total_talukas INT,
    total_villages INT,
    geom GEOMETRY(MultiPolygon, 4326),
    source_name VARCHAR(255) DEFAULT 'MRSAC / MoPR LGD Directory',
    source_url VARCHAR(255) DEFAULT 'https://lgdirectory.gov.in/',
    verified BOOLEAN DEFAULT TRUE
);

-- Karnataka Taluka Boundaries Table
CREATE TABLE IF NOT EXISTS karnataka_talukas (
    id SERIAL PRIMARY KEY,
    taluka_code VARCHAR(30) UNIQUE NOT NULL,
    lgd_taluka_code INT UNIQUE NOT NULL,
    taluka_name VARCHAR(100) NOT NULL,
    district_name VARCHAR(100) NOT NULL,
    lgd_district_code INT REFERENCES karnataka_districts(lgd_district_code),
    villages_count INT,
    geom GEOMETRY(MultiPolygon, 4326),
    source_name VARCHAR(255) DEFAULT 'KSRSAC WMS Services'
);

-- Maharashtra Taluka Boundaries Table
CREATE TABLE IF NOT EXISTS maharashtra_talukas (
    id SERIAL PRIMARY KEY,
    taluka_code VARCHAR(30) UNIQUE NOT NULL,
    lgd_taluka_code INT UNIQUE NOT NULL,
    taluka_name VARCHAR(100) NOT NULL,
    district_name VARCHAR(100) NOT NULL,
    lgd_district_code INT REFERENCES maharashtra_districts(lgd_district_code),
    villages_count INT,
    geom GEOMETRY(MultiPolygon, 4326),
    source_name VARCHAR(255) DEFAULT 'MRSAC GeoMaharashtra Services'
);

-- Karnataka Village Boundaries Table
CREATE TABLE IF NOT EXISTS karnataka_villages (
    id SERIAL PRIMARY KEY,
    village_code INT UNIQUE NOT NULL,
    village_name VARCHAR(150) NOT NULL,
    lgd_taluka_code INT REFERENCES karnataka_talukas(lgd_taluka_code),
    lgd_district_code INT REFERENCES karnataka_districts(lgd_district_code),
    population_2011 INT,
    geom GEOMETRY(MultiPolygon, 4326),
    is_approximate BOOLEAN DEFAULT TRUE,
    source_name VARCHAR(255) DEFAULT 'KSRSAC / Census 2011'
);

-- Maharashtra Village Boundaries Table
CREATE TABLE IF NOT EXISTS maharashtra_villages (
    id SERIAL PRIMARY KEY,
    village_code INT UNIQUE NOT NULL,
    village_name VARCHAR(150) NOT NULL,
    lgd_taluka_code INT REFERENCES maharashtra_talukas(lgd_taluka_code),
    lgd_district_code INT REFERENCES maharashtra_districts(lgd_district_code),
    population_2011 INT,
    geom GEOMETRY(MultiPolygon, 4326),
    is_approximate BOOLEAN DEFAULT TRUE,
    source_name VARCHAR(255) DEFAULT 'MRSAC / Census 2011'
);

-- ─── 2. LOCAL GOVERNMENT DIRECTORY (LGD) MASTER CODES TABLE ──────────────────

CREATE TABLE IF NOT EXISTS lgd_codes (
    id SERIAL PRIMARY KEY,
    state_code INT NOT NULL,
    state_name VARCHAR(100) NOT NULL,
    district_code INT NOT NULL,
    district_name VARCHAR(100) NOT NULL,
    taluka_code INT NOT NULL,
    taluka_name VARCHAR(100) NOT NULL,
    village_code INT NOT NULL UNIQUE,
    village_name VARCHAR(150) NOT NULL,
    population_2011 INT,
    source_url VARCHAR(255) DEFAULT 'https://lgdirectory.gov.in/',
    data_status VARCHAR(50) DEFAULT 'PARTIAL LGD DATA'
);

-- ─── 3. LAND PARCEL TABLES (STATE SPECIFIC SCHEMAS) ─────────────────────────

-- Karnataka Bhoomi Parcels Table (500 Parcels)
CREATE TABLE IF NOT EXISTS karnataka_parcels (
    id VARCHAR(50) PRIMARY KEY,
    ulpin VARCHAR(50) UNIQUE NOT NULL,
    survey_no VARCHAR(50) NOT NULL, -- e.g. 123/2A
    project_id VARCHAR(50) NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    district_name VARCHAR(100) NOT NULL,
    taluka_name VARCHAR(100) NOT NULL,
    village_name VARCHAR(150) NOT NULL,
    survey_area_acres NUMERIC(8, 2) NOT NULL,
    guntas INT NOT NULL, -- 1 acre = 40 guntas
    karnataka_land_type VARCHAR(50) CHECK (karnataka_land_type IN ('Dry (Jirayat)', 'Wet (Bagayat)', 'Garden (Tophan)', 'Kharab (unusable)')),
    lgd_district_code INT,
    status VARCHAR(50) NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    dispute_reason TEXT,
    owner_names TEXT NOT NULL, -- Kannada / Indian Pattadar Names
    aadhaar_masked VARCHAR(20) NOT NULL, -- XXXX-XXXX-1234
    bank_account_masked VARCHAR(30),
    compensation_assessed_lakhs NUMERIC(12, 2),
    compensation_paid_lakhs NUMERIC(12, 2),
    market_rate_per_acre_lakhs NUMERIC(10, 2),
    geom GEOMETRY(Polygon, 4326) NOT NULL,
    -- Mandatory Data Provenance Fields
    source_name VARCHAR(255) NOT NULL DEFAULT 'SYNTHETIC DEMO DATA – based on Karnataka Bhoomi structure',
    generated_by VARCHAR(100) NOT NULL DEFAULT 'BHUMI-SETU Python Seed Script',
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Maharashtra Mahabhulekh Parcels Table (500 Parcels)
CREATE TABLE IF NOT EXISTS maharashtra_parcels (
    id VARCHAR(50) PRIMARY KEY,
    ulpin VARCHAR(50) UNIQUE NOT NULL,
    gat_no VARCHAR(50) NOT NULL, -- e.g. Gat No. 142/7A
    extract_712_no VARCHAR(80) NOT NULL, -- 7/12 extract reference
    project_id VARCHAR(50) NOT NULL,
    project_name VARCHAR(255) NOT NULL,
    district_name VARCHAR(100) NOT NULL,
    taluka_name VARCHAR(100) NOT NULL,
    village_name VARCHAR(150) NOT NULL,
    survey_area_hectares NUMERIC(8, 2) NOT NULL, -- Hectares (ha)
    survey_area_acres NUMERIC(8, 2) NOT NULL, -- Converted Acres
    maharashtra_land_type VARCHAR(50) CHECK (maharashtra_land_type IN ('Jirayat (Rainfed)', 'Bagayat (Irrigated)', 'Tophan (Orchard)', 'Pot Kharaba (Uncultivable)')),
    lgd_district_code INT,
    status VARCHAR(50) NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    dispute_reason TEXT,
    owner_names TEXT NOT NULL, -- Marathi / Indian Pattadar Names
    aadhaar_masked VARCHAR(20) NOT NULL, -- XXXX-XXXX-1234
    bank_account_masked VARCHAR(30),
    compensation_assessed_lakhs NUMERIC(12, 2),
    compensation_paid_lakhs NUMERIC(12, 2),
    market_rate_per_ha_lakhs NUMERIC(10, 2),
    geom GEOMETRY(Polygon, 4326) NOT NULL,
    -- Mandatory Data Provenance Fields
    source_name VARCHAR(255) NOT NULL DEFAULT 'SYNTHETIC DEMO DATA – based on Maharashtra Mahabhulekh structure',
    generated_by VARCHAR(100) NOT NULL DEFAULT 'BHUMI-SETU Python Seed Script',
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ─── 4. SPATIAL INDEXES FOR FAST POSTGIS QUERYING ────────────────────────────

CREATE INDEX IF NOT EXISTS idx_karnataka_districts_geom ON karnataka_districts USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_maharashtra_districts_geom ON maharashtra_districts USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_karnataka_parcels_geom ON karnataka_parcels USING GIST (geom);
CREATE INDEX IF NOT EXISTS idx_maharashtra_parcels_geom ON maharashtra_parcels USING GIST (geom);

-- LGD Codes fast lookup index
CREATE INDEX IF NOT EXISTS idx_lgd_codes_state_dist ON lgd_codes (state_code, district_code);
