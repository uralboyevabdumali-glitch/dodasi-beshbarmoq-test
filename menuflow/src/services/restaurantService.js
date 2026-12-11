import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getDemoDb, saveDemoDb } from '../lib/demoStore';

export async function updateRestaurantSettings(restaurantId, payload) {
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

export async function fetchRestaurantTables(restaurantId) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    return db.tables.filter((t) => t.restaurant_id === restaurantId);
  }

  const { data, error } = await supabase
    .from('restaurant_tables')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('table_number', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function upsertRestaurantTable(payload) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    if (payload.id) {
      db.tables = db.tables.map((t) => (t.id === payload.id ? { ...t, ...payload } : t));
      saveDemoDb(db);
      return db.tables.find((t) => t.id === payload.id);
    }
    const created = { ...payload, id: `tbl-${Date.now()}`, is_active: true };
    db.tables.push(created);
    saveDemoDb(db);
    return created;
  }

  if (payload.id) {
    const { data, error } = await supabase
      .from('restaurant_tables')
      .update(payload)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from('restaurant_tables')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteRestaurantTable(id) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    db.tables = db.tables.filter((t) => t.id !== id);
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('restaurant_tables').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchDashboardAnalytics(restaurantId) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    return db.orders
      .filter((o) => o.restaurant_id === restaurantId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      id, order_number, table_number, customer_name, status, total_amount, created_at,
      order_items (item_name, quantity, subtotal)
    `)
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return orders || [];
}

export async function updateOwnProfile(userId, payload) {
  if (!isSupabaseConfigured) {
    return { id: userId, ...payload };
  }
  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function changePassword(newPassword) {
  if (!isSupabaseConfigured) {
    return;
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
