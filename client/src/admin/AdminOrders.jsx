import { Fragment, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { api } from '../api/client.js';
import { formatPrice } from '../utils/currency.js';
import SlidingTabs from '../components/motion/SlidingTabs.jsx';

const ORDER_STATUSES = ['Placed', 'Packing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [message, setMessage] = useState('');

  async function refresh() {
    setLoading(true);
    try {
      const res = await api.getAllOrders();
      setOrders(res.orders);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleStatusChange(id, status) {
    await api.updateOrderStatus(id, status);
    setMessage(`Order status updated to ${status}.`);
    await refresh();
  }

  const filtered = orders.filter((order) => {
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      order.orderNumber?.toLowerCase().includes(q) ||
      order.customerEmail?.toLowerCase().includes(q) ||
      order.shippingAddress?.fullName?.toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-medium tracking-[-0.02em]">Orders</h1>
        <p className="text-[14px] text-[var(--muted)] mt-1">
          Track shipments and update fulfillment status ({orders.length} total).
        </p>
      </div>

      {message && (
        <div className="px-4 py-2.5 bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-[var(--accent)] text-[13.5px] rounded-sm flex items-center justify-between">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
          <SlidingTabs
            tabs={['All', ...ORDER_STATUSES]}
            activeTab={statusFilter}
            onChange={setStatusFilter}
            layoutId="admin-order-status-tab"
            className="bg-white border border-[var(--line)] p-1 rounded-sm"
          />
        </div>
        <div className="flex items-center h-10 px-3 bg-white border border-[var(--line-strong)] rounded-sm lg:w-[260px]">
          <Search className="w-4 h-4 text-[var(--muted)] mr-2 shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order #, name, or email…"
            className="flex-1 min-w-0 bg-transparent text-[14px] outline-none"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-[var(--muted)] py-8">Loading orders…</p>
      ) : filtered.length === 0 ? (
        <div className="p-10 bg-white border border-[var(--line)] rounded-sm text-center text-[var(--muted)]">
          No orders match your current filter.
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((order) => (
              <div
                key={order._id}
                className="p-4 bg-white border border-[var(--line)] rounded-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[15px]">{order.orderNumber}</p>
                    <p className="text-[13px] text-[var(--muted)]">
                      {order.shippingAddress?.fullName} · {order.items.length} item
                      {order.items.length === 1 ? '' : 's'}
                    </p>
                    <p className="text-[12px] text-[var(--muted)]">{order.customerEmail}</p>
                  </div>
                  <p className="font-semibold tabular-nums">{formatPrice(order.total)}</p>
                </div>
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  className="w-full h-10 px-3 bg-[var(--bg)] border border-[var(--line-strong)] rounded-sm text-[14px]"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <div className="pt-2 border-t border-[var(--line)] text-[12.5px] text-[var(--muted)]">
                  Ship to: {order.shippingAddress?.street}, {order.shippingAddress?.city},{' '}
                  {order.shippingAddress?.state} {order.shippingAddress?.postalCode}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table with Expandable Detail Rows */}
          <div className="hidden md:block bg-white border border-[var(--line)] rounded-sm overflow-x-auto">
            <table className="w-full text-[14px] min-w-[760px]">
              <thead className="bg-[var(--surface)]/70 text-left text-[var(--muted)] border-b border-[var(--line)]">
                <tr>
                  <th className="py-3 px-4 font-medium">Order</th>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Payment</th>
                  <th className="py-3 px-4 font-medium">Total</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {filtered.map((order) => {
                  const isExpanded = expandedId === order._id;
                  return (
                    <Fragment key={order._id}>
                      <tr className="hover:bg-[var(--bg)]/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <p className="font-medium">{order.orderNumber}</p>
                          <p className="text-[12px] text-[var(--muted)]">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium">{order.shippingAddress?.fullName}</p>
                          <p className="text-[12px] text-[var(--muted)]">{order.customerEmail}</p>
                        </td>
                        <td className="py-3.5 px-4 text-[var(--muted)]">{order.paymentMethod}</td>
                        <td className="py-3.5 px-4 font-medium tabular-nums">
                          {formatPrice(order.total)}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={order.status}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                            className="h-9 px-2.5 bg-white border border-[var(--line-strong)] rounded-sm text-[13px]"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : order._id)}
                            className="h-8 px-3 border border-[var(--line)] rounded-sm text-[12.5px] inline-flex items-center gap-1 hover:bg-[var(--surface)]"
                          >
                            {isExpanded ? 'Hide' : 'View'}
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-[var(--bg)]/60">
                          <td colSpan={6} className="p-5">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                              <div className="lg:col-span-4 space-y-1 text-[13px]">
                                <p className="font-semibold text-[var(--ink)] mb-1.5">
                                  Shipping address
                                </p>
                                <p>{order.shippingAddress?.fullName}</p>
                                <p>{order.shippingAddress?.street}</p>
                                <p>
                                  {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                                  {order.shippingAddress?.postalCode}
                                </p>
                                <p>{order.shippingAddress?.country}</p>
                                <p className="text-[var(--muted)] pt-1">
                                  {order.shippingAddress?.phone}
                                </p>
                              </div>
                              <div className="lg:col-span-8">
                                <p className="font-semibold text-[13px] mb-2">
                                  Ordered items ({order.items.length})
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {order.items.map((item, idx) => (
                                    <div
                                      key={`${item.productId}-${idx}`}
                                      className="p-2.5 bg-white border border-[var(--line)] rounded-sm flex gap-3"
                                    >
                                      <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-12 aspect-[3/4] object-cover rounded-sm bg-[var(--surface)]"
                                      />
                                      <div className="text-[12.5px]">
                                        <p className="font-medium text-[var(--ink)]">{item.name}</p>
                                        <p className="text-[var(--muted)]">
                                          {item.color} · {item.size} × {item.quantity}
                                        </p>
                                        <p className="font-medium mt-0.5 tabular-nums">
                                          {formatPrice(item.price * item.quantity)}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
