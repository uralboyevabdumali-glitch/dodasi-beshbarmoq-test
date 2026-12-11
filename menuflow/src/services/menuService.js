import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getDemoDb, saveDemoDb, enrichRestaurant } from '../lib/demoStore';

export async function fetchPublicMenuBySlug(slug) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    const rest = db.restaurants.find((r) => r.slug === slug && r.status === 'active');
    if (!rest) return null;
    const categories = db.categories
      .filter((c) => c.restaurant_id === rest.id && c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
    const items = db.menuItems
      .filter((i) => i.restaurant_id === rest.id)
      .sort((a, b) => a.sort_order - b.sort_order);
    return { restaurant: enrichRestaurant(rest, db), categories, items };
  }

  const { data: restaurant, error: restError } = await supabase
    .from('restaurants')
    .select(`
      *,
      subscriptions (
        status,
        subscription_plans (*)
      )
    `)
    .eq('slug', slug)
    .maybeSingle();

  if (restError) throw restError;
  if (!restaurant) return null;

  const [{ data: categories, error: catErr }, { data: items, error: itemErr }] = await Promise.all([
    supabase
      .from('categories')
      .select('*')
      .eq('restaurant_id', restaurant.id)
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('menu_items')
      .select(`
        *,
        menu_item_extras (*)
      `)
      .eq('restaurant_id', restaurant.id)
      .order('sort_order', { ascending: true }),
  ]);

  if (catErr) throw catErr;
  if (itemErr) throw itemErr;

  return {
    restaurant,
    categories: categories || [],
    items: items || [],
  };
}

export async function fetchCategories(restaurantId) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    return db.categories
      .filter((c) => c.restaurant_id === restaurantId)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function upsertCategory(payload) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    if (payload.id) {
      db.categories = db.categories.map((c) => (c.id === payload.id ? { ...c, ...payload } : c));
      saveDemoDb(db);
      return db.categories.find((c) => c.id === payload.id);
    }
    const created = { ...payload, id: `cat-${Date.now()}` };
    db.categories.push(created);
    saveDemoDb(db);
    return created;
  }

  if (payload.id) {
    const { data, error } = await supabase
      .from('categories')
      .update(payload)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from('categories')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(id) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    db.categories = db.categories.filter((c) => c.id !== id);
    db.menuItems = db.menuItems.filter((i) => i.category_id !== id);
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchMenuItems(restaurantId) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    return db.menuItems
      .filter((i) => i.restaurant_id === restaurantId)
      .map((item) => ({
        ...item,
        categories: db.categories.find((c) => c.id === item.category_id) || null,
      }));
  }

  const { data, error } = await supabase
    .from('menu_items')
    .select(`
      *,
      categories (id, name_en, name_uz, name_ru),
      menu_item_extras (*)
    `)
    .eq('restaurant_id', restaurantId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function saveMenuItem(itemPayload, extrasList = []) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    const cleanExtras = (extrasList || [])
      .filter((e) => e.name_en && e.name_en.trim() !== '')
      .map((e, idx) => ({
        id: e.id || `ext-${Date.now()}-${idx}`,
        name_en: e.name_en.trim(),
        name_uz: (e.name_uz || '').trim(),
        name_ru: (e.name_ru || '').trim(),
        price: Number(e.price || 0),
        is_available: e.is_available !== false,
      }));

    if (itemPayload.id) {
      db.menuItems = db.menuItems.map((i) =>
        i.id === itemPayload.id ? { ...i, ...itemPayload, menu_item_extras: cleanExtras } : i
      );
      saveDemoDb(db);
      return db.menuItems.find((i) => i.id === itemPayload.id);
    }
    const created = {
      ...itemPayload,
      id: `item-${Date.now()}`,
      sort_order: db.menuItems.length + 1,
      menu_item_extras: cleanExtras,
    };
    db.menuItems.unshift(created);
    saveDemoDb(db);
    return created;
  }

  let savedItem;
  if (itemPayload.id) {
    const { data, error } = await supabase
      .from('menu_items')
      .update(itemPayload)
      .eq('id', itemPayload.id)
      .select()
      .single();
    if (error) throw error;
    savedItem = data;
  } else {
    const { data, error } = await supabase
      .from('menu_items')
      .insert(itemPayload)
      .select()
      .single();
    if (error) throw error;
    savedItem = data;
  }

  await supabase.from('menu_item_extras').delete().eq('menu_item_id', savedItem.id);

  const validExtras = (extrasList || [])
    .filter((e) => e.name_en && e.name_en.trim() !== '')
    .map((e) => ({
      restaurant_id: savedItem.restaurant_id,
      menu_item_id: savedItem.id,
      name_en: e.name_en.trim(),
      name_uz: (e.name_uz || '').trim(),
      name_ru: (e.name_ru || '').trim(),
      price: Number(e.price || 0),
      is_available: e.is_available !== false,
    }));

  if (validExtras.length > 0) {
    const { error: extError } = await supabase.from('menu_item_extras').insert(validExtras);
    if (extError) throw extError;
  }

  return savedItem;
}

export async function deleteMenuItem(id) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    db.menuItems = db.menuItems.filter((i) => i.id !== id);
    saveDemoDb(db);
    return;
  }
  const { error } = await supabase.from('menu_items').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadRestaurantAsset(restaurantId, file, folder = 'items') {
  if (!isSupabaseConfigured) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  export async function fetchPublicMenuBySlug(slug) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    const rest =
      db.restaurants.find((r) => r.slug === slug && r.status === 'active') ||
      db.restaurants.find((r) => r.status === 'active');
    if (!rest) return null;
    const categories = db.categories
      .filter((c) => c.restaurant_id === rest.id && c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
    const items = db.menuItems
      .filter((i) => i.restaurant_id === rest.id)
      .sort((a, b) => a.sort_order - b.sort_order);
    return { restaurant: enrichRestaurant(rest, db), categories, items };
  }

  const ext = file.name.split('.').pop();
  const filePath = `${restaurantId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('menu-assets')
    .upload(filePath, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('menu-assets').getPublicUrl(filePath);
  return data.publicUrl;
}
