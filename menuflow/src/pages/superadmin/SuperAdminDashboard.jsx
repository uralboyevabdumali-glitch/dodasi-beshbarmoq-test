import { useEffect, useState, useMemo } from 'react';
import { Store, CheckCircle2, PauseCircle, Users, ShoppingBag, DollarSign } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { fetchSuperAdminOverview } from '../../services/superAdminService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { CardSkeleton } from '../../components/ui/Skeleton';

export default function SuperAdminDashboard() {
  const [data, setData] = useState({ restaurants: [], orders: [], plans: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuperAdminOverview()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const metrics = useMemo(() => {
    const { restaurants, orders } = data;
    const activeCount = restaurants.filter((r) => r.status === 'active').length;
    const suspendedCount = restaurants.filter((r) => r.status === 'suspended').length;
    const uniqueCustomers = new Set(orders.map((o) => o.customer_name?.toLowerCase()).filter(Boolean)).size;

    // Monthly recurring subscription revenue estimate (USD)
    const mrr = restaurants
      .filter((r) => r.status === 'active')
      .reduce((sum, r) => {
        const plan = r.subscriptions?.[0]?.subscription_plans || r.subscriptions?.subscription_plans;
        return sum + Number(plan?.monthly_price || 0);
      }, 0);

    // Orders by restaurant for chart
    const perRest = restaurants.slice(0, 8).map((r) => ({
      name: r.name.length > 14 ? `${r.name.slice(0, 14)}…` : r.name,
      orders: orders.filter((o) => o.restaurant_id === r.id).length,
    }));

    return {
      totalRestaurants: restaurants.length,
      activeCount,
      suspendedCount,
      uniqueCustomers,
      totalOrders: orders.length,
      mrr,
      perRest,
    };
  }, [data]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Platform Overview</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Global multi-tenant telemetry across all MenuFlow restaurants
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Total Restaurants</span>
            <Store className="h-4 w-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{metrics.totalRestaurants}</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Active / Suspended</span>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <PauseCircle className="h-4 w-4 text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {metrics.activeCount}{' '}
            <span className="text-sm font-medium text-gray-400">/ {metrics.suspendedCount}</span>
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Estimated MRR (Plans)</span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {formatCurrency(metrics.mrr, 'USD')}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Total Orders</span>
            <ShoppingBag className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{metrics.totalOrders}</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Unique Customers</span>
            <Users className="h-4 w-4 text-gray-700" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{metrics.uniqueCustomers}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Order Activity by Restaurant</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.perRest}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="orders" fill="#111827" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Recent Tenant Activity</h2>
          <div className="divide-y divide-gray-100">
            {data.restaurants.slice(0, 6).map((rest) => {
              const plan = rest.subscriptions?.[0]?.subscription_plans || rest.subscriptions?.subscription_plans;
              return (
                <div key={rest.id} className="py-2.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-900">{rest.name}</p>
                    <p className="text-xs text-gray-500">
                      /{rest.slug} • Created {formatDateTime(rest.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge color="blue">{plan?.name || 'Starter'}</Badge>
                    <Badge color={rest.status === 'active' ? 'emerald' : 'red'}>
                      {rest.status}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
