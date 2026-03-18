import { useRef } from 'react';
import { MdPrint, MdClose } from 'react-icons/md';

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(n);

const formatDate = (d) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(d));

/**
 * Invoice modal — shows order details and supports browser print
 */
export default function InvoiceModal({ order, onClose }) {
  const printRef = useRef(null);

  if (!order) return null;

  const handlePrint = () => {
    const printContents = printRef.current.innerHTML;
    const win = window.open('', '_blank');
    win.document.write(`
      <html>
        <head>
          <title>Invoice ${order.orderNumber}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: 'Segoe UI', sans-serif; padding: 30px; color: #111; font-size: 13px; }
            h1 { font-size: 22px; margin-bottom: 4px; }
            h2 { font-size: 15px; color: #555; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th { background: #f3f4f6; text-align: left; padding: 8px 10px; font-size: 12px; }
            td { padding: 8px 10px; border-bottom: 1px solid #e5e7eb; }
            .total-row { font-weight: 700; font-size: 15px; }
            .flex { display: flex; justify-content: space-between; }
            .info { margin-top: 16px; }
            .info p { margin-bottom: 4px; }
            .highlight { background: #eef2ff; }
          </style>
        </head>
        <body>${printContents}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  return (
    <div className="theme-overlay fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="theme-modal-surface border rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b theme-divider shrink-0">
          <h2 className="text-lg font-semibold theme-text-primary">Invoice — {order.orderNumber}</h2>
          <div className="flex gap-2">
            <button onClick={handlePrint} className="btn-primary text-sm flex items-center gap-1.5">
              <MdPrint /> Print
            </button>
            <button
              onClick={onClose}
              className="theme-icon-button rounded-lg p-1.5"
            >
              <MdClose className="text-xl" />
            </button>
          </div>
        </div>

        {/* Printable invoice body */}
        <div className="overflow-y-auto flex-1 px-6 py-5" ref={printRef}>
          {/* Store header */}
          <div className="text-center mb-6 border-b theme-divider pb-4">
            <h1 className="text-2xl font-bold theme-text-primary">NEXWEAR</h1>
            <p className="text-sm theme-text-muted">Retail POS System</p>
          </div>

          {/* Order meta */}
          <div className="flex justify-between text-sm mb-4 theme-text-secondary">
            <div>
              <p><span className="font-medium">Order #:</span> {order.orderNumber}</p>
              <p><span className="font-medium">Date:</span> {formatDate(order.createdAt)}</p>
              <p><span className="font-medium">Payment:</span> {order.paymentMethod}</p>
            </div>
            <div className="text-right">
              <p><span className="font-medium">Customer:</span> {order.customer?.name}</p>
              {order.customer?.email && <p>{order.customer.email}</p>}
              {order.customer?.phone && <p>{order.customer.phone}</p>}
            </div>
          </div>

          {/* Items table */}
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="theme-surface-muted">
                <th className="text-left py-2 px-3 font-medium theme-text-secondary border-b theme-divider">Item</th>
                <th className="text-center py-2 px-3 font-medium theme-text-secondary border-b theme-divider">Qty</th>
                <th className="text-right py-2 px-3 font-medium theme-text-secondary border-b theme-divider">Unit Price</th>
                <th className="text-right py-2 px-3 font-medium theme-text-secondary border-b theme-divider">Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i} className="theme-row border-b">
                  <td className="py-2 px-3 theme-text-primary">{item.name}</td>
                  <td className="py-2 px-3 text-center theme-text-secondary">{item.quantity}</td>
                  <td className="py-2 px-3 text-right theme-text-secondary">{formatCurrency(item.price)}</td>
                  <td className="py-2 px-3 text-right theme-text-primary">{formatCurrency(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals */}
          <div className="mt-4 flex justify-end">
            <div className="w-56 space-y-1 text-sm">
              <div className="flex justify-between theme-text-secondary">
                <span className="theme-text-muted">Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>- {formatCurrency(order.discount)}</span>
                </div>
              )}
              {order.tax > 0 && (
                <div className="flex justify-between theme-text-secondary">
                  <span className="theme-text-muted">Tax</span>
                  <span>{formatCurrency(order.tax)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-2 border-t theme-divider mt-2 theme-text-primary">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-xs theme-text-secondary mt-8">Thank you for shopping at Nexwear!</p>
        </div>
      </div>
    </div>
  );
}
