import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getDemoDb, saveDemoDb, enrichRestaurant } from '../lib/demoStore';

export async function fetchSuperAdminOverview() {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    return {
      restaurants: db.restaurants.map((r) => enrichRestaurant(r, db)),
      orders: db.orders,
      plans: db.plans,
    };
  }

  const [
    { data: restaurants, error: rErr },
    { data: orders, error: oErr },
    { data: plans, error: pErr },
  ] = await Promise.all([
    supabase
      .from('restaurants')
      .select(`
        *,
        subscriptions (
          id, status, current_period_end,
          subscription_plans (*)
        ),
        restaurant_members (
          id, role,
          profiles (id, email, full_name)
        )
      `)
      .order('created_at', { ascending: false }),
    supabase
      .from('orders')
      .select('id, restaurant_id, total_amount, status, customer_name, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('subscription_plans')
      .select('*')
      .order('monthly_price', { ascending: true }),
  ]);

  if (rErr) throw rErr;
  if (oErr) throw oErr;
  if (pErr) throw pErr;

  return {
    restaurants: restaurants || [],
    orders: orders || [],
    plans: plans || [],
  };
}

export async function createRestaurantWithPlan(payload, planId) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    const created = {
      ...payload,
      id: `rest-${Date.now()}`,
      status: 'active',
      languages: ['en', 'uz', 'ru'],
      default_language: 'en',
      plan_id: planId || db.plans[0].id,
      created_at: new Date().toISOString(),
    };
    db.restaurants.unshift(created);
    saveDemoDb(db);
    return created;
  }

  const { data: restaurant, error } = await supabase
    .from('restaurants')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;

  if (planId) {
    const { error: subErr } = await supabase.from('subscriptions').insert({
      restaurant_id: restaurant.id,
      plan_id: planId,
      status: 'active',
    });
    if (subErr) throw subErr;
  }

  return restaurant;
}

export async function updateRestaurantBySuperAdmin(restaurantId, payload) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    db.restaurants = db.restaurants.map((r) =>
      r.id === restaurantId ? { ...r, ...payload } : r
    );
    saveDemoDb(db);
    return db.restaurants.find((r) => r.id === restaurantId);
  }

  const { data, error } = await supabase
    .from('restaurants')
    .update(payload)
    .eq('id', restaurantId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function assignRestaurantPlan(restaurantId, planId, status = 'active') {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    db.restaurants = db.restaurants.map((r) =>
      r.id === restaurantId ? { ...r, plan_id: planId } : r
    );
    saveDemoDb(db);
    return { restaurant_id: restaurantId, plan_id: planId, status };
  }

  const { data, error } = await supabase
    .from('subscriptions')
    .upsert(
      {
        restaurant_id: restaurantId,
        plan_id: planId,
        status,
      },
      { onConflict: 'restaurant_id' }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function assignRestaurantMemberByEmail(restaurantId, email, role = 'restaurant_admin') {
  if (!isSupabaseConfigured) {
    return { restaurant_id: restaurantId, email, role };
  }

  const { data: profile, error: pErr } = await supabase
    .from('profiles')
    .select('id, email, full_name')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();

  if (pErr) throw pErr;
  if (!profile) {
    throw new Error('No user profile found with that email. Have the admin sign up first.');
  }

  const { data, error } = await supabase
    .from('restaurant_members')
    .upsert({ restaurant_id: restaurantId, user_id: profile.id, role }, { onConflict: 'restaurant_id,user_id' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function removeRestaurantMember(memberId) {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.from('restaurant_members').delete().eq('id', memberId);
  if (error) throw error;
}

export async function updateSubscriptionPlan(planId, payload) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    db.plans = db.plans.map((p) => (p.id === planId ? { ...p, ...payload } : p));
    saveDemoDb(db);
    return db.plans.find((p) => p.id === planId);
  }

  const { data, error } = await supabase
    .from('subscription_plans')
    .update(payload)
    .eq('id', planId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchPlatformSettings() {
  if (!isSupabaseConfigured) {
    return getDemoDb().platformSettings;
  }
  const { data, error } = await supabase
    .from('platform_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updatePlatformSettings(payload) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    db.platformSettings = { ...db.platformSettings, ...payload };
    saveDemoDb(db);
    return db.platformSettings;
  }

  const { data, error } = await supabase
    .from('platform_settings')
    .update(payload)
    .eq('id', 1)
    .select()
    .single();
  if (error) throw error;
  return data;
}
