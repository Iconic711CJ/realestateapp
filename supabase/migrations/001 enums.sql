-- 001_enums.sql
-- Run this first before any other migration

CREATE TYPE user_type AS ENUM (
  'buyer',
  'seller',
  'admin',
  'super_admin'
);

CREATE TYPE property_type AS ENUM (
  'apartment',
  'house',
  'villa',
  'land',
  'commercial',
  'office',
  'warehouse',
  'farm',
  'townhouse',
  'studio'
);

CREATE TYPE listing_type AS ENUM (
  'sale',
  'rent',
  'lease',
  'short_term_rent'
);

CREATE TYPE property_status AS ENUM (
  'draft',
  'pending_review',
  'active',
  'rejected',
  'sold',
  'rented',
  'archived'
);

CREATE TYPE reservation_status AS ENUM (
  'pending',
  'confirmed',
  'cancelled_by_buyer',
  'cancelled_by_seller',
  'completed',
  'no_show'
);

CREATE TYPE media_type AS ENUM (
  'image',
  'video',
  'floor_plan',
  'virtual_tour'
);

CREATE TYPE notification_type AS ENUM (
  'reservation_created',
  'reservation_confirmed',
  'reservation_cancelled',
  'reservation_completed',
  'new_message',
  'property_approved',
  'property_rejected',
  'property_sold',
  'new_inquiry',
  'account_verified',
  'report_resolved',
  'system_announcement'
);

CREATE TYPE report_type AS ENUM (
  'property',
  'user'
);

CREATE TYPE report_status AS ENUM (
  'open',
  'under_review',
  'resolved',
  'dismissed'
);

CREATE TYPE property_condition AS ENUM (
  'new',
  'excellent',
  'good',
  'fair',
  'needs_renovation'
);

CREATE TYPE furnishing_status AS ENUM (
  'unfurnished',
  'semi_furnished',
  'fully_furnished'
);