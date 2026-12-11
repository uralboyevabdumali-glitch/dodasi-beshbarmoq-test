import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, CheckCircle2, Clock, ChefHat, Bell } from 'lucide-react';
import { trackPublicOrder } from '../../services/orderService';
import { fetchPublicMenuBySlug } from '../../services/menuService';
import { TRANSLATIONS } from '../../lib/i18n';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { Skeleton } from '../../components/ui/Skeleton';

const STEPS = ['pending', 'confirmed', 'preparing', 'ready', 'completed'];

export default function OrderTrackingPage() {
  const { restaurantSlug, orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrder = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [orderData, menuData] = await Promise.all([
        trackPublicOrder(orderId, restaurantSlug),
        restaurant ? Promise.resolve({ restaurant }) : fetchPublicMenuBySlug(restaurantSlug),
      ]);
      setOrder(orderData);
      if (menuData?.restaurant) setRestaurant(menuData.restaurant);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orderId, restaurantSlug, restaurant]);

  useEffect(() => {
    loadOrder();
    const interval = setInterval(() => loadOrder(false), 12000);
    return () => clearInterval(interval);
  }, [loadOrder]);

  const lang = restaurant?.default_language || 'en';
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  if (loading) {
    return (
      <div className="max-w-lg mx-auto p-4 space-y-4 pt-8">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto p-6 text-center pt-16">
        <h2 className="text-lg font-bold text-gray-900">Order not found</h2>
        <Link to={`/menu/${restaurantSlug}`} className="inline-block mt-4">
          <Button variant="primary">Back to Menu</Button>
        </Link>
      </div>
    );
  }

  const currentStepIdx = STEPS.indexOf(order.status);

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to={`/menu/${restaurantSlug}${order.table_number ? `?table=${order.table_number}` : ''}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backToMenu}
        </Link>
        <Button variant="secondary" size="sm" loading={refreshing} onClick={() => loadOrder(true)}>
          <RefreshCw className="h-3.5 w-3.5" />
          {t.refreshStatus}
        </Button>
      </div>

      <Card className="space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              {t.orderStatusTitle}
            </p>
            <h1 className="text-xl font-bold text-gray-900 mt-0.5">
              {t.orderNumber} #{order.order_number}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              {order.customer_name}
              {order.table_number ? ` • ${t.tableBadge} ${order.table_number}` : ''} •{' '}
              {formatDateTime(order.created_at)}
            </p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            {order.status === 'preparing' ? (
              <ChefHat className="h-5 w-5" />
            ) : order.status === 'ready' ? (
              <Bell className="h-5 w-5" />
            ) : order.status === 'completed' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <Clock className="h-5 w-5" />
            )}
          </div>
        </div>

        {order.status === 'cancelled' ? (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm font-medium text-red-700">
            {t.status.cancelled}
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-900">
              <span>{t.status[order.status] || order.status}</span>
              <span>{Math.max(1, currentStepIdx + 1)} / {STEPS.length}</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {STEPS.map((step, idx) => (
                <div
                  key={step}
                  className={`h-2 rounded-full transition-colors ${
                    idx <= currentStepIdx ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">{t.itemsOrdered}</h2>
        <div className="divide-y divide-gray-100">
          {order.items?.map((item) => (
            <div key={item.id} className="py-2.5 flex items-start justify-between gap-3 text-sm">
              <div>
                <p className="font-medium text-gray-900">
                  {item.quantity}× {item.item_name}
                </p>
                {item.selected_extras?.length > 0 && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    + {item.selected_extras.map((e) => e.name).join(', ')}
                  </p>
                )}
              </div>
              <span className="font-semibold text-gray-900">
                {formatCurrency(item.subtotal, restaurant?.currency || 'UZS')}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-3 mt-2 border-t border-gray-100 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600">{t.total}</span>
          <span className="text-base font-bold text-gray-900">
            {formatCurrency(order.total_amount, restaurant?.currency || 'UZS')}
          </span>
        </div>
      </Card>
    </div>
  );
}
