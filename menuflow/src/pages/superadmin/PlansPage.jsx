import { useEffect, useState, useCallback } from 'react';
import { Check, Pencil } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { fetchSuperAdminOverview, updateSubscriptionPlan } from '../../services/superAdminService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';

export default function PlansPage() {
  const { toast } = useToast();
  const [plans, setPlans] = useState([]);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadPlans = useCallback(async () => {
    try {
      const res = await fetchSuperAdminOverview();
      setPlans(res.plans);
    } catch (err) {
      toast(err.message || 'Failed to load plans', 'error');
    }
  }, [toast]);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await updateSubscriptionPlan(editing.id, {
        name: editing.name,
        description: editing.description,
        monthly_price: Number(editing.monthly_price || 0),
        max_menu_items: editing.max_menu_items === '' ? null : Number(editing.max_menu_items),
        max_tables: editing.max_tables === '' ? null : Number(editing.max_tables),
        allow_orders: editing.allow_orders,
        allow_analytics: editing.allow_analytics,
        allow_table_qr: editing.allow_table_qr,
        allow_priority_support: editing.allow_priority_support,
      });
      toast('Plan updated', 'success');
      setEditing(null);
      loadPlans();
    } catch (err) {
      toast(err.message || 'Failed to update plan', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Subscription Plans</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Configure feature gates and usage limits for Starter, Professional, and Business tiers
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans.map((plan) => (
          <Card key={plan.id} className="flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-900">{plan.name}</h2>
                <Badge color="gray" className="uppercase text-[10px]">
                  {plan.code}
                </Badge>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                ${plan.monthly_price}
                <span className="text-xs font-normal text-gray-500">/mo</span>
              </p>
              <p className="text-xs text-gray-500 mt-1.5">{plan.description}</p>

              <ul className="mt-4 space-y-2 text-xs text-gray-700">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Max Menu Items: {plan.max_menu_items ?? 'Unlimited'}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Max Tables: {plan.max_tables ?? 'Unlimited'}
                </li>
                <li className="flex items-center gap-2">
                  <Check className={`h-3.5 w-3.5 ${plan.allow_orders ? 'text-emerald-600' : 'text-gray-300'}`} />
                  Table Ordering: {plan.allow_orders ? 'Enabled' : 'Disabled'}
                </li>
                <li className="flex items-center gap-2">
                  <Check className={`h-3.5 w-3.5 ${plan.allow_analytics ? 'text-emerald-600' : 'text-gray-300'}`} />
                  Analytics: {plan.allow_analytics ? 'Enabled' : 'Disabled'}
                </li>
                <li className="flex items-center gap-2">
                  <Check className={`h-3.5 w-3.5 ${plan.allow_table_qr ? 'text-emerald-600' : 'text-gray-300'}`} />
                  Individual Table QR: {plan.allow_table_qr ? 'Enabled' : 'Disabled'}
                </li>
                <li className="flex items-center gap-2">
                  <Check className={`h-3.5 w-3.5 ${plan.allow_priority_support ? 'text-emerald-600' : 'text-gray-300'}`} />
                  Priority Support: {plan.allow_priority_support ? 'Enabled' : 'Disabled'}
                </li>
              </ul>
            </div>

            <Button
              variant="secondary"
              onClick={() =>
                setEditing({
                  ...plan,
                  max_menu_items: plan.max_menu_items ?? '',
                  max_tables: plan.max_tables ?? '',
                })
              }
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Limits
            </Button>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit ${editing?.name || ''} Plan`}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Monthly Price (USD)"
              type="number"
              min="0"
              step="0.01"
              value={editing.monthly_price}
              onChange={(e) => setEditing({ ...editing, monthly_price: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Max Menu Items (empty = unlimited)"
                type="number"
                value={editing.max_menu_items}
                onChange={(e) => setEditing({ ...editing, max_menu_items: e.target.value })}
              />
              <Input
                label="Max Tables (empty = unlimited)"
                type="number"
                value={editing.max_tables}
                onChange={(e) => setEditing({ ...editing, max_tables: e.target.value })}
              />
            </div>

            <div className="space-y-2 pt-2">
              {[
                ['allow_orders', 'Allow Live Orders'],
                ['allow_analytics', 'Allow Analytics Dashboard'],
                ['allow_table_qr', 'Allow Individual Table QR Codes'],
                ['allow_priority_support', 'Priority Support'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing[key])}
                    onChange={(e) => setEditing({ ...editing, [key]: e.target.checked })}
                    className="rounded border-gray-300"
                  />
                  {label}
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={saving}>
                Save Plan
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
