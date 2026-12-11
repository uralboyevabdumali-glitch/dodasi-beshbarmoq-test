import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Upload, UtensilsCrossed, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchCategories,
  fetchMenuItems,
  saveMenuItem,
  deleteMenuItem,
  uploadRestaurantAsset,
} from '../../services/menuService';
import { formatCurrency } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

const EMPTY_ITEM = {
  id: null,
  category_id: '',
  name_en: '',
  name_uz: '',
  name_ru: '',
  description_en: '',
  description_uz: '',
  description_ru: '',
  price: '',
  image_url: '',
  prep_time_minutes: 15,
  is_available: true,
  is_popular: false,
};

export default function MenuManagementPage() {
  const { activeRestaurant, activePlan } = useAuth();
  const { toast, confirm } = useToast();

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [extras, setExtras] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!activeRestaurant?.id) return;
    setLoading(true);
    try {
      const [cats, menu] = await Promise.all([
        fetchCategories(activeRestaurant.id),
        fetchMenuItems(activeRestaurant.id),
      ]);
      setCategories(cats);
      setItems(menu);
    } catch (err) {
      toast(err.message || 'Failed to load menu', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeRestaurant?.id, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const maxItems = activePlan?.max_menu_items;
  const reachedLimit = maxItems !== null && maxItems !== undefined && items.length >= maxItems;

  const openCreate = () => {
    if (reachedLimit) {
      return toast(`Your ${activePlan?.name} plan allows up to ${maxItems} menu items. Upgrade to add more.`, 'error');
    }
    setForm({ ...EMPTY_ITEM, category_id: categories[0]?.id || '' });
    setExtras([]);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setForm({
      id: item.id,
      category_id: item.category_id,
      name_en: item.name_en || '',
      name_uz: item.name_uz || '',
      name_ru: item.name_ru || '',
      description_en: item.description_en || '',
      description_uz: item.description_uz || '',
      description_ru: item.description_ru || '',
      price: item.price,
      image_url: item.image_url || '',
      prep_time_minutes: item.prep_time_minutes ?? 15,
      is_available: item.is_available,
      is_popular: item.is_popular,
    });
    setExtras(item.menu_item_extras || []);
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeRestaurant?.id) return;
    setUploading(true);
    try {
      const url = await uploadRestaurantAsset(activeRestaurant.id, file, 'items');
      setForm((prev) => ({ ...prev, image_url: url }));
      toast('Image uploaded', 'success');
    } catch (err) {
      toast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.category_id) return toast('Please create/select a category first', 'error');
    if (!form.name_en.trim()) return toast('Dish name (English) is required', 'error');

    setSaving(true);
    try {
      const payload = {
        ...(form.id ? { id: form.id } : {}),
        restaurant_id: activeRestaurant.id,
        category_id: form.category_id,
        name_en: form.name_en.trim(),
        name_uz: form.name_uz.trim(),
        name_ru: form.name_ru.trim(),
        description_en: form.description_en.trim(),
        description_uz: form.description_uz.trim(),
        description_ru: form.description_ru.trim(),
        price: Number(form.price || 0),
        image_url: form.image_url || null,
        prep_time_minutes: Number(form.prep_time_minutes || 15),
        is_available: form.is_available,
        is_popular: form.is_popular,
      };
      await saveMenuItem(payload, extras);
      toast(form.id ? 'Dish updated' : 'Dish created', 'success');
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast(err.message || 'Failed to save dish', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const ok = await confirm({
      title: `Delete "${item.name_en}"?`,
      description: 'This dish and its extras will be permanently removed from your menu.',
      confirmLabel: 'Delete Dish',
    });
    if (!ok) return;
    try {
      await deleteMenuItem(item.id);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast('Dish deleted', 'success');
    } catch (err) {
      toast(err.message || 'Failed to delete dish', 'error');
    }
  };

  const addExtraRow = () => {
    setExtras((prev) => [...prev, { name_en: '', name_uz: '', name_ru: '', price: 0, is_available: true }]);
  };

  const updateExtraRow = (idx, field, value) => {
    setExtras((prev) => prev.map((ex, i) => (i === idx ? { ...ex, [field]: value } : ex)));
  };

  const removeExtraRow = (idx) => {
    setExtras((prev) => prev.filter((_, i) => i !== idx));
  };

  const filtered = items.filter((item) =>
    item.name_en.toLowerCase().includes(search.toLowerCase()) ||
    item.name_uz?.toLowerCase().includes(search.toLowerCase()) ||
    item.name_ru?.toLowerCase().includes(search.toLowerCase())
  );

  const currency = activeRestaurant?.currency || 'UZS';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {items.length} {maxItems ? `/ ${maxItems}` : ''} dishes configured
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Dish
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search menu items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {!loading && filtered.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No dishes found"
          description="Create your first food item or adjust your search."
          action={
            <Button variant="primary" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add Dish
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <Card key={item.id} padding="p-4" className="flex flex-col justify-between gap-4">
              <div className="flex gap-3.5">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name_en}
                    className="h-20 w-20 rounded-xl object-cover shrink-0 bg-gray-100"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-xl bg-gray-100 text-gray-400 flex items-center justify-center shrink-0">
                    <UtensilsCrossed className="h-6 w-6" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    <Badge color={item.is_available ? 'emerald' : 'red'}>
                      {item.is_available ? 'Available' : 'Sold out'}
                    </Badge>
                    {item.categories?.name_en && (
                      <Badge color="gray">{item.categories.name_en}</Badge>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm text-gray-900 truncate">{item.name_en}</h3>
                  <p className="text-sm font-bold text-gray-900 mt-1">
                    {formatCurrency(item.price, currency)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className="text-xs text-gray-500">
                  {item.menu_item_extras?.length || 0} extras
                </span>
                <div className="flex items-center gap-1.5">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(item)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(item)}>
                    <Trash2 className="h-3.5 w-3.5 text-red-600" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dish Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Dish' : 'Create Dish'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Category</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                required
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label={`Price (${currency})`}
              type="number"
              min="0"
              step="any"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Name (English) *"
              value={form.name_en}
              onChange={(e) => setForm({ ...form, name_en: e.target.value })}
              required
            />
            <Input
              label="Name (Uzbek)"
              value={form.name_uz}
              onChange={(e) => setForm({ ...form, name_uz: e.target.value })}
            />
            <Input
              label="Name (Russian)"
              value={form.name_ru}
              onChange={(e) => setForm({ ...form, name_ru: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Description (EN)"
              value={form.description_en}
              onChange={(e) => setForm({ ...form, description_en: e.target.value })}
            />
            <Input
              label="Description (UZ)"
              value={form.description_uz}
              onChange={(e) => setForm({ ...form, description_uz: e.target.value })}
            />
            <Input
              label="Description (RU)"
              value={form.description_ru}
              onChange={(e) => setForm({ ...form, description_ru: e.target.value })}
            />
          </div>

          {/* Image Upload */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <Input
              label="Image URL"
              placeholder="https://..."
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
            />
            <label className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-medium text-gray-800 cursor-pointer shrink-0">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Uploading...' : 'Upload Photo'}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_available}
                onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
                className="rounded border-gray-300"
              />
              Available for ordering
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_popular}
                onChange={(e) => setForm({ ...form, is_popular: e.target.checked })}
                className="rounded border-gray-300"
              />
              Mark as Popular
            </label>
          </div>

          {/* Optional Extras */}
          <div className="pt-3 border-t border-gray-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Optional Extras & Add-ons
              </span>
              <Button type="button" variant="secondary" size="sm" onClick={addExtraRow}>
                <Plus className="h-3.5 w-3.5" />
                Add Extra
              </Button>
            </div>
            {extras.map((extra, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-5">
                  <input
                    placeholder="Extra name (EN)"
                    value={extra.name_en}
                    onChange={(e) => updateExtraRow(idx, 'name_en', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="col-span-3">
                  <input
                    placeholder="Name (UZ)"
                    value={extra.name_uz || ''}
                    onChange={(e) => updateExtraRow(idx, 'name_uz', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="col-span-3">
                  <input
                    type="number"
                    placeholder="Price"
                    value={extra.price}
                    onChange={(e) => updateExtraRow(idx, 'price', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="col-span-1 text-right">
                  <button
                    type="button"
                    onClick={() => removeExtraRow(idx)}
                    className="p-1 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {form.id ? 'Save Changes' : 'Create Dish'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
