import { useEffect, useState } from 'react';
import { Upload, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { updateRestaurantSettings } from '../../services/restaurantService';
import { uploadRestaurantAsset } from '../../services/menuService';
import { slugify } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function SettingsPage() {
  const { activeRestaurant, refreshContext } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    address: '',
    phone: '',
    opening_hours: '',
    currency: 'UZS',
    default_language: 'en',
    languages: ['en', 'uz', 'ru'],
    logo_url: '',
    cover_url: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');

  useEffect(() => {
    if (!activeRestaurant) return;
    setForm({
      name: activeRestaurant.name || '',
      slug: activeRestaurant.slug || '',
      description: activeRestaurant.description || '',
      address: activeRestaurant.address || '',
      phone: activeRestaurant.phone || '',
      opening_hours: activeRestaurant.opening_hours || '',
      currency: activeRestaurant.currency || 'UZS',
      default_language: activeRestaurant.default_language || 'en',
      languages: activeRestaurant.languages || ['en', 'uz', 'ru'],
      logo_url: activeRestaurant.logo_url || '',
      cover_url: activeRestaurant.cover_url || '',
    });
  }, [activeRestaurant]);

  const handleUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file || !activeRestaurant?.id) return;
    setUploadingField(field);
    try {
      const url = await uploadRestaurantAsset(activeRestaurant.id, file, 'branding');
      setForm((prev) => ({ ...prev, [field]: url }));
      toast('Image uploaded', 'success');
    } catch (err) {
      toast(err.message || 'Upload failed', 'error');
    } finally {
      setUploadingField('');
    }
  };

  const toggleLanguage = (code) => {
    setForm((prev) => {
      const exists = prev.languages.includes(code);
      const next = exists
        ? prev.languages.filter((l) => l !== code)
        : [...prev.languages, code];
      return { ...prev, languages: next.length ? next : ['en'] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeRestaurant?.id) return;
    setSaving(true);
    try {
      await updateRestaurantSettings(activeRestaurant.id, {
        ...form,
        slug: slugify(form.slug),
      });
      await refreshContext();
      toast('Restaurant settings saved', 'success');
    } catch (err) {
      toast(err.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Restaurant Settings</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Manage branding, contact info, languages, and public menu URL
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Restaurant Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              label="Public URL Slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
              hint={`/menu/${form.slug}`}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <Input
              label="Opening Hours"
              value={form.opening_hours}
              onChange={(e) => setForm({ ...form, opening_hours: e.target.value })}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-end gap-2">
              <Input
                label="Logo URL"
                value={form.logo_url}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
              />
              <label className="h-9 px-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer shrink-0">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === 'logo_url' ? '...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUpload(e, 'logo_url')}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-end gap-2">
              <Input
                label="Cover Image URL"
                value={form.cover_url}
                onChange={(e) => setForm({ ...form, cover_url: e.target.value })}
              />
              <label className="h-9 px-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer shrink-0">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === 'cover_url' ? '...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUpload(e, 'cover_url')}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Supported Menu Languages
              </label>
              <div className="flex items-center gap-3">
                {['en', 'uz', 'ru'].map((code) => (
                  <label key={code} className="inline-flex items-center gap-1.5 text-sm uppercase cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.languages.includes(code)}
                      onChange={() => toggleLanguage(code)}
                      className="rounded border-gray-300"
                    />
                    {code}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">
                Default Language
              </label>
              <select
                value={form.default_language}
                onChange={(e) => setForm({ ...form, default_language: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm uppercase"
              >
                {form.languages.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-gray-100">
            <Button type="submit" variant="primary" loading={saving}>
              <Save className="h-4 w-4" />
              Save Settings
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
