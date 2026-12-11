import { useEffect, useState, useMemo, useCallback } from 'react';
import { Search, RefreshCw, Eye, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchRestaurantOrders, updateOrderStatus } from '../../services/orderService';
import { formatCurrency, formatDateTime, ORDER_STATUS_META } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';

const STATUS_OPTIONS = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

export default function OrdersPage() {
  const { activeRestaurant } = useAuth();
  const { toast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    if (!activeRestaurant?.id) return;
    setLoading(true);
    try {
      const data = await fetchRestaurantOrders(activeRestaurant.id, {
        status: statusFilter,
        date: dateFilter,
      });
      setOrders(data);
    } catch (err) {
      toast(err.message || 'Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeRestaurant?.id, statusFilter, dateFilter, toast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: nextStatus }));
      }
      toast(`Order marked as ${nextStatus}`, 'success');
    } catch (err) {
      toast(err.message || 'Failed to update status', 'error');
    }
  };

  const filteredOrders = useMemo(() => {
    if (!search.trim()) return orders;
    const q = search.toLowerCase();
    return orders.filter(
      (o) =>
        o.order_number?.toLowerCase().includes(q) ||
        o.customer_name?.toLowerCase().includes(q) ||
        String(o.table_number || '').toLowerCase().includes(q)
    );
  }, [orders, search]);

  const currency = activeRestaurant?.currency || 'UZS';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Orders</h1>
          <p className="text-xs text-gray-500 mt-0.5">Manage incoming table and pickup orders</p>
        </div>
        <Button variant="secondary" size="sm" loading={loading} onClick={loadOrders}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search order #, customer, table..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {ORDER_STATUS_META[s].label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </Card>

      {/* Orders Table */}
      <Card padding="p-0" className="overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ShoppingBag}
              title="No matching orders"
              description="Adjust your filters or wait for new guest orders."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200/70 text-xs text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Table</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status] || { label: order.status, color: 'gray' };
                  return (
                    <tr key={order.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-semibold text-gray-900">
                          #{order.order_number}
                        </p>
                        <p className="text-[11px] text-gray-400">{formatDateTime(order.created_at)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{order.customer_name}</p>
                        {order.customer_phone && (
                          <p className="text-xs text-gray-500">{order.customer_phone}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {order.table_number ? `Table ${order.table_number}` : 'Takeaway'}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {order.order_items?.reduce((s, i) => s + i.quantity, 0) || 0} items
                      </td>
                      <td className="px-4 py-3 font-semibold text-gray-900">
                        {formatCurrency(order.total_amount, currency)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {ORDER_STATUS_META[s].label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye className="h-4 w-4" />
                          Details
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Order Detail Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order #${selectedOrder.order_number}` : ''}
        subtitle={selectedOrder ? formatDateTime(selectedOrder.created_at) : ''}
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-gray-50 p-3.5 text-xs">
              <div>
                <p className="text-gray-500">Customer</p>
                <p className="font-semibold text-gray-900 mt-0.5">{selectedOrder.customer_name}</p>
                {selectedOrder.customer_phone && (
                  <p className="text-gray-600">{selectedOrder.customer_phone}</p>
                )}
              </div>
              <div>
                <p className="text-gray-500">Table & Status</p>
                <p className="font-semibold text-gray-900 mt-0.5">
                  {selectedOrder.table_number ? `Table ${selectedOrder.table_number}` : 'No table'}
                </p>
                <Badge color={ORDER_STATUS_META[selectedOrder.status]?.color || 'gray'} className="mt-1">
                  {ORDER_STATUS_META[selectedOrder.status]?.label || selectedOrder.status}
                </Badge>
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                <span className="font-semibold">Kitchen note:</span> {selectedOrder.notes}
              </div>
            )}

            <div className="divide-y divide-gray-100">
              {selectedOrder.order_items?.map((item) => (
                <div key={item.id} className="py-2.5 flex items-start justify-between text-sm">
                  <div>
                    <p className="font-medium text-gray-900">
                      {item.quantity}× {item.item_name}
                    </p>
                    {item.selected_extras?.length > 0 && (
                      <p className="text-xs text-gray-500">
                        + {item.selected_extras.map((e) => e.name).join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(item.subtotal, currency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Total</span>
              <span className="text-base font-bold text-gray-900">
                {formatCurrency(selectedOrder.total_amount, currency)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
