-- =========================================================================
-- BHUMI-SETU SUPABASE MIGRATION 01: Core Auth, Organizations, Jurisdictions & RBAC
-- Aligns existing PostgreSQL architecture with Supabase Auth & RLS
-- =========================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Organizations
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    org_type VARCHAR(50) NOT NULL, -- CENTRAL_MINISTRY, STATE_DEPT, DISTRICT_ADMIN, PROJECT_AGENCY, PUBLIC
    state VARCHAR(100),
    district VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Jurisdictions
CREATE TABLE IF NOT EXISTS public.jurisdictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    level VARCHAR(30) NOT NULL, -- NATIONAL, STATE, DISTRICT, PROJECT, PUBLIC
    state VARCHAR(100),
    district VARCHAR(100),
    tehsil VARCHAR(100),
    display_name VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Roles
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    hierarchy_level INTEGER NOT NULL DEFAULT 5, -- 1=Central, 2=State, 3=District, 4=Operational, 5=Citizen
    is_system_role BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Permissions
CREATE TABLE IF NOT EXISTS public.permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(50) NOT NULL, -- DASHBOARD, PROJECT, PARCEL, COMPENSATION, RR, DOCUMENT, WORKFLOW, AUDIT, ADMIN
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Role Permissions Junction
CREATE TABLE IF NOT EXISTS public.role_permissions (
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES public.permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 6. Application User Profiles (Extended from Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    user_id UUID PRIMARY KEY, -- References auth.users(id) in Supabase Auth
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(30),
    full_name VARCHAR(255) NOT NULL,
    designation VARCHAR(150) NOT NULL,
    department VARCHAR(150) NOT NULL,
    organization_id UUID REFERENCES public.organizations(id),
    status VARCHAR(30) NOT NULL DEFAULT 'ACCESS_REQUESTED', 
    -- ACCESS_REQUESTED, UNDER_REVIEW, CORRECTION_REQUIRED, APPROVED, REJECTED, ACTIVATED, SUSPENDED, REVOKED
    is_demo BOOLEAN DEFAULT TRUE, -- Explicit hackathon demo designation
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
);

-- 7. User Roles (Supports multi-role if authorized)
CREATE TABLE IF NOT EXISTS public.user_roles (
    user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE,
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE,
    assigned_by UUID,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, role_id)
);

-- 8. User Jurisdictions (Enforces geographic & institutional boundaries)
CREATE TABLE IF NOT EXISTS public.user_jurisdictions (
    user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE,
    jurisdiction_id UUID REFERENCES public.jurisdictions(id) ON DELETE CASCADE,
    assigned_by UUID,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, jurisdiction_id)
);

-- Indexes for high-frequency queries
CREATE INDEX IF NOT EXISTS idx_profiles_employee_id ON public.profiles(employee_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_jurisdictions_state_district ON public.jurisdictions(state, district);
