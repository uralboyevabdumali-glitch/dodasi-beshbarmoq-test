import { useEffect, useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { BarChart3, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchDashboardAnalytics } from '../../services/restaurantService';
import { formatCurrency } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';

export default function AnalyticsPage() {
  const { activeRestaurant, activePlan } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const allowAnalytics = activePlan ? activePlan.allow_analytics !== false : true;

  useEffect(() => {
    if (!activeRestaurant?.id || !allowAnalytics) {
      setLoading(false);
      return;
    }
    fetchDashboardAnalytics(activeRestaurant.id)
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeRestaurant?.id, allowAnalytics]);

  const analytics = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = valid.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const avgOrder = valid.length > 0 ? totalRevenue / valid.length : 0;

    // 14-day breakdown
    const daily = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dayOrders = valid.filter((o) => o.created_at.slice(0, 10) === key);
      daily.push({
        date: label,
        orders: dayOrders.length,
        revenue: dayOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0),
      });
    }

    const dishMap = {};
    valid.forEach((o) => {
      (o.order_items || []).forEach((item) => {
        dishMap[item.item_name] = (dishMap[item.item_name] || 0) + item.quantity;
      });
    });
    const topDishes = Object.entries(dishMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return { totalRevenue, avgOrder, totalCount: orders.length, daily, topDishes };
  }, [orders]);

  if (!allowAnalytics) {
    return (
      <div className="max-w-lg mx-auto py-12">
        <EmptyState
          icon={Lock}
          title="Analytics available on Professional & Business plans"
          description="Upgrade your restaurant subscription to unlock revenue charts, daily order trends, and top-performing dish insights."
        />
      </div>
    );
  }

  const currency = activeRestaurant?.currency || 'UZS';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Analytics</h1>
        <p className="text-xs text-gray-500 mt-0.5">14-day revenue, order volume, and dish performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-xs font-medium text-gray-500">Total Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1.5">
            {formatCurrency(analytics.totalRevenue, currency)}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-gray-500">Average Order Value</p>
          <p className="text-2xl font-bold text-gray-900 mt-1.5">
            {formatCurrency(analytics.avgOrder, currency)}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-gray-500">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900 mt-1.5">{analytics.totalCount}</p>
        </Card>
      </div>

      {!loading && orders.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No analytics data yet"
          description="Charts will populate automatically as orders come in."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Revenue (Last 14 Days)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.daily}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} width={56} />
                  <Tooltip formatter={(v) => [formatCurrency(v, currency), 'Revenue']} />
                  <Line type="monotone" dataKey="revenue" stroke="#111827" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Orders by Day</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.daily}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Most Popular Food Items</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.topDishes} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7280' }} />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 11, fill: '#374151' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10B981" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
