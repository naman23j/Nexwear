import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { MdAdd, MdRemove, MdDelete, MdPointOfSale, MdPersonSearch, MdClose } from 'react-icons/md';
import productService from '../services/productService';
import orderService from '../services/orderService';
import customerService from '../services/customerService';
import LoadingSpinner from '../components/LoadingSpinner';

const taxRate = 0.05;

const formatINR = (value) => `₹ ${Number(value || 0).toLocaleString('en-IN')}`;

export default function POS() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });
  const [checkingOut, setCheckingOut] = useState(false);
  const [search, setSearch] = useState('');

  // Customer search / autocomplete
  const [customerQuery, setCustomerQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const suggestTimeout = useRef(null);
  const suggestBoxRef = useRef(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await productService.getAll({ limit: 200 });
      setProducts(data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Debounced customer autocomplete
  useEffect(() => {
    clearTimeout(suggestTimeout.current);
    if (customerQuery.trim().length < 1) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    suggestTimeout.current = setTimeout(async () => {
      try {
        const { data } = await customerService.suggest(customerQuery.trim());
        setSuggestions(data.data || []);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      }
    }, 280);
    return () => clearTimeout(suggestTimeout.current);
  }, [customerQuery]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (suggestBoxRef.current && !suggestBoxRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectSuggestedCustomer = (c) => {
    setCustomer({ name: c.name, email: c.email || '', phone: c.phone || '' });
    setSelectedCustomerId(c._id);
    setCustomerQuery(c.name);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const clearCustomer = () => {
    setCustomer({ name: '', email: '', phone: '' });
    setSelectedCustomerId(null);
    setCustomerQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
    );
  }, [products, search]);

  const addToCart = (product) => {
    if (product.stock <= 0) return toast.error('Product is out of stock.');

    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error(`Only ${product.stock} item(s) available.`);
          return prev;
        }
        return prev.map((item) =>
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const increaseQty = (id) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item._id !== id) return item;
        if (item.quantity >= item.stock) {
          toast.error(`Only ${item.stock} item(s) available.`);
          return item;
        }
        return { ...item, quantity: item.quantity + 1 };
      })
    );
  };

  const decreaseQty = (id) => {
    setCart((prev) =>
      prev
        .map((item) => (item._id === id ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => setCart((prev) => prev.filter((item) => item._id !== id));

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  const checkout = async () => {
    if (!customer.name.trim()) return toast.error('Customer name is required.');
    if (cart.length === 0) return toast.error('Cart is empty.');

    setCheckingOut(true);
    try {
      const payload = {
        customer,
        items: cart.map((item) => ({ product: item._id, quantity: item.quantity })),
        subtotal,
        tax,
        discount: 0,
        total,
        paymentMethod: 'Cash',
        notes: 'POS checkout',
      };

      const { data } = await orderService.create(payload);
      toast.success(`Order ${data.data.orderNumber} created successfully.`);

      setCart([]);
      setCustomer({ name: '', email: '', phone: '' });
      setCustomerQuery('');
      setSelectedCustomerId(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed.');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full">
      {/* Product selection */}
      <div className="xl:col-span-2 card p-4 flex flex-col min-h-[70vh]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold theme-text-primary">Product Catalog</h2>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="input-field max-w-xs"
          />
        </div>

        {loading ? (
          <LoadingSpinner message="Loading products..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto pr-1">
            {filteredProducts.map((product) => (
              <div key={product._id} className="theme-surface-muted border rounded-2xl p-3 flex flex-col transition-all duration-200">
                <div className="theme-shell h-28 rounded-xl overflow-hidden mb-3 border theme-divider">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center theme-text-muted text-sm">No image</div>
                  )}
                </div>
                <p className="font-medium theme-text-primary line-clamp-1">{product.name}</p>
                <p className="text-xs theme-text-muted">{product.category}</p>
                <div className="mt-2 flex items-center justify-between">
                  <p className="font-semibold theme-text-primary">{formatINR(product.price)}</p>
                  <span className={product.stock <= 5 ? 'badge-red' : 'badge-green'}>{product.stock}</span>
                </div>
                <button
                  className="btn-primary mt-3 w-full text-sm py-1.5 disabled:opacity-60"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            ))}
            {!loading && filteredProducts.length === 0 && (
              <p className="text-sm theme-text-muted col-span-full text-center py-8">No products found.</p>
            )}
          </div>
        )}
      </div>

      {/* Cart + checkout */}
      <div className="card p-4 flex flex-col min-h-[70vh]">
        <h2 className="text-lg font-semibold theme-text-primary mb-3">Current Cart</h2>

        <div className="space-y-2 overflow-y-auto pr-1 flex-1">
          {cart.length === 0 ? (
            <p className="text-sm theme-text-muted">No items added yet.</p>
          ) : (
            cart.map((item) => (
              <div key={item._id} className="theme-surface-muted border rounded-xl p-2.5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium theme-text-primary">{item.name}</p>
                    <p className="text-xs theme-text-muted">{formatINR(item.price)} each</p>
                  </div>
                  <button onClick={() => removeItem(item._id)} className="theme-icon-button transition-colors">
                    <MdDelete />
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button onClick={() => decreaseQty(item._id)} className="theme-counter-button w-7 h-7 rounded-lg border flex items-center justify-center transition-colors">
                      <MdRemove />
                    </button>
                    <span className="w-7 text-center text-sm font-medium theme-text-primary">{item.quantity}</span>
                    <button onClick={() => increaseQty(item._id)} className="theme-counter-button w-7 h-7 rounded-lg border flex items-center justify-center transition-colors">
                      <MdAdd />
                    </button>
                  </div>
                  <p className="text-sm font-semibold theme-text-primary">{formatINR(item.price * item.quantity)}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 space-y-3 border-t theme-divider pt-4">
          {/* Customer search */}
          <div ref={suggestBoxRef} className="relative">
            <label className="block text-xs font-medium theme-text-secondary mb-1">Customer</label>
            <div className="relative flex items-center">
              <MdPersonSearch className="absolute left-2.5 theme-text-muted text-lg" />
              <input
                className="input-field pl-8 pr-8"
                value={customerQuery}
                onChange={(e) => {
                  setCustomerQuery(e.target.value);
                  setCustomer((c) => ({ ...c, name: e.target.value }));
                  setSelectedCustomerId(null);
                }}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                placeholder="Search or type new customer name..."
              />
              {customerQuery && (
                <button
                  className="absolute right-2.5 theme-text-muted hover:text-red-400 transition-colors"
                  onClick={clearCustomer}
                >
                  <MdClose />
                </button>
              )}
            </div>

            {/* Dropdown suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <ul className="absolute z-50 w-full mt-1 theme-surface border theme-divider rounded-xl shadow-lg max-h-56 overflow-y-auto">
                {suggestions.map((s) => (
                  <li
                    key={s._id}
                    onMouseDown={() => selectSuggestedCustomer(s)}
                    className="px-3 py-2.5 cursor-pointer theme-surface-hover transition-colors"
                  >
                    <p className="text-sm font-medium theme-text-primary">{s.name}</p>
                    <p className="text-xs theme-text-muted">
                      {s.phone || s.email || 'No contact'} &bull; {s.totalOrders} order(s)
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Selected customer badge or manual fields */}
          {selectedCustomerId ? (
            <div className="theme-surface-muted border rounded-xl px-3 py-2 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold theme-text-primary">{customer.name}</p>
                <p className="text-xs theme-text-muted">{customer.phone || customer.email || 'Existing customer'}</p>
              </div>
              <button className="text-xs theme-text-muted hover:text-red-400 transition-colors" onClick={clearCustomer}>
                Change
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <input
                className="input-field"
                value={customer.email}
                onChange={(e) => setCustomer((c) => ({ ...c, email: e.target.value }))}
                placeholder="Email (optional)"
                type="email"
              />
              <input
                className="input-field"
                value={customer.phone}
                onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                placeholder="Phone (optional)"
              />
            </div>
          )}

          <div className="theme-surface-muted border rounded-xl p-3 text-sm space-y-1.5">
            <div className="flex justify-between theme-text-secondary">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between theme-text-secondary">
              <span>Tax (5%)</span>
              <span>{formatINR(tax)}</span>
            </div>
            <div className="flex justify-between font-semibold theme-text-primary border-t theme-divider pt-1.5">
              <span>Total</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          <button
            onClick={checkout}
            disabled={checkingOut || cart.length === 0}
            className="btn-success w-full py-2.5 inline-flex items-center justify-center gap-2"
          >
            <MdPointOfSale className="text-lg" />
            {checkingOut ? 'Processing...' : 'Checkout'}
          </button>
        </div>
      </div>
    </div>
  );
}
