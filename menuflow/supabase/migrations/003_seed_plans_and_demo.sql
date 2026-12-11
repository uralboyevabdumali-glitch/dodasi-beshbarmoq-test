-- ============================================================================
-- MenuFlow Multi-Tenant QR Digital Menu SaaS
-- Migration 003: Seed Subscription Plans, Platform Settings & Sample Restaurant
-- ============================================================================

INSERT INTO public.subscription_plans (
  code, name, description, monthly_price,
  max_menu_items, max_tables, allow_orders, allow_analytics, allow_table_qr, allow_priority_support
) VALUES
  (
    'starter',
    'Starter',
    'Basic digital menu for small cafes and coffee shops.',
    0.00,
    25,
    5,
    TRUE,
    FALSE,
    FALSE,
    FALSE
  ),
  (
    'professional',
    'Professional',
    'Unlimited menu items, live table ordering, analytics, and individual table QR codes.',
    29.00,
    NULL,
    NULL,
    TRUE,
    TRUE,
    TRUE,
    FALSE
  ),
  (
    'business',
    'Business',
    'All features, advanced analytics, multi-location readiness, and priority support.',
    79.00,
    NULL,
    NULL,
    TRUE,
    TRUE,
    TRUE,
    TRUE
  )
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.platform_settings (id, platform_name, support_email, default_currency, maintenance_mode)
VALUES (1, 'MenuFlow', 'support@menuflow.uz', 'UZS', FALSE)
ON CONFLICT (id) DO NOTHING;

-- Sample Restaurant for immediate public menu testing at /menu/caravan-bistro?table=5
DO $$
DECLARE
  v_rest_id UUID := '11111111-1111-1111-1111-111111111111';
  v_pro_plan_id UUID;
  v_cat_mains UUID := '22222222-2222-2222-2222-222222222221';
  v_cat_salads UUID := '22222222-2222-2222-2222-222222222222';
  v_cat_drinks UUID := '22222222-2222-2222-2222-222222222223';
  v_item_plov UUID := '33333333-3333-3333-3333-333333333331';
  v_item_kebab UUID := '33333333-3333-3333-3333-333333333332';
  v_item_salad UUID := '33333333-3333-3333-3333-333333333333';
  v_item_tea UUID := '33333333-3333-3333-3333-333333333334';
BEGIN
  SELECT id INTO v_pro_plan_id FROM public.subscription_plans WHERE code = 'professional';

  INSERT INTO public.restaurants (
    id, name, slug, description, logo_url, cover_url, address, phone, opening_hours, currency, languages, default_language, status
  ) VALUES (
    v_rest_id,
    'Caravan Bistro',
    'caravan-bistro',
    'Modern Uzbek & Mediterranean kitchen crafted with seasonal market ingredients in the heart of Tashkent.',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&q=80',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1400&q=80',
    '14 Amir Temur Avenue, Tashkent',
    '+998 71 200 45 00',
    '09:00 - 23:30',
    'UZS',
    ARRAY['en', 'uz', 'ru'],
    'en',
    'active'
  ) ON CONFLICT (slug) DO NOTHING;

  INSERT INTO public.subscriptions (restaurant_id, plan_id, status)
  VALUES (v_rest_id, v_pro_plan_id, 'active')
  ON CONFLICT (restaurant_id) DO NOTHING;

  INSERT INTO public.categories (id, restaurant_id, name_en, name_uz, name_ru, sort_order, is_active) VALUES
    (v_cat_mains, v_rest_id, 'Signature Mains', 'Asosiy Taomlar', 'Основные блюда', 1, TRUE),
    (v_cat_salads, v_rest_id, 'Fresh Salads', 'Yangi Salatlar', 'Свежие салаты', 2, TRUE),
    (v_cat_drinks, v_rest_id, 'Coffee & Tea', 'Qahva va Choy', 'Кофе и чай', 3, TRUE)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.menu_items (
    id, restaurant_id, category_id, name_en, name_uz, name_ru,
    description_en, description_uz, description_ru, price, image_url, is_available, is_popular, prep_time_minutes, sort_order
  ) VALUES
    (
      v_item_plov, v_rest_id, v_cat_mains,
      'Tashkent Festive Plov', 'Toshkent Toy Oshi', 'Ташкентский праздничный плов',
      'Slow-cooked lazer rice with tender beef, yellow carrots, chickpeas, and aromatic cumin.',
      'Lazer guruchi, mol goshti, sariq sabzi, noxat va zira bilan tayyorlangan ananaviy osh.',
      'Рассыпчатый рис лазер с нежной говядиной, жёлтой морковью, нутом и ароматной зирой.',
      65000,
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80',
      TRUE, TRUE, 15, 1
    ),
    (
      v_item_kebab, v_rest_id, v_cat_mains,
      'Charcoal Lamb Kebab', 'Qozon Kabob', 'Шашлык из баранины',
      'Juicy marinated lamb skewers grilled over fruitwood charcoal, served with sumac onions.',
      'Meva daraxti komirida pishirilgan yumshoq qoy goshti kabobi.',
      'Сочный шашлык из маринованной баранины на фруктовых углях с луком и сумахом.',
      82000,
      'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80',
      TRUE, TRUE, 20, 2
    ),
    (
      v_item_salad, v_rest_id, v_cat_salads,
      'Achichuk Heritage Salad', 'Achichuk Salati', 'Салат Ачичук',
      'Vine-ripened Tashkent tomatoes, crisp red onion, fresh basil, and cold-pressed oil.',
      'Pishgan pomidor, qizil piyoz va rayhon bilan tayyorlangan yangi salat.',
      'Спелые ташкентские томаты, красный лук, свежий базилик и ароматное масло.',
      28000,
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
      TRUE, FALSE, 8, 1
    ),
    (
      v_item_tea, v_rest_id, v_cat_drinks,
      'Mint & Lemon Green Tea', 'Yalpizli Kok Choy', 'Зелёный чай с мятой и лимоном',
      'Loose-leaf green tea brewed in a porcelain pot with fresh garden mint and Meyer lemon.',
      'Yangi yalpiz va limon bilan damlangan xushboy kok choy.',
      'Листовой зелёный чай с веточкой свежей мяты и лимоном в фарфоровом чайнике.',
      22000,
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80',
      TRUE, TRUE, 5, 1
    )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.menu_item_extras (restaurant_id, menu_item_id, name_en, name_uz, name_ru, price) VALUES
    (v_rest_id, v_item_plov, 'Quail Eggs (3 pcs)', 'Bedana tuxumi (3 dona)', 'Перепелиные яйца (3 шт)', 10000),
    (v_rest_id, v_item_plov, 'Extra Horse Sausage (Qazi)', 'Qoshimcha Qazi', 'Дополнительный казы', 24000),
    (v_rest_id, v_item_kebab, 'Grilled Tomatoes & Peppers', 'Pishirilgan sabzavotlar', 'Овощи на мангале', 14000),
    (v_rest_id, v_item_tea, 'Mountain Honey', 'Tog asali', 'Горный мёд', 9000)
  ON CONFLICT DO NOTHING;

  INSERT INTO public.restaurant_tables (restaurant_id, table_number, label, seats) VALUES
    (v_rest_id, '1', 'Window Booth 1', 4),
    (v_rest_id, '2', 'Window Booth 2', 4),
    (v_rest_id, '5', 'Terrace Table 5', 6)
  ON CONFLICT (restaurant_id, table_number) DO NOTHING;
END $$;
