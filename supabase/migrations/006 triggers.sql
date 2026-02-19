-- 006_triggers.sql
-- Run after 005_rpc_functions.sql

-- Auto-create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER reservations_updated_at
  BEFORE UPDATE ON public.reservations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER reports_updated_at
  BEFORE UPDATE ON public.reports
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-generate slug on property insert
CREATE OR REPLACE FUNCTION public.set_property_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL THEN
    NEW.slug := public.generate_property_slug(NEW.title, NEW.id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER property_set_slug
  BEFORE INSERT ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.set_property_slug();

-- Auto-compute price_per_sqft
CREATE OR REPLACE FUNCTION public.compute_price_per_sqft()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.area_sqft IS NOT NULL AND NEW.area_sqft > 0 THEN
    NEW.price_per_sqft := ROUND(NEW.price / NEW.area_sqft, 2);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER property_price_per_sqft
  BEFORE INSERT OR UPDATE OF price, area_sqft ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.compute_price_per_sqft();

-- Auto-sync PostGIS geography from lat/lng columns
CREATE OR REPLACE FUNCTION public.sync_property_location()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
    NEW.location := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER property_sync_location
  BEFORE INSERT OR UPDATE OF latitude, longitude ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.sync_property_location();

-- Auto-set cover_image_url on properties when a media row is marked as cover
CREATE OR REPLACE FUNCTION public.sync_cover_image()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_cover = TRUE THEN
    UPDATE public.property_media
    SET is_cover = FALSE
    WHERE property_id = NEW.property_id AND id != NEW.id;

    UPDATE public.properties
    SET cover_image_url = NEW.url
    WHERE id = NEW.property_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER property_media_cover_sync
  AFTER INSERT OR UPDATE OF is_cover ON public.property_media
  FOR EACH ROW EXECUTE FUNCTION public.sync_cover_image();

-- Auto-update seller total_listings count
CREATE OR REPLACE FUNCTION public.sync_seller_listing_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.profiles
  SET total_listings = (
    SELECT COUNT(*) FROM public.properties
    WHERE seller_id = COALESCE(NEW.seller_id, OLD.seller_id)
      AND status = 'active'
      AND is_deleted = FALSE
  )
  WHERE id = COALESCE(NEW.seller_id, OLD.seller_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER property_listing_count
  AFTER INSERT OR UPDATE OR DELETE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.sync_seller_listing_count();

-- Auto-update seller rating after a review is added/changed
CREATE OR REPLACE FUNCTION public.update_seller_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.profiles
  SET
    rating = (
      SELECT ROUND(AVG(rating::NUMERIC), 2)
      FROM public.reviews
      WHERE seller_id = NEW.seller_id AND is_published = TRUE
    ),
    total_reviews = (
      SELECT COUNT(*)
      FROM public.reviews
      WHERE seller_id = NEW.seller_id AND is_published = TRUE
    )
  WHERE id = NEW.seller_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER review_update_rating
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_seller_rating();