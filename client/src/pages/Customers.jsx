import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  MdPersonAdd,
  MdSearch,
  MdEdit,
  MdDelete,
  MdPerson,
  MdPhone,
  MdEmail,
  MdShoppingBag,
  MdClose,
} from 'react-icons/md';
import customerService from '../services/customerService';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';

const formatINR = (value) => `₹ ${Number(value || 0).toLocaleString('en-IN')}`;

const statusBadge = (status) => {
  const map = {
    Completed: 'badge-green',
    Pending: 'badge-yellow',
    Cancelled: 'badge-red',
    Refunded: 'badge-gray',
  };
  return map[status] || 'badge-gray';
};

const EMPTY_FORM = { name: '', email: '', phone: '', notes: '' };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  // Profile modal
  const [profileCustomer, setProfileCustomer] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Add / Edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = create mode
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await customerService.getAll({ search: searchTerm, page, limit: 12 });
      setCustomers(data.data || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch {
      toast.error('Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, page]);

  useEffect(() => {
    const t = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(t);
  }, [fetchCustomers]);

  // Open profile modal and fetch full details + orders
  const openProfile = async (customer) => {
    setProfileCustomer({ ...customer, orders: [] });
    setProfileLoading(true);
    try {
      const { data } = await customerService.getById(customer._id);
      setProfileCustomer(data.data);
    } catch {
      toast.error('Failed to load customer details.');
    } finally {
      setProfileLoading(false);
    }
  };

  // Open add/edit form
  const openForm = (customer = null) => {
    setEditTarget(customer);
    setForm(
      customer
        ? { name: customer.name, email: customer.email || '', phone: customer.phone || '', notes: customer.notes || '' }
        : EMPTY_FORM
    );
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Customer name is required.');
    setSaving(true);
    try {
      if (editTarget) {
        await customerService.update(editTarget._id, form);
        toast.success('Customer updated.');
      } else {
        await customerService.create(form);
        toast.success('Customer added.');
      }
      setFormOpen(false);
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save customer.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await customerService.delete(deleteTarget._id);
      toast.success('Customer deleted.');
      fetchCustomers();
    } catch {
      toast.error('Failed to delete customer.');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold theme-text-primary">Customers</h1>
          <p className="text-sm theme-text-muted mt-0.5">{pagination.total} customer(s) total</p>
        </div>
        <button className="btn-primary inline-flex items-center gap-2" onClick={() => openForm()}>
          <MdPersonAdd className="text-lg" />
          Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative max-w-sm">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 theme-text-muted text-lg" />
          <input
            className="input-field pl-9"
            placeholder="Search by name, phone, or email..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        {loading ? (
          <LoadingSpinner message="Loading customers..." />
        ) : customers.length === 0 ? (
          <p className="text-sm theme-text-muted text-center py-12">No customers found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b theme-divider">
                <th className="text-left py-3 px-4 theme-text-muted font-medium">Customer</th>
                <th className="text-left py-3 px-4 theme-text-muted font-medium">Phone</th>
                <th className="text-left py-3 px-4 theme-text-muted font-medium">Orders</th>
                <th className="text-left py-3 px-4 theme-text-muted font-medium">Total Spend</th>
                <th className="text-left py-3 px-4 theme-text-muted font-medium">Last Purchase</th>
                <th className="py-3 px-4" />
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr
                  key={c._id}
                  className="theme-row border-b transition-colors cursor-pointer"
                  onClick={() => openProfile(c)}
                >
                  <td className="py-3 px-4">
                    <p className="font-medium theme-text-primary">{c.name}</p>
                    {c.email && <p className="text-xs theme-text-muted">{c.email}</p>}
                  </td>
                  <td className="py-3 px-4 theme-text-secondary">{c.phone || '—'}</td>
                  <td className="py-3 px-4 theme-text-secondary">{c.totalOrders}</td>
                  <td className="py-3 px-4 font-medium theme-text-primary">{formatINR(c.totalSpend)}</td>
                  <td className="py-3 px-4 theme-text-muted">
                    {c.lastPurchaseDate ? new Date(c.lastPurchaseDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      <button
                        className="btn-secondary text-xs px-2.5 py-1.5"
                        onClick={() => openForm(c)}
                      >
                        <MdEdit />
                      </button>
                      <button
                        className="btn-danger text-xs px-2.5 py-1.5"
                        onClick={() => setDeleteTarget(c)}
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pagination.pages > 1 && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.pages}
          onPageChange={setPage}
        />
      )}

      {/* ── Profile Modal ────────────────────────────────────────── */}
      {profileCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="theme-surface rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b theme-divider">
              <div className="flex items-center gap-3">
                <div className="theme-brand-mark w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold">
                  {profileCustomer.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <h2 className="text-lg font-semibold theme-text-primary">{profileCustomer.name}</h2>
                  <p className="text-xs theme-text-muted">Customer Profile</p>
                </div>
              </div>
              <button className="theme-icon-button" onClick={() => setProfileCustomer(null)}>
                <MdClose className="text-xl" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5">
              {profileLoading ? (
                <LoadingSpinner message="Loading profile..." />
              ) : (
                <>
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="theme-surface-muted border rounded-xl p-3 text-center">
                      <p className="text-xl font-bold theme-text-primary">{profileCustomer.totalOrders}</p>
                      <p className="text-xs theme-text-muted mt-0.5">Total Orders</p>
                    </div>
                    <div className="theme-surface-muted border rounded-xl p-3 text-center">
                      <p className="text-xl font-bold theme-text-primary">{formatINR(profileCustomer.totalSpend)}</p>
                      <p className="text-xs theme-text-muted mt-0.5">Total Spend</p>
                    </div>
                    <div className="theme-surface-muted border rounded-xl p-3 text-center">
                      <p className="text-sm font-semibold theme-text-primary">
                        {profileCustomer.lastPurchaseDate
                          ? new Date(profileCustomer.lastPurchaseDate).toLocaleDateString()
                          : '—'}
                      </p>
                      <p className="text-xs theme-text-muted mt-0.5">Last Purchase</p>
                    </div>
                  </div>

                  {/* Contact info */}
                  <div className="theme-surface-muted border rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm theme-text-secondary">
                      <MdPhone className="shrink-0" />
                      <span>{profileCustomer.phone || 'No phone on record'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm theme-text-secondary">
                      <MdEmail className="shrink-0" />
                      <span>{profileCustomer.email || 'No email on record'}</span>
                    </div>
                    {profileCustomer.notes && (
                      <div className="flex items-start gap-2 text-sm theme-text-secondary">
                        <MdPerson className="shrink-0 mt-0.5" />
                        <span>{profileCustomer.notes}</span>
                      </div>
                    )}
                  </div>

                  {/* Order history */}
                  <div>
                    <h3 className="text-sm font-semibold theme-text-primary mb-2 flex items-center gap-2">
                      <MdShoppingBag /> Purchase History ({profileCustomer.orders?.length || 0})
                    </h3>
                    {profileCustomer.orders?.length === 0 ? (
                      <p className="text-sm theme-text-muted">No orders yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {profileCustomer.orders?.map((order) => (
                          <div
                            key={order._id}
                            className="theme-surface-muted border rounded-xl px-4 py-3 flex items-center justify-between"
                          >
                            <div>
                              <p className="text-sm font-medium theme-text-primary">{order.orderNumber}</p>
                              <p className="text-xs theme-text-muted">
                                {order.items?.length} item(s) &bull;{' '}
                                {new Date(order.createdAt).toLocaleString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold theme-text-primary">{formatINR(order.total)}</p>
                              <span className={statusBadge(order.status)}>{order.status}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="px-6 py-4 border-t theme-divider flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => { setProfileCustomer(null); openForm(profileCustomer); }}>
                Edit Profile
              </button>
              <button className="btn-primary" onClick={() => setProfileCustomer(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add / Edit Modal ─────────────────────────────────────── */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="theme-surface rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b theme-divider">
              <h2 className="text-lg font-semibold theme-text-primary">
                {editTarget ? 'Edit Customer' : 'Add Customer'}
              </h2>
              <button className="theme-icon-button" onClick={() => setFormOpen(false)}>
                <MdClose className="text-xl" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium theme-text-secondary mb-1">Name *</label>
                <input
                  className="input-field"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Full name"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium theme-text-secondary mb-1">Phone</label>
                  <input
                    className="input-field"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+91 XXXXXXXXXX"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium theme-text-secondary mb-1">Email</label>
                  <input
                    className="input-field"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="email@example.com"
                    type="email"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium theme-text-secondary mb-1">Notes</label>
                <textarea
                  className="input-field resize-none"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Any notes about this customer..."
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t theme-divider flex justify-end gap-2">
              <button className="btn-secondary" onClick={() => setFormOpen(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : editTarget ? 'Update' : 'Add Customer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ───────────────────────────────────────── */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Customer"
        message={`Delete "${deleteTarget?.name}"? Their order history will remain, but the customer profile will be removed.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
