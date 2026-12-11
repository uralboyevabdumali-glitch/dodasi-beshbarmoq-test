import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getDemoDb, saveDemoDb } from '../lib/demoStore';

export async function submitPublicOrder({
  restaurantSlug,
  tableNumber,
  customerName,
  customerPhone,
  notes,
  items,
}) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    const rest = db.restaurants.find((r) => r.slug === restaurantSlug);
    if (!rest) throw new Error('Restaurant not found');

    const orderId = `ord-${Date.now()}`;
    const orderNumber = `MF-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const orderItems = items.map((item, idx) => {
      const subtotal = Number(item.unitPrice) * item.quantity;
      return {
        id: `oi-${Date.now()}-${idx}`,
        item_name: item.menuItem.name_en,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        selected_extras: (item.selectedExtras || []).map((e) => ({
          id: e.id,
          name: e.name_en,
          price: e.price,
        })),
        subtotal,
      };
    });
    const totalAmount = orderItems.reduce((s, i) => s + i.subtotal, 0);

    const newOrder = {
      id: orderId,
      restaurant_id: rest.id,
      order_number: orderNumber,
      table_number: tableNumber || null,
      customer_name: customerName,
      customer_phone: customerPhone || null,
      notes: notes || null,
      status: 'pending',
      total_amount: totalAmount,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      order_items: orderItems,
    };

    db.orders.unshift(newOrder);
    saveDemoDb(db);

    return {
      order_id: orderId,
      order_number: orderNumber,
      total_amount: totalAmount,
      status: 'pending',
    };
  }

  const formattedItems = items.map((item) => ({
    menu_item_id: item.menuItemId,
    quantity: item.quantity,
    extra_ids: (item.selectedExtras || []).map((e) => e.id),
  }));

  const { data, error } = await supabase.rpc('submit_public_order', {
    p_restaurant_slug: restaurantSlug,
    p_table_number: tableNumber || null,
    p_customer_name: customerName,
    p_customer_phone: customerPhone || null,
    p_notes: notes || null,
    p_items: formattedItems,
  });

  if (error) throw error;
  return data;
}

export async function trackPublicOrder(orderId, restaurantSlug) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    const rest = db.restaurants.find((r) => r.slug === restaurantSlug);
    if (!rest) return null;
    const order = db.orders.find((o) => o.id === orderId && o.restaurant_id === rest.id);
    if (!order) return null;
    return {
      ...order,
      items: order.order_items || [],
    };
  }

  const { data, error } = await supabase.rpc('track_public_order', {
    p_order_id: orderId,
    p_restaurant_slug: restaurantSlug,
  });
  if (error) throw error;
  return data;
}

export async function fetchRestaurantOrders(restaurantId, { status = 'all', date = '' } = {}) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    return db.orders
      .filter((o) => {
        if (o.restaurant_id !== restaurantId) return false;
        if (status && status !== 'all' && o.status !== status) return false;
        if (date && o.created_at.slice(0, 10) !== date) return false;
        return true;
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  let query = supabase
    .from('orders')
    .select(`
      *,
      order_items (*)
    `)
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  if (date) {
    const start = new Date(`${date}T00:00:00.000Z`).toISOString();
    const end = new Date(`${date}T23:59:59.999Z`).toISOString();
    query = query.gte('created_at', start).lte('created_at', end);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function updateOrderStatus(orderId, status) {
  if (!isSupabaseConfigured) {
    const db = getDemoDb();
    db.orders = db.orders.map((o) =>
      o.id === orderId ? { ...o, status, updated_at: new Date().toISOString() } : o
    );
    saveDemoDb(db);
    return db.orders.find((o) => o.id === orderId);
  }

  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
