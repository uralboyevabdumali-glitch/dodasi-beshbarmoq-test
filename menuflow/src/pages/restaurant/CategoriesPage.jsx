import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, FolderKanban } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchCategories, upsertCategory, deleteCategory } from '../../services/menuService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';

export default function CategoriesPage() {
  const { activeRestaurant } = useAuth();
  const { toast, confirm } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: null,
    name_en: '',
    name_uz: '',
    name_ru: '',
    is_active: true,
    sort_order: 0,
  });

  const loadCategories = useCallback(async () => {
    if (!activeRestaurant?.id) return;
    setLoading(true);
    try {
      const data = await fetchCategories(activeRestaurant.id);
      setCategories(data);
    } catch (err) {
      toast(err.message || 'Failed to load categories', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeRestaurant?.id, toast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setForm({
      id: null,
      name_en: '',
      name_uz: '',
      name_ru: '',
      is_active: true,
      sort_order: categories.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setForm({
      id: cat.id,
      name_en: cat.name_en,
      name_uz: cat.name_uz || '',
      name_ru: cat.name_ru || '',
      is_active: cat.is_active,
      sort_order: cat.sort_order,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name_en.trim()) return toast('English name is required', 'error');
    setSaving(true);
    try {
      await upsertCategory({
        ...(form.id ? { id: form.id } : {}),
        restaurant_id: activeRestaurant.id,
        name_en: form.name_en.trim(),
        name_uz: form.name_uz.trim(),
        name_ru: form.name_ru.trim(),
        is_active: form.is_active,
        sort_order: Number(form.sort_order || 0),
      });
      toast(form.id ? 'Category updated' : 'Category created', 'success');
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast(err.message || 'Failed to save category', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      await upsertCategory({ id: cat.id, is_active: !cat.is_active });
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, is_active: !c.is_active } : c))
      );
      toast(cat.is_active ? 'Category disabled' : 'Category enabled', 'success');
    } catch (err) {
      toast(err.message || 'Failed to update category', 'error');
    }
  };

  const handleMove = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const current = categories[index];
    const swap = categories[targetIdx];
    try {
      await Promise.all([
        upsertCategory({ id: current.id, sort_order: swap.sort_order }),
        upsertCategory({ id: swap.id, sort_order: current.sort_order }),
      ]);
      loadCategories();
    } catch (err) {
      toast(err.message || 'Failed to reorder', 'error');
    }
  };

  const handleDelete = async (cat) => {
    const ok = await confirm({
      title: `Delete "${cat.name_en}"?`,
      description: 'All dishes inside this category will also be deleted.',
      confirmLabel: 'Delete Category',
    });
    if (!ok) return;
    try {
      await deleteCategory(cat.id);
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      toast('Category deleted', 'success');
    } catch (err) {
      toast(err.message || 'Failed to delete category', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Categories</h1>
          <p className="text-xs text-gray-500 mt-0.5">Organize your menu sections and display order</p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      {!loading && categories.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No categories yet"
          description="Create categories like Starters, Mains, and Drinks before adding dishes."
          action={
            <Button variant="primary" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add Category
            </Button>
          }
        />
      ) : (
        <Card padding="p-0" className="divide-y divide-gray-100">
          {categories.map((cat, idx) => (
            <div key={cat.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex flex-col gap-0.5">
                  <button
                    onClick={() => handleMove(idx, -1)}
                    disabled={idx === 0}
                    className="p-0.5 text-gray-400 hover:text-gray-800 disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleMove(idx, 1)}
                    disabled={idx === categories.length - 1}
                    className="p-0.5 text-gray-400 hover:text-gray-800 disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-gray-900 truncate">{cat.name_en}</h3>
                    <Badge color={cat.is_active ? 'emerald' : 'gray'}>
                      {cat.is_active ? 'Active' : 'Hidden'}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    UZ: {cat.name_uz || '—'} • RU: {cat.name_ru || '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button variant="secondary" size="sm" onClick={() => handleToggleActive(cat)}>
                  {cat.is_active ? 'Disable' : 'Enable'}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => openEdit(cat)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(cat)}>
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                </Button>
              </div>
            </div>
          ))}
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Category' : 'New Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Category Name (English) *"
            value={form.name_en}
            onChange={(e) => setForm({ ...form, name_en: e.target.value })}
            required
          />
          <Input
            label="Category Name (Uzbek)"
            value={form.name_uz}
            onChange={(e) => setForm({ ...form, name_uz: e.target.value })}
          />
          <Input
            label="Category Name (Russian)"
            value={form.name_ru}
            onChange={(e) => setForm({ ...form, name_ru: e.target.value })}
          />
          <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="rounded border-gray-300"
            />
            Visible on public menu
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Category
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
