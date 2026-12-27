-- ============================================================================
-- BHUMI-SETU: MULTILINGUAL I18N SUPPORT (HINDI & REGIONAL LANGUAGES)
-- PostgreSQL DDL Schema Definition (Part I)
-- ============================================================================

-- 1. User Preferences Table
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL,
  language VARCHAR(10) DEFAULT 'en' CHECK (language IN ('en', 'hi', 'te', 'mr', 'ta')),
  timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
  date_format VARCHAR(20) DEFAULT 'DD/MM/YYYY',
  number_format VARCHAR(20) DEFAULT 'IN',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Translation Keys & Multi-Language Dictionary Table
CREATE TABLE IF NOT EXISTS translation_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key_path VARCHAR(200) UNIQUE NOT NULL,
  en_text TEXT NOT NULL,
  hi_text TEXT,
  te_text TEXT,
  mr_text TEXT,
  ta_text TEXT,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Seed Core Translation Keys
INSERT INTO translation_keys (id, key_path, en_text, hi_text, te_text, mr_text, ta_text)
VALUES
  (gen_random_uuid(), 'appTitle', 'BHUMI-SETU', 'भूमि-सेतु', 'భూమి-సేతు', 'भूमी-सेतू', 'பூமி-சேது'),
  (gen_random_uuid(), 'common.login', 'Login', 'लॉगिन', 'లాగిన్', 'लॉगिन', 'உள்நுழைவு'),
  (gen_random_uuid(), 'common.save', 'Save', 'सहेजें', 'సేవ్ చేయండి', 'जतन करा', 'சேமி'),
  (gen_random_uuid(), 'nav.commandCenter', 'Command Center', 'कमांड सेंटर', 'కమాండ్ సెంటర్', 'कमांड सेंटर', 'கட்டளை மையம்'),
  (gen_random_uuid(), 'nav.landRecords', 'Smart Land Records', 'स्मार्ट भूमि रिकॉर्ड', 'స్మార్ట్ ల్యాండ్ రికార్డులు', 'स्मार्ट जमीन नोंदी', 'ஸ்மார்ட் நிலப் பதிவுகள்'),
  (gen_random_uuid(), 'nav.compensation', 'Compensation Center', 'मुआवजा केंद्र', 'పరిహారం సెంటర్', 'नुकसानभरपाई केंद्र', 'இழப்பீட்டு மையம்')
ON CONFLICT (key_path) DO NOTHING;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_pref_lang ON user_preferences(user_id, language);
CREATE INDEX IF NOT EXISTS idx_trans_key_path ON translation_keys(key_path);
