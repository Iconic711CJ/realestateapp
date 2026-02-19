-- 002_tables.sql
-- Run after 001_enums.sql

-- Enable PostGIS extension (required for GEOGRAPHY type and geo queries)
-- If CREATE EXTENSION fails, go to:
-- Supabase Dashboard > Database > Extensions > search "postgis" > toggle ON
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;

CREATE TABLE public.profiles (
  id                  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name           TEXT,
  username            TEXT UNIQUE,
  avatar_url          TEXT,
  cover_photo_url     TEXT,
  phone               TEXT,
  whatsapp            TEXT,
  email               TEXT,
  user_type           user_type NOT NULL DEFAULT 'buyer',
  bio                 TEXT,
  website             TEXT,
  location_city       TEXT,
  location_country    TEXT,
  verified            BOOLEAN NOT NULL DEFAULT FALSE,
  is_banned           BOOLEAN NOT NULL DEFAULT FALSE,
  ban_reason          TEXT,
  total_listings      INT NOT NULL DEFAULT 0,
  total_sales         INT NOT NULL DEFAULT 0,
  response_rate       NUMERIC(5,2),
  response_time_hours NUMERIC(6,2),
  rating              NUMERIC(3,2),
  total_reviews       INT NOT NULL DEFAULT 0,
  last_seen_at        TIMESTAMPTZ,
  push_token          TEXT,
  notification_prefs  JSONB NOT NULL DEFAULT '{"new_message": true, "reservation_updates": true, "property_updates": true, "marketing": false}',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.properties (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id           UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title               TEXT NOT NULL,
  slug                TEXT UNIQUE,
  description         TEXT,
  property_type       property_type NOT NULL,
  listing_type        listing_type NOT NULL,
  status              property_status NOT NULL DEFAULT 'pending_review',
  price               NUMERIC(15,2) NOT NULL,
  price_negotiable    BOOLEAN NOT NULL DEFAULT FALSE,
  currency            TEXT NOT NULL DEFAULT 'USD',
  price_per_sqft      NUMERIC(12,2),
  condition           property_condition,
  furnishing          furnishing_status,
  address             TEXT,
  city                TEXT NOT NULL,
  state               TEXT,
  country             TEXT NOT NULL,
  zip_code            TEXT,
  latitude            NUMERIC(10,7),
  longitude           NUMERIC(10,7),
  location            GEOGRAPHY(POINT, 4326),
  bedrooms            SMALLINT,
  bathrooms           SMALLINT,
  toilets             SMALLINT,
  parking_spaces      SMALLINT,
  floors              SMALLINT,
  floor_number        SMALLINT,
  area_sqft           NUMERIC(12,2),
  lot_area_sqft       NUMERIC(12,2),
  year_built          SMALLINT,
  amenities           TEXT[] NOT NULL DEFAULT '{}',
  nearby              TEXT[] NOT NULL DEFAULT '{}',
  tags                TEXT[] NOT NULL DEFAULT '{}',
  cover_image_url     TEXT,
  featured            BOOLEAN NOT NULL DEFAULT FALSE,
  featured_until      TIMESTAMPTZ,
  rejection_reason    TEXT,
  admin_notes         TEXT,
  reviewed_by         UUID REFERENCES public.profiles(id),
  reviewed_at         TIMESTAMPTZ,
  views_count         INT NOT NULL DEFAULT 0,
  saves_count         INT NOT NULL DEFAULT 0,
  inquiries_count     INT NOT NULL DEFAULT 0,
  reservations_count  INT NOT NULL DEFAULT 0,
  available_from      DATE,
  is_deleted          BOOLEAN NOT NULL DEFAULT FALSE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.property_media (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id   UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  url           TEXT NOT NULL,
  storage_path  TEXT NOT NULL,
  media_type    media_type NOT NULL DEFAULT 'image',
  is_cover      BOOLEAN NOT NULL DEFAULT FALSE,
  caption       TEXT,
  width         INT,
  height        INT,
  duration_sec  NUMERIC(8,2),
  file_size_kb  INT,
  sort_order    SMALLINT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.property_views (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id   UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  viewer_id     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ip_hash       TEXT,
  user_agent    TEXT,
  viewed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.saved_properties (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_id   UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, property_id)
);

CREATE TABLE public.reservations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id         UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  buyer_id            UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id           UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  scheduled_at        TIMESTAMPTZ NOT NULL,
  duration_mins       SMALLINT NOT NULL DEFAULT 60,
  status              reservation_status NOT NULL DEFAULT 'pending',
  notes               TEXT,
  seller_notes        TEXT,
  meeting_type        TEXT NOT NULL DEFAULT 'in_person',
  meeting_link        TEXT,
  cancelled_at        TIMESTAMPTZ,
  cancelled_by        UUID REFERENCES public.profiles(id),
  cancellation_reason TEXT,
  completed_at        TIMESTAMPTZ,
  reminder_sent       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.conversations (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id            UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  buyer_id               UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id              UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  last_message           TEXT,
  last_message_at        TIMESTAMPTZ,
  buyer_unread           INT NOT NULL DEFAULT 0,
  seller_unread          INT NOT NULL DEFAULT 0,
  is_archived_by_buyer   BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived_by_seller  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(property_id, buyer_id, seller_id)
);

CREATE TABLE public.messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content         TEXT,
  attachment_url  TEXT,
  attachment_type TEXT,
  is_read         BOOLEAN NOT NULL DEFAULT FALSE,
  read_at         TIMESTAMPTZ,
  is_deleted      BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type        notification_type NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  read_at     TIMESTAMPTZ,
  action_url  TEXT,
  metadata    JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.reports (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  report_type      report_type NOT NULL,
  property_id      UUID REFERENCES public.properties(id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason           TEXT NOT NULL,
  description      TEXT,
  evidence_urls    TEXT[] DEFAULT '{}',
  status           report_status NOT NULL DEFAULT 'open',
  admin_notes      TEXT,
  resolved_by      UUID REFERENCES public.profiles(id),
  resolved_at      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.reviews (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id    UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  reservation_id UUID NOT NULL REFERENCES public.reservations(id) ON DELETE CASCADE,
  reviewer_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating         SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment        TEXT,
  is_published   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(reservation_id, reviewer_id)
);

CREATE TABLE public.admin_activity_log (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action      TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id   UUID NOT NULL,
  notes       TEXT,
  metadata    JSONB NOT NULL DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.platform_settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  description TEXT,
  updated_by  UUID REFERENCES public.profiles(id),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.seller_subscriptions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan           TEXT NOT NULL DEFAULT 'free',
  max_listings   INT NOT NULL DEFAULT 3,
  max_media      INT NOT NULL DEFAULT 10,
  featured_slots INT NOT NULL DEFAULT 0,
  starts_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at     TIMESTAMPTZ,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);