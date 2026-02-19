-- 005_rpc_functions.sql
-- Run after 004_rls.sql

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.search_properties(
  p_query          TEXT DEFAULT NULL,
  p_property_type  TEXT DEFAULT NULL,
  p_listing_type   TEXT DEFAULT NULL,
  p_min_price      NUMERIC DEFAULT NULL,
  p_max_price      NUMERIC DEFAULT NULL,
  p_city           TEXT DEFAULT NULL,
  p_country        TEXT DEFAULT NULL,
  p_bedrooms_min   INT DEFAULT NULL,
  p_bathrooms_min  INT DEFAULT NULL,
  p_area_min       NUMERIC DEFAULT NULL,
  p_area_max       NUMERIC DEFAULT NULL,
  p_amenities      TEXT[] DEFAULT NULL,
  p_featured_only  BOOLEAN DEFAULT FALSE,
  p_lat            NUMERIC DEFAULT NULL,
  p_lng            NUMERIC DEFAULT NULL,
  p_radius_km      NUMERIC DEFAULT NULL,
  p_sort_by        TEXT DEFAULT 'created_at',
  p_limit          INT DEFAULT 20,
  p_offset         INT DEFAULT 0
)
RETURNS TABLE (
  id               UUID,
  title            TEXT,
  slug             TEXT,
  property_type    property_type,
  listing_type     listing_type,
  status           property_status,
  price            NUMERIC,
  currency         TEXT,
  city             TEXT,
  country          TEXT,
  bedrooms         SMALLINT,
  bathrooms        SMALLINT,
  area_sqft        NUMERIC,
  cover_image_url  TEXT,
  featured         BOOLEAN,
  views_count      INT,
  saves_count      INT,
  created_at       TIMESTAMPTZ,
  seller_id        UUID,
  seller_name      TEXT,
  seller_avatar    TEXT,
  seller_verified  BOOLEAN,
  is_saved         BOOLEAN,
  total_count      BIGINT
)
LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
DECLARE
  v_sort_sql TEXT;
BEGIN
  v_sort_sql := CASE p_sort_by
    WHEN 'price_asc'  THEN 'p.price ASC'
    WHEN 'price_desc' THEN 'p.price DESC'
    WHEN 'views'      THEN 'p.views_count DESC'
    WHEN 'area_asc'   THEN 'p.area_sqft ASC'
    ELSE 'p.created_at DESC'
  END;

  RETURN QUERY EXECUTE format('
    SELECT
      p.id, p.title, p.slug,
      p.property_type, p.listing_type, p.status,
      p.price, p.currency,
      p.city, p.country,
      p.bedrooms, p.bathrooms, p.area_sqft,
      p.cover_image_url, p.featured,
      p.views_count, p.saves_count,
      p.created_at,
      pr.id as seller_id,
      pr.full_name as seller_name,
      pr.avatar_url as seller_avatar,
      pr.verified as seller_verified,
      CASE WHEN sp.id IS NOT NULL THEN TRUE ELSE FALSE END as is_saved,
      COUNT(*) OVER() as total_count
    FROM public.properties p
    JOIN public.profiles pr ON pr.id = p.seller_id
    LEFT JOIN public.saved_properties sp
      ON sp.property_id = p.id AND sp.user_id = auth.uid()
    WHERE
      p.status = ''active''
      AND p.is_deleted = FALSE
      AND ($1 IS NULL OR to_tsvector(''english'', coalesce(p.title,'''') || '' '' || coalesce(p.description,'''') || '' '' || coalesce(p.city,''''))
           @@ plainto_tsquery(''english'', $1))
      AND ($2 IS NULL OR p.property_type = $2::property_type)
      AND ($3 IS NULL OR p.listing_type = $3::listing_type)
      AND ($4 IS NULL OR p.price >= $4)
      AND ($5 IS NULL OR p.price <= $5)
      AND ($6 IS NULL OR LOWER(p.city) ILIKE LOWER($6) || ''%%'')
      AND ($7 IS NULL OR LOWER(p.country) ILIKE LOWER($7))
      AND ($8 IS NULL OR p.bedrooms >= $8)
      AND ($9 IS NULL OR p.bathrooms >= $9)
      AND ($10 IS NULL OR p.area_sqft >= $10)
      AND ($11 IS NULL OR p.area_sqft <= $11)
      AND ($12 IS NULL OR p.amenities @> $12)
      AND (NOT $13 OR p.featured = TRUE)
      AND ($14 IS NULL OR $15 IS NULL OR $16 IS NULL OR
          ST_DWithin(
            p.location,
            ST_SetSRID(ST_MakePoint($15, $14), 4326)::geography,
            $16 * 1000
          ))
    ORDER BY %s
    LIMIT $17 OFFSET $18
  ', v_sort_sql)
  USING
    p_query, p_property_type, p_listing_type,
    p_min_price, p_max_price,
    p_city, p_country,
    p_bedrooms_min, p_bathrooms_min,
    p_area_min, p_area_max,
    p_amenities, p_featured_only,
    p_lat, p_lng, p_radius_km,
    p_limit, p_offset;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_property_detail(p_property_id UUID)
RETURNS JSONB
LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
DECLARE
  v_result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'property',   row_to_json(p.*),
    'seller',     jsonb_build_object(
                    'id', pr.id,
                    'full_name', pr.full_name,
                    'avatar_url', pr.avatar_url,
                    'phone', pr.phone,
                    'whatsapp', pr.whatsapp,
                    'verified', pr.verified,
                    'total_listings', pr.total_listings,
                    'response_rate', pr.response_rate,
                    'rating', pr.rating,
                    'member_since', pr.created_at
                  ),
    'media',      COALESCE((
                    SELECT jsonb_agg(m ORDER BY m.sort_order)
                    FROM public.property_media m
                    WHERE m.property_id = p.id
                  ), '[]'::jsonb),
    'is_saved',   EXISTS (
                    SELECT 1 FROM public.saved_properties sp
                    WHERE sp.property_id = p.id AND sp.user_id = auth.uid()
                  ),
    'reviews',    COALESCE((
                    SELECT jsonb_agg(jsonb_build_object(
                      'id', r.id,
                      'rating', r.rating,
                      'comment', r.comment,
                      'created_at', r.created_at,
                      'reviewer_name', rv.full_name,
                      'reviewer_avatar', rv.avatar_url
                    ))
                    FROM public.reviews r
                    JOIN public.profiles rv ON rv.id = r.reviewer_id
                    WHERE r.property_id = p.id AND r.is_published = TRUE
                  ), '[]'::jsonb)
  )
  INTO v_result
  FROM public.properties p
  JOIN public.profiles pr ON pr.id = p.seller_id
  WHERE p.id = p_property_id
    AND (p.status = 'active' OR p.seller_id = auth.uid() OR public.is_admin());

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_property_view(
  p_property_id UUID,
  p_ip_hash TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_already_viewed BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.property_views
    WHERE property_id = p_property_id
      AND (
        (auth.uid() IS NOT NULL AND viewer_id = auth.uid())
        OR (p_ip_hash IS NOT NULL AND ip_hash = p_ip_hash)
      )
      AND viewed_at > NOW() - INTERVAL '24 hours'
  ) INTO v_already_viewed;

  IF NOT v_already_viewed THEN
    INSERT INTO public.property_views (property_id, viewer_id, ip_hash)
    VALUES (p_property_id, auth.uid(), p_ip_hash);

    UPDATE public.properties
    SET views_count = views_count + 1
    WHERE id = p_property_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_or_create_conversation(
  p_property_id UUID,
  p_seller_id   UUID
)
RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_conversation_id UUID;
  v_buyer_id UUID := auth.uid();
BEGIN
  IF v_buyer_id = p_seller_id THEN
    RAISE EXCEPTION 'Cannot start a conversation with yourself';
  END IF;

  SELECT id INTO v_conversation_id
  FROM public.conversations
  WHERE property_id = p_property_id
    AND buyer_id = v_buyer_id
    AND seller_id = p_seller_id;

  IF v_conversation_id IS NULL THEN
    INSERT INTO public.conversations (property_id, buyer_id, seller_id)
    VALUES (p_property_id, v_buyer_id, p_seller_id)
    RETURNING id INTO v_conversation_id;
  END IF;

  RETURN v_conversation_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_my_conversations()
RETURNS TABLE (
  id                 UUID,
  property_id        UUID,
  property_title     TEXT,
  property_cover     TEXT,
  other_user_id      UUID,
  other_user_name    TEXT,
  other_user_avatar  TEXT,
  last_message       TEXT,
  last_message_at    TIMESTAMPTZ,
  unread_count       INT
)
LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT
    c.id,
    c.property_id,
    p.title as property_title,
    p.cover_image_url as property_cover,
    CASE WHEN c.buyer_id = auth.uid() THEN c.seller_id ELSE c.buyer_id END as other_user_id,
    CASE WHEN c.buyer_id = auth.uid() THEN seller_prof.full_name ELSE buyer_prof.full_name END as other_user_name,
    CASE WHEN c.buyer_id = auth.uid() THEN seller_prof.avatar_url ELSE buyer_prof.avatar_url END as other_user_avatar,
    c.last_message,
    c.last_message_at,
    CASE WHEN c.buyer_id = auth.uid() THEN c.buyer_unread ELSE c.seller_unread END as unread_count
  FROM public.conversations c
  LEFT JOIN public.properties p ON p.id = c.property_id
  JOIN public.profiles buyer_prof ON buyer_prof.id = c.buyer_id
  JOIN public.profiles seller_prof ON seller_prof.id = c.seller_id
  WHERE c.buyer_id = auth.uid() OR c.seller_id = auth.uid()
  ORDER BY c.last_message_at DESC NULLS LAST;
END;
$$;

CREATE OR REPLACE FUNCTION public.send_message(
  p_conversation_id UUID,
  p_content         TEXT,
  p_attachment_url  TEXT DEFAULT NULL,
  p_attachment_type TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_message_id UUID;
  v_conv       public.conversations%ROWTYPE;
BEGIN
  SELECT * INTO v_conv FROM public.conversations WHERE id = p_conversation_id;
  IF v_conv.buyer_id != auth.uid() AND v_conv.seller_id != auth.uid() THEN
    RAISE EXCEPTION 'Not a participant in this conversation';
  END IF;

  INSERT INTO public.messages (conversation_id, sender_id, content, attachment_url, attachment_type)
  VALUES (p_conversation_id, auth.uid(), p_content, p_attachment_url, p_attachment_type)
  RETURNING id INTO v_message_id;

  UPDATE public.conversations SET
    last_message  = LEFT(p_content, 100),
    last_message_at = NOW(),
    buyer_unread  = CASE WHEN v_conv.seller_id = auth.uid() THEN buyer_unread + 1 ELSE buyer_unread END,
    seller_unread = CASE WHEN v_conv.buyer_id  = auth.uid() THEN seller_unread + 1 ELSE seller_unread END,
    updated_at    = NOW()
  WHERE id = p_conversation_id;

  IF NOT EXISTS (
    SELECT 1 FROM public.messages
    WHERE conversation_id = p_conversation_id
      AND sender_id = auth.uid()
      AND id != v_message_id
  ) THEN
    UPDATE public.properties
    SET inquiries_count = inquiries_count + 1
    WHERE id = v_conv.property_id;
  END IF;

  RETURN v_message_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_conversation_read(p_conversation_id UUID)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_conv public.conversations%ROWTYPE;
BEGIN
  SELECT * INTO v_conv FROM public.conversations WHERE id = p_conversation_id;

  UPDATE public.messages SET
    is_read = TRUE,
    read_at = NOW()
  WHERE conversation_id = p_conversation_id
    AND sender_id != auth.uid()
    AND is_read = FALSE;

  IF v_conv.buyer_id = auth.uid() THEN
    UPDATE public.conversations SET buyer_unread = 0 WHERE id = p_conversation_id;
  ELSE
    UPDATE public.conversations SET seller_unread = 0 WHERE id = p_conversation_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id    UUID,
  p_type       notification_type,
  p_title      TEXT,
  p_body       TEXT,
  p_action_url TEXT DEFAULT NULL,
  p_metadata   JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, action_url, metadata)
  VALUES (p_user_id, p_type, p_title, p_body, p_action_url, p_metadata)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_all_notifications_read()
RETURNS INT
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_count INT;
BEGIN
  UPDATE public.notifications
  SET is_read = TRUE, read_at = NOW()
  WHERE user_id = auth.uid() AND is_read = FALSE;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_unread_notification_count()
RETURNS INT
LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::INT
    FROM public.notifications
    WHERE user_id = auth.uid() AND is_read = FALSE
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.create_reservation(
  p_property_id   UUID,
  p_scheduled_at  TIMESTAMPTZ,
  p_notes         TEXT DEFAULT NULL,
  p_meeting_type  TEXT DEFAULT 'in_person',
  p_duration_mins SMALLINT DEFAULT 60
)
RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_reservation_id UUID;
  v_seller_id      UUID;
  v_property_title TEXT;
BEGIN
  SELECT seller_id, title INTO v_seller_id, v_property_title
  FROM public.properties
  WHERE id = p_property_id AND status = 'active';

  IF v_seller_id IS NULL THEN
    RAISE EXCEPTION 'Property not found or not active';
  END IF;

  IF v_seller_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot reserve your own property';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.reservations
    WHERE property_id = p_property_id
      AND seller_id = v_seller_id
      AND status IN ('pending', 'confirmed')
      AND scheduled_at BETWEEN p_scheduled_at - INTERVAL '1 hour' AND p_scheduled_at + INTERVAL '1 hour'
  ) THEN
    RAISE EXCEPTION 'This time slot is not available';
  END IF;

  INSERT INTO public.reservations (property_id, buyer_id, seller_id, scheduled_at, notes, meeting_type, duration_mins)
  VALUES (p_property_id, auth.uid(), v_seller_id, p_scheduled_at, p_notes, p_meeting_type, p_duration_mins)
  RETURNING id INTO v_reservation_id;

  UPDATE public.properties SET reservations_count = reservations_count + 1 WHERE id = p_property_id;

  PERFORM public.create_notification(
    v_seller_id,
    'reservation_created',
    'New Viewing Request',
    'Someone wants to view ' || v_property_title,
    '/reservations/' || v_reservation_id,
    jsonb_build_object('reservation_id', v_reservation_id, 'property_id', p_property_id)
  );

  RETURN v_reservation_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_reservation_status(
  p_reservation_id UUID,
  p_new_status     reservation_status,
  p_notes          TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_res            public.reservations%ROWTYPE;
  v_notify_id      UUID;
  v_notif_type     notification_type;
  v_notif_title    TEXT;
  v_notif_body     TEXT;
  v_property_title TEXT;
BEGIN
  SELECT * INTO v_res FROM public.reservations WHERE id = p_reservation_id;

  IF v_res.id IS NULL THEN
    RAISE EXCEPTION 'Reservation not found';
  END IF;

  IF p_new_status IN ('confirmed', 'cancelled_by_seller', 'completed', 'no_show') THEN
    IF v_res.seller_id != auth.uid() AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Only the seller can perform this action';
    END IF;
  END IF;

  IF p_new_status = 'cancelled_by_buyer' THEN
    IF v_res.buyer_id != auth.uid() AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Only the buyer can cancel their reservation';
    END IF;
  END IF;

  SELECT title INTO v_property_title FROM public.properties WHERE id = v_res.property_id;

  UPDATE public.reservations SET
    status       = p_new_status,
    seller_notes = COALESCE(p_notes, seller_notes),
    cancelled_at = CASE WHEN p_new_status IN ('cancelled_by_buyer','cancelled_by_seller') THEN NOW() ELSE cancelled_at END,
    cancelled_by = CASE WHEN p_new_status IN ('cancelled_by_buyer','cancelled_by_seller') THEN auth.uid() ELSE cancelled_by END,
    completed_at = CASE WHEN p_new_status = 'completed' THEN NOW() ELSE completed_at END,
    updated_at   = NOW()
  WHERE id = p_reservation_id;

  CASE p_new_status
    WHEN 'confirmed' THEN
      v_notify_id   := v_res.buyer_id;
      v_notif_type  := 'reservation_confirmed';
      v_notif_title := 'Viewing Confirmed!';
      v_notif_body  := 'Your viewing of ' || v_property_title || ' has been confirmed.';
    WHEN 'cancelled_by_seller' THEN
      v_notify_id   := v_res.buyer_id;
      v_notif_type  := 'reservation_cancelled';
      v_notif_title := 'Viewing Cancelled';
      v_notif_body  := 'Your viewing of ' || v_property_title || ' was cancelled by the seller.';
    WHEN 'cancelled_by_buyer' THEN
      v_notify_id   := v_res.seller_id;
      v_notif_type  := 'reservation_cancelled';
      v_notif_title := 'Viewing Cancelled';
      v_notif_body  := 'A buyer cancelled their viewing of ' || v_property_title || '.';
    WHEN 'completed' THEN
      v_notify_id   := v_res.buyer_id;
      v_notif_type  := 'reservation_completed';
      v_notif_title := 'Viewing Completed';
      v_notif_body  := 'Your viewing of ' || v_property_title || ' is marked complete. Leave a review!';
    ELSE
      RETURN;
  END CASE;

  PERFORM public.create_notification(
    v_notify_id, v_notif_type, v_notif_title, v_notif_body,
    '/reservations/' || p_reservation_id,
    jsonb_build_object('reservation_id', p_reservation_id, 'property_id', v_res.property_id)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.toggle_saved_property(p_property_id UUID)
RETURNS JSONB
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_existing_id  UUID;
  v_is_now_saved BOOLEAN;
BEGIN
  SELECT id INTO v_existing_id
  FROM public.saved_properties
  WHERE user_id = auth.uid() AND property_id = p_property_id;

  IF v_existing_id IS NOT NULL THEN
    DELETE FROM public.saved_properties WHERE id = v_existing_id;
    UPDATE public.properties SET saves_count = GREATEST(saves_count - 1, 0) WHERE id = p_property_id;
    v_is_now_saved := FALSE;
  ELSE
    INSERT INTO public.saved_properties (user_id, property_id) VALUES (auth.uid(), p_property_id);
    UPDATE public.properties SET saves_count = saves_count + 1 WHERE id = p_property_id;
    v_is_now_saved := TRUE;
  END IF;

  RETURN jsonb_build_object('is_saved', v_is_now_saved);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_platform_stats()
RETURNS JSONB
LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  RETURN jsonb_build_object(
    'users', jsonb_build_object(
      'total',     (SELECT COUNT(*) FROM public.profiles),
      'buyers',    (SELECT COUNT(*) FROM public.profiles WHERE user_type = 'buyer'),
      'sellers',   (SELECT COUNT(*) FROM public.profiles WHERE user_type = 'seller'),
      'admins',    (SELECT COUNT(*) FROM public.profiles WHERE user_type = 'admin'),
      'banned',    (SELECT COUNT(*) FROM public.profiles WHERE is_banned = TRUE),
      'new_today', (SELECT COUNT(*) FROM public.profiles WHERE created_at > NOW() - INTERVAL '24 hours'),
      'new_week',  (SELECT COUNT(*) FROM public.profiles WHERE created_at > NOW() - INTERVAL '7 days')
    ),
    'properties', jsonb_build_object(
      'total',          (SELECT COUNT(*) FROM public.properties WHERE is_deleted = FALSE),
      'active',         (SELECT COUNT(*) FROM public.properties WHERE status = 'active'),
      'pending_review', (SELECT COUNT(*) FROM public.properties WHERE status = 'pending_review'),
      'sold',           (SELECT COUNT(*) FROM public.properties WHERE status = 'sold'),
      'featured',       (SELECT COUNT(*) FROM public.properties WHERE featured = TRUE),
      'new_today',      (SELECT COUNT(*) FROM public.properties WHERE created_at > NOW() - INTERVAL '24 hours')
    ),
    'reservations', jsonb_build_object(
      'total',     (SELECT COUNT(*) FROM public.reservations),
      'pending',   (SELECT COUNT(*) FROM public.reservations WHERE status = 'pending'),
      'confirmed', (SELECT COUNT(*) FROM public.reservations WHERE status = 'confirmed'),
      'completed', (SELECT COUNT(*) FROM public.reservations WHERE status = 'completed')
    ),
    'messages', jsonb_build_object(
      'total_conversations', (SELECT COUNT(*) FROM public.conversations),
      'total_messages',      (SELECT COUNT(*) FROM public.messages WHERE is_deleted = FALSE)
    ),
    'reports', jsonb_build_object(
      'open',         (SELECT COUNT(*) FROM public.reports WHERE status = 'open'),
      'under_review', (SELECT COUNT(*) FROM public.reports WHERE status = 'under_review')
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_review_property(
  p_property_id      UUID,
  p_action           TEXT,
  p_rejection_reason TEXT DEFAULT NULL,
  p_admin_notes      TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_prop        public.properties%ROWTYPE;
  v_notif_type  notification_type;
  v_notif_title TEXT;
  v_notif_body  TEXT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  SELECT * INTO v_prop FROM public.properties WHERE id = p_property_id;

  CASE p_action
    WHEN 'approve' THEN
      UPDATE public.properties SET
        status = 'active', rejection_reason = NULL,
        reviewed_by = auth.uid(), reviewed_at = NOW(),
        admin_notes = COALESCE(p_admin_notes, admin_notes)
      WHERE id = p_property_id;
      v_notif_type  := 'property_approved';
      v_notif_title := 'Property Approved!';
      v_notif_body  := 'Your property "' || v_prop.title || '" is now live.';
    WHEN 'reject' THEN
      UPDATE public.properties SET
        status = 'rejected', rejection_reason = p_rejection_reason,
        reviewed_by = auth.uid(), reviewed_at = NOW()
      WHERE id = p_property_id;
      v_notif_type  := 'property_rejected';
      v_notif_title := 'Property Needs Changes';
      v_notif_body  := 'Your listing "' || v_prop.title || '" requires updates before going live.';
    WHEN 'feature' THEN
      UPDATE public.properties SET featured = TRUE, featured_until = NOW() + INTERVAL '30 days' WHERE id = p_property_id;
    WHEN 'unfeature' THEN
      UPDATE public.properties SET featured = FALSE, featured_until = NULL WHERE id = p_property_id;
    WHEN 'archive' THEN
      UPDATE public.properties SET status = 'archived' WHERE id = p_property_id;
    ELSE
      RAISE EXCEPTION 'Invalid action: %', p_action;
  END CASE;

  INSERT INTO public.admin_activity_log (admin_id, action, target_type, target_id, notes)
  VALUES (auth.uid(), p_action || '_property', 'property', p_property_id, p_admin_notes);

  IF v_notif_type IS NOT NULL THEN
    PERFORM public.create_notification(
      v_prop.seller_id, v_notif_type, v_notif_title, v_notif_body,
      '/property/' || p_property_id,
      jsonb_build_object('property_id', p_property_id)
    );
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_manage_user(
  p_user_id  UUID,
  p_action   TEXT,
  p_reason   TEXT DEFAULT NULL,
  p_new_role user_type DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_target public.profiles%ROWTYPE;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  SELECT * INTO v_target FROM public.profiles WHERE id = p_user_id;

  IF v_target.user_type = 'super_admin' AND NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'Cannot manage super admin accounts';
  END IF;

  CASE p_action
    WHEN 'ban' THEN
      UPDATE public.profiles SET is_banned = TRUE, ban_reason = p_reason WHERE id = p_user_id;
    WHEN 'unban' THEN
      UPDATE public.profiles SET is_banned = FALSE, ban_reason = NULL WHERE id = p_user_id;
    WHEN 'verify' THEN
      UPDATE public.profiles SET verified = TRUE WHERE id = p_user_id;
    WHEN 'unverify' THEN
      UPDATE public.profiles SET verified = FALSE WHERE id = p_user_id;
    WHEN 'change_role' THEN
      IF NOT public.is_super_admin() THEN
        RAISE EXCEPTION 'Only super admins can change roles';
      END IF;
      UPDATE public.profiles SET user_type = p_new_role WHERE id = p_user_id;
    ELSE
      RAISE EXCEPTION 'Invalid action: %', p_action;
  END CASE;

  INSERT INTO public.admin_activity_log (admin_id, action, target_type, target_id, notes)
  VALUES (auth.uid(), p_action || '_user', 'user', p_user_id, p_reason);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_resolve_report(
  p_report_id  UUID,
  p_resolution report_status,
  p_notes      TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  UPDATE public.reports SET
    status      = p_resolution,
    admin_notes = p_notes,
    resolved_by = auth.uid(),
    resolved_at = NOW(),
    updated_at  = NOW()
  WHERE id = p_report_id;

  INSERT INTO public.admin_activity_log (admin_id, action, target_type, target_id, notes)
  VALUES (auth.uid(), 'resolved_report', 'report', p_report_id, p_notes);

  PERFORM public.create_notification(
    (SELECT reporter_id FROM public.reports WHERE id = p_report_id),
    'report_resolved',
    'Your Report Has Been Reviewed',
    'We have reviewed and ' || p_resolution::TEXT || ' your report.',
    NULL,
    jsonb_build_object('report_id', p_report_id)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_seller_stats()
RETURNS JSONB
LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
BEGIN
  RETURN jsonb_build_object(
    'total_listings',         (SELECT COUNT(*) FROM public.properties WHERE seller_id = auth.uid() AND is_deleted = FALSE),
    'active_listings',        (SELECT COUNT(*) FROM public.properties WHERE seller_id = auth.uid() AND status = 'active'),
    'pending',                (SELECT COUNT(*) FROM public.properties WHERE seller_id = auth.uid() AND status = 'pending_review'),
    'total_views',            (SELECT COALESCE(SUM(views_count), 0) FROM public.properties WHERE seller_id = auth.uid()),
    'total_saves',            (SELECT COALESCE(SUM(saves_count), 0) FROM public.properties WHERE seller_id = auth.uid()),
    'total_inquiries',        (SELECT COALESCE(SUM(inquiries_count), 0) FROM public.properties WHERE seller_id = auth.uid()),
    'reservations_pending',   (SELECT COUNT(*) FROM public.reservations WHERE seller_id = auth.uid() AND status = 'pending'),
    'reservations_confirmed', (SELECT COUNT(*) FROM public.reservations WHERE seller_id = auth.uid() AND status = 'confirmed'),
    'unread_messages',        (SELECT COALESCE(SUM(seller_unread), 0) FROM public.conversations WHERE seller_id = auth.uid())
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_profile(p_username TEXT)
RETURNS JSONB
LANGUAGE plpgsql STABLE SECURITY DEFINER AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
BEGIN
  SELECT * INTO v_profile FROM public.profiles WHERE username = p_username AND is_banned = FALSE;

  IF v_profile.id IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  RETURN jsonb_build_object(
    'id',              v_profile.id,
    'full_name',       v_profile.full_name,
    'username',        v_profile.username,
    'avatar_url',      v_profile.avatar_url,
    'cover_photo_url', v_profile.cover_photo_url,
    'bio',             v_profile.bio,
    'user_type',       v_profile.user_type,
    'verified',        v_profile.verified,
    'total_listings',  v_profile.total_listings,
    'rating',          v_profile.rating,
    'total_reviews',   v_profile.total_reviews,
    'response_rate',   v_profile.response_rate,
    'member_since',    v_profile.created_at,
    'listings', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', p.id, 'title', p.title, 'price', p.price,
        'currency', p.currency, 'city', p.city,
        'cover_image_url', p.cover_image_url,
        'property_type', p.property_type,
        'listing_type', p.listing_type,
        'bedrooms', p.bedrooms, 'bathrooms', p.bathrooms
      ))
      FROM public.properties p
      WHERE p.seller_id = v_profile.id AND p.status = 'active' AND p.is_deleted = FALSE
      ORDER BY p.created_at DESC
      LIMIT 10
    ), '[]'::jsonb)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_property_slug(p_title TEXT, p_id UUID)
RETURNS TEXT
LANGUAGE plpgsql AS $$
DECLARE
  v_base TEXT;
BEGIN
  v_base := LOWER(REGEXP_REPLACE(TRIM(p_title), '[^a-zA-Z0-9]+', '-', 'g'));
  v_base := TRIM(BOTH '-' FROM v_base);
  RETURN v_base || '-' || SUBSTR(p_id::TEXT, 1, 8);
END;
$$;