-- 003_indexes.sql
-- Run after 002_tables.sql

CREATE INDEX idx_profiles_user_type ON public.profiles(user_type);
CREATE INDEX idx_profiles_username ON public.profiles(username);

CREATE INDEX idx_properties_seller_id ON public.properties(seller_id);
CREATE INDEX idx_properties_status ON public.properties(status);
CREATE INDEX idx_properties_property_type ON public.properties(property_type);
CREATE INDEX idx_properties_listing_type ON public.properties(listing_type);
CREATE INDEX idx_properties_city ON public.properties(city);
CREATE INDEX idx_properties_country ON public.properties(country);
CREATE INDEX idx_properties_price ON public.properties(price);
CREATE INDEX idx_properties_featured ON public.properties(featured) WHERE featured = TRUE;
CREATE INDEX idx_properties_created_at ON public.properties(created_at DESC);
CREATE INDEX idx_properties_active ON public.properties(status) WHERE status = 'active';
CREATE INDEX idx_properties_location ON public.properties USING GIST(location);
CREATE INDEX idx_properties_fts ON public.properties
  USING GIN(to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,'') || ' ' || coalesce(city,'')));

CREATE INDEX idx_property_media_property_id ON public.property_media(property_id);
CREATE INDEX idx_property_media_cover ON public.property_media(property_id) WHERE is_cover = TRUE;

CREATE INDEX idx_property_views_property_id ON public.property_views(property_id);
CREATE INDEX idx_property_views_viewer_id ON public.property_views(viewer_id);
CREATE INDEX idx_property_views_viewed_at ON public.property_views(viewed_at DESC);

CREATE INDEX idx_saved_properties_user_id ON public.saved_properties(user_id);
CREATE INDEX idx_saved_properties_property_id ON public.saved_properties(property_id);

CREATE INDEX idx_reservations_buyer_id ON public.reservations(buyer_id);
CREATE INDEX idx_reservations_seller_id ON public.reservations(seller_id);
CREATE INDEX idx_reservations_property_id ON public.reservations(property_id);
CREATE INDEX idx_reservations_status ON public.reservations(status);
CREATE INDEX idx_reservations_scheduled_at ON public.reservations(scheduled_at);

CREATE INDEX idx_conversations_buyer_id ON public.conversations(buyer_id);
CREATE INDEX idx_conversations_seller_id ON public.conversations(seller_id);
CREATE INDEX idx_conversations_property_id ON public.conversations(property_id);
CREATE INDEX idx_conversations_last_message_at ON public.conversations(last_message_at DESC);

CREATE INDEX idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX idx_messages_unread ON public.messages(conversation_id, is_read) WHERE is_read = FALSE;

CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_unread ON public.notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);

CREATE INDEX idx_reports_reporter_id ON public.reports(reporter_id);
CREATE INDEX idx_reports_status ON public.reports(status);
CREATE INDEX idx_reports_property_id ON public.reports(property_id);

CREATE INDEX idx_reviews_property_id ON public.reviews(property_id);
CREATE INDEX idx_reviews_seller_id ON public.reviews(seller_id);

CREATE INDEX idx_admin_log_admin_id ON public.admin_activity_log(admin_id);
CREATE INDEX idx_admin_log_created_at ON public.admin_activity_log(created_at DESC);