import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { fetchPlatformSettings, updatePlatformSettings } from '../../services/superAdminService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function PlatformSettingsPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({
    platform_name: 'MenuFlow',
    support_email: 'support@menuflow.uz',
    default_currency: 'UZS',
    maintenance_mode: false,
    allow_public_registration: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPlatformSettings()
      .then((data) => {
        if (data) setForm(data);
      })
      .catch(console.error);
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePlatformSettings({
        platform_name: form.platform_name.trim(),
        support_email: form.support_email.trim(),
        default_currency: form.default_currency,
        maintenance_mode: form.maintenance_mode,
        allow_public_registration: form.allow_public_registration,
      });
      toast('Platform settings updated', 'success');
    } catch (err) {
      toast(err.message || 'Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Platform Settings</h1>
        <p className="text-xs text-gray-500 mt-0.5">Global configuration for MenuFlow SaaS</p>
      </div>

      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Platform Name"
            value={form.platform_name}
            onChange={(e) => setForm({ ...form, platform_name: e.target.value })}
            required
          />
          <Input
            label="Support Email"
            type="email"
            value={form.support_email}
            onChange={(e) => setForm({ ...form, support_email: e.target.value })}
            required
          />
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Default Currency
            </label>
            <select
              value={form.default_currency}
              onChange={(e) => setForm({ ...form, default_currency: e.target.value })}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            >
              <option value="UZS">UZS</option>
              <option value="USD">USD</option>
              <option value="RUB">RUB</option>
              <option value="EUR">EUR</option>
            </select>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-gray-100">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.maintenance_mode}
                onChange={(e) => setForm({ ...form, maintenance_mode: e.target.checked })}
                className="rounded border-gray-300"
              />
              Enable Maintenance Mode
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.allow_public_registration}
                onChange={(e) =>
                  setForm({ ...form, allow_public_registration: e.target.checked })
                }
                className="rounded border-gray-300"
              />
              Allow Public Restaurant Self-Registration
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" loading={saving}>
              <Save className="h-4 w-4" />
              Save Platform Settings
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
