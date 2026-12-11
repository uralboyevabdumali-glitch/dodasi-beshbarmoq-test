-- ============================================================================
-- MenuFlow Multi-Tenant QR Digital Menu SaaS
-- Migration 002: Row Level Security (RLS) Policies & Storage Policies
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Security Helper Functions (Never trust frontend role claims!)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND platform_role = 'super_admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_restaurant_member(p_restaurant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.restaurant_members
    WHERE restaurant_id = p_restaurant_id AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_restaurant_admin(p_restaurant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.restaurant_members
    WHERE restaurant_id = p_restaurant_id
      AND user_id = auth.uid()
      AND role = 'restaurant_admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. Enable RLS on All Tables
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_item_extras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3. Profiles Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Users can view own profile or super_admin views all"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Users can update own non-privileged profile fields"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_super_admin())
  WITH CHECK (
    public.is_super_admin()
    OR (
      id = auth.uid()
      AND platform_role = (SELECT platform_role FROM public.profiles WHERE id = auth.uid())
    )
  );

-- ----------------------------------------------------------------------------
-- 4. Subscription Plans Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Anyone can view active plans"
  ON public.subscription_plans FOR SELECT
  USING (is_active = TRUE OR public.is_super_admin());

CREATE POLICY "Super admin manages plans"
  ON public.subscription_plans FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 5. Restaurants Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view active restaurants"
  ON public.restaurants FOR SELECT
  USING (
    status = 'active'
    OR public.is_restaurant_member(id)
    OR public.is_super_admin()
  );

CREATE POLICY "Super admin can create or delete restaurants"
  ON public.restaurants FOR INSERT
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admin can delete restaurants"
  ON public.restaurants FOR DELETE
  USING (public.is_super_admin());

CREATE POLICY "Restaurant admin or super admin can update restaurant"
  ON public.restaurants FOR UPDATE
  USING (public.is_restaurant_admin(id) OR public.is_super_admin())
  WITH CHECK (
    public.is_super_admin()
    OR (
      public.is_restaurant_admin(id)
      AND status = (SELECT status FROM public.restaurants WHERE id = restaurants.id)
    )
  );

-- ----------------------------------------------------------------------------
-- 6. Restaurant Members Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Members view own memberships, super admin views all"
  ON public.restaurant_members FOR SELECT
  USING (
    user_id = auth.uid()
    OR public.is_restaurant_admin(restaurant_id)
    OR public.is_super_admin()
  );

CREATE POLICY "Super admin manages restaurant members"
  ON public.restaurant_members FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 7. Subscriptions Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Public/members can read subscription plan status for active restaurants"
  ON public.subscriptions FOR SELECT
  USING (
    public.is_restaurant_member(restaurant_id)
    OR public.is_super_admin()
    OR EXISTS (SELECT 1 FROM public.restaurants r WHERE r.id = restaurant_id AND r.status = 'active')
  );

CREATE POLICY "Super admin manages subscriptions"
  ON public.subscriptions FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 8. Categories Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Public reads active categories of active restaurants"
  ON public.categories FOR SELECT
  USING (
    (is_active = TRUE AND EXISTS (SELECT 1 FROM public.restaurants r WHERE r.id = restaurant_id AND r.status = 'active'))
    OR public.is_restaurant_member(restaurant_id)
    OR public.is_super_admin()
  );

CREATE POLICY "Restaurant admin/staff manages categories"
  ON public.categories FOR ALL
  USING (public.is_restaurant_member(restaurant_id) OR public.is_super_admin())
  WITH CHECK (public.is_restaurant_member(restaurant_id) OR public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 9. Menu Items Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Public reads menu items of active restaurants"
  ON public.menu_items FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.restaurants r WHERE r.id = restaurant_id AND r.status = 'active')
    OR public.is_restaurant_member(restaurant_id)
    OR public.is_super_admin()
  );

CREATE POLICY "Restaurant admin/staff manages menu items"
  ON public.menu_items FOR ALL
  USING (public.is_restaurant_member(restaurant_id) OR public.is_super_admin())
  WITH CHECK (public.is_restaurant_member(restaurant_id) OR public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 10. Menu Item Extras Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Public reads extras of active restaurants"
  ON public.menu_item_extras FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.restaurants r WHERE r.id = restaurant_id AND r.status = 'active')
    OR public.is_restaurant_member(restaurant_id)
    OR public.is_super_admin()
  );

CREATE POLICY "Restaurant admin/staff manages extras"
  ON public.menu_item_extras FOR ALL
  USING (public.is_restaurant_member(restaurant_id) OR public.is_super_admin())
  WITH CHECK (public.is_restaurant_member(restaurant_id) OR public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 11. Restaurant Tables Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Public reads active tables of active restaurants"
  ON public.restaurant_tables FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.restaurants r WHERE r.id = restaurant_id AND r.status = 'active')
    OR public.is_restaurant_member(restaurant_id)
    OR public.is_super_admin()
  );

CREATE POLICY "Restaurant admin/staff manages tables"
  ON public.restaurant_tables FOR ALL
  USING (public.is_restaurant_member(restaurant_id) OR public.is_super_admin())
  WITH CHECK (public.is_restaurant_member(restaurant_id) OR public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 12. Orders & Order Items Policies (Strict Tenant Isolation)
-- ----------------------------------------------------------------------------
-- Public order submission & tracking happen via SECURITY DEFINER RPCs
-- (submit_public_order and track_public_order) so raw orders remain private.
CREATE POLICY "Restaurant members and super admin read orders"
  ON public.orders FOR SELECT
  USING (public.is_restaurant_member(restaurant_id) OR public.is_super_admin());

CREATE POLICY "Restaurant members update order status"
  ON public.orders FOR UPDATE
  USING (public.is_restaurant_member(restaurant_id) OR public.is_super_admin())
  WITH CHECK (public.is_restaurant_member(restaurant_id) OR public.is_super_admin());

CREATE POLICY "Restaurant members and super admin read order items"
  ON public.order_items FOR SELECT
  USING (public.is_restaurant_member(restaurant_id) OR public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 13. Platform Settings Policies
-- ----------------------------------------------------------------------------
CREATE POLICY "Authenticated users can read platform settings"
  ON public.platform_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Super admin updates platform settings"
  ON public.platform_settings FOR ALL
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 14. Supabase Storage Bucket & Policies (menu-assets)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('menu-assets', 'menu-assets', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access to menu-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'menu-assets');

CREATE POLICY "Authenticated members upload to their restaurant folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'menu-assets'
    AND (
      public.is_super_admin()
      OR public.is_restaurant_member((storage.foldername(name))[1]::UUID)
    )
  );

CREATE POLICY "Authenticated members delete from their restaurant folder"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'menu-assets'
    AND (
      public.is_super_admin()
      OR public.is_restaurant_member((storage.foldername(name))[1]::UUID)
    )
  );
