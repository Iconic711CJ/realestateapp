-- 008_realtime.sql
-- Run after 007_storage.sql
-- Enables Postgres realtime CDC on the tables that need live updates

ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.reservations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.properties;


-- 009_seed.sql
-- Default platform settings. Run last.

INSERT INTO public.platform_settings (key, value, description) VALUES
  ('app_name',               '"Real Estate Platform"',                                  'Application display name'),
  ('allow_registration',     'true',                                                    'Toggle new user registrations on/off'),
  ('require_email_verify',   'true',                                                    'Require email verification on signup'),
  ('auto_approve_listings',  'false',                                                   'Skip admin review queue for new listings'),
  ('max_images_per_listing', '10',                                                      'Max images a seller can upload per property'),
  ('max_videos_per_listing', '1',                                                       'Max videos per listing'),
  ('featured_listing_days',  '30',                                                      'Days a featured listing stays promoted'),
  ('free_plan_max_listings', '3',                                                       'Max active listings on free plan'),
  ('supported_currencies',   '["USD","EUR","GBP","ZAR","NGN","KES","GHS","ZMW"]',       'Currencies available in listing form'),
  ('maintenance_mode',       'false',                                                   'Put entire app in maintenance mode')
ON CONFLICT (key) DO NOTHING;

-- HOW TO CREATE YOUR SUPER ADMIN:
-- 1. Register a normal account through the app UI
-- 2. Run the query below replacing the email address:
--
-- UPDATE public.profiles
-- SET user_type = 'super_admin'
-- WHERE email = 'your-email@example.com';