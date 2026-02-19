-- 007_storage.sql
-- Run after 006_triggers.sql
-- Note: Run this in the Supabase SQL editor. Storage bucket creation
-- may also be done via the Supabase dashboard UI under Storage.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'property-media',
    'property-media',
    TRUE,
    209715200,
    ARRAY[
      'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif',
      'video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'
    ]
  ),
  (
    'avatars',
    'avatars',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  ),
  (
    'documents',
    'documents',
    FALSE,
    10485760,
    ARRAY['application/pdf', 'image/jpeg', 'image/png']
  ),
  (
    'message-attachments',
    'message-attachments',
    FALSE,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  );

-- Storage path conventions:
--   property-media/{seller_id}/{property_id}/cover.jpg
--   property-media/{seller_id}/{property_id}/img_{timestamp}.jpg
--   property-media/{seller_id}/{property_id}/video_{timestamp}.mp4
--   avatars/{user_id}/avatar.jpg
--   avatars/{user_id}/cover.jpg
--   documents/{user_id}/id_verification.pdf
--   message-attachments/{conversation_id}/{message_id}.jpg

-- property-media: public read, owner write (first folder = seller_id)
CREATE POLICY "pm_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'property-media');

CREATE POLICY "pm_owner_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'property-media'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

CREATE POLICY "pm_owner_update" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'property-media'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

CREATE POLICY "pm_owner_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'property-media'
    AND (
      auth.uid()::TEXT = (storage.foldername(name))[1]
      OR public.is_admin()
    )
  );

-- avatars: public read, owner write (first folder = user_id)
CREATE POLICY "av_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "av_owner_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

CREATE POLICY "av_owner_update" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

CREATE POLICY "av_owner_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

-- documents: private, owner + admin (first folder = user_id)
CREATE POLICY "doc_owner_read" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'documents'
    AND (
      auth.uid()::TEXT = (storage.foldername(name))[1]
      OR public.is_admin()
    )
  );

CREATE POLICY "doc_owner_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'documents'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

CREATE POLICY "doc_owner_delete" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'documents'
    AND (
      auth.uid()::TEXT = (storage.foldername(name))[1]
      OR public.is_admin()
    )
  );

-- message-attachments: conversation participants only (first folder = conversation_id)
CREATE POLICY "msg_att_read" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'message-attachments'
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id::TEXT = (storage.foldername(name))[1]
        AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );

CREATE POLICY "msg_att_insert" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'message-attachments'
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id::TEXT = (storage.foldername(name))[1]
        AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );