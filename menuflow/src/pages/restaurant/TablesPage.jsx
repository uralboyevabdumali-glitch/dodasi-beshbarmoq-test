import { useEffect, useState, useCallback } from 'react';
import { Plus, QrCode, Pencil, Trash2, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchRestaurantTables,
  upsertRestaurantTable,
  deleteRestaurantTable,
} from '../../services/restaurantService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import QRCardModal from '../../components/qr/QRCardModal';

export default function TablesPage() {
  const { activeRestaurant, activePlan } = useAuth();
  const { toast, confirm } = useToast();

  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ id: null, table_number: '', label: '', seats: 4 });
  const [qrModal, setQrModal] = useState({ open: false, table: null });

  const loadTables = useCallback(async () => {
    if (!activeRestaurant?.id) return;
    setLoading(true);
    try {
      const data = await fetchRestaurantTables(activeRestaurant.id);
      setTables(data);
    } catch (err) {
      toast(err.message || 'Failed to load tables', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeRestaurant?.id, toast]);

  useEffect(() => {
    loadTables();
  }, [loadTables]);

  const maxTables = activePlan?.max_tables;
  const reachedLimit = maxTables !== null && maxTables !== undefined && tables.length >= maxTables;
  const allowTableQR = activePlan ? activePlan.allow_table_qr !== false : true;

  const openCreate = () => {
    if (reachedLimit) {
      return toast(`Your ${activePlan?.name} plan allows up to ${maxTables} tables. Upgrade to add more.`, 'error');
    }
    setForm({ id: null, table_number: String(tables.length + 1), label: '', seats: 4 });
    setModalOpen(true);
  };

  const openEdit = (table) => {
    setForm({
      id: table.id,
      table_number: table.table_number,
      label: table.label || '',
      seats: table.seats || 4,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.table_number.trim()) return toast('Table number is required', 'error');
    setSaving(true);
    try {
      await upsertRestaurantTable({
        ...(form.id ? { id: form.id } : {}),
        restaurant_id: activeRestaurant.id,
        table_number: form.table_number.trim(),
        label: form.label.trim(),
        seats: Number(form.seats || 4),
      });
      toast(form.id ? 'Table updated' : 'Table created', 'success');
      setModalOpen(false);
      loadTables();
    } catch (err) {
      toast(err.message || 'Failed to save table', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (table) => {
    const ok = await confirm({
      title: `Delete Table ${table.table_number}?`,
      description: 'Printed QR codes for this table will still open the menu, but the table record will be removed.',
      confirmLabel: 'Delete Table',
    });
    if (!ok) return;
    try {
      await deleteRestaurantTable(table.id);
      setTables((prev) => prev.filter((t) => t.id !== table.id));
      toast('Table deleted', 'success');
    } catch (err) {
      toast(err.message || 'Failed to delete table', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tables & QR Codes</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Generate, download, and print table-specific QR menu cards
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            onClick={() => setQrModal({ open: true, table: null })}
          >
            <QrCode className="h-4 w-4" />
            Public Menu QR
          </Button>
          <Button variant="primary" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Table
          </Button>
        </div>
      </div>

      {!loading && tables.length === 0 ? (
        <EmptyState
          icon={QrCode}
          title="No tables configured"
          description="Add tables to generate individual QR codes with automatic table detection."
          action={
            <Button variant="primary" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add First Table
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((table) => (
            <Card key={table.id} className="flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Table {table.table_number}
                  </h3>
                  {table.label && (
                    <p className="text-xs text-gray-500 mt-0.5">{table.label}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2 inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {table.seats} seats
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center">
                  <QrCode className="h-5 w-5" />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!allowTableQR}
                  onClick={() => setQrModal({ open: true, table })}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  {allowTableQR ? 'View QR' : 'Pro Plan'}
                </Button>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(table)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(table)}>
                    <Trash2 className="h-3.5 w-3.5 text-red-600" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Table Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Table' : 'New Table'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Table Number *"
            placeholder="e.g. 5 or VIP-1"
            value={form.table_number}
            onChange={(e) => setForm({ ...form, table_number: e.target.value })}
            required
          />
          <Input
            label="Label / Area (optional)"
            placeholder="e.g. Terrace Window"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
          />
          <Input
            label="Seats"
            type="number"
            min="1"
            value={form.seats}
            onChange={(e) => setForm({ ...form, seats: e.target.value })}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save Table
            </Button>
          </div>
        </form>
      </Modal>

      {/* QR Code Card Modal */}
      <QRCardModal
        open={qrModal.open}
        onClose={() => setQrModal({ open: false, table: null })}
        restaurant={activeRestaurant}
        table={qrModal.table}
      />
    </div>
  );
}
