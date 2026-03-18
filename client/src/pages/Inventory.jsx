import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { MdAdd, MdDelete, MdEdit, MdImageNotSupported } from 'react-icons/md';
import useProducts from '../hooks/useProducts';
import productService from '../services/productService';
import SearchBar from '../components/SearchBar';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const categories = ['Shirts', 'Pants', 'Dresses', 'Jackets', 'Shoes', 'Accessories', 'Sportswear', 'Other'];

const initialForm = {
  name: '',
  price: '',
  category: 'Shirts',
  stock: '',
  description: '',
  sku: '',
  image: null,
};

export default function Inventory() {
  const { products, pagination, loading, error, search, changePage, refetch } = useProducts({ limit: 10 });

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);

  const handleSearch = (value) => {
    setSearchTerm(value);
    search(value);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      price: product.price ?? '',
      category: product.category || 'Other',
      stock: product.stock ?? '',
      description: product.description || '',
      sku: product.sku || '',
      image: null,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingProduct(null);
    setForm(initialForm);
  };

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const buildFormData = () => {
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('price', form.price);
    fd.append('category', form.category);
    fd.append('stock', form.stock || 0);
    fd.append('description', form.description || '');
    fd.append('sku', form.sku || '');
    if (form.image) fd.append('image', form.image);
    return fd;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = buildFormData();
      if (editingProduct) {
        await productService.update(editingProduct._id, data);
        toast.success('Product updated successfully.');
      } else {
        await productService.create(data);
        toast.success('Product created successfully.');
      }
      closeModal();
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await productService.delete(deleteTarget._id);
      toast.success('Product deleted.');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product.');
    } finally {
      setDeleteTarget(null);
    }
  };

  const tableRows = useMemo(
    () =>
      products.map((product) => {
        const isLowStock = product.stock <= 5;
        const imageUrl = product.image ? `${product.image}` : null;

        return (
          <tr key={product._id} className="theme-row border-b transition-colors">
            <td className="py-3 px-3">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={product.name}
                  className="w-12 h-12 object-cover rounded-lg border theme-divider"
                />
              ) : (
                <div className="theme-surface-muted w-12 h-12 rounded-lg theme-text-muted flex items-center justify-center border">
                  <MdImageNotSupported className="text-xl" />
                </div>
              )}
            </td>
            <td className="py-3 px-3">
              <p className="font-medium theme-text-primary">{product.name}</p>
              {product.sku && <p className="text-xs theme-text-muted">SKU: {product.sku}</p>}
            </td>
            <td className="py-3 px-3 theme-text-secondary">{product.category}</td>
            <td className="py-3 px-3 theme-text-primary">₹ {Number(product.price).toLocaleString('en-IN')}</td>
            <td className="py-3 px-3">
              <span className={isLowStock ? 'badge-red' : 'badge-green'}>{product.stock}</span>
            </td>
            <td className="py-3 px-3">
              <div className="flex items-center gap-2">
                <button onClick={() => openEditModal(product)} className="btn-secondary text-xs px-2.5 py-1.5">
                  <MdEdit className="inline text-sm mr-1" /> Edit
                </button>
                <button onClick={() => setDeleteTarget(product)} className="btn-danger text-xs px-2.5 py-1.5">
                  <MdDelete className="inline text-sm mr-1" /> Delete
                </button>
              </div>
            </td>
          </tr>
        );
      }),
    [products]
  );

  return (
    <div className="space-y-5">
      {/* Header actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <SearchBar value={searchTerm} onChange={handleSearch} placeholder="Search products by name, category, SKU..." />
        <button onClick={openCreateModal} className="btn-primary inline-flex items-center gap-1.5">
          <MdAdd className="text-lg" /> Add Product
        </button>
      </div>

      {/* Product table */}
      <div className="card p-4">
        {loading ? (
          <LoadingSpinner message="Loading products..." />
        ) : error ? (
          <p className="theme-text-secondary text-sm">{error}</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[900px]">
                <thead>
                  <tr className="text-left theme-text-secondary border-b theme-divider">
                    <th className="py-2 px-3 font-medium">Image</th>
                    <th className="py-2 px-3 font-medium">Product</th>
                    <th className="py-2 px-3 font-medium">Category</th>
                    <th className="py-2 px-3 font-medium">Price</th>
                    <th className="py-2 px-3 font-medium">Stock</th>
                    <th className="py-2 px-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows}
                  {products.length === 0 && (
                    <tr>
                      <td colSpan="6" className="py-8 text-center theme-text-muted">
                        No products found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <Pagination
              page={pagination.page}
              pages={pagination.pages}
              onPageChange={changePage}
            />
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingProduct ? 'Update Product' : 'Add Product'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium theme-text-secondary mb-1">Product Name</label>
              <input
                className="input-field"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium theme-text-secondary mb-1">Category</label>
              <select
                className="input-field"
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium theme-text-secondary mb-1">Price</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium theme-text-secondary mb-1">Stock</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.stock}
                onChange={(e) => setField('stock', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium theme-text-secondary mb-1">SKU</label>
              <input
                className="input-field"
                value={form.sku}
                onChange={(e) => setField('sku', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium theme-text-secondary mb-1">Image</label>
              <input
                type="file"
                accept="image/*"
                className="input-field"
                onChange={(e) => setField('image', e.target.files?.[0] || null)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium theme-text-secondary mb-1">Description</label>
            <textarea
              className="input-field min-h-[90px]"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name || ''}"? This action cannot be undone.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
