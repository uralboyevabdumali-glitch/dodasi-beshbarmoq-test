import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  DollarSign,
  Clock,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { fetchDashboardAnalytics } from '../../services/restaurantService';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { CardSkeleton } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';

export default function DashboardPage() {
  const { activeRestaurant } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeRestaurant?.id) return;
    setLoading(true);
    fetchDashboardAnalytics(activeRestaurant.id)
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeRestaurant?.id]);

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const todayRevenue = validOrders
      .filter((o) => o.created_at.slice(0, 10) === todayStr)
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    const pendingCount = orders.filter((o) =>
      ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)
    ).length;
    const completedCount = orders.filter((o) => o.status === 'completed').length;

    // Last 7 days chart data
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayTotal = validOrders
        .filter((o) => o.created_at.slice(0, 10) === key)
        .reduce((s, o) => s + Number(o.total_amount || 0), 0);
      days.push({ day: label, revenue: dayTotal });
    }

    // Popular dishes
    const dishMap = {};
    validOrders.forEach((o) => {
      (o.order_items || []).forEach((item) => {
        if (!dishMap[item.item_name]) {
          dishMap[item.item_name] = { name: item.item_name, qty: 0, revenue: 0 };
        }
        dishMap[item.item_name].qty += item.quantity;
        dishMap[item.item_name].revenue += Number(item.subtotal || 0);
      });
    });
    const popularDishes = Object.values(dishMap)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      totalOrders: orders.length,
      todayRevenue,
      pendingCount,
      completedCount,
      chartData: days,
      popularDishes,
    };
  }, [orders]);

  const currency = activeRestaurant?.currency || 'UZS';

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Overview for {activeRestaurant?.name}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Today&apos;s Revenue</span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {formatCurrency(stats.todayRevenue, currency)}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Total Orders</span>
            <ShoppingBag className="h-4 w-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{stats.totalOrders}</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Active / Pending</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{stats.pendingCount}</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Completed Orders</span>
            <CheckCircle2 className="h-4 w-4 text-gray-700" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{stats.completedCount}</p>
        </Card>
      </div>

      {/* Chart + Popular Dishes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">7-Day Revenue</h2>
              <p className="text-xs text-gray-500">Daily completed & active order totals</p>
            </div>
            <TrendingUp className="h-4 w-4 text-gray-400" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} width={56} />
                <Tooltip
                  formatter={(val) => [formatCurrency(val, currency), 'Revenue']}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #E5E7EB', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Popular Dishes</h2>
          {stats.popularDishes.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No dish data yet"
              description="Popular dishes appear as guests place orders."
            />
          ) : (
            <div className="space-y-3">
              {stats.popularDishes.map((dish, idx) => (
                <div key={dish.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="h-6 w-6 rounded-md bg-gray-100 text-gray-600 text-xs font-semibold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="truncate font-medium text-gray-800">{dish.name}</span>
                  </div>
                  <span className="text-xs font-semibold text-gray-500 shrink-0 ml-2">
                    {dish.qty} sold
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900">Recent Orders</h2>
          <Link
            to="/admin/orders"
            className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No orders yet"
            description="Share your table QR codes so guests can submit orders."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-500">
                  <th className="pb-2.5 font-medium">Order</th>
                  <th className="pb-2.5 font-medium">Customer</th>
                  <th className="pb-2.5 font-medium">Table</th>
                  <th className="pb-2.5 font-medium">Status</th>
                  <th className="pb-2.5 font-medium">Time</th>
                  <th className="pb-2.5 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.slice(0, 6).map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || { label: order.status, color: 'gray' };
                  return (
                    <tr key={order.id} className="hover:bg-gray-50/70">
                      <td className="py-3 font-mono text-xs font-semibold text-gray-900">
                        #{order.order_number}
                      </td>
                      <td className="py-3 text-gray-700">{order.customer_name}</td>
                      <td className="py-3 text-gray-500">{order.table_number || '—'}</td>
                      <td className="py-3">
                        <Badge color={meta.color}>{meta.label}</Badge>
                      </td>
                      <td className="py-3 text-xs text-gray-500">{formatDateTime(order.created_at)}</td>
                      <td className="py-3 text-right font-semibold text-gray-900">
                        {formatCurrency(order.total_amount, currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
