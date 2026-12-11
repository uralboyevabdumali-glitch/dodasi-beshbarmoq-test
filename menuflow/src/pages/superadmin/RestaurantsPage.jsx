import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, UserPlus, Trash2, PauseCircle, PlayCircle, Search, Store } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import {
  fetchSuperAdminOverview,
  createRestaurantWithPlan,
  updateRestaurantBySuperAdmin,
  assignRestaurantPlan,
  assignRestaurantMemberByEmail,
  removeRestaurantMember,
} from '../../services/superAdminService';
import { slugify } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

export default function RestaurantsPage() {
  const { toast, confirm } = useToast();
  const [restaurants, setRestaurants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Restaurant Create/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: null,
    name: '',
    slug: '',
    address: '',
    phone: '',
    currency: 'UZS',
    plan_id: '',
  });

  // Member Assignment Modal
  const [memberModal, setMemberModal] = useState({ open: false, restaurant: null });
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('restaurant_admin');
  const [assigningMember, setAssigningMember] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchSuperAdminOverview();
      setRestaurants(res.restaurants);
      setPlans(res.plans);
    } catch (err) {
      toast(err.message || 'Failed to load restaurants', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setForm({
      id: null,
      name: '',
      slug: '',
      address: '',
      phone: '',
      currency: 'UZS',
      plan_id: plans[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (rest) => {
    const currentPlan = rest.subscriptions?.[0]?.subscription_plans || rest.subscriptions?.subscription_plans;
    setForm({
      id: rest.id,
      name: rest.name,
      slug: rest.slug,
      address: rest.address || '',
      phone: rest.phone || '',
      currency: rest.currency || 'UZS',
      plan_id: currentPlan?.id || plans[0]?.id || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) return toast('Name and slug are required', 'error');
    setSaving(true);
    try {
      if (form.id) {
        await updateRestaurantBySuperAdmin(form.id, {
          name: form.name.trim(),
          slug: slugify(form.slug),
          address: form.address.trim(),
          phone: form.phone.trim(),
          currency: form.currency,
        });
        if (form.plan_id) {
          await assignRestaurantPlan(form.id, form.plan_id, 'active');
        }
        toast('Restaurant updated', 'success');
      } else {
        await createRestaurantWithPlan(
          {
            name: form.name.trim(),
            slug: slugify(form.slug),
            address: form.address.trim(),
            phone: form.phone.trim(),
            currency: form.currency,
          },
          form.plan_id
        );
        toast('Restaurant created', 'success');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast(err.message || 'Failed to save restaurant', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (rest) => {
    const nextStatus = rest.status === 'active' ? 'suspended' : 'active';
    const ok = await confirm({
      title: `${nextStatus === 'suspended' ? 'Suspend' : 'Reactivate'} ${rest.name}?`,
      description:
        nextStatus === 'suspended'
          ? 'Guests will no longer be able to view the public menu or place orders.'
          : 'This restaurant will immediately become accessible again.',
      confirmLabel: nextStatus === 'suspended' ? 'Suspend' : 'Reactivate',
      variant: nextStatus === 'suspended' ? 'danger' : 'primary',
    });
    if (!ok) return;
    try {
      await updateRestaurantBySuperAdmin(rest.id, { status: nextStatus });
      toast(`Restaurant ${nextStatus}`, 'success');
      loadData();
    } catch (err) {
      toast(err.message || 'Status update failed', 'error');
    }
  };

  const handleAssignMember = async (e) => {
    e.preventDefault();
    if (!memberEmail.trim() || !memberModal.restaurant) return;
    setAssigningMember(true);
    try {
      await assignRestaurantMemberByEmail(memberModal.restaurant.id, memberEmail, memberRole);
      toast('Admin assigned to restaurant', 'success');
      setMemberEmail('');
      await loadData();
      setMemberModal({ open: false, restaurant: null });
    } catch (err) {
      toast(err.message || 'Failed to assign user', 'error');
    } finally {
      setAssigningMember(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await removeRestaurantMember(memberId);
      toast('Member removed', 'success');
      loadData();
      setMemberModal({ open: false, restaurant: null });
    } catch (err) {
      toast(err.message || 'Failed to remove member', 'error');
    }
  };

  const filtered = restaurants.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Restaurants</h1>
          <p className="text-xs text-gray-500 mt-0.5">Manage tenant accounts, plans, and administrators</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Restaurant
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search restaurants..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {!loading && filtered.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No restaurants found"
          description="Create a restaurant tenant to get started."
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200/70 text-xs text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Restaurant</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Admins</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((rest) => {
                  const plan = rest.subscriptions?.[0]?.subscription_plans || rest.subscriptions?.subscription_plans;
                  return (
                    <tr key={rest.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-900">{rest.name}</p>
                        <p className="text-xs text-gray-500 font-mono">/menu/{rest.slug}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge color="blue">{plan?.name || 'Starter'}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {rest.restaurant_members?.length || 0} member(s)
                      </td>
                      <td className="px-4 py-3">
                        <Badge color={rest.status === 'active' ? 'emerald' : 'red'}>
                          {rest.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setMemberModal({ open: true, restaurant: rest })}
                            title="Manage Admins"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => openEdit(rest)} title="Edit">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleStatus(rest)}
                            title={rest.status === 'active' ? 'Suspend' : 'Reactivate'}
                          >
                            {rest.status === 'active' ? (
                              <PauseCircle className="h-3.5 w-3.5 text-amber-600" />
                            ) : (
                              <PlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Create/Edit Restaurant Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Restaurant' : 'Create Restaurant'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Restaurant Name *"
            value={form.name}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                name: e.target.value,
                slug: prev.id ? prev.slug : slugify(e.target.value),
              }))
            }
            required
          />
          <Input
            label="URL Slug *"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
            hint={`/menu/${form.slug}`}
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
              >
                <option value="UZS">UZS</option>
                <option value="USD">USD</option>
                <option value="RUB">RUB</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
          </div>
          <Input
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Subscription Plan</label>
            <select
              value={form.plan_id}
              onChange={(e) => setForm({ ...form, plan_id: e.target.value })}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (${p.monthly_price}/mo)
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Restaurant
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign Admins Modal */}
      <Modal
        open={memberModal.open}
        onClose={() => setMemberModal({ open: false, restaurant: null })}
        title={`Admins • ${memberModal.restaurant?.name || ''}`}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Current Members
            </p>
            {memberModal.restaurant?.restaurant_members?.length ? (
              memberModal.restaurant.restaurant_members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-xl border border-gray-200 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-gray-900">{m.profiles?.email}</p>
                    <p className="text-xs text-gray-500">{m.role}</p>
                  </div>
                  <button
                    onClick={() => handleRemoveMember(m.id)}
                    className="p-1 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500">No admins assigned yet.</p>
            )}
          </div>

          <form onSubmit={handleAssignMember} className="space-y-3 pt-3 border-t border-gray-100">
            <Input
              label="Assign User by Email"
              type="email"
              placeholder="owner@restaurant.uz"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              required
            />
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Role</label>
              <select
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
              >
                <option value="restaurant_admin">Restaurant Admin</option>
                <option value="restaurant_staff">Restaurant Staff</option>
              </select>
            </div>
            <Button type="submit" variant="primary" loading={assigningMember} className="w-full">
              Assign to Restaurant
            </Button>
          </form>
        </div>
      </Modal>
    </div>
  );
}
