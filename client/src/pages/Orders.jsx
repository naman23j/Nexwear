import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { MdDelete, MdPrint, MdVisibility } from 'react-icons/md';
import useOrders from '../hooks/useOrders';
import orderService from '../services/orderService';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const statuses = ['All', 'Pending', 'Completed', 'Cancelled', 'Refunded'];

const formatINR = (value) => `₹ ${Number(value || 0).toLocaleString('en-IN')}`;

export default function Orders() {
  const { orders, pagination, loading, error, search, filterByStatus, changePage, refetch } = useOrders({ limit: 10 });

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleSearch = (value) => {
    setSearchTerm(value);
    search(value);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    filterByStatus(value === 'All' ? '' : value);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await orderService.delete(deleteTarget._id);
      toast.success('Order deleted.');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete order.');
    } finally {
      setDeleteTarget(null);
    }
  };

  const printInvoice = () => {
    window.print();
  };

  const rows = useMemo(
    () =>
      orders.map((order) => (
        <tr key={order._id} className="theme-row border-b transition-colors">
          <td className="py-3 px-3 font-medium theme-text-primary">{order.orderNumber}</td>
          <td className="py-3 px-3">
            <p className="theme-text-primary font-medium">{order.customer?.name}</p>
            {order.customer?.email && <p className="text-xs theme-text-muted">{order.customer.email}</p>}
          </td>
          <td className="py-3 px-3 theme-text-secondary">{order.items?.length || 0} item(s)</td>
          <td className="py-3 px-3 theme-text-primary">{formatINR(order.total)}</td>
          <td className="py-3 px-3">
            <span
              className={
                order.status === 'Completed'
                  ? 'badge-green'
                  : order.status === 'Pending'
                  ? 'badge-yellow'
                  : order.status === 'Cancelled'
                  ? 'badge-red'
                  : 'badge-gray'
              }
            >
              {order.status}
            </span>
          </td>
          <td className="py-3 px-3 theme-text-muted">{new Date(order.createdAt).toLocaleString()}</td>
          <td className="py-3 px-3">
            <div className="flex items-center gap-2">
              <button className="btn-secondary text-xs px-2.5 py-1.5" onClick={() => setSelectedOrder(order)}>
                <MdVisibility className="inline text-sm mr-1" /> View
              </button>
              <button className="btn-danger text-xs px-2.5 py-1.5" onClick={() => setDeleteTarget(order)}>
                <MdDelete className="inline text-sm mr-1" /> Delete
              </button>
            </div>
          </td>
        </tr>
      )),
    [orders]
  );

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:justify-between">
        <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Search by order # or customer..." />
        <select
          value={statusFilter}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="input-field max-w-[220px]"
        >
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card p-4">
        {loading ? (
          <LoadingSpinner message="Loading orders..." />
        ) : error ? (
          <p className="theme-text-secondary text-sm">{error}</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[1000px]">
                <thead>
                  <tr className="text-left theme-text-secondary border-b theme-divider">
                    <th className="py-2 px-3 font-medium">Order #</th>
                    <th className="py-2 px-3 font-medium">Customer</th>
                    <th className="py-2 px-3 font-medium">Items</th>
                    <th className="py-2 px-3 font-medium">Total</th>
                    <th className="py-2 px-3 font-medium">Status</th>
                    <th className="py-2 px-3 font-medium">Date</th>
                    <th className="py-2 px-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan="7" className="py-8 text-center theme-text-muted">
                        No orders found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination page={pagination.page} pages={pagination.pages} onPageChange={changePage} />
          </>
        )}
      </div>

      {/* Invoice Modal */}
      <Modal isOpen={!!selectedOrder} onClose={() => setSelectedOrder(null)} title="Invoice Preview" maxWidth="max-w-2xl">
        {selectedOrder && (
          <div className="space-y-5" id="invoice-content">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold theme-text-primary">Nexwear Retail</h3>
                <p className="text-sm theme-text-secondary">Order Invoice</p>
              </div>
              <div className="text-right text-sm">
                <p className="font-semibold theme-text-primary">{selectedOrder.orderNumber}</p>
                <p className="theme-text-muted">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="theme-surface-muted border rounded-xl p-3">
                <p className="theme-text-muted text-xs uppercase tracking-wide">Customer</p>
                <p className="font-medium theme-text-primary mt-1">{selectedOrder.customer?.name}</p>
                {selectedOrder.customer?.email && <p className="theme-text-muted">{selectedOrder.customer.email}</p>}
                {selectedOrder.customer?.phone && <p className="theme-text-muted">{selectedOrder.customer.phone}</p>}
              </div>
              <div className="theme-surface-muted border rounded-xl p-3">
                <p className="theme-text-muted text-xs uppercase tracking-wide">Status</p>
                <p className="mt-1">
                  <span className={selectedOrder.status === 'Completed' ? 'badge-green' : 'badge-yellow'}>
                    {selectedOrder.status}
                  </span>
                </p>
                <p className="theme-text-muted mt-2">Payment: {selectedOrder.paymentMethod}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left theme-text-secondary border-b theme-divider">
                    <th className="py-2 font-medium">Item</th>
                    <th className="py-2 font-medium">Qty</th>
                    <th className="py-2 font-medium">Price</th>
                    <th className="py-2 font-medium text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items?.map((item, i) => (
                    <tr key={i} className="theme-row border-b">
                      <td className="py-2.5 theme-text-primary">{item.name}</td>
                      <td className="py-2.5 theme-text-secondary">{item.quantity}</td>
                      <td className="py-2.5 theme-text-secondary">{formatINR(item.price)}</td>
                      <td className="py-2.5 text-right theme-text-primary">
                        {formatINR(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ml-auto w-full sm:w-72 space-y-1 text-sm">
              <div className="flex justify-between theme-text-secondary">
                <span>Subtotal</span>
                <span>{formatINR(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between theme-text-secondary">
                <span>Tax</span>
                <span>{formatINR(selectedOrder.tax || 0)}</span>
              </div>
              <div className="flex justify-between theme-text-secondary">
                <span>Discount</span>
                <span>-{formatINR(selectedOrder.discount || 0)}</span>
              </div>
              <div className="flex justify-between theme-text-primary font-semibold border-t theme-divider pt-2">
                <span>Total</span>
                <span>{formatINR(selectedOrder.total)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 no-print">
              <button className="btn-secondary" onClick={() => setSelectedOrder(null)}>Close</button>
              <button className="btn-primary inline-flex items-center gap-1.5" onClick={printInvoice}>
                <MdPrint className="text-lg" /> Print Invoice
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Order"
        message={`Are you sure you want to delete order "${deleteTarget?.orderNumber || ''}"?`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
